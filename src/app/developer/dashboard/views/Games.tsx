"use client";

import { useEffect, useMemo, useState } from "react";
import type { ViewProps } from "../DeveloperApp";
import { type GameRow, useAdmin } from "../api";
import { BarList, Card, Meter, SortTh, Skeleton, Sparkline } from "../charts";
import { dec, minutes, num, pct } from "../format";
import { GameName, gameMeta, gameTitle } from "../meta";
import { ErrorBox, Info } from "./common";

type Key = "game" | "players" | "opens" | "firstClears" | "clearRate" | "quitRate" | "hintRate" | "minutesPerPlayer" | "medianLevelsCleared" | "returnRate" | "liking";

export function GamesView({ days, stamp, go, setBusy }: ViewProps) {
  const { data, error, loading, reload } = useAdmin<{ games: GameRow[] }>(`/games?days=${days}`, { stamp });
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: "players", dir: -1 });
  const [q, setQ] = useState("");
  const [hideEmpty, setHideEmpty] = useState(true);
  useEffect(() => setBusy(loading), [loading, setBusy]);

  const rows = useMemo(() => {
    const list = (data?.games ?? []).filter((g) => (!hideEmpty || g.players > 0) && gameTitle(g.game).toLowerCase().includes(q.toLowerCase()));
    const val = (g: GameRow) => (sort.key === "game" ? gameTitle(g.game) : g[sort.key]);
    return list.toSorted((a, b) => {
      const x = val(a);
      const y = val(b);
      if (x === null || x === undefined) return 1;
      if (y === null || y === undefined) return -1;
      return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
    });
  }, [data, sort, q, hideEmpty]);

  if (error) return <ErrorBox error={error} retry={reload} />;
  if (!data) return <Skeleton className="h-[600px]" />;

  const played = data.games.filter((g) => g.players > 0);
  const hardest = played.filter((g) => !g.endless && g.attempts - g.runs >= 20).sort((a, b) => (a.clearRate ?? 1) - (b.clearRate ?? 1)).slice(0, 5);
  const quitters = played.filter((g) => !g.endless && g.attempts - g.runs >= 20).sort((a, b) => (b.quitRate ?? 0) - (a.quitRate ?? 0)).slice(0, 5);
  const longest = played.filter((g) => g.players >= 3).sort((a, b) => (b.minutesPerPlayer ?? 0) - (a.minutesPerPlayer ?? 0)).slice(0, 5);
  const th = { sort, setSort };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-3">
        <Card title="Hardest games" sub="Lowest share of level attempts cleared">
          <BarList rows={hardest.map((g) => ({ key: g.game, label: <GameName slug={g.game} size={20} />, value: g.clearRate ?? 0 }))} format={pct} max={1} color="var(--c-2)" onPick={(s) => go(`games/${s}`)} empty="Needs 20+ attempts per game" />
        </Card>
        <Card title="Most given up" sub="Share of level attempts that ended by leaving">
          <BarList rows={quitters.map((g) => ({ key: g.game, label: <GameName slug={g.game} size={20} />, value: g.quitRate ?? 0 }))} format={pct} color="var(--c-4)" onPick={(s) => go(`games/${s}`)} empty="Needs 20+ attempts per game" />
        </Card>
        <Card title="Longest played" sub="Active minutes per player">
          <BarList rows={longest.map((g) => ({ key: g.game, label: <GameName slug={g.game} size={20} />, value: g.minutesPerPlayer ?? 0 }))} format={minutes} onPick={(s) => go(`games/${s}`)} empty="Needs 3+ players per game" />
        </Card>
      </div>

      <section className="dash-card">
        <header className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-3">
          <div>
            <h3 className="text-[15px] font-semibold">All games</h3>
            <p className="mt-0.5 text-xs text-(--d-sub)">
              {played.length} of {data.games.length} played in this range. Click a game for its levels.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-(--d-sub)">
              <input type="checkbox" checked={hideEmpty} onChange={(e) => setHideEmpty(e.target.checked)} className="accent-(--d-accent)" />
              Hide unplayed
            </label>
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Find a game"
              aria-label="Find a game"
              className="h-9 w-48 rounded-lg bg-(--d-hover) px-3 text-sm ring-1 ring-(--d-line) outline-none focus:ring-(--d-accent)"
            />
          </div>
        </header>
        <div className="overflow-x-auto">
          <table className="dash-table w-full text-sm">
            <thead>
              <tr>
                <SortTh k="game" {...th} className="pl-5!">
                  Game
                </SortTh>
                <th className="text-left!">Daily players</th>
                <SortTh k="players" {...th}>
                  Players
                </SortTh>
                <SortTh k="opens" {...th}>
                  Opens
                </SortTh>
                <SortTh k="firstClears" {...th} title="Levels cleared for the first time">
                  Cleared
                </SortTh>
                <SortTh k="clearRate" {...th} title="Share of level attempts that were cleared">
                  Clear rate
                </SortTh>
                <SortTh k="quitRate" {...th} title="Share of level attempts that ended by leaving or going back to the menu">
                  Gave up
                </SortTh>
                <SortTh k="hintRate" {...th} title="Share of level attempts that used a hint">
                  Hints
                </SortTh>
                <SortTh k="minutesPerPlayer" {...th}>
                  Time each
                </SortTh>
                <SortTh k="medianLevelsCleared" {...th} title="Median number of levels each player cleared in this range">
                  Levels each
                </SortTh>
                <SortTh k="returnRate" {...th} title="Share of players who played this game on 2 or more days in this range">
                  Came back
                </SortTh>
                <SortTh k="liking" {...th} className="pr-5!" title="0-100: 45% coming back, 35% time spent (12 min = full), 20% not giving up">
                  Liking
                </SortTh>
              </tr>
            </thead>
            <tbody>
              {rows.map((g) => (
                <tr key={g.game} className="dash-row" onClick={() => go(`games/${g.game}`)}>
                  <td className="pl-5!">
                    <GameName slug={g.game} sub={g.endless ? "Endless" : `${gameMeta(g.game)?.levels ?? "?"} levels`} />
                  </td>
                  <td className="text-left!">
                    <Sparkline values={g.daily} width={72} />
                  </td>
                  <td className="font-semibold">{num(g.players)}</td>
                  <td>{num(g.opens)}</td>
                  <td>{g.endless ? <span className="text-(--d-faint)">{num(g.runs)} runs</span> : num(g.firstClears)}</td>
                  <td>
                    {g.endless ? (
                      <span className="text-(--d-faint)">–</span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        {pct(g.clearRate)} <Meter value={g.clearRate} width={32} />
                      </span>
                    )}
                  </td>
                  <td>{pct(g.quitRate)}</td>
                  <td>{pct(g.hintRate)}</td>
                  <td>{minutes(g.minutesPerPlayer)}</td>
                  <td>{dec(g.medianLevelsCleared, 0)}</td>
                  <td>{pct(g.returnRate)}</td>
                  <td className="pr-5!">
                    {g.liking === null ? (
                      <span className="text-(--d-faint)">–</span>
                    ) : (
                      <span className="inline-flex items-center gap-2 font-semibold">
                        <Meter value={g.liking / 100} width={36} />
                        <span className="w-6 text-right">{g.liking}</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={12} className="py-10 text-center! text-(--d-faint)">
                    No games match.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-(--d-line) px-5 py-3 text-xs text-(--d-faint)">
          Liking <Info text="0-100: 45% coming back, 35% time spent (12 min = full marks), 20% not giving up. Shown from 3 players." /> mixes coming back, time spent and
          not giving up. With the Today range it leaves out coming back.
        </p>
      </section>
    </div>
  );
}
