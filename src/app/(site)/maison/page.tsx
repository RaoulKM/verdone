import Image from "next/image";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { SiteHeader } from "@/components/site/Header";
import { ContactForm } from "@/components/site/ContactForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "La Maison & contact" };

export default async function Maison({ searchParams }: { searchParams: Promise<{ montre?: string }> }) {
  const { montre } = await searchParams;
  const [s, watches] = await Promise.all([
    getSettings(),
    prisma.watch.findMany({ where: { published: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
  ]);
  const contact: [string, string][] = [
    ["WhatsApp / Téléphone", s.whatsapp || s.phone],
    ["E-mail", s.email],
    ["Showroom", [s.address, s.city].filter(Boolean).join(", ")],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <SiteHeader active="maison" />
      <section className="bg-ink">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-12 px-5 py-14 md:gap-14 md:px-8 md:py-20">
          <div className="v-in min-w-0 flex-1 basis-[300px] md:basis-[480px]">
            <p className="mb-4 text-xs uppercase tracking-[.3em] text-gold">La Maison</p>
            <h1 className="font-serif text-[46px] leading-[1.05] font-light md:text-[80px]">Le vert de la constance,<br />l&apos;or de l&apos;exigence.</h1>
            <p className="mt-6 max-w-[500px] leading-8 text-[#c3cdc6]">Verdone sélectionne des montres haut de gamme, pensées pour durer. Notre rôle : choisir pour vous les pièces les mieux finies, les vérifier, et vous les remettre dans leur écrin.</p>
          </div>
          <div data-reveal="clip" className="relative aspect-[4/5] max-h-[560px] min-w-0 flex-1 basis-[280px] overflow-hidden md:basis-[360px] outline outline-1 outline-offset-[14px] outline-gold/50">
            <Image src="/images/d1.jpg" alt="Détail d'un cadran squelette" fill sizes="40vw" className="object-cover" />
          </div>
        </div>
      </section>
      <section className="bg-ivory px-5 py-16 text-ink md:px-8 md:py-22">
        <div className="mx-auto grid max-w-[1240px] grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-10">
          {[
            ["01", "Sélection", "Chaque modèle est choisi pour sa finition, son mouvement et son style, jamais pour l'effet de mode."],
            ["02", "Contrôle", "Chaque pièce est vérifiée à son arrivée en stock avant d'être proposée à la vente."],
            ["03", "Accompagnement", "Conseil avant l'achat, suivi après : nous restons votre interlocuteur pour la vie de votre montre."],
          ].map(([n, t, d], i) => (
            <div key={n} data-reveal style={{ ["--d" as string]: `${i * 140}ms` }}><p className="mb-2.5 font-serif text-[44px] text-gold-dark">{n}</p><h2 className="mb-2.5 text-[15px] font-semibold uppercase tracking-[.16em]">{t}</h2><p className="leading-7 text-[#33443d]">{d}</p></div>
          ))}
        </div>
      </section>
      <section id="contact" className="bg-ivory-2 px-5 py-16 text-ink md:px-8 md:py-22">
        <div className="mx-auto flex max-w-[1240px] flex-wrap gap-10 md:gap-14">
          <div data-reveal className="min-w-0 flex-1 basis-[300px] md:basis-[340px]">
            <p className="mb-3 text-xs uppercase tracking-[.3em] text-gold-dark">Contact</p>
            <h2 className="mb-5 font-serif text-[44px] leading-[1.05] font-light md:text-6xl">Parlons de votre<br />prochaine montre</h2>
            <p className="mb-8 leading-7 text-[#33443d]">Une question sur un modèle, une commande ou une disponibilité ? Écrivez-nous, nous répondons rapidement.</p>
            <dl className="grid gap-4.5">
              {contact.map(([k, v]) => <div key={k}><dt className="text-xs uppercase tracking-[.16em] text-[#4a5a53]">{k}</dt><dd className="mt-1">{v}</dd></div>)}
            </dl>
          </div>
          <ContactForm watches={watches} defaultWatchId={montre} />
        </div>
      </section>
    </>
  );
}
