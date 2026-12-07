"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ClockIcon, ControlButton, DIFF_STYLE, GStar, IconButton, UndoIcon, useClock, WinCard } from "@/components/game/kit";
import { IconBack, IconBulb, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { formatTime, starsFor } from "@/lib/level-progress";
import { sfx } from "./audio";
import Board, { type Ghost, U } from "./Board";
import { canMerge, isDead, type Level, listMoves, merge, solve, tileCount } from "./engine";
import { HowToPlay } from "./HowToPlay";

/** Event-time clock read (kept out of render). */
const nowMs = () => performance.now();

interface Props {
  level: Level;
  total: number;
  bestMs?: number;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onNext: () => void;
  onWin: (stars: number, ms: number) => void;
}

export const GRADIENT = "from-fuchsia-500 via-violet-500 to-indigo-500 shadow-violet-500/25";

export function parTimes(tiles: number) {
  return { par3: tiles * 2200, par2: tiles * 5000 };
}

export default function TwofoldGame({ level, total, bestMs, muted, onToggleMute, onExit, onNext, onWin }: Props) {
  const { w, h } = level;
  const startTiles = tileCount(level.cells);
  const { par3, par2 } = parTimes(startTiles);

  const [cells, setCells] = useState<number[]>(level.cells);
  const [history, setHistory] = useState<number[][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [ghosts, setGhosts] = useState<Ghost[]>([]);
  const [bursts, setBursts] = useState<{ key: number; cell: number; value: number }[]>([]);
  const [shake, setShake] = useState<{ cell: number; n: number } | null>(null);
  const [hint, setHint] = useState<[number, number] | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<{ stars: number; ms: number; newBest: boolean } | null>(null);
  const seq = useRef(0);

  const solved = result !== null;
  const elapsed = useClock(!solved, startedAt, result ? result.ms : null);
  const left = tileCount(cells);
  const noMoves = left > 1 && listMoves(cells, w, h).length === 0;
  const dead = !noMoves && left > 1 && isDead(cells, w, h);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 2400);
    return () => clearTimeout(id);
  }, [message]);

  useEffect(() => {
    if (!bursts.length) return;
    const id = setTimeout(() => setBursts((b) => b.slice(1)), 600);
    return () => clearTimeout(id);
  }, [bursts]);

  const reject = useCallback((cell: number, why?: string) => {
    sfx.reject();
    setShake((s) => ({ cell, n: (s?.n ?? 0) + 1 }));
    if (why) setMessage(why);
  }, []);

  const doMerge = (from: number, to: number, at?: [number, number]) => {
    const t0 = startedAt ?? nowMs();
    if (!startedAt) setStartedAt(t0);
    const next = merge(cells, from, to);
    const v = next[to];
    const k = ++seq.current;
    const pos = (i: number): [number, number] => [(i % w) * U + U / 2, Math.floor(i / w) * U + U / 2];
    setGhosts((g) => [...g, { key: k, value: cells[from], from: at ?? pos(from), to: pos(to) }]);
    setBursts((b) => [...b, { key: k, cell: to, value: v }]);
    setHistory((hst) => [...hst, cells].slice(-300));
    setCells(next);
    setSelected(null);
    setHint(null);
    sfx.merge(Math.log2(v));
    if (tileCount(next) === 1) {
      const ms = Math.round(nowMs() - t0);
      const stars = starsFor(ms, par3, par2, usedHint);
      setResult({ stars, ms, newBest: bestMs === undefined || ms < bestMs });
      setTimeout(() => sfx.win(), 180);
      onWin(stars, ms);
    } else if (listMoves(next, w, h).length === 0) {
      setTimeout(() => sfx.stuck(), 200);
    }
  };

  const onDrop = (from: number, to: number, at: [number, number]) => {
    if (solved) return;
    sfx.unlock();
    if (to === from) return; // a tap: selection is handled in onPress
    if (to >= 0 && canMerge(cells, w, from, to)) {
      doMerge(from, to, at);
      return;
    }
    if (to >= 0 && cells[to] > 0) reject(from, cells[to] === cells[from] ? "Only side-by-side tiles can merge" : "Tiles must match to merge");
  };

  const onPress = (cell: number) => {
    if (solved) return;
    sfx.unlock();
    if (selected !== null && selected !== cell) {
      if (canMerge(cells, w, selected, cell)) {
        doMerge(selected, cell);
        return;
      }
    }
    if (cells[cell] > 0) {
      if (selected !== cell) sfx.pick();
      setSelected(cell);
    } else setSelected(null);
  };

  const undo = () => {
    if (solved || history.length === 0) return;
    sfx.click();
    setCells(history[history.length - 1]);
    setHistory((hst) => hst.slice(0, -1));
    setSelected(null);
    setHint(null);
  };

  const reset = () => {
    if (solved || history.length === 0) return;
    sfx.click();
    setHistory((hst) => [...hst, cells]);
    setCells(level.cells);
    setSelected(null);
    setHint(null);
  };

  const showHint = () => {
    if (solved) return;
    sfx.unlock();
    track("hint_used", { game: "twofold", level: level.id });
    setUsedHint(true);
    // Find the newest position (current first, then back through history) that can still be won.
    const stack = [...history, cells];
    for (let back = 0; back < stack.length; back++) {
      const st = stack[stack.length - 1 - back];
      const r = solve(st, w, h, 120_000);
      if (r === "unknown") break;
      if (r && r.length) {
        if (back > 0) {
          setCells(st);
          setHistory(stack.slice(0, stack.length - 1 - back));
          setMessage(`Went back ${back} move${back === 1 ? "" : "s"}. Try this merge`);
        } else setMessage("Try this merge");
        setHint(r[0]);
        setSelected(null);
        sfx.pick();
        return;
      }
    }
    setMessage("Undo a few moves and try another order");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const status = solved
    ? "Solved"
    : noMoves
      ? "No merges left. Undo or restart."
      : dead
        ? "A tile can no longer find a partner. Undo."
        : history.length === 0
          ? "Drag a tile onto a matching neighbour"
          : `${left} tiles left`;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-3 pb-10">
      <div className="flex items-center justify-between gap-3">
        <IconButton label="Back to levels" onClick={onExit}>
          <IconBack />
        </IconButton>
        <div className="min-w-0 text-center">
          <div className="text-xs font-semibold tracking-[0.18em] text-(--t-muted) uppercase">Twofold · Level {level.id}</div>
          <div className="truncate text-lg font-semibold">{level.name}</div>
        </div>
        <IconButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <IconSound muted={muted} />
        </IconButton>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${DIFF_STYLE[level.difficulty]}`}>
          {level.difficulty} · {w}×{h}
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1 text-xs text-(--t-muted) sm:flex">
            <GStar filled size={13} />
            <GStar filled size={13} />
            <GStar filled size={13} />
            &lt; {formatTime(par3)}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-(--t-surface) px-3 py-1 font-semibold tabular-nums ring-1 ring-(--t-border)">
            <ClockIcon />
            {formatTime(elapsed)}
          </span>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-(--t-muted)">Merge matching neighbours until one tile remains.</p>

      <div className="relative mt-3">
        <div className="mx-auto w-full" style={{ aspectRatio: `${w} / ${h}`, maxWidth: `min(100%, ${(58 * w) / h}dvh)` }}>
          <motion.div className="h-full w-full" animate={solved ? { scale: [1, 1.04, 1] } : { scale: 1 }} transition={{ duration: 0.5 }}>
            <Board
              w={w}
              h={h}
              cells={cells}
              ghosts={ghosts}
              bursts={bursts}
              selected={selected}
              hint={hint}
              shake={shake}
              solved={solved}
              onGhostDone={(k) => setGhosts((g) => g.filter((x) => x.key !== k))}
              onDrop={onDrop}
              onPress={onPress}
            />
          </motion.div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-(--t-muted)">
          <span className={noMoves || dead ? "font-semibold text-rose-500" : ""}>{status}</span>
          <span className="tabular-nums">
            {startTiles - left}/{startTiles - 1} merges
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--t-surface-2)">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${GRADIENT}`}
            initial={{ width: 0 }}
            animate={{ width: `${((startTiles - left) / Math.max(1, startTiles - 1)) * 100}%` }}
            transition={{ type: "spring", stiffness: 260, damping: 30 }}
          />
        </div>
        <div className="mt-2 h-5 text-center text-sm font-medium" aria-live="polite">
          <AnimatePresence mode="wait">
            {message && (
              <motion.span key={message} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-(--t-accent)">
                {message}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2.5">
        <ControlButton onClick={undo} disabled={solved || history.length === 0} glow={noMoves || dead} label="Undo">
          <UndoIcon />
        </ControlButton>
        <ControlButton onClick={showHint} disabled={solved} label="Hint">
          <IconBulb width={18} height={18} />
        </ControlButton>
        <ControlButton onClick={reset} disabled={solved || history.length === 0} label="Restart">
          <IconRestart width={18} height={18} />
        </ControlButton>
      </div>
      <p className="mt-2 text-center text-xs text-(--t-muted)">
        {usedHint ? "Hint used: this run can earn 1 star." : `3 stars under ${formatTime(par3)} · 2 stars under ${formatTime(par2)}`}
      </p>

      <HowToPlay className="mt-6" defaultOpen={level.id <= 2} />

      <AnimatePresence>
        {result && (
          <WinCard
            key="win"
            result={result}
            bestMs={bestMs}
            isLast={level.id >= total}
            gradient={GRADIENT}
            finalTitle="All folded up!"
            onNext={onNext}
            onLevels={onExit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
