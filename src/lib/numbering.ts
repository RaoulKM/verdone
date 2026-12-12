import type { Prisma } from "@/generated/prisma/client";

/** Prochain numéro de document (E-0001, F-0001) dans une transaction. */
export async function nextNumber(tx: Prisma.TransactionClient, kind: "E" | "F") {
  const last =
    kind === "E"
      ? await tx.stockEntry.findFirst({ orderBy: { number: "desc" }, select: { number: true } })
      : await tx.sale.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  const n = last ? Number(last.number.split("-")[1]) + 1 : 1;
  return `${kind}-${String(n).padStart(4, "0")}`;
}
