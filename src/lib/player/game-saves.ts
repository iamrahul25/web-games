/**
 * Reads and writes the progress each game keeps in this browser, so the profile can be built from it and a synced
 * account's progress can be put back into the games on a new device. The formats are described in src/lib/resume.ts.
 */
import { GAMES } from "@/games/registry";
import { syncKey } from "./game-save";

const REACT_GAMES = new Set(["dig-drop", "trail", "twofold", "wordwind", "parcel", "stardrop"]);
const ZERO_BASED = new Set(["glaze", "lumen-board", "tumble-brick"]);
const STARDROP_SCORES = "oolo.stardrop.scores.v1";

const keyOf = (slug: string) => (REACT_GAMES.has(slug) ? `oolo.${slug}.progress.v1` : `${slug}-v1`);

/** Everything in this browser that shows how far a player got: what changes hands when another account signs in. */
export const saveKeys = () => [...GAMES.map((g) => keyOf(g.slug)), ...GAMES.map((g) => syncKey(g.slug)), STARDROP_SCORES, "oolo.stardrop.zen.best", "oolo:recent"];

type Saved = { stars?: Record<string, number>; unlocked?: number; order?: number; [k: string]: unknown };

function readSaved(slug: string): Saved | null {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(slug)) || "null");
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
  const shift = ZERO_BASED.has(slug) ? 1 : 0;
  for (const [k, v] of Object.entries(saved.stars)) {
    const level = Number(k) + shift;
    if (Number.isInteger(level) && level >= 1 && typeof v === "number" && v > 0) out[level] = Math.min(3, v);
  }
  return out;
}

export function readStardropBest(): number {
  try {
    const list = JSON.parse(localStorage.getItem(STARDROP_SCORES) || "[]");
    return Array.isArray(list) ? Math.max(0, ...list.map((e) => (typeof e?.score === "number" ? e.score : 0))) : 0;
  } catch {
    return 0;
  }
}

/** Level games that also have an Endless run. */
const ENDLESS_MODE = new Set(["knife-toss", "helix-drop", "stack-tower", "full-send-racing", "pen-fight"]);

/** Best score a game saved itself: endless games, and the Endless run of some level games (0 when none). */
export function readEndlessBest(slug: string): number {
  if (slug === "stardrop") return readStardropBest();
  const saved = readSaved(slug);
  const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
  if (!saved) return 0;
  if (slug === "snake-fill") {
    const best = saved.best && typeof saved.best === "object" ? Object.values(saved.best as Record<string, { score?: unknown }>) : [];
    return Math.max(0, ...best.map((b) => n(b?.score)));
  }
  if (ENDLESS_MODE.has(slug)) return n(saved.endless);
  if (slug === "coil-clash") return n(saved.best);
  if (slug === "mind-meter") return n(saved.brainBest);
  if (slug === "broadside") return n(saved.best);
  if (slug === "2048") return n(saved.best);
  if (slug === "sunpane") return n(saved.best);
  if (slug === "last-card") return n(saved.best);
  if (slug === "skyfin") return n(saved.best);
  if (slug === "hedgerow-run") return n(saved.best);
  if (slug === "farwheel") return n(saved.best); // points, the most in any journey
  if (slug === "solitaire") return Math.max(0, ...Object.values((saved.stats as Record<string, { score?: unknown }> | undefined) ?? {}).map((s) => n(s?.score))); // draw one and draw three
  if (slug === "dunefall") return n(saved.best);
  if (slug === "lumo-leap") return Math.max(0, ...Object.values((saved.best as Record<string, unknown> | undefined) ?? {}).map(n)); // rows, the most on any difficulty
  if (slug === "dockfall") return n((saved.best as Record<string, unknown> | undefined)?.endless); // the other modes keep their own bests
  if (slug === "orbital-pinball") return n(saved.best);
  if (slug === "ronin-rush") return Math.max(0, ...(Array.isArray(saved.bests) ? saved.bests : []).map(n)); // meters, the most on any difficulty
  // the furthest in any scene; the first version had one scene and kept a number
  if (slug === "hill-hopper") return saved.best && typeof saved.best === "object" ? Math.max(0, ...Object.values(saved.best).map(n)) : n(saved.best);
  return 0;
}

/**
 * Puts stars from the account into a game's own save, keeping whatever the game already has (the higher stars win)
 * and unlocking the level after each solved one. Returns true when the save changed.
 */
export function writeGameStars(slug: string, stars: Record<number, number>): boolean {
  const total = GAMES.find((g) => g.slug === slug)?.levels ?? 0;
  if (!total) return false;
  const saved: Saved = readSaved(slug) ?? (slug === "dig-drop" ? { stars: {}, order: 2 } : { stars: {} });
  const map: Record<string, number> = { ...(saved.stars ?? {}) };
  const shift = ZERO_BASED.has(slug) ? 1 : 0;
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
  if (!REACT_GAMES.has(slug) && highest) {
    const unlocked = Math.min(total, highest + 1);
    if ((saved.unlocked ?? 1) < unlocked) {
      saved.unlocked = unlocked;
      changed = true;
    }
  }
  if (!changed) return false;
  try {
    localStorage.setItem(keyOf(slug), JSON.stringify({ ...saved, stars: map }));
  } catch {
    return false;
  }
  return true;
}

/** Adds the account's best Stardrop score to this browser's top scores when it is higher. */
export function writeStardropBest(best: number) {
  if (!(best > readStardropBest())) return;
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
