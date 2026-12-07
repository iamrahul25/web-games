"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import GameMenu from "@/components/game/GameMenu";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { EMPTY_PROGRESS, loadProgress, type Progress, saveResult, unlockedUpTo } from "@/lib/level-progress";
import { loadMuted, saveMuted } from "@/lib/sound-pref";
import { sfx } from "./audio";
import { TILE } from "./Board";
import { HowToPlay } from "./HowToPlay";
import { LEVELS } from "./levels";
import TwofoldGame, { GRADIENT } from "./TwofoldGame";

export const PROGRESS_KEY = "oolo.twofold.progress.v1";

export default function TwofoldApp() {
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
    track("level_started", { game: "twofold", level: id });
  };

  return (
    <div className="relative min-h-dvh w-full">
      <AnimatePresence mode="wait">
        {level ? (
          <motion.div key={`play-${level.id}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>
            <TwofoldGame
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
                track("level_won", { game: "twofold", level: level.id, stars, seconds: Math.round(ms / 1000) });
                setProgress((p) => saveResult(PROGRESS_KEY, p, level.id, stars, ms));
              }}
            />
          </motion.div>
        ) : (
          <motion.div key="menu" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <GameMenu
              title="Twofold"
              tagline="Merge matching neighbours. Every merge doubles. Fold the whole board into one tile."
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

/** The Twofold mark: two stacked tiles folding into one. */
export function Logo({ size = 72 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden>
      <rect x="4" y="10" width="34" height="34" rx="9" fill={TILE[1][1]} transform="rotate(-10 21 27)" />
      <rect x="20" y="24" width="44" height="44" rx="11" fill={TILE[6][1]} opacity="0.55" transform="translate(0 4)" />
      <rect x="20" y="24" width="44" height="44" rx="11" fill={TILE[6][1]} />
      <rect x="26" y="29" width="32" height="12" rx="6" fill="#fff" opacity="0.28" />
      <text x="42" y="48" textAnchor="middle" dominantBaseline="central" fontSize="22" fontWeight="700" fill="#fff" style={{ fontFamily: "var(--font-display)" }}>
        2×
      </text>
    </svg>
  );
}
