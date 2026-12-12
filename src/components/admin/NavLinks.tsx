"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ICONS: Record<string, React.ReactNode> = {
  apercu: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  catalogue: <><circle cx="12" cy="12" r="6" /><path d="M9 6l1-3h4l1 3M9 18l1 3h4l1-3M12 9v3l2 1" /></>,
  stock: <><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4M12 11v10" /></>,
  ventes: <path d="M3 17l5-6 4 3 8-9M14 5h6v6" />,
  demandes: <path d="M4 5h16v11H8l-4 4z" />,
  parametres: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" /></>,
};

const ITEMS = [
  { href: "/admin", label: "Vue d'ensemble", icon: "apercu" },
  { href: "/admin/catalogue", label: "Catalogue", icon: "catalogue" },
  { href: "/admin/stock", label: "Entrées de stock", icon: "stock" },
  { href: "/admin/ventes", label: "Ventes & marges", icon: "ventes" },
  { href: "/admin/demandes", label: "Demandes clients", icon: "demandes" },
  { href: "/admin/parametres", label: "Paramètres & taxes", icon: "parametres" },
];

export function NavLinks({ pendingRequests }: { pendingRequests: number }) {
  const path = usePathname();
  return (
    <nav className="-mx-3.5 flex gap-1.5 overflow-x-auto px-3.5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 lg:flex-col lg:overflow-visible lg:pb-0">
      {ITEMS.map((it) => {
        const active = it.href === "/admin" ? path === "/admin" : path.startsWith(it.href);
        return (
          <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined}
            className={`flex flex-none items-center gap-3 rounded-xl px-3.5 py-3 text-sm whitespace-nowrap transition-colors lg:whitespace-normal ${active ? "bg-[linear-gradient(90deg,rgba(212,175,90,.22),rgba(212,175,90,.04))] font-bold text-gold-light shadow-[inset_2px_0_0_#D4AF5A]" : "text-mist hover:bg-white/[.04] hover:text-[#e9ede6]"}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{ICONS[it.icon]}</svg>
            {it.label}
            {it.icon === "demandes" && pendingRequests > 0 && <span className="ml-auto rounded-full bg-leaf px-2 text-[11px] font-bold text-ink">{pendingRequests}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
