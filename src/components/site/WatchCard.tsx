import Link from "next/link";
import Image from "next/image";
import { money } from "@/lib/format";

export type CardWatch = {
  slug: string;
  name: string;
  salePrice: number;
  shortLabel: string | null;
  tag: string | null;
  stockQty: number;
  brand?: { name: string } | null;
  images: { url: string; alt: string | null }[];
};

export function WatchCard({ w, tone = "dark", delay = 0 }: { w: CardWatch; tone?: "dark" | "light"; delay?: number }) {
  const img = w.images[0];
  const dark = tone === "dark";
  return (
    <Link href={`/montres/${w.slug}`} data-reveal style={{ ["--d" as string]: `${delay}ms` }} className="v-card group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-ink-3">
        {img ? (
          <Image src={img.url} alt={img.alt ?? w.name} fill sizes="(max-width: 768px) 100vw, 25vw" className="v-card-img object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-sage">Photo à venir</div>
        )}
        {w.stockQty <= 0 ? (
          <span className="absolute top-3 left-3 border md:top-4 md:left-4 border-ivory/40 bg-ink/70 px-3 py-1.5 text-[10px] uppercase tracking-[.25em] text-ivory">Sur commande</span>
        ) : w.tag ? (
          <span className="absolute top-3 left-3 bg-gold px-2.5 py-1.5 text-[9px] md:top-4 md:left-4 md:px-3 md:text-[10px] font-bold uppercase tracking-[.25em] text-ink">{w.tag}</span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1 pt-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3 md:pt-5">
        <p className={`font-serif text-[22px] leading-tight md:text-[26px] ${dark ? "text-ivory" : "text-ink"}`}>{w.name}</p>
        <p className={`flex-none whitespace-nowrap text-[13px] ${dark ? "text-gold-light" : "text-gold-dark"}`}>{money(w.salePrice)} FCFA</p>
      </div>
      <span aria-hidden className={`v-card-line mt-3 block h-px ${dark ? "bg-gold/70" : "bg-gold-dark/60"}`} />
      <p className={`mt-2.5 text-[10px] uppercase tracking-[.2em] md:text-[11px] md:tracking-[.25em] ${dark ? "text-sage" : "text-[#4a5a53]"}`}>
        {[w.brand?.name, w.shortLabel].filter(Boolean).join(" · ")}
      </p>
    </Link>
  );
}
