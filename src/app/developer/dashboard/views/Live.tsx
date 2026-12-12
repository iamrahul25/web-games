"use client";

import { useEffect } from "react";
import type { ViewProps } from "../DeveloperApp";
import { type Live, useAdmin } from "../api";
import { Card, ColumnChart, Legend, SegBar, Skeleton } from "../charts";
import { ago, clock, duration, num } from "../format";
import { GameName, OUTCOMES, gameTitle, reasonLabel } from "../meta";
import { ErrorBox } from "./common";

export function LiveView({ stamp, go, setBusy }: ViewProps) {
  const { data, error, loading, reload } = useAdmin<Live>("/live", { stamp, refreshMs: 10000 });
  useEffect(() => setBusy(loading), [loading, setBusy]);
  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return <Skeleton className="h-[600px]" />;
  const outcomeKeys = ["win", "fail", "restart", "quit", "end"] as const;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="dash-card flex flex-col justify-between p-6 lg:col-span-4">
          <div className="flex items-center gap-2 text-sm text-(--d-sub)">
            <span className="dash-live-dot" aria-hidden />
            Playing now
          </div>
          <div className="mt-3 text-[64px] leading-none font-semibold tracking-tight">{num(data.activePlayers)}</div>
          <p className="mt-2 text-sm text-(--d-sub)">players active in the last 5 minutes</p>
          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-(--d-line) pt-4">
            <div>
              <dt className="text-xs text-(--d-sub)">Last 30 min</dt>
              <dd className="mt-0.5 text-xl font-semibold">{num(data.activePlayers30)}</dd>
            </div>
            <div>
              <dt className="text-xs text-(--d-sub)">Today (UTC)</dt>
              <dd className="mt-0.5 text-xl font-semibold">{num(data.playersToday)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-(--d-faint)">Updates every 10 seconds · {clock(data.at)}</p>
        </section>

        <Card className="lg:col-span-8" title="Attempts per minute" sub="Last 30 minutes" table={{ head: ["Minute", "Attempts"], rows: data.perMinute.map((m) => [clock(m.at), m.n]) }}>
          <ColumnChart rows={data.perMinute} x={(m) => clock(m.at)} format={num} height={230} series={[{ label: "Attempts", color: "var(--c-1)", value: (m) => m.n }]} />
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <section className="dash-card min-w-0 xl:col-span-5">
          <header className="space-y-2 px-5 pt-4 pb-3">
            <div>
              <h3 className="text-[15px] font-semibold">Games being played</h3>
              <p className="mt-0.5 text-xs text-(--d-sub)">Attempts finished in the last 30 minutes</p>
            </div>
            <Legend items={(["win", "fail", "restart", "quit"] as const).map((o) => ({ label: OUTCOMES[o].label, color: OUTCOMES[o].color }))} />
          </header>
          <ul className="divide-y divide-(--d-line)">
            {data.games.map((g) => (
              <li key={g.game}>
                <button type="button" onClick={() => go(`games/${g.game}`)} className="flex w-full items-center gap-4 px-5 py-2.5 text-left hover:bg-(--d-hover)">
                  <span className="min-w-0 flex-1">
                    <GameName slug={g.game} size={24} />
                  </span>
                  <SegBar width={120} parts={outcomeKeys.map((o) => ({ label: OUTCOMES[o].label, value: g[o] ?? 0, color: OUTCOMES[o].color }))} />
                  <span className="w-10 text-right text-sm font-semibold tabular-nums">{num(g.total)}</span>
                </button>
              </li>
            ))}
            {!data.games.length && <li className="px-5 py-10 text-center text-sm text-(--d-faint)">Nobody finished a level in the last 30 minutes</li>}
          </ul>
        </section>

        <section className="dash-card min-w-0 xl:col-span-7">
          <header className="px-5 pt-4 pb-3">
            <h3 className="text-[15px] font-semibold">Latest attempts</h3>
            <p className="mt-0.5 text-xs text-(--d-sub)">Newest first, last 24 hours</p>
          </header>
          <ul className="max-h-[560px] divide-y divide-(--d-line) overflow-auto">
            {data.feed.map((a, i) => (
              <li key={i}>
                <button type="button" onClick={() => go(`players/${a.anonId}`)} className="flex w-full items-center gap-3 px-5 py-2.5 text-left text-sm hover:bg-(--d-hover)">
                  <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: OUTCOMES[a.outcome].color }} aria-hidden />
                  <span className="min-w-0 flex-1 truncate">
                    <span className="font-medium">{gameTitle(a.game)}</span>
                    <span className="text-(--d-sub)">{a.outcome === "end" ? ` · score ${num(a.score)}` : ` · level ${a.level}`}</span>
                  </span>
                  <span className="text-xs text-(--d-sub)">
                    {OUTCOMES[a.outcome].label}
                    {a.outcome === "win" && a.stars ? ` ${"★".repeat(a.stars)}` : ""}
                    {(a.outcome === "fail" || a.outcome === "quit") && a.reason ? ` · ${reasonLabel(a.reason)}` : ""}
                  </span>
                  <span className="w-14 text-right text-xs text-(--d-faint) tabular-nums">{duration(a.ms)}</span>
                  <span className="w-24 truncate text-right text-xs text-(--d-faint)">{a.signedIn ? "Signed in" : "Guest"}</span>
                  <span className="w-20 text-right text-xs text-(--d-faint)">{ago(a.at)}</span>
                </button>
              </li>
            ))}
            {!data.feed.length && <li className="px-5 py-10 text-center text-sm text-(--d-faint)">No attempts in the last 24 hours</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
