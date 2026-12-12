"use client";

import { useEffect, useMemo } from "react";
import type { ViewProps } from "../DeveloperApp";
import { type GameRow, type Live, type Overview, useAdmin } from "../api";
import { BarList, Card, ColumnChart, Heatmap, Kpi, Legend, LineChart, Skeleton } from "../charts";
import { dec, day, longDay, minutes, num, pct } from "../format";
import { GameName, gameTitle } from "../meta";
import { ErrorBox } from "./common";

const DOW = [
  [2, "Mon"],
  [3, "Tue"],
  [4, "Wed"],
  [5, "Thu"],
  [6, "Fri"],
  [7, "Sat"],
  [1, "Sun"],
] as const;
const HOURS = Array.from({ length: 24 }, (_, h) => (h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`));

export function OverviewView({ days, stamp, go, setBusy }: ViewProps) {
  const tz = typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC";
  const o = useAdmin<Overview>(`/overview?days=${days}&tz=${encodeURIComponent(tz)}`, { stamp });
  const g = useAdmin<{ games: GameRow[] }>(`/games?days=${days}`, { stamp });
  const live = useAdmin<Live>("/live", { stamp, refreshMs: 15000 });
  useEffect(() => setBusy(o.loading || g.loading), [o.loading, g.loading, setBusy]);

  const heat = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of o.data?.playTimes.cells ?? []) m.set(`${c.dow}|${c.hour}`, c.n);
    return m;
  }, [o.data]);

  if (o.error) return <ErrorBox error={o.error} retry={o.reload} />;
  const data = o.data;
  if (!data) return <OverviewSkeleton />;

  const { kpis: k, previous: p, trend } = data;
  const prevLabel = days === 1 ? "yesterday" : `the ${days} days before`;
  const trendSub = days === 1 ? "Last 14 days, today on the right" : `Each UTC day, ${day(data.range.from)} – ${day(data.range.to)}`;
  const games = g.data?.games ?? [];
  const byPlayers = games.filter((x) => x.players > 0).sort((a, b) => b.players - a.players).slice(0, 8);
  const byLiking = games.filter((x) => x.liking !== null).sort((a, b) => (b.liking ?? 0) - (a.liking ?? 0)).slice(0, 8);
  const curve = data.retention.curve.filter((c) => c.rate !== null);
  const cohorts = data.retention.cohorts;
  const cohortMax = Math.max(0.01, ...cohorts.flatMap((c) => c.rates.map((r) => r ?? 0)));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label="Players" value={num(k.players)} now={k.players} before={p?.players} spark={trend.map((t) => t.players)} hint={`Unique browsers, compared with ${prevLabel}`} />
        <Kpi label="New players" value={num(k.newPlayers)} now={k.newPlayers} before={p?.newPlayers} spark={trend.map((t) => t.newPlayers)} hint="First visit in this range" />
        <Kpi label="Play time per player" value={minutes(k.minutesPerPlayer)} now={k.minutesPerPlayer} before={p?.minutesPerPlayer} spark={trend.map((t) => (t.players ? t.activeMinutes / t.players : 0))} hint="Active minutes: tab visible and input in the last minute" />
        <Kpi label="Sessions per player" value={dec(k.sessionsPerPlayer)} now={k.sessionsPerPlayer} before={p?.sessionsPerPlayer} hint="A session ends after 30 idle minutes" />
        <Kpi label="Levels cleared" value={num(k.firstClears)} now={k.firstClears} before={p?.firstClears} spark={trend.map((t) => t.firstClears)} hint="First clears only, replays not counted" />
        <Kpi label="Clear rate" value={pct(k.clearRate)} now={k.clearRate} before={p?.clearRate} hint="Share of level attempts that ended in a clear" />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card
          className="xl:col-span-8"
          title="Players per day"
          sub={trendSub}
          actions={<Legend items={[{ label: "Returning", color: "var(--c-1)" }, { label: "New", color: "var(--c-2)" }]} />}
          table={{ head: ["Day", "Players", "Returning", "New", "Sessions"], rows: trend.map((t) => [day(t.day), t.players, t.returningPlayers, t.newPlayers, t.sessions]) }}
        >
          <ColumnChart
            rows={trend}
            x={(t) => day(t.day)}
            tip={(t) => longDay(t.day)}
            format={num}
            height={260}
            series={[
              { label: "Returning", color: "var(--c-1)", value: (t) => t.returningPlayers },
              { label: "New", color: "var(--c-2)", value: (t) => t.newPlayers },
            ]}
            extra={(t) => [{ label: "Sessions", value: num(t.sessions) }]}
          />
        </Card>

        <div className="grid gap-5 xl:col-span-4">
          <section className="dash-card p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold">Right now</h3>
              <button type="button" onClick={() => go("live")} className="text-xs font-medium text-(--d-accent) hover:underline">
                Live view →
              </button>
            </div>
            <div className="mt-3 flex items-end gap-6">
              <div>
                <div className="flex items-center gap-2 text-4xl font-semibold tracking-tight">
                  {live.data ? num(live.data.activePlayers) : "–"}
                  <span className="dash-live-dot" aria-hidden />
                </div>
                <div className="mt-1 text-xs text-(--d-sub)">playing in the last 5 min</div>
              </div>
              <div>
                <div className="text-2xl font-semibold tracking-tight">{live.data ? num(live.data.playersToday) : "–"}</div>
                <div className="mt-1 text-xs text-(--d-sub)">players today</div>
              </div>
            </div>
          </section>
          <section className="dash-card p-5">
            <h3 className="text-[15px] font-semibold">Stickiness</h3>
            <p className="mt-0.5 text-xs text-(--d-sub)">Unique players up to today</p>
            <dl className="mt-3 grid grid-cols-3 gap-3">
              {(
                [
                  ["Today", data.stickiness.dau],
                  ["7 days", data.stickiness.wau],
                  ["30 days", data.stickiness.mau],
                ] as const
              ).map(([label, v]) => (
                <div key={label} className="rounded-lg bg-(--d-hover) px-3 py-2.5">
                  <dt className="text-[11px] text-(--d-sub)">{label}</dt>
                  <dd className="mt-0.5 text-lg font-semibold">{num(v)}</dd>
                </div>
              ))}
            </dl>
            <dl className="mt-4 space-y-2.5 text-sm">
              <Row label="Daily ÷ monthly players" value={pct(data.stickiness.dauOverMau)} hint="How many of this month's players play on a given day. 20%+ is sticky." />
              <Row label="Signed in" value={pct(k.signInRate)} />
              <Row label="Gave up on a level" value={pct(k.quitRate)} hint="Share of level attempts that ended by leaving or going back to the menu" />
              <Row label="Game opens" value={num(k.opens)} />
            </dl>
          </section>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Levels cleared per day" sub="First clears" table={{ head: ["Day", "Cleared", "Attempts"], rows: trend.map((t) => [day(t.day), t.firstClears, t.attempts]) }}>
          <LineChart
            rows={trend}
            x={(t) => day(t.day)}
            tip={(t) => longDay(t.day)}
            format={num}
            series={[{ label: "Levels cleared", color: "var(--c-1)", value: (t) => t.firstClears }]}
            extra={(t) => [{ label: "Attempts", value: num(t.attempts) }]}
          />
        </Card>
        <Card title="Play time per day" sub="Active minutes, all players" table={{ head: ["Day", "Minutes", "Per player"], rows: trend.map((t) => [day(t.day), t.activeMinutes, t.players ? (t.activeMinutes / t.players).toFixed(1) : "–"]) }}>
          <LineChart
            rows={trend}
            x={(t) => day(t.day)}
            tip={(t) => longDay(t.day)}
            format={num}
            series={[{ label: "Minutes", color: "var(--c-1)", value: (t) => t.activeMinutes }]}
            extra={(t) => [{ label: "Per player", value: minutes(t.players ? t.activeMinutes / t.players : null) }]}
          />
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card
          title="Most played games"
          sub="Unique players"
          actions={
            <button type="button" onClick={() => go("games")} className="text-xs font-medium text-(--d-accent) hover:underline">
              All games →
            </button>
          }
        >
          {g.data ? (
            <BarList rows={byPlayers.map((x) => ({ key: x.game, label: <GameName slug={x.game} size={20} />, value: x.players }))} format={num} onPick={(slug) => go(`games/${slug}`)} />
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>
        <Card title="Best liked games" sub="Liking score, 0–100: coming back, time spent, not giving up" table={{ head: ["Game", "Liking", "Return rate", "Min / player"], rows: byLiking.map((x) => [gameTitle(x.game), x.liking ?? "–", pct(x.returnRate), dec(x.minutesPerPlayer)]) }}>
          {g.data ? (
            <BarList rows={byLiking.map((x) => ({ key: x.game, label: <GameName slug={x.game} size={20} />, value: x.liking ?? 0 }))} max={100} onPick={(slug) => go(`games/${slug}`)} empty="Needs at least 3 players per game" />
          ) : (
            <Skeleton className="h-64" />
          )}
        </Card>
        <Card title="Coming back" sub="Share of new players who play again N days later" table={{ head: ["Day", "Came back", "New players counted"], rows: curve.map((c) => [`Day ${c.day}`, pct(c.rate), c.cohort]) }}>
          {curve.length ? (
            <LineChart
              rows={curve}
              x={(c) => `D${c.day}`}
              tip={(c) => `Day ${c.day} after first visit`}
              format={(v) => pct(v)}
              height={240}
              series={[{ label: "Came back", color: "var(--c-1)", value: (c) => c.rate }]}
              extra={(c) => [{ label: "New players counted", value: num(c.cohort) }]}
            />
          ) : (
            <p className="py-10 text-center text-sm text-(--d-faint)">Needs a day or two of new players</p>
          )}
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7" title="When people play" sub={`Level attempts by hour, your time zone (${data.playTimes.tz})${days > 45 ? ", last 45 days" : ""}`}>
          <Heatmap
            rows={DOW.map(([, l]) => l)}
            cols={HOURS}
            cell={22}
            fill={40}
            value={(r, c) => heat.get(`${DOW[r][0]}|${c}`) ?? 0}
            format={(v) => `${num(v)} attempts`}
            label={(r, c) => `${DOW[r][1]} ${HOURS[c]}`}
          />
        </Card>
        <Card
          className="xl:col-span-5"
          title="Return by first day"
          sub="Each row: players new that day; columns: back on day 1–7"
          table={{ head: ["First day", "New", ...Array.from({ length: 7 }, (_, i) => `D${i + 1}`)], rows: cohorts.map((c) => [day(c.day), c.size, ...Array.from({ length: 7 }, (_, i) => (c.rates[i] === undefined ? "" : pct(c.rates[i])))]) }}
        >
          {cohorts.length ? (
            <Heatmap
              rows={cohorts.map((c) => `${day(c.day)} · ${c.size}`)}
              cols={Array.from({ length: 7 }, (_, i) => `D${i + 1}`)}
              cell={26}
              max={cohortMax}
              value={(r, c) => (cohorts[r].rates[c] === undefined ? null : (cohorts[r].rates[c] ?? 0))}
              format={pct}
              label={(r, c) => `New on ${day(cohorts[r].day)}, back on day ${c + 1}`}
            />
          ) : (
            <p className="py-10 text-center text-sm text-(--d-faint)">No new players yet</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="flex items-center justify-between gap-3" title={hint}>
      <dt className="text-(--d-sub)">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-[104px]" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-12">
        <Skeleton className="h-80 xl:col-span-8" />
        <Skeleton className="h-80 xl:col-span-4" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  );
}
