"use client";

/**
 * The order of the games on the home page: the trending line and "All games". The page starts with the lists in the code,
 * then shows the ones set on /developer (#trending and #order) once they arrive. The last ones that arrived are kept in
 * this browser, so the next visit starts with them.
 */
import { useEffect, useSyncExternalStore } from "react";
import { HOME_TOP } from "@/games/home-order";
import { TRENDING } from "@/games/trending";
import { call } from "@/lib/player/account";

export type ListName = "trending" | "all";
export interface SavedList {
  /** Null while the list in the code is in use. */
  games: string[] | null;
  updatedAt: string | null;
}
export type SavedOrder = Record<ListName, SavedList>;

interface GameOrder extends Record<ListName, string[]> {
  /** False until the server has answered, or could not be reached. Until then the lists can still change. */
  settled: boolean;
}

const KEY = "oolo:game-order";
const FRESH_MS = 60 * 1000;
const OWN: GameOrder = { trending: TRENDING, all: HOME_TOP, settled: false };

/** Null until it is first read, which only happens in the browser. */
let state: GameOrder | null = null;
let loadedAt = 0;
/** Goes up with every request and change, so an answer that is out of date by the time it arrives is dropped. */
let turn = 0;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const isList = (v: unknown): v is string[] => Array.isArray(v) && v.every((s) => typeof s === "string");

/** The lists of the last visit, or the ones in the code. */
function fromLastVisit(): GameOrder {
  try {
    const last = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return { trending: isList(last?.trending) ? last.trending : TRENDING, all: isList(last?.all) ? last.all : HOME_TOP, settled: false };
  } catch {
    return OWN;
  }
}
const get = () => (state ??= fromLastVisit());

function set(next: GameOrder) {
  state = next;
  for (const fn of listeners) fn();
}

/** Shows the saved lists on the home page from now on: the server's answer, or what an admin just saved in this tab. */
export function setGameOrder(saved: SavedOrder) {
  turn++;
  loadedAt = Date.now();
  const { trending, all } = saved;
  try {
    // A list that isn't set is left out, so this browser follows the code when that one changes.
    localStorage.setItem(KEY, JSON.stringify({ trending: trending.games ?? undefined, all: all.games ?? undefined }));
  } catch {}
  set({ trending: trending.games ?? TRENDING, all: all.games ?? HOME_TOP, settled: true });
}

async function load() {
  if (Date.now() - loadedAt < FRESH_MS) return;
  loadedAt = Date.now();
  const mine = ++turn;
  try {
    const saved = await call<SavedOrder>("/api/game-order");
    if (mine === turn) setGameOrder(saved);
  } catch {
    // Not reached: the order already on the page stays.
    if (mine === turn) set({ ...get(), settled: true });
  }
}

export function useGameOrder(): GameOrder {
  useEffect(() => {
    load();
  }, []);
  return useSyncExternalStore(subscribe, get, () => OWN);
}
