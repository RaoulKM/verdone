import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getSettings, num } from "@/lib/settings";
import { money, MONTHS, dateShort } from "@/lib/format";
import { importDutiesBetween, lowStock, monthStart, monthlySeries, nowDouala, salesBetween, topModels } from "@/lib/stats";
import { AreaChart } from "@/components/charts/AreaChart";
import { PageTitle } from "@/components/admin/PageTitle";
import { PriceCalculator } from "@/components/admin/PriceCalculator";

export default async function Apercu() {
  const { year, month } = nowDouala();
  const from = monthStart(year, month);
  const to = monthStart(month === 11 ? year + 1 : year, (month + 1) % 12);
  const [series, prevSeries, cur, top, duties, alerts, recent, settings] = await Promise.all([
    monthlySeries(year),
    monthlySeries(year - 1),
    salesBetween(from, to),
    topModels(from, to),
    importDutiesBetween(from, to),
    lowStock(),
    prisma.sale.findMany({ orderBy: { soldAt: "desc" }, take: 5, include: { watch: { select: { id: true, name: true } } } }),
    getSettings(),
  ]);
  const yearTotal = series.ca.reduce((a, b) => a + b, 0);
  const prevTotal = prevSeries.ca.slice(0, month + 1).reduce((a, b) => a + b, 0);
  // Comparaison seulement si l'année précédente est complète sur la même période
  const evo = prevTotal && prevSeries.ca[0] > 0 ? Math.round(((yearTotal - prevTotal) / prevTotal) * 100) : null;
  const best = series.ca.indexOf(Math.max(...series.ca));
  const targets = { ca: num(settings.targetRevenue), sales: num(settings.targetSales), margin: num(settings.targetMargin) };
  const rate = cur.ht ? (cur.margin / cur.ht) * 100 : 0;
  const bar = (v: number, t: number) => `${Math.min(100, t ? (v / t) * 100 : 0).toFixed(0)}%`;
  const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(year, month, 1)));

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_520px] flex-col gap-5">
        <PageTitle title="Vue d'ensemble" sub={new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "Africa/Douala" }).format(new Date())} />

        <section className="rounded-[22px] border border-white/[.06] bg-[radial-gradient(120%_90%_at_70%_10%,#173527_0%,#10211A_55%)] px-6 pt-5 pb-3.5">
          <div className="mb-2 flex flex-wrap items-start gap-3.5">
            <div className="mr-auto">
              <p className="text-[15px] font-semibold">Chiffre d&apos;affaires {year}</p>
              <p className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <span className="font-serif text-[46px] leading-none font-semibold">{money(yearTotal)}</span>
                <span className="text-[13px] text-sage">FCFA TTC</span>
                {evo !== null && <span className={evo >= 0 ? "chip-ok" : "chip-bad"}>{evo >= 0 ? "▲" : "▼"} {Math.abs(evo)} % vs {year - 1}</span>}
              </p>
            </div>
            <div className="flex items-center gap-3.5 text-xs text-mist">
              <span className="inline-flex items-center gap-1.5"><span className="h-[3px] w-4 rounded bg-gold-light" />CA</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-[3px] w-4 rounded bg-leaf" />Bénéfice</span>
            </div>
          </div>
          <AreaChart
            ariaLabel={`Courbes mensuelles ${year} du chiffre d'affaires et du bénéfice`}
            labels={MONTHS}
            series={[
              { label: "CA", values: series.ca, color: "#E2C077", glow: true, area: true },
              { label: "Bénéfice", values: series.profit, color: "#3DBE4A", area: true },
            ]}
            highlight={yearTotal > 0 ? { index: best, title: money(series.ca[best]), subtitle: `CA ${MONTHS[best].toLowerCase()} · record` } : undefined}
          />
        </section>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
          <section className="card px-[18px] pt-[18px] pb-2">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-[15px] font-bold">Dernières ventes</h2><Link href="/admin/ventes" className="text-xs text-gold-light">Tout voir</Link></div>
            {recent.length === 0 && <p className="py-6 text-sm text-sage">Aucune vente enregistrée.</p>}
            <ul className="text-[13px]">
              {recent.map((s) => (
                <li key={s.id} className="flex items-center gap-2.5 border-b border-white/[.05] py-2.5 last:border-0">
                  <span className="w-10 text-xs text-sage">{dateShort(s.soldAt)}</span>
                  <span className="flex-1">
                    <Link href={`/admin/catalogue/${s.watch.id}`} className="font-semibold hover:text-gold-light">{s.watch.name}</Link><br />
                    <span className={`text-xs ${s.paymentStatus === "ACOMPTE" ? "text-gold-light" : "text-sage"}`}>{s.paymentStatus === "ACOMPTE" ? "Acompte · " : ""}{money(s.totalTtc)}</span>
                  </span>
                  <span className={`font-bold ${s.margin >= 0 ? "text-leaf-light" : "text-coral"}`}>{s.margin >= 0 ? "+" : ""}{money(s.margin)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card px-[18px] pt-[18px] pb-2">
            <div className="mb-3 flex items-center justify-between"><h2 className="text-[15px] font-bold">Les plus rentables ce mois</h2><Link href="/admin/catalogue" className="text-xs text-gold-light">Catalogue</Link></div>
            {top.length === 0 && <p className="py-6 text-sm text-sage">Pas encore de vente ce mois.</p>}
            <ul className="text-[13px]">
              {top.map((m) => (
                <li key={m.id} className="flex items-center gap-2.5 border-b border-white/[.05] py-2 last:border-0">
                  <span className="relative h-[34px] w-[34px] overflow-hidden rounded-full bg-ink-3 outline outline-1 outline-gold/40">{m.image && <Image src={m.image} alt="" fill sizes="34px" className="object-cover" />}</span>
                  <Link href={`/admin/catalogue/${m.id}`} className="flex-1 font-semibold hover:text-gold-light">{m.name}</Link>
                  <span className="text-right"><span className="block font-bold">{money(m.margin)}</span><span className="text-[11px] text-leaf-light">{m.count} vente{m.count > 1 ? "s" : ""} · {m.rate.toFixed(1).replace(".", ",")} %</span></span>
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-3 rounded-[20px] border border-gold/25 bg-[linear-gradient(160deg,#1E4A35_0%,#12241C_70%)] p-[18px]">
            <div className="flex items-center justify-between"><h2 className="text-[15px] font-bold">Taxes du mois</h2><span className="text-xs capitalize text-gold-light">{monthName}</span></div>
            <div><p className="text-xs text-mist">TVA collectée à reverser</p><p className="mt-1 font-serif text-[40px] leading-none font-semibold text-gold-pale">{money(cur.vat)}</p></div>
            <dl className="grid gap-2 text-[13px]">
              <div className="flex justify-between border-t border-white/[.08] pt-2"><dt className="text-mist">CA HT</dt><dd className="font-semibold">{money(cur.ht)}</dd></div>
              <div className="flex justify-between border-t border-white/[.08] pt-2"><dt className="text-mist">Droits &amp; taxes import</dt><dd className="font-semibold">{money(duties)}</dd></div>
            </dl>
            <p className="mt-auto text-[11px] text-sage">Montants en FCFA · TVA déductible sur achats non suivie.</p>
          </section>
        </div>
      </div>

      <aside className="grid w-full flex-1 basis-[280px] gap-5 lg:max-w-[340px] 2xl:max-w-[380px]">
        <PriceCalculator defaultVat={num(settings.vatRate, 19.25)} />
        <section className="card p-5">
          <h2 className="mb-3.5 text-base font-bold">Objectifs de {monthName}</h2>
          <div className="grid gap-4 text-[13px]">
            {[
              ["Chiffre d'affaires", `${(cur.ttc / 1e6).toFixed(2).replace(".", ",")} / ${(targets.ca / 1e6).toFixed(1).replace(".", ",")} M`, bar(cur.ttc, targets.ca), "bg-gold shadow-[0_0_12px_rgba(212,175,90,.6)]"],
              ["Montres vendues", `${cur.count} / ${targets.sales}`, bar(cur.count, targets.sales), "bg-leaf shadow-[0_0_12px_rgba(61,190,74,.6)]"],
              ["Marge moyenne", `${rate.toFixed(1).replace(".", ",")} / ${targets.margin} %`, bar(rate, targets.margin), "bg-leaf"],
            ].map(([l, v, w, c]) => (
              <div key={l}>
                <div className="mb-1.5 flex justify-between"><span>{l}</span><span className="text-sage">{v}</span></div>
                <div className="h-1.5 rounded-full bg-white/[.07]"><div className={`h-full rounded-full ${c}`} style={{ width: w }} /></div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-sage">Objectifs modifiables dans Paramètres.</p>
        </section>
        <section className="card p-5">
          <h2 className="mb-3 text-base font-bold">Alertes stock</h2>
          {alerts.length === 0 && <p className="text-sm text-sage">Aucune alerte, tout est au-dessus des seuils.</p>}
          <div className="grid gap-2.5 text-[13px]">
            {alerts.slice(0, 6).map((a) => (
              <Link key={a.id} href={`/admin/catalogue/${a.id}`} className="flex items-center gap-2.5 rounded-xl bg-panel px-3 py-2.5 hover:outline hover:outline-1 hover:outline-gold/40">
                <span className={`h-2 w-2 rounded-full ${a.stockQty <= 0 ? "bg-coral" : "bg-gold-light"}`} />
                <span className="flex-1 font-semibold">{a.name}</span>
                <span className={`font-bold ${a.stockQty <= 0 ? "text-coral" : "text-gold-light"}`}>{a.stockQty <= 0 ? "Rupture" : `${a.stockQty} pièce${a.stockQty > 1 ? "s" : ""}`}</span>
              </Link>
            ))}
          </div>
        </section>
      </aside>
    </>
  );
}
