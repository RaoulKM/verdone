import { handleUpload, handleUploadPresigned, type HandleUploadBody, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { issueSignedToken } from "@vercel/blob";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { ALLOWED, MAX_BYTES, blobToken } from "@/lib/uploads";

/**
 * Autorise l'envoi direct d'une photo du navigateur vers Vercel Blob, pour les utilisateurs connectés du dashboard.
 *  - "blob.generate-client-token" : mode classique (BLOB_READ_WRITE_TOKEN)
 *  - "blob.generate-presigned-url" : nouveau mode Vercel (store relié au projet, BLOB_STORE_ID + OIDC)
 * L'avis de fin d'envoi vient de Vercel et est vérifié par signature.
 */
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody | HandleUploadPresignedBody;
  const asksForUpload = body.type === "blob.generate-client-token" || body.type === "blob.generate-presigned-url";
  if (asksForUpload && !(await isSignedIn())) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }
  const check = async (pathname: string) => {
    if (!(await isSignedIn())) throw new Error("Non autorisé");
    if (!pathname.startsWith("watches/")) throw new Error("Chemin non autorisé");
  };
  try {
    if (body.type === "blob.generate-presigned-url") {
      const json = await handleUploadPresigned({
        body: body as HandleUploadPresignedBody,
        request,
        getSignedToken: async (pathname) => {
          await check(pathname);
          const token = await issueSignedToken({
            pathname,
            operations: ["put"],
            allowedContentTypes: Object.keys(ALLOWED),
            maximumSizeInBytes: MAX_BYTES,
            validUntil: Date.now() + 10 * 60 * 1000,
          });
          return { token, urlOptions: { allowedContentTypes: Object.keys(ALLOWED), maximumSizeInBytes: MAX_BYTES, addRandomSuffix: true } };
        },
      });
      return NextResponse.json(json);
    }
    const json = await handleUpload({
      body: body as HandleUploadBody,
      request,
      token: blobToken(),
      onBeforeGenerateToken: async (pathname) => {
        await check(pathname);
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
