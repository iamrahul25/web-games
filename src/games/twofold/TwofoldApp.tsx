"use client";

import { LevelSheet } from "@/components/game/GameShell";
import { useLevelGame } from "@/components/game/useLevelGame";
import { sfx } from "./audio";
import { TILE } from "./Board";
import { LEVELS } from "./levels";
import TwofoldGame from "./TwofoldGame";

export const PROGRESS_KEY = "oolo.twofold.progress.v1";

/** Opens straight into the next unsolved level. Levels are picked from a popup. */
export default function TwofoldApp() {
  const g = useLevelGame({ game: "twofold", progressKey: PROGRESS_KEY, total: LEVELS.length, sfx });
  const level = g.levelId ? LEVELS.find((l) => l.id === g.levelId) : null;

  return (
    <>
      {level ? (
        <TwofoldGame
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
