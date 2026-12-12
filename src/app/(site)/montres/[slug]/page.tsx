import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { money, GENDER_LABEL } from "@/lib/format";
import { SiteHeader } from "@/components/site/Header";
import { WatchCard } from "@/components/site/WatchCard";
import { Gallery } from "@/components/site/Gallery";

export const dynamic = "force-dynamic";
type Params = Promise<{ slug: string }>;

async function load(slug: string) {
  return prisma.watch.findFirst({
    where: { slug, published: true },
    include: { brand: true, images: { orderBy: { position: "asc" } } },
  });
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const w = await load((await params).slug);
  return { title: w?.name ?? "Montre", description: w?.description ?? undefined };
}

export default async function WatchPage({ params }: { params: Params }) {
  const w = await load((await params).slug);
  if (!w) notFound();
  const [settings, related] = await Promise.all([
    getSettings(),
    prisma.watch.findMany({
      where: { published: true, id: { not: w.id }, gender: w.gender },
      take: 4, orderBy: { createdAt: "desc" },
      select: { slug: true, name: true, salePrice: true, shortLabel: true, tag: true, stockQty: true, brand: { select: { name: true } }, images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } } },
    }),
  ]);
  const wa = settings.whatsapp.replace(/[^\d]/g, "");
  const waText = encodeURIComponent(`Bonjour Verdone, je suis intéressé(e) par la montre ${w.name} (réf. ${w.reference}).`);
  const specs: [string, string | null | undefined][] = [
    ["Mouvement", w.movement], ["Diamètre", w.diameterMm ? `${w.diameterMm} mm` : null], ["Boîtier", w.caseMaterial],
    ["Verre", w.glass], ["Bracelet", w.strap], ["Étanchéité", w.waterResistance],
  ];

  return (
    <>
      <SiteHeader active="collection" />
      <section className="bg-ivory px-5 pt-6 pb-16 text-ink md:px-8 md:pt-8 md:pb-20">
        <div className="mx-auto max-w-[1240px]">
          <p className="mb-7 text-xs tracking-[.14em] text-[#4a5a53]"><Link href="/">Accueil</Link> / <Link href="/collection">Collections</Link> / <span className="text-gold-dark">{w.name}</span></p>
          <div className="flex flex-wrap gap-8 md:gap-14">
            <div className="v-in flex min-w-0 flex-1 basis-[300px] md:basis-[520px]"><Gallery images={w.images.map((i) => ({ url: i.url, alt: i.alt ?? w.name }))} /></div>
            <div className="v-in min-w-0 flex-1 basis-[300px] md:basis-[400px]" style={{ ["--d" as string]: "200ms" }}>
              <p className="mb-2 text-xs uppercase tracking-[.2em] text-gold-dark">{[w.brand?.name, GENDER_LABEL[w.gender]].filter(Boolean).join(" · ")}</p>
              <h1 className="font-serif text-5xl leading-none font-light md:text-6xl">{w.name}</h1>
              <p className="mt-2 text-[13px] text-[#6a7a73]">Réf. {w.reference}</p>
              <div className="my-6 flex flex-wrap items-center gap-4">
                <p className="text-[28px] font-semibold">{money(w.salePrice)} FCFA</p>
                {w.stockQty > 0 ? (
                  <span className="inline-flex items-center gap-1.5 bg-[#dcefd9] px-3 py-1.5 text-xs font-semibold text-[#1e5a2a]"><span className="h-2 w-2 rounded-full bg-[#2e8b3e]" />En stock{w.stockQty <= 2 ? ` · ${w.stockQty} pièce${w.stockQty > 1 ? "s" : ""}` : ""}</span>
                ) : (
                  <span className="bg-[#f6ebd2] px-3 py-1.5 text-xs font-semibold text-[#7a4b00]">Sur commande</span>
                )}
              </div>
              {w.description && <p className="mb-7 leading-8 whitespace-pre-line text-[#33443d]">{w.description}</p>}
              <div className="mb-7 flex flex-col gap-3">
                <Link href={`/maison?montre=${w.id}#contact`} className="flex min-h-[52px] items-center justify-center bg-ink text-[13px] font-semibold uppercase tracking-[.18em] text-ivory">Commander cette montre</Link>
                {wa && (
                  <a href={`https://wa.me/${wa}?text=${waText}`} target="_blank" rel="noopener noreferrer" className="flex min-h-[52px] items-center justify-center gap-2.5 border border-ink text-[13px] font-semibold uppercase tracking-[.18em]">
                    Commander via WhatsApp
                  </a>
                )}
              </div>
              <div className="grid grid-cols-3 gap-3 border-y border-[#ddd3bf] py-4 text-center text-xs text-[#33443d]">
                <div>Authenticité<br />garantie</div><div>Livraison<br />suivie</div><div>Livrée en<br />écrin Verdone</div>
              </div>
              <h2 className="mt-8 mb-3.5 text-xs font-bold uppercase tracking-[.2em]">Caractéristiques</h2>
              <table className="w-full border-separate border-spacing-0 text-sm">
                <tbody>
                  {specs.filter(([, v]) => v).map(([k, v]) => (
                    <tr key={k}><th scope="row" className="w-[42%] border-b border-[#d6cbb5] py-3 text-left font-medium text-[#4a5a53]">{k}</th><td className="border-b border-[#d6cbb5] py-3">{v}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="bg-ivory-2 px-5 pt-14 pb-20 text-ink md:px-8 md:pt-18 md:pb-24">
          <div className="mx-auto max-w-[1240px]">
            <h2 className="mb-9 text-center font-serif text-5xl font-light uppercase tracking-[.04em]">Vous aimerez aussi</h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))] md:gap-6">
              {related.map((r, i) => <WatchCard key={r.slug} w={r} tone="light" delay={i * 120} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
