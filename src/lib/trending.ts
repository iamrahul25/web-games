"use client";

/** The home page's trending list: the one in the code first, then the one set on /developer#trending once it arrives. */
import { useEffect, useSyncExternalStore } from "react";
import { TRENDING } from "@/games/trending";
import { call } from "@/lib/player/account";

export interface TrendingList {
  /** Null while the list in the code is in use. */
  games: string[] | null;
  updatedAt: string | null;
}

const FRESH_MS = 60 * 1000;

let state = TRENDING;
let loadedAt = 0;
/** Goes up with every request and change, so an answer that is out of date by the time it arrives is dropped. */
let turn = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

/** Shows a list on the home page from now on: the server's answer, or what an admin just saved in this tab. */
export function setTrending(list: TrendingList) {
  turn++;
  loadedAt = Date.now();
  const next = list.games ?? TRENDING;
  if (next.join() === state.join()) return;
  state = next;
  for (const fn of listeners) fn();
}

async function load() {
  if (Date.now() - loadedAt < FRESH_MS) return;
  loadedAt = Date.now();
  const mine = ++turn;
  try {
    const list = await call<TrendingList>("/api/trending");
    if (mine === turn) setTrending(list);
  } catch {
    // Not reached: the list already on the page stays.
  }
}

export function useTrending(): string[] {
  useEffect(() => {
    load();
  }, []);
  return useSyncExternalStore(subscribe, () => state, () => TRENDING);
}
