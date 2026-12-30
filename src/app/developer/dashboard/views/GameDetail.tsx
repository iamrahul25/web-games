"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { playPath } from "@/games/links";
import type { ViewProps } from "../DeveloperApp";
import { type GameDetail, type Histogram, type LevelRow, useAdmin } from "../api";
import { BarList, Card, ColumnChart, Legend, LineChart, SegBar, Skeleton } from "../charts";
import { dec, day, duration, longDay, minutes, num, pct } from "../format";
import { GameIcon, OUTCOMES, gameMeta, gameTitle, reasonLabel } from "../meta";
import { ErrorBox, Stat } from "./common";

const median = (xs: number[]) => {
  const s = xs.toSorted((a, b) => a - b);
  return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0;
};

/** Levels whose clear rate is well below the levels around them. */
function findSpikes(levels: LevelRow[]) {
  const out = new Map<number, number>();
  levels.forEach((l, i) => {
    if (l.attempts < 8 || l.clearRate === null) return;
    const near = levels
      .slice(Math.max(0, i - 3), i + 4)
      .filter((x) => x.level !== l.level && x.clearRate !== null && x.attempts >= 5)
      .map((x) => x.clearRate as number);
    if (near.length < 2) return;
    const around = median(near);
    if (l.clearRate < around * 0.7 && around - l.clearRate > 0.1) out.set(l.level, around);
  });
  return out;
}

export function GameDetailView({ slug, days, stamp, setBusy }: ViewProps & { slug: string }) {
  const { data, error, loading, reload } = useAdmin<GameDetail>(`/games/${encodeURIComponent(slug)}?days=${days}`, { stamp });
  const [picked, setPicked] = useState<number | null>(null);
  useEffect(() => setBusy(loading), [loading, setBusy]);

  const spikes = useMemo(() => findSpikes(data?.levels ?? []), [data]);
  const level = picked ?? [...spikes.keys()][0] ?? data?.levels[0]?.level ?? null;
  const hist = useAdmin<{ time?: Histogram; moves?: Histogram }>(level !== null && data && !data.summary.endless ? `/games/${encodeURIComponent(slug)}/levels/${level}` : null, { stamp });

  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return <Skeleton className="h-[640px]" />;

  const s = data.summary;
  const meta = gameMeta(slug);
  const levels = data.levels;
  const sel = levels.find((l) => l.level === level) ?? null;
  const cappedNote = data.range.levelsFrom > data.range.from ? ` Level detail covers ${day(data.range.levelsFrom)} onward (raw attempts are kept 45 days).` : "";

  // Biggest drop between one level and the next, among levels with enough players.
  let drop: { level: number; share: number } | null = null;
  for (let i = 0; i + 1 < levels.length; i++) {
    const a = levels[i];
    const b = levels[i + 1];
    if (a.players < 10 || b.level !== a.level + 1) continue;
    const share = 1 - b.players / a.players;
    if (!drop || share > drop.share) drop = { level: a.level, share };
  }
  const insights: string[] = [];
  for (const [lv, around] of spikes)
    insights.push(`Level ${lv} is a difficulty spike: ${pct(levels.find((l) => l.level === lv)?.clearRate)} of attempts clear it, against about ${pct(around)} for the levels around it.`);
  if (drop && drop.share > 0.15) insights.push(`Biggest drop-off after level ${drop.level}: ${pct(drop.share)} of players who reached it did not reach level ${drop.level + 1}.`);
  const topQuit = levels.filter((l) => l.attempts >= 10).toSorted((a, b) => (b.quitRate ?? 0) - (a.quitRate ?? 0))[0];
  if (topQuit && (topQuit.quitRate ?? 0) > 0.15) insights.push(`Most given up: level ${topQuit.level} (${pct(topQuit.quitRate)} of attempts end with the player leaving).`);

  const reasons = data.reasons;
  const reasonTotal = reasons.reduce((t, r) => t + r.n, 0);

  return (
    <div className="space-y-5">
      <section className="dash-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <GameIcon slug={slug} size={52} />
            <div>
              <h2 className="text-xl font-semibold">{gameTitle(slug)}</h2>
              <p className="mt-0.5 text-sm text-(--d-sub)">{meta?.tagline}</p>
              <p className="mt-1 text-xs text-(--d-faint)">
                {s.endless ? "Endless game" : `${meta?.levels ?? "?"} levels`} · {meta?.tags.join(", ")}
              </p>
            </div>
          </div>
          <Link href={playPath(slug)} target="_blank" className="rounded-lg px-3 py-2 text-sm font-medium ring-1 ring-(--d-line) hover:bg-(--d-hover)">
            Play ↗
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-(--d-line) pt-5 sm:grid-cols-4 xl:grid-cols-8">
          <Stat label="Players" value={num(s.players)} sub={`${num(s.newPlayers)} new`} />
          <Stat label="Opens" value={num(s.opens)} sub={`${num(s.openers)} people`} />
          {s.endless ? <Stat label="Runs" value={num(s.runs)} sub={`${dec(s.runs / Math.max(1, s.players))} per player`} /> : <Stat label="Levels cleared" value={num(s.firstClears)} sub={`${dec(s.clearsPerPlayer)} per player`} />}
          <Stat label="Clear rate" value={s.endless ? "–" : pct(s.clearRate)} sub={s.endless ? undefined : `${num(s.attempts - s.runs)} attempts`} />
          <Stat label="Gave up" value={pct(s.quitRate)} sub={`${num(s.quits)} times`} />
          <Stat label="Play time" value={minutes(s.minutesPerPlayer)} sub="per player" />
          <Stat label="Came back" value={pct(s.returnRate)} sub="played 2+ days" />
          <Stat label="Liking" value={s.liking === null ? "–" : `${s.liking}`} sub="out of 100" />
        </div>
      </section>

      {insights.length > 0 && (
        <section className="dash-card border-l-4 p-4 pl-5" style={{ borderLeftColor: "var(--serious)" }}>
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <span className="flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold text-[#0b0b0b]" style={{ background: "var(--serious)" }} aria-hidden>
              !
            </span>
            Worth a look
          </h3>
          <ul className="mt-2 space-y-1 text-sm text-(--d-sub)">
            {insights.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
        </section>
      )}

      {s.endless ? (
        <Endless data={data} />
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-2">
            <Card
              title="Players reaching each level"
              sub={`Unique players who tried the level. Click a level for details.${cappedNote}`}
              actions={spikes.size ? <Legend items={[{ label: "Difficulty spike", color: "var(--serious)" }]} /> : undefined}
              table={{ head: ["Level", "Reached", "Cleared by"], rows: levels.map((l) => [l.level, l.players, l.clearers]) }}
            >
              <ColumnChart
                rows={levels}
                x={(l) => String(l.level)}
                tip={(l) => `Level ${l.level}`}
                format={num}
                height={250}
                series={[{ label: "Players", color: "var(--c-1)", value: (l) => l.players }]}
                extra={(l) => [
                  { label: "Cleared by", value: num(l.clearers) },
                  { label: "Clear rate", value: pct(l.clearRate) },
                ]}
                flag={(l) => spikes.has(l.level)}
                onPick={(l) => setPicked(l.level)}
                picked={levels.findIndex((l) => l.level === level)}
              />
            </Card>
            <Card
              title="Clear rate by level"
              sub="Share of attempts cleared. Low bars are hard levels; levels with under 10 attempts are left out."
              table={{ head: ["Level", "Clear rate", "Attempts"], rows: levels.map((l) => [l.level, pct(l.clearRate), l.attempts]) }}
            >
              <ColumnChart
                rows={levels}
                x={(l) => String(l.level)}
                tip={(l) => `Level ${l.level}`}
                format={(v) => pct(v)}
                yMax={1}
                height={250}
                series={[{ label: "Clear rate", color: "var(--c-1)", value: (l) => (l.attempts >= 10 ? l.clearRate : null) }]}
                extra={(l) => [
                  { label: "Attempts", value: num(l.attempts) },
                  { label: "Gave up", value: pct(l.quitRate) },
                ]}
                flag={(l) => spikes.has(l.level)}
                onPick={(l) => setPicked(l.level)}
                picked={levels.findIndex((l) => l.level === level)}
              />
            </Card>
          </div>

          <div className="grid gap-5 xl:grid-cols-12">
            <section className="dash-card min-w-0 xl:col-span-8">
              <header className="px-5 pt-4 pb-3">
                <h3 className="text-[15px] font-semibold">Levels</h3>
                <p className="mt-0.5 text-xs text-(--d-sub)">Times and moves are for first clears: the median, with the middle half of players under it.</p>
              </header>
              <div className="max-h-[560px] overflow-auto">
                <table className="dash-table w-full text-sm">
                  <thead>
                    <tr>
                      <th className="pl-5!">Level</th>
                      <th>Reached</th>
                      <th>Attempts</th>
                      <th>Clear rate</th>
                      <th>Gave up</th>
                      <th>Time to clear</th>
                      <th>Moves</th>
                      <th title="Failed or restarted tries before the first clear">Retries</th>
                      <th>Hints</th>
                      <th className="pr-5! text-left!">Stars</th>
                    </tr>
                  </thead>
                  <tbody>
                    {levels.map((l) => (
                      <tr key={l.level} className="dash-row" onClick={() => setPicked(l.level)} style={l.level === level ? { background: "var(--d-accent-wash)" } : undefined}>
                        <td className="pl-5! font-medium">
                          <span className="inline-flex items-center gap-2">
                            {l.level}
                            {spikes.has(l.level) && (
                              <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-[#0b0b0b]" style={{ background: "var(--serious)" }}>
                                ! Spike
                              </span>
                            )}
                          </span>
                        </td>
                        <td>{num(l.players)}</td>
                        <td>{num(l.attempts)}</td>
                        <td>{pct(l.clearRate)}</td>
                        <td>{pct(l.quitRate)}</td>
                        <td>
                          <div>{duration(l.ms?.p50)}</div>
                          {l.ms && (
                            <div className="text-[11px] text-(--d-faint)">
                              {duration(l.ms.p25)}–{duration(l.ms.p75)}
                            </div>
                          )}
                        </td>
                        <td>{l.moves ? Math.round(l.moves.p50) : "–"}</td>
                        <td>{dec(l.avgRetries)}</td>
                        <td>{pct(l.hintRate)}</td>
                        <td className="pr-5! text-left!">
                          <SegBar
                            width={64}
                            parts={[
                              { label: "3 stars", value: l.stars3, color: "var(--c-star3)" },
                              { label: "2 stars", value: l.stars2, color: "var(--c-star2)" },
                              { label: "1 star", value: l.stars1, color: "var(--c-star1)" },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                    {!levels.length && (
                      <tr>
                        <td colSpan={10} className="py-10 text-center! text-(--d-faint)">
                          No level attempts in this range.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <div className="border-t border-(--d-line) px-5 py-3">
                <Legend
                  items={[
                    { label: "3 stars", color: "var(--c-star3)" },
                    { label: "2 stars", color: "var(--c-star2)" },
                    { label: "1 star", color: "var(--c-star1)" },
                  ]}
                />
              </div>
            </section>

            <div className="space-y-5 xl:col-span-4">
              <LevelPanel level={sel} time={hist.data?.time} moves={hist.data?.moves} loading={hist.loading} />
              <Card title="Why attempts end" sub="Fails, restarts and giving up, by reason">
                <BarList
                  rows={reasons.slice(0, 8).map((r) => ({
                    key: `${r.outcome}|${r.reason}`,
                    label: (
                      <span className="inline-flex items-center gap-2">
                        <span className="h-2 w-2 shrink-0 rounded-[2px]" style={{ background: OUTCOMES[r.outcome].color }} />
                        <span className="truncate">{r.outcome === "restart" ? "Restarted" : reasonLabel(r.reason)}</span>
                      </span>
                    ),
                    value: r.n,
                    note: pct(r.n / Math.max(1, reasonTotal)),
                  }))}
                  format={num}
                  color="var(--spark)"
                  empty="Nobody failed or gave up"
                />
              </Card>
            </div>
          </div>
        </>
      )}

      <Card title="Players per day" table={{ head: ["Day", "Players", "Opens", "Attempts", "Cleared", "Minutes"], rows: data.trend.map((t) => [day(t.day), t.players, t.opens, t.attempts, t.firstClears, t.activeMinutes]) }}>
        <LineChart
          rows={data.trend}
          x={(t) => day(t.day)}
          tip={(t) => longDay(t.day)}
          format={num}
          height={200}
          series={[{ label: "Players", color: "var(--c-1)", value: (t) => t.players }]}
          extra={(t) => [
            { label: "Opens", value: num(t.opens) },
            { label: s.endless ? "Runs" : "Levels cleared", value: num(s.endless ? t.attempts : t.firstClears) },
            { label: "Minutes", value: num(t.activeMinutes) },
          ]}
        />
      </Card>
    </div>
  );
}

function LevelPanel({ level, time, moves, loading }: { level: LevelRow | null; time?: Histogram; moves?: Histogram; loading: boolean }) {
  if (!level) return <Card title="Level detail">Pick a level in the chart or table.</Card>;
  const outcomes = (["win", "fail", "restart", "quit"] as const).map((o) => ({
    label: OUTCOMES[o].label,
    color: OUTCOMES[o].color,
    value: o === "win" ? level.wins : o === "fail" ? level.fails : o === "restart" ? level.restarts : level.quits,
  }));
  const total = outcomes.reduce((t, o) => t + o.value, 0);
  // Long tails make the chart unreadable: show buckets up to the 98th percentile.
  const trim = (h?: Histogram) => {
    if (!h) return [];
    let seen = 0;
    const out = [];
    for (const b of h.buckets) {
      out.push(b);
      seen += b.n;
      if (seen / h.n >= 0.98) break;
    }
    return out;
  };
  const tb = trim(time);
  return (
    <Card title={`Level ${level.level}`} sub={`${num(level.players)} players · ${num(level.attempts)} attempts`}>
      <div className="text-xs font-medium text-(--d-sub)">How attempts ended</div>
      <div className="mt-2 flex h-7 w-full gap-[2px]">
        {outcomes.map((o) =>
          o.value > 0 ? (
            <div key={o.label} className="flex h-full items-center rounded-[4px] px-1.5 text-[11px] font-semibold" style={{ width: `${(o.value / total) * 100}%`, background: o.color, color: o.color === "var(--c-4)" ? "#0b0b0b" : "#fff" }} title={`${o.label}: ${o.value}`}>
              {o.value / total > 0.12 ? pct(o.value / total) : ""}
            </div>
          ) : null,
        )}
      </div>
      <div className="mt-2">
        <Legend items={outcomes.filter((o) => o.value > 0).map((o) => ({ label: `${o.label} ${num(o.value)}`, color: o.color }))} />
      </div>

      <div className="mt-5 text-xs font-medium text-(--d-sub)">Time to first clear, all time {time ? `(${num(time.n)} players)` : ""}</div>
      {loading && !time ? (
        <Skeleton className="mt-2 h-40" />
      ) : tb.length ? (
        <ColumnChart rows={tb} x={(b) => duration(b.lo)} tip={(b) => `${duration(b.lo)} – ${duration(b.hi)}`} format={num} height={170} series={[{ label: "Players", color: "var(--c-1)", value: (b) => b.n }]} />
      ) : (
        <p className="py-6 text-center text-sm text-(--d-faint)">No clears yet</p>
      )}
      {moves && moves.n > 0 && (
        <p className="mt-2 text-xs text-(--d-sub)">
          Moves: median {level.moves ? Math.round(level.moves.p50) : "–"}, fewest {moves.buckets[0]?.lo ?? "–"} ({num(moves.n)} clears).
        </p>
      )}
    </Card>
  );
}

function Endless({ data }: { data: GameDetail }) {
  const sc = data.scores;
  const hist = data.scoreHistogram;
  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <section className="dash-card p-5 xl:col-span-4">
        <h3 className="text-[15px] font-semibold">Scores</h3>
        <p className="mt-0.5 text-xs text-(--d-sub)">Finished runs in this range</p>
        {sc ? (
          <dl className="mt-4 grid grid-cols-2 gap-4">
            <Stat label="Runs" value={num(sc.runs)} />
            <Stat label="Best" value={num(sc.best)} />
            <Stat label="Median" value={num(sc.p50)} sub={`middle half ${num(sc.p25)}–${num(sc.p75)}`} />
            <Stat label="Top 10% from" value={num(sc.p90)} />
          </dl>
        ) : (
          <p className="py-8 text-center text-sm text-(--d-faint)">No finished runs</p>
        )}
      </section>
      <Card className="xl:col-span-8" title="Score distribution" sub={hist ? `All runs ever (${num(hist.n)}), in steps of 100` : "All runs ever"}>
        {hist?.buckets.length ? (
          <ColumnChart rows={hist.buckets} x={(b) => num(b.lo)} tip={(b) => `${num(b.lo)} – ${num(b.hi - 1)}`} format={num} height={230} series={[{ label: "Runs", color: "var(--c-1)", value: (b) => b.n }]} />
        ) : (
          <p className="py-10 text-center text-sm text-(--d-faint)">No runs yet</p>
        )}
      </Card>
    </div>
  );
}
