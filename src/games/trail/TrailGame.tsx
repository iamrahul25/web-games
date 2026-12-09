"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IconBack, IconBulb, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { sfx } from "./audio";
import Board, { levelColor } from "./Board";
import { buildAdjacency, checkpointMap, isSolved, type Level } from "./engine";
import { dragTo } from "./input";
import { formatTime, parTimes, starsFor } from "./progress";
import { DIFF_STYLE, HowToPlay, TStar } from "./ui";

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

export default function TrailGame({ level, total, bestMs, muted, onToggleMute, onExit, onNext, onWin }: Props) {
  const N = level.w * level.h;
  const adj = useMemo(() => buildAdjacency(level), [level]);
  const numAt = useMemo(() => checkpointMap(level), [level]);

  const [path, setPath] = useState<number[]>([]);
  const [history, setHistory] = useState<number[][]>([]);
  const [flash, setFlash] = useState<{ idx: number; n: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [hintFrom, setHintFrom] = useState<number | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<{ stars: number; ms: number; newBest: boolean } | null>(null);

  const strokeStart = useRef<number[] | null>(null);
  const lastReject = useRef<number>(-1);
  const pathRef = useRef<number[]>([]);

  const solved = result !== null;
  const elapsed = result ? result.ms : startedAt ? Math.max(0, now - startedAt) : 0;
  const { par3, par2 } = parTimes(N);

  useEffect(() => {
    if (!startedAt || solved) return;
    const id = setInterval(() => setNow(performance.now()), 250);
    return () => clearInterval(id);
  }, [startedAt, solved]);

  useEffect(() => {
    if (!flash) return;
    const id = setTimeout(() => setFlash(null), 450);
    return () => clearTimeout(id);
  }, [flash]);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 2200);
    return () => clearTimeout(id);
  }, [message]);

  const showReject = useCallback(
    (cell: number, reason: string) => {
      if (lastReject.current === cell) return;
      lastReject.current = cell;
      sfx.reject();
      const n = numAt[cell];
      if (reason === "order" && n >= 0) {
        setFlash((f) => ({ idx: n, n: (f?.n ?? 0) + 1 }));
        const next = pathRef.current.length === 0 ? 1 : nextNumber(pathRef.current, numAt) + 2;
        setMessage(pathRef.current.length === 0 ? "Start on 1" : `Go to ${next} first`);
      } else if (reason === "finished") {
        setMessage(`The trail ends on ${level.nums.length}. Fill every square before you get there.`);
      }
    },
    [numAt, level.nums.length],
  );

  const commit = useCallback(
    (next: number[]) => {
      if (next === pathRef.current) return;
      if (!startedAt && next.length > 0) {
        setStartedAt(performance.now());
        setNow(performance.now());
      }
      setPath(next);
      pathRef.current = next;
      if (isSolved(level, next)) {
        const t = performance.now();
        const ms = Math.round(t - (startedAt ?? t));
        const stars = starsFor(N, ms, usedHint);
        setResult({ stars, ms, newBest: bestMs === undefined || ms < bestMs });
        setNow(t);
        sfx.win();
        onWin(stars, ms);
      } else if (next[next.length - 1] === level.nums[level.nums.length - 1] && next.length < N) {
        setMessage(`${N - next.length} square${N - next.length === 1 ? "" : "s"} left. The trail must fill every square.`);
      }
    },
    [level, N, startedAt, usedHint, bestMs, onWin],
  );

  const applyEvents = (events: ReturnType<typeof dragTo>["events"], len: number) => {
    for (const ev of events) {
      if (ev.type === "step") {
        lastReject.current = -1;
        if (ev.checkpoint >= 0) sfx.checkpoint();
        else sfx.step(len / N);
      } else if (ev.type === "reject") showReject(ev.cell, ev.reason);
    }
  };

  const onPointer = (cell: number, phase: "down" | "move" | "up") => {
    if (solved) return;
    const cur = pathRef.current;
    if (phase === "up") {
      if (strokeStart.current && strokeStart.current !== pathRef.current) setHistory((h) => [...h, strokeStart.current!].slice(-200));
      strokeStart.current = null;
      lastReject.current = -1;
      return;
    }
    if (phase === "down") {
      sfx.unlock();
      strokeStart.current = cur;
      lastReject.current = -1;
      setHintFrom(null);
      if (cur.length === 0) {
        if (numAt[cell] === 0) {
          sfx.checkpoint();
          commit([cell]);
        } else {
          setFlash((f) => ({ idx: 0, n: (f?.n ?? 0) + 1 }));
          setMessage("Start on 1, then drag to 2");
          sfx.reject();
        }
        return;
      }
      const at = cur.indexOf(cell);
      if (at >= 0) {
        if (at < cur.length - 1) commit(cur.slice(0, at + 1));
        return;
      }
      if (!isNeighbour(cur[cur.length - 1], cell, level.w)) return;
    }
    if (cur.length === 0) return;
    const { path: next, events } = dragTo(level, adj, numAt, cur, cell);
    applyEvents(events, next.length);
    commit(next);
  };

  const undo = () => {
    if (solved || history.length === 0) return;
    sfx.click();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setHintFrom(null);
    setPath(prev);
    pathRef.current = prev;
  };

  const reset = () => {
    if (solved || path.length === 0) return;
    sfx.click();
    setHistory((h) => [...h, path]);
    setHintFrom(null);
    setPath([]);
    pathRef.current = [];
  };

  const hint = () => {
    if (solved) return;
    sfx.unlock();
    const sol = level.solution;
    let k = 0;
    while (k < path.length && path[k] === sol[k]) k++;
    // Extend the correct prefix to the next checkpoint (at least 3 cells further).
    let j = Math.max(k, 1);
    while (j < N - 1 && (numAt[sol[j]] < 0 || j < k + 2)) j++;
    if (j >= N - 1) j = N - 2; // never auto-finish the puzzle
    if (j < k) return;
    const next = sol.slice(0, j + 1);
    track("hint_used", { game: "trail", level: level.id });
    setUsedHint(true);
    setHistory((h) => [...h, path]);
    setHintFrom(Math.max(0, k - 1));
    setMessage(k < path.length ? "Fixed your trail and showed the next stretch" : "Here's the next stretch");
    sfx.checkpoint();
    commit(next);
  };

  // Arrow keys move the head; Ctrl/Cmd+Z undoes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
        return;
      }
      const d = { ArrowUp: -level.w, ArrowDown: level.w, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (d === undefined || solved) return;
      e.preventDefault();
      sfx.unlock();
      const cur = pathRef.current;
      if (cur.length === 0) {
        setHistory((h) => [...h, cur]);
        commit([level.nums[0]]);
        return;
      }
      const head = cur[cur.length - 1];
      const target = head + d;
      if (target < 0 || target >= N || ((d === 1 || d === -1) && Math.floor(target / level.w) !== Math.floor(head / level.w))) return;
      lastReject.current = -1;
      const { path: next, events } = dragTo(level, adj, numAt, cur, target);
      applyEvents(events, next.length);
      if (next !== cur) setHistory((h) => [...h, cur]);
      commit(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const filled = path.length;
  const nextNum = nextNumber(path, numAt) + 2;
  const status = solved
    ? "Solved"
    : path.length === 0
      ? "Press 1 and drag to start"
      : nextNum <= level.nums.length
        ? `Next: ${nextNum}`
        : "Fill the rest";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-3 pb-10">
      {/* top bar */}
      <div className="flex items-center justify-between gap-3">
        <IconButton label="Back to levels" onClick={onExit}>
          <IconBack />
        </IconButton>
        <div className="min-w-0 text-center">
          <div className="text-xs font-semibold tracking-[0.18em] text-(--t-muted) uppercase">Trail · Level {level.id}</div>
          <div className="truncate text-lg font-semibold">{level.name}</div>
        </div>
        <IconButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <IconSound muted={muted} />
        </IconButton>
      </div>

      {/* status row */}
      <div className="mt-4 flex items-center justify-between text-sm">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${DIFF_STYLE[level.difficulty]}`}>
          {level.difficulty} · {level.w}×{level.h}
        </span>
        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1 text-xs text-(--t-muted) sm:flex" title="Finish under these times for stars">
            <TStar filled size={13} />
            <TStar filled size={13} />
            <TStar filled size={13} />
            &lt; {formatTime(par3)}
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-(--t-surface) px-3 py-1 font-semibold tabular-nums ring-1 ring-(--t-border)">
            <ClockIcon />
            {formatTime(elapsed)}
          </span>
        </div>
      </div>

      {/* board */}
      <div className="relative mt-4">
        <div className="mx-auto w-full" style={{ aspectRatio: `${level.w} / ${level.h}`, maxWidth: "min(100%, 62dvh)" }}>
          <motion.div
            className="h-full w-full"
            animate={solved ? { scale: [1, 1.025, 1] } : { scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <Board puzzle={level} color={levelColor(level.id)} path={path} solved={solved} flash={flash} hintFrom={hintFrom} onPointer={onPointer} />
          </motion.div>
        </div>
      </div>

      {/* progress + message */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-xs text-(--t-muted)">
          <span>{status}</span>
          <span className="tabular-nums">
            {filled}/{N} squares
          </span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--t-surface-2)">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: levelColor(level.id) }}
            initial={{ width: 0 }}
            animate={{ width: `${(filled / N) * 100}%` }}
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

      {/* controls */}
      <div className="mt-2 grid grid-cols-3 gap-2.5">
        <ControlButton onClick={undo} disabled={solved || history.length === 0} label="Undo">
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 14L4 9l5-5" />
            <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
          </svg>
        </ControlButton>
        <ControlButton onClick={hint} disabled={solved} label="Hint">
          <IconBulb width={18} height={18} />
        </ControlButton>
        <ControlButton onClick={reset} disabled={solved || path.length === 0} label="Reset">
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
            onNext={onNext}
            onLevels={onExit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function nextNumber(path: number[], numAt: Int16Array): number {
  for (let i = path.length - 1; i >= 0; i--) if (numAt[path[i]] >= 0) return numAt[path[i]];
  return -1;
}

function isNeighbour(a: number, b: number, w: number) {
  return (Math.abs(a - b) === 1 && Math.floor(a / w) === Math.floor(b / w)) || Math.abs(a - b) === w;
}

function IconButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-(--t-surface) text-(--t-text) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2) active:scale-95"
    >
      {children}
    </button>
  );
}

function ControlButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-12 items-center justify-center gap-2 rounded-xl bg-(--t-surface) text-sm font-semibold text-(--t-text) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2) active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
      {label}
    </button>
  );
}

function ClockIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" className="text-(--t-muted)">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function WinCard({
  result,
  bestMs,
  isLast,
  onNext,
  onLevels,
}: {
  result: { stars: number; ms: number; newBest: boolean };
  bestMs?: number;
  isLast: boolean;
  onNext: () => void;
  onLevels: () => void;
}) {
  const best = bestMs === undefined ? result.ms : Math.min(bestMs, result.ms);
  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-end bg-black/40 p-4 backdrop-blur-[2px] sm:place-items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: 0.45 }}
    >
      <motion.div
        role="dialog"
        aria-label="Level solved"
        className="w-full max-w-sm rounded-3xl bg-(--t-surface) p-6 text-center shadow-2xl ring-1 ring-(--t-border)"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 22 }}
      >
        <div className="text-xs font-semibold tracking-[0.2em] text-(--t-muted) uppercase">{isLast ? "Final level" : "Level complete"}</div>
        <div className="mt-1 text-3xl font-bold tracking-tight">{isLast ? "Summit reached!" : "Solved!"}</div>
        <div className="mt-4 flex justify-center gap-2">
          {[0, 1, 2].map((k) => (
            <motion.div
              key={k}
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.75 + k * 0.15, type: "spring", stiffness: 320, damping: 14 }}
            >
              <TStar filled={k < result.stars} size={44} />
            </motion.div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-2xl bg-(--t-surface-2) px-3 py-2.5">
            <div className="text-xs text-(--t-muted)">Time</div>
            <div className="text-xl font-semibold tabular-nums">{formatTime(result.ms)}</div>
          </div>
          <div className="rounded-2xl bg-(--t-surface-2) px-3 py-2.5">
            <div className="text-xs text-(--t-muted)">{result.newBest ? "New best!" : "Best"}</div>
            <div className="text-xl font-semibold tabular-nums">{formatTime(best)}</div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          {!isLast && (
            <button
              type="button"
              onClick={onNext}
              autoFocus
              className="h-12 rounded-xl bg-[#3b82f6] font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110 active:scale-[0.98]"
            >
              Next level
            </button>
          )}
          <button
            type="button"
            onClick={onLevels}
            className="h-12 rounded-xl font-semibold text-(--t-text) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)"
          >
            All levels
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
