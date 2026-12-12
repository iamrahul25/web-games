"use client";

import { useEffect } from "react";
import type { ViewProps } from "../DeveloperApp";
import { type Health, useAdmin } from "../api";
import { Card, ColumnChart, Skeleton } from "../charts";
import { ago, bytes, clock, day, longDay, num, pct } from "../format";
import { ErrorBox } from "./common";

const LABELS: Record<string, string> = {
  attempts: "Level attempts (kept 45 days)",
  daily_activity: "Daily activity (kept 90 days)",
  level_histograms: "Result histograms",
  daily_site_stats: "Daily site totals",
  daily_game_stats: "Daily game totals",
  daily_level_stats: "Daily level totals",
  users: "Accounts",
};

function Status({ level, children }: { level: "good" | "warning" | "critical"; children: string }) {
  const icon = level === "good" ? "✓" : "!";
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-medium">
      <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold" style={{ background: `var(--${level === "good" ? "good" : level})`, color: level === "warning" ? "#0b0b0b" : "#fff" }} aria-hidden>
        {icon}
      </span>
      {children}
    </span>
  );
}

export function HealthView({ stamp, setBusy }: ViewProps) {
  const { data, error, loading, reload, fetchedAt } = useAdmin<Health>("/health", { stamp, refreshMs: 60000 });
  useEffect(() => setBusy(loading), [loading, setBusy]);
  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return <Skeleton className="h-[600px]" />;

  const st = data.storage;
  const used = st.storageSize + st.indexSize;
  const share = used / st.limitBytes;
  const level = share < 0.6 ? "good" : share < 0.85 ? "warning" : "critical";
  const rollupAge = data.rollup ? (fetchedAt - new Date(data.rollup.at).getTime()) / 3600000 : null;
  const rollupOk = data.rollup !== null && rollupAge !== null && rollupAge < 30;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="dash-card p-5 lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-[15px] font-semibold">Database size</h3>
              <p className="mt-0.5 text-xs text-(--d-sub)">On disk, data plus indexes, against the free tier&apos;s 512 MB</p>
            </div>
            <Status level={level}>{level === "good" ? "Plenty of room" : level === "warning" ? "Getting full" : "Nearly full"}</Status>
          </div>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="text-3xl font-semibold tracking-tight">{bytes(used)}</span>
            <span className="text-sm text-(--d-sub)">of {bytes(st.limitBytes)} · {pct(share)}</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full" style={{ background: "var(--seq-1)" }}>
            <div className="h-full rounded-full" style={{ width: `${Math.max(0.5, Math.min(100, share * 100))}%`, background: level === "good" ? "var(--c-1)" : `var(--${level})` }} />
          </div>
          <table className="dash-table mt-5 w-full text-sm">
            <thead>
              <tr>
                <th>Collection</th>
                <th>Rows</th>
                <th>Data</th>
                <th>On disk</th>
                <th>Indexes</th>
              </tr>
            </thead>
            <tbody>
              {st.collections.map((c) => (
                <tr key={c.name}>
                  <td>
                    <span className="font-medium">{LABELS[c.name] ?? c.name}</span>
                    <span className="ml-2 font-mono text-xs text-(--d-faint)">{c.name}</span>
                  </td>
                  <td>{num(c.count)}</td>
                  <td>{bytes(c.size)}</td>
                  <td>{bytes(c.storageSize)}</td>
                  <td>{bytes(c.indexSize)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="dash-card p-5">
          <h3 className="text-[15px] font-semibold">Jobs and settings</h3>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-xs text-(--d-sub)">Nightly roll-up</dt>
              <dd className="mt-1">
                <Status level={rollupOk ? "good" : "warning"}>{data.rollup ? `Last finished day: ${day(data.rollup.day)}` : "Has not run yet"}</Status>
                {data.rollup && <p className="mt-1 text-xs text-(--d-faint)">Ran {ago(data.rollup.at)}. Runs at 00:10 UTC and on server start.</p>}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-(--d-sub)">Raw level attempts kept</dt>
              <dd className="mt-0.5 font-medium">{data.settings.attemptsKeptDays} days</dd>
            </div>
            <div>
              <dt className="text-xs text-(--d-sub)">Daily activity kept</dt>
              <dd className="mt-0.5 font-medium">{data.settings.activityKeptDays} days</dd>
            </div>
            <div>
              <dt className="text-xs text-(--d-sub)">Daily totals and histograms</dt>
              <dd className="mt-0.5 font-medium">Kept for good</dd>
            </div>
            <div>
              <dt className="text-xs text-(--d-sub)">Testing play</dt>
              <dd className="mt-0.5 font-medium">Never stored</dd>
              <p className="mt-0.5 text-xs text-(--d-faint)">Localhost, the local network and dev servers send nothing. Developer mode on oolo.live is recorded.</p>
            </div>
          </dl>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Attempts stored per day" sub="Last 14 days" table={{ head: ["Day", "Attempts", "Players"], rows: data.attemptsPerDay.map((d) => [day(d.day), d.n, d.players]) }}>
          <ColumnChart
            rows={data.attemptsPerDay}
            x={(d) => day(d.day)}
            tip={(d) => longDay(d.day)}
            format={num}
            series={[{ label: "Attempts", color: "var(--c-1)", value: (d) => d.n }]}
            extra={(d) => [{ label: "Players", value: num(d.players) }]}
          />
        </Card>
        <Card title="Attempts stored per hour" sub="Last 24 hours, your time" table={{ head: ["Hour", "Attempts"], rows: data.attemptsPerHour.map((h) => [clock(h.at), h.n]) }}>
          <ColumnChart rows={data.attemptsPerHour} x={(h) => clock(h.at)} format={num} series={[{ label: "Attempts", color: "var(--c-1)", value: (h) => h.n }]} />
        </Card>
      </div>
    </div>
  );
}
