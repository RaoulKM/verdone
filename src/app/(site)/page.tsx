import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/site/Header";
import { WatchCard } from "@/components/site/WatchCard";

export const dynamic = "force-dynamic";

const cardSelect = {
  slug: true, name: true, salePrice: true, shortLabel: true, tag: true, stockQty: true,
  brand: { select: { name: true } },
  images: { orderBy: { position: "asc" as const }, take: 1, select: { url: true, alt: true } },
};

export default async function Home() {
  const [featured, settings] = await Promise.all([
    prisma.watch.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: 4, select: cardSelect }),
    getSettings(),
  ]);

  return (
    <>
      {/* HERO */}
      <section className="relative flex min-h-[860px] flex-col overflow-hidden">
        <Image src="/images/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[70%_50%]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,26,20,.92)_0%,rgba(8,26,20,.55)_50%,rgba(8,26,20,.1)_100%)]" />
        <SiteHeader overlay />
        <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 items-center px-6 md:px-10">
          <div className="max-w-[700px] pt-20 pb-28">
            <p className="eyebrow mb-7">Collection {new Date().getFullYear() + 1}</p>
            <h1 className="font-serif text-6xl leading-[.95] font-light md:text-[104px]">
              Le temps<br />se porte <em className="text-gold-light">avec éclat.</em>
            </h1>
            <p className="mt-8 mb-11 max-w-[460px] text-base leading-8 text-[#c3cdc6]">
              Des garde-temps d&apos;exception, choisis un à un pour ceux qui considèrent chaque minute comme une affaire de style.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/collection" className="btn-gold">Découvrir la collection <span aria-hidden>→</span></Link>
              <Link href="/maison" className="btn-ghost">Notre maison</Link>
            </div>
          </div>
        </div>
      </section>

      {/* SÉLECTION */}
      <section className="px-6 py-32 md:px-10">
        <div className="mx-auto max-w-[1320px]">
          <div className="mb-16 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-5">Sélection du moment</p>
              <h2 className="font-serif text-5xl leading-none font-light md:text-[64px]">Pièces <em className="text-gold-light">signature</em></h2>
            </div>
            <Link href="/collection" className="btn-ghost">Toute la collection →</Link>
          </div>
          {featured.length ? (
            <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-7">
              {featured.map((w) => <WatchCard key={w.slug} w={w} />)}
            </div>
          ) : (
            <p className="text-sage">La collection arrive bientôt.</p>
          )}
        </div>
      </section>

      {/* HISTOIRE */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-20 px-6 py-32 md:px-10">
          <div className="relative min-w-0 flex-1 basis-[480px]">
            <div className="relative aspect-[4/5] w-[88%]">
              <Image src="/images/wrist.jpg" alt="Montre portée avec un costume" fill sizes="50vw" className="object-cover" />
            </div>
            <div className="absolute right-0 -bottom-12 flex aspect-square w-[46%] flex-col justify-between bg-ink-2 p-8 text-ivory outline outline-1 -outline-offset-[12px] outline-gold">
              <span className="font-serif text-6xl leading-[.9] text-gold-light">Verdone</span>
              <span className="text-[11px] uppercase tracking-[.3em] text-[#c3cdc6]">Le choix<br />d&apos;une exigence</span>
            </div>
          </div>
          <div className="min-w-0 flex-1 basis-[420px]">
            <p className="eyebrow mb-6 !text-gold-dark">Notre histoire</p>
            <h2 className="font-serif text-5xl leading-none font-light md:text-[68px]">Le temps,<br /><em>choisi avec soin.</em></h2>
            <p className="mt-8 mb-5 max-w-[460px] leading-8 text-[#33443d]">
              Chez Verdone, une montre n&apos;est jamais un simple accessoire. C&apos;est une affirmation : celle d&apos;un style, d&apos;une exigence, d&apos;une manière d&apos;habiter le temps.
            </p>
            <p className="mb-11 max-w-[460px] font-serif text-2xl leading-snug italic text-gold-dark">« Nous ne vendons pas l&apos;heure. Nous vendons la façon de la porter. »</p>
            <Link href="/maison" className="inline-flex gap-3.5 bg-ink-2 px-8 py-[19px] text-[11px] font-semibold uppercase tracking-[.3em] text-ivory">Découvrir la Maison →</Link>
          </div>
        </div>
      </section>

      {/* GARANTIES */}
      <section className="border-y border-gold/20 bg-ink-2">
        <div className="mx-auto grid max-w-[1320px] grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {[
            ["Pièces contrôlées", "Une à une, à réception"],
            ["Garantie", settings.warranty || "Garantie vendeur"],
            ["Livraison privée", settings.delivery || "Partout en ville"],
            ["Écrin Verdone", "Remise dans son coffret"],
          ].map(([t, s]) => (
            <div key={t} className="border-gold/15 px-8 py-13 text-center not-last:border-r">
              <p className="text-[11px] font-semibold uppercase tracking-[.3em]">{t}</p>
              <p className="mt-1.5 font-serif text-lg italic text-mist">{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* UNIVERS */}
      <section className="px-6 py-32 md:px-10">
        <div className="mx-auto max-w-[1320px]">
          <p className="mb-5 text-center text-[11px] uppercase tracking-[.4em] text-gold">Nos univers</p>
          <h2 className="mb-16 text-center font-serif text-5xl leading-none font-light md:text-[64px]">À chacun <em className="text-gold-light">son temps</em></h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-7">
            {[
              ["Homme", "/images/homme.jpg", "HOMME"],
              ["Femme", "/images/femme.jpg", "FEMME"],
            ].map(([label, src, g]) => (
              <Link key={g} href={`/collection?genre=${g}`} className="group relative block h-[620px] overflow-hidden">
                <Image src={src} alt={`Collection ${label}`} fill sizes="50vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,26,20,.85)_0%,rgba(8,26,20,0)_55%)]" />
                <div className="absolute inset-x-11 bottom-11 flex items-end justify-between">
                  <div>
                    <p className="mb-1.5 text-[11px] uppercase tracking-[.4em] text-gold">Collection</p>
                    <p className="font-serif text-[64px] leading-none font-light">{label}</p>
                  </div>
                  <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BANDEAU */}
      <section className="relative overflow-hidden border-t border-gold/20 bg-ink-2 px-6 py-30 text-center">
        <p aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif text-[300px] leading-none tracking-[.1em] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(212,175,90,.35)]">VERDONE</p>
        <div className="relative">
          <p className="mb-5 text-[11px] uppercase tracking-[.4em] text-gold">L&apos;art du détail</p>
          <h2 className="mb-11 font-serif text-5xl leading-none font-light md:text-[72px]">L&apos;élégance,<br /><em className="text-gold-light">à chaque seconde.</em></h2>
          <Link href="/collection" className="btn-gold">Entrer dans la boutique →</Link>
        </div>
      </section>
    </>
  );
}
