"use client";

import { highest } from "@/lib/level-progress";
import { writeSave } from "@/lib/player/save-owner";

const KEY = "oolo.dig-drop.progress.v1";

export interface Progress {
  /** Best stars per level id. */
  stars: Record<number, number>;
  /** Level-order revision the ids in `stars` refer to. Missing = original order. */
  order?: number;
}

const ORDER = 2;

/** Order 1 → 2: levels 9–20 were reshuffled. Maps old level id to new id. */
const REMAP_1_TO_2: Record<number, number> = {
  9: 14, 10: 15, 11: 9, 12: 16, 13: 10, 14: 17, 15: 11, 16: 18, 17: 12, 18: 13,
};

function migrate(p: Progress): Progress {
  if ((p.order ?? 1) >= ORDER) return p;
  const stars: Record<number, number> = {};
  for (const [k, v] of Object.entries(p.stars)) {
    const id = Number(k);
    stars[REMAP_1_TO_2[id] ?? id] = v;
  }
  const next: Progress = { stars, order: ORDER };
  writeSave(KEY, JSON.stringify(next));
  return next;
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Progress;
      if (p && typeof p.stars === "object") return migrate(p);
    }
  } catch {
    /* storage unavailable */
  }
  return { stars: {}, order: ORDER };
}

/** Saves a solved level. Stars that the account or another tab put into the save since `p` was read are kept. */
export function saveStars(p: Progress, levelId: number, stars: number): Progress {
  const next: Progress = {
    stars: highest(highest(loadProgress().stars, p.stars), { [levelId]: stars }),
    order: ORDER,
  };
  writeSave(KEY, JSON.stringify(next));
  return next;
}

/** Highest level the player may open (1-based). */
export function unlockedUpTo(p: Progress, total: number): number {
  let n = 1;
  while (n < total && (p.stars[n] ?? 0) > 0) n++;
  return n;
}

export { loadMuted, saveMuted } from "@/lib/sound-pref";
