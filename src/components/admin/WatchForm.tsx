"use client";

import { useActionState } from "react";
import { upload, uploadPresigned } from "@vercel/blob/client";
import type { FormState } from "@/app/admin/actions";
import { FormStatus } from "./FormStatus";

export type WatchFormValues = {
  name?: string; reference?: string; brandName?: string; gender?: string; movement?: string | null;
  diameterMm?: number | null; caseMaterial?: string | null; strap?: string | null; glass?: string | null;
  waterResistance?: string | null; shortLabel?: string | null; description?: string | null; salePrice?: number;
  vatRate?: number; alertThreshold?: number; tag?: string | null; published?: boolean; featured?: boolean;
};

export function WatchForm({
  action, values = {}, brands, submitLabel, defaultVat, directUpload = false,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  values?: WatchFormValues;
  brands: string[];
  submitLabel: string;
  defaultVat: number;
  /** true sur Vercel : les photos partent directement vers Vercel Blob */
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
  const v = values;
  return (
    <form action={formAction} className="grid grid-cols-2 gap-3.5">
      <label className="col-span-2 grid cursor-pointer gap-1.5 rounded-[14px] border-[1.5px] border-dashed border-gold/45 bg-panel p-4 text-center text-[13px] text-mist">
        <span>Ajouter des photos <span className="text-xs text-sage">(JPG, PNG ou WebP · 5 Mo max · 8 photos)</span></span>
        <input type="file" name="images" accept="image/jpeg,image/png,image/webp" multiple className="text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-gold file:px-3 file:py-1.5 file:font-bold file:text-ink" />
      </label>
      <label className="label col-span-2">Nom du modèle<input className="field" name="name" required defaultValue={v.name} placeholder="ex. Émeraude 38" /></label>
      <label className="label">Marque<input className="field" name="brandName" list="brands" defaultValue={v.brandName} placeholder="Choisir ou saisir" /></label>
      <datalist id="brands">{brands.map((b) => <option key={b} value={b} />)}</datalist>
      <label className="label">Référence<input className="field" name="reference" required defaultValue={v.reference} placeholder="VRD-…" /></label>
      <label className="label">Genre
        <select className="field" name="gender" defaultValue={v.gender ?? "HOMME"}><option value="HOMME">Homme</option><option value="FEMME">Femme</option><option value="MIXTE">Mixte</option></select>
      </label>
      <label className="label">Mouvement<input className="field" name="movement" list="mvts" defaultValue={v.movement ?? ""} /></label>
      <datalist id="mvts"><option value="Quartz" /><option value="Automatique" /><option value="Manuel" /></datalist>
      <label className="label">Diamètre (mm)<input className="field" name="diameterMm" type="number" min="0" defaultValue={v.diameterMm ?? ""} /></label>
      <label className="label">Bracelet<input className="field" name="strap" list="straps" defaultValue={v.strap ?? ""} /></label>
      <datalist id="straps"><option value="Acier" /><option value="Cuir" /><option value="Maille milanaise" /><option value="Caoutchouc" /></datalist>
      <label className="label">Boîtier<input className="field" name="caseMaterial" defaultValue={v.caseMaterial ?? ""} /></label>
      <label className="label">Verre<input className="field" name="glass" defaultValue={v.glass ?? ""} placeholder="Saphir, minéral…" /></label>
      <label className="label">Étanchéité<input className="field" name="waterResistance" defaultValue={v.waterResistance ?? ""} placeholder="5 ATM" /></label>
      <label className="label">Sous-titre (site)<input className="field" name="shortLabel" defaultValue={v.shortLabel ?? ""} placeholder="Or · Cadran vert" /></label>
      <label className="label col-span-2">Description<textarea className="field" name="description" rows={3} defaultValue={v.description ?? ""} placeholder="Texte affiché sur le site" /></label>
      <label className="label">Prix de vente TTC<input className="field" name="salePrice" type="number" min="0" required defaultValue={v.salePrice ?? ""} /></label>
      <label className="label">TVA (%)<input className="field" name="vatRate" type="number" step="0.01" min="0" defaultValue={v.vatRate ?? defaultVat} /></label>
      <label className="label">Seuil d&apos;alerte stock<input className="field" name="alertThreshold" type="number" min="0" defaultValue={v.alertThreshold ?? 2} /></label>
      <label className="label">Badge (facultatif)<input className="field" name="tag" defaultValue={v.tag ?? ""} placeholder="Nouveau" /></label>
      <label className="flex min-h-10 items-center gap-2.5 text-sm font-semibold"><input type="checkbox" name="published" defaultChecked={v.published ?? true} className="h-5 w-5 accent-[#D4AF5A]" />Publier sur le site</label>
      <label className="flex min-h-10 items-center gap-2.5 text-sm font-semibold"><input type="checkbox" name="featured" defaultChecked={v.featured ?? false} className="h-5 w-5 accent-[#D4AF5A]" />Mettre en avant</label>
      <FormStatus state={state} />
      <button disabled={pending} className="btn-admin col-span-2">{pending ? "Enregistrement…" : submitLabel}</button>
    </form>
  );
}
