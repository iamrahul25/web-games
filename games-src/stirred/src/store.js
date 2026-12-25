// Scores and settings, in this browser and in the player's account (public/shared/account.js).
import { openSave } from '../../../public/shared/account.js';
import { levels } from './levels.js';

const N = levels.length, hex = (h) => (/^#[0-9a-f]{6}$/i.test(h) ? h : ''), num = (n, max) => Math.min(max, Math.max(0, Math.round(n) || 0));
const entry = (e) => (e && typeof e === 'object' && hex(e.hex) && Array.isArray(e.vol) && e.vol.every(Number.isFinite) ? { score: num(e.score, 100), hex: e.hex, vol: e.vol } : null);
export const dropsFor = (s) => (s >= 92 ? 3 : s >= 78 ? 2 : s >= 60 ? 1 : 0);

export const box = openSave({
  slug: 'stirred', levels: N,
  fresh: () => ({ sound: true, last: 0, seen: false, levels: {} }),
  clean(d) {
    d.last = num(d.last, N - 1); d.unlocked = Math.max(1, num(d.unlocked, N));
    for (const i of Object.keys(d.levels)) {
      const l = d.levels[i], top = entry(l?.top);
      if (!l || typeof l !== 'object' || !levels[i]) { delete d.levels[i]; continue; }
      d.levels[i] = { best: num(l.best, 100), tries: num(l.tries, 1e6), log: Array.isArray(l.log) ? l.log.map(entry).filter(Boolean).slice(0, 3) : [], ...(top && { top }) };
    }
  },
  tops: {
    open: 'unlocked',
    ...Object.fromEntries(levels.map((l, i) => [`best.${i + 1}`, { get: (d) => d.levels[i]?.best || 0, set: (d, n) => { (d.levels[i] ||= { best: 0, tries: 0, log: [] }).best = num(n, 100); } }])),
  },
});

export const store = {
  get data() { return box.save; },
  save() { box.store(); },
  level(i) { return box.save.levels[i] || { best: 0, tries: 0, log: [] }; },
  /** Three drops at most: from the best score, or from the account when another device played the level. */
  drops(i) { return Math.max(dropsFor(this.level(i).best), box.save.stars[i + 1] || 0); },
  record(i, e) {
    const l = { ...this.level(i) }, before = l.best, known = before > 0 || l.tries > 0;
    l.tries++; l.log = [e, ...l.log].slice(0, 3);
    if (e.score > l.best || (e.score === l.best && !l.top)) { l.best = e.score; l.top = e; }
    box.save.levels[i] = l;
    if (dropsFor(e.score)) box.star(i + 1, dropsFor(e.score));
    // A pass opens the next level; so does honest effort.
    if (l.best >= 60 || l.tries >= 3) box.save.unlocked = Math.max(box.save.unlocked, Math.min(N, i + 2));
    box.store();
    return { before, first: !known, level: l };
  },
  open(i) { return i >= 0 && i < box.save.unlocked; },
};
