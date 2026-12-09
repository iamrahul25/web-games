/**
 * Where a player is in a game, read from the progress each game saves in this browser. Used by the home page's
 * "Continue playing" card. Three save formats exist:
 *
 * - React games (Dig & Drop, Trail, Twofold, Wordwind, Parcel, Stardrop): "oolo.<slug>.progress.v1" holds
 *   `{ stars: { [level]: n } }`. A game opens at its first unsolved level.
 * - Glaze, Lumen Board, Tumble Brick: "<slug>-v1" holds `{ unlocked, stars, last }` with `last` counted from 0.
 * - The other standalone games: "<slug>-v1" holds `{ unlocked, stars, last }` with `last` counted from 1.
 */
export interface Resume {
  /** The level the game will open at (1-based). */
  level: number;
  total: number;
  /** Levels with at least one star. */
  solved: number;
  stars: number;
}

const REACT_GAMES = new Set(["dig-drop", "trail", "twofold", "wordwind", "parcel", "stardrop"]);
const ZERO_BASED = new Set(["glaze", "lumen-board", "tumble-brick"]);

interface Saved {
  stars?: Record<string, number>;
  unlocked?: number;
  last?: number;
}

export function readResume(slug: string, total: number): Resume {
  const react = REACT_GAMES.has(slug);
  let saved: Saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(react ? `oolo.${slug}.progress.v1` : `${slug}-v1`) || "{}") ?? {};
  } catch {
    /* no saved progress */
  }
  const starMap = saved.stars && typeof saved.stars === "object" ? saved.stars : {};
  const earned = Object.values(starMap).filter((n) => n > 0);
  const clamp = (n: number) => Math.max(1, Math.min(total, Math.floor(n)));

  let level: number;
  if (react) {
    level = 1;
    while (level < total && (starMap[level] ?? 0) > 0) level++;
  } else {
    const unlocked = clamp(saved.unlocked ?? 1);
    const last = typeof saved.last === "number" ? (ZERO_BASED.has(slug) ? saved.last + 1 : saved.last) : 1;
    level = Math.min(clamp(last), unlocked);
  }
  return { level, total, solved: earned.length, stars: earned.reduce((a, b) => a + b, 0) };
}
