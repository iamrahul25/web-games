"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { IconBack, IconLock, IconPlay, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { loadMuted, saveMuted } from "@/lib/sound-pref";
import { sfx } from "./audio";
import type { Difficulty } from "./engine";
import { LEVELS } from "./levels";
import { formatTime, loadProgress, type Progress, saveResult, unlockedUpTo } from "./progress";
import TrailGame from "./TrailGame";
import { DIFF_STYLE, HowToPlay, TStar } from "./ui";

const GROUPS: Difficulty[] = ["Easy", "Medium", "Hard", "Expert"];

export default function TrailApp() {
  const [progress, setProgress] = useState<Progress>({ stars: {}, best: {} });
  const [muted, setMuted] = useState(false);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [devUnlock, setDevUnlock] = useState(false);

  useEffect(() => {
    // Browser-only state: read after mount so the server render stays deterministic.
    const p = loadProgress();
    const m = loadMuted();
    sfx.muted = m;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setProgress(p);
    setMuted(m);
    setDevUnlock(loadUnlockAll());
    setReady(true);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      sfx.muted = next;
      saveMuted(next);
      if (!next) sfx.click();
      return next;
    });
  }, []);

  const unlocked = unlockedUpTo(progress, LEVELS.length);
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const solvedCount = Object.keys(progress.stars).length;
  const level = levelId ? LEVELS.find((l) => l.id === levelId) : null;

  const open = (id: number) => {
    sfx.unlock();
    sfx.click();
    setLevelId(id);
    window.scrollTo({ top: 0 });
    track("level_started", { game: "trail", level: id });
  };

  return (
    <div className="relative min-h-dvh w-full">
      <AnimatePresence mode="wait">
        {level ? (
          <motion.div
            key={`play-${level.id}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            <TrailGame
              level={level}
              total={LEVELS.length}
              bestMs={progress.best[level.id]}
              muted={muted}
              onToggleMute={toggleMute}
              onExit={() => {
                sfx.click();
                setLevelId(null);
              }}
              onNext={() => open(Math.min(LEVELS.length, level.id + 1))}
              onWin={(stars, ms) => {
                track("level_won", { game: "trail", level: level.id, stars, seconds: Math.round(ms / 1000) });
                setProgress((p) => saveResult(p, level.id, stars, ms));
              }}
            />
          </motion.div>
        ) : (
          <motion.div key="menu" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-3 pb-12">
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  className="flex h-11 items-center gap-1 rounded-xl bg-(--t-surface) pr-4 pl-2 text-sm font-semibold ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
                >
                  <IconBack /> All games
                </Link>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="grid h-11 w-11 place-items-center rounded-xl bg-(--t-surface) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
                >
                  <IconSound muted={muted} />
                </button>
              </div>

              <header className="mt-10 flex flex-col items-center text-center">
                <Logo />
                <div className="mt-4 text-5xl font-bold tracking-tight">Trail</div>
                <p className="mt-2 max-w-sm text-(--t-muted)">Draw one line through every square. Hit the numbers in order. Mind the walls.</p>
              </header>

              <div className="mt-7 grid grid-cols-2 gap-3">
                <Stat label="Stars" value={`${totalStars}`} of={LEVELS.length * 3} icon={<TStar filled size={18} />} />
                <Stat label="Levels solved" value={`${solvedCount}`} of={LEVELS.length} />
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                onClick={() => open(unlocked)}
                className="mt-4 flex h-14 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-teal-500 via-blue-500 to-violet-500 text-lg font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110"
              >
                <IconPlay width={20} height={20} />
                {ready && solvedCount > 0 ? `Continue · Level ${unlocked}` : "Play"}
              </motion.button>

              {GROUPS.map((g) => {
                const levels = LEVELS.filter((l) => l.difficulty === g);
                return (
                  <section key={g} className="mt-9">
                    <div className="mb-3 flex items-center gap-2">
                      <h2 className="text-sm font-semibold tracking-[0.14em] uppercase">{g}</h2>
                      <span className="text-xs text-(--t-muted)">
                        {levels[0].w}×{levels[0].h}
                        {levels[levels.length - 1].w !== levels[0].w ? ` – ${levels[levels.length - 1].w}×${levels[levels.length - 1].h}` : ""}
                      </span>
                      <div className="h-px flex-1 bg-(--t-border)" />
                    </div>
                    <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
                      {levels.map((l) => {
                        const locked = !devUnlock && l.id > unlocked;
                        const s = progress.stars[l.id] ?? 0;
                        const best = progress.best[l.id];
                        const current = l.id === unlocked && !locked;
                        return (
                          <motion.button
                            key={l.id}
                            type="button"
                            disabled={locked}
                            whileHover={locked ? undefined : { y: -2 }}
                            whileTap={locked ? undefined : { scale: 0.96 }}
                            onClick={() => open(l.id)}
                            aria-label={`Level ${l.id}, ${l.name}${locked ? ", locked" : `, ${s} stars`}`}
                            className={`relative flex flex-col items-center rounded-2xl px-1 pt-3 pb-2 sm:px-2 sm:pb-2.5 text-center ring-1 transition-colors ${
                              locked
                                ? "cursor-not-allowed bg-(--t-surface-2)/60 text-(--t-muted) ring-(--t-border)"
                                : current
                                  ? "bg-(--t-surface) ring-2 ring-blue-500 shadow-md shadow-blue-500/15"
                                  : "bg-(--t-surface) ring-(--t-border) hover:ring-blue-400/60"
                            }`}
                          >
                            {current && (
                              <span className="absolute -top-2 rounded-full bg-blue-500 px-2 py-px text-[10px] font-bold tracking-wide text-white uppercase">Next</span>
                            )}
                            <div className="flex h-8 items-center text-2xl leading-none font-bold tabular-nums">
                              {locked ? <IconLock width={20} height={20} /> : l.id}
                            </div>
                            <div className="mt-1 line-clamp-1 hidden text-[11px] font-medium text-(--t-muted) sm:block">{l.name}</div>
                            <div className="mt-1.5 flex gap-0.5">
                              {[0, 1, 2].map((k) => (
                                <TStar key={k} filled={k < s} size={12} />
                              ))}
                            </div>
                            <div className="mt-1 h-3.5 text-[10px] text-(--t-muted) tabular-nums">{best !== undefined ? formatTime(best) : ""}</div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}

              <HowToPlay className="mt-10" defaultOpen />

              <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs">
                {GROUPS.map((g) => (
                  <span key={g} className={`rounded-full px-2.5 py-0.5 font-semibold ring-1 ${DIFF_STYLE[g]}`}>
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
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

/** The Trail mark: a short winding line through a 3×3 grid. */
export function Logo({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <defs>
        <linearGradient id="trail-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="0.5" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="var(--t-surface)" stroke="var(--t-border)" strokeWidth="1.5" />
      <path d="M16 48 V16 H32 V48 H48 V16" fill="none" stroke="url(#trail-logo)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="48" r="5.5" fill="var(--t-num)" />
      <circle cx="48" cy="16" r="5.5" fill="var(--t-num)" />
    </svg>
  );
}
