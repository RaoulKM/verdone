import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getSettings, num } from "@/lib/settings";
import { blobEnabled } from "@/lib/uploads";
import { money, pct, dateShort, GENDER_LABEL, PAYMENT_LABEL, MONTHS } from "@/lib/format";
import { nowDouala, monthStart } from "@/lib/stats";
import { PageTitle, Kpi } from "@/components/admin/PageTitle";
import { WatchForm } from "@/components/admin/WatchForm";
import { ImageManager } from "@/components/admin/ImageManager";
import { AreaChart } from "@/components/charts/AreaChart";
import { togglePublished, updateWatch } from "../../../actions";

export default async function WatchDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireUser();
  const { id } = await params;
  const w = await prisma.watch.findUnique({
    where: { id },
    include: {
      brand: true,
      images: { orderBy: { position: "asc" } },
      entries: { orderBy: { receivedAt: "desc" }, include: { supplier: true } },
      sales: { orderBy: { soldAt: "desc" } },
    },
  });
  if (!w) notFound();
  const [brands, settings] = await Promise.all([prisma.brand.findMany({ orderBy: { name: "asc" } }), getSettings()]);

  const vat = Number(w.vatRate);
  const ht = w.salePrice / (1 + vat / 100);
  const unitMargin = w.avgCost ? ht - w.avgCost : null;
  const sold = w.sales.length;
  const revenue = w.sales.reduce((s, x) => s + x.totalTtc, 0);
  const profit = w.sales.reduce((s, x) => s + x.margin, 0);
  const received = w.entries.reduce((s, e) => s + e.quantity, 0);

  // Ventes des 12 derniers mois
  const { year, month } = nowDouala();
  const labels: string[] = [];
  const ca: number[] = [];
  const pr: number[] = [];
  for (let k = 11; k >= 0; k--) {
    const m = (month - k + 12) % 12;
    const y = month - k < 0 ? year - 1 : year;
    const from = monthStart(y, m), to = monthStart(m === 11 ? y + 1 : y, (m + 1) % 12);
    const inMonth = w.sales.filter((s) => s.soldAt >= from && s.soldAt < to);
    labels.push(MONTHS[m]);
    ca.push(inMonth.reduce((s, x) => s + x.totalTtc, 0));
    pr.push(inMonth.reduce((s, x) => s + x.margin, 0));
  }
  const unit = Math.max(...ca) >= 1_000_000 ? 1_000_000 : 1000;

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] w-full flex-col gap-5">
        <div className="text-[13px] text-sage"><Link href="/admin/catalogue" className="hover:text-gold-light">Catalogue</Link> <span aria-hidden>›</span> <span className="text-ivory">{w.name}</span></div>
        <PageTitle title={w.name} sub={[w.brand?.name, w.reference, GENDER_LABEL[w.gender]].filter(Boolean).join(" · ")}>
          <div className="flex flex-wrap gap-2">
            {w.published && <Link href={`/montres/${w.slug}`} target="_blank" className="btn-outline">Voir sur le site ↗</Link>}
            <form action={togglePublished.bind(null, w.id)}><button className="btn-outline">{w.published ? "Masquer du site" : "Publier sur le site"}</button></form>
          </div>
        </PageTitle>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
          <ImageManager images={w.images} name={w.name} />
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Kpi label="En stock" value={String(w.stockQty)} sub={w.stockQty <= w.alertThreshold ? `Seuil d'alerte : ${w.alertThreshold}` : `${received} reçues au total`} />
              <Kpi label="Prix TTC" value={money(w.salePrice)} sub={`HT ${money(ht)} · TVA ${pct(vat, 2)}`} accent />
              <Kpi label="Coût de revient moyen" value={w.avgCost ? money(w.avgCost) : "—"} sub="Achat + transport + droits" />
              <Kpi label="Marge par pièce" value={unitMargin === null ? "—" : money(unitMargin)} sub={unitMargin === null ? "Aucune entrée de stock" : pct((unitMargin / ht) * 100)} />
            </div>
            <section className="card p-5">
              <h2 className="mb-3 text-base font-bold">Caractéristiques</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[13px]">
                {([
                  ["Mouvement", w.movement], ["Diamètre", w.diameterMm ? `${w.diameterMm} mm` : null], ["Boîtier", w.caseMaterial],
                  ["Bracelet", w.strap], ["Verre", w.glass], ["Étanchéité", w.waterResistance],
                ] as const).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b border-white/[.05] pb-2"><dt className="text-sage">{k}</dt><dd className="text-right font-semibold">{v ?? "—"}</dd></div>
                ))}
              </dl>
              {w.description && <p className="mt-4 text-[13px] leading-relaxed text-mist">{w.description}</p>}
            </section>
          </div>
        </div>

        <section className="rounded-[22px] border border-white/[.06] bg-[radial-gradient(120%_90%_at_70%_10%,#173527_0%,#10211A_55%)] px-6 pt-5 pb-3.5">
          <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold">Ventes de ce modèle</h2>
              <p className="text-xs text-sage">12 derniers mois · {sold} pièce{sold > 1 ? "s" : ""} vendue{sold > 1 ? "s" : ""} au total</p>
            </div>
            <div className="flex gap-5 text-right">
              <div><p className="text-[11px] text-sage">Chiffre d&apos;affaires</p><p className="font-serif text-2xl font-semibold text-gold-pale">{money(revenue)}</p></div>
              <div><p className="text-[11px] text-sage">Bénéfice</p><p className="font-serif text-2xl font-semibold text-leaf-light">{money(profit)}</p></div>
            </div>
          </div>
          <AreaChart
            ariaLabel={`Ventes mensuelles de ${w.name}`}
            labels={labels}
            unit={unit}
            unitLabel={unit === 1_000_000 ? "M" : "k"}
            height={220}
            series={[
              { label: "CA TTC", values: ca, color: "#D4AF5A", glow: true, area: true },
              { label: "Bénéfice", values: pr, color: "#3DBE4A", area: true },
            ]}
          />
        </section>

        <div className="grid gap-5 xl:grid-cols-2">
          <section className="card px-3.5 py-3">
            <h2 className="px-3 pt-1 pb-2 text-base font-bold">Entrées de stock</h2>
            <div className="overflow-x-auto">
              <table className="t">
                <thead><tr><th scope="col">N°</th><th scope="col">Date</th><th scope="col">Fournisseur</th><th scope="col" className="!text-right">Qté</th><th scope="col" className="!text-right">Coût / pièce</th></tr></thead>
                <tbody>
                  {w.entries.map((e) => (
                    <tr key={e.id}><td className="font-semibold">{e.number}</td><td>{dateShort(e.receivedAt)}</td><td>{e.supplier?.name ?? "—"}</td><td className="text-right">{e.quantity}</td><td className="text-right">{money(e.unitLandedCost)}</td></tr>
                  ))}
                  {!w.entries.length && <tr><td colSpan={5} className="py-6 text-center text-sage">Aucune entrée. <Link className="text-gold-light underline" href={`/admin/stock?montre=${w.id}#entree`}>Enregistrer une entrée</Link></td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <section className="card px-3.5 py-3">
            <h2 className="px-3 pt-1 pb-2 text-base font-bold">Ventes</h2>
            <div className="overflow-x-auto">
              <table className="t">
                <thead><tr><th scope="col">N°</th><th scope="col">Date</th><th scope="col">Paiement</th><th scope="col" className="!text-right">TTC</th><th scope="col" className="!text-right">Marge</th></tr></thead>
                <tbody>
                  {w.sales.slice(0, 12).map((s) => (
                    <tr key={s.id}><td className="font-semibold">{s.number}</td><td>{dateShort(s.soldAt)}</td><td>{PAYMENT_LABEL[s.paymentMethod]}</td><td className="text-right">{money(s.totalTtc)}</td><td className="text-right font-bold text-leaf-light">{money(s.margin)}</td></tr>
                  ))}
                  {!w.sales.length && <tr><td colSpan={5} className="py-6 text-center text-sage">Pas encore de vente.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      <aside className="card w-full flex-1 basis-[300px] lg:max-w-[360px] 2xl:max-w-[400px] self-start p-5">
        <h2 className="font-serif text-[30px] leading-none font-semibold">Modifier la fiche</h2>
        <p className="mt-1.5 mb-5 text-[13px] text-sage">Les nouvelles photos s&apos;ajoutent aux existantes.</p>
        <WatchForm
          action={updateWatch.bind(null, w.id)}
          brands={brands.map((b) => b.name)}
          submitLabel="Enregistrer les modifications"
          defaultVat={num(settings.vatRate, 19.25)} directUpload={blobEnabled()}
          values={{ ...w, brandName: w.brand?.name ?? "", vatRate: vat }}
        />
      </aside>
    </>
  );
}
