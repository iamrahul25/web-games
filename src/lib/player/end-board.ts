"use client";

/**
 * Answers the standalone games that show their leaderboard on the end screen (GS.board, GS.best and GS.openBoard in
 * public/shared/gshell.js). A game never talks to the server itself: this page knows who is signed in and what their best is.
 *
 * Until the game says it is done, a new answer follows whenever the player signs in or their result has been synced.
 */
import { gameOfPath } from "@/games/addresses";
import { fetchBoard, getAccount, subscribeAccount } from "./account";
import { placeOnBoard } from "./place-on-board";
import { getProfile } from "./profile";

/** Fired on window to open the game bar's leaderboard popup (GameLeaderboard). */
export const OPEN_BOARD = "oolo:open-board";

interface Watch {
  to: Window;
  game: string;
  top: number;
  /** Who was signed in, and what was synced, at the last answer. */
  seen: string;
}
let watch: Watch | null = null;
let started = false;

const bestOf = (game: string) => getProfile().games[game]?.best ?? 0;
const reply = (to: Window, data: object) => to.postMessage({ oolo: "board-is", ...data }, location.origin);

function stateKey() {
  const a = getAccount();
  return a.status === "signed-in" ? `${a.user.id}:${a.syncedAt}` : a.status;
}

async function answer() {
  const w = watch, account = getAccount(), key = stateKey();
  if (!w || account.status === "loading" || w.seen === key) return;
  if (w.to.closed) {
    watch = null;
    return;
  }
  const first = !w.seen;
  w.seen = key;
  try {
    const board = await fetchBoard("game", w.game);
    if (watch === w && w.seen === key) reply(w.to, { want: "board", board: placeOnBoard(board, bestOf(w.game), account.status !== "signed-in", w.top) });
  } catch (e) {
    // A board that is already on screen is better than an error.
    if (watch === w && first) reply(w.to, { want: "board", error: (e as Error).message });
  }
}

function onMessage(e: MessageEvent) {
  const d = e.data;
  if (e.origin !== location.origin || !e.source || d?.oolo !== "board") return;
  // Only the game on screen: one whose page was left is closed (GameFrame).
  if (d.game !== gameOfPath(location.pathname)) return;
  const to = e.source as Window;
  if (d.want === "best") reply(to, { want: "best", best: bestOf(d.game) });
  else if (d.want === "open") dispatchEvent(new Event(OPEN_BOARD));
  else if (d.want === "done") watch = null;
  else if (d.want === "board") {
    watch = { to, game: d.game, top: Math.min(20, Math.max(1, Number(d.top) || 5)), seen: "" };
    answer();
  }
}

/** Starts once per page load. */
export function startEndBoard() {
  if (started || typeof window === "undefined") return;
  started = true;
  addEventListener("message", onMessage);
  subscribeAccount(answer);
}
