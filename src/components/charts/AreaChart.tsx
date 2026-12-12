type Series = { values: number[]; color: string; glow?: boolean; area?: boolean; dashed?: boolean; label: string };

/** Graphique en courbes (SVG, rendu serveur). */
function ChartSvg({
  series, labels, height = 266, unit = 1_000_000, unitLabel = "M", highlight, ariaLabel, smooth = true, W = 640, uid = "c", className = "",
}: {
  series: Series[];
  labels: string[];
  height?: number;
  unit?: number;
  unitLabel?: string;
  highlight?: { index: number; title: string; subtitle: string };
  ariaLabel: string;
  smooth?: boolean;
  W?: number;
  uid?: string;
  className?: string;
}) {
  const left = 56, right = W - 16, top = 24, bottom = height - 36;
  const n = labels.length;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const step = niceStep(max / unit / 4);
  const ticks = Math.max(1, Math.ceil(max / unit / step));
  const yMax = ticks * step * unit;
  const X = (i: number) => left + (n <= 1 ? 0 : (i * (right - left)) / (n - 1));
  const Y = (v: number) => bottom - (v / yMax) * (bottom - top);
  const path = (vals: number[]) => {
    const p = vals.map((v, i) => [X(i), Y(v)] as const);
    if (!p.length) return "";
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      if (!smooth) { d += ` L${p[i + 1][0].toFixed(1)} ${p[i + 1][1].toFixed(1)}`; continue; }
      const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c;
      const c1 = [b[0] + (c[0] - a[0]) / 6, Math.min(bottom, b[1] + (c[1] - a[1]) / 6)];
      const c2 = [c[0] - (e[0] - b[0]) / 6, Math.min(bottom, c[1] - (e[1] - b[1]) / 6)];
      d += ` C${c1.map((x) => x.toFixed(1)).join(" ")} ${c2.map((x) => x.toFixed(1)).join(" ")} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d;
  };
  const labelEvery = n > 16 ? Math.ceil(n / (W > 800 ? 16 : 12)) : 1;
  const hx = highlight ? X(highlight.index) : 0;
  const hy = highlight ? Y(series[0]?.values[highlight.index] ?? 0) : 0;
  const boxX = highlight ? (hx > W / 2 ? hx - 150 : hx + 18) : 0;
  const fmt = (v: number) => `${String(+v.toFixed(2)).replace(".", ",")}${unitLabel ? ` ${unitLabel}` : ""}`;

  return (
    <svg viewBox={`0 0 ${W} ${height}`} className={`block h-auto w-full font-sans ${className}`} role="img" aria-label={ariaLabel}>
      <defs>
        {series.map((s, i) => (
          <linearGradient key={i} id={`${uid}-area-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={s.color} stopOpacity=".32" />
            <stop offset="1" stopColor={s.color} stopOpacity="0" />
          </linearGradient>
        ))}
        <radialGradient id={`${uid}-glow`}><stop offset="0" stopColor="#D4AF5A" stopOpacity=".3" /><stop offset="1" stopColor="#D4AF5A" stopOpacity="0" /></radialGradient>
        <filter id={`${uid}-lineGlow`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {Array.from({ length: ticks + 1 }, (_, k) => {
        const v = k * step * unit;
        return (
          <g key={k}>
            <text x="8" y={Y(v) + 4} fontSize="11" fill="#7F938A">{fmt(k * step)}</text>
            <line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,.05)" />
          </g>
        );
      })}
      {highlight && <circle cx={hx} cy={hy} r="120" fill={`url(#${uid}-glow)`} />}
      {series.map((s, i) => {
        const d = path(s.values);
        return (
          <g key={s.label}>
            {s.area && s.values.length > 0 && <path d={`${d} L${X(s.values.length - 1)} ${bottom} L${left} ${bottom} Z`} fill={`url(#${uid}-area-${i})`} />}
            <path d={d} fill="none" stroke={s.color} strokeWidth={s.dashed ? 1.5 : 2.5} strokeDasharray={s.dashed ? "5 5" : undefined} filter={s.glow ? `url(#${uid}-lineGlow)` : undefined} />
          </g>
        );
      })}
      {highlight && (
        <g>
          <line x1={hx} x2={hx} y1={top} y2={bottom} stroke="#D4AF5A" strokeOpacity=".5" strokeDasharray="3 4" />
          <circle cx={hx} cy={hy} r="7" fill="#0C1813" stroke="#E2C077" strokeWidth="3" />
          <rect x={boxX} y={Math.max(2, hy - 26)} width="132" height="46" rx="10" fill="#1B3226" stroke="rgba(212,175,90,.5)" />
          <text x={boxX + 12} y={Math.max(2, hy - 26) + 20} fontSize="14" fontWeight="700" fill="#F3E7C6">{highlight.title}</text>
          <text x={boxX + 12} y={Math.max(2, hy - 26) + 37} fontSize="10.5" fill="#8FA39A">{highlight.subtitle}</text>
        </g>
      )}
      {labels.map((l, i) => (i % labelEvery === 0 || i === n - 1 ? <text key={i} x={X(i)} y={height - 10} textAnchor="middle" fontSize="11" fill="#7F938A">{l}</text> : null))}
    </svg>
  );
}

function niceStep(raw: number) {
  if (raw <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

export function Sparkline({ values, color = "#3DBE4A" }: { values: number[]; color?: string }) {
  const mx = Math.max(...values), mn = Math.min(...values);
  const d = values.map((y, i) => `${i ? "L" : "M"}${((i * 60) / Math.max(1, values.length - 1)).toFixed(1)} ${(18 - ((y - mn) / (mx - mn || 1)) * 16).toFixed(1)}`).join(" ");
  return <svg viewBox="0 0 60 20" width="60" height="20" aria-hidden="true"><path d={d} fill="none" stroke={color} strokeWidth="1.6" /></svg>;
}

type ChartProps = Omit<Parameters<typeof ChartSvg>[0], "W" | "uid" | "className">;

let seq = 0;
/** Version étroite sur mobile/tablette, version large (texte lisible, moins haute) sur grand écran. */
export function AreaChart(props: ChartProps) {
  const uid = `ch${++seq}`;
  const h = props.height ?? 266;
  return (
    <>
      <ChartSvg {...props} uid={`${uid}n`} className="2xl:hidden" />
      <ChartSvg {...props} W={1100} height={Math.round(h * 1.1)} uid={`${uid}w`} className="hidden 2xl:block" />
    </>
  );
}
