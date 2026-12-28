/** A game's all-time leaderboard as its end screen shows it: the top players, and where this player stands. */
import type { Board } from "./account";

export interface EndBoard {
  rows: { rank: number; name: string; score: number; you: boolean }[];
  /** This player, when they are not among `rows`. `rank` is null when it is below everything the server listed (`listed`). */
  you: { rank: number | null; score: number } | null;
  /** Players on the board. */
  total: number;
  /** How many places the server listed. */
  listed: number;
  /** Not signed in: `you` is the place their best would take, and they are not on the board. */
  guest: boolean;
}

/**
 * The run that just ended reaches the server a few seconds later, with the next sync, so `best`, this browser's own, is
 * put into the list the server sent. `top`: how many places to show.
 */
export function placeOnBoard(board: Board, best: number, guest: boolean, top: number): EndBoard {
  const others = board.rows.filter((r) => !r.you).map((r) => ({ name: r.name, score: r.value, you: false }));
  const score = Math.max(best, board.you?.value ?? 0);
  const above = others.filter((r) => r.score > score).length;
  const known = above < others.length || board.rows.length >= board.total;
  const list = others;
  if (!guest && score > 0 && known) {
    // Whoever reached a score first stays in front of it, as on the server.
    const at = others.findIndex((r) => r.score < score);
    list.splice(at < 0 ? others.length : at, 0, { name: board.you?.name ?? "You", score, you: true });
  }
  const rows = list.slice(0, top).map((r) => ({ rank: 1 + list.filter((o) => o.score > r.score).length, ...r }));
  return {
    rows,
    you: score > 0 && !rows.some((r) => r.you) ? { rank: known ? above + 1 : null, score } : null,
    total: board.total + (!guest && score > 0 && !board.you ? 1 : 0),
    listed: board.rows.length,
    guest,
  };
}
