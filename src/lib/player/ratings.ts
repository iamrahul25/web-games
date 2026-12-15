"use client";

/**
 * Game ratings: each game's average, and the signed-in player's own. One copy for the page, shared by every card,
 * so a new rating shows everywhere at once.
 */
import { useEffect, useSyncExternalStore } from "react";
import { call, sessionEnded } from "./account";
import { useAccount } from "./hooks";

export interface GameRating {
  /** 1 to 5. */
  avg: number;
  count: number;
}
export interface Ratings {
  status: "loading" | "ready" | "unavailable";
  games: Record<string, GameRating>;
  mine: Record<string, number>;
}

const FRESH_MS = 60 * 1000;
const LOADING: Ratings = { status: "loading", games: {}, mine: {} };

let state = LOADING;
const listeners = new Set<() => void>();
/** Whose ratings `state` holds (a user id, "" when signed out), and when they were asked for. */
let loadedFor: string | null = null;
let loadedAt = 0;
/** Goes up with every request, so an answer that is out of date by the time it arrives is dropped. */
let turn = 0;

function set(next: Ratings) {
  state = next;
  for (const fn of listeners) fn();
}
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Every card asks; only the first one, or the first after a minute or a change of account, reaches the server. */
async function load(player: string) {
  if (player === loadedFor && Date.now() - loadedAt < FRESH_MS) return;
  if (player !== loadedFor && Object.keys(state.mine).length) set({ ...state, mine: {} });
  loadedFor = player;
  loadedAt = Date.now();
  const mine = ++turn;
  try {
    const data = await call<Omit<Ratings, "status">>("/api/ratings");
    if (mine === turn) set({ status: "ready", games: data.games, mine: data.mine });
  } catch {
    // Averages already on the page stay; without any, the cards simply show no rating.
    if (mine === turn && state.status === "loading") set({ ...state, status: "unavailable" });
  }
}

/** Saves the signed-in player's rating. Throws with a message to show when it could not be saved. */
export async function rateGame(slug: string, stars: number) {
  try {
    const { avg, count } = await call<GameRating>(`/api/ratings/${slug}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stars }),
    });
    turn++; // a list asked for before this rating no longer counts
    set({ ...state, games: { ...state.games, [slug]: { avg, count } }, mine: { ...state.mine, [slug]: stars } });
  } catch (e) {
    if ((e as { status?: number }).status === 401) sessionEnded();
    throw e;
  }
}

export function useRatings(): Ratings {
  const account = useAccount();
  const player = account.status === "loading" ? null : account.status === "signed-in" ? account.user.id : "";
  useEffect(() => {
    if (player !== null) load(player);
  }, [player]);
  return useSyncExternalStore(subscribe, () => state, () => LOADING);
}
