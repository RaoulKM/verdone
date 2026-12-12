"use client";

import { useActionState, useState } from "react";
import { createSale, type FormState } from "@/app/admin/actions";
import { saleBreakdown } from "@/lib/calc";
import { money } from "@/lib/format";
import { FormStatus } from "./FormStatus";

type Opt = { id: string; name: string; reference: string; stockQty: number; avgCost: number; salePrice: number; vatRate: number };

export function SaleForm({ watches, today }: { watches: Opt[]; today: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createSale, undefined);
  const [watchId, setWatchId] = useState("");
  const [price, setPrice] = useState("");
  const [discount, setDiscount] = useState("0");
  const [vatApplied, setVatApplied] = useState(true);
  const [vatRate, setVatRate] = useState("19.25");
  const w = watches.find((x) => x.id === watchId);
  const b = saleBreakdown({ unitPriceTtc: Number(price) || 0, discount: Number(discount) || 0, vatApplied, vatRate: Number(vatRate) || 0, unitCost: w?.avgCost ?? 0 });

  function pick(id: string) {
    setWatchId(id);
    const x = watches.find((y) => y.id === id);
    if (x) { setPrice(String(x.salePrice)); setVatRate(String(x.vatRate)); }
  }

  return (
    <form action={action} className="grid grid-cols-2 gap-3.5">
      <label className="label col-span-2">Montre vendue
        <select className="field" name="watchId" required value={watchId} onChange={(e) => pick(e.target.value)}>
          <option value="">Choisir…</option>
          {watches.map((x) => <option key={x.id} value={x.id} disabled={x.stockQty < 1}>{x.name} · {x.stockQty < 1 ? "rupture" : `${x.stockQty} en stock`}</option>)}
        </select>
      </label>
      <label className="label">Date<input className="field" type="date" name="soldAt" required defaultValue={today} /></label>
      <label className="label">Prix TTC<input className="field" type="number" min="0" name="unitPriceTtc" required value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <label className="label">Remise<input className="field" type="number" min="0" name="discount" value={discount} onChange={(e) => setDiscount(e.target.value)} /></label>
      <label className="label">TVA (%)<input className="field" type="number" min="0" step="0.01" name="vatRate" value={vatRate} onChange={(e) => setVatRate(e.target.value)} /></label>
      <label className="col-span-2 flex items-center gap-2.5 text-sm font-semibold"><input type="checkbox" name="vatApplied" checked={vatApplied} onChange={(e) => setVatApplied(e.target.checked)} className="h-5 w-5 accent-[#D4AF5A]" />Vente soumise à la TVA</label>
      <label className="label">Client<input className="field" name="customerName" /></label>
      <label className="label">Téléphone<input className="field" name="customerPhone" type="tel" /></label>
      <label className="label">Paiement
        <select className="field" name="paymentMethod" defaultValue="MOBILE_MONEY"><option value="ESPECES">Espèces</option><option value="MOBILE_MONEY">Mobile Money</option><option value="CARTE">Carte</option><option value="VIREMENT">Virement</option></select>
      </label>
      <label className="label">Statut
        <select className="field" name="paymentStatus" defaultValue="PAYE"><option value="PAYE">Payé</option><option value="ACOMPTE">Acompte</option></select>
      </label>
      <label className="label col-span-2">Note<input className="field" name="note" /></label>

      <div className="col-span-2 grid gap-1.5 rounded-[14px] border border-gold/40 bg-gold/[.06] p-3.5 text-[13px]">
        <div className="flex justify-between"><span className="text-sage">Total TTC</span><span className="font-semibold">{money(b.totalTtc)} FCFA</span></div>
        <div className="flex justify-between"><span className="text-sage">TVA collectée</span><span>{money(b.vatAmount)}</span></div>
        <div className="flex justify-between"><span className="text-sage">Total HT</span><span>{money(b.totalHt)}</span></div>
        <div className="flex justify-between"><span className="text-sage">Coût de revient</span><span>{w ? money(w.avgCost) : "—"}</span></div>
        <div className="flex justify-between border-t border-white/10 pt-1.5 font-bold"><span>Bénéfice</span><span className={b.margin < 0 ? "text-coral" : "text-leaf-light"}>{w ? `${money(b.margin)} FCFA · ${b.marginRate.toFixed(1).replace(".", ",")} %` : "—"}</span></div>
      </div>
      <FormStatus state={state} />
      <button disabled={pending} className="btn-admin col-span-2">{pending ? "Enregistrement…" : "Enregistrer la vente"}</button>
    </form>
  );
}
