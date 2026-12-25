// Progress, in this browser and in the player's account.
import { openSave } from '../../shared/account.js';
import { BOARDS, SNAKES, THEMES, MISSIONS } from './data.js';
const num = (v, max = 1e9) => (Number.isFinite(v) && v > 0 ? Math.min(max, Math.floor(v)) : 0);
const ids = (l) => l.map((x) => x.id), has = (l, id) => l.some((x) => x.id === id);
export const ITEMS = [...SNAKES, ...THEMES], FREE = ids(ITEMS.filter((x) => !x.coins));

export function newMission(d) {
  const i = d.next % MISSIONS.length, tier = Math.floor(d.next / MISSIONS.length), m = MISSIONS[i];
  d.next++;
  const grow = m.k === 'combo' ? Math.min(9, m.n + tier) : m.k === 'level' ? m.n + tier : Math.round(m.n * (1 + tier * 0.6));
  return { i, n: grow, r: m.r + tier * 20, p: 0 };
}
/** Lifetime points open some snakes and themes for free. Gives back what is new. */
export function openFree(d) {
  const got = ITEMS.filter((x) => x.pts && d.points >= x.pts && !d.own.includes(x.id));
  d.own.push(...ids(got));
  return got;
}

export const box = openSave({
  slug: 'loopjaw',
  fresh: () => ({ coins: 50, points: 0, runs: 0, best: Object.fromEntries(BOARDS.map((b) => [b.id, 0])), own: [...FREE], snake: 'candy', theme: 'eve', board: 'bricks', missions: [], next: 0,
    opt: { sfx: true, music: true, pad: false, scan: true, buzz: true, calm: false }, seenHelp: false }),
  clean(d) {
    d.coins = num(d.coins); d.points = num(d.points); d.runs = num(d.runs); d.next = num(d.next, 9999);
    for (const b of BOARDS) d.best[b.id] = num(d.best[b.id]);
    d.own = [...new Set([...FREE, ...d.own.filter((id) => has(ITEMS, id))])];
    if (!has(SNAKES, d.snake) || !d.own.includes(d.snake)) d.snake = 'candy';
    if (!has(THEMES, d.theme) || !d.own.includes(d.theme)) d.theme = 'eve';
    if (!has(BOARDS, d.board)) d.board = 'bricks';
    d.missions = d.missions.filter((m) => m && MISSIONS[m.i] && m.n > 0 && m.r > 0 && m.p >= 0).slice(0, 3);
    while (d.missions.length < 3) d.missions.push(newMission(d));
  },
  purses: { coins: 'coins' }, adds: { pts: 'points', runs: 'runs' },
  // next: how many missions were done, so that a second device doesn't pay for the first ones again.
  tops: { ...Object.fromEntries(BOARDS.map((b) => [b.id, `best.${b.id}`])), next: { get: (d) => Math.max(0, d.next - 3), set: (d, n) => { d.next = n + 3; } } },
  lists: { i: { at: 'own', ids: ids(ITEMS) } },
  picks: {
    get: (d) => ({ snake: d.snake, theme: d.theme }),
    set: (d, v) => { if (has(SNAKES, v.snake) && d.own.includes(v.snake)) d.snake = v.snake; if (has(THEMES, v.theme) && d.own.includes(v.theme)) d.theme = v.theme; },
  },
});
export const save = box.save, store = () => box.store();
