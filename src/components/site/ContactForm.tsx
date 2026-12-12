"use client";

import { useActionState } from "react";
import { sendContact, type PublicState } from "@/app/(site)/actions";
import { LogoMark } from "@/components/Logo";

/** Champ « luxe » : libellé espacé, champ souligné, filet d'or au focus. */
function F({ label, span, children }: { label: string; span?: boolean; children: React.ReactNode }) {
  return <label className={`lx ${span ? "sm:col-span-2" : ""}`}>{label}{children}<span className="lx-line" /></label>;
}

const frame = "relative flex-1 basis-[300px] bg-ink-2 p-7 text-ivory outline outline-1 -outline-offset-[12px] outline-gold/50 md:basis-[480px] md:p-12 shadow-[0_30px_80px_-30px_rgba(10,31,23,.7)]";

export function ContactForm({ watches, defaultWatchId }: { watches: { id: string; name: string }[]; defaultWatchId?: string }) {
  const [state, action, pending] = useActionState<PublicState, FormData>(sendContact, undefined);
  if (state?.ok) {
    return (
      <div className={`${frame} grid min-h-[420px] place-items-center text-center`}>
        <div className="v-page grid justify-items-center gap-5">
          <LogoMark size={64} />
          <p className="text-[10px] uppercase tracking-[.4em] text-gold">Demande reçue</p>
          <p className="max-w-[460px] font-serif text-[28px] leading-snug font-light italic text-gold-light md:text-[34px]">{state.ok}</p>
          <span className="h-px w-24 bg-gradient-to-r from-transparent via-gold to-transparent" />
        </div>
      </div>
    );
  }
  return (
    <form data-reveal action={action} className={`${frame} grid grid-cols-1 content-start gap-x-8 gap-y-7 sm:grid-cols-2`}>
      <div className="sm:col-span-2">
        <p className="text-[10px] uppercase tracking-[.4em] text-gold">Demande privée</p>
        <p className="mt-3 font-serif text-[32px] leading-none font-light md:text-[40px]">Votre <em className="text-gold-light">rendez-vous</em></p>
      </div>
      <F label="Nom"><input name="name" required autoComplete="name" className="lx-in" placeholder="Votre nom" /></F>
      <F label="Téléphone / WhatsApp"><input name="phone" type="tel" autoComplete="tel" className="lx-in" placeholder="+237 …" /></F>
      <F label="E-mail" span><input name="email" type="email" autoComplete="email" className="lx-in" placeholder="vous@exemple.com" /></F>
      <F label="Montre concernée" span>
        <select name="watchId" defaultValue={defaultWatchId ?? ""} className="lx-in">
          <option value="">Un conseil / une autre demande</option>
          {watches.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </F>
      <F label="Message" span><textarea name="message" rows={4} required className="lx-in resize-none leading-7" placeholder="Dites-nous ce que vous recherchez…" /></F>
      {state?.error && <p className="text-[13px] text-coral sm:col-span-2">{state.error}</p>}
      <button disabled={pending} className="btn-lx sm:col-span-2">{pending ? "Envoi…" : "Envoyer ma demande"}<span aria-hidden="true">→</span></button>
      <p className="-mt-3 text-center text-[11px] tracking-[.06em] text-sage sm:col-span-2">Vos coordonnées restent strictement confidentielles</p>
    </form>
  );
}
