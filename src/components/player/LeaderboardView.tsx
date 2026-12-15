"use client";

/** The leaderboard page: every game together or one game, over five periods. Look: leaderboard.css, on top of home.css. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TOP_GAMES } from "@/components/home/catalog";
import { Chevron, Cross, Icon, Scene, Solid, TROPHY } from "@/components/home/parts";
import { ordinal, OWN_COLOR, StreakCard } from "@/components/home/ScoreCards";
import { randomPath } from "@/components/home/Shell";
import { playPath } from "@/games/links";
import { LIVE_GAMES, type GameEntry } from "@/games/registry";
import { fetchBoard, fetchOverview, type AccountState, type Board, type BoardRow, type MiniRow, type Overview, type Period } from "@/lib/player/account";
import { colorFor, fmt, isEndless, scoreOf, unitOf, withUnit } from "@/lib/player/board";
import { useAccount, useStats } from "@/lib/player/hooks";
import type { Stats } from "@/lib/player/profile";
import GoogleSignIn from "./GoogleSignIn";
import "./leaderboard.css";

const PERIODS: Record<Period, { label: string; tab: string; short: string; reset: string; all: string; game: (name: string) => string }> = {
  today: {
    label: "Today",
    tab: "Today",
    short: "today",
    reset: "Resets daily, 00:00 UTC",
    all: "Points from levels cleared today (UTC). A fresh race every day.",
    game: (name) => `Stars from ${name} levels first cleared today (UTC).`,
  },
  week: {
    label: "This week",
    tab: "Week",
    short: "this week",
    reset: "Resets Monday, 00:00 UTC",
    all: "Points from levels cleared since Monday (UTC). Resets every week.",
    game: (name) => `Stars from ${name} levels first cleared since Monday (UTC). Resets every week.`,
  },
  month: {
    label: "This month",
    tab: "Month",
    short: "this month",
    reset: "Resets on the 1st, 00:00 UTC",
    all: "Points from levels cleared since the 1st of the month (UTC). Resets every month.",
    game: (name) => `Stars from ${name} levels first cleared since the 1st of the month (UTC). Resets every month.`,
  },
  all: {
    label: "All time",
    tab: "All time",
    short: "all time",
    reset: "Never resets",
    all: "Every point earned in every game since joining Oolo.",
    game: (name) => `Every star collected in ${name}.`,
  },
  streak: {
    label: "Streaks",
    tab: "Streaks",
    short: "streaks",
    reset: "Updates daily, 00:00 UTC",
    all: "Days in a row with at least one level cleared. Miss a day and it starts over.",
    game: (name) => `Days in a row with a new level cleared in ${name}. Miss a day and it starts over.`,
  },
};
const PERIOD_IDS = Object.keys(PERIODS) as Period[];
/** The periods "Your position" lists: streaks are a different kind of number. */
const PLAYED: Period[] = ["today", "week", "month", "all"];

/** Players listed under the podium, and game boards shown, before "Show all". */
const REST = 7;
const MINIS = 6;

const many = (n: number, one: string) => `${fmt(n)} ${n === 1 ? one : `${one}s`}`;
/** Board names end in an initial ("Prince B."), so a sentence only sometimes still needs its full stop. */
const stop = (name: string) => (name.endsWith(".") ? name : `${name}.`);
const initialOf = (name: string) => name.trim()[0]?.toUpperCase() ?? "?";
const colorOf = (r: { name: string; you: boolean }) => (r.you ? OWN_COLOR : colorFor(r.name));
const gameOf = (slug: string | null) => LIVE_GAMES.find((g) => g.slug === slug) ?? null;

type Loaded<T> = { data?: T; error?: string } | undefined;

/** Loads `key` again whenever the player signs in, out, or syncs. What was loaded before stays up meanwhile. */
function useLoaded<T>(key: string, load: () => Promise<T>, account: AccountState): Loaded<T> {
  const [all, setAll] = useState<Record<string, Loaded<T>>>({});
  const syncedAt = account.status === "signed-in" ? account.syncedAt : 0;
  useEffect(() => {
    if (account.status === "loading") return;
    let live = true;
    load()
      .then((data) => live && setAll((m) => ({ ...m, [key]: { data } })))
      .catch((e) => live && setAll((m) => (m[key]?.data ? m : { ...m, [key]: { error: (e as Error).message || "Couldn't load the leaderboard." } })));
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `load` is fully described by `key`
  }, [key, account.status, syncedAt]);
  return all[key];
}

/** `week`: this week's round in words ("14 to 20 Dec"), worked out on the server. */
export default function LeaderboardView({ week, weekLong }: { week: string; weekLong: string }) {
  const router = useRouter();
  const account = useAccount();
  const { stats } = useStats();
  const [slug, setSlug] = useState<string | null>(null);
  const [wanted, setPeriod] = useState<Period>("week");
  const [picked, setPicked] = useState<string | null>(null);

  const game = gameOf(slug);
  const endless = !!game && isEndless(game.slug);
  // Games without levels only keep a best score, so they have one board.
  const period = endless ? "all" : wanted;
  const unit = unitOf(period, slug);
  const boardName = game?.title ?? "All games";

  const main = useLoaded<Board>(
    `${period}:${slug ?? ""}`,
    () =>
      fetchBoard(period, slug ?? undefined).then((b) => {
        // A server that doesn't know this board yet answers with the one for all games.
        if ((b.game ?? null) !== slug) throw new Error("This board isn't available yet.");
        return b;
      }),
    account,
  );
  const overview = useLoaded<Overview>(`${wanted}`, () => fetchOverview(wanted), account);
  const board = main?.data;
  const minis = overview?.data?.games;

  const row = (board && ([...board.rows, ...(board.you ? [board.you] : [])].find((r) => r.id === picked) ?? board.rows[0])) || null;

  // Other pages link to one game's board as /leaderboard?game=<slug>, and picking a board keeps the address in step.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const asked = gameOf(params.get("game"));
    if (!asked) return;
    const when = params.get("period") as Period;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL once on arrival
    setSlug(asked.slug);
    setPeriod(PERIOD_IDS.includes(when) ? when : "all");
  }, []);

  const show = (nextSlug: string | null, nextPeriod: Period) => {
    setSlug(nextSlug);
    setPeriod(nextPeriod);
    setPicked(null);
    history.replaceState(null, "", nextSlug ? `/leaderboard?game=${nextSlug}&period=${nextPeriod}` : "/leaderboard");
  };
  const toStandings = () => requestAnimationFrame(() => document.getElementById("standings")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  const pickPlayer = (id: string) => {
    setPicked(id);
    // On phones and tablets the details sit below the list.
    requestAnimationFrame(() => document.getElementById("player")?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  return (
    <div className="lb">
      <section className="hero" aria-labelledby="lb-h1">
        <div>
          <div className="hero-k">OOLO</div>
          <h1 id="lb-h1">Leaderboard</h1>
          <p>Clear levels, collect stars and keep your streak alive to climb the ranks.</p>
          <div className="hero-row">
            <div className="hero-board">
              <Tile game={game} />
              <span className="hb-t">
                <span className="hb-k">Showing</span>
                {boardName}
              </span>
              {game && (
                <button type="button" className="hb-x" aria-label="Back to all games" onClick={() => show(null, wanted)}>
                  <Cross />
                  <span className="hbl">All games</span>
                </button>
              )}
            </div>
            <span className="hero-ch">
              <Icon>
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M3 10h18M8 3v4M16 3v4" />
              </Icon>
              Weekly challenge · {week}
            </span>
          </div>
        </div>
        <HeroTrophy />
      </section>

      <Picker slug={slug} allBoard={board && !slug ? board : undefined} overview={minis} stats={stats} onPick={(s) => show(s, wanted)} />

      <section className="filters" aria-label="Leaderboard period">
        <div className="f-row">
          <div className="seg" role="group" aria-label="Leaderboard period">
            {PERIOD_IDS.map((p) => (
              <button key={p} type="button" className={`seg-b ${p === period ? "on" : ""}`} aria-pressed={p === period} aria-label={PERIODS[p].label} disabled={endless && p !== "all"} onClick={() => show(slug, p)}>
                <span className="l">{PERIODS[p].label}</span>
                <span className="s" aria-hidden>
                  {PERIODS[p].tab}
                </span>
              </button>
            ))}
          </div>
          <span className="reset">
            <Icon>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </Icon>
            {PERIODS[period].reset}
          </span>
        </div>
        <p className="desc">
          <Icon>
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 16v-4M12 8h.01" />
          </Icon>
          <span>{endless ? `Best score in one run of ${game!.title}. It has no levels, so there is one board for all time.` : game ? PERIODS[period].game(game.title) : PERIODS[period].all}</span>
        </p>
      </section>

      <div className="lb-main">
        <section className="card stand" id="standings" aria-labelledby="lb-stand" aria-busy={!main}>
          <div className="st-h">
            <h2 id="lb-stand">Top players</h2>
            <span className="st-s">
              {boardName} · {PERIODS[period].short}
            </span>
            {board && (
              <span className="cnt-p">
                <Icon>
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
                </Icon>
                {many(board.total, "player")}
              </span>
            )}
          </div>
          {!main ? (
            <StandingsSkeleton />
          ) : !board ? (
            <div className="st-no">
              <b>Leaderboard unavailable</b>
              <p>{main.error}</p>
              <button type="button" className="more" onClick={() => location.reload()}>
                Try again
              </button>
            </div>
          ) : !board.rows.length ? (
            <div className="st-no">
              <Solid d={TROPHY} className="tro" />
              <b>No one here yet</b>
              <p>{endless ? "Finish a run" : "Clear a level"} while signed in to take 1st place.</p>
              {period !== "all" && (
                <button type="button" className="more" onClick={() => show(slug, "all")}>
                  See all time
                </button>
              )}
            </div>
          ) : (
            <Standings key={`${period}:${slug}`} board={board} period={period} unit={unit} selected={row?.id ?? null} onPick={pickPlayer} />
          )}
        </section>

        <div className="lb-side">
          <Position board={board} failed={!!main?.error} account={account} stats={stats} game={game} boardName={boardName} period={period} unit={unit} onPeriod={(p) => show(slug, p)} />
          {row && <Player row={row} boardName={boardName} period={period} unit={unit} overview={minis} />}
        </div>
      </div>

      {(!overview || minis) && (
        <Minis
          slug={slug}
          period={wanted}
          overview={minis}
          stats={stats}
          onPick={(s) => {
            show(s, wanted);
            toStandings();
          }}
        />
      )}

      <div className="lb-more">
        <StreakCard onRandom={() => router.push(randomPath())} />
        <article className="card how">
          <div className="card-k">How points work</div>
          <ul className="how-l">
            <li>
              <b>50 pts</b>for each level you clear
            </li>
            <li>
              <b>+25 pts</b>for each star on that level
            </li>
          </ul>
          <p>Game boards rank by stars. This week&apos;s free Weekly Puzzle Challenge runs {weekLong} (UTC), for signed-in players.</p>
        </article>
      </div>
    </div>
  );
}

/** A game's scene, or the trophy for all games together. */
const Tile = ({ game }: { game: GameEntry | null }) => <span className={`btile ${game ? "" : "cup"}`}>{game ? <Scene slug={game.slug} /> : <Solid d={TROPHY} />}</span>;

const HeroTrophy = () => (
  <svg className="hero-art" viewBox="0 0 200 200" aria-hidden>
    <circle cx="100" cy="98" r="86" fill="#FFD23F" opacity=".1" />
    <circle cx="100" cy="98" r="62" fill="#FFD23F" opacity=".1" />
    <path d="M58 60c-28 0-30 44 4 50M142 60c28 0 30 44-4 50" fill="none" stroke="#F2B705" strokeWidth="11" strokeLinecap="round" />
    <path d="M56 44h88v34c0 30-20 50-44 50s-44-20-44-50z" fill="#FFD23F" />
    <path d="M120 44h24v34c0 26-15 44-34 49 12-11 10-35 10-49z" fill="#F2B705" />
    <rect x="50" y="38" width="100" height="12" rx="6" fill="#FFE27A" />
    <polygon points="100,67 103.8,76.7 114.3,77.4 106.2,84 108.8,94.1 100,88.5 91.2,94.1 93.8,84 85.7,77.4 96.2,76.7" fill="#FFF4C2" />
    <rect x="92" y="126" width="16" height="20" fill="#F2B705" />
    <rect x="70" y="144" width="60" height="12" rx="4" fill="#FFD23F" />
    <rect x="60" y="155" width="80" height="22" rx="8" fill="#F2B705" />
    <rect x="84" y="162" width="32" height="8" rx="3" fill="#FFE27A" />
    <path transform="translate(38 42)" d="M0-9l2.5 6.5L9 0l-6.5 2.5L0 9l-2.5-6.5L-9 0l6.5-2.5z" fill="#FFE27A" />
    <path transform="translate(168 132) scale(.7)" d="M0-9l2.5 6.5L9 0l-6.5 2.5L0 9l-2.5-6.5L-9 0l6.5-2.5z" fill="#FFFFFF" />
    <path transform="translate(172 34) scale(.8)" d="M0-9l2.5 6.5L9 0l-6.5 2.5L0 9l-2.5-6.5L-9 0l6.5-2.5z" fill="#FFFFFF" opacity=".8" />
    <circle cx="28" cy="122" r="4" fill="#7DA2FF" />
    <circle cx="180" cy="90" r="3.5" fill="#5EEAD4" />
    <circle cx="150" cy="18" r="3" fill="#FF9F5A" />
  </svg>
);

/** The player's own games first (latest first), then the rest with the busiest boards first. */
function byInterest(stats: Stats | null, overview?: Overview["games"]) {
  const mine = new Map((stats?.games ?? []).filter((g) => g.lastPlayed || g.cleared).map((g, i) => [g.slug, i]));
  const order = [...LIVE_GAMES].sort((a, b) => (mine.get(a.slug) ?? 99) - (mine.get(b.slug) ?? 99) || (overview?.[b.slug]?.total ?? 0) - (overview?.[a.slug]?.total ?? 0));
  return { order, mine };
}

function Picker({
  slug,
  allBoard,
  overview,
  stats,
  onPick,
}: {
  slug: string | null;
  allBoard?: Board;
  overview?: Overview["games"];
  stats: Stats | null;
  onPick: (slug: string | null) => void;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const { order, mine } = byInterest(stats, overview);
  const q = query.trim().toLowerCase();
  const shown = order.filter((g) => !q || g.title.toLowerCase().includes(q));

  const sorted = !!overview && !!stats;
  // A board picked elsewhere on the page is brought into view here too, also after the scores have put the row in order.
  useEffect(() => {
    const box = row.current;
    const chip = box?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!box || !chip) return;
    const left = chip.offsetLeft - box.offsetLeft;
    if (left < box.scrollLeft || left + chip.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = left - 16;
  }, [slug, sorted]);

  const scroll = (way: number) => {
    const box = row.current;
    box?.scrollBy({ left: way * box.clientWidth * 0.8, behavior: "smooth" });
  };
  const sub = (g: GameEntry) => {
    const at = overview?.[g.slug];
    if (at?.you) return `${mine.has(g.slug) ? "Played recently · " : ""}You #${fmt(at.you.rank)}`;
    if (mine.has(g.slug)) return "Played recently";
    return at ? many(at.total, "player") : overview ? "No scores yet" : g.levels ? `${g.levels} levels` : "Best score";
  };

  return (
    <section className="boards" aria-labelledby="lb-boards">
      <div className="boards-h">
        <h2 id="lb-boards">Pick a board</h2>
        <div className="bsearch">
          <label className="sr" htmlFor="lb-q">
            Find a game&apos;s leaderboard
          </label>
          <Icon>
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </Icon>
          <input id="lb-q" type="search" placeholder="Find a game's board" value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
        </div>
        <div className="arrows">
          <button type="button" className="ab" aria-label="Scroll boards back" onClick={() => scroll(-1)}>
            <Icon width={2.2}>
              <path d="M15 6l-6 6 6 6" />
            </Icon>
          </button>
          <button type="button" className="ab" aria-label="Scroll boards forward" onClick={() => scroll(1)}>
            <Icon width={2.2}>
              <path d="M9 6l6 6-6 6" />
            </Icon>
          </button>
        </div>
      </div>
      <div className="brow" ref={row} role="group" aria-label="Leaderboards">
        <Chip game={null} name="All games" sub={allBoard?.you ? `Every game · You #${fmt(allBoard.you.rank)}` : "Every game"} on={!slug} onPick={() => onPick(null)} />
        {shown.map((g) => (
          <Chip key={g.slug} game={g} name={g.title} sub={sub(g)} on={g.slug === slug} onPick={() => onPick(g.slug)} />
        ))}
        {!shown.length && <span className="bempty">No game matches that name.</span>}
      </div>
    </section>
  );
}

function Chip({ game, name, sub, on, onPick }: { game: GameEntry | null; name: string; sub: string; on: boolean; onPick: () => void }) {
  return (
    <button type="button" className={`bchip ${on ? "on" : ""}`} aria-pressed={on} onClick={onPick}>
      <Tile game={game} />
      <span className="btxt">
        <span className="bname">{name}</span>
        <span className="bsub">{sub}</span>
      </span>
    </button>
  );
}

function StandingsSkeleton() {
  return (
    <>
      <div className="podium" aria-hidden>
        {[2, 1, 3].map((p) => (
          <div key={p} className={`col c${p}`}>
            <span className="av sk" />
            <span className="sk sk-n" />
            <div className="plat sk" />
          </div>
        ))}
      </div>
      <div className="sl" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="sl-r sk" />
        ))}
      </div>
    </>
  );
}

function Standings({ board, period, unit, selected, onPick }: { board: Board; period: Period; unit: string; selected: string | null; onPick: (id: string) => void }) {
  const [all, setAll] = useState(false);
  const { rows } = board;
  const rest = rows.slice(3);
  const shown = all ? rest : rest.slice(0, REST);
  // The player's own line is always there, even far down the board.
  const own = board.you && ![...rows.slice(0, 3), ...shown].some((r) => r.you) ? board.you : null;
  const detail = (r: BoardRow) => {
    if (period === "streak") return `Best run: ${many(r.bestStreak, "day")}`;
    return r.clears ? `${many(r.clears, "level")} · ${many(r.stars, "star")}` : "Best score in one run";
  };
  const label = (r: BoardRow) => `${ordinal(r.rank)} place, ${r.name}, ${withUnit(scoreOf(unit, r), unit)}. Show details`;

  const line = (r: BoardRow) => (
    <li key={r.id}>
      <button type="button" className={`sl-r ${r.you ? "me" : ""} ${r.id === selected ? "sel" : ""}`} aria-pressed={r.id === selected} aria-label={label(r)} onClick={() => onPick(r.id)}>
        <span className="sl-p">{fmt(r.rank)}</span>
        <span className="sl-av" style={{ background: colorOf(r) }}>
          {initialOf(r.name)}
        </span>
        <span className="sl-t">
          <span className="sl-n">
            <span className="nmt">{r.name}</span>
            {r.you && <span className="you">YOU</span>}
          </span>
          <span className="sl-d">{detail(r)}</span>
        </span>
        <span className="sl-v">
          {fmt(scoreOf(unit, r))}
          <span>{withUnit(scoreOf(unit, r), unit).split(" ")[1]}</span>
        </span>
      </button>
    </li>
  );

  return (
    <>
      <ol className="podium" aria-label="Top three">
        {[2, 1, 3].map((place) => {
          const r = rows[place - 1];
          if (!r) return <li key={place} className={`col c${place}`} aria-hidden />;
          return (
            <li key={r.id} className={`col c${place} ${r.you ? "me" : ""} ${r.id === selected ? "sel" : ""}`}>
              <button type="button" className="who" aria-label={label(r)} aria-pressed={r.id === selected} onClick={() => onPick(r.id)}>
                {place === 1 && (
                  <svg className="crown" viewBox="0 0 40 30" aria-hidden>
                    <path d="M5 25L2.5 7.5l10 8L20 2.5l7.5 13 10-8L35 25z" fill="#FFC814" />
                    <rect x="5" y="23" width="30" height="6" rx="2" fill="#E5A400" />
                    <circle cx="20" cy="15" r="2.6" fill="#FFF4C2" />
                  </svg>
                )}
                <span className="av" style={{ background: colorOf(r) }}>
                  {initialOf(r.name)}
                </span>
                <span className="nm">
                  <span className="nmt">{r.name}</span>
                  {r.you && <span className="you">YOU</span>}
                </span>
                <span className="pts">
                  {fmt(scoreOf(unit, r))} <span>{withUnit(scoreOf(unit, r), unit).split(" ")[1]}</span>
                </span>
              </button>
              <div className="plat" aria-hidden>
                {r.rank}
              </div>
            </li>
          );
        })}
      </ol>
      {(rest.length > 0 || own) && (
        <>
          <div className="sl-k">Rest of the board</div>
          <ol className="sl">
            {shown.map(line)}
            {own && line(own)}
          </ol>
          {shown.length < rest.length && (
            <button type="button" className="more" onClick={() => setAll(true)}>
              {board.total > rows.length ? `Show the top ${rows.length}` : `Show all ${board.total} players`}
            </button>
          )}
        </>
      )}
      <p className="st-f">Tap any player to see their details.</p>
    </>
  );
}

function Position({
  board,
  failed,
  account,
  stats,
  game,
  boardName,
  period,
  unit,
  onPeriod,
}: {
  board?: Board;
  failed: boolean;
  account: AccountState;
  stats: Stats | null;
  game: GameEntry | null;
  boardName: string;
  period: Period;
  unit: string;
  onPeriod: (p: Period) => void;
}) {
  const unfinished = stats?.games.find((g) => g.total && g.cleared < g.total)?.slug ?? TOP_GAMES[0].game.slug;
  const play = (
    <Link className="btn btn-b" href={playPath(game?.slug ?? unfinished)}>
      <Solid d="M7 4v16l13-8z" className="ic-s" />
      {game ? `Play ${game.title}` : "Play a level"}
    </Link>
  );
  const head = (
    <div className="card-k" id="lb-pos">
      Your position · {boardName}
    </div>
  );

  if (account.status === "signed-out" || account.status === "unavailable") {
    return (
      <article className="card pos" aria-labelledby="lb-pos">
        {head}
        <h3>Get your name on the board</h3>
        <p>{stats?.points ? `You already have ${fmt(stats.points)} points on this device. ` : ""}Sign in with Google to join. Your progress comes with you.</p>
        {account.status === "signed-out" && (
          <div className="gsi">
            <GoogleSignIn width={240} />
          </div>
        )}
        {play}
      </article>
    );
  }
  if (failed && !board) {
    return (
      <article className="card pos" aria-labelledby="lb-pos">
        {head}
        <h3>Your rank will be back soon</h3>
        <p>The scores can&apos;t be loaded right now. Levels you clear still count.</p>
        {play}
      </article>
    );
  }
  if (!board) {
    return (
      <article className="card pos" aria-labelledby="lb-pos" aria-busy>
        {head}
        <span className="sk sk-pos" />
      </article>
    );
  }

  const { you, ranks, next } = board;
  const mine = you ? scoreOf(unit, you) : 0;
  const lead = you?.rank === 1 ? board.rows.find((r) => !r.you) : undefined;
  const ahead = you && next ? { name: next.name, score: scoreOf(unit, next) } : null;

  /** "3 stars", or the levels that settle it when the stars are equal. */
  const gap = (higher: { value: number }, lower: { value: number }) => {
    const n = scoreOf(unit, higher) - scoreOf(unit, lower);
    return n || unit !== "stars" ? withUnit(n, unit) : many(higher.value - lower.value, "level");
  };
  let message = "Clear a level to join this board.";
  if (game && isEndless(game.slug)) message = "Finish a run to join this board.";
  if (you?.rank === 1) {
    if (!lead) message = "You are the only one on this board so far. Keep playing to stay on top.";
    else if (lead.value === you.value) message = `You share the top spot with ${stop(lead.name)} Keep playing to pull ahead.`;
    else message = `You lead this board by ${gap(you, lead)}. Keep playing to stay on top.`;
  } else if (you) {
    message = next ? `${gap(next, you)} behind ${stop(next.name)} Pass them to move up.` : "Keep playing to move up the board.";
  }
  const pct = !you ? 0 : you.rank === 1 ? 100 : ahead?.score ? Math.min(100, Math.max(6, Math.round((mine / ahead.score) * 100))) : 6;

  return (
    <article className="card pos" aria-labelledby="lb-pos">
      {head}
      <div className="card-big">
        {you ? `#${fmt(you.rank)}` : "Not ranked yet"}{" "}
        {you && (
          <span>
            of {many(board.total, "player")} · {PERIODS[period].short}
          </span>
        )}
      </div>
      <p>{message}</p>
      {you && (
        <>
          <div className="bar" aria-hidden>
            <i style={{ width: `${pct}%` }} />
          </div>
          <div className="bar-l">
            <span>You · {withUnit(mine, unit)}</span>
            <span>{you.rank === 1 ? "Top spot" : ahead && `${ahead.name} · ${fmt(ahead.score)}`}</span>
          </div>
        </>
      )}
      {!(game && isEndless(game.slug)) && (
        <div className="pt-g" role="group" aria-label="Your rank in each period">
          {PLAYED.map((p) => {
            const at = ranks[p];
            const u = unitOf(p, game?.slug ?? null);
            const score = at ? withUnit(scoreOf(u, at), u) : "No score yet";
            return (
              <button
                key={p}
                type="button"
                className={`pt ${p === period ? "on" : ""}`}
                aria-pressed={p === period}
                aria-label={`${PERIODS[p].label}: ${at ? `you are number ${at.rank} with ${score}` : "no score yet"}`}
                onClick={() => onPeriod(p)}
              >
                <span className="pt-k">{PERIODS[p].label}</span>
                <span className="pt-r">{at ? `#${fmt(at.rank)}` : "–"}</span>
                <span className="pt-v">{score}</span>
              </button>
            );
          })}
        </div>
      )}
      {play}
    </article>
  );
}

function Player({ row, boardName, period, unit, overview }: { row: BoardRow; boardName: string; period: Period; unit: string; overview?: Overview["games"] }) {
  const score = withUnit(scoreOf(unit, row), unit);
  const endless = unit === "pts" && !row.clears;
  const facts: [string, string][] = endless
    ? [["Best score", fmt(row.value)], ["Rank", `#${fmt(row.rank)}`]]
    : period === "streak"
      ? [["Day streak", score], ["Best streak", many(row.bestStreak, "day")], ["Levels this week", fmt(row.clears)], ["Stars this week", fmt(row.stars)]]
      : [[PERIODS[period].label, score], ["Levels", fmt(row.clears)], ["Stars", fmt(row.stars)], ["Day streak", many(row.streak ?? 0, "day")]];
  const best = gameOf(row.best);
  const top3 = overview && Object.values(overview).filter((g) => g.top.some((r) => r.id === row.id)).length;

  return (
    <article className="card pd" id="player" aria-labelledby="lb-pd">
      <div className="card-k" id="lb-pd">
        Player details
      </div>
      <div className="pd-h">
        <span className="pd-av" style={{ background: colorOf(row) }} aria-hidden>
          {initialOf(row.name)}
        </span>
        <div className="pd-t">
          <div className="pd-n">
            <span className="nmt">{row.name}</span>
            {row.you && <span className="you">YOU</span>}
          </div>
          <div className="pd-s">
            #{fmt(row.rank)} on {boardName} · {PERIODS[period].short}
          </div>
        </div>
      </div>
      <dl className="pd-g">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {(best || top3 !== undefined) && (
        <div className="pd-b">
          {best && (
            <>
              <Tile game={best} />
              <span className="pd-bt">
                Best game<b>{best.title}</b>
              </span>
            </>
          )}
          {top3 !== undefined && (
            <span className="pd-bt end">
              Top 3 on<b>{many(top3, "game board")}</b>
            </span>
          )}
        </div>
      )}
      <Link className="pd-go" href={row.you ? "/profile" : `/player/${row.id}`}>
        Open profile
        <Chevron className="ic-s" />
      </Link>
    </article>
  );
}

function Minis({ slug, period, overview, stats, onPick }: { slug: string | null; period: Period; overview?: Overview["games"]; stats: Stats | null; onPick: (slug: string) => void }) {
  const [all, setAll] = useState(false);
  const games = byInterest(stats, overview).order.filter((g) => overview?.[g.slug]?.top.length);
  const shown = all ? games : games.slice(0, MINIS);

  return (
    <section className="mini" aria-labelledby="lb-mini">
      <div className="mini-h">
        <h2 id="lb-mini">Every game&apos;s board</h2>
        <p>Top 3 in each game · {PERIODS[period].short}</p>
      </div>
      {overview && !games.length && <p className="card mini-no">No game has a score for this period yet. Clear a level to start one.</p>}
      <div className="mgrid" aria-busy={!overview}>
        {!overview && [0, 1, 2].map((i) => <span key={i} className="mb sk" />)}
        {shown.map((g) => {
          const at = overview![g.slug];
          const on = g.slug === slug;
          const unit = unitOf(period, g.slug);
          return (
            <article key={g.slug} className={`mb ${on ? "on" : ""}`}>
              <div className="mb-h">
                <Tile game={g} />
                <h3 className="mb-n">{g.title}</h3>
                <span className="mb-u">{isEndless(g.slug) ? "best score" : unit}</span>
              </div>
              <ol className="mb-l">
                {at.top.map((r, i) => (
                  <MiniLine key={r.id} r={r} place={i + 1} unit={unit} />
                ))}
              </ol>
              <div className="mb-f">
                <span className="mb-you">
                  {at.you ? (
                    <>
                      You <b>#{fmt(at.you.rank)}</b> · {withUnit(scoreOf(unit, at.you), unit)}
                    </>
                  ) : (
                    many(at.total, "player")
                  )}
                </span>
                <button type="button" className="mb-all" aria-label={on ? `${g.title} board is showing above` : `See the full ${g.title} board`} onClick={() => onPick(g.slug)}>
                  {on ? "Showing" : "See all"}
                  <Chevron className="ic-s" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {shown.length < games.length && (
        <button type="button" className="more" onClick={() => setAll(true)}>
          Show all {games.length} game boards
        </button>
      )}
    </section>
  );
}

function MiniLine({ r, place, unit }: { r: MiniRow; place: number; unit: string }) {
  return (
    <li className={`mb-r r${place} ${r.you ? "me" : ""}`}>
      <span className="mb-p">{r.rank}</span>
      <span className="mb-av" style={{ background: colorOf(r) }} aria-hidden>
        {initialOf(r.name)}
      </span>
      <span className="mb-nm">{r.name}</span>
      <span className="mb-v">{fmt(scoreOf(unit, r))}</span>
    </li>
  );
}
