import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { put, del } from "@vercel/blob";

/**
 * Photos des montres.
 *  - Si BLOB_READ_WRITE_TOKEN est défini (Vercel) : stockage Vercel Blob.
 *    Les photos sont envoyées directement du navigateur vers Blob (voir /api/upload),
 *    ce qui évite la limite de 4,5 Mo par requête des fonctions Vercel.
 *  - Sinon (PC, serveur classique) : stockage local dans storage/uploads, servi par /uploads/...
 */
export const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const MAX_BYTES = 5 * 1024 * 1024;
export const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");
const DIR = path.join(UPLOAD_ROOT, "watches");

/**
 * Jeton Vercel Blob. Vercel le nomme BLOB_READ_WRITE_TOKEN par défaut, mais avec un préfixe
 * personnalisé il devient <PREFIXE>_READ_WRITE_TOKEN : on accepte les deux.
 */
export function blobToken(): string | undefined {
  if (process.env.BLOB_READ_WRITE_TOKEN) return process.env.BLOB_READ_WRITE_TOKEN;
  for (const [k, v] of Object.entries(process.env)) {
    if (k.endsWith("_READ_WRITE_TOKEN") && v?.startsWith("vercel_blob_rw_")) return v;
  }
  return undefined;
}
/** Mode d'envoi Vercel Blob : jeton classique, ou nouveau mode Vercel (store relié au projet : BLOB_STORE_ID + OIDC). */
export function blobMode(): false | "token" | "oidc" {
  if (blobToken()) return "token";
  if (process.env.BLOB_STORE_ID) return "oidc";
  return false;
}
export const blobEnabled = () => blobMode() !== false;

/** Une URL Vercel Blob de notre boutique (envoi direct depuis le navigateur). */
export function isBlobUrl(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".blob.vercel-storage.com") && u.pathname.startsWith("/watches/");
  } catch {
    return false;
  }
}

/**
 * Les photos Blob sont servies par notre route /media/<hôte>/<chemin> (voir app/media) :
 * cela marche que le store Vercel Blob soit public ou privé.
 */
export const toMediaPath = (blobUrl: string) => {
  const u = new URL(blobUrl);
  return `/media/${u.hostname}${u.pathname}`;
};
export const fromMediaPath = (p: string) => `https://${p.slice("/media/".length)}`;

export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Format non accepté (JPG, PNG ou WebP)");
  if (file.size > MAX_BYTES) throw new Error("Image trop lourde (5 Mo maximum)");
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  if (blobEnabled()) {
    const blob = await put(`watches/${name}`, file, { access: "public", contentType: file.type, token: blobToken() });
    return toMediaPath(blob.url);
  }
  if (process.env.VERCEL) {
    // Sur Vercel le disque est en lecture seule : sans Blob, impossible d'enregistrer une photo.
    throw new Error("Stockage des photos non configuré : reliez un store Vercel Blob au projet (Storage → Connect Project), puis redéployez.");
  }
  await mkdir(DIR, { recursive: true });
  await writeFile(path.join(DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/watches/${name}`;
}

export async function removeImage(url: string) {
  if (url.startsWith("/media/")) url = fromMediaPath(url);
  if (isBlobUrl(url)) {
    if (blobEnabled()) await del(url, { token: blobToken() }).catch(() => undefined);
    return;
  }
  if (!url.startsWith("/uploads/watches/")) return; // ne supprime que nos propres fichiers (pas les photos de démo)
  await unlink(path.join(DIR, path.basename(url))).catch(() => undefined);
}
