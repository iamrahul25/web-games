"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import type { Level } from "./engine";

export const U = 100;

/** [path colour, tint] per region. */
export const REGION_COLORS: [string, string][] = [
  ["#0d9488", "#ccfbf1"],
  ["#7c3aed", "#ede9fe"],
  ["#ea580c", "#ffedd5"],
  ["#db2777", "#fce7f3"],
  ["#0284c7", "#e0f2fe"],
  ["#65a30d", "#ecfccb"],
  ["#d97706", "#fef3c7"],
  ["#c026d3", "#fae8ff"],
];
export const regionColor = (k: number) => REGION_COLORS[k % REGION_COLORS.length];

interface Props {
  level: Level;
  region: Int16Array;
  solved: Set<number>;
  active: { k: number; path: number[] } | null;
  wrong: { k: number; n: number } | null;
  flashStart: { k: number; n: number } | null;
  hinted: Set<number>;
  done: boolean;
  onPointer: (cell: number, phase: "down" | "move" | "up") => void;
}

export default function Board({ level, region, solved, active, wrong, flashStart, hinted, done, onPointer }: Props) {
  const { w, h, grid, words } = level;
  const svg = useRef<SVGSVGElement>(null);
  const down = useRef(false);
  const cx = (i: number) => (i % w) * U + U / 2;
  const cy = (i: number) => Math.floor(i / w) * U + U / 2;

  const cellAt = (e: React.PointerEvent, strict: boolean): number | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const fx = ((e.clientX - r.left) / r.width) * w;
    const fy = ((e.clientY - r.top) / r.height) * h;
    const c = Math.floor(fx);
    const rr = Math.floor(fy);
    if (c < 0 || c >= w || rr < 0 || rr >= h) return null;
    // While dragging, ignore the outer corners of squares so diagonal slips do not register.
    if (strict) {
      const dx = fx - c - 0.5;
      const dy = fy - rr - 0.5;
      if (Math.abs(dx) > 0.38 && Math.abs(dy) > 0.38) return null;
    }
    return rr * w + c;
  };

  // Region borders: a segment wherever neighbours belong to different regions.
  const borders: string[] = [];
  for (let i = 0; i < w * h; i++) {
    const x = (i % w) * U;
    const y = Math.floor(i / w) * U;
    const r = region[i];
    const right = (i % w) + 1 < w ? region[i + 1] : -2;
    const below = Math.floor(i / w) + 1 < h ? region[i + w] : -2;
    if (r !== right && !(r === -1 && right === -2)) borders.push(`M${x + U} ${y}V${y + U}`);
    if (r !== below && !(r === -1 && below === -2)) borders.push(`M${x} ${y + U}H${x + U}`);
    if (i % w === 0 && r !== -1) borders.push(`M${x} ${y}V${y + U}`);
    if (i < w && r !== -1) borders.push(`M${x} ${y}H${x + U}`);
  }

  const line = (path: number[]) => path.map((c, i) => `${i ? "L" : "M"}${cx(c)} ${cy(c)}`).join("");
  const onActive = new Set(active?.path ?? []);

  return (
    <svg
      ref={svg}
      viewBox={`-6 -6 ${w * U + 12} ${h * U + 12}`}
      className="block h-full w-full touch-none select-none"
      role="img"
      aria-label={`Wordwind board, ${w} by ${h}, ${solved.size} of ${words.length} words found`}
      onPointerDown={(e) => {
        const c = cellAt(e, false);
        if (c === null) return;
        down.current = true;
        svg.current?.setPointerCapture(e.pointerId);
        onPointer(c, "down");
      }}
      onPointerMove={(e) => {
        if (!down.current) return;
        const c = cellAt(e, true);
        if (c !== null) onPointer(c, "move");
      }}
      onPointerUp={(e) => {
        if (!down.current) return;
        down.current = false;
        onPointer(cellAt(e, false) ?? -1, "up");
      }}
      onPointerCancel={() => {
        down.current = false;
        onPointer(-1, "up");
      }}
    >
      <defs>
        <pattern id="ww-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="14" height="14" fill="var(--t-surface-2)" />
          <line x1="0" y1="0" x2="0" y2="14" stroke="var(--t-border)" strokeWidth="5" />
        </pattern>
      </defs>

      <rect x={0} y={0} width={w * U} height={h * U} fill="var(--t-surface)" />

      {/* cells: blocked hatch, solved tint, faint grid */}
      {Array.from({ length: w * h }, (_, i) => {
        const k = region[i];
        const x = (i % w) * U;
        const y = Math.floor(i / w) * U;
        if (k < 0) return <rect key={i} x={x} y={y} width={U} height={U} fill="url(#ww-hatch)" />;
        return (
          <g key={i}>
            <rect x={x} y={y} width={U} height={U} fill="var(--t-surface)" stroke="var(--t-line)" strokeWidth={1.5} />
            {solved.has(k) && (
              <motion.rect
                x={x}
                y={y}
                width={U}
                height={U}
                fill={regionColor(k)[0]}
                fillOpacity={0.16}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05 * words[k].path.indexOf(i) }}
              />
            )}
          </g>
        );
      })}

      {/* found words */}
      {words.map((wd, k) =>
        solved.has(k) ? (
          <motion.path
            key={`found${k}`}
            d={line(wd.path)}
            fill="none"
            stroke={regionColor(k)[0]}
            strokeWidth={58}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: hinted.has(k) ? 1 : 0.2, opacity: 0.6 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
          />
        ) : null,
      )}

      {/* the word being traced */}
      {active && active.path.length > 0 && (
        <g key={wrong && wrong.k === active.k ? `w${wrong.n}` : "a"} className={wrong && wrong.k === active.k ? "puzzle-shake" : undefined}>
          <path
            d={active.path.length === 1 ? `M${cx(active.path[0])} ${cy(active.path[0])}h0.01` : line(active.path)}
            fill="none"
            stroke="var(--t-accent)"
            strokeOpacity={0.9}
            strokeWidth={58}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx={cx(active.path[active.path.length - 1])} cy={cy(active.path[active.path.length - 1])} r={33} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={4} />
        </g>
      )}

      {/* direction chevrons on found words */}
      {words.map((wd, k) =>
        solved.has(k)
          ? wd.path.slice(1).map((c, i) => {
              const a = wd.path[i];
              const mx = (cx(a) + cx(c)) / 2;
              const my = (cy(a) + cy(c)) / 2;
              const ang = (Math.atan2(cy(c) - cy(a), cx(c) - cx(a)) * 180) / Math.PI;
              return (
                <path
                  key={`ch${k}-${i}`}
                  d="M-5 -7 L4 0 L-5 7"
                  transform={`translate(${mx} ${my}) rotate(${ang})`}
                  fill="none"
                  stroke="#fff"
                  strokeOpacity={0.75}
                  strokeWidth={3.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              );
            })
          : null,
      )}

      {/* start markers */}
      {!level.hiddenStart &&
        words.map((wd, k) => {
          if (solved.has(k)) return null;
          const s = wd.path[0];
          const flashing = flashStart?.k === k;
          return (
            <g key={`st${k}${flashing ? flashStart!.n : ""}`}>
              <circle cx={cx(s)} cy={cy(s)} r={36} fill="none" stroke="var(--t-accent)" strokeWidth={4} strokeDasharray="7 7" opacity={onActive.has(s) ? 0 : 0.85} />
              {flashing && (
                <motion.circle
                  cx={cx(s)}
                  cy={cy(s)}
                  r={36}
                  fill="none"
                  stroke="var(--t-accent)"
                  strokeWidth={6}
                  initial={{ scale: 1, opacity: 1 }}
                  animate={{ scale: 1.35, opacity: 0 }}
                  transition={{ duration: 0.6, repeat: 2 }}
                  style={{ transformBox: "fill-box", transformOrigin: "center" }}
                />
              )}
            </g>
          );
        })}

      {/* letters */}
      {Array.from({ length: w * h }, (_, i) => {
        const k = region[i];
        if (k < 0) return null;
        const lit = solved.has(k) || onActive.has(i);
        return (
          <text
            key={`l${i}`}
            x={cx(i)}
            y={cy(i) + 2}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={44}
            fontWeight={lit ? 700 : 600}
            fill={lit ? "#fff" : "var(--t-text)"}
            style={{ fontFamily: "var(--font-display)", transition: "fill .15s" }}
            pointerEvents="none"
          >
            {grid[i]}
          </text>
        );
      })}

      {/* region outlines on top */}
      <path d={borders.join("")} stroke="var(--t-region)" strokeWidth={7} strokeLinecap="round" fill="none" pointerEvents="none" />

      {done && (
        <motion.rect
          x={-3}
          y={-3}
          width={w * U + 6}
          height={h * U + 6}
          rx={10}
          fill="none"
          stroke="var(--t-accent)"
          strokeWidth={6}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0.4] }}
          transition={{ duration: 0.8 }}
        />
      )}
    </svg>
  );
}
