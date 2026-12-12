import { get } from "@vercel/blob";
import { blobToken, isBlobUrl } from "@/lib/uploads";

/**
 * Sert une photo stockée sur Vercel Blob : /media/<hôte du store>/watches/<fichier>.
 * Fonctionne avec un store public ou privé (lecture côté serveur avec les identifiants du projet).
 */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const url = `https://${parts.map(encodeURIComponent).join("/")}`;
  if (!isBlobUrl(url)) return new Response("Introuvable", { status: 404 });
  const access = new URL(url).hostname.includes(".private.") ? "private" : "public";
  try {
    const res = await get(url, { access, token: blobToken() });
    if (!res || res.statusCode !== 200) return new Response("Introuvable", { status: 404 });
    return new Response(res.stream, {
      headers: { "Content-Type": res.blob.contentType, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Introuvable", { status: 404 });
  }
}
