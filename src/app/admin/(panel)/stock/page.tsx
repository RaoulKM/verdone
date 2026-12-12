import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { money, dateShort } from "@/lib/format";
import { importDutiesBetween, monthStart, nowDouala } from "@/lib/stats";
import { PageTitle, Kpi } from "@/components/admin/PageTitle";
import { StockEntryForm } from "@/components/admin/StockEntryForm";

export default async function Stock({ searchParams }: { searchParams: Promise<{ montre?: string }> }) {
  await requireUser();
  const { montre } = await searchParams;
  const { year, month } = nowDouala();
  const from = monthStart(year, month), to = monthStart(month === 11 ? year + 1 : year, (month + 1) % 12);
  const [entries, watches, suppliers, monthAgg, duties] = await Promise.all([
    prisma.stockEntry.findMany({ orderBy: [{ receivedAt: "desc" }, { number: "desc" }], take: 60, include: { watch: { select: { id: true, name: true } }, supplier: true } }),
    prisma.watch.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, reference: true, stockQty: true, avgCost: true } }),
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
    prisma.stockEntry.aggregate({ where: { receivedAt: { gte: from, lt: to } }, _sum: { totalCost: true, quantity: true } }),
    importDutiesBetween(from, to),
  ]);
  const stockValue = watches.reduce((s, w) => s + Math.max(0, w.stockQty) * w.avgCost, 0);
  const pieces = watches.reduce((s, w) => s + Math.max(0, w.stockQty), 0);
  const today = new Date(Date.now() + 3600_000).toISOString().slice(0, 10);

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] w-full flex-col gap-5">
        <PageTitle title="Stock & achats" sub="Chaque arrivage met à jour le stock et le coût de revient moyen" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kpi label="Valeur du stock" value={money(stockValue)} sub="Au coût de revient" accent />
          <Kpi label="Pièces en stock" value={String(pieces)} sub={`${watches.length} modèles`} />
          <Kpi label="Achats du mois" value={money(monthAgg._sum.totalCost ?? 0)} sub={`${monthAgg._sum.quantity ?? 0} pièces reçues`} />
          <Kpi label="Droits de douane du mois" value={money(duties)} sub="Inclus dans le coût" />
        </div>
        <section className="card px-3.5 py-3">
          <h2 className="px-3 pt-1 pb-2 text-base font-bold">Historique des entrées</h2>
          <div className="overflow-x-auto">
            <table className="t">
              <thead><tr><th scope="col">N°</th><th scope="col">Date</th><th scope="col">Montre</th><th scope="col">Fournisseur</th><th scope="col" className="!text-right">Qté</th><th scope="col" className="!text-right">Achat / pièce</th><th scope="col" className="!text-right">Transport + droits</th><th scope="col" className="!text-right">Coût / pièce</th><th scope="col" className="!text-right">Total</th></tr></thead>
              <tbody>
                {entries.map((e) => (
                  <tr key={e.id}>
                    <td className="font-semibold">{e.number}</td>
                    <td>{dateShort(e.receivedAt)}</td>
                    <td><Link href={`/admin/catalogue/${e.watch.id}`} className="hover:text-gold-light">{e.watch.name}</Link></td>
                    <td>{e.supplier?.name ?? "—"}</td>
                    <td className="text-right">{e.quantity}</td>
                    <td className="text-right">{money(e.unitPurchasePrice)}</td>
                    <td className="text-right text-sage">{money(e.unitShipping + e.unitDuty)}</td>
                    <td className="text-right font-semibold text-gold-pale">{money(e.unitLandedCost)}</td>
                    <td className="text-right">{money(e.totalCost)}</td>
                  </tr>
                ))}
                {!entries.length && <tr><td colSpan={9} className="py-10 text-center text-sage">Aucune entrée de stock pour le moment.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
      <aside id="entree" className="card w-full flex-1 basis-[300px] lg:max-w-[360px] 2xl:max-w-[400px] self-start p-5">
        <h2 className="font-serif text-[30px] leading-none font-semibold">Nouvelle entrée</h2>
        <p className="mt-1.5 mb-5 text-[13px] text-sage">Le coût de revient se calcule pendant la saisie.</p>
        {watches.length ? (
          <StockEntryForm watches={watches} suppliers={suppliers.map((s) => s.name)} today={today} defaultWatch={montre} />
        ) : (
          <p className="text-sm text-sage">Ajoutez d&apos;abord une montre au <Link href="/admin/catalogue" className="text-gold-light underline">catalogue</Link>.</p>
        )}
      </aside>
    </>
  );
}
