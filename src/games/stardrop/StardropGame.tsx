"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { GStar } from "@/components/game/kit";
import { IconBack, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { paintIcon } from "./art";
import { sfx } from "./audio";
import { type Goal, HAMMERS, type Level, SWAPS } from "./levels-def";
import { JAR_H, nextTier, rng, TIERS, World } from "./physics";
import { PADB, PADT, PADX, Renderer, toWorld } from "./renderer";

export const GRADIENT = "from-orange-400 via-pink-500 to-fuchsia-500 shadow-pink-500/30";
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
  const rendererRef = useRef<Renderer | null>(null);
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
  const [hammers, setHammers] = useState(HAMMERS);
  const [swaps, setSwaps] = useState(SWAPS);
  const [hammerOn, setHammerOn] = useState(false);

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
    hammer: false,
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
    st.hammer = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset HUD when a run starts
    setScore(0);
    setMade(new Array(TIERS.length).fill(0));
    setHighest(0);
    setUsed(0);
    setNext(st.next);
    setStatus("play");
    setDanger(false);
    setHammers(HAMMERS);
    setSwaps(SWAPS);
    setHammerOn(false);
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
    rendererRef.current = ren;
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
        playing: st.status === "play" && st.used < limit && !st.hammer,
        hammer: st.hammer,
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
    if (st.status !== "play" || st.hammer || now < st.readyAt || st.used >= limit || st.aimX === null) return;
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
    if (!c || g.current.hammer) return;
    g.current.aimX = Math.min(width, Math.max(0, toWorld(clientX, 0, c.getBoundingClientRect(), width).x));
  };

  /** Hammer mode: the next tap smashes the piece under the finger. */
  const toggleHammer = () => {
    const st = g.current;
    if (st.status !== "play" || (!st.hammer && hammers <= 0)) return;
    sfx.click();
    st.hammer = !st.hammer;
    setHammerOn(st.hammer);
  };
  const smashAt = (clientX: number, clientY: number) => {
    const c = canvasRef.current;
    const st = g.current;
    if (!c || !st.hammer) return;
    const p = toWorld(clientX, clientY, c.getBoundingClientRect(), width);
    let hit: (typeof st.world.bodies)[number] | null = null;
    let bestD = Infinity;
    for (const b of st.world.bodies) {
      const d = Math.hypot(b.x - p.x, b.y - p.y) - b.r;
      if (d < 14 && d < bestD) {
        bestD = d;
        hit = b;
      }
    }
    if (!hit) return;
    st.world.remove(hit.id);
    rendererRef.current?.smash(hit.x, hit.y, hit.tier);
    sfx.merge(Math.max(3, hit.tier), 0);
    if (!sfx.muted && navigator.vibrate) navigator.vibrate(30);
    st.hammer = false;
    setHammerOn(false);
    setHammers((h) => h - 1);
    track("booster_used", { game: "stardrop", kind: "hammer" });
  };
  const swap = () => {
    const st = g.current;
    if (st.status !== "play" || swaps <= 0 || st.hammer) return;
    sfx.click();
    [st.cur, st.next] = [st.next, st.cur];
    setNext(st.next);
    setSwaps((n) => n - 1);
    track("booster_used", { game: "stardrop", kind: "swap" });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = g.current;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        st.aimX = Math.min(width, Math.max(0, (st.aimX ?? width / 2) + (e.key === "ArrowLeft" ? -14 : 14)));
      } else if (e.key === "Escape" && st.hammer) {
        st.hammer = false;
        setHammerOn(false);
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
  const aspect = (width + PADX * 2) / (JAR_H + PADT + PADB);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-3 pt-3 pb-6 sm:px-4">
      {/* top bar */}
      <div className="flex items-center justify-between gap-2">
        <ChunkyButton label="Back to levels" onClick={onExit}>
          <IconBack />
        </ChunkyButton>
        <div className="min-w-0 rounded-full bg-white/85 px-4 py-1 text-center shadow-[0_3px_0_rgba(120,60,160,0.25)] ring-2 ring-white">
          <div className="text-[10px] font-bold tracking-[0.18em] text-fuchsia-500 uppercase">{level ? `Level ${level.id}` : "Zen mode"}</div>
          <div className="font-display -mt-0.5 truncate text-base font-bold text-[#4a2a6a]">{level ? level.name : "Endless sky"}</div>
        </div>
        <ChunkyButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <IconSound muted={muted} />
        </ChunkyButton>
      </div>

      {/* score cloud + next */}
      <div className="mt-3 flex items-stretch gap-2">
        <div className="relative flex flex-1 items-center gap-2 rounded-[22px] bg-white px-3 py-1.5 shadow-[0_4px_0_rgba(120,60,160,0.22)] ring-2 ring-white">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-b from-amber-300 to-orange-400 shadow-inner">
            <GStar filled size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] font-bold tracking-widest text-[#9a7cb8] uppercase">{level ? "Score" : `Score · best ${zenBest}`}</div>
            <motion.div key={score} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="font-display origin-left text-2xl leading-7 font-bold text-[#4a2a6a] tabular-nums">
              {score}
            </motion.div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-[22px] bg-gradient-to-b from-fuchsia-400 to-pink-500 py-1 pr-1.5 pl-3 shadow-[0_4px_0_rgba(150,30,110,0.35)] ring-2 ring-white">
          <span className="text-xs font-black tracking-wider text-white uppercase">Next</span>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-white/90">
            <AnimatePresence mode="popLayout">
              <motion.span key={`${next}-${used}-${swaps}`} initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 20 }}>
                <TierIcon tier={next} size={36} />
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      </div>

      {/* goal progress with a gift at the end */}
      {goal && (
        <div className="mt-2.5 flex items-center gap-2 rounded-full bg-white/80 py-1 pr-1 pl-1 shadow-[0_3px_0_rgba(120,60,160,0.2)] ring-2 ring-white">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white">
            <TierIcon tier={goal.kind === "make" ? goal.tier : Math.max(highest, 3)} size={28} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex justify-between text-[11px] font-bold text-[#6b4a8a]">
              <span className="truncate">{goalText(goal)}</span>
              <span className="tabular-nums">
                {goalNow}/{goalMax}
              </span>
            </div>
            <div className="mt-0.5 h-2.5 overflow-hidden rounded-full bg-[#ecdff7] ring-1 ring-[#dcc6ef]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-lime-400 via-emerald-400 to-teal-400"
                initial={{ width: 0 }}
                animate={{ width: `${(goalNow / goalMax) * 100}%` }}
                transition={{ type: "spring", stiffness: 200, damping: 26 }}
              />
            </div>
          </div>
          <motion.span
            aria-hidden
            className="grid h-8 w-8 shrink-0 place-items-center text-xl"
            animate={goalNow >= goalMax ? { rotate: [0, -12, 12, 0], scale: [1, 1.2, 1] } : { rotate: [0, -6, 6, 0] }}
            transition={{ repeat: Infinity, duration: goalNow >= goalMax ? 0.6 : 2.4 }}
          >
            🎁
          </motion.span>
        </div>
      )}

      {/* jar */}
      <div
        className={`relative mt-2 flex flex-1 touch-none items-start justify-center select-none ${hammerOn ? "cursor-crosshair" : "cursor-pointer"}`}
        onPointerDown={(e) => {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          sfx.unlock();
          aim(e.clientX);
        }}
        onPointerMove={(e) => aim(e.clientX)}
        onPointerUp={(e) => {
          if (g.current.hammer) return smashAt(e.clientX, e.clientY);
          aim(e.clientX);
          drop();
        }}
      >
        <div ref={boxRef} className="relative w-full" style={{ aspectRatio: `${aspect}`, maxWidth: `min(100%, ${(70 * aspect).toFixed(1)}dvh)` }}>
          <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
          <AnimatePresence>
            {danger && status === "play" && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute top-[13%] left-1/2 -translate-x-1/2 rounded-full bg-rose-500 px-3 py-0.5 text-xs font-bold text-white shadow-lg ring-2 ring-white"
              >
                Too high!
              </motion.div>
            )}
            {hammerOn && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute bottom-[8%] left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold whitespace-nowrap text-[#5a3200] shadow-lg ring-2 ring-white"
              >
                Tap a piece to smash it
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* boosters + drops */}
      <div className="mt-2 grid grid-cols-4 gap-2">
        <Booster label="Hammer" count={hammers} active={hammerOn} onClick={toggleHammer} disabled={status !== "play" || (hammers <= 0 && !hammerOn)} hue="from-amber-300 to-orange-400">
          <HammerIcon />
        </Booster>
        <Booster label="Swap" count={swaps} onClick={swap} disabled={status !== "play" || swaps <= 0 || hammerOn} hue="from-sky-300 to-indigo-400">
          <SwapIcon />
        </Booster>
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white/85 px-1 py-1 text-center shadow-[0_4px_0_rgba(120,60,160,0.22)] ring-2 ring-white">
          <div className={`font-display text-xl leading-6 font-bold tabular-nums ${left !== null && left <= 10 ? "text-rose-500" : "text-[#4a2a6a]"}`}>{level ? left : used}</div>
          <div className="text-[10px] font-bold tracking-wide text-[#9a7cb8] uppercase">{level ? "drops left" : "drops"}</div>
        </div>
        <button
          type="button"
          onClick={restart}
          className="flex flex-col items-center justify-center rounded-2xl bg-white/85 py-1 text-[#4a2a6a] shadow-[0_4px_0_rgba(120,60,160,0.22)] ring-2 ring-white transition active:translate-y-0.5 active:shadow-none"
        >
          <IconRestart width={20} height={20} />
          <span className="text-[10px] font-bold tracking-wide text-[#9a7cb8] uppercase">Restart</span>
        </button>
      </div>
      {level && (
        <div className="mt-2 flex items-center justify-center gap-1 text-xs font-semibold text-[#6b4a8a]">
          <GStar filled size={13} />
          <GStar filled size={13} />
          <GStar filled size={13} />
          <span className="ml-1">win within {level.par3} drops</span>
        </div>
      )}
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

function ChunkyButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-b from-white to-[#f3e8ff] text-[#6b3fa0] shadow-[0_4px_0_rgba(120,60,160,0.3)] ring-2 ring-white transition active:translate-y-1 active:shadow-none"
    >
      {children}
    </button>
  );
}

function Booster({
  label,
  count,
  active,
  disabled,
  hue,
  onClick,
  children,
}: {
  label: string;
  count: number;
  active?: boolean;
  disabled?: boolean;
  hue: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={`${label} (${count} left)`}
      className={`relative flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b py-1 text-white shadow-[0_4px_0_rgba(90,40,120,0.35)] ring-2 transition active:translate-y-1 active:shadow-none disabled:opacity-45 disabled:grayscale-[0.4] ${hue} ${
        active ? "animate-pulse ring-yellow-200" : "ring-white"
      }`}
    >
      {children}
      <span className="text-[10px] font-black tracking-wide uppercase drop-shadow">{active ? "Cancel" : label}</span>
      <span className="absolute -top-2 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-rose-500 px-1 text-[11px] font-black text-white ring-2 ring-white">{count}</span>
    </button>
  );
}

function HammerIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden>
      <rect x="10.6" y="9" width="2.8" height="12.5" rx="1.2" fill="#8a4b1f" stroke="#5a2f10" strokeWidth="1" transform="rotate(-35 12 12)" />
      <rect x="5" y="3.5" width="12" height="6.5" rx="2" fill="#f1f5f9" stroke="#475569" strokeWidth="1.3" transform="rotate(-35 12 12)" />
    </svg>
  );
}

function SwapIcon() {
  return (
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8h13l-3.5-3.5" />
      <path d="M20 16H7l3.5 3.5" />
    </svg>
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
