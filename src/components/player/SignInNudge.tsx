"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { freezeGame } from "@/components/game/freeze";
import { track } from "@/lib/analytics";
import { fetchBoard, getAccount } from "@/lib/player/account";
import { useAccount } from "@/lib/player/hooks";
import { getProfile, levelPoints, statsOf, type Profile, type Stats } from "@/lib/player/profile";
import { countPlay, markAsked, shouldAsk } from "@/lib/player/sign-in-nudge";
import { PLAY_EVENT, type PlayDetail } from "@/lib/telemetry";
import GoogleSignIn, { SET_UP } from "./GoogleSignIn";

const fmt = (n: number) => n.toLocaleString("en-US");
const onPlayPage = (path: string) => /^\/game\/[a-z0-9-]+\/play/.test(path);
/** In a room with friends the others are waiting: it is never held up. */
const inRoom = () => new URLSearchParams(location.search).has("room");
/** The stars land and the game's own result shows before the popup does. */
const AFTER_RESULT = 1200;
/** A level is cleared, or the run of a game without levels is over. A failed try is not a break: the player goes again. */
const BREAKS = new Set(["level_win", "score_end"]);

/** Points from levels first cleared today, counted as today's leaderboard does (from midnight UTC). */
function pointsToday(p: Profile) {
  const start = new Date().setUTCHours(0, 0, 0, 0);
  let points = 0;
  for (const game of Object.values(p.games)) for (const [stars, , , at] of Object.values(game.l ?? {})) if (at >= start) points += levelPoints(stars);
  return points;
}

/** What the player would lose, best first: the three numbers worth showing. */
function earned(s: Stats) {
  const all: [number, string, string][] = [
    [s.stars, "star", "stars"],
    [s.clears, "level cleared", "levels cleared"],
    [s.streak > 1 ? s.streak : 0, "day streak", "day streak"],
    [s.points, "point", "points"],
    [s.gamesPlayed, "game played", "games played"],
  ];
  return all.filter(([n]) => n > 0).slice(0, 3).map(([n, one, many]) => ({ n, label: n === 1 ? one : many }));
}

/**
 * Asks a guest who has played for ten minutes to sign in with Google, showing what they would keep. It never comes while
 * a round is being played: only after a cleared level or a finished run, before the next one starts, or when the player
 * has left the game. The game stands still behind it. When it is time: lib/player/sign-in-nudge.ts.
 */
export default function SignInNudge() {
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const resume = useRef<(() => void) | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPath = useRef(path);
  const [mine, setMine] = useState<{ stats: Stats; today: number } | null>(null);

  useEffect(() => {
    const guest = () => SET_UP && getAccount().status === "signed-out";

    const open = () => {
      timer.current = null;
      // Another popup is open, or nobody is looking: the next break will do.
      if (!guest() || document.visibilityState !== "visible" || document.querySelector("dialog[open]") || !markAsked()) return;
      const profile = getProfile();
      setMine({ stats: statsOf(profile), today: pointsToday(profile) });
      const frame = document.querySelector<HTMLIFrameElement>('main iframe[title$=" game"]');
      const unfreeze = freezeGame(frame);
      resume.current = () => {
        unfreeze();
        if (frame?.isConnected) frame.contentWindow?.focus();
      };
      dialog.current?.showModal();
      track("signin_prompt_shown");
    };
    const cancel = () => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
    };
    const askIn = (ms: number) => {
      cancel();
      timer.current = setTimeout(open, ms);
    };

    const onPlay = (e: Event) => {
      const { type, activeMs } = (e as CustomEvent<PlayDetail>).detail;
      if (!guest() || !onPlayPage(location.pathname)) return;
      if (type === "heartbeat") countPlay(activeMs ?? 0);
      else if (type === "level_start") cancel(); // quicker than the popup: the next break will do
      else if (BREAKS.has(type) && shouldAsk() && !inRoom()) askIn(AFTER_RESULT);
    };
    addEventListener(PLAY_EVENT, onPlay);

    // The player goes somewhere else: an open popup goes away, and leaving a game is a good moment to ask, unless it is
    // for another game.
    if (lastPath.current !== path) {
      const left = lastPath.current;
      lastPath.current = path;
      cancel();
      dialog.current?.close();
      if (onPlayPage(left) && !onPlayPage(path) && guest() && shouldAsk()) askIn(600);
    }
    return () => removeEventListener(PLAY_EVENT, onPlay);
  }, [path]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const close = () => dialog.current?.close();
  return (
    <dialog
      ref={dialog}
      aria-labelledby="nudge-title"
      onClose={() => {
        setMine(null);
        resume.current?.();
        resume.current = null;
        track("signin_prompt_closed", { signedIn: getAccount().status === "signed-in" });
      }}
      // Keys pressed in here must not reach a game's own shortcuts.
      onKeyDown={(e) => e.stopPropagation()}
      className="pl-nudge"
    >
      {mine && <Card {...mine} close={close} />}
    </dialog>
  );
}

function Card({ stats, today, close }: { stats: Stats; today: number; close: () => void }) {
  const account = useAccount();
  const title = useRef<HTMLHeadingElement>(null);
  const place = usePlaceToday(today);
  const signedIn = account.status === "signed-in";
  // The keys of the game are still being pressed: they must not land on a button.
  useEffect(() => title.current?.focus(), [signedIn]);

  if (account.status === "signed-in") {
    const { user, syncedAt, error } = account;
    const saved = !!syncedAt && !error;
    return (
      <div className="pl-nudge-card">
        <div className="pl-nudge-top is-done">
          <span className={`pl-nudge-check ${saved ? "is-saved" : ""}`} aria-hidden>
            <Tick size={30} />
          </span>
          <h2 id="nudge-title" ref={title} tabIndex={-1} className="pl-nudge-title">
            {saved ? "All saved" : "You're signed in"}, {user.name.split(" ")[0] || "player"}!
          </h2>
          <p className="pl-nudge-lead" role="status">
            {saved ? "Everything you've earned is in your account now, on every device you sign in on." : error ? "We couldn't save your progress just now. It is still in this browser, and we'll try again." : "Saving your progress…"}
          </p>
        </div>
        <div className="pl-nudge-body">
          <button type="button" onClick={close} className="pl-btn w-full cursor-pointer">
            Keep playing
          </button>
          <Link href="/leaderboard?period=day" onClick={close} className="pl-nudge-later">
            See today&apos;s leaderboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pl-nudge-card">
      <div className="pl-nudge-top">
        <h2 id="nudge-title" ref={title} tabIndex={-1} className="pl-nudge-title">
          {stats.stars > 1 ? `You've earned ${fmt(stats.stars)} stars. Keep them!` : "You're on a roll. Keep it!"}
        </h2>
        <p className="pl-nudge-lead">Right now your progress is only in this browser. Clear it or switch phones, and it&apos;s gone.</p>
        <ul className="pl-nudge-stats">
          {earned(stats).map((e) => (
            <li key={e.label}>
              <b>{fmt(e.n)}</b>
              {e.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="pl-nudge-body">
        <ul className="grid gap-2.5">
          <Perk title="Nothing starts over">Your levels, stars, best scores and streak move to your account by themselves.</Perk>
          {place ? (
            <Perk title={`You'd be #${fmt(place)} today`}>Your {fmt(today)} points from today go straight onto today&apos;s leaderboard.</Perk>
          ) : (
            <Perk title="Join the daily leaderboard">It starts fresh every day, and only signed-in players are on it.</Perk>
          )}
          <Perk title="Play on any device">Carry on where you left off on your phone, tablet or computer.</Perk>
        </ul>
        <div className="mt-4 flex justify-center">
          <GoogleSignIn width={280} />
        </div>
        <button type="button" onClick={close} className="pl-nudge-later">
          Not now
        </button>
        <p className="pl-nudge-fine">Free. Leaderboards show only your first name and last initial.</p>
      </div>
    </div>
  );
}

/** The place today's points would take on today's leaderboard; null while unknown, or outside the top 100 it lists. */
function usePlaceToday(points: number) {
  const [place, setPlace] = useState<number | null>(null);
  useEffect(() => {
    if (!points) return;
    let live = true;
    fetchBoard("day")
      .then(({ rows, total }) => {
        const above = rows.filter((r) => r.value > points).length;
        if (live && (above < rows.length || total === rows.length)) setPlace(above + 1);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [points]);
  return place;
}

function Perk({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="pl-nudge-tick" aria-hidden>
        <Tick size={13} />
      </span>
      <span className="text-[13.5px] leading-snug text-(--s-sub)">
        <b className="block text-[14.5px] text-(--s-text)">{title}</b>
        {children}
      </span>
    </li>
  );
}

const Tick = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
