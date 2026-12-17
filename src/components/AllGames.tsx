"use client";

import { useMemo, useState } from "react";
import GameTiles from "@/components/GameTiles";
import SortSelect from "@/components/SortSelect";
import type { GameEntry } from "@/games/registry";
import { sortGames, type GameSort } from "@/games/sort";
import { useRatings } from "@/lib/player/ratings";

export interface GameGroup {
  heading: string;
  text: string;
  games: GameEntry[];
}

/** Every game: in groups by type, or in one sorted list. */
export default function AllGames({ groups }: { groups: GameGroup[] }) {
  const [sort, setSort] = useState<GameSort>("default");
  const { games: ratings } = useRatings();
  const all = useMemo(() => groups.flatMap((g) => g.games), [groups]);
  const sorted = useMemo(() => sortGames(all, sort, ratings), [all, sort, ratings]);

  return (
    <>
      <div className="mt-8 flex items-center justify-between gap-3">
        <span className="home-sub text-sm">{all.length} games</span>
        <SortSelect value={sort} onChange={setSort} own="By type" />
      </div>
      {sort === "default" ? (
        groups.map((group, i) => (
          <section key={group.heading} className={i ? "mt-10" : "mt-4"}>
            <h2 className="text-[26px] font-bold">{group.heading}</h2>
            <p className="home-sub mt-1 mb-4">{group.text}</p>
            <GameTiles games={group.games} eager={i ? 0 : 4} />
          </section>
        ))
      ) : (
        <section aria-label="All games" className="mt-4">
          <GameTiles games={sorted} eager={4} />
        </section>
      )}
    </>
  );
}
