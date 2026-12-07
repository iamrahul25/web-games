"use client";

import { useState } from "react";
import { trailColor } from "./Board";
import type { Difficulty } from "./engine";

export const DIFF_STYLE: Record<Difficulty, string> = {
  Easy: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/30 dark:text-emerald-300",
  Medium: "bg-sky-500/10 text-sky-600 ring-sky-500/30 dark:text-sky-300",
  Hard: "bg-violet-500/10 text-violet-600 ring-violet-500/30 dark:text-violet-300",
  Expert: "bg-rose-500/10 text-rose-600 ring-rose-500/30 dark:text-rose-300",
};

export function TStar({ filled, size = 20 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"
        fill={filled ? "#f59e0b" : "var(--t-surface-2)"}
        stroke={filled ? "#d97706" : "var(--t-border)"}
        strokeWidth={1.3}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Collapsible rules card with two small diagrams. */
export function HowToPlay({ className = "", defaultOpen = false }: { className?: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`rounded-2xl bg-(--t-surface) ring-1 ring-(--t-border) ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold"
      >
        How to play
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={`transition ${open ? "rotate-180" : ""}`}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div className="grid grid-cols-3 gap-3 px-4 pb-5 text-center text-xs leading-snug text-(--t-muted) sm:text-sm">
          <Rule caption="Hit the numbers in order">
            <MiniBoard w={3} h={1} path={[0, 1, 2]} nums={[0, 1, 2]} />
          </Rule>
          <Rule caption="Fill every square">
            <MiniBoard w={3} h={3} path={[0, 3, 6, 7, 4, 1, 2, 5, 8]} nums={[0, 8]} />
          </Rule>
          <Rule caption="Walls block the way">
            <MiniBoard w={3} h={3} path={[0, 3, 4, 1, 2, 5, 8, 7, 6]} nums={[0, 6]} walls={[[3, 6, "h"], [4, 7, "h"]]} />
          </Rule>
        </div>
      )}
    </section>
  );
}

function Rule({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-16 w-full items-center justify-center">{children}</div>
      <div className="font-medium text-(--t-text)">{caption}</div>
    </div>
  );
}

function MiniBoard({ w, h, path, nums, walls = [] }: { w: number; h: number; path: number[]; nums: number[]; walls?: [number, number, "h" | "v"][] }) {
  const U = 20;
  const cx = (i: number) => (i % w) * U + U / 2;
  const cy = (i: number) => Math.floor(i / w) * U + U / 2;
  return (
    <svg viewBox={`-2 -2 ${w * U + 4} ${h * U + 4}`} className="h-full max-w-full" aria-hidden>
      <rect width={w * U} height={h * U} rx={5} fill="var(--t-surface-2)" stroke="var(--t-border)" />
      {path.slice(1).map((c, i) => (
        <line key={i} x1={cx(path[i])} y1={cy(path[i])} x2={cx(c)} y2={cy(c)} stroke={trailColor((i + 0.5) / (path.length - 1))} strokeWidth={12} strokeLinecap="round" />
      ))}
      {walls.map(([a]) => (
        <line key={a} x1={(a % w) * U - 1} y1={(Math.floor(a / w) + 1) * U} x2={(a % w) * U + U + 1} y2={(Math.floor(a / w) + 1) * U} stroke="var(--t-wall)" strokeWidth={2.6} strokeLinecap="round" />
      ))}
      {nums.map((c, i) => (
        <g key={c}>
          <circle cx={cx(c)} cy={cy(c)} r={6.5} fill="var(--t-num)" />
          <text x={cx(c)} y={cy(c) + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={8} fontWeight={700} fill="var(--t-num-fg)">
            {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
