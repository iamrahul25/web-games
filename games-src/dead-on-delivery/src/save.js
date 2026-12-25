import { openSave } from '../../../public/shared/account.js';
import { WEAPONS, ROUTES, TRACKS, UPGRADES, GOALS, OUTFIT_IDS, rankXp } from './data.js';

const fresh = () => ({
  cash: 0, rank: 1, rxp: 0, cleared: 0, route: 0, best: ROUTES.map(() => 0), over: ROUTES.map(() => 0),
  guns: { pocket: {} }, slots: ['pocket', null], upgrades: {}, outfit: 'dex', outfits: ['dex'],
  stats: {}, claimed: {}, daily: { day: 0, streak: 0 }, seen: {},
  set: { sfx: 0.8, music: 0.5, sens: 1, quality: 'med', shake: 1, invert: false, numbers: true, auto: true },
});
const cap = (v, max) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));
const levels = (o, list) => { for (const k of Object.keys(o)) { const t = list.find((q) => q.id === k); if (t) o[k] = cap(o[k], t.max); else delete o[k]; } };
function clean(d) {
  d.cash = cap(d.cash, 1e15); d.rank = Math.max(1, cap(d.rank, 200)); d.rxp = cap(d.rxp, 1e15);
  for (const k of ['best', 'over']) d[k] = ROUTES.map((_, i) => cap(d[k][i], 9999));
  for (const g of Object.keys(d.guns)) if (!d.guns[g] || typeof d.guns[g] !== 'object' || !WEAPONS.some((w) => w.id === g)) delete d.guns[g]; else levels(d.guns[g], TRACKS);
  d.guns.pocket ||= {}; levels(d.upgrades, UPGRADES);
  d.outfits = OUTFIT_IDS.filter((id) => id === 'dex' || d.outfits.includes(id));
  for (const k of ['stats', 'claimed']) for (const g of Object.keys(d[k])) d[k][g] = cap(d[k][g], 1e15);
  for (const k of ['day', 'streak']) d.daily[k] = cap(d.daily[k], 1e6);
  d.cleared = cap(d.cleared, ROUTES.length); d.route = Math.min(cap(d.route, ROUTES.length - 1), d.cleared);
  worn(d, d);
}
/** Puts on what v says, if the player has it. */
function worn(d, v) {
  if (d.outfits.includes(v.outfit)) d.outfit = v.outfit; else if (!d.outfits.includes(d.outfit)) d.outfit = 'dex';
  const [a, b] = v.slots.map((g) => (d.guns[g] ? g : null));
  d.slots = [a || b || 'pocket', a && b && a !== b ? b : null];
}
const xpAt = (rank) => { let n = 0; for (let r = 1; r < rank; r++) n += rankXp(r); return n; };
const each = (list, key, at) => Object.fromEntries(list.map((x, i) => [`${key}.${x.id || i}`, `${at}.${x.id || i}`]));

export const box = openSave({
  slug: 'dead-on-delivery', fresh, clean, levels: ROUTES.length,
  purses: { c: 'cash' },
  adds: { xp: { get: (d) => xpAt(d.rank) + d.rxp, set: (d, n) => { d.rank = 1; d.rxp = 0; addRank(d, n); } } },
  tops: {
    cleared: 'cleared', daily: { get: (d) => d.daily.day * 1000 + d.daily.streak, set: (d, n) => { d.daily = { day: Math.floor(n / 1000), streak: n % 1000 }; } },
    ...Object.fromEntries(ROUTES.flatMap((_, i) => [[`wave.${i}`, `best.${i}`], [`over.${i}`, `over.${i}`]])),
    ...each(UPGRADES, 'up', 'upgrades'), ...each(GOALS, 'stat', 'stats'), ...each(GOALS, 'claimed', 'claimed'),
    ...Object.fromEntries(WEAPONS.flatMap((w) => TRACKS.map((t) => [`${w.id}.${t.id}`, { get: (d) => d.guns[w.id]?.[t.id] || 0, set: (d, n) => { (d.guns[w.id] ||= {})[t.id] = n; } }]))),
  },
  lists: { gun: { at: 'guns', ids: WEAPONS.map((w) => w.id), as: () => ({}) }, fit: { at: 'outfits', ids: OUTFIT_IDS } },
  picks: { get: (d) => ({ outfit: d.outfit, s1: d.slots[0], s2: d.slots[1] || '' }), set: (d, v) => worn(d, { outfit: v.outfit, slots: [v.s1, v.s2] }) },
});
export const save = () => box.store();
/** Routes with stars from the account are cleared here too. */
export function catchUp() { for (const n of Object.keys(box.save.stars)) if (+n <= ROUTES.length) box.save.cleared = Math.max(box.save.cleared, +n); }
catchUp();
/** Adds rank XP. Returns how many ranks were gained. */
export function addRank(d, xp) { d.rxp += xp; let n = 0; while (d.rxp >= rankXp(d.rank)) { d.rxp -= rankXp(d.rank); d.rank++; n++; } return n; }
export const bump = (d, id, n = 1) => { d.stats[id] = (d.stats[id] || 0) + n; };
export const best = (d, id, n) => { d.stats[id] = Math.max(d.stats[id] || 0, n); };
