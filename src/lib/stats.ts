import "server-only";
import { prisma } from "./prisma";

const TZ_OFFSET_H = 1; // Africa/Douala = UTC+1, sans heure d'été

/** Début du mois (heure de Douala) exprimé en UTC */
export function monthStart(year: number, month: number) {
  return new Date(Date.UTC(year, month, 1, -TZ_OFFSET_H));
}

export function nowDouala() {
  const d = new Date(Date.now() + TZ_OFFSET_H * 3600_000);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() };
}

export async function salesBetween(from: Date, to: Date) {
  const agg = await prisma.sale.aggregate({
    where: { soldAt: { gte: from, lt: to } },
    _sum: { totalTtc: true, totalHt: true, vatAmount: true, margin: true, unitCost: true },
    _count: true,
  });
  return {
    count: agg._count,
    ttc: agg._sum.totalTtc ?? 0,
    ht: agg._sum.totalHt ?? 0,
    vat: agg._sum.vatAmount ?? 0,
    margin: agg._sum.margin ?? 0,
    cost: agg._sum.unitCost ?? 0,
  };
}

/** CA TTC et bénéfice par mois pour une année */
export async function monthlySeries(year: number) {
  const rows = await prisma.sale.findMany({
    where: { soldAt: { gte: monthStart(year, 0), lt: monthStart(year + 1, 0) } },
    select: { soldAt: true, totalTtc: true, margin: true },
  });
  const ca = Array(12).fill(0) as number[];
  const profit = Array(12).fill(0) as number[];
  for (const r of rows) {
    const m = new Date(r.soldAt.getTime() + TZ_OFFSET_H * 3600_000).getUTCMonth();
    ca[m] += r.totalTtc;
    profit[m] += r.margin;
  }
  return { ca, profit };
}

/** Cumul jour par jour du mois en cours */
export async function dailyCumulative(year: number, month: number) {
  const from = monthStart(year, month);
  const to = monthStart(month === 11 ? year + 1 : year, (month + 1) % 12);
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const rows = await prisma.sale.findMany({ where: { soldAt: { gte: from, lt: to } }, select: { soldAt: true, totalTtc: true, margin: true } });
  const ca = Array(days).fill(0) as number[];
  const profit = Array(days).fill(0) as number[];
  for (const r of rows) {
    const d = new Date(r.soldAt.getTime() + TZ_OFFSET_H * 3600_000).getUTCDate() - 1;
    ca[d] += r.totalTtc;
    profit[d] += r.margin;
  }
  for (let i = 1; i < days; i++) {
    ca[i] += ca[i - 1];
    profit[i] += profit[i - 1];
  }
  return { ca, profit, days };
}

export async function topModels(from: Date, to: Date, take = 5) {
  const grouped = await prisma.sale.groupBy({
    by: ["watchId"],
    where: { soldAt: { gte: from, lt: to } },
    _sum: { margin: true, totalHt: true },
    _count: true,
    orderBy: { _sum: { margin: "desc" } },
    take,
  });
  const watches = await prisma.watch.findMany({
    where: { id: { in: grouped.map((g) => g.watchId) } },
    select: { id: true, name: true, images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } },
  });
  return grouped.map((g) => {
    const w = watches.find((x) => x.id === g.watchId);
    const margin = g._sum.margin ?? 0;
    const ht = g._sum.totalHt ?? 0;
    return { id: g.watchId, name: w?.name ?? "?", image: w?.images[0]?.url ?? null, count: g._count, margin, rate: ht ? (margin / ht) * 100 : 0 };
  });
}

export async function importDutiesBetween(from: Date, to: Date) {
  const rows = await prisma.stockEntry.findMany({ where: { receivedAt: { gte: from, lt: to } }, select: { unitDuty: true, quantity: true } });
  return rows.reduce((s, r) => s + r.unitDuty * r.quantity, 0);
}

export async function lowStock() {
  const watches = await prisma.watch.findMany({
    select: { id: true, name: true, stockQty: true, alertThreshold: true },
    orderBy: { stockQty: "asc" },
  });
  return watches.filter((w) => w.stockQty <= w.alertThreshold);
}
