"use client";

export const PROGRESS_KEY = "oolo.trail.progress.v1";

export interface Progress {
  /** Best stars per level id. */
  stars: Record<number, number>;
  /** Best solve time per level id, in milliseconds. */
  best: Record<number, number>;
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Progress;
      if (p && typeof p.stars === "object") return { stars: p.stars, best: p.best ?? {} };
    }
  } catch {
    /* storage unavailable */
  }
  return { stars: {}, best: {} };
}

export function saveResult(p: Progress, levelId: number, stars: number, ms: number): Progress {
  const prevBest = p.best[levelId];
  const next: Progress = {
    stars: { ...p.stars, [levelId]: Math.max(p.stars[levelId] ?? 0, stars) },
    best: { ...p.best, [levelId]: prevBest === undefined ? ms : Math.min(prevBest, ms) },
  };
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

/** Highest level the player may open (1-based). */
export function unlockedUpTo(p: Progress, total: number): number {
  let n = 1;
  while (n < total && (p.stars[n] ?? 0) > 0) n++;
  return n;
}

/** Target times: 3 stars under par3, 2 stars under par2. A hint caps the result at 1 star. */
export function parTimes(cells: number) {
  return { par3: cells * 1500, par2: cells * 4000 };
}

export function starsFor(cells: number, ms: number, usedHint: boolean): number {
  if (usedHint) return 1;
  const { par3, par2 } = parTimes(cells);
  return ms <= par3 ? 3 : ms <= par2 ? 2 : 1;
}

export function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
