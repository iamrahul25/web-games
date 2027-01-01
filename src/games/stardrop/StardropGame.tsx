"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { ACCENTS } from "@/components/game/accents";
import { BoardFit, GameShell, ResultSheet, SheetButton, ShellButton, ShellStar, StatChip } from "@/components/game/GameShell";
import { IconRestart, IconSound } from "@/components/icons";
import { track } from "@/lib/analytics";
import { boosterUsed, levelStart, scoreEnd } from "@/lib/telemetry";
import { sfx } from "./audio";
import { JAR_H, nextTier, rng, TIERS, World } from "./physics";
import { forgetRun, keepRun, keptRun } from "./run";
import { loadScores, makeScoreCard, type ScoreEntry, saveScore, shareScore } from "./share";
import { SPRITES, spriteUrl, VB } from "./sprites";
import { PADB, PADT, PADX, Renderer, toWorld } from "./renderer";

/** Power-ups per run. */
const HAMMERS = 10;
const SWAPS = 3;
const WIDTH = 420;
const MAX_SPAWN = 4;

interface Props {
  muted: boolean;
  onToggleMute: () => void;
}

type Status = "play" | "over";

/** Endless: keep dropping until a veggie sits above the line, then chase the high score. */
export default function StardropGame({ muted, onToggleMute }: Props) {
  const width = WIDTH;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const cardRef = useRef<Promise<Blob | null> | null>(null);
  const [runId, setRunId] = useState(0);

  // HUD state (updated on events, not every frame)
  const [score, setScore] = useState(0);
  const [highest, setHighest] = useState(0);
  const [used, setUsed] = useState(0);
  const [next, setNext] = useState(0);
  const [status, setStatus] = useState<Status>("play");
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [runAt, setRunAt] = useState(0);
  const [shareMsg, setShareMsg] = useState("");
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
    status: "play" as Status | "ending",
    endAt: 0,
    warned: false,
    hammer: false,
    /** Brought back after the phone closed the page, and not played since. */
    resumed: false,
    /** The page is being left for good, so its run is over. */
    left: false,
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read saved scores once
    setScores(loadScores());
  }, []);
  const best = scores[0]?.score ?? 0;

  // Start / restart a run.
  useEffect(() => {
    const st = g.current;
    const kept = runId === 0 ? keptRun(width) : null;
    st.world = kept?.world ?? new World(width);
    st.pieces = rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
    st.cur = kept?.cur ?? nextTier(st.pieces, 2, 0);
    st.next = kept?.next ?? nextTier(st.pieces, MAX_SPAWN, 0);
    st.resumed = !!kept;
    st.left = false;
    st.aimX = width / 2;
    st.readyAt = 0;
    st.used = kept?.used ?? 0;
    st.status = "play";
    st.endAt = 0;
    st.warned = false;
    st.hammer = false;
    cardRef.current = null;
    setScore(st.world.score);
    setHighest(st.world.highest);
    setUsed(st.used);
    setNext(st.next);
    setStatus("play");
    setShareMsg("");
    setDanger(false);
    setHammers(kept?.hammers ?? HAMMERS);
    setSwaps(kept?.swaps ?? SWAPS);
    setHammerOn(false);
    levelStart("stardrop", 0);

    // Restarted or left before the jar was full: the score so far counts.
    // A run that was brought back but not touched stays where it is instead.
    const { world } = st;
    const bank = () => {
      if (st.world !== world || st.resumed) return;
      forgetRun();
      if (st.status === "over" || !world.score) return;
      setScores(saveScore({ score: world.score, highest: world.highest, at: Date.now() }));
      scoreEnd("stardrop", world.score, { drops: st.used, left: true });
    };
    const leave = () => {
      st.left = true;
      bank();
    };
    const back = () => {
      st.left = false;
    };
    addEventListener("pagehide", leave);
    addEventListener("pageshow", back);
    return () => {
      removeEventListener("pagehide", leave);
      removeEventListener("pageshow", back);
      bank();
    };
  }, [runId, width]);

  // The player switched to another app or tab. The loop below stands still meanwhile; keep the run in case the page is closed.
  useEffect(() => {
    const keep = () => {
      const st = g.current;
      if (!document.hidden || st.left || st.status === "over" || !st.used) return;
      keepRun({ world: st.world.save(), cur: st.cur, next: st.next, used: st.used, hammers, swaps });
    };
    document.addEventListener("visibilitychange", keep);
    return () => document.removeEventListener("visibilitychange", keep);
  }, [hammers, swaps]);

  // Background music while the tab is visible and sound is on.
  useEffect(() => {
    if (muted) return;
    const sync = () => (document.hidden ? sfx.stopMusic() : sfx.startMusic());
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      sfx.stopMusic();
    };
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

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = g.current;
      const w = st.world;
      // The jar freezes once the game is over, so the score on the result sheet is final.
      // It stands still while the player is in another app or tab.
      // It also waits behind the popups of the game bar, which can't freeze it as they do the games in a frame (freeze.ts).
      if (st.status !== "over" && !document.hidden && !canvas.closest("main")?.querySelector("dialog[open]")) w.update(dt);

      if (w.events.length) {
        for (const e of w.events) {
          ren.burst(e);
          sfx.merge(e.tier, e.combo);
        }
        if (!sfx.muted && navigator.vibrate) navigator.vibrate(w.events.some((e) => e.tier >= 10) ? 25 : 8);
        w.events = [];
        setScore(w.score);
        setHighest(w.highest);
      }

      const inDanger = w.danger > 0.25;
      setDanger((d) => (d !== inDanger ? inDanger : d));
      if (inDanger && !st.warned) {
        st.warned = true;
        sfx.warn();
      } else if (!inDanger) st.warned = false;

      if (st.status === "play" && w.danger > 1.8) {
        st.status = "ending";
        st.endAt = now + 700;
        sfx.lose();
      }

      ren.frame(dt, w, {
        aimX: st.aimX,
        cur: st.cur,
        ready: st.status === "play" ? Math.max(0, 1 - (st.readyAt - now) / 450) : 0,
        danger: w.danger,
        playing: st.status === "play" && !st.hammer,
        hammer: st.hammer,
      });

      if (st.status === "ending" && now >= st.endAt) {
        st.status = "over";
        forgetRun();
        const at = Date.now();
        // Freeze the jar as it ended for the share card.
        const snap = document.createElement("canvas");
        snap.width = canvas.width;
        snap.height = canvas.height;
        snap.getContext("2d")?.drawImage(canvas, 0, 0);
        const list = saveScore({ score: w.score, highest: w.highest, at });
        cardRef.current = makeScoreCard(snap, w.score, list[0]?.score ?? w.score, w.highest);
        scoreEnd("stardrop", w.score, { drops: st.used });
        setScore(w.score);
        setHighest(w.highest);
        setScores(list);
        setRunAt(at);
        setStatus("over");
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      ren.dispose();
    };
  }, [width, runId]);

  const drop = () => {
    const st = g.current;
    const now = performance.now();
    if (st.status !== "play" || st.hammer || now < st.readyAt || st.aimX === null) return;
    sfx.unlock();
    st.resumed = false;
    st.world.drop(st.aimX, st.cur);
    st.used++;
    st.cur = st.next;
    st.next = nextTier(st.pieces, MAX_SPAWN, 0);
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
    st.resumed = false;
    st.world.remove(hit.id);
    rendererRef.current?.smash(hit.x, hit.y, hit.tier);
    sfx.merge(Math.max(3, hit.tier), 0);
    if (!sfx.muted && navigator.vibrate) navigator.vibrate(30);
    st.hammer = false;
    setHammerOn(false);
    setHammers((h) => h - 1);
    boosterUsed("stardrop", "hammer");
  };
  const swap = () => {
    const st = g.current;
    if (st.status !== "play" || swaps <= 0 || st.hammer) return;
    sfx.click();
    st.resumed = false;
    [st.cur, st.next] = [st.next, st.cur];
    setNext(st.next);
    setSwaps((n) => n - 1);
    boosterUsed("stardrop", "swap");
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
        if (st.status !== "play") return;
        e.preventDefault();
        drop();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const restart = () => {
    sfx.click();
    g.current.resumed = false;
    setRunId((n) => n + 1);
  };

  const share = async () => {
    sfx.click();
    setShareMsg("");
    const card = await (cardRef.current ?? Promise.resolve(null));
    const r = await shareScore(card, score);
    track("score_shared", { game: "stardrop", score, result: r });
    if (r === "saved") setShareMsg("Score card saved and link copied. Paste it anywhere to share.");
  };

  const aspect = (width + PADX * 2) / (JAR_H + PADT + PADB);
  const isBest = status === "over" && scores[0]?.at === runAt;

  return (
    <GameShell
      aspect={aspect}
      style={ACCENTS.stardrop}
      game="Veggie Drop"
      eyebrow="Endless"
      title="Fill the jar"
      tip={<>Merge veggies and fill the jar to the brim. Don&apos;t let one rest above the dotted line.</>}
      stats={
        <>
          <StatChip label="Score" bump={score}>
            {score}
          </StatChip>
          <StatChip label="Best">{Math.max(best, score)}</StatChip>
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
      meter={<Chain highest={highest} />}
      controls={
        <>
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
          className={`stardrop-frame relative h-full w-full touch-none select-none ${hammerOn ? "cursor-crosshair" : "cursor-pointer"}`}
          onPointerDown={(e) => {
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            sfx.unlock();
            if (!muted) sfx.startMusic();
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
        open={status === "over"}
        tone="win"
        badge={<ShellStar filled size={34} />}
        title={isBest ? "New high score!" : "The jar is full"}
        note={
          <>
            Score <b className="text-(--g-text) tabular-nums">{score}</b> in {used} drops
          </>
        }
        extra={<TopScores scores={scores} current={runAt} />}
        actions={
          <>
            <SheetButton icon={<ShareIcon />} onClick={share}>
              Share
            </SheetButton>
            <SheetButton icon={<IconRestart />} onClick={restart} primary>
              Play again
            </SheetButton>
          </>
        }
        footer={shareMsg ? <p className="mt-3 text-[13px] text-(--g-muted)">{shareMsg}</p> : null}
      />
    </GameShell>
  );
}

/** The saved top runs, this run highlighted. */
function TopScores({ scores, current }: { scores: ScoreEntry[]; current: number }) {
  if (!scores.length) return null;
  return (
    <div className="mt-4 w-full rounded-2xl bg-(--g-surface) p-3 text-left ring-1 ring-(--g-line)">
      <div className="mb-1.5 px-1 text-xs font-bold tracking-wide text-(--g-muted) uppercase">Top scores</div>
      <ol className="flex flex-col gap-1">
        {scores.map((s, i) => {
          const me = s.at === current;
          return (
            <li
              key={`${s.at}-${i}`}
              className={`flex items-center gap-3 rounded-xl px-2.5 py-1.5 text-[15px] ${me ? "bg-(--g-accent) font-bold text-(--g-accent-fg)" : ""}`}
            >
              <span className="w-5 text-center font-bold tabular-nums opacity-70">{i + 1}</span>
              <TierIcon tier={s.highest} size={20} />
              <span className="flex-1 truncate">{me ? "This run" : TIERS[s.highest].name}</span>
              <span className="font-bold tabular-nums">{s.score}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v12" />
      <path d="M7.5 7.5 12 3l4.5 4.5" />
      <path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12" />
    </svg>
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

/** The full growth chain in two rows of ten, lit up to the biggest veggie made so far. */
export function Chain({ highest }: { highest: number }) {
  return (
    <div className="grid grid-cols-10 items-center gap-x-1 gap-y-1.5 rounded-2xl bg-(--g-surface) px-2.5 py-2 ring-1 ring-(--g-line)">
      {TIERS.map((t, i) => (
        <div key={t.name} className="flex min-w-0 items-center justify-center" title={t.name}>
          <TierIcon tier={i} size={Math.round(16 + (i % 10) * 0.6)} dim={i > Math.max(highest, 4)} />
        </div>
      ))}
    </div>
  );
}
