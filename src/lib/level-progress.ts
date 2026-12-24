"use client";

import { writeSave } from "@/lib/player/save-owner";

/** Per-game level progress (best stars and best time per level), saved in this browser. */
export interface Progress {
  stars: Record<number, number>;
  best: Record<number, number>;
}

export const EMPTY_PROGRESS: Progress = { stars: {}, best: {} };

export function loadProgress(key: string): Progress {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const p = JSON.parse(raw) as Progress;
      if (p && typeof p.stars === "object") return { stars: p.stars, best: p.best ?? {} };
    }
  } catch {
    /* storage unavailable */
  }
  return { stars: {}, best: {} };
}

/** The higher number of each level. */
export function highest(a: Record<number, number>, b: Record<number, number>): Record<number, number> {
  const out = { ...a };
  for (const [level, n] of Object.entries(b)) out[Number(level)] = Math.max(out[Number(level)] ?? 0, n);
  return out;
}

/** Saves a solved level. Stars that the account or another tab put into the save since `p` was read are kept. */
export function saveResult(key: string, p: Progress, levelId: number, stars: number, ms: number): Progress {
  const prevBest = p.best[levelId];
  const known = highest(loadProgress(key).stars, p.stars);
  const next: Progress = {
    stars: highest(known, { [levelId]: stars }),
    best: { ...p.best, [levelId]: prevBest === undefined ? ms : Math.min(prevBest, ms) },
  };
  writeSave(key, JSON.stringify(next));
  return next;
}

/** Highest level the player may open (1-based). */
export function unlockedUpTo(p: Progress, total: number): number {
  let n = 1;
  while (n < total && (p.stars[n] ?? 0) > 0) n++;
  return n;
}

/** 3 stars under par3, 2 under par2, otherwise 1. A hint caps the run at 1 star. */
export function starsFor(ms: number, par3: number, par2: number, usedHint: boolean): number {
  if (usedHint) return 1;
  return ms <= par3 ? 3 : ms <= par2 ? 2 : 1;
}

export function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
