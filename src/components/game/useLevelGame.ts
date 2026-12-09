"use client";

import { useCallback, useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { EMPTY_PROGRESS, loadProgress, type Progress, saveResult, unlockedUpTo } from "@/lib/level-progress";
import { loadMuted, saveMuted } from "@/lib/sound-pref";

interface Sfx {
  muted: boolean;
  unlock(): void;
  click(): void;
}

/** The game's sound module is a plain singleton object; set its mute flag from outside React's view. */
function setSfxMuted(sfx: Sfx, muted: boolean) {
  sfx.muted = muted;
}

/**
 * State shared by every level-based React game on the game shell: saved progress, sound, the current level
 * (opens straight into the next unsolved one), restarts and the level popup.
 */
export function useLevelGame({ game, progressKey, total, sfx }: { game: string; progressKey: string; total: number; sfx: Sfx }) {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [muted, setMuted] = useState(false);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [devUnlock, setDevUnlock] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const m = loadMuted();
    setSfxMuted(sfx, m);
    const p = loadProgress(progressKey);
    const start = unlockedUpTo(p, total);
    /* eslint-disable react-hooks/set-state-in-effect -- hydrate from localStorage once */
    setProgress(p);
    setMuted(m);
    setDevUnlock(loadUnlockAll());
    setLevelId(start);
    /* eslint-enable react-hooks/set-state-in-effect */
    track("level_started", { game, level: start });
  }, [game, progressKey, total, sfx]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      setSfxMuted(sfx, next);
      saveMuted(next);
      if (!next) sfx.click();
      return next;
    });
  }, [sfx]);

  const open = useCallback(
    (id: number) => {
      sfx.unlock();
      sfx.click();
      setSheet(false);
      setAttempt((a) => a + 1);
      setLevelId(id);
      track("level_started", { game, level: id });
    },
    [game, sfx],
  );

  const openSheet = useCallback(() => {
    sfx.click();
    setSheet(true);
  }, [sfx]);

  const win = useCallback(
    (id: number, stars: number, ms: number) => {
      track("level_won", { game, level: id, stars, seconds: Math.round(ms / 1000) });
      setProgress((p) => saveResult(progressKey, p, id, stars, ms));
    },
    [game, progressKey],
  );

  return {
    progress,
    muted,
    toggleMute,
    levelId,
    attempt,
    open,
    win,
    sheet,
    openSheet,
    closeSheet: () => setSheet(false),
    devUnlock,
    unlocked: unlockedUpTo(progress, total),
  };
}
