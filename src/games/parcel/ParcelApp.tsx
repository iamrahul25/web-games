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
import ParcelGame, { GRADIENT } from "./ParcelGame";

export const PROGRESS_KEY = "oolo.parcel.progress.v1";

export default function ParcelApp() {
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
    track("level_started", { game: "parcel", level: id });
  };

  return (
    <div className="relative min-h-dvh w-full">
      <AnimatePresence mode="wait">
        {level ? (
          <motion.div key={`play-${level.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <ParcelGame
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
                track("level_won", { game: "parcel", level: level.id, stars, seconds: Math.round(ms / 1000) });
                setProgress((p) => saveResult(PROGRESS_KEY, p, level.id, stars, ms));
              }}
            />
          </motion.div>
        ) : (
          <motion.div key="menu" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <GameMenu
              title="Parcel"
              tagline="Split the grid into rectangles. One clue in each, matching its shape and size."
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

/** The Parcel mark: a grid split into four coloured patches. */
export function Logo({ size = 72 }: { size?: number }) {
  const patches: [number, number, number, number, string][] = [
    [8, 8, 34, 22, "#ea580c"],
    [46, 8, 18, 40, "#0284c7"],
    [8, 34, 34, 30, "#16a34a"],
    [46, 52, 18, 12, "#9333ea"],
  ];
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden>
      <rect x="2" y="2" width="68" height="68" rx="16" fill="var(--t-surface)" stroke="var(--t-border)" strokeWidth="1.5" />
      {patches.map(([x, y, w, h, c]) => (
        <rect key={c} x={x} y={y} width={w} height={h} rx="5" fill={c} fillOpacity="0.28" stroke={c} strokeWidth="2.5" />
      ))}
      <rect x="18" y="12" width="14" height="14" rx="3.5" fill="#ea580c" />
      <rect x="50" y="20" width="10" height="16" rx="3" fill="#0284c7" />
      <rect x="16" y="43" width="18" height="12" rx="3" fill="#16a34a" />
    </svg>
  );
}
