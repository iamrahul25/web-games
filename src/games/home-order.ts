import type { GameEntry } from "./registry";

/**
 * Games pinned to the top of the home page's "Featured" list, in this order. Every other game follows in registry
 * order. Only the home page uses this; /games and the rest of the site keep the registry order.
 */
export const HOME_TOP = [
  "hill-hopper",
  "corner-pocket",
  "business-tycoon",
  "carrom",
  "double-take",
  "still-bug",
  "critter-crate",
  "tumble-brick",
  "twofold",
  "water-sort",
  "trail",
  "buzz-off",
  "pipe-bloom",
  "rink-rush",
  "stack-tower",
  "mind-meter",
];

const rank = new Map(HOME_TOP.map((slug, i) => [slug, i]));

/** A copy of `games` with the pinned games first (in HOME_TOP order), then the rest in the order given. */
export function homeOrder<T extends Pick<GameEntry, "slug">>(games: T[]): T[] {
  const pinned = games.filter((g) => rank.has(g.slug)).sort((a, b) => rank.get(a.slug)! - rank.get(b.slug)!);
  return [...pinned, ...games.filter((g) => !rank.has(g.slug))];
}
