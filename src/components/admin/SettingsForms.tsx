"use client";

import { useActionState } from "react";
import { createUser, saveSettings, type FormState } from "@/app/admin/actions";
import { FormStatus } from "./FormStatus";

const FIELDS: { key: string; label: string; type?: string; full?: boolean; hint?: string }[] = [
  { key: "vatRate", label: "TVA par défaut (%)", type: "number" },
  { key: "currency", label: "Devise" },
  { key: "targetRevenue", label: "Objectif CA mensuel (FCFA)", type: "number" },
  { key: "targetSales", label: "Objectif pièces / mois", type: "number" },
  { key: "targetMargin", label: "Objectif marge (%)", type: "number" },
  { key: "whatsapp", label: "WhatsApp (avec indicatif)", hint: "ex. 237690000000" },
  { key: "phone", label: "Téléphone affiché" },
  { key: "email", label: "E-mail affiché", type: "email" },
  { key: "address", label: "Adresse", full: true },
  { key: "city", label: "Ville" },
  { key: "warranty", label: "Garantie (texte)" },
  { key: "delivery", label: "Livraison (texte)", full: true },
];

export function SettingsForm({ values, disabled }: { values: Record<string, string>; disabled: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettings, undefined);
  return (
    <form action={action} className="grid grid-cols-2 gap-3.5">
      {FIELDS.map((f) => (
        <label key={f.key} className={`label ${f.full ? "col-span-2" : ""}`}>{f.label}
          <input className="field" name={f.key} type={f.type ?? "text"} step={f.type === "number" ? "any" : undefined} defaultValue={values[f.key]} placeholder={f.hint} disabled={disabled} />
        </label>
      ))}
      <FormStatus state={state} />
      {!disabled && <button disabled={pending} className="btn-admin col-span-2 justify-self-start">{pending ? "Enregistrement…" : "Enregistrer les paramètres"}</button>}
    </form>
  );
}

export function UserForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(createUser, undefined);
  return (
    <form action={action} className="grid gap-3">
      <label className="label">Nom<input className="field" name="name" required /></label>
      <label className="label">E-mail<input className="field" name="email" type="email" required autoComplete="off" /></label>
      <label className="label">Mot de passe<input className="field" name="password" type="password" minLength={8} required autoComplete="new-password" /></label>
      <label className="label">Rôle
        <select className="field" name="role" defaultValue="STAFF"><option value="STAFF">Vendeur</option><option value="ADMIN">Administrateur</option></select>
      </label>
      <FormStatus state={state} />
      <button disabled={pending} className="btn-admin">{pending ? "Création…" : "Créer l'accès"}</button>
    </form>
  );
}
