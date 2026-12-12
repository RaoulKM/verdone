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

export function WatchCard({ w, tone = "dark" }: { w: CardWatch; tone?: "dark" | "light" }) {
  const img = w.images[0];
  const dark = tone === "dark";
  return (
    <Link href={`/montres/${w.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden bg-ink-3">
        {img ? (
          <Image src={img.url} alt={img.alt ?? w.name} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-sage">Photo à venir</div>
        )}
        {w.stockQty <= 0 ? (
          <span className="absolute top-4 left-4 border border-ivory/40 bg-ink/70 px-3 py-1.5 text-[10px] uppercase tracking-[.25em] text-ivory">Sur commande</span>
        ) : w.tag ? (
          <span className="absolute top-4 left-4 bg-gold px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.25em] text-ink">{w.tag}</span>
        ) : null}
      </div>
      <div className="flex items-baseline justify-between gap-3 pt-5">
        <p className={`font-serif text-[26px] leading-tight ${dark ? "text-ivory" : "text-ink"}`}>{w.name}</p>
        <p className={`flex-none whitespace-nowrap text-[13px] ${dark ? "text-gold-light" : "text-gold-dark"}`}>{money(w.salePrice)} FCFA</p>
      </div>
      <p className={`mt-1.5 text-[11px] uppercase tracking-[.25em] ${dark ? "text-sage" : "text-[#4a5a53]"}`}>
        {[w.brand?.name, w.shortLabel].filter(Boolean).join(" · ")}
      </p>
    </Link>
  );
}
