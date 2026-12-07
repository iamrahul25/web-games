"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { GStar, IconButton } from "@/components/game/kit";
import { IconBack, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { paintIcon } from "./art";
import { sfx } from "./audio";
import type { Goal, Level } from "./levels-def";
import { JAR_H, nextTier, rng, TIERS, World } from "./physics";
import { Renderer } from "./renderer";

export const GRADIENT = "from-indigo-500 via-violet-500 to-fuchsia-500 shadow-violet-500/30";
const ZEN_KEY = "oolo.stardrop.zen.best";
const ZEN_WIDTH = 420;

interface Props {
  /** null plays endless Zen mode. */
  level: Level | null;
  total: number;
  bestDrops?: number;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onNext: () => void;
  onWin: (stars: number, drops: number) => void;
}

type Status = "play" | "won" | "lost";

export function goalText(g: Goal): string {
  return g.kind === "score" ? `Score ${g.value}` : `Make ${g.count > 1 ? `${g.count} ` : "a "}${TIERS[g.tier].name}${g.count > 1 && !TIERS[g.tier].name.endsWith("s") ? "s" : ""}`;
}

export default function StardropGame({ level, total, bestDrops, muted, onToggleMute, onExit, onNext, onWin }: Props) {
  const width = level?.width ?? ZEN_WIDTH;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [runId, setRunId] = useState(0);

  // HUD state (updated on events, not every frame)
  const [score, setScore] = useState(0);
  const [made, setMade] = useState<number[]>(() => new Array(TIERS.length).fill(0));
  const [highest, setHighest] = useState(0);
  const [used, setUsed] = useState(0);
  const [next, setNext] = useState(0);
  const [status, setStatus] = useState<Status>("play");
  const [lostWhy, setLostWhy] = useState<"overflow" | "drops">("overflow");
  const [zenBest, setZenBest] = useState(0);
  const [danger, setDanger] = useState(false);

  // Mutable game state for the animation loop.
  const g = useRef({
    world: new World(width),
    pieces: rng(1),
    cur: 0,
    next: 0,
    aimX: width / 2 as number | null,
    readyAt: 0,
    used: 0,
    status: "play" as Status,
    endAt: 0,
    lastDropAt: 0,
    warned: false,
  });

  const limit = level?.drops ?? Infinity;
  const onWinRef = useRef(onWin);
  useEffect(() => {
    onWinRef.current = onWin;
  });

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved best once
      setZenBest(Number(localStorage.getItem(ZEN_KEY) ?? 0) || 0);
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Start / restart a run.
  useEffect(() => {
    const st = g.current;
    st.world = new World(width);
    st.pieces = rng(level ? level.seed : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
    const max = level?.maxSpawn ?? 4;
    st.cur = nextTier(st.pieces, Math.min(max, 2));
    st.next = nextTier(st.pieces, max);
    st.aimX = width / 2;
    st.readyAt = 0;
    st.used = 0;
    st.status = "play";
    st.endAt = 0;
    st.warned = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset HUD when a run starts
    setScore(0);
    setMade(new Array(TIERS.length).fill(0));
    setHighest(0);
    setUsed(0);
    setNext(st.next);
    setStatus("play");
    setDanger(false);
  }, [runId, level, width]);

  // Ambient pad while playing.
  useEffect(() => {
    if (!muted) sfx.startPad();
    return () => sfx.stopPad();
  }, [muted]);

  // Render + physics loop.
  useEffect(() => {
    const canvas = canvasRef.current!;
    const box = boxRef.current!;
    const ren = new Renderer(canvas, width);
    const fit = () => {
      const r = box.getBoundingClientRect();
      ren.resize(r.width, r.height);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);

    let raf = 0;
    let last = performance.now();
    const goalMet = (w: World) => !!level && (level.goal.kind === "score" ? w.score >= level.goal.value : w.made[level.goal.tier] >= level.goal.count);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = g.current;
      const w = st.world;
      w.update(dt);

      if (w.events.length) {
        let maxCombo = 0;
        for (const e of w.events) {
          ren.burst(e);
          sfx.merge(e.tier, e.combo);
          maxCombo = Math.max(maxCombo, e.combo);
        }
        if (!sfx.muted && navigator.vibrate) navigator.vibrate(w.events.some((e) => e.tier >= 7) ? 25 : 8);
        w.events = [];
        setScore(w.score);
        setMade(w.made.slice());
        setHighest(w.highest);
        void maxCombo;
      }

      const inDanger = w.danger > 0.25;
      setDanger((d) => (d !== inDanger ? inDanger : d));
      if (inDanger && !st.warned) {
        st.warned = true;
        sfx.warn();
      } else if (!inDanger) st.warned = false;

      if (st.status === "play") {
        if (goalMet(w)) {
          st.status = "won";
          st.endAt = now + 900;
          sfx.goal();
        } else if (w.danger > 1.8) {
          st.status = "lost";
          st.endAt = now + 600;
          setLostWhy("overflow");
          sfx.lose();
        } else if (st.used >= limit && now - st.lastDropAt > 2500 && w.settled()) {
          st.status = "lost";
          st.endAt = now + 300;
          setLostWhy("drops");
          sfx.lose();
        }
      }
      if (st.status !== "play" && st.endAt && now >= st.endAt) {
        st.endAt = 0;
        setStatus(st.status);
        if (st.status === "won" && level) {
          const stars = st.used <= level.par3 ? 3 : st.used <= level.par2 ? 2 : 1;
          track("level_won", { game: "stardrop", level: level.id, stars, drops: st.used });
          onWinRef.current(stars, st.used);
        }
        if (!level) {
          track("zen_over", { game: "stardrop", score: w.score });
          try {
            const best = Number(localStorage.getItem(ZEN_KEY) ?? 0) || 0;
            if (w.score > best) localStorage.setItem(ZEN_KEY, String(w.score));
            setZenBest(Math.max(best, w.score));
          } catch {
            /* ignore */
          }
        }
      }

      ren.frame(dt, w, {
        aimX: st.aimX,
        cur: st.cur,
        ready: st.status === "play" && st.used < limit ? Math.max(0, 1 - (st.readyAt - now) / 450) : 0,
        danger: w.danger,
        playing: st.status === "play" && st.used < limit,
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [level, width, limit, runId]);

  const drop = () => {
    const st = g.current;
    const now = performance.now();
    if (st.status !== "play" || now < st.readyAt || st.used >= limit || st.aimX === null) return;
    sfx.unlock();
    st.world.drop(st.aimX, st.cur);
    st.used++;
    st.lastDropAt = now;
    st.cur = st.next;
    st.next = nextTier(st.pieces, level?.maxSpawn ?? 4);
    st.readyAt = now + 450;
    sfx.drop();
    setUsed(st.used);
    setNext(st.next);
  };

  const aim = (clientX: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    g.current.aimX = ((clientX - r.left) / r.width) * width;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = g.current;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        st.aimX = Math.min(width, Math.max(0, (st.aimX ?? width / 2) + (e.key === "ArrowLeft" ? -14 : 14)));
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowDown") {
        e.preventDefault();
        drop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const restart = () => {
    sfx.click();
    setRunId((n) => n + 1);
  };

  const goal = level?.goal;
  const goalNow = goal ? (goal.kind === "score" ? Math.min(score, goal.value) : Math.min(made[goal.tier], goal.count)) : 0;
  const goalMax = goal ? (goal.kind === "score" ? goal.value : goal.count) : 1;
  const left = level ? Math.max(0, level.drops - used) : null;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-4 pt-3 pb-8">
      <div className="flex items-center justify-between gap-3">
        <IconButton label="Back to levels" onClick={onExit}>
          <IconBack />
        </IconButton>
        <div className="min-w-0 text-center">
          <div className="text-xs font-semibold tracking-[0.18em] text-(--t-muted) uppercase">{level ? `Stardrop · Level ${level.id}` : "Stardrop · Zen"}</div>
          <div className="truncate text-lg font-semibold">{level ? level.name : "Endless sky"}</div>
        </div>
        <IconButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <IconSound muted={muted} />
        </IconButton>
      </div>

      {/* HUD */}
      <div className="mt-3 grid grid-cols-[1fr_auto_auto] items-center gap-2">
        <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-(--t-surface) px-3 py-2 ring-1 ring-(--t-border)">
          {goal ? (
            <>
              <TierIcon tier={goal.kind === "make" ? goal.tier : 0} size={30} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs text-(--t-muted)">{goalText(goal)}</div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-(--t-surface-2)">
                  <motion.div className={`h-full rounded-full bg-gradient-to-r ${GRADIENT}`} initial={{ width: 0 }} animate={{ width: `${(goalNow / goalMax) * 100}%` }} transition={{ type: "spring", stiffness: 200, damping: 26 }} />
                </div>
              </div>
              <div className="text-sm font-semibold tabular-nums">
                {goalNow}/{goalMax}
              </div>
            </>
          ) : (
            <>
              <TierIcon tier={highest} size={30} />
              <div className="min-w-0">
                <div className="text-xs text-(--t-muted)">Best ever</div>
                <div className="text-sm font-semibold tabular-nums">{zenBest}</div>
              </div>
            </>
          )}
        </div>
        <div className="rounded-2xl bg-(--t-surface) px-3 py-1.5 text-center ring-1 ring-(--t-border)">
          <div className="text-[10px] tracking-widest text-(--t-muted) uppercase">Score</div>
          <motion.div key={score} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="font-display text-xl leading-6 font-bold tabular-nums">
            {score}
          </motion.div>
        </div>
        <div className="flex flex-col items-center rounded-2xl bg-(--t-surface) px-2.5 py-1 ring-1 ring-(--t-border)">
          <div className="text-[10px] tracking-widest text-(--t-muted) uppercase">Next</div>
          <TierIcon tier={next} size={30} />
        </div>
      </div>

      {/* jar */}
      <div
        className="relative mt-3 flex-1 touch-none select-none"
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          sfx.unlock();
          aim(e.clientX);
        }}
        onPointerMove={(e) => aim(e.clientX)}
        onPointerUp={(e) => {
          aim(e.clientX);
          drop();
        }}
      >
        <div ref={boxRef} className="relative mx-auto w-full" style={{ aspectRatio: `${width} / ${JAR_H}`, maxWidth: `min(100%, ${(64 * width) / JAR_H}dvh)` }}>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <AnimatePresence>
            {danger && status === "play" && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute top-[11%] left-1/2 -translate-x-1/2 rounded-full bg-rose-500/90 px-3 py-0.5 text-xs font-semibold text-white"
              >
                Too high!
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* footer: drops + chain */}
      <div className="mt-3 flex items-center justify-between text-xs text-(--t-muted)">
        <span>{level ? `${left} drop${left === 1 ? "" : "s"} left` : `${used} drops`}</span>
        {level && (
          <span className="flex items-center gap-1">
            <GStar filled size={12} />
            <GStar filled size={12} />
            <GStar filled size={12} />
            within {level.par3} drops
          </span>
        )}
        <button type="button" onClick={restart} className="flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-(--t-text) hover:bg-(--t-surface-2)">
          <IconRestart width={14} height={14} /> Restart
        </button>
      </div>
      <Chain highest={highest} />

      <AnimatePresence>
        {status !== "play" && (
          <ResultCard
            key={`r${runId}`}
            won={status === "won"}
            level={level}
            lostWhy={lostWhy}
            used={used}
            score={score}
            zenBest={zenBest}
            bestDrops={bestDrops}
            isLast={!!level && level.id >= total}
            onRetry={restart}
            onNext={onNext}
            onLevels={onExit}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** Small painted icon of a tier. */
export function TierIcon({ tier, size, dim = false }: { tier: number; size: number; dim?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (ref.current) paintIcon(ref.current, tier, size);
  }, [tier, size]);
  return <canvas ref={ref} style={{ width: size, height: size, opacity: dim ? 0.28 : 1, filter: dim ? "grayscale(0.6)" : undefined }} aria-label={TIERS[tier].name} />;
}

/** The full growth chain, lit up to the biggest body made so far. */
export function Chain({ highest }: { highest: number }) {
  return (
    <div className="mt-2 flex items-end justify-between gap-0.5 rounded-2xl bg-(--t-surface)/70 px-2 py-2 ring-1 ring-(--t-border)">
      {TIERS.map((t, i) => (
        <div key={t.name} className="flex flex-1 justify-center" title={t.name}>
          <TierIcon tier={i} size={Math.round(14 + i * 1.6)} dim={i > Math.max(highest, 4)} />
        </div>
      ))}
    </div>
  );
}

function ResultCard({
  won,
  level,
  lostWhy,
  used,
  score,
  zenBest,
  bestDrops,
  isLast,
  onRetry,
  onNext,
  onLevels,
}: {
  won: boolean;
  level: Level | null;
  lostWhy: "overflow" | "drops";
  used: number;
  score: number;
  zenBest: number;
  bestDrops?: number;
  isLast: boolean;
  onRetry: () => void;
  onNext: () => void;
  onLevels: () => void;
}) {
  const stars = won && level ? (used <= level.par3 ? 3 : used <= level.par2 ? 2 : 1) : 0;
  const title = !level ? "The jar is full" : won ? (isLast ? "Galaxy complete!" : "Wonderful!") : lostWhy === "overflow" ? "The jar overflowed" : "Out of drops";
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-end bg-black/50 p-4 backdrop-blur-[3px] sm:place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        role="dialog"
        aria-label={title}
        className="w-full max-w-sm rounded-3xl bg-(--t-surface) p-6 text-center shadow-2xl ring-1 ring-(--t-border)"
        initial={{ y: 40, scale: 0.96 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
      >
        <div className="text-xs font-semibold tracking-[0.2em] text-(--t-muted) uppercase">{level ? (won ? "Level complete" : "Try again") : "Zen mode"}</div>
        <div className="font-display mt-1 text-3xl font-bold tracking-tight">{title}</div>
        {won && level && (
          <div className="mt-4 flex justify-center gap-2">
            {[0, 1, 2].map((k) => (
              <motion.div key={k} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.25 + k * 0.15, type: "spring", stiffness: 320, damping: 14 }}>
                <GStar filled={k < stars} size={44} />
              </motion.div>
            ))}
          </div>
        )}
        {!won && level && (
          <p className="mt-2 text-sm text-(--t-muted)">
            {lostWhy === "overflow" ? "Keep the pile below the dashed line. Merge small ones early." : `You need to ${goalText(level.goal).toLowerCase()} within ${level.drops} drops.`}
          </p>
        )}
        <div className="mt-5 grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-2xl bg-(--t-surface-2) px-3 py-2.5">
            <div className="text-xs text-(--t-muted)">{level ? "Drops" : "Score"}</div>
            <div className="text-xl font-semibold tabular-nums">{level ? used : score}</div>
          </div>
          <div className="rounded-2xl bg-(--t-surface-2) px-3 py-2.5">
            <div className="text-xs text-(--t-muted)">{level ? (won && (bestDrops === undefined || used < bestDrops) ? "New best!" : "Best") : score >= zenBest ? "New best!" : "Best"}</div>
            <div className="text-xl font-semibold tabular-nums">{level ? (bestDrops !== undefined ? Math.min(bestDrops, won ? used : bestDrops) : won ? used : "–") : zenBest}</div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          {won && level && !isLast ? (
            <button type="button" onClick={onNext} autoFocus className={`h-12 rounded-xl bg-gradient-to-r font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] ${GRADIENT}`}>
              Next level
            </button>
          ) : (
            <button type="button" onClick={onRetry} autoFocus className={`h-12 rounded-xl bg-gradient-to-r font-semibold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] ${GRADIENT}`}>
              {won ? "Play again" : "Try again"}
            </button>
          )}
          <button type="button" onClick={onLevels} className="h-12 rounded-xl font-semibold text-(--t-text) ring-1 ring-(--t-border) transition hover:bg-(--t-surface-2)">
            All levels
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
