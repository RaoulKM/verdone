import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { date } from "@/lib/format";
import { PageTitle } from "@/components/admin/PageTitle";
import { toggleRequestHandled } from "../../actions";

export default async function Demandes({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  await requireUser();
  const { vue } = await searchParams;
  const all = vue === "toutes";
  const [requests, subscribers, open] = await Promise.all([
    prisma.contactRequest.findMany({ where: all ? {} : { handled: false }, orderBy: { createdAt: "desc" }, take: 100, include: { watch: { select: { id: true, name: true } } } }),
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
    prisma.contactRequest.count({ where: { handled: false } }),
  ]);
  const wa = (p: string) => `https://wa.me/${p.replace(/[^\d]/g, "")}`;

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] w-full flex-col gap-5">
        <PageTitle title="Demandes clients" sub="Messages envoyés depuis le site" />
        <div className="flex gap-2 text-[13px]">
          <Link href="/admin/demandes" className={all ? "chip-mute" : "chip-warn"}>À traiter ({open})</Link>
          <Link href="/admin/demandes?vue=toutes" className={all ? "chip-warn" : "chip-mute"}>Toutes</Link>
        </div>
        <div className="grid gap-3">
          {requests.map((r) => (
            <article key={r.id} className={`card p-5 ${r.handled ? "opacity-60" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold">{r.name}</h2>
                  <p className="text-xs text-sage">{date(r.createdAt)}{r.watch && <> · à propos de <Link href={`/admin/catalogue/${r.watch.id}`} className="text-gold-light underline">{r.watch.name}</Link></>}</p>
                </div>
                <form action={toggleRequestHandled.bind(null, r.id)}><button className="btn-outline !min-h-9 text-xs">{r.handled ? "Remettre à traiter" : "Marquer traitée"}</button></form>
              </div>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-mist">{r.message}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {r.phone && <a href={wa(r.phone)} target="_blank" rel="noreferrer" className="chip-ok">WhatsApp {r.phone}</a>}
                {r.phone && <a href={`tel:${r.phone}`} className="chip-mute">Appeler</a>}
                {r.email && <a href={`mailto:${r.email}`} className="chip-mute">{r.email}</a>}
              </div>
            </article>
          ))}
          {!requests.length && <p className="card p-10 text-center text-sm text-sage">Aucune demande {all ? "" : "à traiter"} pour le moment.</p>}
        </div>
      </div>
      <aside className="card w-full flex-1 basis-[300px] lg:max-w-[360px] 2xl:max-w-[400px] self-start p-5">
        <h2 className="font-serif text-[30px] leading-none font-semibold">Newsletter</h2>
        <p className="mt-1.5 mb-4 text-[13px] text-sage">{subscribers.length} inscrit{subscribers.length > 1 ? "s" : ""} récent{subscribers.length > 1 ? "s" : ""}</p>
        <ul className="grid gap-2 text-[13px]">
          {subscribers.map((s) => <li key={s.id} className="flex justify-between gap-2 border-b border-white/[.05] pb-2"><span className="truncate">{s.email}</span><span className="flex-none text-sage">{date(s.createdAt)}</span></li>)}
        </ul>
      </aside>
    </>
  );
}
