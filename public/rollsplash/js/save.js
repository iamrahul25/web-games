// Progress, in this browser and in the player's account.
import { openSave } from '../../shared/account.js';
import { TABS } from './data.js';
const slotOf = t => t.slot || t.id, num = (v, max = 1e9) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
const EQ = { ball: 'soccer', liquid: 'lava', theme: 'hedge', trail: 'comet' }, SLOTS = Object.keys(EQ);
export const IDS = Object.fromEntries(SLOTS.map(s => [s, TABS.filter(t => slotOf(t) === s).flatMap(t => t.items.map(x => x.id))]));

export const box = openSave({
  slug: 'rollsplash',
  // best: levels finished. The level being played is always the next one.
  fresh: () => ({
    sound: true, buzz: true, coins: 0, best: 0, level: 1, keys: 0, cells: 0, guns: 1, hints: 1,
    owned: Object.fromEntries(SLOTS.map(s => [s, [EQ[s]]])), eq: { ...EQ }, week: { id: 0, wins: 0, claimed: 0 }, run: null,
  }),
  clean(d) {
    for (const k of ['coins', 'cells', 'guns', 'hints']) d[k] = num(d[k]);
    d.keys = num(d.keys, 3); d.best = num(d.best, 9998); d.level = d.best + 1;
    for (const s of SLOTS) { d.owned[s] = [...new Set([EQ[s], ...d.owned[s].filter(id => IDS[s].includes(id))])]; if (!d.owned[s].includes(d.eq[s])) d.eq[s] = EQ[s]; }
    d.week = { id: num(d.week.id), wins: num(d.week.wins), claimed: num(d.week.claimed, 15) };
    const r = d.run; if (!r || !Array.isArray(r.painted) || !Number.isInteger(r.level) || !(r.pos >= 0) || !Number.isInteger(r.key)) d.run = null;
  },
  purses: { coins: 'coins', guns: 'guns', hints: 'hints' }, adds: { cells: 'cells' },
  tops: {
    best: { get: d => d.best, set: (d, n) => { d.best = n; d.level = n + 1; } },
    // The week with what was done in it, in one number: a later week is always the higher one.
    week: { get: d => (d.week.wins ? d.week.id * 1000 + Math.min(999, d.week.wins) : 0), set: (d, n) => { inWeek(d, Math.floor(n / 1000)).wins = n % 1000; } },
    cup: { get: d => (d.week.claimed ? d.week.id * 1000 + d.week.claimed : 0), set: (d, n) => { inWeek(d, Math.floor(n / 1000)).claimed |= n % 1000; } },
  },
  lists: Object.fromEntries(SLOTS.map(s => [s, { at: `owned.${s}`, ids: IDS[s] }])),
  picks: { get: d => ({ ...d.eq }), set: (d, v) => { for (const s of SLOTS) if (d.owned[s].includes(v[s])) d.eq[s] = v[s]; } },
});
function inWeek(d, id) { if (id !== d.week.id) d.week = { id, wins: 0, claimed: 0 }; return d.week; }

export const me = () => box.save;
export const coins = () => box.save.coins;
export const save = () => box.store();
export function earn(n) { box.save.coins += n; save(); }
export function spend(n) { if (coins() < n) return false; box.save.coins -= n; save(); return true; }
export const owns = (slot, id) => me().owned[slot].includes(id);
export function unlock(slot, id) { if (!owns(slot, id)) me().owned[slot].push(id); save(); }
// A random item the player does not have yet, no dearer than `max`.
export function gift(max) {
  const all = TABS.flatMap(t => t.items.filter(x => x.price > 0 && x.price <= max && !owns(slotOf(t), x.id)).map(x => ({ tab: t, slot: slotOf(t), item: x })));
  return all.length ? all[Math.random() * all.length | 0] : null;
}
// Weeks turn over on Monday at midnight, local time.
export function weekInfo(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7), ms = end - now, h = Math.floor(ms / 36e5);
  const w = inWeek(me(), start.getFullYear() * 1e4 + (start.getMonth() + 1) * 100 + start.getDate());
  return { ...w, left: h >= 24 ? `${h / 24 | 0}d ${h % 24}h` : h ? `${h}h ${Math.floor(ms / 6e4) % 60}m` : `${Math.max(1, Math.floor(ms / 6e4))}m` };
}
export const CUP = [{ at: 5, coins: 150 }, { at: 15, coins: 350 }, { at: 30, coins: 700 }, { at: 60, coins: 1500 }];
