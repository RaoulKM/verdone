import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink p-6 text-center text-ivory">
      <div className="flex flex-col items-center gap-5">
        <LogoMark size={56} />
        <p className="eyebrow">Erreur 404</p>
        <h1 className="font-serif text-5xl font-light">Cette page s&apos;est arrêtée.</h1>
        <p className="max-w-md text-mist">La page demandée n&apos;existe pas ou a été déplacée.</p>
        <Link href="/" className="btn-gold mt-2">Retour à l&apos;accueil</Link>
      </div>
    </main>
  );
}
