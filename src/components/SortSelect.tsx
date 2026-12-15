"use client";

import { GAME_SORTS, type GameSort } from "@/games/sort";
import { useRatings } from "@/lib/player/ratings";

/** The "sort by" menu above a list of games. `own` names the page's own order, the first choice. */
export default function SortSelect({ value, onChange, own }: { value: GameSort; onChange: (sort: GameSort) => void; own: string }) {
  const rated = useRatings().status !== "unavailable";
  return (
    <span className="relative inline-flex items-center">
      <svg className="home-sub pointer-events-none absolute left-2.5" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4M13.5 7.5 17 4l3.5 3.5" />
      </svg>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as GameSort)}
        aria-label="Sort games"
        className="home-field h-9 cursor-pointer appearance-none rounded-lg border pr-8 pl-8 text-sm font-semibold"
      >
        <option value="default">{own}</option>
        {GAME_SORTS.filter((s) => rated || !s.needsRatings).map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <svg className="home-sub pointer-events-none absolute right-2.5" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </span>
  );
}
