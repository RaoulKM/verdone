"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LogoMark } from "@/components/Logo";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/collection", label: "Collections" },
  { href: "/collection?genre=HOMME", label: "Homme" },
  { href: "/collection?genre=FEMME", label: "Femme" },
  { href: "/maison", label: "La Maison" },
  { href: "/maison#contact", label: "Contact" },
];

/** Menu plein écran pour mobile et tablette. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const path = usePathname();
  useEffect(() => setMounted(true), []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const overlay = (
      <div
          id="menu-mobile"
          className={`fixed inset-0 z-[90] flex h-[100dvh] flex-col justify-between overflow-y-auto bg-ink px-7 pt-5 pb-10 md:hidden transition-[opacity,visibility] duration-500 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
        >
          <div className="flex items-center justify-between">
            <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-3" aria-label="Verdone, accueil">
              <LogoMark size={36} />
              <span className="pl-[.45em] font-serif text-xl tracking-[.45em] text-gold">VERDONE</span>
            </Link>
            <button type="button" aria-label="Fermer le menu" onClick={() => setOpen(false)} className="relative flex h-11 w-11 items-center justify-center">
              <span className="absolute block h-px w-7 rotate-45 bg-gold" />
              <span className="absolute block h-px w-7 -rotate-45 bg-gold" />
            </button>
          </div>
          <nav className="mt-10 flex flex-col gap-1">
            {LINKS.map((l, i) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
                className={`border-b border-gold/15 py-3.5 font-serif text-[38px] leading-tight font-light text-ivory transition-all duration-700 ${open ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <p className={`text-[11px] uppercase tracking-[.35em] text-gold transition-opacity delay-500 duration-700 ${open ? "opacity-100" : "opacity-0"}`}>Verdone · Montres d&apos;exception</p>
        </div>
  );

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="menu-mobile"
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        onClick={() => setOpen(!open)}
        className="relative z-[60] flex h-11 w-11 flex-col items-center justify-center gap-[7px]"
      >
        <span className={`block h-px w-7 bg-gold transition-transform duration-500 ${open ? "translate-y-[4px] rotate-45" : ""}`} />
        <span className={`block h-px w-7 bg-gold transition-transform duration-500 ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
      </button>
      {mounted && createPortal(overlay, document.body)}
    </div>
  );
}
