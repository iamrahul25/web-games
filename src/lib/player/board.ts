/** How leaderboard rows read, shared by the leaderboard page and the popup on the play pages. */
import { LIVE_GAMES } from "@/games/registry";
import type { BoardRow, Period } from "./account";

export const fmt = (n: number) => n.toLocaleString("en-US");

/** Games without levels rank by best score, not stars. */
export const isEndless = (game: string) => !LIVE_GAMES.find((g) => g.slug === game)?.levels;

const AVATAR_COLORS = ["#1072ED", "#7C4DFF", "#E5484D", "#12A594", "#FF6B1A", "#D6409F", "#0091FF", "#8E4EC6"];
export const colorFor = (name: string) => AVATAR_COLORS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % AVATAR_COLORS.length];

/** A row on one game's all-time board, as the play pages' popup shows it. */
export function valueOf(game: string, row: BoardRow): { big: string; unit: string; sub?: string } {
  if (isEndless(game)) return { big: fmt(row.value), unit: "pts" };
  return { big: fmt(row.stars), unit: "★", sub: `${row.clears} ${row.clears === 1 ? "level" : "levels"}` };
}

/** What a board counts: days on the streak boards, stars on a game's, points for all games together. */
export const unitOf = (period: Period, game: string | null) => (game && isEndless(game) ? "pts" : period === "streak" ? "days" : game ? "stars" : "pts");

/** The number a player has on a board, in its unit. A game's sort value also holds the levels, so stars are read apart. */
export const scoreOf = (unit: string, r: { value: number; stars?: number }) => (unit === "stars" ? (r.stars ?? Math.floor(r.value / 1000)) : r.value);

/** "1 star", "2 stars", "25 pts". */
export const withUnit = (n: number, unit: string) => `${fmt(n)} ${n === 1 && unit !== "pts" ? unit.slice(0, -1) : unit}`;
