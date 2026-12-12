"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BADGES } from "@/lib/player/badges";
import { fetchBoard, signOut, type BoardRow } from "@/lib/player/account";
import { useAccount, useStats } from "@/lib/player/hooks";
import { addDays, localDay, playerLevel, type GameStat, type Profile, type Stats } from "@/lib/player/profile";
import { PREVIEWS } from "@/components/home/previews";
import BadgeMedal, { FlameIcon } from "./BadgeMedal";
import GoogleSignIn from "./GoogleSignIn";

const fmt = (n: number) => n.toLocaleString("en-US");

function playTime(ms: number) {
  const m = Math.round(ms / 60_000);
  if (m < 60) return `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const TITLES = ["Newcomer", "Puzzler", "Thinker", "Solver", "Strategist", "Mastermind", "Legend"];
const titleFor = (level: number) => TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 4))];

export default function ProfileView() {
  const { profile, stats } = useStats();
  const account = useAccount();

  if (!profile || !stats) return <ProfileSkeleton />;
  return (
    <main className="pl-page mx-auto w-full max-w-[1120px] px-4 pt-6 pb-20 sm:px-8 sm:pt-8">
      <Hero stats={stats} profile={profile} />
      {account.status === "signed-out" && <SaveBanner />}
      <StatGrid stats={stats} />
      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <StreakCalendar days={profile.days} stats={stats} />
        <RankCard stats={stats} />
      </div>
      <BadgeShelf profile={profile} stats={stats} />
      <GameShelf games={stats.games} />
    </main>
  );
}

function ProfileSkeleton() {
  return (
    <main className="pl-page mx-auto w-full max-w-[1120px] px-4 pt-6 pb-20 sm:px-8 sm:pt-8" aria-busy>
      <div className="pl-skel h-[220px] rounded-3xl" />
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="pl-skel h-[104px] rounded-2xl" />
        ))}
      </div>
    </main>
  );
}

function Hero({ stats, profile }: { stats: Stats; profile: Profile }) {
  const account = useAccount();
  const user = account.status === "signed-in" ? account.user : null;
  const lvl = playerLevel(stats.points);
  const since = new Date(profile.since).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const initial = (user?.name || "P").trim()[0]?.toUpperCase() ?? "P";

  return (
    <section className="pl-hero">
      <div className="pl-hero-glow" aria-hidden />
      <div className="relative flex flex-col gap-6 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4 sm:gap-5">
          <div className="pl-avatar-ring">
            {user?.picture ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.picture} alt="" referrerPolicy="no-referrer" className="pl-avatar" width={88} height={88} />
            ) : (
              <span className="pl-avatar pl-avatar-guest">{user ? initial : "?"}</span>
            )}
            <span className="pl-avatar-level" title={`Player level ${lvl.level}`}>
              {lvl.level}
            </span>
          </div>
          <div className="min-w-0">
            <p className="pl-hero-kicker">{titleFor(lvl.level)}</p>
            <h1 className="truncate text-[26px] leading-tight font-extrabold sm:text-[34px]">{user ? user.name : "Guest player"}</h1>
            <p className="pl-hero-sub mt-1 flex flex-wrap items-center gap-x-2 text-[14px]">
              <span>Playing since {since}</span>
              <span aria-hidden className="hidden sm:inline">
                ·
              </span>
              <SyncStatus />
            </p>
            <div className="mt-3 max-w-[340px]">
              <div className="flex justify-between text-[12px] font-semibold">
                <span>Level {lvl.level}</span>
                <span className="pl-hero-sub">
                  {fmt(lvl.into)} / {fmt(lvl.span)} XP
                </span>
              </div>
              <div className="pl-xp mt-1.5">
                <span style={{ width: `${Math.max(3, (lvl.into / lvl.span) * 100)}%` }} />
              </div>
            </div>
          </div>
        </div>
        <div className="pl-streak-card">
          <FlameIcon size={44} className={stats.streak ? "pl-flame-live" : "pl-flame-off"} />
          <div>
            <p className="text-[40px] leading-none font-extrabold tabular-nums">{stats.streak}</p>
            <p className="text-[13px] font-semibold opacity-85">day streak</p>
          </div>
          <p className="pl-streak-note">
            {stats.playedToday ? "Today's done. See you tomorrow!" : stats.streak ? "Clear a level today to keep it going" : "Clear a level to start a streak"}
          </p>
        </div>
      </div>
    </section>
  );
}

function SyncStatus() {
  const account = useAccount();
  if (account.status === "signed-in") {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span className={`pl-dot ${account.error ? "is-warn" : account.syncing ? "is-busy" : ""}`} />
        {account.error ? account.error : account.syncing ? "Syncing…" : "Synced to your account"}
        <button type="button" onClick={signOut} className="pl-link ml-1 cursor-pointer">
          Sign out
        </button>
      </span>
    );
  }
  if (account.status === "loading") return <span>Checking account…</span>;
  return <span>Saved on this device</span>;
}

function SaveBanner() {
  return (
    <section className="pl-card pl-save mt-5 flex flex-col items-center gap-4 p-5 sm:flex-row sm:p-6">
      <span className="pl-save-icon" aria-hidden>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.6A3.8 3.8 0 0 1 17.5 18z" />
          <path d="M12 11v5M9.8 13.2 12 11l2.2 2.2" />
        </svg>
      </span>
      <div className="flex-1 text-center sm:text-left">
        <h2 className="text-[18px] font-bold">Keep your progress forever</h2>
        <p className="pl-muted mt-0.5 text-[14px]">Your progress is saved in this browser. Sign in to back it up, play on any device and join the leaderboard.</p>
      </div>
      <GoogleSignIn width={240} />
    </section>
  );
}

const TILE_ICONS = {
  levels: <path d="M4 5h16v4H4zM4 11h10v4H4zM4 17h6v3H4z" />,
  stars: <path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" />,
  games: <path d="M7 7h10a4 4 0 0 1 4 4v3a3 3 0 0 1-5.4 1.8L14.5 14h-5l-1.1 1.8A3 3 0 0 1 3 14v-3a4 4 0 0 1 4-4zm0 3v1.5H5.5V13H7v1.5h1.5V13H10v-1.5H8.5V10z" />,
  time: <path d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zm-1 4v6l5 3 1-1.6-4-2.4V7z" />,
  best: <path d="M12 2.5c.5 3.2 4.5 5.3 4.5 10a4.5 4.5 0 0 1-9 0c0-2.2 1.2-3.7 2.2-4.7.2 1.4.9 2.5 1.9 2.9-.6-2.6-.1-5.7.4-8.2z" />,
  points: <path d="M13.5 2.5L5 13.5h6l-1 8 8.5-11h-6z" />,
};

function StatGrid({ stats }: { stats: Stats }) {
  const tiles: { key: keyof typeof TILE_ICONS; label: string; value: string; sub?: string; color: string }[] = [
    { key: "levels", label: "Levels cleared", value: fmt(stats.clears), sub: `across ${stats.gamesPlayed} ${stats.gamesPlayed === 1 ? "game" : "games"}`, color: "#1072ED" },
    { key: "stars", label: "Stars", value: fmt(stats.stars), sub: `${fmt(stats.threeStars)} perfect levels`, color: "#E0A800" },
    { key: "games", label: "Games played", value: `${stats.gamesPlayed}`, sub: `of ${stats.gamesTotal} games`, color: "#7C4DFF" },
    { key: "time", label: "Play time", value: playTime(stats.playMs), sub: "active play", color: "#12A594" },
    { key: "best", label: "Best streak", value: `${stats.bestStreak}`, sub: stats.bestStreak === 1 ? "day" : "days", color: "#FF6B1A" },
    { key: "points", label: "Points", value: fmt(stats.points), sub: "your XP", color: "#E5484D" },
  ];
  return (
    <section aria-label="Your stats" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {tiles.map((t, i) => (
        <div key={t.key} className="pl-card pl-tile pl-rise" style={{ "--d": `${i * 50}ms`, "--c": t.color } as React.CSSProperties}>
          <span className="pl-tile-icon" aria-hidden>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              {TILE_ICONS[t.key]}
            </svg>
          </span>
          <p className="mt-3 text-[26px] leading-none font-extrabold tabular-nums">{t.value}</p>
          <p className="mt-1.5 text-[13px] font-semibold">{t.label}</p>
          {t.sub && <p className="pl-muted truncate text-[12px]">{t.sub}</p>}
        </div>
      ))}
    </section>
  );
}

const WEEKS = 20;

function StreakCalendar({ days, stats }: { days: Record<string, number>; stats: Stats }) {
  const today = localDay();
  const { weeks, months, activeDays } = useMemo(() => {
    const [y, m, d] = today.split("-").map(Number);
    const dow = (new Date(y, m - 1, d).getDay() + 6) % 7; // Monday first
    const start = addDays(today, -(WEEKS - 1) * 7 - dow);
    const weeks: { day: string; n: number; future: boolean }[][] = [];
    const months: { col: number; label: string }[] = [];
    let activeDays = 0;
    for (let w = 0; w < WEEKS; w++) {
      const col: { day: string; n: number; future: boolean }[] = [];
      for (let i = 0; i < 7; i++) {
        const day = addDays(start, w * 7 + i);
        const n = days[day] ?? 0;
        if (n && day <= today) activeDays++;
        col.push({ day, n, future: day > today });
        if (day.endsWith("-01") || (w === 0 && i === 0)) {
          const [yy, mm] = day.split("-").map(Number);
          months.push({ col: w, label: new Date(yy, mm - 1, 1).toLocaleDateString("en-US", { month: "short" }) });
        }
      }
      weeks.push(col);
    }
    return { weeks, months: months.filter((mo, i, a) => i === 0 || mo.col - a[i - 1].col >= 3), activeDays };
  }, [days, today]);

  const level = (n: number) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);

  return (
    <section className="pl-card p-5 sm:p-6" aria-labelledby="cal-h">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="cal-h" className="text-[19px] font-bold">
            Play streak
          </h2>
          <p className="pl-muted text-[13px]">
            {activeDays} active {activeDays === 1 ? "day" : "days"} in the last {WEEKS} weeks
          </p>
        </div>
        <div className="flex gap-4 text-[13px]">
          <span>
            <b className="tabular-nums">{stats.streak}</b> <span className="pl-muted">current</span>
          </span>
          <span>
            <b className="tabular-nums">{stats.bestStreak}</b> <span className="pl-muted">best</span>
          </span>
        </div>
      </div>
      <div className="pl-cal-scroll mt-4">
        <div className="pl-cal" style={{ gridTemplateColumns: `22px repeat(${WEEKS}, 1fr)` }}>
          <span />
          {weeks.map((_, w) => (
            <span key={w} className="pl-cal-month">
              {months.find((m) => m.col === w)?.label ?? ""}
            </span>
          ))}
          {Array.from({ length: 7 }, (_, row) => (
            <Row key={row} row={row} weeks={weeks} today={today} level={level} />
          ))}
        </div>
      </div>
      <div className="pl-muted mt-3 flex items-center justify-end gap-1.5 text-[11px]">
        Less
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={`pl-cell l${l}`} style={{ width: 11, height: 11 }} />
        ))}
        More
      </div>
    </section>
  );
}

function Row({ row, weeks, today, level }: { row: number; weeks: { day: string; n: number; future: boolean }[][]; today: string; level: (n: number) => number }) {
  return (
    <>
      <span className="pl-cal-dow">{row % 2 === 0 ? ["Mon", "", "Wed", "", "Fri", "", "Sun"][row] : ""}</span>
      {weeks.map((col) => {
        const c = col[row];
        const label = new Date(`${c.day}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        return (
          <span
            key={c.day}
            className={`pl-cell l${level(c.n)}${c.day === today ? " is-today" : ""}${c.future ? " is-future" : ""}`}
            title={c.future ? undefined : `${label}: ${c.n ? `${c.n} ${c.n === 1 ? "level" : "levels"}` : "no play"}`}
          />
        );
      })}
    </>
  );
}

function RankCard({ stats }: { stats: Stats }) {
  const account = useAccount();
  const signedIn = account.status === "signed-in";
  const syncedAt = signedIn ? account.syncedAt : 0;
  const [rank, setRank] = useState<{ week: BoardRow | null; all: BoardRow | null; total: number } | null>(null);

  useEffect(() => {
    if (!signedIn || !syncedAt) return;
    let live = true;
    Promise.all([fetchBoard("week"), fetchBoard("all")])
      .then(([w, a]) => live && setRank({ week: w.you, all: a.you, total: a.total }))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [signedIn, syncedAt]);

  return (
    <section className="pl-card pl-rank flex flex-col p-5 sm:p-6" aria-labelledby="rank-h">
      <div className="flex items-center gap-2">
        <span className="pl-trophy" aria-hidden>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M7 3.5h10v2h3v2.5a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.8V17h3v3.5H8V17h3v-2.2A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5.5h3zM6 7.5V8a2 2 0 0 0 1 1.7V7.5zm11 0v2.2A2 2 0 0 0 18 8v-.5z" />
          </svg>
        </span>
        <h2 id="rank-h" className="text-[19px] font-bold">
          Leaderboard
        </h2>
      </div>
      {signedIn ? (
        <div className="mt-4 grid flex-1 grid-cols-2 gap-3">
          <RankStat label="This week" row={rank?.week ?? null} loading={!rank} />
          <RankStat label="All time" row={rank?.all ?? null} loading={!rank} />
        </div>
      ) : (
        <p className="pl-muted mt-3 flex-1 text-[14px]">
          You have <b className="text-(--h-text)">{fmt(stats.points)} points</b>. Sign in to see where that puts you among other players.
        </p>
      )}
      <Link href="/leaderboard" className="pl-btn mt-4">
        See the leaderboard
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    </section>
  );
}

function RankStat({ label, row, loading }: { label: string; row: BoardRow | null; loading: boolean }) {
  return (
    <div className="pl-rank-stat">
      <p className="pl-muted text-[12px] font-semibold tracking-wide uppercase">{label}</p>
      <p className="mt-1 text-[30px] leading-none font-extrabold tabular-nums">{loading ? "…" : row ? `#${row.rank}` : "–"}</p>
      <p className="pl-muted mt-1 text-[12px]">{loading ? "" : row ? `${fmt(row.value)} pts` : "No points yet"}</p>
    </div>
  );
}

const TIER_ORDER = { platinum: 0, gold: 1, silver: 2, bronze: 3 };

function BadgeShelf({ profile, stats }: { profile: Profile; stats: Stats }) {
  const list = useMemo(
    () =>
      BADGES.map((b) => {
        const [have, need] = b.progress(stats);
        return { ...b, have: Math.min(have, need), need, at: profile.badges[b.id] ?? 0 };
      }).sort((a, b) => (b.at ? 1 : 0) - (a.at ? 1 : 0) || (a.at && b.at ? b.at - a.at : b.have / b.need - a.have / a.need || TIER_ORDER[b.tier] - TIER_ORDER[a.tier])),
    [profile.badges, stats],
  );
  const earned = list.filter((b) => b.at).length;

  return (
    <section id="badges" className="mt-10 scroll-mt-24" aria-labelledby="badges-h">
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 id="badges-h" className="text-[24px] font-bold">
          Badges
        </h2>
        <span className="pl-muted text-[14px] font-semibold">
          {earned} of {BADGES.length} earned
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((b) => (
          <div key={b.id} className={`pl-card pl-badge ${b.at ? "is-earned" : ""}`} title={b.at ? `Earned ${new Date(b.at).toLocaleDateString()}` : undefined}>
            <BadgeMedal tier={b.tier} glyph={b.glyph} locked={!b.at} size={58} />
            <p className="mt-3 text-[15px] leading-tight font-bold">{b.name}</p>
            <p className="pl-muted mt-1 text-[12.5px] leading-snug">{b.desc}</p>
            {b.at ? (
              <p className={`pl-tier-label pl-tier-${b.tier} mt-auto pt-3`}>{b.tier}</p>
            ) : (
              <div className="mt-auto w-full pt-3">
                <div className="pl-bar">
                  <span style={{ width: `${(b.have / b.need) * 100}%` }} />
                </div>
                <p className="pl-muted mt-1 text-[11.5px] tabular-nums">
                  {fmt(b.have)} / {fmt(b.need)}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function GameShelf({ games }: { games: GameStat[] }) {
  return (
    <section className="mt-10" aria-labelledby="games-h">
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 id="games-h" className="text-[24px] font-bold">
          Your games
        </h2>
        <Link href="/#games" className="pl-link text-[14px] font-semibold">
          Browse all games
        </Link>
      </div>
      {games.length === 0 ? (
        <div className="pl-card flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-[18px] font-bold">No games played yet</p>
          <p className="pl-muted max-w-sm text-[14px]">Clear your first level and your progress, stars and streak will show up here.</p>
          <Link href="/#games" className="pl-btn mt-2">
            Pick a game
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <GameCard key={g.slug} g={g} />
          ))}
        </div>
      )}
    </section>
  );
}

function GameCard({ g }: { g: GameStat }) {
  const done = g.total > 0 && g.cleared >= g.total;
  const Art = PREVIEWS[g.slug];
  const pct = g.total ? (g.cleared / g.total) * 100 : 0;
  return (
    <Link href={`/games/${g.slug}`} className="pl-card pl-game group">
      <span className={`pl-game-art bg-gradient-to-br ${g.accent}`} aria-hidden>
        {Art ? <Art /> : <span className="pl-game-letter">{g.title.slice(0, 1)}</span>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[16px] font-bold">{g.title}</span>
          {done && <span className="pl-done">Complete</span>}
        </span>
        {g.total ? (
          <>
            <span className="pl-muted mt-0.5 flex items-center gap-2 text-[12.5px] whitespace-nowrap">
              <span>
                {g.cleared} / {g.total} levels
              </span>
              <span aria-hidden>·</span>
              <span>
                <span className="text-[#E0A800]">★</span> {g.stars} / {g.total * 3}
              </span>
            </span>
            <span className="pl-bar mt-2 block">
              <span style={{ width: `${Math.max(pct, 2)}%` }} />
            </span>
          </>
        ) : (
          <span className="pl-muted mt-0.5 block text-[12.5px]">Best score {fmt(g.best)}</span>
        )}
      </span>
      <span className="pl-game-go" aria-hidden>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5.5v13l10.5-6.5z" />
        </svg>
      </span>
      <span className="sr-only">{done || !g.total ? "Play" : `Continue at level ${g.next}`}</span>
    </Link>
  );
}
