"use client";

import { LevelSheet } from "@/components/game/GameShell";
import { useLevelGame } from "@/components/game/useLevelGame";
import { sfx } from "./audio";
import { LEVELS } from "./levels";
import StardropGame from "./StardropGame";

export const PROGRESS_KEY = "oolo.stardrop.progress.v1";

/** Opens straight into the next unsolved level. Levels and Zen mode are picked from a popup. */
export default function StardropApp() {
  const g = useLevelGame({ game: "stardrop", progressKey: PROGRESS_KEY, total: LEVELS.length, sfx });
  /** levelId 0 plays endless Zen mode. */
  const level = g.levelId ? (LEVELS.find((l) => l.id === g.levelId) ?? null) : null;

  const toggleMute = () => {
    if (!g.muted) sfx.stopPad();
    g.toggleMute();
  };

  return (
    <>
      {g.levelId !== null ? (
        <StardropGame
          key={`${g.levelId}-${g.attempt}`}
          level={level}
          total={LEVELS.length}
          bestDrops={level ? g.progress.best[level.id] : undefined}
          bestStars={level ? (g.progress.stars[level.id] ?? 0) : 0}
          muted={g.muted}
          onToggleMute={toggleMute}
          onLevels={g.openSheet}
          onNext={() => g.open(Math.min(LEVELS.length, (g.levelId ?? 0) + 1))}
          onWin={(stars, drops) => level && g.win(level.id, stars, drops)}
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
        current={g.levelId ?? g.unlocked}
        devUnlock={g.devUnlock}
        onPick={g.open}
        extra={
          <button
            type="button"
            onClick={() => g.open(0)}
            className={`mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold ring-1 transition-colors ${
              g.levelId === 0 ? "bg-(--g-accent) text-(--g-accent-fg) ring-(--g-accent)" : "bg-(--g-surface) ring-(--g-line) hover:ring-(--g-accent)"
            }`}
          >
            <span aria-hidden>✿</span> Zen garden · endless, no goals
          </button>
        }
      />
    </>
  );
}
