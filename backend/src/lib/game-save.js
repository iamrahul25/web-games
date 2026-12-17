// A game's own progress (coins, what was bought, the vehicle picked), kept in the profile as games[slug].s so it follows the
// player to every device. The game writes it (public/shared/gshell.js, GS.sync) in a form that merges without losing
// play from any device, whatever order the devices sync in:
//
//   max[key]         numbers that only go up: best distances, upgrade levels. Merge: the higher.
//   has[]            things unlocked or bought, never taken away. Merge: both lists.
//   cnt[copy][key]   counters, one set per copy of the save (one per device, and a new one when a device starts over).
//                    A balance such as coins is earned minus spent, added up over the copies. Merge: per copy, the higher.
//   pick             choices, { at, v: { key: value } }: the vehicle, the scene, a paint. Merge: the newer copy, whole.
//
// The site has the same rules in src/lib/player/game-save.ts, and the games in public/shared/gshell.js.
const KEY = /^[A-Za-z0-9_.:-]{1,48}$/;
const COPY = /^[A-Za-z0-9_-]{6,40}$/;
const LIMIT = { max: 400, has: 400, copies: 40, cnt: 12, pick: 60 };
const EARLIEST = Date.UTC(2025, 0, 1);

const entries = (value) => (value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : []);
const count = (value, max = 1e12) => (Number.isFinite(value) && value >= 0 && value <= max ? Math.round(value) : null);
const time = (value, now) => (Number.isFinite(value) && value >= EARLIEST && value <= now + 86_400_000 ? Math.round(value) : 0);
const choice = (value) =>
  typeof value === "string" ? (value.length <= 48 ? value : null) : Number.isFinite(value) && Math.abs(value) <= 1e6 ? Math.round(value) : null;

/** Keeps only the shape above, within its limits. Null when nothing is left. */
export function sanitizeSave(raw, now = Date.now()) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out = {};
  const max = {};
  for (const [key, v] of entries(raw.max).slice(0, LIMIT.max)) if (KEY.test(key) && count(v) !== null) max[key] = count(v);
  if (Object.keys(max).length) out.max = max;
  const has = Array.isArray(raw.has) ? [...new Set(raw.has.filter((k) => typeof k === "string" && KEY.test(k)))].slice(0, LIMIT.has).sort() : [];
  if (has.length) out.has = has;
  const cnt = {};
  for (const [copy, counters] of entries(raw.cnt).slice(0, LIMIT.copies)) {
    if (!COPY.test(copy)) continue;
    const c = {};
    for (const [key, v] of entries(counters).slice(0, LIMIT.cnt)) if (KEY.test(key) && count(v) !== null) c[key] = count(v);
    if (Object.keys(c).length) cnt[copy] = c;
  }
  if (Object.keys(cnt).length) out.cnt = cnt;
  const at = time(raw.pick?.at, now);
  const v = {};
  for (const [key, value] of entries(raw.pick?.v).slice(0, LIMIT.pick)) if (KEY.test(key) && choice(value) !== null) v[key] = choice(value);
  if (at && Object.keys(v).length) out.pick = { at, v };
  return Object.keys(out).length ? out : null;
}

/** Combines two sanitized saves (either may be missing). Order does not matter and merging twice changes nothing. */
export function mergeSave(a, b) {
  if (!a || !b) return a || b || null;
  const out = {};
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
  // the newer choice; on a tie, the same one whichever way round
  const [p, q] = [a.pick, b.pick];
  const pick = !p || !q ? p || q : p.at !== q.at ? (p.at > q.at ? p : q) : JSON.stringify(p) >= JSON.stringify(q) ? p : q;
  if (pick) out.pick = pick;
  return Object.keys(out).length ? out : null;
}
