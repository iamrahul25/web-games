"use client";

import { type PointerEvent as ReactPointerEvent, useCallback, useRef, useState } from "react";
import type { TileKey } from "./arrange";

export type Held = { kind: "games"; keys: TileKey[] } | { kind: "category"; id: string };
/** Where the held thing goes. For games `at` null is the end of the category; `mark` is the tile the line is drawn at. */
export interface Target {
  category: string;
  at: number | null;
  mark?: TileKey;
  after?: boolean;
}

/** A press becomes a drag after this many pixels; until then it is a click. */
const SLOP = 5;
/** Dragging this close to the top or bottom edge scrolls. */
const EDGE = 80;

function scrollerOf(el: Element): Element {
  for (let p = el.parentElement; p; p = p.parentElement) {
    if (p.scrollHeight > p.clientHeight && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  }
  return document.scrollingElement ?? document.documentElement;
}

/** The place between a category's tiles that the pointer is at. Also right in the gaps between them. */
function gamesTarget(x: number, y: number): Target | null {
  const over = document.elementFromPoint(x, y);
  const row = over?.closest<HTMLElement>("[data-row]");
  if (row) return { category: row.dataset.row!, at: null };
  const box = over?.closest<HTMLElement>("[data-drop]");
  if (!box) return null;
  const category = box.dataset.drop!;
  const tiles = [...box.querySelectorAll<HTMLElement>("[data-tile]")];
  if (!tiles.length) return { category, at: null };
  let at = tiles.length;
  for (const [i, tile] of tiles.entries()) {
    const r = tile.getBoundingClientRect();
    if (y > r.bottom + 4) continue;
    if (y < r.top - 4 || x < r.left + r.width / 2) {
      at = i;
      break;
    }
  }
  // At the end of a line the mark belongs behind its last tile, not in front of the next line.
  const before = tiles[at - 1]?.getBoundingClientRect();
  const after = at === tiles.length || (before !== undefined && y >= before.top - 4 && y <= before.bottom + 4 && x > before.left + before.width / 2);
  return { category, at, mark: tiles[after ? at - 1 : at].dataset.tile as TileKey, after };
}

function categoryTarget(y: number): Target | null {
  const rows = [...document.querySelectorAll<HTMLElement>("[data-row]:not([data-row=''])")];
  const at = rows.findIndex((row) => {
    const r = row.getBoundingClientRect();
    return y < r.top + r.height / 2;
  });
  return { category: "", at: at < 0 ? rows.length : at };
}

/**
 * Dragging games to a place in any category, or a category to a place in the list. Nothing on the page moves until it is
 * dropped: a line shows where it will go. With a mouse a whole tile can be dragged; on a touch screen only its grip
 * (data-grip), so the page still scrolls.
 */
export function useDrag(onDrop: (held: Held, target: Target) => void) {
  const [drag, setDrag] = useState<{ held: Held; target: Target | null } | null>(null);
  /** Follows the pointer. */
  const ghost = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);

  const start = (e: ReactPointerEvent<HTMLElement>, held: Held) => {
    if (e.button !== 0 || !e.isPrimary) return;
    if (e.pointerType !== "mouse" && !(e.target as Element).closest("[data-grip]")) return;
    const from: HTMLElement = e.currentTarget;
    const id = e.pointerId;
    const x0 = e.clientX, y0 = e.clientY;
    let x = x0, y = y0, frame = 0, moving = false;
    let target: Target | null = null;
    const scroller = scrollerOf(from);
    const page = scroller === document.scrollingElement;

    const place = () => {
      if (ghost.current) ghost.current.style.transform = `translate(${x + 14}px, ${y + 10}px)`;
      const next = held.kind === "games" ? gamesTarget(x, y) : categoryTarget(y);
      if (next?.category === target?.category && next?.at === target?.at && next?.after === target?.after) return;
      target = next;
      setDrag({ held, target });
    };
    const scroll = () => {
      const box = page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
      const overList = held.kind === "games" && document.elementFromPoint(x, y)?.closest("[data-list]");
      const by = overList ? 0 : y < box.top + EDGE ? y - box.top - EDGE : y > box.bottom - EDGE ? y - box.bottom + EDGE : 0;
      if (by) {
        scroller.scrollBy({ top: Math.max(-EDGE, Math.min(EDGE, by)) / 4, behavior: "instant" });
        place();
      }
      frame = requestAnimationFrame(scroll);
    };
    const stop = new AbortController();
    const end = (keep: boolean) => {
      if (stop.signal.aborted) return;
      stop.abort();
      cancelAnimationFrame(frame);
      if (!moving) return;
      setDrag(null);
      // The click that follows the release is part of the drag.
      setTimeout(() => (dragged.current = false));
      if (keep && target) onDrop(held, target);
    };
    const on = { signal: stop.signal };
    window.addEventListener("pointermove", (m) => {
      if (m.pointerId !== id) return;
      x = m.clientX;
      y = m.clientY;
      if (!moving) {
        if (Math.hypot(x - x0, y - y0) < SLOP) return;
        moving = dragged.current = true;
        from.setPointerCapture(id);
        // Also when the page is left mid-drag. A finger is captured by what it touched first, and that loses it right here.
        from.addEventListener("lostpointercapture", (l) => l.target === from && end(false), on);
        frame = requestAnimationFrame(scroll);
        setDrag({ held, target: null });
      }
      place();
    }, on);
    window.addEventListener("pointerup", (u) => u.pointerId === id && end(true), on);
    window.addEventListener("pointercancel", (u) => u.pointerId === id && end(false), on);
    window.addEventListener("keydown", (k) => k.key === "Escape" && end(false), on);
  };

  /** Whether the click being handled is the end of a drag. */
  const wasDrag = useCallback(() => dragged.current, []);
  return { drag, start, ghost, wasDrag };
}
