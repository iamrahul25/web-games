"use client";

import { useEffect, useMemo, useState } from "react";
import type { ViewProps } from "../DeveloperApp";
import { type PlayerDetail, type PlayerRow, type Players, useAdmin } from "../api";
import { Card, ColumnChart, Kpi, SortTh, Skeleton } from "../charts";
import { ago, clock, day, duration, guestName, longDay, minutes, num } from "../format";
import { GameName, OUTCOMES, gameTitle, reasonLabel } from "../meta";
import { suspicionText } from "@/lib/player/account";
import { ErrorBox } from "./common";

type Key = "activeMinutes" | "days" | "sessions" | "games" | "firstClears" | "stars" | "lastAt";

function Avatar({ p, size = 32 }: { p: { id: string; user: { name: string; picture: string } | null }; size?: number }) {
  if (p.user?.picture)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={p.user.picture} alt="" width={size} height={size} className="shrink-0 rounded-full" referrerPolicy="no-referrer" />;
  const hue = [...p.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white" style={{ width: size, height: size, background: `hsl(${hue} 45% 52%)` }}>
      {p.user ? p.user.name.charAt(0).toUpperCase() : "G"}
    </span>
  );
}

export function PlayersView({ days, stamp, go, setBusy }: ViewProps) {
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "activeMinutes", dir: -1 });
  const [signedOnly, setSignedOnly] = useState(false);
  const { data, error, loading, reload } = useAdmin<Players>(`/players?days=${days}${query ? `&q=${encodeURIComponent(query)}` : ""}`, { stamp });
  useEffect(() => setBusy(loading), [loading, setBusy]);
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 300);
    return () => clearTimeout(t);
  }, [q]);

  const rows = useMemo(() => {
    const list = (data?.players ?? []).filter((p) => !signedOnly || p.user);
    const v = (p: PlayerRow) => (sort.key === "lastAt" ? new Date(p.lastAt).getTime() : p[sort.key]);
    return list.toSorted((a, b) => (v(a) - v(b)) * sort.dir);
  }, [data, sort, signedOnly]);

  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return <Skeleton className="h-[600px]" />;
  const t = data.totals;
  const th = { sort, setSort };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Kpi label="Players" value={num(t.players)} />
        <Kpi label="New players" value={num(t.newPlayers)} />
        <Kpi label="Signed in" value={num(t.signedIn)} hint="Players in this range who were signed in" />
        <Kpi label="Accounts" value={num(t.accounts)} hint="All Google accounts ever" />
        <Kpi label="New accounts" value={num(t.newAccounts)} hint="Accounts created in this range" />
      </div>

      {!!data.suspects?.length && (
        <section className="dash-card px-5 py-4">
          <h3 className="text-[15px] font-semibold">Suspicious or hidden players</h3>
          <p className="mt-0.5 text-xs text-(--d-sub)">Their results look made up, or an admin hid them. Open the player to hide them from the leaderboards or show them again.</p>
          <ul className="mt-3 space-y-2 text-sm">
            {data.suspects.map((s) => (
              <li key={s.profileId} className="flex flex-wrap items-baseline gap-x-3">
                <a href={`${data.profileSite ?? ""}/player/${s.profileId}`} className="font-semibold underline">
                  {s.name}
                </a>
                <span>{num(s.points)} points</span>
                {s.hidden && <span className="text-(--d-sub)">Hidden</span>}
                <span className="text-(--d-sub)">{suspicionText(s.why)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="dash-card">
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold">Players</h3>
            <p className="mt-0.5 text-xs text-(--d-sub)">Top 200 by play time{query ? ` matching “${query}”` : ""}. An account is one player on all its browsers; guests are browsers that never signed in.</p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-(--d-sub)">
              <input type="checkbox" checked={signedOnly} onChange={(e) => setSignedOnly(e.target.checked)} className="accent-(--d-accent)" />
              Signed in only
            </label>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, email or player id"
              aria-label="Search players"
              className="h-9 w-64 rounded-lg bg-(--d-hover) px-3 text-sm ring-1 ring-(--d-line) outline-none focus:ring-(--d-accent)"
            />
          </div>
        </header>
        <div className="max-h-[640px] overflow-auto">
          <table className="dash-table w-full text-sm">
            <thead>
              <tr>
                <th className="pl-5!">Player</th>
                <SortTh k="days" {...th} title="Days with any play in this range">
                  Days
                </SortTh>
                <SortTh k="activeMinutes" {...th}>
                  Play time
                </SortTh>
                <SortTh k="sessions" {...th}>
                  Sessions
                </SortTh>
                <SortTh k="games" {...th}>
                  Games
                </SortTh>
                <SortTh k="firstClears" {...th} title="Levels cleared for the first time (last 45 days at most)">
                  Cleared
                </SortTh>
                <SortTh k="stars" {...th}>
                  Stars
                </SortTh>
                <SortTh k="lastAt" {...th} className="pr-5!">
                  Last seen
                </SortTh>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id} className="dash-row" onClick={() => go(`players/${p.id}`)}>
                  <td className="pl-5!">
                    <span className="inline-flex items-center gap-2.5">
                      <Avatar p={p} />
                      <span className="min-w-0">
                        <span className="block max-w-56 truncate font-medium">{p.user?.name || guestName(p.id)}</span>
                        <span className="block max-w-56 truncate text-xs text-(--d-faint)">
                          {p.user?.email ?? (p.firstDay ? `First seen ${day(p.firstDay)}` : "Returning guest")}
                        </span>
                      </span>
                    </span>
                  </td>
                  <td>{num(p.days)}</td>
                  <td className="font-semibold">{minutes(p.activeMinutes)}</td>
                  <td>{num(p.sessions)}</td>
                  <td>{num(p.games)}</td>
                  <td>{num(p.firstClears)}</td>
                  <td>{num(p.stars)}</td>
                  <td className="pr-5! text-(--d-sub)">{ago(p.lastAt)}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={8} className="py-10 text-center! text-(--d-faint)">
                    No players found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function PlayerDetailView({ id, stamp, go, setBusy }: ViewProps & { id: string }) {
  const { data, error, loading, reload, fetchedAt } = useAdmin<PlayerDetail>(`/players/${encodeURIComponent(id)}`, { stamp });
  useEffect(() => setBusy(loading), [loading, setBusy]);
  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return <Skeleton className="h-[600px]" />;

  const total = data.days.reduce((s, d) => s + d.activeMinutes, 0);
  const sessions = data.days.reduce((s, d) => s + d.sessions, 0);
  const cleared = data.games.reduce((s, g) => s + g.levelsCleared, 0);
  const first = data.days[0]?.day;

  // Every day from the first visit to today, so gaps show.
  const daily = [];
  if (first) {
    const byDay = new Map(data.days.map((d) => [d.day, d]));
    for (let t = Date.parse(`${first}T00:00:00Z`); t <= fetchedAt; t += 86400000) {
      const d = new Date(t).toISOString().slice(0, 10);
      daily.push({ day: d, minutes: byDay.get(d)?.activeMinutes ?? 0, games: byDay.get(d)?.games ?? [] });
    }
  }

  return (
    <div className="space-y-5">
      <section className="dash-card flex flex-wrap items-center gap-5 p-5">
        <Avatar p={data} size={56} />
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="text-xl font-semibold">{data.user?.name || guestName(data.id)}</h2>
          <p className="mt-0.5 text-sm text-(--d-sub)">{data.user ? data.user.email : "Guest: never signed in"}</p>
          <p className="mt-1 font-mono text-xs break-all text-(--d-faint)">{data.id}</p>
          {data.user && data.browsers.length > 0 && (
            <p className="mt-0.5 text-xs text-(--d-faint)" title={data.browsers.join("\n")}>
              Played on {num(data.browsers.length)} {data.browsers.length === 1 ? "browser" : "browsers"}
            </p>
          )}
          {data.profileId ? (
            <a
              href={`${data.profileSite ?? ""}/player/${data.profileId}`}
              target="_blank"
              rel="noopener"
              className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-(--d-accent-wash) px-3 text-xs font-semibold text-(--d-accent) ring-1 ring-(--d-accent)/30 hover:ring-(--d-accent)"
            >
              View full profile
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
              </svg>
            </a>
          ) : (
            <p className="mt-2 text-xs text-(--d-faint)">{data.user ? "No synced profile yet" : "No profile: every browser that keeps no storage shares this id"}</p>
          )}
        </div>
        <dl className="grid w-full grid-cols-2 gap-x-8 gap-y-3 sm:w-auto sm:grid-cols-4">
          {(
            [
              ["First seen", first ? day(first) : "–"],
              ["Days played", num(data.days.length)],
              ["Play time", minutes(total)],
              ["Levels cleared", num(cleared)],
            ] as const
          ).map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-(--d-sub)">{k}</dt>
              <dd className="mt-0.5 text-lg font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Card title="Play time per day" sub={`${num(sessions)} sessions over ${num(data.days.length)} days (activity is kept 90 days)`} table={{ head: ["Day", "Minutes", "Games"], rows: daily.map((d) => [day(d.day), d.minutes.toFixed(1), d.games.map(gameTitle).join(", ")]) }}>
        <ColumnChart
          rows={daily}
          x={(d) => day(d.day)}
          tip={(d) => longDay(d.day)}
          format={(v) => minutes(v)}
          height={180}
          series={[{ label: "Play time", color: "var(--c-1)", value: (d) => d.minutes }]}
          extra={(d) => (d.games.length ? [{ label: "Games", value: d.games.map(gameTitle).slice(0, 3).join(", ") + (d.games.length > 3 ? "…" : "") }] : [])}
        />
      </Card>

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="dash-card min-w-0 xl:col-span-7">
          <header className="px-5 pt-4 pb-3">
            <h3 className="text-[15px] font-semibold">Games</h3>
            <p className="mt-0.5 text-xs text-(--d-sub)">From attempts in the last 45 days</p>
          </header>
          <div className="overflow-x-auto">
            <table className="dash-table w-full text-sm">
              <thead>
                <tr>
                  <th className="pl-5!">Game</th>
                  <th>Cleared</th>
                  <th>Furthest</th>
                  <th>Attempts</th>
                  <th>Gave up</th>
                  <th>Play time</th>
                  <th className="pr-5!">Last played</th>
                </tr>
              </thead>
              <tbody>
                {data.games.map((g) => (
                  <tr key={g.game} className="dash-row" onClick={() => go(`games/${g.game}`)}>
                    <td className="pl-5!">
                      <GameName slug={g.game} size={24} />
                    </td>
                    <td>{g.bestScore !== null ? `best ${num(g.bestScore)}` : num(g.levelsCleared)}</td>
                    <td>{g.bestScore !== null ? "–" : g.maxLevel ? `Level ${g.maxLevel}` : "–"}</td>
                    <td>{num(g.attempts)}</td>
                    <td>{num(g.quits)}</td>
                    <td>{minutes(g.activeMinutes)}</td>
                    <td className="pr-5! text-(--d-sub)">{ago(g.lastAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="dash-card min-w-0 xl:col-span-5">
          <header className="px-5 pt-4 pb-3">
            <h3 className="text-[15px] font-semibold">Recent attempts</h3>
            <p className="mt-0.5 text-xs text-(--d-sub)">Last 50</p>
          </header>
          <ul className="max-h-[520px] divide-y divide-(--d-line) overflow-auto">
            {data.recent.map((a, i) => (
              <li key={i} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: OUTCOMES[a.outcome].color }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    <span className="font-medium">{gameTitle(a.game)}</span>
                    <span className="text-(--d-sub)">{a.outcome === "end" ? ` · score ${num(a.score)}` : ` · level ${a.level}`}</span>
                  </span>
                  <span className="block truncate text-xs text-(--d-sub)">
                    {OUTCOMES[a.outcome].label}
                    {a.outcome === "win" && a.stars ? ` ${"★".repeat(a.stars)}` : ""}
                    {a.replay ? " (replay)" : ""}
                    {(a.outcome === "fail" || a.outcome === "quit") && a.reason ? ` · ${reasonLabel(a.reason)}` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs text-(--d-faint) tabular-nums">
                  <span className="block">{duration(a.ms ?? a.activeMs)}</span>
                  <span className="block" title={new Date(a.at).toLocaleString()}>
                    {fetchedAt - new Date(a.at).getTime() < 86400000 ? clock(a.at) : day(new Date(a.at).toISOString().slice(0, 10))}
                  </span>
                </span>
              </li>
            ))}
            {!data.recent.length && <li className="px-5 py-8 text-center text-sm text-(--d-faint)">No attempts kept for this player</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
