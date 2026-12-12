"use client";

import { useActionState } from "react";
import { sendContact, type PublicState } from "@/app/(site)/actions";

const input = "w-full border border-[#cdbf9f] bg-[#f7f2e8] px-3.5 py-3 text-[15px] font-normal text-ink focus:outline-2 focus:outline-gold";

export function ContactForm({ watches, defaultWatchId }: { watches: { id: string; name: string }[]; defaultWatchId?: string }) {
  const [state, action, pending] = useActionState<PublicState, FormData>(sendContact, undefined);
  if (state?.ok) {
    return <div className="flex flex-1 basis-[300px] items-center bg-ivory p-6 font-serif md:basis-[480px] md:p-10 text-3xl text-ink">{state.ok}</div>;
  }
  return (
    <form action={action} className="grid flex-1 basis-[300px] grid-cols-1 gap-5 bg-ivory p-6 text-[13px] sm:grid-cols-2 md:basis-[480px] md:p-10 font-semibold text-ink">
      <label className="grid gap-2">Nom<input name="name" required className={input} /></label>
      <label className="grid gap-2">Téléphone / WhatsApp<input name="phone" type="tel" className={input} /></label>
      <label className="sm:col-span-2 grid gap-2">E-mail<input name="email" type="email" className={input} /></label>
      <label className="sm:col-span-2 grid gap-2">
        Montre concernée (facultatif)
        <select name="watchId" defaultValue={defaultWatchId ?? ""} className={input}>
          <option value="">Conseil / autre demande</option>
          {watches.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </label>
      <label className="sm:col-span-2 grid gap-2">Message<textarea name="message" rows={5} required className={input} /></label>
      {state?.error && <p className="sm:col-span-2 font-normal text-[#a3261c]">{state.error}</p>}
      <button disabled={pending} className="sm:col-span-2 min-h-[52px] bg-ink text-[13px] uppercase tracking-[.18em] text-ivory disabled:opacity-60">
        {pending ? "Envoi…" : "Envoyer ma demande"}
      </button>
    </form>
  );
}
