"use client";

import { useCallback, useLayoutEffect, useRef, type MouseEvent } from "react";
import type { GameSort } from "@/games/sort";

/**
 * Where the player was on the home page when they opened a game, so "Games" (/#games) brings them back to that card.
 * It is kept per tab, and used once: after that, /#games leads to the top of the list again until another game is opened.
 */
interface Spot {
  /** The section and link of the game that was opened. */
  section: string;
  href: string;
  /** How far that link was from the top of the window. Holds even when the page above it changes height. */
  top: number;
  /** The page's own scroll position, for when the link is no longer there. */
  y: number;
  category: string | null;
  sort: GameSort;
}

const KEY = "oolo:games-spot";
const GAME_LINK = 'a[href^="/game/"]';

function save(spot: Spot) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(spot));
  } catch {}
}

function take(): Spot | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return raw ? (JSON.parse(raw) as Spot) : null;
  } catch {
    return null;
  }
}

/** The link in the same section as before: a game can also be in "Trending" or "Continue playing". */
const findLink = (spot: Spot) => document.getElementById(spot.section)?.querySelector(`a[href="${CSS.escape(spot.href)}"]`);

function scrollToSpot(spot: Spot) {
  const link = findLink(spot);
  const top = link ? window.scrollY + link.getBoundingClientRect().top - spot.top : spot.y;
  window.scrollTo({ top, behavior: "instant" });
}

interface Options {
  category: string | null;
  sort: GameSort;
  /** Puts the list's filter and order back as they were. */
  onRestore: (category: string | null, sort: GameSort) => void;
  /** While these load, a list sorted by them can still change its order. */
  ratingsLoading: boolean;
  /** The page's own order (/developer#order) can still change too. */
  orderLoading: boolean;
}

/** Returns the click handler for the element around the whole page (its header too: "Play Random" also opens a game). */
export function useGamesSpot({ category, sort, onRestore, ratingsLoading, orderLoading }: Options) {
  /** The spot being returned to, and where that put the page. */
  const pending = useRef<{ spot: Spot; y: number | null } | null>(null);

  // Runs each time the page is shown: Next keeps it mounted but hidden while a game is open.
  useLayoutEffect(() => {
    if (window.location.hash !== "#games") return;
    const spot = take();
    if (!spot) return;
    pending.current = { spot, y: null };
    onRestore(spot.category, spot.sort);
  }, [onRestore]);

  useLayoutEffect(() => {
    if (!pending.current) return;
    // After this commit, because Next's own jump to #games comes last in it, and still before the page is painted.
    queueMicrotask(() => {
      const p = pending.current;
      if (!p) return;
      // Once the player has scrolled on, a late change of order must not pull them back.
      if (p.y === null || Math.abs(window.scrollY - p.y) < 2) scrollToSpot(p.spot);
      p.y = window.scrollY;
      const sortWaits = ratingsLoading && (p.spot.sort === "top" || p.spot.sort === "most");
      if (!sortWaits && !orderLoading) pending.current = null;
    });
  }, [category, sort, ratingsLoading, orderLoading]);

  return useCallback(
    (e: MouseEvent<HTMLElement>) => {
      const hit = (e.target as Element).closest(`${GAME_LINK}, .home-random`);
      if (!hit) return;
      // "Play Random" is not a place in the list: keep the first card on screen instead.
      const link = hit.matches(GAME_LINK)
        ? hit
        : [...document.querySelectorAll(`#games ${GAME_LINK}`)].find((a) => a.getBoundingClientRect().top > 0);
      save({
        section: link?.closest("section")?.id ?? "",
        href: link?.getAttribute("href") ?? "",
        top: link?.getBoundingClientRect().top ?? 0,
        y: window.scrollY,
        category,
        sort,
      });
    },
    [category, sort],
  );
}
