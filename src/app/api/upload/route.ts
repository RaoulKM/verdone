import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ALLOWED, MAX_BYTES } from "@/lib/uploads";

/** Délivre un jeton d'envoi Vercel Blob aux utilisateurs connectés du dashboard. */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  // Demande de jeton : seulement pour un utilisateur connecté du dashboard.
  // (L'avis de fin d'envoi vient de Vercel et est vérifié par signature dans handleUpload.)
  if (body.type === "blob.generate-client-token" && !(await isSignedIn())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await isSignedIn())) throw new Error("Non autorisé");
        if (!pathname.startsWith("watches/")) throw new Error("Chemin non autorisé");
        return { allowedContentTypes: Object.keys(ALLOWED), maximumSizeInBytes: MAX_BYTES, addRandomSuffix: true };
      },
      // La photo est rattachée à la montre par le formulaire : rien à faire ici.
      onUploadCompleted: async () => {},
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}

async function isSignedIn() {
  const session = await getSession();
  if (!session) return false;
  return Boolean(await prisma.user.findUnique({ where: { id: session.userId }, select: { id: true } }));
}
