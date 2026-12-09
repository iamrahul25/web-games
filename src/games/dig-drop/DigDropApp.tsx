"use client";

import { useCallback, useEffect, useState } from "react";
import { GameShell, LevelSheet, ShellButton } from "@/components/game/GameShell";
import { IconBulb, IconGrid, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { sfx } from "./audio";
import { LEVELS } from "./engine/levels";
import GameView from "./GameView";
import { WORLD_H, WORLD_W } from "./engine/constants";
import { DIG_DROP_ACCENT } from "./theme";
import { loadMuted, loadProgress, saveMuted, saveStars, unlockedUpTo, type Progress } from "./progress";

/** Opens straight into the next unsolved level. Levels are picked from a popup. */
export default function DigDropApp() {
  const [progress, setProgress] = useState<Progress>({ stars: {} });
  const [muted, setMuted] = useState(false);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [devUnlock, setDevUnlock] = useState(false);
  const [attempt, setAttempt] = useState({ n: 0, hint: false });
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    // Browser-only state: read after mount so the server render stays deterministic.
    const p = loadProgress();
    const m = loadMuted();
    sfx.muted = m;
    const start = unlockedUpTo(p, LEVELS.length);
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate from localStorage once */
    setProgress(p);
    setMuted(m);
    setDevUnlock(loadUnlockAll());
    setLevelId(start);
    /* eslint-enable react-hooks/set-state-in-effect */
    track("level_started", { game: "dig-drop", level: start });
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
    setSheet(false);
    setAttempt((a) => ({ n: a.n + 1, hint: false }));
    setLevelId(id);
    track("level_started", { game: "dig-drop", level: id });
  };
  const restart = useCallback(
    (hint: boolean) => {
      track("level_restarted", { game: "dig-drop", level: levelId, hint });
      setAttempt((a) => ({ n: a.n + 1, hint }));
    },
    [levelId],
  );
  const openSheet = useCallback(() => {
    sfx.click();
    setSheet(true);
  }, []);

  return (
    <>
      {level ? (
        <GameView
          key={`${level.id}-${attempt.n}`}
          attempt={attempt.n}
          startWithHint={attempt.hint}
          onRestart={restart}
          level={level}
          total={LEVELS.length}
          bestStars={progress.stars[level.id] ?? 0}
          muted={muted}
          paused={sheet}
          onToggleMute={toggleMute}
          onLevels={openSheet}
          onNext={() => open(Math.min(LEVELS.length, level.id + 1))}
          onWin={(stars) => {
            track("level_won", { game: "dig-drop", level: level.id, stars });
            setProgress((p) => saveStars(p, level.id, stars));
          }}
        />
      ) : (
        // Same frame while progress loads, so nothing jumps.
        <GameShell
          aspect={WORLD_W / WORLD_H}
          style={DIG_DROP_ACCENT}
          game="Dig & Drop"
          eyebrow="Loading"
          title="Getting ready…"
          controls={
            <>
              <ShellButton icon={<IconGrid />} label="Levels" onClick={() => {}} disabled />
              <ShellButton icon={<IconRestart />} label="Restart" onClick={() => {}} disabled />
              <ShellButton icon={<IconBulb />} label="Hint" onClick={() => {}} disabled />
              <ShellButton icon={<IconSound />} label="Sound" onClick={() => {}} disabled />
            </>
          }
        >
          <div />
        </GameShell>
      )}

      <LevelSheet
          open={sheet}
          onClose={() => setSheet(false)}
          levels={LEVELS}
          stars={progress.stars}
          unlocked={unlocked}
          current={level?.id ?? unlocked}
          devUnlock={devUnlock}
          onPick={open}
        />
    </>
  );
}
