import type { GameEntry } from "./registry";

/**
 * Games at the top of the home page's "All games" list, in this order. Every other game follows in registry order.
 * Admins change the order on /developer#order; this one is in the page from the start, and stays when no other order is
 * set or the server can't be reached. Only the home page uses it; /games and the rest of the site keep the registry order.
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

/** A copy of `games` with the ones in `order` first, then the rest as given: a game newer than a saved order comes last. */
export function homeOrder<T extends Pick<GameEntry, "slug">>(games: T[], order: string[] = HOME_TOP): T[] {
  const rank = new Map(order.map((slug, i) => [slug, i]));
  const pinned = games.filter((g) => rank.has(g.slug)).sort((a, b) => rank.get(a.slug)! - rank.get(b.slug)!);
  return [...pinned, ...games.filter((g) => !rank.has(g.slug))];
}
