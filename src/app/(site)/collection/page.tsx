import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { SiteHeader } from "@/components/site/Header";
import { WatchCard } from "@/components/site/WatchCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Collection" };

const PER_PAGE = 12;
type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Collection({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const genre = one(sp.genre);
  const marque = one(sp.marque);
  const bracelet = one(sp.bracelet);
  const dispo = one(sp.dispo) === "1";
  const tri = one(sp.tri) || "recent";
  const q = one(sp.q).trim();
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const where: Prisma.WatchWhereInput = {
    published: true,
    ...(genre && ["HOMME", "FEMME", "MIXTE"].includes(genre) ? { gender: genre as "HOMME" | "FEMME" | "MIXTE" } : {}),
    ...(marque ? { brand: { name: marque } } : {}),
    ...(bracelet ? { strap: { contains: bracelet, mode: "insensitive" } } : {}),
    ...(dispo ? { stockQty: { gt: 0 } } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { reference: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const orderBy: Prisma.WatchOrderByWithRelationInput =
    tri === "prix-asc" ? { salePrice: "asc" } : tri === "prix-desc" ? { salePrice: "desc" } : { createdAt: "desc" };

  const [watches, total, brands, counts] = await Promise.all([
    prisma.watch.findMany({
      where, orderBy, skip: (page - 1) * PER_PAGE, take: PER_PAGE,
      select: { slug: true, name: true, salePrice: true, shortLabel: true, tag: true, stockQty: true, brand: { select: { name: true } }, images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } } },
    }),
    prisma.watch.count({ where }),
    prisma.brand.findMany({ where: { watches: { some: { published: true } } }, orderBy: { name: "asc" } }),
    prisma.watch.groupBy({ by: ["gender"], where: { published: true }, _count: true }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const countOf = (g: string) => counts.find((c) => c.gender === g)?._count ?? 0;
  const qs = (p: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ genre, marque, bracelet, tri, q, dispo: dispo ? "1" : "" })) if (v) u.set(k, v);
    u.set("page", String(p));
    return `/collection?${u}`;
  };
  const legend = "mb-3 text-xs font-semibold uppercase tracking-[.16em] text-gold-dark";
  const radio = "flex items-center gap-2.5 py-1";

  return (
    <>
      <SiteHeader active="collection" />
      <section className="relative overflow-hidden">
        <Image src="/images/d3.jpg" alt="" fill priority sizes="100vw" className="v-zoom object-cover object-[60%_50%]" />
        <div aria-hidden className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,26,20,.95)_0%,rgba(8,26,20,.6)_55%,rgba(8,26,20,.25)_100%)]" />
        <div className="relative mx-auto max-w-[1240px] px-5 pt-16 pb-16 md:px-8 md:pt-28 md:pb-30">
          <p className="v-in mb-4 text-xs tracking-[.14em] text-sage"><Link href="/">Accueil</Link> / <span className="text-gold">Collections</span></p>
          <h1 className="v-in font-serif text-[56px] leading-none font-light md:text-[88px]" style={{ ["--d" as string]: "150ms" }}>La <em className="text-gold-light">collection</em></h1>
          <p className="v-in mt-3 max-w-[520px] leading-7 text-[#c3cdc6]" style={{ ["--d" as string]: "300ms" }}>Toutes nos montres disponibles, mises à jour en temps réel depuis notre stock.</p>
        </div>
      </section>

      <section className="bg-ivory px-5 pt-8 pb-20 text-ink md:px-8 md:pt-12 md:pb-24">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-start gap-6 md:gap-12">
          <div className="w-full lg:max-w-[260px] lg:flex-1 lg:basis-56">
          <input id="filtres" type="checkbox" className="peer sr-only" />
          <label htmlFor="filtres" className="flex min-h-11 w-full cursor-pointer items-center justify-between border border-ink px-4 text-xs font-bold uppercase tracking-[.2em] lg:hidden">Filtrer la collection <span aria-hidden>＋</span></label>
          <form className="hidden pt-5 text-sm peer-checked:block lg:block lg:pt-0" action="/collection">
            <p className="mb-5 hidden text-xs font-bold uppercase tracking-[.2em] lg:block">Filtrer</p>
            <label className="mb-5 block"><span className="sr-only">Rechercher</span>
              <input name="q" defaultValue={q} placeholder="Modèle, référence…" className="w-full border border-[#cdbf9f] bg-[#f7f2e8] px-3 py-2.5" />
            </label>
            <fieldset className="border-t border-[#ddd3bf] py-4">
              <legend className={legend}>Genre</legend>
              <label className={radio}><input type="radio" name="genre" value="" defaultChecked={!genre} className="accent-ink" /> Tous</label>
              {(["HOMME", "FEMME", "MIXTE"] as const).map((g) => (
                <label key={g} className={radio}><input type="radio" name="genre" value={g} defaultChecked={genre === g} className="accent-ink" />{g[0] + g.slice(1).toLowerCase()}<span className="ml-auto text-[#6a7a73]">{countOf(g)}</span></label>
              ))}
            </fieldset>
            {brands.length > 0 && (
              <fieldset className="border-t border-[#ddd3bf] py-4">
                <legend className={legend}>Marque</legend>
                <label className={radio}><input type="radio" name="marque" value="" defaultChecked={!marque} className="accent-ink" /> Toutes</label>
                {brands.map((b) => <label key={b.id} className={radio}><input type="radio" name="marque" value={b.name} defaultChecked={marque === b.name} className="accent-ink" />{b.name}</label>)}
              </fieldset>
            )}
            <fieldset className="border-t border-[#ddd3bf] py-4">
              <legend className={legend}>Bracelet</legend>
              <select name="bracelet" defaultValue={bracelet} className="w-full border border-[#cdbf9f] bg-[#f7f2e8] px-3 py-2.5">
                <option value="">Tous</option><option>Acier</option><option>Cuir</option><option>Maille</option>
              </select>
            </fieldset>
            <label className="flex items-center gap-2.5 border-y border-[#ddd3bf] py-4"><input type="checkbox" name="dispo" value="1" defaultChecked={dispo} className="h-[18px] w-[18px] accent-ink" /> En stock uniquement</label>
            <input type="hidden" name="tri" value={tri} />
            <button className="mt-5 min-h-11 w-full bg-ink text-xs uppercase tracking-[.2em] text-ivory">Appliquer</button>
          </form>
          </div>

          <div className="min-w-0 flex-[999_1_560px]">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-[#4a5a53]">{total} montre{total > 1 ? "s" : ""}</p>
              <form action="/collection" className="flex items-center gap-2.5 text-sm">
                {Object.entries({ genre, marque, bracelet, q, dispo: dispo ? "1" : "" }).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
                <label htmlFor="tri">Trier par</label>
                <select id="tri" name="tri" defaultValue={tri} className="border border-[#cdbf9f] bg-[#f7f2e8] px-3 py-2.5">
                  <option value="recent">Nouveautés</option><option value="prix-asc">Prix croissant</option><option value="prix-desc">Prix décroissant</option>
                </select>
                <button className="border border-ink px-3 py-2.5 text-xs uppercase tracking-widest">OK</button>
              </form>
            </div>
            {watches.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] md:gap-x-6">
                {watches.map((w, i) => <WatchCard key={w.slug} w={w} tone="light" delay={(i % 4) * 100} />)}
              </div>
            ) : (
              <p className="py-20 text-center font-serif text-3xl text-[#4a5a53]">Aucune montre ne correspond à ces critères.</p>
            )}
            {pages > 1 && (
              <nav aria-label="Pagination" className="mt-14 flex justify-center gap-2">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <Link key={p} href={qs(p)} aria-current={p === page ? "page" : undefined} className={`flex h-11 w-11 items-center justify-center ${p === page ? "bg-ink text-ivory" : "border border-[#cdbf9f]"}`}>{p}</Link>
                ))}
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
