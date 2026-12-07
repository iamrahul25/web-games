"use client";

import { motion } from "motion/react";
import { useRef } from "react";
import type { Puzzle } from "./engine";

const U = 100;
const STOPS: [number, number, number][] = [
  [20, 184, 166], // teal
  [59, 130, 246], // blue
  [139, 92, 246], // violet
];

/** Colour along the trail, by how far into the board this segment is (0..1). */
export function trailColor(t: number): string {
  const x = Math.min(1, Math.max(0, t)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(x));
  const f = x - i;
  const [a, b] = [STOPS[i], STOPS[i + 1]];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(",")})`;
}

interface Props {
  puzzle: Puzzle;
  path: number[];
  solved: boolean;
  /** Checkpoint index to shake, with a counter so repeats retrigger. */
  flash: { idx: number; n: number } | null;
  hintFrom: number | null;
  onPointer: (cell: number, phase: "down" | "move" | "up") => void;
}

export default function Board({ puzzle, path, solved, flash, hintFrom, onPointer }: Props) {
  const { w, h, nums, walls } = puzzle;
  const N = w * h;
  const svg = useRef<SVGSVGElement>(null);
  const active = useRef(false);

  const cellAt = (e: React.PointerEvent): number | null => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return null;
    const c = Math.floor(((e.clientX - r.left) / r.width) * w);
    const rr = Math.floor(((e.clientY - r.top) / r.height) * h);
    if (c < 0 || c >= w || rr < 0 || rr >= h) return null;
    return rr * w + c;
  };
  const cx = (i: number) => (i % w) * U + U / 2;
  const cy = (i: number) => Math.floor(i / w) * U + U / 2;

  const reached = new Set(path);
  const head = path[path.length - 1];

  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${w * U} ${h * U}`}
      className="block h-full w-full touch-none select-none"
      style={{ overflow: "visible" }}
      role="img"
      aria-label={`Trail board, ${w} by ${h}, ${path.length} of ${N} squares filled`}
      onPointerDown={(e) => {
        const c = cellAt(e);
        if (c === null) return;
        active.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        onPointer(c, "down");
      }}
      onPointerMove={(e) => {
        if (!active.current) return;
        const c = cellAt(e);
        if (c !== null) onPointer(c, "move");
      }}
      onPointerUp={(e) => {
        if (!active.current) return;
        active.current = false;
        const c = cellAt(e);
        onPointer(c ?? -1, "up");
      }}
      onPointerCancel={() => {
        active.current = false;
        onPointer(-1, "up");
      }}
    >
      <defs>
        <clipPath id="trail-board-clip">
          <rect width={w * U} height={h * U} rx={28} />
        </clipPath>
      </defs>

      <rect width={w * U} height={h * U} rx={28} fill="var(--t-surface)" />
      <g clipPath="url(#trail-board-clip)">
        {Array.from({ length: N }, (_, i) =>
          reached.has(i) ? (
            <rect key={i} x={(i % w) * U} y={Math.floor(i / w) * U} width={U} height={U} fill={trailColor(path.indexOf(i) / (N - 1))} opacity={0.1} />
          ) : null,
        )}
        {Array.from({ length: w - 1 }, (_, i) => (
          <line key={`v${i}`} x1={(i + 1) * U} y1={0} x2={(i + 1) * U} y2={h * U} stroke="var(--t-line)" strokeWidth={2.5} />
        ))}
        {Array.from({ length: h - 1 }, (_, i) => (
          <line key={`h${i}`} x1={0} y1={(i + 1) * U} x2={w * U} y2={(i + 1) * U} stroke="var(--t-line)" strokeWidth={2.5} />
        ))}
      </g>
      <rect width={w * U} height={h * U} rx={28} fill="none" stroke="var(--t-border)" strokeWidth={4} />

      {/* the trail */}
      <g style={{ filter: solved ? "drop-shadow(0 0 14px rgba(99,102,241,0.55))" : undefined, transition: "filter .4s" }}>
        {path.length === 1 && <circle cx={cx(path[0])} cy={cy(path[0])} r={32} fill={trailColor(0)} />}
        {path.slice(1).map((c, i) => {
          const a = path[i];
          const fromHint = hintFrom !== null && i + 1 >= hintFrom;
          return (
            <line
              key={`${a}-${c}`}
              x1={cx(a)}
              y1={cy(a)}
              x2={cx(c)}
              y2={cy(c)}
              stroke={trailColor((i + 0.5) / (N - 1))}
              strokeWidth={64}
              strokeLinecap="round"
              className={fromHint ? "trail-hint-seg" : undefined}
            />
          );
        })}
      </g>

      {/* walls */}
      {walls.map(([a, b]) => {
        const lo = Math.min(a, b);
        const r = Math.floor(lo / w);
        const c = lo % w;
        const vertical = Math.abs(b - a) === 1;
        return vertical ? (
          <line key={`${a}-${b}`} x1={(c + 1) * U} y1={Math.max(6, r * U - 4)} x2={(c + 1) * U} y2={Math.min(h * U - 6, (r + 1) * U + 4)} stroke="var(--t-wall)" strokeWidth={11} strokeLinecap="round" />
        ) : (
          <line key={`${a}-${b}`} x1={Math.max(6, c * U - 4)} y1={(r + 1) * U} x2={Math.min(w * U - 6, (c + 1) * U + 4)} y2={(r + 1) * U} stroke="var(--t-wall)" strokeWidth={11} strokeLinecap="round" />
        );
      })}

      {/* head marker */}
      {head !== undefined && !solved && nums.indexOf(head) < 0 && (
        <circle cx={cx(head)} cy={cy(head)} r={17} fill="none" stroke="white" strokeWidth={6} opacity={0.95} />
      )}

      {/* checkpoints */}
      {nums.map((c, i) => {
        const isReached = reached.has(c);
        const shaking = flash?.idx === i;
        return (
          <motion.g
            key={`${c}-${shaking ? flash?.n : 0}`}
            initial={false}
            animate={shaking ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
          >
            {i === 0 && path.length === 0 && (
              <circle cx={cx(c)} cy={cy(c)} r={34} fill="none" stroke={trailColor(0)} strokeWidth={6} className="trail-pulse" />
            )}
            {head === c && !solved && <circle cx={cx(c)} cy={cy(c)} r={40} fill="none" stroke="white" strokeWidth={5} opacity={0.9} />}
            <circle
              cx={cx(c)}
              cy={cy(c)}
              r={31}
              fill={shaking ? "#ef4444" : "var(--t-num)"}
              stroke={isReached ? "rgba(255,255,255,0.9)" : "none"}
              strokeWidth={isReached ? 4 : 0}
              style={{ transition: "fill .2s" }}
            />
            <text
              x={cx(c)}
              y={cy(c) + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={i + 1 >= 10 ? 30 : 34}
              fontWeight={700}
              fill={shaking ? "#fff" : "var(--t-num-fg)"}
              style={{ fontFamily: "var(--font-geist-sans), system-ui, sans-serif", fontVariantNumeric: "tabular-nums" }}
            >
              {i + 1}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
