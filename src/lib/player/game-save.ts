/**
 * A game's own progress (coins, what was bought, the vehicle picked), synced with the account as games[slug].s of the
 * profile. A game opts in by keeping it under `oolo.sync.<slug>.v1` (public/shared/gshell.js, GS.sync). The form merges
 * without losing play from any device, whatever order the devices sync in:
 *
 *   max[key]        numbers that only go up: best distances, upgrade levels. Merge: the higher.
 *   has[]           things unlocked or bought, never taken away. Merge: both lists.
 *   cnt[copy][key]  counters, one set per copy of the save (one per device, and a new one when a device starts over).
 *                   A balance such as coins is earned minus spent, added up over the copies. Merge: per copy, the higher.
 *   pick            choices, { at, v }: the vehicle, the scene, a paint. Merge: the newer copy, whole.
 *
 * The same rules as backend/src/lib/game-save.js; the server also checks the limits.
 */
import { writeSave } from "./save-owner";

export interface GameSave {
  max?: Record<string, number>;
  has?: string[];
  cnt?: Record<string, Record<string, number>>;
  pick?: { at: number; v: Record<string, string | number> };
}

export const syncKey = (slug: string) => `oolo.sync.${slug}.v1`;
const SYNC_KEY = /^oolo\.sync\.([a-z0-9-]+)\.v1$/;
/** The game whose save `key` is, or null. */
export const syncSlug = (key: string | null) => (key && SYNC_KEY.exec(key)?.[1]) || null;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const nums = (v: unknown) =>
  isRecord(v) ? Object.fromEntries(Object.entries(v).filter(([, n]) => typeof n === "number" && Number.isFinite(n) && n >= 0)) as Record<string, number> : {};

/** The shape above, or null when there is nothing in it. */
export function cleanSave(raw: unknown): GameSave | null {
  if (!isRecord(raw)) return null;
  const out: GameSave = {};
  const max = nums(raw.max);
  if (Object.keys(max).length) out.max = max;
  const has = Array.isArray(raw.has) ? [...new Set(raw.has.filter((k): k is string => typeof k === "string"))].sort() : [];
  if (has.length) out.has = has;
  const cnt: Record<string, Record<string, number>> = {};
  if (isRecord(raw.cnt)) for (const [copy, c] of Object.entries(raw.cnt)) if (Object.keys(nums(c)).length) cnt[copy] = nums(c);
  if (Object.keys(cnt).length) out.cnt = cnt;
  const pick = raw.pick;
  if (isRecord(pick) && typeof pick.at === "number" && pick.at > 0 && isRecord(pick.v)) {
    const v = Object.fromEntries(Object.entries(pick.v).filter(([, x]) => typeof x === "string" || (typeof x === "number" && Number.isFinite(x))));
    if (Object.keys(v).length) out.pick = { at: pick.at, v: v as Record<string, string | number> };
  }
  return Object.keys(out).length ? out : null;
}

/** Combines two saves (either may be missing). Order does not matter and merging twice changes nothing. */
export function mergeSave(a?: GameSave | null, b?: GameSave | null): GameSave | null {
  if (!a || !b) return a || b || null;
  const out: GameSave = {};
  const max = { ...a.max };
  for (const [key, v] of Object.entries(b.max ?? {})) max[key] = Math.max(max[key] ?? 0, v);
  if (Object.keys(max).length) out.max = max;
  const has = [...new Set([...(a.has ?? []), ...(b.has ?? [])])].sort();
  if (has.length) out.has = has;
  const cnt = { ...a.cnt };
  for (const [copy, c] of Object.entries(b.cnt ?? {})) {
    const mine = cnt[copy] ?? {};
    cnt[copy] = Object.fromEntries([...new Set([...Object.keys(mine), ...Object.keys(c)])].map((k) => [k, Math.max(mine[k] ?? 0, c[k] ?? 0)]));
  }
  if (Object.keys(cnt).length) out.cnt = cnt;
  const [p, q] = [a.pick, b.pick];
  const pick = !p || !q ? p || q : p.at !== q.at ? (p.at > q.at ? p : q) : JSON.stringify(p) >= JSON.stringify(q) ? p : q;
  if (pick) out.pick = pick;
  return Object.keys(out).length ? out : null;
}

/** Same content, whatever order the keys were written in. */
export function sameSave(a?: GameSave | null, b?: GameSave | null) {
  const norm = (s?: GameSave | null): unknown =>
    !s ? null : JSON.stringify(s, (_, v) => (isRecord(v) ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1))) : v));
  return norm(a) === norm(b);
}

/** The save a game keeps in this browser. */
export function readGameSync(slug: string): GameSave | null {
  try {
    return cleanSave(JSON.parse(localStorage.getItem(syncKey(slug)) || "null"));
  } catch {
    return null;
  }
}

/** Merges the account's save into the game's own; the game picks it up (also while it is open). True when it changed. */
export function writeGameSync(slug: string, save: GameSave): boolean {
  const mine = readGameSync(slug);
  const merged = mergeSave(mine, cleanSave(save));
  if (!merged || sameSave(merged, mine)) return false;
  writeSave(syncKey(slug), JSON.stringify(merged));
  return true;
}
