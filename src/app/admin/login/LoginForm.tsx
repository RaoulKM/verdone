"use client";

import { useActionState } from "react";
import { login, type FormState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(login, undefined);
  return (
    <form action={action} className="grid gap-4">
      <label className="label">E-mail<input className="field" name="email" type="email" required autoComplete="username" autoFocus /></label>
      <label className="label">Mot de passe<input className="field" name="password" type="password" required autoComplete="current-password" /></label>
      {state?.error && <p role="alert" className="rounded-lg bg-coral/10 px-3 py-2 text-sm text-coral">{state.error}</p>}
      <button disabled={pending} className="btn-admin mt-1">{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
