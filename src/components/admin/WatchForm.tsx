"use client";

import { useActionState, useEffect, useState } from "react";
import { upload, uploadPresigned } from "@vercel/blob/client";
import type { FormState } from "@/app/admin/actions";
import { FormStatus } from "./FormStatus";

export type WatchFormValues = {
  name?: string; reference?: string; brandName?: string; gender?: string; movement?: string | null;
  diameterMm?: number | null; caseMaterial?: string | null; strap?: string | null; glass?: string | null;
  waterResistance?: string | null; shortLabel?: string | null; description?: string | null; salePrice?: number;
  vatRate?: number; alertThreshold?: number; tag?: string | null; published?: boolean; featured?: boolean;
};

/** Champ « luxe » : libellé espacé, champ souligné, filet d'or au focus. */
function F({ label, span, children }: { label: string; span?: boolean; children: React.ReactNode }) {
  return <label className={`lx ${span ? "col-span-2" : ""}`}>{label}{children}<span className="lx-line" /></label>;
}

export function WatchForm({
  action, values = {}, brands, submitLabel, defaultVat, directUpload = false,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  values?: WatchFormValues;
  brands: string[];
  submitLabel: string;
  defaultVat: number;
  /** "token" : jeton Blob classique ; "oidc" : nouveau mode Vercel (BLOB_STORE_ID) ; false : envoi au serveur */
  directUpload?: false | "token" | "oidc";
}) {
  async function submit(prev: FormState, form: FormData): Promise<FormState> {
    if (directUpload) {
      const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0).slice(0, 8);
      form.delete("images");
      try {
        for (const f of files) {
          if (f.size > 5 * 1024 * 1024) return { error: `${f.name} : image trop lourde (5 Mo maximum)` };
          const send = directUpload === "oidc" ? uploadPresigned : upload;
          const blob = await send(`watches/${f.name}`, f, { access: "public", handleUploadUrl: "/api/upload", contentType: f.type });
          form.append("imageUrls", blob.url);
        }
      } catch (e) {
        return { error: `Envoi des photos impossible : ${e instanceof Error ? e.message : "erreur inconnue"}` };
      }
    }
    return action(prev, form);
  }
  const [state, formAction, pending] = useActionState(submit, undefined);
  const [previews, setPreviews] = useState<string[]>([]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);
  const v = values;
  return (
    <form action={formAction} className="grid grid-cols-2 gap-x-6 gap-y-5">
      <p className="lx-sec"><b>I.</b><span>La pièce</span></p>
      <label className="group col-span-2 grid cursor-pointer place-items-center gap-2 border border-gold/35 p-1.5 transition-colors hover:border-gold">
        <span className="grid w-full place-items-center gap-2 border border-gold/15 bg-[radial-gradient(circle_at_50%_0%,rgba(212,175,90,.12),transparent_70%)] px-4 py-6 text-center">
          {previews.length ? (
            <span className="flex flex-wrap justify-center gap-2">
              {previews.map((u) => <img key={u} src={u} alt="" className="h-16 w-16 object-cover ring-1 ring-gold/40" />)}
            </span>
          ) : (
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#D4AF5A" strokeWidth="1.2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" /><circle cx="12" cy="12" r="3.5" /><path d="M8 5l1.5-2h5L16 5" /></svg>
          )}
          <span className="font-serif text-[19px] italic text-ivory">{previews.length ? `${previews.length} photo${previews.length > 1 ? "s" : ""} choisie${previews.length > 1 ? "s" : ""}` : "Ajouter les photos"}</span>
          <span className="text-[9.5px] uppercase tracking-[.26em] text-sage">JPG · PNG · WebP — 5 Mo — 8 max</span>
        </span>
        <input
          type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="sr-only"
          onChange={(e) => setPreviews(Array.from(e.target.files ?? []).slice(0, 8).map((f) => URL.createObjectURL(f)))}
        />
      </label>
      <F label="Nom du modèle" span><input className="lx-in font-serif !text-[22px]" name="name" required defaultValue={v.name} placeholder="Émeraude 38" /></F>
      <F label="Maison"><input className="lx-in" name="brandName" list="brands" defaultValue={v.brandName} placeholder="Choisir ou saisir" /></F>
      <datalist id="brands">{brands.map((b) => <option key={b} value={b} />)}</datalist>
      <F label="Référence"><input className="lx-in" name="reference" required defaultValue={v.reference} placeholder="VRD-…" /></F>
      <F label="Genre">
        <select className="lx-in" name="gender" defaultValue={v.gender ?? "HOMME"}><option value="HOMME">Homme</option><option value="FEMME">Femme</option><option value="MIXTE">Mixte</option></select>
      </F>
      <F label="Badge"><input className="lx-in" name="tag" defaultValue={v.tag ?? ""} placeholder="Nouveau" /></F>

      <p className="lx-sec"><b>II.</b><span>Caractéristiques</span></p>
      <F label="Mouvement"><input className="lx-in" name="movement" list="mvts" defaultValue={v.movement ?? ""} placeholder="Automatique" /></F>
      <datalist id="mvts"><option value="Quartz" /><option value="Automatique" /><option value="Manuel" /></datalist>
      <F label="Diamètre (mm)"><input className="lx-in" name="diameterMm" type="number" min="0" defaultValue={v.diameterMm ?? ""} placeholder="38" /></F>
      <F label="Boîtier"><input className="lx-in" name="caseMaterial" defaultValue={v.caseMaterial ?? ""} placeholder="Acier 316L" /></F>
      <F label="Bracelet"><input className="lx-in" name="strap" list="straps" defaultValue={v.strap ?? ""} placeholder="Cuir" /></F>
      <datalist id="straps"><option value="Acier" /><option value="Cuir" /><option value="Maille milanaise" /><option value="Caoutchouc" /></datalist>
      <F label="Verre"><input className="lx-in" name="glass" defaultValue={v.glass ?? ""} placeholder="Saphir" /></F>
      <F label="Étanchéité"><input className="lx-in" name="waterResistance" defaultValue={v.waterResistance ?? ""} placeholder="5 ATM" /></F>
      <F label="Sous-titre (site)" span><input className="lx-in" name="shortLabel" defaultValue={v.shortLabel ?? ""} placeholder="Or · Cadran vert" /></F>
      <F label="Description" span><textarea className="lx-in resize-none leading-6" name="description" rows={3} defaultValue={v.description ?? ""} placeholder="Le texte qui raconte la pièce sur le site" /></F>

      <p className="lx-sec"><b>III.</b><span>Prix &amp; mise en ligne</span></p>
      <F label="Prix de vente TTC (FCFA)" span><input className="lx-in font-serif !text-[26px] text-gold-light" name="salePrice" type="number" min="0" required defaultValue={v.salePrice ?? ""} placeholder="225 000" /></F>
      <F label="TVA (%)"><input className="lx-in" name="vatRate" type="number" step="0.01" min="0" defaultValue={v.vatRate ?? defaultVat} /></F>
      <F label="Seuil d'alerte stock"><input className="lx-in" name="alertThreshold" type="number" min="0" defaultValue={v.alertThreshold ?? 2} /></F>
      <label className="col-span-2 flex cursor-pointer items-center justify-between gap-4 border-b border-white/10 pb-3 text-[13px] text-[#dfe6e1]">
        Publier sur le site<input type="checkbox" name="published" defaultChecked={v.published ?? true} className="lx-switch" />
      </label>
      <label className="col-span-2 flex cursor-pointer items-center justify-between gap-4 border-b border-white/10 pb-3 text-[13px] text-[#dfe6e1]">
        Mettre en avant sur l&apos;accueil<input type="checkbox" name="featured" defaultChecked={v.featured ?? false} className="lx-switch" />
      </label>
      <FormStatus state={state} />
      <button disabled={pending} className="btn-lx col-span-2">{pending ? "Enregistrement…" : submitLabel}<span aria-hidden="true">→</span></button>
    </form>
  );
}
