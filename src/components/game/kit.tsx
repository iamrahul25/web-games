"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { formatTime } from "@/lib/level-progress";

/** Shared look for the grid puzzle games. Colours come from the `.puzzle` theme in globals.css. */
export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";

export const DIFF_STYLE: Record<Difficulty, string> = {
  Easy: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/30 dark:text-emerald-300",
  Medium: "bg-sky-500/10 text-sky-600 ring-sky-500/30 dark:text-sky-300",
  Hard: "bg-violet-500/10 text-violet-600 ring-violet-500/30 dark:text-violet-300",
  Expert: "bg-rose-500/10 text-rose-600 ring-rose-500/30 dark:text-rose-300",
};

export function GStar({ filled, size = 20 }: { filled: boolean; size?: number }) {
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

export function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-(--t-surface) text-(--t-text) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2) active:scale-95"
    >
      {children}
    </button>
  );
}

export function ControlButton({
  label,
  onClick,
  disabled,
  glow,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** Draw attention, e.g. to Undo when the board is stuck. */
  glow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex h-12 items-center justify-center gap-2 rounded-xl bg-(--t-surface) text-sm font-semibold text-(--t-text) ring-1 transition hover:bg-(--t-surface-2) active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 ${
        glow ? "animate-pulse ring-2 ring-(--t-accent)" : "ring-(--t-border)"
      }`}
    >
      {children}
      {label}
    </button>
  );
}

export function UndoIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 14L4 9l5-5" />
      <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
    </svg>
  );
}

export function ClockIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="text-(--t-muted)">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

/** Collapsible "How to play" card. */
export function HowToCard({ className = "", defaultOpen = false, children }: { className?: string; defaultOpen?: boolean; children: React.ReactNode }) {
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
      {open && <div className="grid grid-cols-3 gap-3 px-4 pb-5 text-center text-xs leading-snug text-(--t-muted) sm:text-sm">{children}</div>}
    </section>
  );
}

export function Rule({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex h-16 w-full items-center justify-center">{children}</div>
      <div className="font-medium text-(--t-text)">{caption}</div>
    </div>
  );
}

export function WinCard({
  result,
  bestMs,
  isLast,
  gradient,
  finalTitle,
  extra,
  onNext,
  onLevels,
}: {
  result: { stars: number; ms: number; newBest: boolean };
  bestMs?: number;
  isLast: boolean;
  /** Tailwind gradient classes for the primary button. */
  gradient: string;
  finalTitle: string;
  extra?: React.ReactNode;
  onNext: () => void;
  onLevels: () => void;
}) {
  const best = bestMs === undefined ? result.ms : Math.min(bestMs, result.ms);
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-end bg-black/40 p-4 backdrop-blur-[2px] sm:place-items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: 0.55 }}
    >
      <motion.div
        role="dialog"
        aria-label="Level solved"
        className="w-full max-w-sm rounded-3xl bg-(--t-surface) p-6 text-center shadow-2xl ring-1 ring-(--t-border)"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ delay: 0.6, type: "spring", stiffness: 260, damping: 22 }}
      >
        <div className="text-xs font-semibold tracking-[0.2em] text-(--t-muted) uppercase">{isLast ? "Final level" : "Level complete"}</div>
        <div className="font-display mt-1 text-3xl font-bold tracking-tight">{isLast ? finalTitle : "Solved!"}</div>
        {extra}
        <div className="mt-4 flex justify-center gap-2">
          {[0, 1, 2].map((k) => (
            <motion.div
              key={k}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.85 + k * 0.15, type: "spring", stiffness: 320, damping: 14 }}
            >
              <GStar filled={k < result.stars} size={44} />
            </motion.div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-2xl bg-(--t-surface-2) px-3 py-2.5">
            <div className="text-xs text-(--t-muted)">Time</div>
            <div className="text-xl font-semibold tabular-nums">{formatTime(result.ms)}</div>
          </div>
          <div className="rounded-2xl bg-(--t-surface-2) px-3 py-2.5">
            <div className="text-xs text-(--t-muted)">{result.newBest ? "New best!" : "Best"}</div>
            <div className="text-xl font-semibold tabular-nums">{formatTime(best)}</div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          {!isLast && (
            <button
              type="button"
              onClick={onNext}
              autoFocus
              className={`h-12 rounded-xl bg-gradient-to-r font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] ${gradient}`}
            >
              Next level
            </button>
          )}
          <button
            type="button"
            onClick={onLevels}
            className="h-12 rounded-xl font-semibold text-(--t-text) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
          >
            All levels
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Running clock for a level: starts on first move, freezes when solved. */
export function useClock(running: boolean, startedAt: number | null, frozenMs: number | null): number {
  const [now, setNow] = useState(0);
  useIntervalTick(running && startedAt !== null && frozenMs === null, () => setNow(performance.now()));
  if (frozenMs !== null) return frozenMs;
  return startedAt ? Math.max(0, now - startedAt) : 0;
}

function useIntervalTick(on: boolean, fn: () => void) {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    if (!on) return;
    ref.current();
    const id = setInterval(() => ref.current(), 250);
    return () => clearInterval(id);
  }, [on]);
}
