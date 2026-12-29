/** How a leaderboard row reads, shared by the leaderboard page and the popup on the play pages. */
import { LIVE_GAMES } from "@/games/registry";
import type { BoardId, BoardRow } from "./account";

export const fmt = (n: number) => n.toLocaleString("en-US");

/** Games without levels rank by best score, not stars. */
const entry = (game: string) => LIVE_GAMES.find((g) => g.slug === game);
export const isEndless = (game: string) => !entry(game)?.levels;
/** What the board of a game without levels ranks by. */
export const bestText = (game: string) => entry(game)?.counts?.text ?? "Best score in one game";

const AVATAR_COLORS = ["#1072ED", "#7C4DFF", "#E5484D", "#12A594", "#FF6B1A", "#D6409F", "#0091FF", "#8E4EC6"];
export const colorFor = (name: string) => AVATAR_COLORS[[...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % AVATAR_COLORS.length];

export function valueOf(board: BoardId, game: string, row: BoardRow): { big: string; unit: string; sub?: string } {
  if (board === "streak") return { big: fmt(row.value), unit: row.value === 1 ? "day" : "days", sub: `best ${row.bestStreak}` };
  if (board === "game") {
    if (isEndless(game)) return { big: fmt(row.value), unit: entry(game)?.counts?.unit ?? "pts" };
    return { big: fmt(row.stars), unit: "★", sub: `${row.clears} ${row.clears === 1 ? "level" : "levels"}` };
  }
  return { big: fmt(row.value), unit: "pts", sub: `${fmt(row.clears)} levels` };
}
