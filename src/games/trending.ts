import { type GameEntry, LIVE_GAMES } from "./registry";

/**
 * "Trending games" on the home page, in this order on one line. Admins change the list on /developer#trending; this one
 * is in the page from the start, and stays when no other list is set or the server can't be reached.
 */
export const TRENDING = ["coil-clash", "lumen-board", "critter-crate", "dig-drop", "pipe-bloom"];

export const TRENDING_COUNT = TRENDING.length;

/** The games of a list. Any that are no longer on the site make room for the ones above, so the line is always full. */
export function trendingGames(slugs: string[]): GameEntry[] {
  return [...new Set([...slugs, ...TRENDING])]
    .map((slug) => LIVE_GAMES.find((g) => g.slug === slug))
    .filter((g): g is GameEntry => !!g)
    .slice(0, TRENDING_COUNT);
}
