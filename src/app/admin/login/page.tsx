import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LogoMark } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Connexion · Verdone", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Login() {
  if (await getSession()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(90%_70%_at_50%_0%,#173527_0%,#081A14_70%)] p-6 font-sans text-ivory">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <LogoMark size={58} />
          <p className="font-serif text-3xl tracking-[.3em]">VERDONE</p>
          <p className="text-xs uppercase tracking-[.35em] text-gold">Espace boutique</p>
        </div>
        <div className="card p-7">
          <h1 className="mb-5 font-serif text-[28px] leading-none font-semibold">Connexion</h1>
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
