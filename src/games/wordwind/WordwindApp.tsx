"use client";

import { LevelSheet } from "@/components/game/GameShell";
import { useLevelGame } from "@/components/game/useLevelGame";
import { sfx } from "./audio";
import { LEVELS } from "./levels";
import WordwindGame from "./WordwindGame";

export const PROGRESS_KEY = "oolo.wordwind.progress.v1";

/** Opens straight into the next unsolved level. Levels are picked from a popup. */
export default function WordwindApp() {
  const g = useLevelGame({ game: "wordwind", progressKey: PROGRESS_KEY, total: LEVELS.length, sfx });
  const level = g.levelId ? LEVELS.find((l) => l.id === g.levelId) : null;

  return (
    <>
      {level ? (
        <WordwindGame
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
