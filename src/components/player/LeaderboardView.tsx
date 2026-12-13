"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { LIVE_GAMES } from "@/games/registry";
import { fetchBoard, type Board, type BoardId, type BoardRow } from "@/lib/player/account";
import { useAccount, useStats } from "@/lib/player/hooks";
import { FlameIcon } from "./BadgeMedal";
import GoogleSignIn from "./GoogleSignIn";

const TABS: { id: BoardId; label: string }[] = [
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "all", label: "All time" },
  { id: "streak", label: "Streaks" },
  { id: "game", label: "By game" },
];

const BLURB: Record<BoardId, string> = {
  week: "Points from levels cleared since Monday (UTC). Resets every week.",
  month: "Points from levels cleared this month.",
  all: "Every point ever earned: 50 for each level cleared plus 25 per star.",
  streak: "Players on the longest run of days in a row with a cleared level.",
  game: "Most stars in one game, then most levels cleared.",
};

const fmt = (n: number) => n.toLocaleString("en-US");
/** Games without levels rank by best score, not stars. */
const isEndless = (game: string) => !LIVE_GAMES.find((g) => g.slug === game)?.levels;
const AVATAR_COLORS = ["#1072ED", "#7C4DFF", "#E5484D", "#12A594", "#FF6B1A", "#D6409F", "#0091FF", "#8E4EC6"];
/** Your own row opens your profile; anyone else's opens theirs. */
const profileHref = (row: BoardRow) => (row.you ? "/profile" : `/player/${row.id}`);
const colorFor = (name: string) => AVATAR_COLORS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % AVATAR_COLORS.length];

function valueOf(board: BoardId, game: string, row: BoardRow): { big: string; unit: string; sub?: string } {
  if (board === "streak") return { big: fmt(row.value), unit: row.value === 1 ? "day" : "days", sub: `best ${row.bestStreak}` };
  if (board === "game") {
    if (isEndless(game)) return { big: fmt(row.value), unit: "pts" };
    return { big: fmt(row.stars), unit: "★", sub: `${row.clears} ${row.clears === 1 ? "level" : "levels"}` };
  }
  return { big: fmt(row.value), unit: "pts", sub: `${fmt(row.clears)} levels` };
}

export default function LeaderboardView() {
  const account = useAccount();
  const { stats } = useStats();
  const [tab, setTab] = useState<BoardId>("week");
  const [game, setGame] = useState(stats?.games.find((g) => g.cleared)?.slug ?? "pipe-bloom");
  const [state, setState] = useState<{ key: string; data?: Board; error?: string } | null>(null);
  const syncedAt = account.status === "signed-in" ? account.syncedAt : 0;
  const key = `${tab}:${tab === "game" ? game : ""}:${account.status}:${syncedAt}`;

  useEffect(() => {
    if (account.status === "loading") return;
    let live = true;
    fetchBoard(tab, tab === "game" ? game : undefined)
      .then((data) => live && setState({ key, data }))
      .catch((e) => live && setState({ key, error: (e as Error).message || "Couldn't load the leaderboard." }));
    return () => {
      live = false;
    };
  }, [tab, game, key, account.status]);

  const loading = !state || state.key !== key;
  const board = loading ? null : state.data;
  const rows = board?.rows ?? [];
  const podium = rows.slice(0, 3);
  const rest = rows.slice(3);
  const youShown = rows.some((r) => r.you);

  return (
    <main className="pl-page mx-auto w-full max-w-[880px] px-4 pt-6 pb-24 sm:px-8 sm:pt-8">
      <section className="pl-lb-hero">
        <div className="pl-hero-glow" aria-hidden />
        <div className="relative">
          <p className="pl-hero-kicker">Oolo</p>
          <h1 className="text-[30px] leading-tight font-extrabold sm:text-[40px]">Leaderboard</h1>
          <p className="pl-hero-sub mt-1 max-w-[460px] text-[15px]">Clear levels, collect stars and keep your streak alive to climb the ranks.</p>
        </div>
        <svg className="pl-lb-cup" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />
        </svg>
      </section>

      {account.status === "signed-out" && (
        <section className="pl-card pl-save mt-5 flex flex-col items-center gap-4 p-5 sm:flex-row">
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-[17px] font-bold">Get your name on the board</h2>
            <p className="pl-muted mt-0.5 text-[14px]">
              {stats?.points ? `You already have ${fmt(stats.points)} points on this device. ` : ""}Sign in with Google to join; your progress comes with you.
            </p>
          </div>
          <GoogleSignIn width={230} />
        </section>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="Leaderboards" className="pl-tabs">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className="pl-tab">
              {t.label}
            </button>
          ))}
        </div>
        {tab === "game" && (
          <select value={game} onChange={(e) => setGame(e.target.value)} aria-label="Game" className="home-field pl-select">
            {LIVE_GAMES.map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.title}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="pl-muted mt-2 text-[13px]">{tab === "game" && isEndless(game) ? "Best score in one game." : BLURB[tab]}</p>

      {loading ? (
        <div className="mt-6 grid gap-2" aria-busy>
          <div className="pl-skel h-[190px] rounded-3xl" />
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="pl-skel h-[60px] rounded-2xl" />
          ))}
        </div>
      ) : state?.error ? (
        <div className="pl-card mt-6 p-8 text-center">
          <p className="font-bold">Leaderboard unavailable</p>
          <p className="pl-muted mt-1 text-[14px]">{state.error}</p>
        </div>
      ) : rows.length === 0 ? (
        <div className="pl-card mt-6 flex flex-col items-center p-10 text-center">
          <span className="pl-empty-cup" aria-hidden>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3z" />
            </svg>
          </span>
          <p className="mt-3 text-[18px] font-bold">No one here yet</p>
          <p className="pl-muted mt-1 max-w-sm text-[14px]">Be the first on this board: clear a level while signed in and you&apos;ll show up here.</p>
        </div>
      ) : (
        <>
          <Podium rows={podium} board={tab} game={game} />
          {rest.length > 0 && (
            <ol className="mt-4 grid gap-2">
              {rest.map((r) => (
                <Row key={r.id} row={r} board={tab} game={game} />
              ))}
            </ol>
          )}
          <p className="pl-muted mt-4 text-center text-[13px]">
            {fmt(board?.total ?? 0)} {board?.total === 1 ? "player" : "players"} on this board
          </p>
        </>
      )}

      {!loading && board?.you && !youShown && (
        <div className="pl-you-dock">
          <Row row={board.you} board={tab} game={game} />
        </div>
      )}
    </main>
  );
}

function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  return (
    <span className="pl-lb-avatar" style={{ width: size, height: size, background: colorFor(name), fontSize: size * 0.42 }} aria-hidden>
      {name.trim()[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

function Podium({ rows, board, game }: { rows: BoardRow[]; board: BoardId; game: string }) {
  const order = [rows[1], rows[0], rows[2]];
  return (
    <ol className="pl-podium mt-6" aria-label="Top three">
      {order.map((r, i) => {
        if (!r) return <li key={i} aria-hidden className="pl-podium-slot is-empty" />;
        const v = valueOf(board, game, r);
        const place = r.rank;
        return (
          <li key={i} className={`pl-podium-slot place-${Math.min(place, 3)} ${r.you ? "is-you" : ""}`}>
            {place === 1 && (
              <svg className="pl-crown" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M3.5 8l4.3 3.5L12 5l4.2 6.5L20.5 8l-1.8 10H5.3z" />
              </svg>
            )}
            <Link href={profileHref(r)} className="pl-podium-link" aria-label={`${r.name}'s profile`}>
              <Avatar name={r.name} size={place === 1 ? 64 : 52} />
              <p className="pl-podium-name mt-2 max-w-full truncate text-[15px] font-bold">
                {r.name}
                {r.you && <span className="pl-you-tag">You</span>}
              </p>
              <p className="text-[18px] font-extrabold tabular-nums">
                {board === "streak" && <FlameIcon size={16} className="mr-0.5 inline align-[-2px]" />}
                {v.big} <span className="text-[12px] font-semibold opacity-70">{v.unit}</span>
              </p>
            </Link>
            <div className="pl-podium-step">
              <span>{place}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Row({ row, board, game }: { row: BoardRow; board: BoardId; game: string }) {
  const v = valueOf(board, game, row);
  return (
    <li>
      <Link href={profileHref(row)} className={`pl-card pl-lb-row ${row.you ? "is-you" : ""}`}>
        <span className="pl-lb-rank tabular-nums">{row.rank}</span>
        <Avatar name={row.name} size={38} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-bold">
            {row.name}
            {row.you && <span className="pl-you-tag">You</span>}
          </span>
          {v.sub && <span className="pl-muted block text-[12.5px]">{v.sub}</span>}
        </span>
        <span className="text-right text-[17px] font-extrabold tabular-nums">
          {board === "streak" && <FlameIcon size={15} className="mr-1 inline align-[-2px]" />}
          {v.big} <span className="text-[12px] font-semibold opacity-70">{v.unit}</span>
        </span>
      </Link>
    </li>
  );
}
