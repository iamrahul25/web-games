"use client";

/**
 * Two short lists of games the home page keeps in this browser: the ones the player saved with the heart, and the
 * ones they removed from "Continue playing" (opening such a game again brings it back).
 */
import { useMemo, useSyncExternalStore } from "react";

const SAVED = "oolo:saved";
const HIDDEN = "oolo:continue-hidden";
const CHANGED = "oolo:home-lists";

function parse(raw: string | null): string[] {
  try {
    const list = JSON.parse(raw ?? "[]");
    return Array.isArray(list) ? list.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function raw(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, list: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* storage full or unavailable */
  }
  dispatchEvent(new Event(CHANGED));
}

function subscribe(fn: () => void) {
  addEventListener(CHANGED, fn);
  addEventListener("storage", fn);
  return () => {
    removeEventListener(CHANGED, fn);
    removeEventListener("storage", fn);
  };
}

function useList(key: string): Set<string> {
  const value = useSyncExternalStore(subscribe, () => raw(key), () => null);
  return useMemo(() => new Set(parse(value)), [value]);
}

export const useSavedGames = () => useList(SAVED);
export const useHiddenGames = () => useList(HIDDEN);

export function toggleSaved(slug: string) {
  const list = parse(raw(SAVED));
  write(SAVED, list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);
}

export function hideFromContinue(slug: string) {
  const list = parse(raw(HIDDEN));
  if (!list.includes(slug)) write(HIDDEN, [...list, slug]);
}

export function showInContinue(slug: string) {
  const list = parse(raw(HIDDEN));
  if (list.includes(slug)) write(HIDDEN, list.filter((s) => s !== slug));
}
