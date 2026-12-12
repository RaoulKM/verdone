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
      <section className="relative flex min-h-[100svh] flex-col overflow-hidden bg-ink md:min-h-[860px]">
        <div aria-hidden className="absolute inset-y-0 right-0 left-0 overflow-hidden lg:left-[24%]">
          <Image src="/images/hero.jpg" alt="" fill priority sizes="(min-width: 1024px) 76vw, 100vw" className="v-zoom object-cover object-[60%_50%]" />
          <div className="absolute inset-y-0 left-0 hidden w-[30%] bg-[linear-gradient(90deg,#081A14,rgba(8,26,20,0))] lg:block" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,26,20,.92)_0%,rgba(8,26,20,.55)_45%,rgba(8,26,20,.05)_100%)]" />
        <div className="v-down relative z-10" style={{ ["--d" as string]: "300ms" }}><SiteHeader overlay /></div>
        <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 items-end px-5 md:items-center md:px-10">
          <div className="max-w-[700px] pt-16 pb-16 md:pt-20 md:pb-28">
            <p className="eyebrow v-line v-in mb-7" style={{ ["--d" as string]: "200ms" }}>Collection {new Date().getFullYear() + 1}</p>
            <h1 className="font-serif text-[54px] leading-[.95] font-light sm:text-7xl md:text-[104px]">
              <span className="v-in block" style={{ ["--d" as string]: "350ms" }}>Le temps</span>
              <span className="v-in block" style={{ ["--d" as string]: "550ms" }}>se porte <em className="text-gold-light">avec éclat.</em></span>
            </h1>
            <p className="v-in mt-6 mb-9 max-w-[460px] text-[15px] leading-7 md:mt-8 md:mb-11 md:text-base md:leading-8 text-[#c3cdc6]" style={{ ["--d" as string]: "800ms" }}>
              Des garde-temps d&apos;exception, choisis un à un pour ceux qui considèrent chaque minute comme une affaire de style.
            </p>
            <div className="v-in flex flex-wrap items-center gap-x-5 gap-y-3" style={{ ["--d" as string]: "1000ms" }}>
              <Link href="/collection" className="btn-gold">Découvrir la collection <span aria-hidden>→</span></Link>
              <Link href="/maison" className="btn-ghost">Notre maison</Link>
            </div>
          </div>
        </div>
      </section>

      {/* SÉLECTION */}
      <section className="px-5 py-20 md:px-10 md:py-32">
        <div className="mx-auto max-w-[1320px]">
          <div data-reveal className="mb-10 md:mb-16 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-5">Sélection du moment</p>
              <h2 className="font-serif text-[44px] leading-none font-light md:text-[64px]">Pièces <em className="text-gold-light">signature</em></h2>
            </div>
            <Link href="/collection" className="btn-ghost">Toute la collection →</Link>
          </div>
          {featured.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-7 lg:grid-cols-4">
              {featured.map((w, i) => <WatchCard key={w.slug} w={w} delay={i * 120} />)}
            </div>
          ) : (
            <p className="text-sage">La collection arrive bientôt.</p>
          )}
        </div>
      </section>

      {/* HISTOIRE */}
      <section className="bg-ivory text-ink">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center gap-16 px-5 py-20 md:gap-20 md:px-10 md:py-32">
          <div className="relative min-w-0 flex-1 basis-[300px] md:basis-[480px]">
            <div data-reveal="clip" className="relative aspect-[4/5] w-[88%]">
              <Image src="/images/wrist.jpg" alt="Montre portée avec un costume" fill sizes="50vw" className="object-cover" />
            </div>
            <div data-reveal style={{ ["--d" as string]: "500ms" }} className="absolute right-0 -bottom-12 flex aspect-square w-[46%] flex-col justify-between bg-ink-2 p-5 text-ivory md:p-8 outline outline-1 -outline-offset-[12px] outline-gold">
              <span className="font-serif text-3xl leading-[.9] text-gold-light sm:text-5xl lg:text-6xl">Verdone</span>
              <span className="text-[9px] uppercase tracking-[.3em] text-[#c3cdc6] md:text-[11px]">Le choix<br />d&apos;une exigence</span>
            </div>
          </div>
          <div data-reveal style={{ ["--d" as string]: "200ms" }} className="min-w-0 flex-1 basis-[300px] md:basis-[420px]">
            <p className="eyebrow mb-6 !text-gold-dark">Notre histoire</p>
            <h2 className="font-serif text-[44px] leading-none font-light md:text-[68px]">Le temps,<br /><em>choisi avec soin.</em></h2>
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
          ].map(([t, s], i) => (
            <div key={t} data-reveal style={{ ["--d" as string]: `${i * 120}ms` }} className="border-gold/15 px-8 py-13 text-center not-last:border-r">
              <p className="text-[11px] font-semibold uppercase tracking-[.3em]">{t}</p>
              <p className="mt-1.5 font-serif text-lg italic text-mist">{s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* UNIVERS */}
      <section className="px-5 py-20 md:px-10 md:py-32">
        <div className="mx-auto max-w-[1320px]">
          <div data-reveal><p className="mb-5 text-center text-[11px] uppercase tracking-[.4em] text-gold">Nos univers</p>
          <h2 className="mb-10 text-center font-serif text-[44px] md:mb-16 leading-none font-light md:text-[64px]">À chacun <em className="text-gold-light">son temps</em></h2></div>
          <div className="grid gap-4 md:grid-cols-2 md:gap-7">
            {[
              ["Homme", "/images/homme.jpg", "HOMME"],
              ["Femme", "/images/femme.jpg", "FEMME"],
            ].map(([label, src, g], i) => (
              <Link key={g} href={`/collection?genre=${g}`} data-reveal style={{ ["--d" as string]: `${i * 150}ms` }} className="group relative block h-[440px] overflow-hidden md:h-[620px]">
                <Image src={src} alt={`Collection ${label}`} fill sizes="50vw" className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.07]" />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(0deg,rgba(8,26,20,.85)_0%,rgba(8,26,20,0)_55%)]" />
                <div className="absolute inset-x-6 bottom-6 flex items-end justify-between md:inset-x-11 md:bottom-11">
                  <div>
                    <p className="mb-1.5 text-[11px] uppercase tracking-[.4em] text-gold">Collection</p>
                    <p className="font-serif text-5xl leading-none font-light md:text-[64px]">{label}</p>
                  </div>
                  <span aria-hidden className="flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold transition-all duration-500 group-hover:translate-x-1 group-hover:bg-gold group-hover:text-ink">→</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* BANDEAU */}
      <section className="relative overflow-hidden border-t border-gold/20 bg-ink-2 px-5 py-24 text-center md:py-30">
        <p aria-hidden className="v-drift pointer-events-none absolute top-1/2 left-1/2 font-serif text-[150px] leading-none md:text-[300px] tracking-[.1em] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgba(212,175,90,.35)]">VERDONE</p>
        <div data-reveal className="relative">
          <p className="mb-5 text-[11px] uppercase tracking-[.4em] text-gold">L&apos;art du détail</p>
          <h2 className="mb-9 font-serif text-[44px] leading-none font-light md:mb-11 md:text-[72px]">L&apos;élégance,<br /><em className="text-gold-light">à chaque seconde.</em></h2>
          <Link href="/collection" className="btn-gold">Entrer dans la boutique →</Link>
        </div>
      </section>
    </>
  );
}
