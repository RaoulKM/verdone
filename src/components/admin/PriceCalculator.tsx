"use client";

import { useState } from "react";
import { suggestedPrice } from "@/lib/calc";
import { money } from "@/lib/format";

export function PriceCalculator({ defaultVat }: { defaultVat: number }) {
  const [cost, setCost] = useState("138000");
  const [margin, setMargin] = useState("27");
  const [vat, setVat] = useState(String(defaultVat));
  const r = suggestedPrice(Number(cost) || 0, Number(margin) || 0, Number(vat) || 0);
  return (
    <section className="card p-5">
      <h2 className="text-base font-bold">Calculateur de prix</h2>
      <p className="mt-1 mb-4 text-xs text-sage">Trouver le bon prix de vente avant de publier une montre.</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="label col-span-2">Coût de revient (FCFA)<input className="field" type="number" min="0" value={cost} onChange={(e) => setCost(e.target.value)} /></label>
        <label className="label">Marge visée (%)<input className="field" type="number" min="0" max="95" value={margin} onChange={(e) => setMargin(e.target.value)} /></label>
        <label className="label">TVA (%)<input className="field" type="number" step="0.25" min="0" value={vat} onChange={(e) => setVat(e.target.value)} /></label>
      </div>
      <div className="mt-3.5 grid grid-cols-2 gap-2.5">
        <div className="rounded-[14px] border border-white/[.08] p-3 text-center"><p className="text-[11px] text-sage">Prix HT conseillé</p><p className="mt-1.5 font-serif text-2xl leading-none font-semibold">{money(r.ht)}</p></div>
        <div className="rounded-[14px] border border-gold/50 bg-gold/[.08] p-3 text-center"><p className="text-[11px] text-gold-light">Prix TTC affiché</p><p className="mt-1.5 font-serif text-2xl leading-none font-semibold text-gold-pale">{money(r.ttc)}</p></div>
      </div>
      <p className="mt-2.5 text-center text-xs text-sage">Bénéfice par pièce : <strong className="text-leaf-light">{money(r.gain)} FCFA</strong></p>
    </section>
  );
}
