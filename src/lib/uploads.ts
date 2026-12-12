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

export const blobEnabled = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Une URL Vercel Blob de notre boutique (envoi direct depuis le navigateur). */
export function isBlobUrl(url: string) {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".blob.vercel-storage.com") && u.pathname.startsWith("/watches/");
  } catch {
    return false;
  }
}

export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Format non accepté (JPG, PNG ou WebP)");
  if (file.size > MAX_BYTES) throw new Error("Image trop lourde (5 Mo maximum)");
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  if (blobEnabled()) {
    const blob = await put(`watches/${name}`, file, { access: "public", contentType: file.type });
    return blob.url;
  }
  await mkdir(DIR, { recursive: true });
  await writeFile(path.join(DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/watches/${name}`;
}

export async function removeImage(url: string) {
  if (isBlobUrl(url)) {
    if (blobEnabled()) await del(url).catch(() => undefined);
    return;
  }
  if (!url.startsWith("/uploads/watches/")) return; // ne supprime que nos propres fichiers (pas les photos de démo)
  await unlink(path.join(DIR, path.basename(url))).catch(() => undefined);
}
