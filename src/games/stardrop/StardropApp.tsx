"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import GameMenu from "@/components/game/GameMenu";
import { HowToCard, Rule } from "@/components/game/kit";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { EMPTY_PROGRESS, loadProgress, type Progress, saveResult, unlockedUpTo } from "@/lib/level-progress";
import { loadMuted, saveMuted } from "@/lib/sound-pref";
import { drawBody } from "./art";
import { sfx } from "./audio";
import { LEVELS } from "./levels";
import StardropGame, { Chain, GRADIENT } from "./StardropGame";
import Sky from "./Sky";

export const PROGRESS_KEY = "oolo.stardrop.progress.v1";

/** Menu rows need a w×h; show the jar width instead of a grid size. */
const MENU_LEVELS = LEVELS.map((l) => ({ id: l.id, name: l.name, difficulty: l.difficulty, w: l.width, h: 660 }));

export default function StardropApp() {
  const [progress, setProgress] = useState<Progress>(EMPTY_PROGRESS);
  const [muted, setMuted] = useState(false);
  /** level id, 0 for Zen, null for the menu */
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
      if (next) sfx.stopPad();
      else sfx.click();
      return next;
    });
  }, []);

  const onWin = useCallback((id: number, stars: number, drops: number) => {
    setProgress((p) => saveResult(PROGRESS_KEY, p, id, stars, drops));
  }, []);

  const unlocked = unlockedUpTo(progress, LEVELS.length);
  const level = levelId ? (LEVELS.find((l) => l.id === levelId) ?? null) : null;

  const open = (id: number) => {
    sfx.unlock();
    sfx.click();
    setLevelId(id);
    window.scrollTo({ top: 0 });
    track("level_started", { game: "stardrop", level: id });
  };

  return (
    <div className="relative min-h-dvh w-full">
      <Sky />
      <div className="relative">
        <AnimatePresence mode="wait">
          {levelId !== null ? (
            <motion.div key={`play-${levelId}`} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
              <StardropGame
                level={level}
                total={LEVELS.length}
                bestDrops={level ? progress.best[level.id] : undefined}
                muted={muted}
                onToggleMute={toggleMute}
                onExit={() => {
                  sfx.click();
                  setLevelId(null);
                }}
                onNext={() => open(Math.min(LEVELS.length, (levelId ?? 0) + 1))}
                onWin={(stars, drops) => level && onWin(level.id, stars, drops)}
              />
            </motion.div>
          ) : (
            <motion.div key="menu" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <GameMenu
                themeToggle={false}
                title="Stardrop"
                tagline="Drop little stars into the jar. Two of a kind merge and grow, from stardust to the Sun."
                logo={<Logo />}
                levels={MENU_LEVELS}
                progress={progress}
                unlocked={unlocked}
                devUnlock={devUnlock}
                ready={ready}
                muted={muted}
                gradient={GRADIENT}
                formatBest={(d) => `${d} drops`}
                hideSizes
                extra={
                  <button
                    type="button"
                    onClick={() => open(0)}
                    className="mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl bg-(--t-surface) font-semibold ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
                  >
                    <span aria-hidden>☾</span> Zen mode · endless, no goals
                  </button>
                }
                howTo={<HowToPlay />}
                onToggleMute={toggleMute}
                onOpen={open}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function HowToPlay() {
  return (
    <div className="space-y-3">
      <HowToCard defaultOpen>
        <Rule caption="Tap or drag to aim, release to drop">
          <MiniBodies items={[[0, 50, 30, 1]]} arrow />
        </Rule>
        <Rule caption="Two of a kind merge and grow">
          <MiniBodies
            items={[
              [1, 34, 50, 0],
              [1, 66, 50, 0],
            ]}
          />
        </Rule>
        <Rule caption="Keep the pile below the line">
          <MiniBodies
            items={[
              [4, 30, 56, 0],
              [3, 70, 60, 0],
              [2, 50, 30, 0],
            ]}
            line
          />
        </Rule>
      </HowToCard>
      <div className="text-center text-xs text-(--t-muted)">The growth chain, smallest to biggest</div>
      <Chain highest={11} />
    </div>
  );
}

function MiniBodies({ items, arrow, line }: { items: [number, number, number, number][]; arrow?: boolean; line?: boolean }) {
  return (
    <canvas
      width={200}
      height={160}
      className="h-full max-w-full"
      aria-hidden
      ref={(c) => {
        if (!c) return;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.clearRect(0, 0, 100, 80);
        ctx.strokeStyle = "rgba(140,90,200,0.45)";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(4, 14, 92, 64);
        if (line) {
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = "rgba(255,140,160,0.8)";
          ctx.beginPath();
          ctx.moveTo(6, 22);
          ctx.lineTo(94, 22);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        if (arrow) {
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = "rgba(255,255,255,0.5)";
          ctx.beginPath();
          ctx.moveTo(50, 40);
          ctx.lineTo(50, 74);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        for (const [tier, x, y, awake] of items) {
          ctx.save();
          ctx.translate(x, y);
          drawBody(ctx, tier, 6 + tier * 3.5, 0, !!awake);
          ctx.restore();
        }
      }}
    />
  );
}

/** The Stardrop mark: a sleepy planet with a little star. */
function Logo() {
  return (
    <canvas
      width={160}
      height={160}
      style={{ width: 80, height: 80 }}
      aria-hidden
      ref={(c) => {
        if (!c) return;
        const ctx = c.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(2, 0, 0, 2, 0, 0);
        ctx.clearRect(0, 0, 80, 80);
        ctx.save();
        ctx.translate(42, 44);
        drawBody(ctx, 9, 22, 0.3, false);
        ctx.restore();
        ctx.save();
        ctx.translate(16, 18);
        drawBody(ctx, 0, 9, 0, true);
        ctx.restore();
      }}
    />
  );
}
