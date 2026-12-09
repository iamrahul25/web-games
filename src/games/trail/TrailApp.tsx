"use client";

import { LevelSheet } from "@/components/game/GameShell";
import { useLevelGame } from "@/components/game/useLevelGame";
import { sfx } from "./audio";
import { LEVELS } from "./levels";
import { PROGRESS_KEY } from "./progress";
import TrailGame from "./TrailGame";

/** Opens straight into the next unsolved level. Levels are picked from a popup. */
export default function TrailApp() {
  const g = useLevelGame({ game: "trail", progressKey: PROGRESS_KEY, total: LEVELS.length, sfx });
  const level = g.levelId ? LEVELS.find((l) => l.id === g.levelId) : null;

  return (
    <>
      {level ? (
        <TrailGame
          key={`${level.id}-${g.attempt}`}
          level={level}
          total={LEVELS.length}
          bestMs={g.progress.best[level.id]}
          bestStars={g.progress.stars[level.id] ?? 0}
          muted={g.muted}
          onToggleMute={g.toggleMute}
          onLevels={g.openSheet}
          onReplay={() => g.open(level.id)}
          onNext={() => g.open(Math.min(LEVELS.length, level.id + 1))}
          onWin={(stars, ms) => g.win(level.id, stars, ms)}
        />
      ) : (
        <div className="gshell gshell-screen" />
      )}
      <LevelSheet
        open={g.sheet}
        onClose={g.closeSheet}
        levels={LEVELS}
        stars={g.progress.stars}
        unlocked={g.unlocked}
        current={level?.id ?? g.unlocked}
        devUnlock={g.devUnlock}
        onPick={g.open}
      />
    </>
  );
}

/** The Trail mark: a short winding line through a 3×3 grid. */
export function Logo({ size = 64 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="16" fill="var(--t-surface)" stroke="var(--t-border)" strokeWidth="1.5" />
      <path d="M16 48 V16 H32 V48 H48 V16" fill="none" stroke="#3b82f6" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="48" r="5.5" fill="var(--t-num)" />
      <circle cx="48" cy="16" r="5.5" fill="var(--t-num)" />
    </svg>
  );
}
