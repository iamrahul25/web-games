"use client";

/** The score cards: this week's leaderboard (profile page), and the player's daily streak (leaderboard page). */
import Link from "next/link";
import { useEffect, useState } from "react";
import { fetchBoard, type Board, type BoardRow } from "@/lib/player/account";
import { colorFor, fmt } from "@/lib/player/board";
import { useAccount, useStats } from "@/lib/player/hooks";
import { addDays, localDay } from "@/lib/player/profile";
import { Chevron, Dice, FLAME, Icon, Solid } from "./parts";

export const ordinal = (n: number) => {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
  return `${fmt(n)}${tail}`;
};

/** Board names end in an initial ("Prince B."), so a sentence only sometimes still needs its full stop. */
const stop = (name: string) => (name.endsWith(".") ? name : `${name}.`);

/** The card's heading and the line under it, from where the player stands. */
function standing(board: Board | null, failed: boolean, signedIn: boolean): [string, string] {
  if (failed) return ["Climb the weekly board", "Clear levels and collect stars to earn points. A new round starts every Monday."];
  if (!board) return ["This week's top players", "Getting this week's scores…"];
  const you = board.you ?? board.rows.find((r) => r.you);
  if (you && you.rank === 1) {
    const next = board.rows.find((r) => !r.you);
    return ["You're 1st this week", next ? `${fmt(you.value - next.value)} pts ahead of ${stop(next.name)} Clear a few levels to stay on top.` : "You lead the board. Clear a few levels to stay on top."];
  }
  if (you) {
    const above = board.rows.findLast((r) => r.value > you.value);
    return [`You're ${ordinal(you.rank)} this week`, above ? `${fmt(above.value - you.value)} pts behind ${stop(above.name)} Clear a few levels to close the gap.` : "Clear a few levels to move up."];
  }
  if (!board.rows.length) return ["Be the first this week", "Nobody has scored yet. Clear a level while signed in to take 1st place."];
  return ["This week's top players", signedIn ? "Clear a level to join the board. A new round starts every Monday." : "Sign in and clear a level to join the board. A new round starts every Monday."];
}

/** The signed-in player's colour everywhere they see themselves. */
export const OWN_COLOR = "#3b5bdb";

function Row({ r }: { r: BoardRow }) {
  return (
    <li className={`q${r.rank} ${r.you ? "me" : ""}`}>
      <span className="lr-p">{r.rank}</span>
      <span className="lr-av" style={{ background: r.you ? OWN_COLOR : colorFor(r.name) }} aria-hidden>
        {r.name.trim()[0]?.toUpperCase() ?? "?"}
      </span>
      <span className="lr-n">
        <span>{r.name}</span>
        {r.you && <span className="you">YOU</span>}
      </span>
      <span className="lr-v">
        {fmt(r.value)} <span>pts</span>
      </span>
    </li>
  );
}

export const TrophyArt = () => (
  <svg className="lbc-art" viewBox="0 0 200 200" aria-hidden>
    <circle cx="100" cy="98" r="86" fill="#FFD23F" opacity=".12" />
    <path d="M58 60c-28 0-30 44 4 50" fill="none" stroke="#F2B705" strokeWidth="11" strokeLinecap="round" />
    <path d="M142 60c28 0 30 44-4 50" fill="none" stroke="#F2B705" strokeWidth="11" strokeLinecap="round" />
    <path d="M56 44h88v34c0 30-20 50-44 50s-44-20-44-50z" fill="#FFD23F" />
    <rect x="50" y="38" width="100" height="12" rx="6" fill="#FFE27A" />
    <rect x="92" y="126" width="16" height="20" fill="#F2B705" />
    <rect x="60" y="146" width="80" height="24" rx="8" fill="#F2B705" />
  </svg>
);

export function WeekCard({ className = "" }: { className?: string }) {
  const account = useAccount();
  const [board, setBoard] = useState<Board | null>(null);
  const [failed, setFailed] = useState(false);
  const syncedAt = account.status === "signed-in" ? account.syncedAt : 0;

  useEffect(() => {
    if (account.status === "loading") return;
    let live = true;
    fetchBoard("week")
      .then((b) => {
        if (!live) return;
        setBoard(b);
        setFailed(false);
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [account.status, syncedAt]);

  const [title, text] = standing(board, failed && !board, account.status === "signed-in");
  const top = board?.rows.slice(0, 3) ?? [];
  const you = board?.you && !top.some((r) => r.you) ? board.you : null;

  return (
    <article className={`lbc ${className}`}>
      <TrophyArt />
      <div className="lbc-k">LEADERBOARD · THIS WEEK</div>
      <h2>{title}</h2>
      <p>{text}</p>
      {!board && !failed && (
        <ul className="lr" aria-hidden>
          {[0, 1, 2].map((i) => (
            <li key={i} className="skel" />
          ))}
        </ul>
      )}
      {top.length > 0 && (
        <ol className="lr">
          {top.map((r) => (
            <Row key={r.id} r={r} />
          ))}
          {you && <Row r={you} />}
        </ol>
      )}
      <Link className="lbc-go" href="/leaderboard">
        Open leaderboard
        <Chevron className="ic-s" />
      </Link>
    </article>
  );
}

/** The seven days before today, oldest first, then today. */
export function StreakDots() {
  const { profile, stats } = useStats();
  const today = stats?.playedToday ?? false;
  // The server has no player, so it draws them all empty.
  const now = profile ? localDay() : null;
  const kept = Array.from({ length: 7 }, (_, i) => !!now && (profile!.days[addDays(now, i - 7)] ?? 0) > 0);
  return (
    <div className="dots" role="img" aria-label={`Played ${kept.filter(Boolean).length} of the last 7 days, today ${today ? "done" : "still open"}`}>
      {kept.map((k, i) => (
        <span key={i} className={`dot ${k ? "" : "missed"}`}>
          <Solid d={FLAME} />
        </span>
      ))}
      <span className={`dot ${today ? "" : "today"}`}>{today ? <Solid d={FLAME} /> : <Icon><path d={FLAME} /></Icon>}</span>
    </div>
  );
}

export function StreakCard({ onRandom }: { onRandom: () => void }) {
  const { stats } = useStats();
  const streak = stats?.streak ?? 0;
  const today = stats?.playedToday ?? false;

  let text = "Clear a level today to start a streak.";
  if (today) text = `${streak === 1 ? "You cleared a level today." : `You've cleared a level ${streak} days in a row.`} Come back tomorrow to make it ${streak + 1}.`;
  else if (streak) text = `${streak === 1 ? "You cleared a level yesterday." : `You've cleared a level ${streak} days in a row.`} Clear one today to make it ${streak + 1}.`;

  return (
    <article className="card">
      <div className="card-k">Your streak</div>
      <div className="card-big">
        <Solid d={FLAME} />
        {streak} {streak === 1 ? "day" : "days"}
      </div>
      <p>{text}</p>
      <StreakDots />
      <button type="button" className="btn" onClick={onRandom}>
        <Dice />
        Play Random
      </button>
    </article>
  );
}
