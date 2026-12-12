export function PageTitle({ title, sub, children }: { title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex w-full flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-[32px] leading-none font-semibold sm:text-[38px]">{title}</h1>
        {sub && <p className="mt-1.5 text-[13px] text-sage">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

export function Kpi({ label, value, sub, accent = false }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`rounded-[18px] border px-5 py-[18px] ${accent ? "border-gold/25 bg-[linear-gradient(160deg,#1E4A35,#12241C)]" : "border-white/[.06] bg-card"}`}>
      <p className={`text-[13px] ${accent ? "text-mist" : "text-sage"}`}>{label}</p>
      <p className={`mt-2 mb-1.5 font-serif text-[32px] leading-[1.05] font-semibold ${accent ? "text-gold-pale" : ""}`}>{value}</p>
      {sub && <p className={`text-xs ${accent ? "text-mist" : "text-sage"}`}>{sub}</p>}
    </div>
  );
}
