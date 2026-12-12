import Link from "next/link";
import { LogoMark } from "@/components/Logo";

const link = "py-1.5 hover:text-gold-light";

export function SiteHeader({ overlay = false, active }: { overlay?: boolean; active?: "collection" | "maison" | "contact" }) {
  const on = (k: string) => (active === k ? " text-gold-light" : "");
  return (
    <header className={`${overlay ? "relative" : "bg-ink"} border-b border-gold/20 text-ivory`}>
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6 px-6 py-5 md:px-10">
        <nav className="flex flex-1 basis-60 flex-wrap gap-9 text-[11px] uppercase tracking-[.28em]">
          <Link className={link + on("collection")} href="/collection">Collections</Link>
          <Link className={link + on("maison")} href="/maison">La Maison</Link>
        </nav>
        <Link href="/" className="flex flex-col items-center gap-2" aria-label="Verdone, accueil">
          <LogoMark />
          <span className="pl-[.45em] font-serif text-2xl tracking-[.45em] text-gold">VERDONE</span>
        </Link>
        <div className="flex flex-1 basis-60 flex-wrap items-center justify-end gap-7 text-[11px] uppercase tracking-[.28em]">
          <Link className={link + on("contact")} href="/maison#contact">Contact</Link>
          <Link href="/collection" aria-label="Rechercher une montre" className="flex h-11 w-11 items-center justify-center hover:text-gold-light">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
