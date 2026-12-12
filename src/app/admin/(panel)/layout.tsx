import Link from "next/link";
import Image from "next/image";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { monthStart, nowDouala, salesBetween } from "@/lib/stats";
import { LogoMark } from "@/components/Logo";
import { NavLinks } from "@/components/admin/NavLinks";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { year, month } = nowDouala();
  const from = monthStart(year, month);
  const to = monthStart(month === 11 ? year + 1 : year, (month + 1) % 12);
  const prevFrom = monthStart(month === 0 ? year - 1 : year, (month + 11) % 12);
  const [cur, prev, pending, star] = await Promise.all([
    salesBetween(from, to),
    salesBetween(prevFrom, from),
    prisma.contactRequest.count({ where: { handled: false } }),
    prisma.sale.groupBy({ by: ["watchId"], where: { soldAt: { gte: from, lt: to } }, _count: true, orderBy: { _count: { watchId: "desc" } }, take: 1 }),
  ]);
  const starWatch = star[0]
    ? await prisma.watch.findUnique({ where: { id: star[0].watchId }, select: { id: true, name: true, stockQty: true, images: { orderBy: { position: "asc" }, take: 1 } } })
    : null;
  const evo = prev.ttc ? Math.round(((cur.ttc - prev.ttc) / prev.ttc) * 100) : null;
  const rate = cur.ht ? Math.round((cur.margin / cur.ht) * 100) : 0;
  const initials = user.name.split(/\s+/).map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  const logoutButton = (
    <button className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-[13px] text-sage transition-colors hover:bg-white/[.04] hover:text-[#e9ede6]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M9 4H5v16h4M16 16l4-4-4-4M20 12H9" /></svg>Déconnexion
    </button>
  );

  return (
    <div className="min-h-screen bg-panel text-[#e9ede6]">
      <div className="flex min-h-screen">
        {/* Barre latérale fixe (ordinateur) */}
        <aside className="sticky top-0 hidden h-screen w-[256px] flex-none flex-col gap-1.5 overflow-y-auto border-r border-white/[.06] bg-[#0a1611] [scrollbar-width:none] px-4 py-5 lg:flex">
          <Link href="/admin" className="mb-6 flex items-center gap-3 px-1.5" aria-label="Verdone, tableau de bord">
            <LogoMark size={38} filled />
            <span className="font-serif text-[22px] font-semibold tracking-[.3em] text-gold">VERDONE</span>
          </Link>
          <div className="mb-3.5 flex rounded-xl bg-card p-1 text-[13px]">
            <span className="flex-1 rounded-[9px] bg-[#1e3a2d] py-2 text-center font-semibold">Boutique</span>
            <Link href="/" target="_blank" className="flex-1 py-2 text-center text-sage hover:text-[#e9ede6]">Site ↗</Link>
          </div>
          <NavLinks pendingRequests={pending} />
          <div className="mt-auto pt-6">
            {starWatch && (
              <div className="mb-3 overflow-hidden rounded-[18px] border border-gold/30 bg-card">
                <div className="relative h-[120px] bg-ink-3">
                  {starWatch.images[0] && <Image src={starWatch.images[0].url} alt={starWatch.name} fill sizes="256px" className="object-cover" />}
                </div>
                <div className="p-4">
                  <p className="font-serif text-xl leading-tight font-semibold">{starWatch.name}<br />est la plus vendue</p>
                  <p className="mt-1.5 mb-3 text-xs text-sage">{star[0]._count} vente{star[0]._count > 1 ? "s" : ""} ce mois · {starWatch.stockQty} en stock</p>
                  <Link href={`/admin/catalogue/${starWatch.id}`} className="btn-admin w-full !min-h-10">Voir la fiche</Link>
                </div>
              </div>
            )}
            <form action={logout}>{logoutButton}</form>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Barre du haut */}
          <header className="sticky top-0 z-30 border-b border-white/[.06] bg-panel/90 backdrop-blur-md">
            <div className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <Link href="/admin" className="flex items-center gap-2.5 lg:hidden" aria-label="Verdone, tableau de bord">
                <LogoMark size={32} filled />
                <span className="font-serif text-lg font-semibold tracking-[.3em] text-gold">VERDONE</span>
              </Link>
              <div className="ml-auto flex items-center gap-3 lg:order-none lg:ml-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1e4a35] text-[13px] font-bold text-gold-light outline-2 outline-offset-2 outline-gold">{initials}</div>
                <div className="hidden sm:block"><p className="text-sm font-semibold">{user.name}</p><p className="text-xs text-sage">{user.role === "ADMIN" ? "Administrateur" : "Vendeur"}</p></div>
              </div>
              <div className="flex w-full gap-3 sm:w-auto lg:ml-6">
                <div className="min-w-0 flex-1 rounded-xl border border-white/[.06] bg-card px-3.5 py-2 sm:flex-none">
                  <p className="text-[11px] text-sage">CA du mois {evo !== null && <span className={`font-bold ${evo >= 0 ? "text-leaf-light" : "text-coral"}`}>{evo >= 0 ? "▲" : "▼"} {Math.abs(evo)} %</span>}</p>
                  <p className="mt-0.5 text-[15px] font-bold whitespace-nowrap">{money(cur.ttc)} FCFA</p>
                </div>
                <div className="min-w-0 flex-1 rounded-xl border border-white/[.06] bg-card px-3.5 py-2 sm:flex-none">
                  <p className="text-[11px] text-sage">Bénéfice <span className="font-bold text-gold-light">{rate} %</span></p>
                  <p className="mt-0.5 text-[15px] font-bold whitespace-nowrap">{money(cur.margin)} FCFA</p>
                </div>
              </div>
              <Link href="/admin/ventes#vente" className="btn-admin w-full sm:ml-auto sm:w-auto">+ Enregistrer une vente</Link>
            </div>
            {/* Menu horizontal (mobile, tablette) */}
            <div className="border-t border-white/[.04] px-4 py-2 sm:px-6 lg:hidden">
              <NavLinks pendingRequests={pending} />
            </div>
          </header>

          <main className="flex flex-1 flex-wrap content-start items-start gap-5 px-4 py-5 sm:px-6 lg:gap-6 lg:px-8 lg:py-7">{children}</main>
          <form action={logout} className="px-4 pb-6 sm:px-6 lg:hidden">{logoutButton}</form>
        </div>
      </div>
    </div>
  );
}
