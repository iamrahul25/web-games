"use client";

const KEY = "oolo.dig-drop.progress.v1";
const MUTE_KEY = "oolo.sound.muted";

export interface Progress {
  /** Best stars per level id. */
  stars: Record<number, number>;
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Progress;
      if (p && typeof p.stars === "object") return p;
    }
  } catch {
    /* storage unavailable */
  }
  return { stars: {} };
}

export function saveStars(p: Progress, levelId: number, stars: number): Progress {
  const next: Progress = { stars: { ...p.stars, [levelId]: Math.max(p.stars[levelId] ?? 0, stars) } };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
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

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(m: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, m ? "1" : "0");
  } catch {
    /* ignore */
  }
}
