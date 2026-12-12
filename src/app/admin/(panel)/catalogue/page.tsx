import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import { getSettings, num } from "@/lib/settings";
import { blobEnabled } from "@/lib/uploads";
import { money, GENDER_LABEL } from "@/lib/format";
import { PageTitle } from "@/components/admin/PageTitle";
import { WatchForm } from "@/components/admin/WatchForm";
import { createWatch } from "../../actions";

type SP = Promise<{ q?: string; marque?: string; genre?: string; stock?: string }>;

export default async function Catalogue({ searchParams }: { searchParams: SP }) {
  const { q = "", marque = "", genre = "", stock = "" } = await searchParams;
  const where: Prisma.WatchWhereInput = {
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { reference: { contains: q, mode: "insensitive" } }] } : {}),
    ...(marque ? { brand: { name: marque } } : {}),
    ...(["HOMME", "FEMME", "MIXTE"].includes(genre) ? { gender: genre as "HOMME" } : {}),
    ...(stock === "rupture" ? { stockQty: { lte: 0 } } : {}),
  };
  const [rows, brands, settings, totals] = await Promise.all([
    prisma.watch.findMany({ where, orderBy: { createdAt: "desc" }, include: { brand: true, images: { orderBy: { position: "asc" }, take: 1 } } }),
    prisma.brand.findMany({ orderBy: { name: "asc" } }),
    getSettings(),
    prisma.watch.aggregate({ _sum: { stockQty: true }, _count: true }),
  ]);
  const watches = stock === "faible" ? rows.filter((w) => w.stockQty > 0 && w.stockQty <= w.alertThreshold) : rows;
  const marginOf = (w: (typeof rows)[number]) => {
    const ht = w.salePrice / (1 + Number(w.vatRate) / 100);
    return ht > 0 && w.avgCost > 0 ? ((ht - w.avgCost) / ht) * 100 : null;
  };
  const margins = rows.map(marginOf).filter((m): m is number => m !== null);
  const avg = margins.length ? margins.reduce((a, b) => a + b, 0) / margins.length : 0;

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] w-full flex-col gap-4">
        <PageTitle title="Catalogue des montres" sub="Fiches produits publiées sur le site" />
        <form className="flex flex-wrap gap-3">
          <label className="flex-1 basis-64"><span className="sr-only">Rechercher</span><input className="field" name="q" defaultValue={q} placeholder="Rechercher un modèle, une référence…" /></label>
          <select className="field !w-auto" name="marque" defaultValue={marque} aria-label="Marque"><option value="">Toutes les marques</option>{brands.map((b) => <option key={b.id}>{b.name}</option>)}</select>
          <select className="field !w-auto" name="genre" defaultValue={genre} aria-label="Genre"><option value="">Tous genres</option><option value="HOMME">Homme</option><option value="FEMME">Femme</option><option value="MIXTE">Mixte</option></select>
          <select className="field !w-auto" name="stock" defaultValue={stock} aria-label="Stock"><option value="">Tout le stock</option><option value="faible">Stock faible</option><option value="rupture">Rupture</option></select>
          <button className="btn-outline">Filtrer</button>
        </form>
        <div className="flex flex-wrap gap-2 text-[13px]">
          <span className="rounded-full bg-gold px-3.5 py-2 font-bold text-ink-2">{totals._count} modèles</span>
          <span className="rounded-full bg-card px-3.5 py-2">{totals._sum.stockQty ?? 0} pièces en stock</span>
          <span className="rounded-full bg-card px-3.5 py-2">Marge moyenne {avg.toFixed(1).replace(".", ",")} %</span>
        </div>
        <section className="card px-3.5 py-2.5">
          <div className="overflow-x-auto">
            <table className="t">
              <thead><tr><th scope="col" style={{ width: "32%" }}>Montre</th><th scope="col" style={{ width: "9%" }}>Genre</th><th scope="col" style={{ width: "10%", textAlign: "right" }}>Stock</th><th scope="col" style={{ width: "13%", textAlign: "right" }}>Coût revient</th><th scope="col" style={{ width: "13%", textAlign: "right" }}>Prix TTC</th><th scope="col" style={{ width: "10%", textAlign: "right" }}>Marge</th><th scope="col" style={{ width: "13%" }}>Site</th></tr></thead>
              <tbody>
                {watches.map((w) => {
                  const m = marginOf(w);
                  return (
                    <tr key={w.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="relative h-11 w-11 flex-none overflow-hidden rounded-xl bg-ink-3 outline outline-1 outline-gold/30">{w.images[0] && <Image src={w.images[0].url} alt="" fill sizes="44px" className="object-cover" />}</span>
                          <div>
                            <Link href={`/admin/catalogue/${w.id}`} className="block font-bold underline decoration-gold/60 underline-offset-[3px] hover:text-gold-light">{w.name}</Link>
                            <span className="text-xs text-sage">{[w.brand?.name, w.reference].filter(Boolean).join(" · ")}</span>
                          </div>
                        </div>
                      </td>
                      <td>{GENDER_LABEL[w.gender]}</td>
                      <td className="text-right">{w.stockQty <= 0 ? <span className="chip-bad">Rupture</span> : w.stockQty <= w.alertThreshold ? <span className="chip-warn">{w.stockQty} · faible</span> : <span className="font-semibold">{w.stockQty}</span>}</td>
                      <td className="text-right">{w.avgCost ? money(w.avgCost) : "—"}</td>
                      <td className="text-right font-semibold">{money(w.salePrice)}</td>
                      <td className="text-right font-bold text-leaf-light">{m === null ? "—" : `${m.toFixed(1).replace(".", ",")} %`}</td>
                      <td>{w.published ? <span className="chip-ok">En ligne</span> : <span className="chip-mute">Masquée</span>}</td>
                    </tr>
                  );
                })}
                {watches.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-sage">Aucune montre. Ajoutez la première avec le formulaire.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <p className="px-1 text-xs text-sage">Coût de revient = moyenne pondérée des entrées de stock (achat + transport + droits). Marge calculée sur le prix HT.</p>
      </div>
      <aside id="ajout" className="card w-full flex-1 basis-[300px] lg:max-w-[360px] 2xl:max-w-[400px] p-5">
        <h2 className="font-serif text-[30px] leading-none font-semibold">Ajouter une montre</h2>
        <p className="mt-1.5 mb-5 text-[13px] text-sage">Le stock et le coût viennent ensuite des entrées de stock.</p>
        <WatchForm action={createWatch} brands={brands.map((b) => b.name)} submitLabel="Enregistrer la montre" defaultVat={num(settings.vatRate, 19.25)} directUpload={blobEnabled()} />
      </aside>
    </>
  );
}
