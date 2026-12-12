import "server-only";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";

/**
 * Stockage LOCAL des images dans storage/uploads (servies par la route /uploads/...).
 * Attention : sur Vercel, le disque est en lecture seule / non persistant.
 * Pour la production sur Vercel, remplacer saveImage/removeImage par Vercel Blob (même signature).
 */
const ALLOWED: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_BYTES = 5 * 1024 * 1024;
export const UPLOAD_ROOT = path.join(process.cwd(), "storage", "uploads");
const DIR = path.join(UPLOAD_ROOT, "watches");

export async function saveImage(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("Format non accepté (JPG, PNG ou WebP)");
  if (file.size > MAX_BYTES) throw new Error("Image trop lourde (5 Mo maximum)");
  await mkdir(DIR, { recursive: true });
  const name = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  await writeFile(path.join(DIR, name), Buffer.from(await file.arrayBuffer()));
  return `/uploads/watches/${name}`;
}

export async function removeImage(url: string) {
  if (!url.startsWith("/uploads/watches/")) return; // ne supprime que nos propres fichiers
  const name = path.basename(url);
  await unlink(path.join(DIR, name)).catch(() => undefined);
}
