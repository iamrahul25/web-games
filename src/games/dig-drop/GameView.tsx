"use client";

import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconBack, IconBulb, IconRestart, IconSound, Star } from "@/components/icons";
import { buzz, sfx } from "./audio";
import { BALL_COLORS, FLOOR_Y, WORLD_H, WORLD_W } from "./engine/constants";
import { Game, starsFor } from "./engine/game";
import type { LevelDef, Point } from "./engine/types";
import { Renderer } from "./renderer";

const DIFF_COLORS: Record<LevelDef["difficulty"], string> = {
  "Very Easy": "bg-emerald-400/20 text-emerald-200 ring-emerald-300/30",
  Easy: "bg-lime-400/20 text-lime-200 ring-lime-300/30",
  Medium: "bg-amber-400/20 text-amber-200 ring-amber-300/30",
  Hard: "bg-orange-500/20 text-orange-200 ring-orange-300/30",
  "Very Hard": "bg-rose-500/20 text-rose-200 ring-rose-300/30",
  Insane: "bg-fuchsia-500/25 text-fuchsia-200 ring-fuchsia-300/40",
  Master: "bg-gradient-to-r from-fuchsia-500/30 to-violet-500/30 text-violet-100 ring-violet-300/50",
};

export { DIFF_COLORS };

interface Props {
  level: LevelDef;
  total: number;
  bestStars: number;
  muted: boolean;
  onToggleMute: () => void;
  onExit: () => void;
  onNext: () => void;
  onWin: (stars: number) => void;
  /** Remounts this view (the parent bumps its key). */
  onRestart: (withHint: boolean) => void;
  attempt: number;
  startWithHint: boolean;
}

export default function GameView({ level, total, bestStars, muted, onToggleMute, onExit, onNext, onWin, onRestart, attempt, startWithHint }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const meterRef = useRef<HTMLDivElement>(null);
  const [game] = useState(() => new Game(level));
  // best result before this attempt (the prop updates as soon as we win)
  const [prevBest] = useState(bestStars);
  const gameRef = useRef<Game>(game);
  const rendererRef = useRef<Renderer | null>(null);
  const pointerRef = useRef<{ p: Point | null; down: boolean; last: Point | null }>({ p: null, down: false, last: null });
  const hintRef = useRef<{ start: number } | null>(startWithHint ? { start: -1 } : null);
  const dugRef = useRef(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const onWinRef = useRef(onWin);
  useEffect(() => {
    onWinRef.current = onWin;
  }, [onWin]);
  const [board, setBoard] = useState({ w: 0, h: 0 });

  // Fit a 9:16 board into whatever space is left under the HUD.
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const ro = new ResizeObserver(() => {
      const r = area.getBoundingClientRect();
      const w = Math.floor(Math.min(r.width, (r.height * WORLD_W) / WORLD_H));
      setBoard({ w, h: Math.floor((w * WORLD_H) / WORLD_W) });
    });
    ro.observe(area);
    return () => ro.disconnect();
  }, []);

  const [status, setStatus] = useState<"playing" | "won" | "lost">("playing");
  const [lostReason, setLostReason] = useState<"wrongJar" | "outOfSand" | null>(null);
  const [stars, setStars] = useState(0);
  const [liveStars, setLiveStars] = useState(3);
  const [showTip, setShowTip] = useState(!startWithHint);
  const [hintOn, setHintOn] = useState(startWithHint);
  // where the 3-star and 2-star thresholds sit on the "sand left" meter
  const marks = [1 - (game.optimal * 1.15) / game.budget, 1 - (game.optimal * 1.5) / game.budget];
  const shake = useAnimationControls();

  const restart = useCallback(() => {
    sfx.click();
    onRestart(false);
  }, [onRestart]);

  const showHint = useCallback(() => {
    sfx.click();
    hintRef.current = { start: performance.now() };
    setHintOn(true);
  }, []);

  // Tip toast, plus an automatic hint on level 1 if the player hesitates
  useEffect(() => {
    const t = setTimeout(() => setShowTip(false), 3800);
    const auto =
      level.id === 1 && attempt === 0
        ? setTimeout(() => {
            if (!dugRef.current && !hintRef.current) {
              hintRef.current = { start: performance.now() };
              setHintOn(true);
            }
          }, 2200)
        : undefined;
    return () => {
      clearTimeout(t);
      if (auto) clearTimeout(auto);
    };
  }, [level.id, attempt]);

  // Renderer + resize
  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return;
    const renderer = new Renderer(canvas);
    rendererRef.current = renderer;
    renderer.setGame(gameRef.current);
    const ro = new ResizeObserver(() => {
      const r = canvas.getBoundingClientRect();
      renderer.resize(r.width, r.height, Math.min(2, window.devicePixelRatio || 1));
    });
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  // Main loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let shownStars = 3;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const game = gameRef.current;
      const renderer = rendererRef.current;
      if (game && renderer) {
        game.update(dt);
        for (const e of game.drainEvents()) {
          if (e.type === "dig") {
            renderer.dust(e.x, e.y);
            sfx.dig(e.amount);
          } else if (e.type === "capture") {
            const jar = game.jars[e.jar];
            if (e.correct) {
              sfx.plink(e.combo);
              buzz(6);
              renderer.burst(jar.x, FLOOR_Y + 6, BALL_COLORS[e.color].light, 6, 70);
            } else {
              sfx.wrong();
              buzz([70, 40, 70]);
              renderer.burst(jar.x, FLOOR_Y + 6, "#ef4444", 16, 120);
              void shake.start({ x: [0, -10, 10, -8, 8, -4, 4, 0], transition: { duration: 0.5 } });
            }
          } else if (e.type === "jarFull") {
            sfx.jarFull();
            renderer.burst(game.jars[e.jar].x, FLOOR_Y + 30, "#bbf7d0", 22, 140, 120);
          } else if (e.type === "won") {
            setStars(e.stars);
            setStatus("won");
            onWinRef.current(e.stars);
            renderer.confetti();
            sfx.win();
            buzz([20, 40, 20, 40, 60]);
          } else if (e.type === "lost") {
            setLostReason(e.reason);
            setStatus("lost");
            if (e.reason === "outOfSand") sfx.lose();
          }
        }
        const frac = game.remaining / game.budget;
        if (meterRef.current) meterRef.current.style.transform = `scaleX(${frac})`;
        const ls = starsFor(game.used, game.optimal);
        if (ls !== shownStars) {
          shownStars = ls;
          setLiveStars(ls);
        }
        const hint = hintRef.current;
        let hintState: { strokes: Point[][]; t: number } | null = null;
        if (hint) {
          if (hint.start < 0) hint.start = now + 300; // queued before the first frame
          const t = Math.max(0, (now - hint.start) / 1000);
          const dur = game.level.solution.length * 0.85 + 2.6;
          if (t > dur) {
            hintRef.current = null;
            setHintOn(false);
          } else hintState = { strokes: game.level.solution, t };
        }
        const ptr = pointerRef.current;
        renderer.draw(game, dt, { hint: hintState, pointer: ptr.p, digging: ptr.down });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [shake]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "r" || e.key === "R") restart();
      else if (e.key === "h" || e.key === "H") showHint();
      else if (e.key === "Escape") onExit();
      else if (e.key === "Enter" && status === "won") onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [restart, showHint, onExit, onNext, status]);

  const toWorld = (e: React.PointerEvent): Point => {
    const r = canvasRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * WORLD_W, ((e.clientY - r.top) / r.height) * WORLD_H];
  };

  const onDown = (e: React.PointerEvent) => {
    sfx.unlock();
    const game = gameRef.current;
    if (!game || game.status !== "playing") return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const p = toWorld(e);
    pointerRef.current = { p, down: true, last: p };
    dugRef.current = true;
    if (hintRef.current) {
      hintRef.current = null;
      setHintOn(false);
    }
    setShowTip(false);
    game.dig(p[0], p[1], p[0], p[1]);
  };
  const onMove = (e: React.PointerEvent) => {
    const p = toWorld(e);
    const st = pointerRef.current;
    st.p = p;
    if (!st.down || !st.last) return;
    gameRef.current?.dig(st.last[0], st.last[1], p[0], p[1]);
    st.last = p;
  };
  const onUp = () => {
    pointerRef.current.down = false;
    pointerRef.current.last = null;
  };
  const onLeave = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse") pointerRef.current.p = null;
    onUp();
  };

  const isLast = level.id >= total;

  return (
    <div className="flex h-full w-full flex-col items-center">
      {/* HUD */}
      <div className="flex w-full min-w-0 items-center gap-2 px-3 pt-3" style={{ maxWidth: board.w ? board.w + 24 : 420 }}>
        <HudButton label="Back to levels" onClick={onExit}>
          <IconBack />
        </HudButton>
        <div className="min-w-0 flex-1 text-center">
          <div className="font-display truncate text-lg leading-tight font-semibold text-white">
            <span className="text-white/50">{level.id}.</span> {level.name}
          </div>
          <span className={`mt-0.5 inline-block rounded-full px-2 py-px text-[11px] font-semibold ring-1 ${DIFF_COLORS[level.difficulty]}`}>
            {level.difficulty}
          </span>
        </div>
        <HudButton label="Show hint (H)" onClick={showHint} active={hintOn}>
          <IconBulb />
        </HudButton>
        <HudButton label="Restart (R)" onClick={restart}>
          <IconRestart />
        </HudButton>
        <HudButton label={muted ? "Unmute" : "Mute"} onClick={onToggleMute}>
          <IconSound muted={muted} />
        </HudButton>
      </div>

      {/* Sand meter */}
      <div className="mt-2.5 flex w-full items-center gap-2 px-3" style={{ maxWidth: board.w ? board.w + 24 : 420 }}>
        <div className="relative h-3.5 flex-1 overflow-hidden rounded-full bg-black/40 ring-1 ring-white/10">
          <div
            ref={meterRef}
            className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-amber-500 via-amber-300 to-yellow-200 transition-transform duration-100"
          />
          {marks.map((m, i) => (
            <div key={i} className="absolute top-0 h-full w-0.5 bg-black/40" style={{ left: `${Math.max(0, m) * 100}%` }} />
          ))}
        </div>
        <div className="flex shrink-0 items-center" aria-label={`${liveStars} stars if you finish now`}>
          {[0, 1, 2].map((i) => (
            <motion.div key={i} animate={{ scale: i < liveStars ? 1 : 0.8, opacity: i < liveStars ? 1 : 0.5 }}>
              <Star filled={i < liveStars} size={18} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Board */}
      <div className="mt-3 w-full min-h-0 flex-1 px-3 pb-3">
        <div ref={areaRef} className="flex h-full w-full items-start justify-center">
        <motion.div
          ref={boxRef}
          animate={shake}
          style={{ width: board.w, height: board.h }}
          className="relative overflow-hidden rounded-[28px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-4 ring-amber-900/40"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full cursor-none touch-none select-none"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerLeave={onLeave}
          />

          <AnimatePresence>
            {showTip && status === "playing" && (
              <motion.div
                key={`tip-${level.id}-${attempt}`}
                initial={{ y: -30, opacity: 0, scale: 0.95 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 22 }}
                className="pointer-events-none absolute inset-x-4 top-4 rounded-2xl bg-stone-900/80 p-3 text-center shadow-xl ring-1 ring-white/10 backdrop-blur"
              >
                <div className="font-display text-base font-semibold text-amber-200">
                  Level {level.id}: {level.name}
                </div>
                <div className="mt-1 text-sm leading-snug text-stone-200">{level.tip}</div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {status === "won" && (
              <Overlay key="won">
                <motion.div
                  initial={{ scale: 0.6, rotate: -6, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.25 }}
                  className="font-display text-4xl font-bold text-white drop-shadow"
                >
                  {stars === 3 ? "Perfect!" : stars === 2 ? "Great job!" : "Solved!"}
                </motion.div>
                <div className="mt-4 flex items-end gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      initial={{ scale: 0, rotate: -90 }}
                      animate={{ scale: i === 1 ? 1.25 : 1, rotate: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 12, delay: 0.55 + i * 0.28 }}
                      onAnimationStart={() => {
                        if (i < stars) setTimeout(() => sfx.star(i), 550 + i * 280);
                      }}
                      className={i === 1 ? "-mt-4" : ""}
                    >
                      <Star filled={i < stars} size={58} />
                    </motion.div>
                  ))}
                </div>
                <p className="mt-3 text-sm text-stone-300">
                  {stars < 3 ? "Dig less sand to earn more stars." : prevBest >= 3 ? "Flawless again." : "Master digger!"}
                </p>
                <div className="mt-6 flex w-full max-w-60 flex-col gap-2.5">
                  {!isLast ? (
                    <BigButton onClick={onNext} primary>
                      Next level
                    </BigButton>
                  ) : (
                    <div className="rounded-2xl bg-amber-400/15 p-3 text-center text-sm text-amber-100 ring-1 ring-amber-300/30">
                      You beat every level! More levels and games are coming soon.
                    </div>
                  )}
                  <div className="flex gap-2.5">
                    <BigButton onClick={restart}>Replay</BigButton>
                    <BigButton onClick={onExit}>Levels</BigButton>
                  </div>
                </div>
              </Overlay>
            )}
            {status === "lost" && (
              <Overlay key="lost">
                <motion.div
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 14 }}
                  className="grid h-20 w-20 place-items-center rounded-full bg-rose-500/90 text-5xl text-white shadow-lg shadow-rose-900/60"
                >
                  {lostReason === "wrongJar" ? "✕" : "⛏"}
                </motion.div>
                <div className="font-display mt-4 text-3xl font-bold text-white">
                  {lostReason === "wrongJar" ? "Wrong jar!" : "Out of sand power"}
                </div>
                <p className="mt-2 max-w-64 text-center text-sm text-stone-300">
                  {lostReason === "wrongJar"
                    ? "A ball landed in the wrong colour. Keep paths apart, and think about the order you dig in."
                    : "Your shovel is empty. Try a shorter route, and share paths between the same colours."}
                </p>
                <div className="mt-6 flex w-full max-w-60 flex-col gap-2.5">
                  <BigButton onClick={restart} primary>
                    Try again
                  </BigButton>
                  <BigButton
                    onClick={() => {
                      sfx.click();
                      onRestart(true);
                    }}
                  >
                    Try with a hint
                  </BigButton>
                </div>
              </Overlay>
            )}
          </AnimatePresence>
        </motion.div>
        </div>
      </div>
    </div>
  );
}

function HudButton({ children, label, onClick, active }: { children: React.ReactNode; label: string; onClick: () => void; active?: boolean }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      whileHover={{ y: -2 }}
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-lg ring-1 transition-colors ${
        active ? "bg-amber-400 text-stone-900 ring-amber-200" : "bg-white/10 ring-white/15 hover:bg-white/20"
      }`}
    >
      {children}
    </motion.button>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { delay: 0.35 } }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/70 p-6 backdrop-blur-[3px]"
    >
      {children}
    </motion.div>
  );
}

function BigButton({ children, onClick, primary }: { children: React.ReactNode; onClick: () => void; primary?: boolean }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.03 }}
      onClick={onClick}
      className={`font-display flex-1 rounded-2xl px-5 py-3 text-lg font-semibold shadow-lg transition-colors ${
        primary
          ? "bg-gradient-to-b from-amber-300 to-amber-500 text-stone-900 shadow-amber-900/40 ring-1 ring-amber-200"
          : "bg-white/10 text-white ring-1 ring-white/15 hover:bg-white/20"
      }`}
    >
      {children}
    </motion.button>
  );
}
