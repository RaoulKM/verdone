"use client";

import { useId, useRef, useState } from "react";
import { fcfa } from "@/lib/format";

type Series = { values: number[]; color: string; glow?: boolean; area?: boolean; dashed?: boolean; label: string };

/** Graphique en courbes interactif : tracé animé à l'ouverture, curseur + infobulle au survol / toucher. */
function ChartSvg({
  series, labels, tipLabels, height = 266, unit = 1_000_000, unitLabel = "M", highlight, ariaLabel, smooth = true, W = 640, uid = "c", className = "",
}: {
  series: Series[];
  labels: string[];
  /** Libellés plus complets pour l'infobulle (sinon ceux de l'axe) */
  tipLabels?: string[];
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
  const [hover, setHover] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pick = (clientX: number) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r || n === 0) return;
    const x = ((clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(n - 1, Math.round(((x - left) / (right - left)) * (n - 1)))));
  };
  const labelEvery = n > 16 ? Math.ceil(n / (W > 800 ? 16 : 12)) : 1;
  const hx = highlight ? X(highlight.index) : 0;
  const hy = highlight ? Y(series[0]?.values[highlight.index] ?? 0) : 0;
  const boxX = highlight ? (hx > W / 2 ? hx - 150 : hx + 18) : 0;
  const fmt = (v: number) => `${String(+v.toFixed(2)).replace(".", ",")}${unitLabel ? ` ${unitLabel}` : ""}`;

  const shown = series.filter((s) => hover !== null && s.values[hover] !== undefined);
  const hxv = hover !== null ? X(hover) : 0;
  return (
    <div className={`v-chart relative select-none ${className}`}>
    <svg
      ref={svgRef}
      viewBox={`0 0 ${W} ${height}`}
      className="block h-auto w-full touch-pan-y font-sans"
      role="img"
      aria-label={ariaLabel}
      onPointerMove={(e) => pick(e.clientX)}
      onPointerDown={(e) => pick(e.clientX)}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") setHover(null); }}
    >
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
      {highlight && <circle className="v-chart-fade" cx={hx} cy={hy} r="120" fill={`url(#${uid}-glow)`} />}
      {series.map((s, i) => {
        const d = path(s.values);
        return (
          <g key={s.label}>
            {s.area && s.values.length > 0 && <path className="v-chart-area" d={`${d} L${X(s.values.length - 1)} ${bottom} L${left} ${bottom} Z`} fill={`url(#${uid}-area-${i})`} />}
            <path
              className={s.dashed ? "v-chart-fade" : "v-chart-line"}
              style={{ ["--i" as string]: i }}
              pathLength={s.dashed ? undefined : 1}
              d={d}
              fill="none"
              stroke={s.color}
              strokeWidth={s.dashed ? 1.5 : 2.5}
              strokeLinecap="round"
              strokeDasharray={s.dashed ? "5 5" : undefined}
              filter={s.glow ? `url(#${uid}-lineGlow)` : undefined}
            />
          </g>
        );
      })}
      {highlight && hover === null && (
        <g className="v-chart-pop">
          <line x1={hx} x2={hx} y1={top} y2={bottom} stroke="#D4AF5A" strokeOpacity=".5" strokeDasharray="3 4" />
          <circle cx={hx} cy={hy} r="7" fill="#0C1813" stroke="#E2C077" strokeWidth="3" />
          <rect x={boxX} y={Math.max(2, hy - 26)} width="132" height="46" rx="10" fill="#1B3226" stroke="rgba(212,175,90,.5)" />
          <text x={boxX + 12} y={Math.max(2, hy - 26) + 20} fontSize="14" fontWeight="700" fill="#F3E7C6">{highlight.title}</text>
          <text x={boxX + 12} y={Math.max(2, hy - 26) + 37} fontSize="10.5" fill="#8FA39A">{highlight.subtitle}</text>
        </g>
      )}
      {hover !== null && (
        <g pointerEvents="none">
          <line x1={hxv} x2={hxv} y1={top} y2={bottom} stroke="#D4AF5A" strokeOpacity=".55" strokeDasharray="3 4" />
          {shown.map((s) => (
            <circle key={s.label} cx={hxv} cy={Y(s.values[hover])} r="5.5" fill="#0C1813" stroke={s.color} strokeWidth="2.5" />
          ))}
        </g>
      )}
      {labels.map((l, i) => (i % labelEvery === 0 || i === n - 1 ? <text key={i} x={X(i)} y={height - 10} textAnchor="middle" fontSize="11" fill={hover === i ? "#E2C077" : "#7F938A"}>{l}</text> : null))}
      <rect x={left} y={top} width={right - left} height={bottom - top} fill="transparent" style={{ cursor: "crosshair" }} />
    </svg>
    {hover !== null && shown.length > 0 && (
      <div
        className="pointer-events-none absolute z-10 min-w-[170px] rounded-xl border border-gold/40 bg-[#14261d]/95 px-3.5 py-2.5 shadow-[0_12px_30px_rgba(0,0,0,.45)] backdrop-blur"
        style={{
          left: `${(hxv / W) * 100}%`,
          top: 4,
          transform: hxv > W * 0.62 ? "translateX(calc(-100% - 14px))" : "translateX(14px)",
        }}
      >
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[.14em] text-gold-light">{tipLabels?.[hover] ?? labels[hover]}</p>
        {shown.map((s) => (
          <p key={s.label} className="flex items-center justify-between gap-4 text-[12px] leading-6 text-[#c9d3cd]">
            <span className="flex items-center gap-2"><i className="inline-block h-2 w-2 rounded-full" style={{ background: s.color }} />{s.label}</span>
            <b className="font-semibold text-ivory">{fcfa(s.values[hover])}</b>
          </p>
        ))}
      </div>
    )}
    </div>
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

/** Version étroite sur mobile/tablette, version large (texte lisible, moins haute) sur grand écran. */
export function AreaChart(props: ChartProps) {
  const uid = `ch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const h = props.height ?? 266;
  return (
    <>
      <ChartSvg {...props} uid={`${uid}n`} className="2xl:hidden" />
      <ChartSvg {...props} W={1100} height={Math.round(h * 1.1)} uid={`${uid}w`} className="hidden 2xl:block" />
    </>
  );
}
