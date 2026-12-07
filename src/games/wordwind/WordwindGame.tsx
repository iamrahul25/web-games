"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ClockIcon, ControlButton, DIFF_STYLE, GStar, IconButton, UndoIcon, useClock, WinCard } from "@/components/game/kit";
import { IconBack, IconBulb, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { formatTime, starsFor } from "@/lib/level-progress";
import { sfx } from "./audio";
import Board, { regionColor } from "./Board";
import { isAdjacent, isCorrect, type Level, regionMap, spell } from "./engine";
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

export const GRADIENT = "from-teal-500 via-emerald-500 to-lime-500 shadow-emerald-500/25";

export function parTimes(letters: number) {
  return { par3: letters * 2500, par2: letters * 6000 };
}

type Active = { k: number; path: number[] } | null;

export default function WordwindGame({ level, total, bestMs, muted, onToggleMute, onExit, onNext, onWin }: Props) {
  const region = useMemo(() => regionMap(level), [level]);
  const letters = level.words.reduce((a, wd) => a + wd.word.length, 0);
  const { par3, par2 } = parTimes(letters);

  const [solved, setSolved] = useState<Set<number>>(new Set());
  const [hinted, setHinted] = useState<Set<number>>(new Set());
  const [active, setActive] = useState<Active>(null);
  const [history, setHistory] = useState<{ solved: Set<number>; active: Active }[]>([]);
  const [wrong, setWrong] = useState<{ k: number; n: number } | null>(null);
  const [flashStart, setFlashStart] = useState<{ k: number; n: number } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [usedHint, setUsedHint] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [result, setResult] = useState<{ stars: number; ms: number; newBest: boolean } | null>(null);
  const [lastFound, setLastFound] = useState<number | null>(null);

  const activeRef = useRef<Active>(null);
  const strokeStart = useRef<{ solved: Set<number>; active: Active } | null>(null);

  const done = result !== null;
  const elapsed = useClock(!done, startedAt, result ? result.ms : null);

  useEffect(() => {
    if (!message) return;
    const id = setTimeout(() => setMessage(null), 2400);
    return () => clearTimeout(id);
  }, [message]);

  const setAct = (a: Active) => {
    activeRef.current = a;
    setActive(a);
  };

  const finishWord = (k: number, path: number[], viaHint = false) => {
    const next = new Set(solved);
    next.add(k);
    setSolved(next);
    if (viaHint) setHinted((hs) => new Set(hs).add(k));
    setAct(null);
    setLastFound(k);
    sfx.word();
    if (next.size === level.words.length) {
      const t0 = startedAt ?? nowMs();
      const ms = Math.round(nowMs() - t0);
      const stars = starsFor(ms, par3, par2, usedHint || viaHint);
      setResult({ stars, ms, newBest: bestMs === undefined || ms < bestMs });
      setTimeout(() => sfx.win(), 250);
      onWin(stars, ms);
    } else setMessage(`${level.words[k].word} found!`);
    void path;
  };

  const onPointer = (cell: number, phase: "down" | "move" | "up") => {
    if (done) return;
    const cur = activeRef.current;
    if (phase === "up") {
      let finished = false;
      if (cur && cur.path.length === level.words[cur.k].path.length) {
        if (isCorrect(level, cur.k, cur.path)) {
          finishWord(cur.k, cur.path);
          finished = true;
        }
        else {
          sfx.wrong();
          setWrong((w) => ({ k: cur.k, n: (w?.n ?? 0) + 1 }));
          setMessage(`“${spell(level, cur.path)}” isn't the word`);
          setTimeout(() => {
            if (activeRef.current === cur) setAct(null);
          }, 400);
        }
      }
      const st = strokeStart.current;
      if (st && (finished || st.active !== activeRef.current)) setHistory((hs) => [...hs, st].slice(-200));
      strokeStart.current = null;
      return;
    }

    const k = cell >= 0 ? region[cell] : -1;
    if (k < 0 || solved.has(k)) return;

    if (phase === "down") {
      sfx.unlock();
      strokeStart.current = { solved, active: cur };
      if (!startedAt) setStartedAt(nowMs());
      if (cur && cur.k === k) {
        const at = cur.path.indexOf(cell);
        if (at >= 0) {
          setAct({ k, path: cur.path.slice(0, at + 1) });
          return;
        }
        if (isAdjacent(cur.path[cur.path.length - 1], cell, level.w)) {
          setAct({ k, path: [...cur.path, cell] });
          sfx.step(cur.path.length);
          return;
        }
      }
      if (level.hiddenStart || cell === level.words[k].path[0]) {
        setAct({ k, path: [cell] });
        sfx.step(0);
      } else {
        sfx.wrong();
        setFlashStart((f) => ({ k, n: (f?.n ?? 0) + 1 }));
        setMessage("Start on the circled letter");
      }
      return;
    }

    // move
    if (!cur || cur.k !== k) return;
    const p = cur.path;
    if (p.length >= 2 && p[p.length - 2] === cell) {
      setAct({ k, path: p.slice(0, -1) });
      return;
    }
    if (p.includes(cell) || !isAdjacent(p[p.length - 1], cell, level.w)) return;
    setAct({ k, path: [...p, cell] });
    sfx.step(p.length);
  };

  const undo = () => {
    if (done || history.length === 0) return;
    sfx.click();
    const prev = history[history.length - 1];
    setHistory((hs) => hs.slice(0, -1));
    setSolved(prev.solved);
    setAct(prev.active);
  };

  const reset = () => {
    if (done || (solved.size === 0 && !active)) return;
    sfx.click();
    setHistory((hs) => [...hs, { solved, active }]);
    setSolved(new Set());
    setAct(null);
  };

  const hint = () => {
    if (done) return;
    sfx.unlock();
    if (!startedAt) setStartedAt(nowMs());
    const k = active && !solved.has(active.k) ? active.k : level.words.findIndex((_, i) => !solved.has(i));
    if (k < 0) return;
    track("hint_used", { game: "wordwind", level: level.id });
    setUsedHint(true);
    const sol = level.words[k].path;
    const cur = active?.k === k ? active.path : [];
    let good = 0;
    while (good < cur.length && cur[good] === sol[good]) good++;
    const len = Math.min(sol.length, Math.max(good, 0) + Math.max(2, Math.ceil(sol.length / 3)));
    setHistory((hs) => [...hs, { solved, active }]);
    if (len >= sol.length) {
      finishWord(k, sol, true);
      return;
    }
    setAct({ k, path: sol.slice(0, len) });
    setFlashStart((f) => ({ k, n: (f?.n ?? 0) + 1 }));
    setMessage(good < cur.length ? "Fixed your trace and added a few letters" : "Here's how this word starts");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        undo();
      } else if (e.key === "Escape") setAct(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tracing = active ? spell(level, active.path) : "";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-3 pb-10">
      <div className="flex items-center justify-between gap-3">
        <IconButton label="Back to levels" onClick={onExit}>
          <IconBack />
        </IconButton>
        <div className="min-w-0 text-center">
          <div className="text-xs font-semibold tracking-[0.18em] text-(--t-muted) uppercase">Wordwind · Level {level.id}</div>
          <div className="truncate text-lg font-semibold">{level.name}</div>
        </div>
        <IconButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <IconSound muted={muted} />
        </IconButton>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${DIFF_STYLE[level.difficulty]}`}>
          {level.difficulty} · {level.w}×{level.h}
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

      <div className="mt-4 flex items-center justify-center gap-2 text-sm">
        <span className="text-(--t-muted)">Theme</span>
        <span className="font-display rounded-full bg-(--t-accent) px-3 py-0.5 text-base font-semibold text-(--t-accent-fg)">{level.theme}</span>
        {level.hiddenStart && <span className="text-xs text-(--t-muted)">· first letters hidden</span>}
      </div>

      <div className="relative mt-3">
        <div className="mx-auto w-full" style={{ aspectRatio: `${level.w} / ${level.h}`, maxWidth: `min(100%, ${(54 * level.w) / level.h}dvh)` }}>
          <motion.div className="h-full w-full overflow-hidden rounded-2xl shadow-sm" animate={done ? { scale: [1, 1.03, 1] } : { scale: 1 }} transition={{ duration: 0.5 }}>
            <Board level={level} region={region} solved={solved} active={active} wrong={wrong} flashStart={flashStart} hinted={hinted} done={done} onPointer={onPointer} />
          </motion.div>
        </div>
      </div>

      {/* word being traced */}
      <div className="mt-3 flex h-9 items-center justify-center gap-1" aria-live="polite">
        {tracing.split("").map((ch, i) => (
          <motion.span
            key={`${i}${ch}`}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-display grid h-8 w-7 place-items-center rounded-md bg-(--t-accent) text-lg font-bold text-(--t-accent-fg)"
          >
            {ch}
          </motion.span>
        ))}
        {!tracing && <span className="text-sm text-(--t-muted)">{message ?? (solved.size === 0 ? "Press a letter and drag to trace a word" : "")}</span>}
      </div>

      {/* word list */}
      <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-2.5">
        {level.words.map((wd, k) => {
          const found = solved.has(k);
          const [col] = regionColor(k);
          return (
            <motion.div
              key={k}
              className="flex gap-0.5"
              animate={lastFound === k && found ? { y: [0, -6, 0] } : {}}
              transition={{ duration: 0.4 }}
              aria-label={found ? wd.word : `${wd.word.length} letter word`}
            >
              {wd.word.split("").map((ch, i) => (
                <span
                  key={i}
                  className="font-display grid h-7 w-6 place-items-center rounded-[5px] text-sm font-bold text-white transition-colors"
                  style={{ background: found ? col : "var(--t-slot)", transitionDelay: `${i * 40}ms` }}
                >
                  {found ? ch : ""}
                </span>
              ))}
            </motion.div>
          );
        })}
      </div>

      <div className="mt-2 h-5 text-center text-sm font-medium">
        <AnimatePresence mode="wait">
          {message && tracing && (
            <motion.span key={message} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-(--t-accent)">
              {message}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-2.5">
        <ControlButton onClick={undo} disabled={done || history.length === 0} label="Undo">
          <UndoIcon />
        </ControlButton>
        <ControlButton onClick={hint} disabled={done} label="Hint">
          <IconBulb width={18} height={18} />
        </ControlButton>
        <ControlButton onClick={reset} disabled={done || (solved.size === 0 && !active)} label="Restart">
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
            finalTitle="Wordsmith!"
            extra={<div className="mt-2 text-sm text-(--t-muted)">{level.words.map((x) => x.word).join(" · ")}</div>}
            onNext={onNext}
            onLevels={onExit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
