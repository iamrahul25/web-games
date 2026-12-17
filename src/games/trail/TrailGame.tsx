"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ACCENTS } from "@/components/game/accents";
import { BestChip, BoardFit, GameShell, ShellButton, ShellMeter, StatChip, TimedWinSheet } from "@/components/game/GameShell";
import { UndoIcon } from "@/components/game/kit";
import { IconBulb, IconGrid, IconRestart, IconSound } from "@/components/icons";
import { hintUsed } from "@/lib/telemetry";
import { sfx } from "./audio";
import Board, { levelColor } from "./Board";
import { buildAdjacency, checkpointMap, isSolved, type Level } from "./engine";
import { dragTo } from "./input";
import { formatTime, parTimes, starsFor } from "./progress";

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

export default function TrailGame({ level, total, bestMs, bestStars, muted, onToggleMute, onLevels, onReplay, onNext, onWin }: Props) {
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
      // Read the ref now: React may run the updater after it is cleared below.
      const start = strokeStart.current;
      if (start && start !== cur) setHistory((h) => [...h, start].slice(-200));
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
    // Undo, restart or a hint ended this stroke while the pointer was still held.
    if (!strokeStart.current || cur.length === 0) return;
    const { path: next, events } = dragTo(level, adj, numAt, cur, cell);
    applyEvents(events, next.length);
    commit(next);
  };

  const undo = () => {
    if (solved) return;
    // Mid-stroke, undo drops the stroke being drawn, which is not in the history yet.
    const start = strokeStart.current;
    const drawing = start !== null && start !== pathRef.current;
    if (!drawing && history.length === 0) return;
    strokeStart.current = null;
    sfx.click();
    const prev = drawing ? start : history[history.length - 1];
    if (!drawing) setHistory((h) => h.slice(0, -1));
    setHintFrom(null);
    setPath(prev);
    pathRef.current = prev;
  };

  const reset = () => {
    if (solved || path.length === 0) return;
    strokeStart.current = null;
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
    strokeStart.current = null;
    hintUsed("trail", level.id);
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
    <GameShell
      aspect={level.w / level.h}
      style={ACCENTS.trail}
      game="Trail"
      eyebrow={`Level ${level.id} of ${total} · ${level.w}×${level.h}`}
      title={level.name}
      tag={level.difficulty}
      tip={
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={message ?? status} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={message ? "font-medium text-(--g-accent)" : ""}>
            {message ?? status}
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
            <span className="text-[13px] font-semibold tabular-nums">
              {filled}/{N}
            </span>
          }
        >
          <div className="h-2 overflow-hidden rounded-full bg-(--g-surface-2)" title={usedHint ? "Hint used: this run can earn 1 star" : `3 stars under ${formatTime(par3)}, 2 under ${formatTime(par2)}`}>
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: levelColor(level.id) }}
              initial={{ width: 0 }}
              animate={{ width: `${(filled / N) * 100}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 30 }}
            />
          </div>
        </ShellMeter>
      }
      controls={
        <>
          <ShellButton icon={<IconGrid />} label="Levels" onClick={onLevels} />
          <ShellButton icon={<UndoIcon />} label="Undo" onClick={undo} disabled={solved || history.length === 0} />
          <ShellButton icon={<IconBulb />} label="Hint" onClick={hint} disabled={solved} />
          <ShellButton icon={<IconRestart />} label="Restart" onClick={reset} disabled={solved || path.length === 0} />
          <ShellButton icon={<IconSound muted={muted} />} label={muted ? "Muted" : "Sound"} onClick={onToggleMute} />
        </>
      }
    >
      <BoardFit aspect={level.w / level.h}>
        <motion.div className="h-full w-full" animate={solved ? { scale: [1, 1.025, 1] } : { scale: 1 }} transition={{ duration: 0.5 }}>
          <Board puzzle={level} color={levelColor(level.id)} path={path} solved={solved} flash={flash} hintFrom={hintFrom} onPointer={onPointer} />
        </motion.div>
      </BoardFit>

      <TimedWinSheet
        result={result}
        bestMs={bestMs}
        isLast={level.id >= total}
        finalTitle="Summit reached!"
        onStar={() => sfx.click()}
        onReplay={onReplay}
        onNext={onNext}
        onLevels={onLevels}
      />
    </GameShell>
  );
}

function nextNumber(path: number[], numAt: Int16Array): number {
  for (let i = path.length - 1; i >= 0; i--) if (numAt[path[i]] >= 0) return numAt[path[i]];
  return -1;
}

function isNeighbour(a: number, b: number, w: number) {
  return (Math.abs(a - b) === 1 && Math.floor(a / w) === Math.floor(b / w)) || Math.abs(a - b) === w;
}
