/**
 * The save, in this browser (fuseline-v1). On oolo.live it follows the player's account through GS.sync (/shared/gshell.js), so
 * playing on two devices adds up:
 *
 * - XP, credits, rank points and career numbers are counted per copy of the save (`copies`); the profile shows the sum.
 * - Weapon XP and kills and the best wave only go up. What was bought stays. The newest choices win.
 * - Settings, contracts, crosshair and what the adaptive bots learned stay on the device.
 */
import { ATTACHMENTS, GUNS, Slot, WEAPONS } from './sim/weapons';
import { COSMETICS } from './sim/cosmetics';
import { canEquip, defaults, gunOpen, gunSave, Profile } from './sim/progress';

export interface Form { max?: Record<string, number>; has?: string[]; cnt?: Record<string, Record<string, number>>; pick?: { at: number; v: Record<string, string | number> } }
interface Sync { get(): Form | null; put(f: Form): void; on(fn: (f: Form | null) => void): void }
const KEY = 'fuseline-v1', gs = (globalThis as any).GS, SYNC: Sync | null = gs?.sync ? gs.sync('fuseline') : null;
const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'], SLOTS: Slot[] = ['sight', 'muzzle', 'grip', 'mag'], ARMS = [...GUNS, WEAPONS.talon].map((g) => g.id);
export const levelNo = (l: string) => LEVELS.indexOf(l) + 1;

const merge = (d: any, s: any): any => { if (!s || typeof s !== 'object' || Array.isArray(d)) return s ?? d; const o = { ...d }; for (const k of Object.keys(s)) o[k] = d?.[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) ? merge(d[k], s[k]) : s[k]; return o; };

/** Every number that is added up over the copies: its counter, and where the profile keeps the sum. [up, down] can also fall. */
const SUMS: [string | [string, string], (p: Profile) => number, (p: Profile, n: number) => void][] = [
  [['e', 's'], (p) => p.credits, (p, n) => (p.credits = n)], [['u', 'd'], (p) => p.rp, (p, n) => (p.rp = n)], ['x', (p) => p.xp, (p, n) => (p.xp = n)],
  ...([['m', 'matches'], ['w', 'wins'], ['k', 'kills'], ['f', 'deaths'], ['h', 'heads'], ['p', 'plants'], ['q', 'defuses']] as const).map(([c, k]) => [c, (p: Profile) => p.stats[k], (p: Profile, n: number) => (p.stats[k] = n)] as [string, (p: Profile) => number, (p: Profile, n: number) => void]),
];
const START = defaults().credits;
const sum = (p: Profile, k: string) => Object.values(p.copies).reduce((n, c) => n + (c[k] || 0), 0);
const total = (p: Profile, k: string | [string, string]) => (typeof k === 'string' ? sum(p, k) : sum(p, k[0]) - sum(p, k[1]) + (k[0] === 'e' ? START : 0));
/** Puts what changed in the profile since the last save on this copy's counters. */
function book(p: Profile) {
  if (!p.me) p.me = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  const mine = (p.copies[p.me] ??= {}), add = (k: string, n: number) => { mine[k] = (mine[k] || 0) + n; };
  for (const [k, get] of SUMS) { const by = Math.round(get(p)) - total(p, k); if (!by) continue; if (typeof k === 'string') { if (by > 0) add(k, by); } else if (by > 0) add(k[0], by); else add(k[1], -by); }
}
/** A weapon as it comes. It isn't in the choices, or a new device would send its untouched weapons as the newest ones. */
const PLAIN = 'stock,none,,,,,1';
/** The player's choices, as the account keeps them: one short text for each weapon that was changed. */
export function choices(p: Profile): Record<string, string> {
  const v: Record<string, string> = { ...p.equip, primary: p.primary, secondary: p.secondary, mode: p.choice.mode, level: p.choice.level, side: p.choice.side };
  for (const id of ARMS) { const g = p.guns[id]; const t = g && [g.finish, g.charm, ...SLOTS.map((s) => g.parts[s] ?? ''), g.tally ? 1 : 0].join(); if (t && t !== PLAIN) v['g.' + id] = t; } return v;
}
function choose(p: Profile, v: Record<string, string | number>) {
  const find = (kind: string, id: unknown) => COSMETICS.find((c) => c.kind === kind && c.id === id), ok = (kind: string, id: unknown, gun?: string) => { const c = find(kind, id); return !!c && canEquip(p, c, gun).ok; };
  for (const k of Object.keys(p.equip) as (keyof Profile['equip'])[]) if (ok(k, v[k])) p.equip[k] = String(v[k]);
  for (const k of ['primary', 'secondary'] as const) { const id = String(v[k]); if (WEAPONS[id] && (WEAPONS[id].cls === 'pistol') === (k === 'secondary') && gunOpen(p, id)) p[k] = id; }
  if (['defuse', 'tdm', 'gungame', 'survival', 'range'].includes(String(v.mode))) p.choice.mode = String(v.mode); if (LEVELS.includes(String(v.level))) p.choice.level = v.level as any; if (['CT', 'T', 'any'].includes(String(v.side))) p.choice.side = String(v.side);
  for (const id of ARMS) { const t = String(v['g.' + id] ?? PLAIN); if (t === PLAIN && !p.guns[id]) continue; const [finish, charm, ...r] = t.split(','), g = gunSave(p, id); if (ok('finish', finish, id)) g.finish = finish; if (ok('charm', charm)) g.charm = charm; g.parts = {}; SLOTS.forEach((s, i) => { if (ATTACHMENTS.some((a) => a.id === r[i] && a.slot === s && a.fits.includes(WEAPONS[id].cls))) g.parts[s] = r[i]; }); g.tally = r[4] !== '0'; }
}
export function form(p: Profile): Form {
  const max: Record<string, number> = {}; if (p.stats.bestWave) max.wave = p.stats.bestWave; for (const id of ARMS) { const g = p.guns[id]; if (g?.xp) max['x.' + id] = g.xp; if (g?.kills) max['k.' + id] = g.kills; }
  return { max, has: [...p.owned], cnt: Object.fromEntries(Object.entries(p.copies).filter(([, c]) => Object.keys(c).length)), ...(p.chose ? { pick: { at: p.chose, v: choices(p) } } : {}) };
}
/** Takes in what the player's account knows. */
export function take(p: Profile, f: Form | null) {
  if (!f) return; book(p);
  for (const [id, c] of Object.entries(f.cnt ?? {})) { const q = (p.copies[id] ??= {}); for (const [k, n] of Object.entries(c)) q[k] = Math.max(q[k] || 0, n); }
  for (const [k, , set] of SUMS) set(p, Math.max(0, total(p, k)));
  for (const [k, n] of Object.entries(f.max ?? {})) { const [a, id] = k.split('.'); if (k === 'wave') p.stats.bestWave = Math.max(p.stats.bestWave, n); else if (ARMS.includes(id)) { const g = gunSave(p, id); if (a === 'x') g.xp = Math.max(g.xp, n); if (a === 'k') g.kills = Math.max(g.kills, n); } }
  for (const k of f.has ?? []) if (!p.owned.includes(k) && COSMETICS.some((c) => c.kind + ':' + c.id === k)) p.owned.push(k);
  if (f.pick && f.pick.at > p.chose) { p.chose = f.pick.at; choose(p, f.pick.v); } known = JSON.stringify(choices(p));
}
/** The choices as last saved: when they differ, the player just made a new one. */
let known = '';
const stored = (): any => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
export function load(): Profile {
  let p = defaults(); const s = stored(); if (s && typeof s === 'object') try { p = merge(p, s); } catch { /* broken save: start again */ }
  known = JSON.stringify(choices(p)); take(p, SYNC?.get() ?? null); return p;
}
export function save(p: Profile) {
  book(p); const now = JSON.stringify(choices(p)); if (now !== known) { known = now; p.chose = Date.now(); } p.last = levelNo(p.choice.level);
  // the site puts stars from the account in here too
  for (const [k, n] of Object.entries(stored()?.stars ?? {})) p.stars[k] = Math.max(p.stars[k] || 0, Number(n) || 0);
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* storage blocked: play without saving */ } SYNC?.put(form(p));
}
/** Calls back after the account's copy came in while the game is open. */
export function onAccount(p: Profile, fn: () => void) { SYNC?.on((f) => { take(p, f); save(p); fn(); }); }
