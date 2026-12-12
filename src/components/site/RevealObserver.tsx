"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/** Fait apparaître les éléments [data-reveal] quand ils entrent à l'écran. Sans JavaScript, tout reste visible. */
export function RevealObserver() {
  const pathname = usePathname();
  const search = useSearchParams();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)"));
    // Ce qui est déjà visible apparaît tout de suite (pas de clignotement)
    for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.92) el.classList.add("is-in");
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    els.filter((el) => !el.classList.contains("is-in")).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname, search]);
  return null;
}
