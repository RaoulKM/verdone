"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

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
      <div
        id="menu-mobile"
        className={`fixed inset-0 z-50 flex flex-col justify-between bg-ink px-7 pt-28 pb-10 transition-[opacity,visibility] duration-500 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <nav className="flex flex-col gap-1">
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
    </div>
  );
}
