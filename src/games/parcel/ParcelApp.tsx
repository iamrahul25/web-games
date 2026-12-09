"use client";

import { LevelSheet } from "@/components/game/GameShell";
import { useLevelGame } from "@/components/game/useLevelGame";
import { sfx } from "./audio";
import { LEVELS } from "./levels";
import ParcelGame from "./ParcelGame";

export const PROGRESS_KEY = "oolo.parcel.progress.v1";

/** Opens straight into the next unsolved level. Levels are picked from a popup. */
export default function ParcelApp() {
  const g = useLevelGame({ game: "parcel", progressKey: PROGRESS_KEY, total: LEVELS.length, sfx });
  const level = g.levelId ? LEVELS.find((l) => l.id === g.levelId) : null;

  return (
    <>
      {level ? (
        <ParcelGame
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
