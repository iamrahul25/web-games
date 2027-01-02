"use client";

import { motion, useAnimationControls } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconBulb, IconGrid, IconRestart, IconSound } from "@/components/icons";
import { GameShell, ResultSheet, SheetButton, ShellButton, ShellMeter, ShellStar, StatChip } from "@/components/game/GameShell";
import { buzz, sfx } from "./audio";
import { BALL_COLORS, FLOOR_Y, WORLD_H, WORLD_W } from "./engine/constants";
import { Game, starsFor } from "./engine/game";
import type { LevelDef, Point } from "./engine/types";
import { Renderer } from "./renderer";
import { DIG_DROP_ACCENT } from "./theme";
import { levelFail } from "@/lib/telemetry";

interface Props {
  level: LevelDef;
  total: number;
  bestStars: number;
  muted: boolean;
  /** True while the level popup is open: keyboard shortcuts pause. */
  paused: boolean;
  onToggleMute: () => void;
  onLevels: () => void;
  onNext: () => void;
  onWin: (stars: number) => void;
  /** Remounts this view (the parent bumps its key). */
  onRestart: (withHint: boolean) => void;
  attempt: number;
  startWithHint: boolean;
}

function sortedCount(game: Game): number {
  return game.jars.reduce((n, j) => n + j.balls.filter((b) => b.color === j.color).length, 0);
}

export default function GameView({ level, total, bestStars, muted, paused, onToggleMute, onLevels, onNext, onWin, onRestart, attempt, startWithHint }: Props) {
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
  const ballTotal = game.jars.reduce((n, j) => n + j.expected, 0);

  // Fit the 9:16 board into whatever space is left between the header and the controls.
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
  const [resultOpen, setResultOpen] = useState(false);
  const [lostReason, setLostReason] = useState<"wrongJar" | "outOfSand" | null>(null);
  const [stars, setStars] = useState(0);
  const [liveStars, setLiveStars] = useState(3);
  const [sorted, setSorted] = useState(0);
  const [hintOn, setHintOn] = useState(startWithHint);
  /** The sand budget has run out (the level may still finish if balls are rolling). */
  const [empty, setEmpty] = useState(false);
  // where the 3-star and 2-star thresholds sit on the "sand left" meter
  const marks = [1 - (game.optimal * 1.15) / game.budget, 1 - (game.optimal * 1.5) / game.budget];
  const shake = useAnimationControls();

  // Let the last ball land and the confetti start before the result popup covers the board.
  useEffect(() => {
    if (status === "playing") return;
    // Out of sand: the engine already waited about a second for the balls to settle, so show it promptly.
    const t = setTimeout(() => setResultOpen(true), status === "won" ? 900 : lostReason === "outOfSand" ? 300 : 650);
    return () => clearTimeout(t);
  }, [status, lostReason]);

  const restart = useCallback(() => {
    sfx.click();
    onRestart(false);
  }, [onRestart]);

  const showHint = useCallback(() => {
    sfx.click();
    hintRef.current = { start: performance.now() };
    setHintOn(true);
  }, []);

  // Automatic hint on level 1 if the player hesitates
  useEffect(() => {
    if (level.id !== 1 || attempt !== 0) return;
    const auto = setTimeout(() => {
      if (!dugRef.current && !hintRef.current) {
        hintRef.current = { start: performance.now() };
        setHintOn(true);
      }
    }, 2200);
    return () => clearTimeout(auto);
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
    const rebuild = () => renderer.rebuild();
    canvas.addEventListener("contextrestored", rebuild);
    return () => {
      ro.disconnect();
      canvas.removeEventListener("contextrestored", rebuild);
    };
  }, []);

  // Main loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let shownStars = 3;
    let emptyShown = false;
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
            setSorted(sortedCount(game));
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
            levelFail("dig-drop", game.level.id, e.reason === "wrongJar" ? "wrong_jar" : "out_of_sand");
            setStatus("lost");
            if (e.reason === "outOfSand") sfx.lose();
          }
        }
        const frac = game.remaining / game.budget;
        if (frac <= 0 && !emptyShown) {
          emptyShown = true;
          setEmpty(true);
        }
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
    if (paused) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "r" || e.key === "R") restart();
      else if ((e.key === "h" || e.key === "H") && status === "playing") showHint();
      else if (e.key === "l" || e.key === "L" || (e.key === "Escape" && !resultOpen)) onLevels();
      else if (e.key === "Enter" && status === "won" && level.id < total) onNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [paused, restart, showHint, onLevels, onNext, status, resultOpen, level.id, total]);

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
    <GameShell
      aspect={WORLD_W / WORLD_H}
      style={DIG_DROP_ACCENT}
      game="Dig & Drop"
      eyebrow={`Level ${level.id} of ${total}`}
      title={level.name}
      tag={level.difficulty}
      tip={level.tip}
      stats={
        <>
          <StatChip label="Sorted" bump={sorted}>
            {sorted}
            <span className="text-[13px] font-semibold text-(--g-muted)">/{ballTotal}</span>
          </StatChip>
          <StatChip label="Best">
            <span className="flex gap-px" aria-label={`${bestStars} of 3 stars`}>
              {[0, 1, 2].map((i) => (
                <ShellStar key={i} filled={i < bestStars} size={16} />
              ))}
            </span>
          </StatChip>
        </>
      }
      meter={
        <ShellMeter
          label={empty ? "Empty" : "Sand"}
          alert={empty && status === "playing"}
          end={
            <span className="flex" aria-label={`${liveStars} stars if you finish now`}>
              {[0, 1, 2].map((i) => (
                <motion.span key={i} animate={{ scale: i < liveStars ? 1 : 0.82 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                  <ShellStar filled={i < liveStars} size={16} />
                </motion.span>
              ))}
            </span>
          }
        >
          <div className="relative h-2 overflow-hidden rounded-full bg-(--g-surface-2)" title="Sand left. Stay right of the marks for more stars.">
            <div ref={meterRef} className="absolute inset-0 origin-left rounded-full bg-(--g-accent) transition-transform duration-100" />
            {marks.map((m, i) => (
              <div key={i} className="absolute top-0 h-full w-0.5 bg-(--g-surface)" style={{ left: `${Math.max(0, m) * 100}%` }} />
            ))}
          </div>
        </ShellMeter>
      }
      controls={
        <>
          <ShellButton icon={<IconGrid />} label="Levels" title="Levels (L)" onClick={onLevels} />
          <ShellButton icon={<IconRestart />} label="Restart" title="Restart (R)" onClick={restart} />
          <ShellButton icon={<IconBulb />} label="Hint" title="Hint (H)" onClick={showHint} active={hintOn} disabled={status !== "playing"} />
          <ShellButton icon={<IconSound muted={muted} />} label={muted ? "Muted" : "Sound"} onClick={onToggleMute} />
        </>
      }
    >
      {/* Board */}
      <div ref={areaRef} className="flex h-full w-full items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
        >
          <motion.div
            ref={boxRef}
            animate={shake}
            style={{ width: board.w, height: board.h }}
            className="relative overflow-hidden shadow-(--g-shadow) ring-1 ring-(--g-line)"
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
          </motion.div>
        </motion.div>
      </div>

      <ResultSheet
        open={resultOpen && status === "won"}
        tone="win"
        badge={<ShellStar filled size={34} />}
        title={stars === 3 ? "Perfect!" : stars === 2 ? "Great job!" : "Solved!"}
        stars={stars}
        onStar={(i) => sfx.star(i)}
        note={
          isLast
            ? "You beat every level! More levels are coming soon."
            : stars < 3
              ? "Dig less sand to earn more stars."
              : prevBest >= 3
                ? "Flawless again."
                : "Master digger!"
        }
        actions={
          <>
            <SheetButton onClick={restart}>Replay</SheetButton>
            {isLast ? (
              <SheetButton onClick={onLevels} primary>
                Levels
              </SheetButton>
            ) : (
              <SheetButton onClick={onNext} primary>
                Next level
              </SheetButton>
            )}
          </>
        }
      />
      <ResultSheet
        open={resultOpen && status === "lost"}
        tone="lose"
        badge={lostReason === "wrongJar" ? "✕" : "⛏"}
        title={lostReason === "wrongJar" ? "Wrong jar!" : "Out of sand"}
        note={
          lostReason === "wrongJar"
            ? "A ball landed in the wrong colour. Keep paths apart, and think about the order you dig in."
            : "Your shovel is empty. Try a shorter route, and share paths between the same colours."
        }
        actions={
          <>
            <SheetButton
              icon={<IconBulb />}
              onClick={() => {
                sfx.click();
                onRestart(true);
              }}
            >
              Try with a hint
            </SheetButton>
            <SheetButton icon={<IconRestart />} onClick={restart} primary>
              Try again
            </SheetButton>
          </>
        }
      />
    </GameShell>
  );
}
