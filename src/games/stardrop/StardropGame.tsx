"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ACCENTS } from "@/components/game/accents";
import { BoardFit, GameShell, ResultSheet, SheetButton, ShellButton, ShellMeter, ShellStar, StatChip } from "@/components/game/GameShell";
import { IconGrid, IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { sfx } from "./audio";
import { type Goal, HAMMERS, type Level, SWAPS } from "./levels-def";
import { JAR_H, nextTier, rng, TIERS, World } from "./physics";
import { SPRITES, spriteUrl, VB } from "./sprites";
import { PADB, PADT, PADX, Renderer, toWorld } from "./renderer";

const ZEN_KEY = "oolo.stardrop.zen.best";
const ZEN_WIDTH = 420;

interface Props {
  /** null plays endless Zen mode. */
  level: Level | null;
  total: number;
  bestDrops?: number;
  bestStars: number;
  muted: boolean;
  onToggleMute: () => void;
  onLevels: () => void;
  onNext: () => void;
  onWin: (stars: number, drops: number) => void;
}

type Status = "play" | "won" | "lost";

const plural = (n: string) => (/(o|sh)$/.test(n) ? `${n}es` : `${n}s`);

export function goalText(g: Goal): string {
  if (g.kind === "score") return `Score ${g.value}`;
  const n = TIERS[g.tier].name;
  return g.count > 1 ? `Make ${g.count} ${plural(n)}` : `Make a ${n}`;
}

export default function StardropGame({ level, total, bestDrops, bestStars, muted, onToggleMute, onLevels, onNext, onWin }: Props) {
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
    const min = level?.minSpawn ?? 0;
    st.cur = nextTier(st.pieces, Math.min(max, min + 2), min);
    st.next = nextTier(st.pieces, max, min);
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
      // The shell sizes the jar after the first layout; skip the zero-size pass.
      if (r.width < 1 || r.height < 1) return;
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
        if (!sfx.muted && navigator.vibrate) navigator.vibrate(w.events.some((e) => e.tier >= 10) ? 25 : 8);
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
    st.next = nextTier(st.pieces, level?.maxSpawn ?? 4, level?.minSpawn ?? 0);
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

  const won = status === "won";
  const stars = won && level ? (used <= level.par3 ? 3 : used <= level.par2 ? 2 : 1) : 0;
  const isLast = !!level && level.id >= total;
  const resultTitle = !level ? "The basket is full" : won ? (isLast ? "Harvest complete!" : stars === 3 ? "Perfect!" : "Yummy!") : lostWhy === "overflow" ? "The jar overflowed" : "Out of drops";
  const bestNow = bestDrops !== undefined ? Math.min(bestDrops, won ? used : bestDrops) : won ? used : undefined;

  return (
    <GameShell
      aspect={aspect}
      style={ACCENTS.stardrop}
      game="Veggie Drop"
      eyebrow={level ? `Level ${level.id} of ${total}` : "Zen mode"}
      title={level ? level.name : "Endless garden"}
      tag={level?.difficulty}
      tip={
        level ? (
          <>
            <b className="font-semibold text-(--g-accent)">{goalText(level.goal)}</b> in {level.drops} drops · 3 stars within {level.par3}
            {bestStars > 0 && <> · best {"★".repeat(bestStars)}</>}
          </>
        ) : (
          <>No goals, no limit. Best score {zenBest}.</>
        )
      }
      stats={
        <>
          <StatChip label="Score" bump={score}>
            {score}
          </StatChip>
          <StatChip label={level ? "Left" : "Drops"}>
            <span className={left !== null && left <= 10 ? "text-(--g-danger)" : ""}>{level ? left : used}</span>
          </StatChip>
          <StatChip label="Next">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={`${next}-${used}-${swaps}`}
                className="grid translate-y-[3px]"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.3, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 20 }}
              >
                <TierIcon tier={next} size={19} />
              </motion.span>
            </AnimatePresence>
          </StatChip>
        </>
      }
      meter={
        <div className="flex flex-col gap-2">
          {goal && (
            <ShellMeter
              label="Goal"
              end={
                <span className="text-[13px] font-semibold tabular-nums">
                  {goalNow}/{goalMax}
                </span>
              }
            >
              <div className="h-2 overflow-hidden rounded-full bg-(--g-surface-2)">
                <motion.div
                  className="h-full rounded-full bg-(--g-accent)"
                  initial={{ width: 0 }}
                  animate={{ width: `${(goalNow / goalMax) * 100}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 26 }}
                />
              </div>
            </ShellMeter>
          )}
          <Chain highest={highest} />
        </div>
      }
      controls={
        <>
          <ShellButton icon={<IconGrid />} label="Levels" onClick={onLevels} />
          <ShellButton
            icon={<HammerIcon />}
            label={hammerOn ? "Cancel" : "Hammer"}
            badge={hammers}
            active={hammerOn}
            onClick={toggleHammer}
            disabled={status !== "play" || (hammers <= 0 && !hammerOn)}
          />
          <ShellButton icon={<SwapIcon />} label="Swap" badge={swaps} onClick={swap} disabled={status !== "play" || swaps <= 0 || hammerOn} />
          <ShellButton icon={<IconRestart />} label="Restart" onClick={restart} />
          <ShellButton icon={<IconSound muted={muted} />} label={muted ? "Muted" : "Sound"} onClick={onToggleMute} />
        </>
      }
    >
      <BoardFit aspect={aspect}>
        <div
          className={`relative h-full w-full touch-none select-none ${hammerOn ? "cursor-crosshair" : "cursor-pointer"}`}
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
          <div ref={boxRef} className="relative h-full w-full">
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
      </BoardFit>

      <ResultSheet
        open={status !== "play"}
        tone={won || !level ? "win" : "lose"}
        badge={won ? <ShellStar filled size={34} /> : <IconRestart width={30} height={30} />}
        title={resultTitle}
        stars={won && level ? stars : undefined}
        onStar={() => sfx.click()}
        note={
          level ? (
            won ? (
              <>
                Drops <b className="text-(--g-text) tabular-nums">{used}</b>
                {bestNow !== undefined && (
                  <>
                    {" · "}
                    {bestDrops === undefined || used < bestDrops ? (
                      "New best!"
                    ) : (
                      <>
                        Best <b className="text-(--g-text) tabular-nums">{bestNow}</b>
                      </>
                    )}
                  </>
                )}
              </>
            ) : lostWhy === "overflow" ? (
              "Keep the pile below the dashed line. Merge small ones early."
            ) : (
              `You need to ${goalText(level.goal).toLowerCase()} within ${level.drops} drops.`
            )
          ) : (
            <>
              Score <b className="text-(--g-text) tabular-nums">{score}</b> · {score >= zenBest ? "New best!" : <>Best <b className="text-(--g-text) tabular-nums">{zenBest}</b></>}
            </>
          )
        }
        actions={
          won && level && !isLast ? (
            <>
              <SheetButton icon={<IconRestart />} onClick={restart}>
                Replay
              </SheetButton>
              <SheetButton onClick={onNext} primary>
                Next level
              </SheetButton>
            </>
          ) : (
            <>
              <SheetButton icon={<IconGrid />} onClick={onLevels}>
                Levels
              </SheetButton>
              <SheetButton icon={<IconRestart />} onClick={restart} primary>
                {won || !level ? "Play again" : "Try again"}
              </SheetButton>
            </>
          )
        }
      />
    </GameShell>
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
    <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#f2652e" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 8h13l-3.5-3.5" />
      <path d="M20 16H7l3.5 3.5" />
    </svg>
  );
}

/** A veggie as a small image, sized so its round body is `size` px across (leaves may poke out). */
export function TierIcon({ tier, size, dim = false }: { tier: number; size: number; dim?: boolean }) {
  const sp = SPRITES[tier];
  const f = size / (2 * sp.R);
  return (
    <span
      role="img"
      aria-label={TIERS[tier].name}
      className="relative inline-block shrink-0"
      style={{ width: size, height: size, opacity: dim ? 0.3 : 1, filter: dim ? "grayscale(0.7)" : undefined, transition: "opacity .3s, filter .3s" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- inline SVG data URL, nothing to optimise */}
      <img
        src={spriteUrl(tier)}
        alt=""
        draggable={false}
        className="pointer-events-none absolute max-w-none select-none"
        style={{ left: size / 2 + (VB.x - sp.cx) * f, top: size / 2 + (VB.y - sp.cy) * f, width: VB.w * f, height: VB.h * f }}
      />
    </span>
  );
}

/** The full growth chain, lit up to the biggest veggie made so far. */
export function Chain({ highest }: { highest: number }) {
  return (
    <div className="flex items-end justify-between gap-px rounded-2xl bg-(--g-surface) px-2.5 pt-2 pb-1.5 ring-1 ring-(--g-line)">
      {TIERS.map((t, i) => (
        <div key={t.name} className="flex min-w-0 flex-1 justify-center" title={t.name}>
          <TierIcon tier={i} size={Math.round(11 + i * 0.6)} dim={i > Math.max(highest, 4)} />
        </div>
      ))}
    </div>
  );
}
