"use client";

// Small hand-made SVG charts for the dashboard, built to the dataviz specs: 2px lines, bars at most 24px wide with
// 4px rounded ends square at the baseline, 2px surface gaps between stacked parts, hairline grid, one y-axis,
// crosshair tooltips on lines, per-bar tooltips on bars, legends for 2+ series, and a table view on every card.
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { change, pct } from "./format";

export interface Series<T> {
  label: string;
  color: string;
  value: (row: T) => number | null;
}

function useWidth<E extends HTMLElement>() {
  const ref = useRef<E>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** 0 to a round number at or above `max`, in `count` steps. */
export function niceTicks(max: number, count = 4): number[] {
  if (!(max > 0)) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = 0; v <= top + step / 2; v += step) ticks.push(Number(v.toPrecision(12)));
  return ticks;
}

const tickText = (v: number, format: (v: number) => string) => format(v);

/** A path for a bar whose top corners are rounded and bottom corners square. */
function barPath(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

export function Legend({ items }: { items: { label: string; color: string; line?: boolean }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-(--d-sub)">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          {it.line ? (
            <span className="inline-block h-0.5 w-3.5 rounded-full" style={{ background: it.color }} />
          ) : (
            <span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ background: it.color }} />
          )}
          {it.label}
        </span>
      ))}
    </div>
  );
}

function Tip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = x + 14 + 170 > width ? Math.max(0, x - 14 - 170) : x + 14;
  return (
    <div className="dash-tip" style={{ left, top: Math.max(0, y) }}>
      {children}
    </div>
  );
}

function TipRow({ color, label, value, line }: { color?: string; label: string; value: string; line?: boolean }) {
  return (
    <div className="mt-1 flex items-center justify-between gap-4">
      <span className="inline-flex items-center gap-1.5 text-(--d-sub)">
        {color &&
          (line ? (
            <span className="inline-block h-0.5 w-3 rounded-full" style={{ background: color }} />
          ) : (
            <span className="inline-block h-2 w-2 rounded-[2px]" style={{ background: color }} />
          ))}
        {label}
      </span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}

interface XYProps<T> {
  rows: T[];
  series: Series<T>[];
  /** Short label under the axis. */
  x: (row: T) => string;
  /** Heading in the tooltip. */
  tip?: (row: T) => string;
  format?: (v: number) => string;
  height?: number;
  yMax?: number;
  /** Extra lines in the tooltip. */
  extra?: (row: T) => { label: string; value: string }[];
}

const M = { top: 10, right: 12, bottom: 26, left: 44 };

function xLabelEvery(n: number, plotW: number) {
  const fit = Math.max(2, Math.floor(plotW / 64));
  return Math.max(1, Math.ceil(n / fit));
}

/** Lines (2px) with an optional 10% wash under a single series. Crosshair snaps to the nearest day. */
export function LineChart<T>({ rows, series, x, tip, format = String, height = 220, yMax, extra }: XYProps<T> & { area?: boolean }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const clipId = useId();
  const n = rows.length;
  const plotW = Math.max(0, width - M.left - M.right);
  const plotH = height - M.top - M.bottom;
  const max = yMax ?? Math.max(0, ...rows.flatMap((r) => series.map((s) => s.value(r) ?? 0)));
  const ticks = niceTicks(max);
  const top = ticks.at(-1) || 1;
  const step = n > 1 ? plotW / (n - 1) : 0;
  const px = (i: number) => M.left + (n > 1 ? i * step : plotW / 2);
  const py = (v: number) => M.top + plotH - (v / top) * plotH;
  const every = xLabelEvery(n, plotW);

  const pick = (clientX: number, el: Element) => {
    const rect = el.getBoundingClientRect();
    const i = n > 1 ? Math.round((clientX - rect.left - M.left) / step) : 0;
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={series.map((s) => s.label).join(", ")}
          tabIndex={0}
          className="outline-none"
          onPointerMove={(e) => pick(e.clientX, e.currentTarget)}
          onPointerLeave={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setHover((h) => Math.min(n - 1, (h ?? -1) + 1));
            if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? n) - 1));
          }}
          onBlur={() => setHover(null)}
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={M.left - 4} y={0} width={plotW + 8} height={height} />
            </clipPath>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + plotW} y1={py(t)} y2={py(t)} stroke={t === 0 ? "var(--d-axis)" : "var(--d-grid)"} strokeWidth={1} />
              <text x={M.left - 8} y={py(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--d-faint)" className="tnum">
                {tickText(t, format)}
              </text>
            </g>
          ))}
          {rows.map((r, i) =>
            (i % every === 0 && n - 1 - i >= every) || i === n - 1 ? (
              <text key={i} x={px(i)} y={height - 8} textAnchor={n > 1 && i === n - 1 ? "end" : "middle"} fontSize={11} fill="var(--d-faint)">
                {x(r)}
              </text>
            ) : null,
          )}
          <g clipPath={`url(#${clipId})`}>
            {series.length === 1 && n > 1 && (
              <path
                d={`M${px(0)},${py(0)}${rows.map((r, i) => `L${px(i)},${py(series[0].value(r) ?? 0)}`).join("")}L${px(n - 1)},${py(0)}Z`}
                fill={series[0].color}
                opacity={0.1}
              />
            )}
            {series.map((s) => (
              <path
                key={s.label}
                d={rows.map((r, i) => `${i ? "L" : "M"}${px(i)},${py(s.value(r) ?? 0)}`).join("")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {n === 1 && series.map((s) => <circle key={s.label} cx={px(0)} cy={py(s.value(rows[0]) ?? 0)} r={4} fill={s.color} />)}
          </g>
          {hover !== null && (
            <g>
              <line x1={px(hover)} x2={px(hover)} y1={M.top} y2={M.top + plotH} stroke="var(--d-axis)" strokeWidth={1} />
              {series.map((s) => (
                <circle key={s.label} cx={px(hover)} cy={py(s.value(rows[hover]) ?? 0)} r={4.5} fill={s.color} stroke="var(--d-card)" strokeWidth={2} />
              ))}
            </g>
          )}
        </svg>
      )}
      {hover !== null && rows[hover] && (
        <Tip x={px(hover)} y={M.top} width={width}>
          <div className="font-medium text-(--d-sub)">{(tip ?? x)(rows[hover])}</div>
          {series.map((s) => (
            <TipRow key={s.label} color={s.color} line label={s.label} value={s.value(rows[hover]) === null ? "–" : format(s.value(rows[hover]) as number)} />
          ))}
          {extra?.(rows[hover]).map((e) => <TipRow key={e.label} label={e.label} value={e.value} />)}
        </Tip>
      )}
    </div>
  );
}

/** Columns, stacked when there are several series. The hovered column's band is the hit target. */
export function ColumnChart<T>({
  rows,
  series,
  x,
  tip,
  format = String,
  height = 220,
  yMax,
  extra,
  flag,
  onPick,
  picked,
}: XYProps<T> & { flag?: (row: T) => boolean; onPick?: (row: T, i: number) => void; picked?: number | null }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const n = rows.length;
  const plotW = Math.max(0, width - M.left - M.right);
  const plotH = height - M.top - M.bottom;
  const totals = rows.map((r) => series.reduce((s, ser) => s + (ser.value(r) ?? 0), 0));
  const ticks = niceTicks(yMax ?? Math.max(0, ...totals));
  const top = ticks.at(-1) || 1;
  const band = n ? plotW / n : 0;
  const barW = Math.max(2, Math.min(24, band * 0.68));
  const py = (v: number) => M.top + plotH - (v / top) * plotH;
  const every = xLabelEvery(n, plotW);
  const gap = barW >= 6 ? 2 : 1;

  return (
    <div ref={ref} className="relative" style={{ height }}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={series.map((s) => s.label).join(", ")}
          tabIndex={0}
          className="outline-none"
          onPointerLeave={() => setHover(null)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setHover((h) => Math.min(n - 1, (h ?? -1) + 1));
            if (e.key === "ArrowLeft") setHover((h) => Math.max(0, (h ?? n) - 1));
            if (e.key === "Enter" && hover !== null) onPick?.(rows[hover], hover);
          }}
          onBlur={() => setHover(null)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={M.left + plotW} y1={py(t)} y2={py(t)} stroke={t === 0 ? "var(--d-axis)" : "var(--d-grid)"} strokeWidth={1} />
              <text x={M.left - 8} y={py(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--d-faint)" className="tnum">
                {tickText(t, format)}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const cx = M.left + band * i + band / 2;
            let base = 0;
            const parts = series.map((s) => {
              const v = s.value(r) ?? 0;
              const y0 = base;
              base += v;
              return { s, v, y0 };
            });
            const topIndex = parts.findLastIndex((p) => p.v > 0);
            const dim = (hover !== null && hover !== i) || (picked != null && picked !== i);
            return (
              <g key={i} opacity={dim ? 0.55 : 1}>
                {parts.map((p, k) => {
                  if (p.v <= 0) return null;
                  const yTop = py(p.y0 + p.v);
                  const yBottom = py(p.y0) - (k > 0 && p.y0 > 0 ? gap : 0);
                  const h = Math.max(0, yBottom - yTop);
                  return k === topIndex ? (
                    <path key={k} d={barPath(cx - barW / 2, yTop, barW, h, 4)} fill={p.s.color} />
                  ) : (
                    <rect key={k} x={cx - barW / 2} y={yTop} width={barW} height={h} fill={p.s.color} />
                  );
                })}
                {flag?.(r) && (
                  <g>
                    <circle cx={cx} cy={py(totals[i]) - 9} r={5} fill="var(--serious)" />
                    <text x={cx} y={py(totals[i]) - 9} dy="0.35em" textAnchor="middle" fontSize={8} fontWeight={700} fill="#0b0b0b">
                      !
                    </text>
                  </g>
                )}
                {((i % every === 0 && n - 1 - i >= every) || i === n - 1) && (
                  <text x={cx} y={height - 8} textAnchor="middle" fontSize={11} fill="var(--d-faint)">
                    {x(r)}
                  </text>
                )}
                <rect
                  x={M.left + band * i}
                  y={M.top}
                  width={band}
                  height={plotH}
                  fill="transparent"
                  style={{ cursor: onPick ? "pointer" : undefined }}
                  onPointerEnter={() => setHover(i)}
                  onClick={() => onPick?.(r, i)}
                />
              </g>
            );
          })}
        </svg>
      )}
      {hover !== null && rows[hover] && (
        <Tip x={M.left + band * hover + band / 2} y={M.top} width={width}>
          <div className="font-medium text-(--d-sub)">{(tip ?? x)(rows[hover])}</div>
          {series.map((s) => (
            <TipRow key={s.label} color={s.color} label={s.label} value={s.value(rows[hover]) === null ? "–" : format(s.value(rows[hover]) as number)} />
          ))}
          {series.length > 1 && <TipRow label="Total" value={format(totals[hover])} />}
          {extra?.(rows[hover]).map((e) => <TipRow key={e.label} label={e.label} value={e.value} />)}
        </Tip>
      )}
    </div>
  );
}

/** Horizontal bars with the value at the tip: a ranked list. */
export function BarList({
  rows,
  format = String,
  color = "var(--c-1)",
  max,
  onPick,
  empty = "No data yet",
}: {
  rows: { key: string; label: ReactNode; value: number; note?: string; title?: string }[];
  format?: (v: number) => string;
  color?: string;
  max?: number;
  onPick?: (key: string) => void;
  empty?: string;
}) {
  const top = max ?? Math.max(0, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="py-6 text-center text-sm text-(--d-faint)">{empty}</p>;
  return (
    <ul className="space-y-1">
      {rows.map((r) => (
        <li key={r.key}>
          <button
            type="button"
            disabled={!onPick}
            onClick={() => onPick?.(r.key)}
            title={r.title}
            className="grid w-full grid-cols-[minmax(0,9.5rem)_1fr_auto] items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm enabled:hover:bg-(--d-hover)"
          >
            <span className="truncate text-(--d-ink)">{r.label}</span>
            <span className="relative h-3">
              <span
                className="absolute inset-y-0 left-0 rounded-r-[4px]"
                style={{ width: `${top > 0 ? Math.max(r.value > 0 ? 1.5 : 0, (r.value / top) * 100) : 0}%`, background: color }}
              />
            </span>
            <span className="min-w-12 text-right tabular-nums text-(--d-ink)">
              {format(r.value)}
              {r.note && <span className="ml-1.5 text-xs text-(--d-faint)">{r.note}</span>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function Sparkline({ values, width = 96, height = 26, color = "var(--spark)", end = "var(--c-1)" }: { values: number[]; width?: number; height?: number; color?: string; end?: string }) {
  if (values.length < 2) return <span className="inline-block" style={{ width, height }} />;
  const max = Math.max(1, ...values);
  const step = (width - 6) / (values.length - 1);
  const pts = values.map((v, i) => [3 + i * step, height - 3 - (v / max) * (height - 6)]);
  return (
    <svg width={width} height={height} aria-hidden className="block overflow-visible">
      <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join("")} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={pts.at(-1)![0]} cy={pts.at(-1)![1]} r={2.5} fill={end} />
    </svg>
  );
}

/** A share as a thin bar on a lighter track of the same hue. */
export function Meter({ value, color = "var(--c-1)", width = 56 }: { value: number | null; color?: string; width?: number }) {
  return (
    <span className="inline-block h-1.5 overflow-hidden rounded-full align-middle" style={{ width, background: "var(--seq-0)" }}>
      <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, value ?? 0)) * 100}%`, background: color }} />
    </span>
  );
}

/** One whole split into parts: a thin bar with 2px gaps. Hover shows every part. */
export function SegBar({ parts, width = 96 }: { parts: { label: string; value: number; color: string }[]; width?: number }) {
  const total = parts.reduce((s, p) => s + p.value, 0);
  const title = parts.map((p) => `${p.label}: ${p.value} (${pct(total ? p.value / total : null)})`).join("\n");
  if (!total) return <span className="inline-block text-(--d-faint)">–</span>;
  return (
    <span className="inline-flex h-2 gap-[2px] align-middle" style={{ width }} title={title} aria-label={title} role="img">
      {parts.map((p) =>
        p.value > 0 ? <span key={p.label} className="h-full rounded-full" style={{ width: `${(p.value / total) * 100}%`, background: p.color, minWidth: 2 }} /> : null,
      )}
    </span>
  );
}

/** Grid of cells shaded on one blue ramp (more = darker in light mode, brighter in dark mode). */
export function Heatmap({
  rows,
  cols,
  value,
  format = String,
  label,
  cell = 18,
  fill,
  max,
}: {
  rows: string[];
  cols: string[];
  value: (r: number, c: number) => number | null;
  format?: (v: number) => string;
  label: (r: number, c: number) => string;
  cell?: number;
  /** Grow cells to fill the card's width, up to this size. */
  fill?: number;
  max?: number;
}) {
  const [hover, setHover] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const [ref, width] = useWidth<HTMLDivElement>();
  let top = max ?? 0;
  if (max === undefined) for (let r = 0; r < rows.length; r++) for (let c = 0; c < cols.length; c++) top = Math.max(top, value(r, c) ?? 0);
  const shade = (v: number | null) => {
    if (v === null) return "transparent";
    if (!v || !top) return "var(--seq-0)";
    return `var(--seq-${Math.min(6, Math.max(1, Math.ceil((v / top) * 6)))})`;
  };
  const showEvery = cols.length > 12 ? 3 : 1;
  const size = fill && width ? Math.max(cell, Math.min(fill, Math.floor((width - 56) / cols.length) - 2)) : cell;
  return (
    <div ref={ref} className="relative overflow-x-auto">
      <table className="border-separate" style={{ borderSpacing: 2 }} onPointerLeave={() => setHover(null)}>
        <tbody>
          {rows.map((rl, r) => (
            <tr key={rl}>
              <th scope="row" className="pr-2 text-right text-[11px] font-normal whitespace-nowrap text-(--d-faint)">
                {rl}
              </th>
              {cols.map((cl, c) => {
                const v = value(r, c);
                return (
                  <td
                    key={cl}
                    className="rounded-[4px] p-0"
                    style={{ width: size, minWidth: size, height: Math.min(size, cell * 1.4), background: shade(v), outline: hover?.r === r && hover?.c === c ? "2px solid var(--d-ink)" : undefined }}
                    onPointerEnter={(e) => {
                      const box = (e.currentTarget.closest(".relative") as HTMLElement).getBoundingClientRect();
                      const me = e.currentTarget.getBoundingClientRect();
                      setHover({ r, c, x: me.left - box.left + me.width / 2, y: me.top - box.top + me.height });
                    }}
                    aria-label={`${label(r, c)}: ${v === null ? "no data" : format(v)}`}
                  />
                );
              })}
            </tr>
          ))}
          <tr>
            <th />
            {cols.map((cl, c) => (
              <td key={cl} className="pt-1 text-center text-[10px] text-(--d-faint)">
                {c % showEvery === 0 ? cl : ""}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      {hover && (
        <Tip x={hover.x} y={hover.y + 4} width={width}>
          <div className="font-medium text-(--d-sub)">{label(hover.r, hover.c)}</div>
          <div className="mt-1 text-sm font-semibold tabular-nums">{value(hover.r, hover.c) === null ? "–" : format(value(hover.r, hover.c) as number)}</div>
        </Tip>
      )}
    </div>
  );
}

/** Change against the previous period. Colour says good or bad, the arrow says up or down. */
export function Delta({ now, before, upIsGood = true, small }: { now: number | null; before: number | null | undefined; upIsGood?: boolean; small?: boolean }) {
  const d = change(now, before ?? null);
  if (d === null) return <span className="text-xs text-(--d-faint)">no earlier data</span>;
  const flat = Math.abs(d) < 0.005;
  const good = flat ? null : d > 0 === upIsGood;
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-medium tabular-nums ${small ? "text-[11px]" : "text-xs"}`}
      style={{ color: good === null ? "var(--d-sub)" : good ? "var(--good-text)" : "var(--bad-text)" }}
    >
      <span aria-hidden>{flat ? "→" : d > 0 ? "↑" : "↓"}</span>
      {flat ? "0%" : `${Math.abs(d * 100) >= 10 ? Math.round(Math.abs(d * 100)) : Math.abs(d * 100).toFixed(1)}%`}
    </span>
  );
}

export function Kpi({
  label,
  value,
  now,
  before,
  upIsGood = true,
  spark,
  hint,
}: {
  label: string;
  value: string;
  now?: number | null;
  before?: number | null;
  upIsGood?: boolean;
  spark?: number[];
  hint?: string;
}) {
  return (
    <div className="dash-card flex min-w-0 flex-col justify-between p-4" title={hint}>
      <div className="truncate text-[13px] text-(--d-sub)">{label}</div>
      <div className="mt-2 text-[26px] leading-none font-semibold tracking-tight whitespace-nowrap text-(--d-ink)">{value}</div>
      <div className="mt-2.5 flex h-6 items-center justify-between gap-2">
        <div className="min-w-0">{now !== undefined && <Delta now={now} before={before} upIsGood={upIsGood} />}</div>
        {spark && <Sparkline values={spark} width={64} height={22} />}
      </div>
    </div>
  );
}

/** A card with a title, optional controls, and a "Table" switch that shows the same numbers as a table. */
export function Card({
  title,
  sub,
  actions,
  table,
  children,
  className = "",
  pad = true,
}: {
  title?: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
  table?: { head: string[]; rows: (string | number)[][] };
  children: ReactNode;
  className?: string;
  pad?: boolean;
}) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className={`dash-card min-w-0 ${className}`}>
      {(title || actions || table) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-4">
          <div className="min-w-0">
            {title && <h3 className="text-[15px] font-semibold text-(--d-ink)">{title}</h3>}
            {sub && <p className="mt-0.5 text-xs text-(--d-sub)">{sub}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {!asTable && actions}
            {table && (
              <button
                type="button"
                onClick={() => setAsTable((v) => !v)}
                aria-pressed={asTable}
                className="rounded-md px-2 py-1 text-xs font-medium text-(--d-sub) ring-1 ring-(--d-line) hover:bg-(--d-hover) hover:text-(--d-ink)"
              >
                {asTable ? "Chart" : "Table"}
              </button>
            )}
          </div>
        </header>
      )}
      <div className={pad ? "px-5 pt-3 pb-4" : ""}>
        {asTable && table ? (
          <div className="max-h-80 overflow-auto">
            <table className="dash-table w-full text-sm">
              <thead>
                <tr>
                  {table.head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`dash-skeleton ${className}`} />;
}

/** Sortable table header cell. */
export function SortTh<K extends string>({
  k,
  sort,
  setSort,
  children,
  title,
  className = "",
}: {
  k: K;
  sort: { key: K; dir: 1 | -1 };
  setSort: (s: { key: K; dir: 1 | -1 }) => void;
  children: ReactNode;
  title?: string;
  className?: string;
}) {
  const active = sort.key === k;
  return (
    <th title={title} className={className} aria-sort={active ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
      <button
        type="button"
        onClick={() => setSort({ key: k, dir: active ? (sort.dir === 1 ? -1 : 1) : -1 })}
        className={`inline-flex items-center gap-1 hover:text-(--d-ink) ${active ? "text-(--d-ink)" : ""}`}
      >
        {children}
        <span aria-hidden className="text-[10px]">
          {active ? (sort.dir === 1 ? "▲" : "▼") : ""}
        </span>
      </button>
    </th>
  );
}
