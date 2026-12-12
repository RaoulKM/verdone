import Link from "next/link";
import { getSettings } from "@/lib/settings";
import { NewsletterForm } from "./NewsletterForm";

export async function SiteFooter() {
  const s = await getSettings();
  return (
    <footer className="border-t border-gold/20 bg-[#06140f] text-mist">
      <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-10 px-5 pt-16 pb-10 md:gap-14 md:px-10 md:pt-20 md:pb-12">
        <div className="basis-72">
          <p className="font-serif text-[32px] tracking-[.45em] text-gold">VERDONE</p>
          <p className="mt-4 text-sm leading-7 font-light">Montres d&apos;exception.{s.city && <><br />{s.city}</>}</p>
        </div>
        <nav className="flex flex-col gap-3.5 text-[11px] uppercase tracking-[.28em]">
          <Link className="hover:text-gold-light" href="/collection">Collections</Link>
          <Link className="hover:text-gold-light" href="/maison">La Maison</Link>
          <Link className="hover:text-gold-light" href="/maison#contact">Contact</Link>
        </nav>
        <NewsletterForm />
      </div>
      <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-3 border-t border-white/[.06] px-6 pt-6 pb-9 text-xs text-[#7d8f86] md:px-10">
        <span>© {new Date().getFullYear()} Verdone. Tous droits réservés.</span>
        <span className="font-serif text-lg italic text-gold">Le temps est précieux.</span>
      </div>
    </footer>
  );
}
