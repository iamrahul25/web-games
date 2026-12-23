import { GAMES, type GameEntry } from "./registry";

export type HomeSort = "popular" | "new" | "az";

/** The orders to pick from on the home page. "Popular" is the order of the rows (categories.ts). */
export const HOME_SORTS: { id: HomeSort; label: string }[] = [
  { id: "popular", label: "Popular" },
  { id: "new", label: "Newest" },
  { id: "az", label: "A to Z" },
];

/** The registry lists the newest game first. */
const AGE = new Map(GAMES.map((g, i) => [g.slug, i]));

export function sortHome(games: GameEntry[], sort: HomeSort): GameEntry[] {
  if (sort === "new") return games.toSorted((a, b) => AGE.get(a.slug)! - AGE.get(b.slug)!);
  if (sort === "az") return games.toSorted((a, b) => a.title.localeCompare(b.title, "en", { numeric: true }));
  return games;
}
