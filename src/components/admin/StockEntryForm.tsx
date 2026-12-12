"use client";

import { useActionState, useState } from "react";
import { createStockEntry, type FormState } from "@/app/admin/actions";
import { landedCost } from "@/lib/calc";
import { money } from "@/lib/format";
import { FormStatus } from "./FormStatus";

type Opt = { id: string; name: string; reference: string; stockQty: number; avgCost: number };

export function StockEntryForm({ watches, suppliers, today, defaultWatch }: { watches: Opt[]; suppliers: string[]; today: string; defaultWatch?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createStockEntry, undefined);
  const [watchId, setWatchId] = useState(defaultWatch ?? "");
  const [qty, setQty] = useState("1");
  const [price, setPrice] = useState("");
  const [ship, setShip] = useState("0");
  const [duty, setDuty] = useState("30");
  const c = landedCost({ quantity: Number(qty) || 1, unitPurchasePrice: Number(price) || 0, shippingTotal: Number(ship) || 0, dutyRate: Number(duty) || 0 });
  const w = watches.find((x) => x.id === watchId);
  const newAvg = w ? Math.round((Math.max(0, w.stockQty) * w.avgCost + (Number(qty) || 0) * c.unitLandedCost) / Math.max(1, Math.max(0, w.stockQty) + (Number(qty) || 0))) : null;

  return (
    <form action={action} className="grid grid-cols-2 gap-3.5">
      <label className="label col-span-2">Montre
        <select className="field" name="watchId" required value={watchId} onChange={(e) => setWatchId(e.target.value)}>
          <option value="">Choisir…</option>
          {watches.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.reference}</option>)}
        </select>
      </label>
      <label className="label">Fournisseur<input className="field" name="supplierName" list="suppliers" placeholder="Choisir ou saisir" /></label>
      <datalist id="suppliers">{suppliers.map((s) => <option key={s} value={s} />)}</datalist>
      <label className="label">Date de réception<input className="field" type="date" name="receivedAt" required defaultValue={today} /></label>
      <label className="label">Quantité<input className="field" type="number" min="1" name="quantity" required value={qty} onChange={(e) => setQty(e.target.value)} /></label>
      <label className="label">Prix d&apos;achat / pièce<input className="field" type="number" min="0" name="unitPurchasePrice" required value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <label className="label">Transport (total)<input className="field" type="number" min="0" name="shippingTotal" value={ship} onChange={(e) => setShip(e.target.value)} /></label>
      <label className="label">Droits de douane (%)<input className="field" type="number" min="0" max="100" step="0.01" name="dutyRate" value={duty} onChange={(e) => setDuty(e.target.value)} /></label>
      <label className="label">N° facture fournisseur<input className="field" name="invoiceRef" /></label>
      <label className="label">Note<input className="field" name="note" /></label>

      <div className="col-span-2 grid gap-1.5 rounded-[14px] border border-gold/40 bg-gold/[.06] p-3.5 text-[13px]">
        <div className="flex justify-between"><span className="text-sage">Transport / pièce</span><span>{money(c.unitShipping)}</span></div>
        <div className="flex justify-between"><span className="text-sage">Droits / pièce</span><span>{money(c.unitDuty)}</span></div>
        <div className="flex justify-between border-t border-white/10 pt-1.5 font-bold"><span>Coût de revient / pièce</span><span className="text-gold-pale">{money(c.unitLandedCost)} FCFA</span></div>
        <div className="flex justify-between"><span className="text-sage">Total de l&apos;entrée</span><span>{money(c.totalCost)} FCFA</span></div>
        {newAvg !== null && <div className="flex justify-between"><span className="text-sage">Nouveau coût moyen</span><span>{money(newAvg)} FCFA</span></div>}
      </div>
      <FormStatus state={state} />
      <button disabled={pending} className="btn-admin col-span-2">{pending ? "Enregistrement…" : "Enregistrer l'entrée"}</button>
    </form>
  );
}
