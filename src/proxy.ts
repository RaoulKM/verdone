import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Vérification "optimiste" de la session pour l'espace admin.
// La vérification complète (utilisateur en base) est faite dans chaque page via requireUser().
export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  const token = req.cookies.get("verdone_session")?.value;
  let ok = false;
  if (token && process.env.SESSION_SECRET) {
    try {
      await jwtVerify(token, new TextEncoder().encode(process.env.SESSION_SECRET), { algorithms: ["HS256"] });
      ok = true;
    } catch {
      ok = false;
    }
  }
  if (!ok) return NextResponse.redirect(new URL("/admin/login", req.nextUrl));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
