"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import GameMenu from "@/components/game/GameMenu";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { EMPTY_PROGRESS, loadProgress, type Progress, saveResult, unlockedUpTo } from "@/lib/level-progress";
import { loadMuted, saveMuted } from "@/lib/sound-pref";
import { sfx } from "./audio";
import { HowToPlay } from "./HowToPlay";
import { LEVELS } from "./levels";
import WordwindGame, { GRADIENT } from "./WordwindGame";

export const PROGRESS_KEY = "oolo.wordwind.progress.v1";

export default function WordwindApp() {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [muted, setMuted] = useState(false);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [devUnlock, setDevUnlock] = useState(false);

  useEffect(() => {
    const m = loadMuted();
    sfx.muted = m;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setProgress(loadProgress(PROGRESS_KEY));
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
  const level = levelId ? LEVELS.find((l) => l.id === levelId) : null;

  const open = (id: number) => {
    sfx.unlock();
    sfx.click();
    setLevelId(id);
    window.scrollTo({ top: 0 });
    track("level_started", { game: "wordwind", level: id });
  };

  return (
    <div className="relative min-h-dvh w-full">
      <AnimatePresence mode="wait">
        {level ? (
          <motion.div key={`play-${level.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <WordwindGame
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
                track("level_won", { game: "wordwind", level: level.id, stars, seconds: Math.round(ms / 1000) });
                setProgress((p) => saveResult(PROGRESS_KEY, p, level.id, stars, ms));
              }}
            />
          </motion.div>
        ) : (
          <motion.div key="menu" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <GameMenu
              title="Wordwind"
              tagline="Every outlined region hides one themed word. Trace it through every square."
              logo={<Logo />}
              levels={LEVELS}
              progress={progress}
              unlocked={unlocked}
              devUnlock={devUnlock}
              ready={ready}
              muted={muted}
              gradient={GRADIENT}
              howTo={<HowToPlay defaultOpen />}
              onToggleMute={toggleMute}
              onOpen={open}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** The Wordwind mark: a word winding through a 3×3 grid. */
export function Logo({ size = 72 }: { size?: number }) {
  const pts = [
    [14, 14],
    [36, 14],
    [58, 14],
    [58, 36],
    [36, 36],
    [14, 36],
    [14, 58],
    [36, 58],
    [58, 58],
  ];
  const letters = "WORDWINDS";
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden>
      <defs>
        <linearGradient id="ww-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14b8a6" />
          <stop offset="0.5" stopColor="#10b981" />
          <stop offset="1" stopColor="#84cc16" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="68" height="68" rx="16" fill="var(--t-surface)" stroke="var(--t-border)" strokeWidth="1.5" />
      <path d={pts.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("")} fill="none" stroke="url(#ww-logo)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map(([x, y], i) => (
        <text key={i} x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize="11" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-display)" }}>
          {letters[i]}
        </text>
      ))}
    </svg>
  );
}
