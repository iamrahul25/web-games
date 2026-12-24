/**
 * Reads and writes the progress each game keeps in this browser, so the profile can be built from it and a synced
 * account's progress can be put back into the games on a new device. The formats are described in src/lib/resume.ts and,
 * per game, in src/games/registry.ts.
 */
import { GAMES } from "@/games/registry";
import { bestIn, firstLevel, isReact, saveKey } from "@/games/saves";
import { syncKey } from "./game-save";

const STARDROP_SCORES = saveKey("stardrop");

/** Everything in this browser that shows how far a player got: what changes hands when another account signs in. */
export const saveKeys = () => [...GAMES.map((g) => saveKey(g.slug)), ...GAMES.map((g) => syncKey(g.slug)), "oolo.stardrop.zen.best", "oolo:recent"];

type Saved = { stars?: Record<string, number>; unlocked?: number; order?: number; [k: string]: unknown };

function readSaved(slug: string): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey(slug)) || "null");
    return saved && typeof saved === "object" ? saved : null;
  } catch {
    return null;
  }
}

/** Stars per solved level (1-based), as the game saved them. */
export function readGameStars(slug: string): Record<number, number> {
  const saved = readSaved(slug);
  const out: Record<number, number> = {};
  if (!saved?.stars || typeof saved.stars !== "object") return out;
  const shift = 1 - firstLevel(slug);
  for (const [k, v] of Object.entries(saved.stars)) {
    const level = Number(k) + shift;
    if (Number.isInteger(level) && level >= 1 && typeof v === "number" && v > 0) out[level] = Math.min(3, v);
  }
  return out;
}

/** Best score a game saved itself: endless games, and the endless run of some level games (0 when none). */
export const readEndlessBest = (slug: string): number => bestIn(slug, readSaved(slug));

/**
 * Puts stars from the account into a game's own save, keeping whatever the game already has (the higher stars win)
 * and unlocking the level after each solved one. Returns true when the save changed.
 */
export function writeGameStars(slug: string, stars: Record<number, number>): boolean {
  const total = GAMES.find((g) => g.slug === slug)?.levels ?? 0;
  if (!total) return false;
  const saved: Saved = readSaved(slug) ?? (slug === "dig-drop" ? { stars: {}, order: 2 } : { stars: {} });
  const map: Record<string, number> = { ...(saved.stars ?? {}) };
  const shift = 1 - firstLevel(slug);
  let changed = false;
  let highest = 0;
  for (const [k, s] of Object.entries(stars)) {
    const level = Number(k);
    if (!(level >= 1 && level <= total)) continue;
    highest = Math.max(highest, level);
    // A solved level needs a positive star count, or the games treat it as unsolved.
    const want = Math.max(1, Math.min(3, s));
    const key = String(level - shift);
    if ((map[key] ?? 0) < want) {
      map[key] = want;
      changed = true;
    }
  }
  if (!isReact(slug) && highest) {
    const unlocked = Math.min(total, highest + 1);
    if ((saved.unlocked ?? 1) < unlocked) {
      saved.unlocked = unlocked;
      changed = true;
    }
  }
  if (!changed) return false;
  try {
    localStorage.setItem(saveKey(slug), JSON.stringify({ ...saved, stars: map }));
  } catch {
    return false;
  }
  return true;
}

/** Adds the account's best Stardrop score to this browser's top scores when it is higher. */
export function writeStardropBest(best: number) {
  if (!(best > readEndlessBest("stardrop"))) return;
  try {
    const list = JSON.parse(localStorage.getItem(STARDROP_SCORES) || "[]");
    const next = [...(Array.isArray(list) ? list : []), { score: best, highest: 0, at: Date.now() }]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
    localStorage.setItem(STARDROP_SCORES, JSON.stringify(next));
  } catch {
    /* storage unavailable */
  }
}
