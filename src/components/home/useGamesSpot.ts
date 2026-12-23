"use client";

import { useCallback, useLayoutEffect, useRef, type MouseEvent } from "react";
import type { HomeSort } from "@/games/home-sort";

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
  /** How far the row was slid, if it is collapsed. */
  slid?: number;
  category: string | null;
  query: string;
  sort: HomeSort;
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

/** The link in the same section as before: a game can also be in another row. */
const findLink = (spot: Spot) => document.getElementById(spot.section)?.querySelector(`a[href="${CSS.escape(spot.href)}"]`);

function scrollToSpot(spot: Spot) {
  const link = findLink(spot);
  // The browser forgets how far a row was slid while the page is hidden.
  const strip = link?.closest(".home-strip");
  if (strip && spot.slid) strip.scrollTo({ left: spot.slid, behavior: "instant" });
  const top = link ? window.scrollY + link.getBoundingClientRect().top - spot.top : spot.y;
  window.scrollTo({ top, behavior: "instant" });
}

interface Options {
  category: string | null;
  query: string;
  sort: HomeSort;
  /** Puts the page's filter, search and order back as they were. */
  onRestore: (category: string | null, query: string, sort: HomeSort) => void;
}

/** Returns the click handler for the element around the whole page (its header too: "Play Random" also opens a game). */
export function useGamesSpot({ category, query, sort, onRestore }: Options) {
  /** The spot being returned to. */
  const pending = useRef<Spot | null>(null);

  // Runs each time the page is shown: Next keeps it mounted but hidden while a game is open.
  useLayoutEffect(() => {
    if (window.location.hash !== "#games") return;
    const spot = take();
    if (!spot) return;
    pending.current = spot;
    onRestore(spot.category, spot.query, spot.sort);
  }, [onRestore]);

  useLayoutEffect(() => {
    if (!pending.current) return;
    // After this commit, because Next's own jump to #games comes last in it, and still before the page is painted.
    queueMicrotask(() => {
      if (pending.current) scrollToSpot(pending.current);
      pending.current = null;
    });
  }, [category, query, sort]);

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
        slid: link?.closest(".home-strip")?.scrollLeft,
        category,
        query,
        sort,
      });
    },
    [category, query, sort],
  );
}
