"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LIVE_GAMES } from "@/games/registry";
import { fetchBoard, type Board, type BoardId, type BoardRow, type Period } from "@/lib/player/account";
import { bestText, colorFor, fmt, isEndless, valueOf } from "@/lib/player/board";
import { useAccount, useStats } from "@/lib/player/hooks";
import { FlameIcon } from "./BadgeMedal";
import GamePicker from "./GamePicker";
import GoogleSignIn, { canSignIn } from "./GoogleSignIn";

const PERIODS: { id: Period; label: string; text: string }[] = [
  { id: "day", label: "Today", text: "today" },
  { id: "week", label: "This week", text: "this week" },
  { id: "month", label: "This month", text: "this month" },
  { id: "all", label: "All time", text: "" },
];

const POINTS_BLURB: Record<Period, string> = {
  day: "Points from levels cleared and runs finished today. Resets at midnight UTC.",
  week: "Points from levels cleared and runs finished since Monday (UTC). Resets every week.",
  month: "Points from levels cleared and runs finished this month.",
  all: "Every point ever earned: 50 for each level cleared plus 25 per star, and 50 a day in each game where you finish an endless run or win a cleared level again.",
};

function gameBlurb(game: string, period: Period, text: string) {
  if (isEndless(game)) return period === "all" ? `${bestText(game)}.` : `${bestText(game)}, from runs finished ${text}.`;
  return period === "all" ? "Most stars, then most levels cleared." : `Most stars from levels first cleared ${text}.`;
}

/** Your own row opens your profile; anyone else's opens theirs. */
const profileHref = (row: BoardRow) => (row.you ? "/profile" : `/player/${row.id}`);

interface Result {
  data?: Board;
  error?: string;
}

/** One board, loaded again when the player signs in or their progress syncs. A board seen before shows at once while it refreshes. */
function useBoard(board: BoardId, game?: string, period?: Period): Result | undefined {
  const account = useAccount();
  const [results, setResults] = useState<Record<string, Result>>({});
  const syncedAt = account.status === "signed-in" ? account.syncedAt : 0;
  const key = [board, game, period, account.status, syncedAt].join(":");

  useEffect(() => {
    if (account.status === "loading") return;
    let live = true;
    const done = (r: Result) => live && setResults((all) => ({ ...all, [key]: r }));
    fetchBoard(board, game, period)
      .then((data) => done({ data }))
      .catch((e) => done({ error: (e as Error).message || "Couldn't load the leaderboard." }));
    return () => {
      live = false;
    };
  }, [board, game, period, key, account.status]);

  return results[key];
}

export default function LeaderboardView() {
  const account = useAccount();
  const { stats } = useStats();
  const [period, setPeriod] = useState<Period>("week");
  const [game, setGame] = useState(stats?.games.find((g) => g.cleared)?.slug ?? "pipe-bloom");
  const points = useBoard(period);
  const byGame = useBoard("game", game, period);
  const streaks = useBoard("streak", undefined, period);
  const when = PERIODS.find((p) => p.id === period)!;

  // A play page links here as /leaderboard?game=<slug>, from a popup that shows the game's all-time board. The sign-in
  // popup links to today's board as ?period=day.
  const gameSection = useRef<HTMLElement>(null);
  const toGame = useRef(false);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on arrival
    if (query.get("period") === "day") setPeriod("day");
    const wanted = query.get("game");
    if (!wanted || !LIVE_GAMES.some((g) => g.slug === wanted)) return;
    toGame.current = true;
    setPeriod("all");
    setGame(wanted);
  }, []);
  // Scrolls there once the board above has its full height.
  useEffect(() => {
    if (!toGame.current || period !== "all" || !points) return;
    toGame.current = false;
    gameSection.current?.scrollIntoView({ block: "start" });
  }, [period, points]);

  return (
    <main className="pl-page mx-auto w-full max-w-[880px] px-4 pt-6 pb-24 sm:px-8 sm:pt-8">
      <section className="pl-lb-hero">
        <div className="pl-hero-glow" aria-hidden />
        <div className="relative">
          <p className="pl-hero-kicker">Oolo</p>
          <h1 className="text-[clamp(25px,8vw,30px)] leading-tight font-extrabold sm:text-[40px]">Leaderboard</h1>
          <p className="pl-hero-sub mt-1 max-w-[460px] text-[15px]">Clear levels, collect stars and keep your streak alive to climb the ranks.</p>
        </div>
        <svg className="pl-lb-cup" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />
        </svg>
      </section>

      {canSignIn(account) && (
        <section className="pl-card pl-save mt-5 flex flex-col items-center gap-4 p-5 sm:flex-row">
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-[17px] font-bold">Get your name on the board</h2>
            <p className="pl-muted mt-0.5 text-[14px]">
              {stats?.points ? `You already have ${fmt(stats.points)} points on this device. ` : ""}Sign in with Google to join; your progress comes with you.
            </p>
          </div>
          <div className="pl-save-btn">
            <GoogleSignIn width={230} light />
          </div>
        </section>
      )}

      <div role="group" aria-label="Leaderboard period" className="pl-tabs mt-6 w-fit">
        {PERIODS.map((p) => (
          <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)} className="pl-tab">
            {p.label}
          </button>
        ))}
      </div>

      <section aria-labelledby="lb-points" className="mt-5">
        <h2 id="lb-points" className="text-[20px] font-extrabold">
          All games
        </h2>
        <p className="pl-muted mt-0.5 text-[13px]">{POINTS_BLURB[period]}</p>
        <Ranking key={period} result={points} board={period} empty="Clear a level or finish a run while signed in and you'll show up here." />
      </section>

      <section ref={gameSection} aria-labelledby="lb-game" className="mt-12 scroll-mt-28">
        <div className="flex items-center gap-3">
          <span className="pl-lb-icon is-game">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden>
              <path d="M7.5 6.5h9A5.5 5.5 0 0 1 22 12v2.8a3.2 3.2 0 0 1-5.8 1.9L14.8 15H9.2l-1.4 1.7A3.2 3.2 0 0 1 2 14.8V12a5.5 5.5 0 0 1 5.5-5.5zM7.2 9v1.3H5.9v1.6h1.3v1.3h1.6v-1.3h1.3v-1.6H8.8V9zM16.3 9.8a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" />
            </svg>
          </span>
          <h2 id="lb-game" className="flex-none text-[20px] font-extrabold">
            By game
          </h2>
        </div>
        <GamePicker value={game} onChange={setGame} />
        <h3 className="mt-5 text-[17px] font-bold">{LIVE_GAMES.find((g) => g.slug === game)?.title}</h3>
        <p className="pl-muted mt-0.5 text-[13px]">{gameBlurb(game, period, when.text)}</p>
        <Ranking key={`${game}:${period}`} result={byGame} board="game" game={game} empty={`${isEndless(game) ? "Finish a run" : "Clear a level"} in this game while signed in to take first place.`} />
      </section>

      <section aria-labelledby="lb-streak" className="mt-12">
        <div className="flex min-h-[42px] items-center gap-3">
          <span className="pl-lb-icon">
            <FlameIcon size={24} />
          </span>
          <h2 id="lb-streak" className="text-[20px] font-extrabold">
            Streaks
          </h2>
        </div>
        <p className="pl-muted mt-2 text-[13px]">{period === "all" ? "Most days played in a row, ever." : `Most days played in a row, from players active ${when.text}.`}</p>
        <Ranking key={period} result={streaks} board="streak" empty="Clear a level or finish a run while signed in to start a streak." />
      </section>
    </main>
  );
}

/** How many players a board shows before "Show top": the podium and two more. */
const SHOWN = 5;

/** A board's players: the podium, the next few, the rest on request, and always the player's own place. */
function Ranking({ result, board, game = "", empty }: { result?: Result; board: BoardId; game?: string; empty: string }) {
  const [all, setAll] = useState(false);

  if (!result) {
    return (
      <div className="mt-4 grid gap-2" aria-busy>
        <div className="pl-skel h-[190px] rounded-3xl" />
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className="pl-skel h-[60px] rounded-2xl" />
        ))}
      </div>
    );
  }
  if (!result.data) {
    return (
      <div className="pl-card mt-4 p-6 text-center">
        <p className="font-bold">Leaderboard unavailable</p>
        <p className="pl-muted mt-1 text-[14px]">{result.error}</p>
      </div>
    );
  }
  const { rows, total, you } = result.data;
  if (rows.length === 0) {
    return (
      <div className="pl-card mt-4 flex flex-col items-center p-8 text-center">
        <span className="pl-empty-cup" aria-hidden>
          <svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3z" />
          </svg>
        </span>
        <p className="mt-3 text-[17px] font-bold">No one here yet</p>
        <p className="pl-muted mt-1 max-w-sm text-[14px]">{empty}</p>
      </div>
    );
  }

  const visible = all ? rows : rows.slice(0, SHOWN);
  const listed = visible.slice(3);
  const own = you && !visible.some((r) => r.you) ? you : null;
  return (
    <>
      <Podium rows={visible.slice(0, 3)} board={board} game={game} />
      {(listed.length > 0 || own) && (
        <ol className="mt-4 grid gap-2">
          {listed.map((r) => (
            <Row key={r.id} row={r} board={board} game={game} />
          ))}
          {own && <Row row={own} board={board} game={game} />}
        </ol>
      )}
      <div className="mt-3 flex flex-col items-center gap-2">
        {rows.length > SHOWN && (
          <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="pl-more">
            {all ? "Show fewer" : `Show top ${rows.length}`}
          </button>
        )}
        <p className="pl-muted text-center text-[13px]">
          {fmt(total)} {total === 1 ? "player" : "players"} on this board
        </p>
      </div>
    </>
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
