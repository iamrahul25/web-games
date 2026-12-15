import type { GameRating } from "@/lib/player/ratings";
import type { GameEntry } from "./registry";

export type GameSort = "default" | "top" | "most" | "az" | "za";

/** The orders to pick from, besides the page's own ("default"). */
export const GAME_SORTS: { id: GameSort; label: string; needsRatings?: boolean }[] = [
  { id: "top", label: "Top rated", needsRatings: true },
  { id: "most", label: "Most rated", needsRatings: true },
  { id: "az", label: "A to Z" },
  { id: "za", label: "Z to A" },
];

/** "Top rated" counts this many extra ratings at the site's average, so a single 5 doesn't beat a hundred 4.8s. */
const PRIOR = 5;

/** A sorted copy. Ties keep the order the games came in, and games that are not out yet stay last. */
export function sortGames(games: GameEntry[], sort: GameSort, ratings: Record<string, GameRating>): GameEntry[] {
  if (sort === "default") return games;
  const name = (a: GameEntry, b: GameEntry) => a.title.localeCompare(b.title, "en", { numeric: true });
  const all = Object.values(ratings);
  const total = all.reduce((n, r) => n + r.count, 0);
  const mean = total ? all.reduce((n, r) => n + r.avg * r.count, 0) / total : 0;
  const score = (g: GameEntry) => {
    const r = ratings[g.slug];
    if (!r) return -1;
    return sort === "most" ? r.count : (r.avg * r.count + mean * PRIOR) / (r.count + PRIOR);
  };
  const order = {
    az: name,
    za: (a: GameEntry, b: GameEntry) => name(b, a),
    top: (a: GameEntry, b: GameEntry) => score(b) - score(a),
    most: (a: GameEntry, b: GameEntry) => score(b) - score(a),
  }[sort];
  const live = games.filter((g) => g.status === "live");
  return [...live.sort(order), ...games.filter((g) => g.status !== "live")];
}
