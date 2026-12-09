"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { IconBack, IconLock, IconPlay, IconSound } from "@/components/icons";
import { formatTime, type Progress } from "@/lib/level-progress";
import ThemeToggle from "@/components/ThemeToggle";
import { type Difficulty, DIFF_STYLE, GStar } from "./kit";

const GROUPS: Difficulty[] = ["Easy", "Medium", "Hard", "Expert"];

export interface MenuLevel {
  id: number;
  name: string;
  difficulty: Difficulty;
  w: number;
  h: number;
}

interface Props {
  title: string;
  tagline: string;
  logo: React.ReactNode;
  levels: MenuLevel[];
  progress: Progress;
  unlocked: number;
  devUnlock: boolean;
  ready: boolean;
  muted: boolean;
  /** Tailwind gradient classes for the Play button. */
  gradient: string;
  howTo: React.ReactNode;
  /** Shown under the Play button (e.g. an extra mode). */
  extra?: React.ReactNode;
  /** How to show a level's saved best (defaults to a time). */
  formatBest?: (best: number) => string;
  /** Hide the grid-size note next to each difficulty heading. */
  hideSizes?: boolean;
  /** Show the light/dark switch (off for games with a fixed look). Defaults to true. */
  themeToggle?: boolean;
  onToggleMute: () => void;
  onOpen: (id: number) => void;
}

/** Title screen + level grid shared by the grid puzzle games. */
export default function GameMenu(p: Props) {
  const totalStars = Object.values(p.progress.stars).reduce((a, b) => a + b, 0);
  const solvedCount = Object.keys(p.progress.stars).length;
  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-3 pb-12">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="flex h-11 items-center gap-1 rounded-xl bg-(--t-surface) pr-4 pl-2 text-sm font-semibold ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
        >
          <IconBack /> All games
        </Link>
        <div className="flex items-center gap-2">
          {p.themeToggle !== false && <ThemeToggle className="h-11 w-11 rounded-xl bg-(--t-surface) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)" />}
          <button
            type="button"
            onClick={p.onToggleMute}
            aria-label={p.muted ? "Unmute" : "Mute"}
            className="grid h-11 w-11 place-items-center rounded-xl bg-(--t-surface) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
          >
            <IconSound muted={p.muted} />
          </button>
        </div>
      </div>

      <header className="mt-10 flex flex-col items-center text-center">
        <motion.div initial={{ scale: 0.8, rotate: -6 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
          {p.logo}
        </motion.div>
        <div className="font-display mt-4 text-5xl font-bold tracking-tight">{p.title}</div>
        <p className="mt-2 max-w-sm text-(--t-muted)">{p.tagline}</p>
      </header>

      <div className="mt-7 grid grid-cols-2 gap-3">
        <Stat label="Stars" value={`${totalStars}`} of={p.levels.length * 3} icon={<GStar filled size={18} />} />
        <Stat label="Levels solved" value={`${solvedCount}`} of={p.levels.length} />
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.98 }}
        onClick={() => p.onOpen(p.unlocked)}
        className={`mt-4 flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r text-lg font-semibold text-white shadow-lg transition hover:brightness-110 ${p.gradient}`}
      >
        <IconPlay width={20} height={20} />
        {p.ready && solvedCount > 0 ? `Continue · Level ${p.unlocked}` : "Play"}
      </motion.button>
      {p.extra}

      {GROUPS.map((g) => {
        const levels = p.levels.filter((l) => l.difficulty === g);
        if (!levels.length) return null;
        const sizes = [...new Set(levels.map((l) => `${l.w}×${l.h}`))];
        return (
          <section key={g} className="mt-9">
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">{g}</h2>
              <span className={`text-xs text-(--t-muted) ${p.hideSizes ? "hidden" : ""}`}>{sizes.length > 1 ? `${sizes[0]} – ${sizes[sizes.length - 1]}` : sizes[0]}</span>
              <div className="h-px flex-1 bg-(--t-border)" />
            </div>
            <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
              {levels.map((l) => {
                const locked = !p.devUnlock && l.id > p.unlocked;
                const s = p.progress.stars[l.id] ?? 0;
                const best = p.progress.best[l.id];
                const current = l.id === p.unlocked && !locked;
                return (
                  <motion.button
                    key={l.id}
                    type="button"
                    disabled={locked}
                    whileHover={locked ? undefined : { y: -2 }}
                    whileTap={locked ? undefined : { scale: 0.96 }}
                    onClick={() => p.onOpen(l.id)}
                    aria-label={`Level ${l.id}, ${l.name}${locked ? ", locked" : `, ${s} stars`}`}
                    className={`relative flex flex-col items-center rounded-2xl px-1 pt-3 pb-2 text-center ring-1 transition-colors sm:px-2 sm:pb-2.5 ${
                      locked
                        ? "cursor-not-allowed bg-(--t-surface-2)/60 text-(--t-muted) ring-(--t-border)"
                        : current
                          ? "bg-(--t-surface) shadow-md ring-2 ring-(--t-accent)"
                          : "bg-(--t-surface) ring-(--t-border) hover:ring-(--t-accent)/60"
                    }`}
                  >
                    {current && (
                      <span className="absolute -top-2 rounded-full bg-(--t-accent) px-2 py-px text-[10px] font-bold tracking-wide text-(--t-accent-fg) uppercase">
                        Next
                      </span>
                    )}
                    <div className="flex h-8 items-center text-2xl leading-none font-bold tabular-nums">
                      {locked ? <IconLock width={20} height={20} /> : l.id}
                    </div>
                    <div className="mt-1 line-clamp-1 hidden text-[11px] font-medium text-(--t-muted) sm:block">{l.name}</div>
                    <div className="mt-1.5 flex gap-0.5">
                      {[0, 1, 2].map((k) => (
                        <GStar key={k} filled={k < s} size={12} />
                      ))}
                    </div>
                    <div className="mt-1 h-3.5 text-[10px] text-(--t-muted) tabular-nums">{best !== undefined ? (p.formatBest ?? formatTime)(best) : ""}</div>
                  </motion.button>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="mt-10">{p.howTo}</div>

      <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs">
        {GROUPS.map((g) => (
          <span key={g} className={`rounded-full px-2.5 py-0.5 font-semibold ring-1 ${DIFF_STYLE[g]}`}>
            {g}
          </span>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, of, icon }: { label: string; value: string; of: number; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-(--t-surface) px-4 py-3 ring-1 ring-(--t-border)">
      <div className="text-xs text-(--t-muted)">{label}</div>
      <div className="mt-0.5 flex items-center gap-1.5 text-2xl font-semibold tabular-nums">
        {icon}
        {value}
        <span className="text-base font-medium text-(--t-muted)">/ {of}</span>
      </div>
    </div>
  );
}
