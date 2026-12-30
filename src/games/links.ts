/** A game's two URLs, and which other games a page links to. */
import { addressOf } from "./addresses";
import { LIVE_GAMES, type GameEntry } from "./registry";

/** The guide page: what search engines index, and where discovery links lead. */
export const gamePath = (slug: string) => `/game/${addressOf(slug)}`;

/** The game itself. */
export const playPath = (slug: string) => `/game/${addressOf(slug)}/play`;

/** Hand-picked favourites, most prominent first. */
const POPULAR = [
  "water-sort",
  "stardrop",
  "coil-clash",
  "lumen-board",
  "dig-drop",
  "picto-sums",
  "brick-breach",
  "double-take",
  "critter-crate",
  "neon-link",
  "mind-meter",
  "still-bug",
];

/**
 * `n` other live games: the best tag matches, then the next two in the registry.
 * Reading the registry as a loop starting after `slug` spreads tag ties around, and
 * the two neighbour links mean every game is linked from at least two others.
 */
export function relatedGames(slug: string, n = 4): GameEntry[] {
  const at = LIVE_GAMES.findIndex((g) => g.slug === slug);
  const self = LIVE_GAMES[at];
  const tags = new Set(self?.tags.filter((t) => t !== "Puzzle" && t !== "Brain") ?? []);
  const others = [...LIVE_GAMES.slice(at + 1), ...LIVE_GAMES.slice(0, at)];
  const shared = (g: GameEntry) => g.tags.filter((t) => tags.has(t)).length;
  const neighbours = others.slice(0, 2);
  const similar = others
    .slice(2)
    .sort((a, b) => shared(b) - shared(a))
    .slice(0, n - neighbours.length);
  return [...similar, ...neighbours];
}

/** `n` favourites, leaving out this game and the ones already listed. */
export function popularGames(slug: string, listed: GameEntry[], n = 4): GameEntry[] {
  const skip = new Set([slug, ...listed.map((g) => g.slug)]);
  return POPULAR.filter((s) => !skip.has(s))
    .map((s) => LIVE_GAMES.find((g) => g.slug === s))
    .filter((g): g is GameEntry => !!g)
    .slice(0, n);
}
