"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ACCENTS } from "@/components/game/accents";
import { BestChip, BoardFit, GameShell, ShellButton, ShellMeter, StatChip, TimedWinSheet } from "@/components/game/GameShell";
import { UndoIcon, useClock } from "@/components/game/kit";
import { IconBulb, IconGrid, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { formatTime, starsFor } from "@/lib/level-progress";
import { sfx } from "./audio";
import Board from "./Board";
import { clueInside, contains, fits, type Level, overlaps, type Rect, shapeOf } from "./engine";

/** Event-time clock read (kept out of render). */
const nowMs = () => performance.now();

interface Props {
  level: Level;
  total: number;
  bestMs?: number;
  bestStars: number;
  muted: boolean;
  onToggleMute: () => void;
  onLevels: () => void;
  onReplay: () => void;
  onNext: () => void;
  onWin: (stars: number, ms: number) => void;
}

export function parTimes(cells: number) {
  return { par3: cells * 1300, par2: cells * 3200 };
}

const SHAPE_WORD = { square: "a square", tall: "a tall rectangle", wide: "a wide rectangle", any: "a rectangle" } as const;

export default function ParcelGame({ level, total, bestMs, bestStars, muted, onToggleMute, onLevels, onReplay, onNext, onWin }: Props) {
  const N = level.w * level.h;
  const { par3, par2 } = parTimes(N);
  const empty = () => level.clues.map(() => null as Rect | null);

  const [placed, setPlaced] = useState<(Rect | null)[]>(empty);
  const [history, setHistory] = useState<(Rect | null)[][]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [hintK, setHintK] = useState<number | null>(null);
  const [hintN, setHintN] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<{ stars: number; ms: number; newBest: boolean } | null>(null);

  const done = result !== null;
  const elapsed = useClock(!done, startedAt, result ? result.ms : null);
  const area = placed.reduce((a, r) => a + (r ? r[2] * r[3] : 0), 0);
  const good = placed.filter((r, k) => r && fits(level.clues[k], r)).length;

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 2600);
    return () => clearTimeout(id);
  }, [message]);

  const commit = (next: (Rect | null)[], viaHint = false) => {
    const t0 = startedAt ?? nowMs();
    if (!startedAt) setStartedAt(t0);
    setHistory((hs) => [...hs, placed].slice(-300));
    setPlaced(next);
    const covered = next.reduce((a, r) => a + (r ? r[2] * r[3] : 0), 0);
    if (covered === N && next.every((r, k) => r && fits(level.clues[k], r))) {
      const ms = Math.round(nowMs() - t0);
      const stars = starsFor(ms, par3, par2, usedHint || viaHint);
      setResult({ stars, ms, newBest: bestMs === undefined || ms < bestMs });
      setTimeout(() => sfx.win(), 250);
      onWin(stars, ms);
    }
  };

  const onDraw = (r: Rect, tap: boolean) => {
    if (done) return;
    sfx.unlock();
    setHintK(null);
    // Tapping a placed patch clears it.
    if (tap) {
      const cell = r[1] * level.w + r[0];
      const k = placed.findIndex((p) => p && contains(p, cell, level.w));
      if (k >= 0) {
        const next = placed.slice();
        next[k] = null;
        sfx.erase();
        commit(next);
        return;
      }
    }
    const k = clueInside(level, r);
    if (k === -1) {
      if (!tap) {
        sfx.reject();
        setMessage("Every patch needs exactly one clue inside");
      }
      return;
    }
    if (k === -2) {
      sfx.reject();
      setMessage("A patch can only hold one clue");
      return;
    }
    const next = placed.map((p, j) => (j === k ? r : p && overlaps(p, r) ? null : p));
    const c = level.clues[k];
    if (fits(c, r)) sfx.place(r[2] * r[3]);
    else {
      sfx.soft();
      const want = c.size !== undefined ? `${SHAPE_WORD[c.shape]} of ${c.size}` : SHAPE_WORD[c.shape];
      setMessage(`This clue needs ${want}, not a ${r[2]}×${r[3]} ${shapeOf(r) === "square" ? "square" : "rectangle"}`);
    }
    commit(next);
  };

  const undo = () => {
    if (done || history.length === 0) return;
    sfx.click();
    setPlaced(history[history.length - 1]);
    setHistory((hs) => hs.slice(0, -1));
    setHintK(null);
  };

  const reset = () => {
    if (done || placed.every((p) => !p)) return;
    sfx.click();
    setHistory((hs) => [...hs, placed]);
    setPlaced(empty());
    setHintK(null);
  };

  const hint = () => {
    if (done) return;
    sfx.unlock();
    // Prefer fixing a wrong patch; otherwise place the clue with the fewest choices (smallest first).
    const wrong = placed.findIndex((p, k) => p && p.join() !== level.solution[k].join());
    const order = level.clues.map((_, k) => k).sort((a, b) => level.solution[a][2] * level.solution[a][3] - level.solution[b][2] * level.solution[b][3]);
    const k = wrong >= 0 ? wrong : order.find((j) => !placed[j]) ?? -1;
    if (k < 0) return;
    track("hint_used", { game: "parcel", level: level.id });
    setUsedHint(true);
    const r = level.solution[k];
    const next = placed.map((p, j) => (j === k ? r : p && overlaps(p, r) ? null : p));
    setHintK(k);
    setHintN((n) => n + 1);
    setMessage(wrong >= 0 ? "Fixed a patch that was in the wrong place" : "Here's one patch");
    sfx.place(r[2] * r[3]);
    commit(next, true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <GameShell
      aspect={level.w / level.h}
      style={ACCENTS.parcel}
      game="Parcel"
      eyebrow={`Level ${level.id} of ${total} · ${level.w}×${level.h}`}
      title={level.name}
      tag={level.difficulty}
      tip={
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={message ?? "tip"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={message ? "font-medium text-(--g-accent)" : ""}>
            {message ?? "Drag out a rectangle around each clue to fill the grid."}
          </motion.span>
        </AnimatePresence>
      }
      stats={
        <>
          <StatChip label="Time">{formatTime(elapsed)}</StatChip>
          <BestChip stars={bestStars} />
        </>
      }
      meter={
        <ShellMeter
          label="Filled"
          end={
            <span className="text-[13px] font-semibold tabular-nums" title={`${good} of ${level.clues.length} patches correct`}>
              {area}/{N}
            </span>
          }
        >
          <div className="h-2 overflow-hidden rounded-full bg-(--g-surface-2)" title={usedHint ? "Hint used: this run can earn 1 star" : `3 stars under ${formatTime(par3)}, 2 under ${formatTime(par2)}`}>
            <motion.div
              className="h-full rounded-full bg-(--g-accent)"
              initial={{ width: 0 }}
              animate={{ width: `${(area / N) * 100}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            />
          </div>
        </ShellMeter>
      }
      controls={
        <>
          <ShellButton icon={<IconGrid />} label="Levels" onClick={onLevels} />
          <ShellButton icon={<UndoIcon />} label="Undo" onClick={undo} disabled={done || history.length === 0} />
          <ShellButton icon={<IconBulb />} label="Hint" onClick={hint} disabled={done} />
          <ShellButton icon={<IconRestart />} label="Restart" onClick={reset} disabled={done || placed.every((p) => !p)} />
          <ShellButton icon={<IconSound muted={muted} />} label={muted ? "Muted" : "Sound"} onClick={onToggleMute} />
        </>
      }
    >
      <BoardFit aspect={level.w / level.h}>
        <motion.div className="h-full w-full" animate={done ? { scale: [1, 1.03, 1] } : { scale: 1 }} transition={{ duration: 0.5 }}>
          <Board level={level} placed={placed} hintK={hintK} shake={hintN} done={done} onDraw={onDraw} />
        </motion.div>
      </BoardFit>

      <TimedWinSheet
        result={result}
        bestMs={bestMs}
        isLast={level.id >= total}
        finalTitle="Map complete!"
        onStar={() => sfx.click()}
        onReplay={onReplay}
        onNext={onNext}
        onLevels={onLevels}
      />
    </GameShell>
  );
}
