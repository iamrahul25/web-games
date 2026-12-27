// The save: in this browser and in the player's account (/shared/account.js). The games ask for it by short names, such as 'fruit.stars' or 'best.pong.rally'.
import { openSave } from '../../shared/account.js';
import { LEVELS } from './games/fruit-sim.js';
import { CHASES } from './games/gully-sim.js';
import { RIVALS } from './games/duel-sim.js';
import { PLACES } from './games/fish-sim.js';
import { TRACKS } from './games/race-sim.js';

/** The site counts one list of levels: fruit slice from 1, then the chases, then the rivals. A level never changes its number, so new ones need a place after the last. */
const COUNT = { fruit: 30, gully: 24, duel: 12 }, FROM = { fruit: 0, gully: 30, duel: 54 };
if (LEVELS.length !== COUNT.fruit || CHASES.length !== COUNT.gully || RIVALS.length !== COUNT.duel) throw new Error('The site counts other levels than the games have');
export const TOTAL = 66, siteLevel = (game, n) => (n >= 1 && n <= COUNT[game] ? FROM[game] + n : 0);

const LONG = 1e7, places = PLACES.map(p => p.id), LOW = [...places.map(p => `fish.five.${p}`), 'maze.3', 'maze.5', ...TRACKS.map(t => `race.${t.id}`)]; // hundredths of a second: the account keeps the higher record, so a best time goes there as what is left of a long time
const HIGH = ['pong.rally', 'gully.far', ...[3, 5, 10].map(n => `bowl.${n}`), ...[45, 60, 90].flatMap(n => [`corks.${n}`, `fruit.time.${n}`, `fruit.calm.${n}`]), ...[1, 2, 3, 4].map(n => `fruit.endless.${n}`), ...places.flatMap(p => [`fish.${p}.90`, `fish.${p}.150`])];
export const RECORDS = [...LOW, ...HIGH], KINDS = PLACES.flatMap(p => p.kinds).filter(k => !k.junk).map(k => k.id), isLow = k => LOW.includes(k);
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), only = (o, keys, max) => Object.fromEntries(Object.entries(o).filter(([k, v]) => keys.includes(k) && Number.isFinite(v) && v > 0 && v < max));

export const fresh = () => ({ sound: true, opts: {}, best: {}, book: {} });
export function clean(d) {
  d.best = only(d.best, RECORDS, LONG / 100); d.book = only(d.book, KINDS, 1e4); for (const k of Object.keys(d.opts)) if (!plain(d.opts[k])) delete d.opts[k];
  d.unlocked = TOTAL; // three lists in one, each with its own next level: which are open follows from the stars
}
export const box = openSave({
  slug: 'handset', fresh, clean, levels: TOTAL,
  tops: Object.fromEntries([...RECORDS.map(id => [id, isLow(id) ? { get: d => d.best[id] ? LONG - Math.round(d.best[id] * 100) : 0, set: (d, n) => { d.best[id] = (LONG - n) / 100; } } : { get: d => d.best[id] || 0, set: (d, n) => { d.best[id] = n; } }]),
    ...KINDS.map(id => [`kg.${id}`, { get: d => Math.round((d.book[id] || 0) * 100), set: (d, n) => { d.book[id] = n / 100; } }])]),
});
const { save } = box, starsOf = g => Object.fromEntries(Array.from({ length: COUNT[g] }, (_, i) => [i + 1, save.stars[FROM[g] + i + 1] || 0]).filter(([, s]) => s));

export const store = {
  get(key, or) {
    const [a, b] = key.split('.'), rest = key.slice(a.length + 1); if (key === 'sound') return save.sound; if (a === 'opts') return save.opts[rest] ?? or; if (a === 'best') return save.best[rest] ?? or; if (key === 'fish.book') return save.book;
    if (b === 'stars') return starsOf(a); if (b === 'open') return Math.min(COUNT[a], 1 + Math.max(0, ...Object.keys(starsOf(a)).map(Number))); return or;
  },
  set(key, v) {
    const [a, b] = key.split('.'), rest = key.slice(a.length + 1); if (key === 'sound') save.sound = !!v; else if (a === 'opts') save.opts[rest] = v; else if (a === 'best') { if (RECORDS.includes(rest)) save.best[rest] = v; } else if (key === 'fish.book') save.book = v;
    else if (b === 'stars') { for (const [n, s] of Object.entries(v)) box.star(siteLevel(a, +n), s); } else return; // 'open' follows from the stars
    box.store();
  },
};
