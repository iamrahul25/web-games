// Progress, in this browser and in the player's account (public/shared/account.js). `stars` holds the boards by number from 1:
// one star with help, two for finishing it yourself, three for the shortest way there is. `best` keeps the moves, in this browser only.
import { openSave } from '../../../../public/shared/account.js';
import WORLDS from '../levels/levels.json' with { type: 'json' };
import { OUTFITS } from './outfits.js';

export const LEVELS = WORLDS.flatMap((w, wi) => w.boards.map((b, n) => ({ ...b, w: wi, n, key: w.key })));
const byId = Object.fromEntries(LEVELS.map((b, i) => [b.id, { ...b, i }]));
export { WORLDS, byId };

const HIDDEN = LEVELS.filter((b) => b.find !== undefined).map((b) => b.id), coats = OUTFITS.map((o) => o.id);
const unit = (v) => Math.min(1, Math.max(0, v));

/** Anything damaged falls back to a fresh value, without losing what is good. */
function clean(d) {
  for (const [id, n] of Object.entries(d.best)) if (!byId[id] || !Number.isInteger(n) || n < byId[id].par) delete d.best[id];
  d.finds = [...new Set(d.finds)].filter((id) => HIDDEN.includes(id));
  if (!byId[d.last]) d.last = null;
  if (!coats.includes(d.outfit)) d.outfit = coats[0];
  d.time = Math.max(0, d.time);
  d.set.sound = unit(d.set.sound); d.set.music = unit(d.set.music);
  if (![null, 0, 1, 2].includes(d.set.gfx)) d.set.gfx = null;
}

export const box = openSave({
  slug: 'slackwater', clean, levels: LEVELS.length,
  // finds: the boards whose bottle was picked up. seen: worlds whose story was told. time: seconds played
  fresh: () => ({ best: {}, finds: [], last: null, seen: {}, outfit: coats[0], time: 0, set: { sound: 1, music: 1, gfx: null, fast: false }, done: false }),
  adds: { t: 'time' },
  lists: { find: { at: 'finds', ids: HIDDEN } },
  picks: { get: (d) => ({ coat: d.outfit }), set: (d, v) => { if (coats.includes(v.coat)) d.outfit = v.coat; } },
});
export const data = box.save, save = box.store;

export const starsOf = (id) => data.stars[byId[id].i + 1] || 0;
export const isOpen = (id) => { const { i } = byId[id]; return i === 0 || starsOf(id) > 0 || starsOf(LEVELS[i - 1].id) > 0; };
/** A board is finished in n moves, or by following the game's own answer. Returns its stars. */
export function finished(id, n, helped) {
  const b = byId[id], stars = helped ? 1 : n <= b.par ? 3 : 2;
  if (!helped) data.best[id] = Math.min(data.best[id] ?? n, n);
  box.star(b.i + 1, stars);
  save();
  return stars;
}
