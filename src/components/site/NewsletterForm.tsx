"use client";

import { useActionState } from "react";
import { subscribe, type PublicState } from "@/app/(site)/actions";

export function NewsletterForm() {
  const [state, action, pending] = useActionState<PublicState, FormData>(subscribe, undefined);
  return (
    <form action={action} className="max-w-sm flex-1 basis-80">
      <label htmlFor="nl" className="mb-4 block font-serif text-[26px] text-ivory">Le cercle Verdone</label>
      <div className="flex border-b border-gold/50">
        <input id="nl" name="email" type="email" required placeholder="Votre adresse e-mail" className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-ivory placeholder:text-sage focus:outline-none" />
        <button disabled={pending} aria-label="S'inscrire" className="w-12 text-lg text-gold">→</button>
      </div>
      {state?.ok && <p className="mt-3 text-sm text-leaf-light">{state.ok}</p>}
      {state?.error && <p className="mt-3 text-sm text-coral">{state.error}</p>}
    </form>
  );
}
