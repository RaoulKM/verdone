import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { MobileMenu } from "./MobileMenu";

const link = "py-1.5 transition-colors duration-300 hover:text-gold-light";

export function SiteHeader({ overlay = false, active }: { overlay?: boolean; active?: "collection" | "maison" | "contact" }) {
  const on = (k: string) => (active === k ? " text-gold-light" : "");
  return (
    <header className={`${overlay ? "relative" : "bg-ink"} border-b border-gold/20 text-ivory`}>
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-6 px-5 py-4 md:px-10 md:py-5">
        <nav className="hidden flex-1 basis-60 flex-wrap gap-9 text-[11px] uppercase tracking-[.28em] md:flex">
          <Link className={link + on("collection")} href="/collection">Collections</Link>
          <Link className={link + on("maison")} href="/maison">La Maison</Link>
        </nav>
        <Link href="/" className="v-logo relative z-[60] flex items-center gap-3 md:flex-col md:gap-2 [&_svg]:h-9 [&_svg]:w-9 md:[&_svg]:h-[46px] md:[&_svg]:w-[46px]" aria-label="Verdone, accueil">
          <LogoMark />
          <span className="pl-[.45em] font-serif text-xl tracking-[.45em] text-gold md:text-2xl">VERDONE</span>
        </Link>
        <div className="hidden flex-1 basis-60 flex-wrap items-center justify-end gap-7 text-[11px] uppercase tracking-[.28em] md:flex">
          <Link className={link + on("contact")} href="/maison#contact">Contact</Link>
          <Link href="/collection" aria-label="Rechercher une montre" className="flex h-11 w-11 items-center justify-center transition-colors hover:text-gold-light">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </Link>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
