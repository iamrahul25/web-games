"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { IconBack, IconLock, IconPlay, IconSound, Star } from "@/components/icons";
import { track } from "@/lib/analytics";
import { loadUnlockAll } from "@/lib/dev-mode";
import { sfx } from "./audio";
import { LEVELS } from "./engine/levels";
import GameView, { DIFF_COLORS } from "./GameView";
import { loadMuted, loadProgress, saveMuted, saveStars, unlockedUpTo, type Progress } from "./progress";

export default function DigDropApp() {
  const [progress, setProgress] = useState<Progress>({ stars: {} });
  const [muted, setMuted] = useState(false);
  const [levelId, setLevelId] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const [devUnlock, setDevUnlock] = useState(false);
  const [attempt, setAttempt] = useState({ n: 0, hint: false });

  useEffect(() => {
    // Browser-only state: read after mount so the server render stays deterministic.
    const p = loadProgress();
    const m = loadMuted();
    sfx.muted = m;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from localStorage once
    setProgress(p);
    setMuted(m);
    setDevUnlock(loadUnlockAll());
    setReady(true);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      sfx.muted = next;
      saveMuted(next);
      if (!next) sfx.click();
      return next;
    });
  }, []);

  const unlocked = unlockedUpTo(progress, LEVELS.length);
  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const level = levelId ? LEVELS.find((l) => l.id === levelId) : null;

  const open = (id: number) => {
    sfx.unlock();
    sfx.click();
    setAttempt({ n: 0, hint: false });
    setLevelId(id);
    track("level_started", { game: "dig-drop", level: id });
  };
  const restart = useCallback(
    (hint: boolean) => {
      track("level_restarted", { game: "dig-drop", level: levelId, hint });
      setAttempt((a) => ({ n: a.n + 1, hint }));
    },
    [levelId],
  );

  return (
    <div className={`relative w-full overflow-hidden ${level ? "h-dvh" : "min-h-dvh"}`}>
      <Backdrop />
      <AnimatePresence mode="wait">
        {level ? (
          <motion.div
            key={`play-${level.id}`}
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ duration: 0.28 }}
            className="relative z-10 h-full"
          >
            <GameView
              key={`${level.id}-${attempt.n}`}
              attempt={attempt.n}
              startWithHint={attempt.hint}
              onRestart={restart}
              level={level}
              total={LEVELS.length}
              bestStars={progress.stars[level.id] ?? 0}
              muted={muted}
              onToggleMute={toggleMute}
              onExit={() => {
                sfx.click();
                setLevelId(null);
              }}
              onNext={() => open(Math.min(LEVELS.length, level.id + 1))}
              onWin={(stars) => {
                track("level_won", { game: "dig-drop", level: level.id, stars });
                setProgress((p) => saveStars(p, level.id, stars));
              }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="menu"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative z-10"
          >
            <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-4 pb-10">
              <div className="flex items-center justify-between">
                <Link
                  href="/"
                  className="flex items-center gap-1 rounded-2xl bg-white/10 py-2 pr-4 pl-2 text-sm font-medium text-white ring-1 ring-white/15 transition hover:bg-white/20"
                >
                  <IconBack /> All games
                </Link>
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20"
                >
                  <IconSound muted={muted} />
                </button>
              </div>

              <div className="mt-8 text-center">
                <motion.div
                  initial={{ scale: 0.8, rotate: -4 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 12 }}
                  className="font-display inline-block bg-gradient-to-b from-amber-100 via-amber-300 to-orange-500 bg-clip-text text-6xl font-bold tracking-tight text-transparent drop-shadow-[0_4px_0_rgba(120,53,15,0.6)] sm:text-7xl"
                >
                  Dig &amp; Drop
                </motion.div>
                <p className="mx-auto mt-3 max-w-md text-stone-300">
                  Dig tunnels through the sand and guide every ball into the jar of its colour. Easy to start, hard to master.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-black/30 px-4 py-1.5 text-sm text-amber-100 ring-1 ring-white/10">
                  <Star filled size={18} /> {totalStars} / {LEVELS.length * 3} stars
                </div>
              </div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => open(unlocked)}
                className="font-display mx-auto mt-7 flex items-center gap-3 rounded-3xl bg-gradient-to-b from-amber-300 to-amber-500 px-8 py-4 text-2xl font-bold text-stone-900 shadow-[0_10px_0_#92400e,0_20px_40px_-10px_rgba(0,0,0,0.7)] ring-1 ring-amber-200 active:translate-y-1 active:shadow-[0_6px_0_#92400e]"
              >
                <IconPlay width={26} height={26} />
                {ready && totalStars > 0 ? `Continue · Level ${unlocked}` : "Play"}
              </motion.button>

              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-5">
                {LEVELS.map((l, i) => {
                  const locked = !devUnlock && l.id > unlocked;
                  const s = progress.stars[l.id] ?? 0;
                  return (
                    <motion.button
                      key={l.id}
                      type="button"
                      disabled={locked}
                      initial={{ opacity: 0, y: 24, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ delay: 0.05 * i, type: "spring", stiffness: 260, damping: 20 }}
                      whileHover={locked ? undefined : { y: -4, rotate: i % 2 ? 1.5 : -1.5 }}
                      whileTap={locked ? undefined : { scale: 0.94 }}
                      onClick={() => open(l.id)}
                      className={`group relative flex flex-col items-center rounded-3xl p-3 pt-4 text-center ring-1 transition-colors ${
                        locked
                          ? "cursor-not-allowed bg-white/[0.04] text-white/40 ring-white/5"
                          : l.id === unlocked
                            ? "bg-gradient-to-b from-amber-200/25 to-amber-500/10 text-white shadow-lg shadow-amber-900/30 ring-amber-300/50"
                            : "bg-white/[0.08] text-white ring-white/10 hover:bg-white/[0.12]"
                      }`}
                    >
                      {l.id === unlocked && !locked && (
                        <span className="absolute -top-2 rounded-full bg-amber-400 px-2 py-px text-[10px] font-bold tracking-wide text-stone-900 uppercase">
                          Next
                        </span>
                      )}
                      <div className="font-display text-3xl leading-none font-bold">{locked ? <IconLock className="mx-auto my-1" /> : l.id}</div>
                      <div className="mt-1.5 line-clamp-1 text-xs font-medium opacity-90">{l.name}</div>
                      <span className={`mt-1.5 rounded-full px-2 py-px text-[10px] font-semibold ring-1 ${locked ? "ring-white/10" : DIFF_COLORS[l.difficulty]}`}>
                        {l.difficulty}
                      </span>
                      <div className="mt-2 flex">
                        {[0, 1, 2].map((k) => (
                          <Star key={k} filled={k < s} size={16} />
                        ))}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-10 grid gap-3 text-sm text-stone-300 sm:grid-cols-3">
                {[
                  ["⛏", "Drag to dig", "Your finger is the shovel. Sand only, rocks won't budge."],
                  ["🎯", "Match colours", "One wrong ball in a jar and the level is lost."],
                  ["⭐", "Dig less", "The less sand you move, the more stars you earn."],
                ].map(([icon, title, body]) => (
                  <div key={title} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                    <div className="text-2xl">{icon}</div>
                    <div className="font-display mt-1 text-base font-semibold text-white">{title}</div>
                    <div className="mt-0.5 leading-snug">{body}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Backdrop() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#3b1f5e_0%,#1a1033_45%,#0c0818_100%)]" />
      <div className="absolute -bottom-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-[50%] bg-amber-600/20 blur-3xl" />
      <div className="absolute top-20 -left-20 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />
      <div className="absolute top-40 -right-20 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl" />
    </div>
  );
}
