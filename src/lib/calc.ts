// Calculs métier Verdone. Montants en FCFA entiers.

export const round = (n: number) => Math.round(n);

/** Coût de revient d'une pièce pour une entrée de stock. */
export function landedCost(input: {
  quantity: number;
  unitPurchasePrice: number;
  shippingTotal: number;
  dutyRate: number; // en %
}) {
  const q = Math.max(1, Math.floor(input.quantity));
  const unitShipping = round(input.shippingTotal / q);
  const unitDuty = round((input.unitPurchasePrice * input.dutyRate) / 100);
  const unitLandedCost = input.unitPurchasePrice + unitShipping + unitDuty;
  return { unitShipping, unitDuty, unitLandedCost, totalCost: unitLandedCost * q };
}

/** Nouveau coût moyen pondéré après une entrée de stock. */
export function weightedAverage(stockQty: number, avgCost: number, addQty: number, addUnitCost: number) {
  const total = Math.max(0, stockQty) + addQty;
  if (total <= 0) return addUnitCost;
  return round((Math.max(0, stockQty) * avgCost + addQty * addUnitCost) / total);
}

/** Détail d'une vente : TTC, TVA, HT, marge. */
export function saleBreakdown(input: {
  unitPriceTtc: number;
  discount: number;
  vatApplied: boolean;
  vatRate: number; // en %
  unitCost: number;
}) {
  const totalTtc = Math.max(0, input.unitPriceTtc - input.discount);
  const totalHt = input.vatApplied ? round(totalTtc / (1 + input.vatRate / 100)) : totalTtc;
  const vatAmount = totalTtc - totalHt;
  const margin = totalHt - input.unitCost;
  const marginRate = totalHt > 0 ? (margin / totalHt) * 100 : 0;
  return { totalTtc, totalHt, vatAmount, margin, marginRate };
}

/** Prix conseillé à partir d'un coût et d'une marge visée (sur le HT). */
export function suggestedPrice(cost: number, targetMarginPct: number, vatRate: number) {
  const ht = cost / Math.max(0.01, 1 - targetMarginPct / 100);
  const ttc = ht * (1 + vatRate / 100);
  const r100 = (n: number) => Math.round(n / 100) * 100;
  return { ht: r100(ht), ttc: r100(ttc), gain: r100(ht - cost) };
}
