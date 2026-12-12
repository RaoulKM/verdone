import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getSettings, num } from "@/lib/settings";
import { money, dateShort, PAYMENT_LABEL, STATUS_LABEL } from "@/lib/format";
import { dailyCumulative, monthStart, nowDouala, salesBetween } from "@/lib/stats";
import { PageTitle, Kpi } from "@/components/admin/PageTitle";
import { AreaChart } from "@/components/charts/AreaChart";
import { SaleForm } from "@/components/admin/SaleForm";
import { markSalePaid } from "../../actions";

export default async function Ventes({ searchParams }: { searchParams: Promise<{ statut?: string }> }) {
  await requireUser();
  const { statut } = await searchParams;
  const { year, month, day } = nowDouala();
  const from = monthStart(year, month), to = monthStart(month === 11 ? year + 1 : year, (month + 1) % 12);
  const [cum, cur, sales, watches, settings, pending] = await Promise.all([
    dailyCumulative(year, month),
    salesBetween(from, to),
    prisma.sale.findMany({
      where: statut === "acompte" ? { paymentStatus: "ACOMPTE" } : {},
      orderBy: [{ soldAt: "desc" }, { number: "desc" }],
      take: 80,
      include: { watch: { select: { id: true, name: true } } },
    }),
    prisma.watch.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, reference: true, stockQty: true, avgCost: true, salePrice: true, vatRate: true } }),
    getSettings(),
    prisma.sale.count({ where: { paymentStatus: "ACOMPTE" } }),
  ]);
  const target = num(settings.targetRevenue);
  const pace = Array.from({ length: cum.days }, (_, i) => Math.round((target * (i + 1)) / cum.days));
  const shown = (arr: number[]) => arr.slice(0, day);
  const labels = Array.from({ length: cum.days }, (_, i) => String(i + 1));
  const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(year, month, 1)));
  const rate = cur.ht ? (cur.margin / cur.ht) * 100 : 0;
  const today = new Date(Date.now() + 3600_000).toISOString().slice(0, 10);
  const big = Math.max(target, cum.ca[cum.days - 1]) >= 1_000_000;

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] w-full flex-col gap-5">
        <PageTitle title="Ventes" sub={`Mois de ${monthName} ${year}`} />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kpi label="CA TTC du mois" value={money(cur.ttc)} sub={target ? `Objectif ${money(target)}` : undefined} accent />
          <Kpi label="Bénéfice du mois" value={money(cur.margin)} sub={`Taux de marge ${rate.toFixed(1).replace(".", ",")} %`} />
          <Kpi label="Pièces vendues" value={String(cur.count)} sub={cur.count ? `Panier moyen ${money(cur.ttc / cur.count)}` : undefined} />
          <Kpi label="TVA collectée" value={money(cur.vat)} sub={`HT ${money(cur.ht)}`} />
        </div>
        <section className="rounded-[22px] border border-white/[.06] bg-[radial-gradient(120%_90%_at_70%_10%,#173527_0%,#10211A_55%)] px-6 pt-5 pb-3.5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-base font-bold">Cumul du mois</h2><p className="text-xs text-sage">Jour après jour, comparé au rythme de l&apos;objectif</p></div>
            <div className="flex flex-wrap gap-4 text-xs text-mist">
              <span className="flex items-center gap-2"><i className="h-0.5 w-5 bg-gold" />CA TTC</span>
              <span className="flex items-center gap-2"><i className="h-0.5 w-5 bg-leaf" />Bénéfice</span>
              {target > 0 && <span className="flex items-center gap-2"><i className="h-0 w-5 border-t border-dashed border-mist" />Rythme objectif</span>}
            </div>
          </div>
          <AreaChart
            ariaLabel="Cumul des ventes du mois"
            labels={labels}
            tipLabels={labels.map((d) => `${d} ${monthName} ${year}`)}
            unit={big ? 1_000_000 : 1000}
            unitLabel={big ? "M" : "k"}
            series={[
              { label: "CA TTC", values: shown(cum.ca), color: "#D4AF5A", glow: true, area: true },
              { label: "Bénéfice", values: shown(cum.profit), color: "#3DBE4A", area: true },
              ...(target > 0 ? [{ label: "Objectif", values: pace, color: "#9FB2A8", dashed: true }] : []),
            ]}
          />
        </section>
        <section className="card px-3.5 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-1 pb-2">
            <h2 className="text-base font-bold">Journal des ventes</h2>
            <div className="flex gap-2 text-[13px]">
              <Link href="/admin/ventes" className={statut ? "chip-mute" : "chip-warn"}>Toutes</Link>
              <Link href="/admin/ventes?statut=acompte" className={statut ? "chip-warn" : "chip-mute"}>Acomptes ({pending})</Link>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="t">
              <thead><tr><th scope="col">N°</th><th scope="col">Date</th><th scope="col">Montre</th><th scope="col">Client</th><th scope="col">Paiement</th><th scope="col" className="!text-right">TTC</th><th scope="col" className="!text-right">TVA</th><th scope="col" className="!text-right">Bénéfice</th><th scope="col">Statut</th></tr></thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id}>
                    <td className="font-semibold">{s.number}</td>
                    <td>{dateShort(s.soldAt)}</td>
                    <td><Link href={`/admin/catalogue/${s.watch.id}`} className="hover:text-gold-light">{s.watch.name}</Link></td>
                    <td>{s.customerName ?? "—"}</td>
                    <td>{PAYMENT_LABEL[s.paymentMethod]}</td>
                    <td className="text-right font-semibold">{money(s.totalTtc)}</td>
                    <td className="text-right text-sage">{money(s.vatAmount)}</td>
                    <td className={`text-right font-bold ${s.margin < 0 ? "text-coral" : "text-leaf-light"}`}>{money(s.margin)}</td>
                    <td>
                      {s.paymentStatus === "PAYE" ? <span className="chip-ok">{STATUS_LABEL.PAYE}</span> : (
                        <form action={markSalePaid.bind(null, s.id)} className="flex items-center gap-2">
                          <span className="chip-warn">{STATUS_LABEL.ACOMPTE}</span>
                          <button className="text-xs font-semibold text-gold-light underline underline-offset-2">Marquer payé</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
                {!sales.length && <tr><td colSpan={9} className="py-10 text-center text-sage">Aucune vente enregistrée.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <aside id="vente" className="card w-full flex-1 basis-[300px] lg:max-w-[360px] 2xl:max-w-[400px] self-start p-5">
        <h2 className="font-serif text-[30px] leading-none font-semibold">Enregistrer une vente</h2>
        <p className="mt-1.5 mb-5 text-[13px] text-sage">Le stock baisse d&apos;une pièce et le bénéfice est calculé au coût moyen.</p>
        <SaleForm watches={watches.map((w) => ({ ...w, vatRate: Number(w.vatRate) }))} today={today} />
      </aside>
    </>
  );
}
