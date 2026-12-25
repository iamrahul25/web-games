// Progress and choices, in this browser and in the player's account (/shared/account.js).
import { openSave } from '../../shared/account.js';
import { BODIES, EDGES, LANDS, LEVELS, PAINT, RIVALS, SHAPES, WINDS } from './data.js';

const base = () => ({ tour: 0, paint: 'red', body: 'tin', p2paint: 'blue', p2body: 'bug', name: 'Player one', p2name: 'Player two', wins: 0, played: 0, best: 0, topShot: 0, topWeapon: '', guide: 'short', shake: true, sfx: 0.8, music: 0.4, setup: { level: 'medium', land: 'any', shape: 'any', vols: 10, wind: 'off', edges: 'open', deal: 'draft' }, seen: false });
const owned = (d, id) => PAINT[id] && (PAINT[id].win || 0) <= d.tour, body = id => BODIES.some(b => b[0] === id);
function clean(d) {
  const f = base(), s = d.setup, ok = { level: LEVELS[s.level], land: s.land === 'any' || LANDS.some(l => l.id === s.land), shape: SHAPES.some(x => x[0] === s.shape), vols: [5, 10, 15].includes(s.vols), wind: WINDS[s.wind], edges: EDGES[s.edges], deal: ['draft', 'random', 'same'].includes(s.deal) };
  for (const k in ok) if (!ok[k]) s[k] = f.setup[k];
  d.tour = Math.min(RIVALS.length, Math.max(0, Math.floor(d.tour)));
  for (const k of ['paint', 'p2paint']) if (!PAINT[d[k]]) d[k] = f[k]; for (const k of ['body', 'p2body']) if (!body(d[k])) d[k] = f[k];
  for (const k of ['sfx', 'music']) d[k] = Math.min(1, Math.max(0, d[k])); for (const k of ['wins', 'played', 'best', 'topShot']) d[k] = Math.max(0, d[k]);
}
export const box = openSave({
  slug: 'potshot', fresh: base, clean, levels: RIVALS.length,
  tops: { tour: 'tour', best: 'best', shot: 'topShot' }, adds: { p: 'played', w: 'wins' },
  picks: { get: d => ({ paint: d.paint, body: d.body }), set: (d, v) => { if (owned(d, v.paint)) d.paint = v.paint; if (body(v.body)) d.body = v.body; } },
});
export const save = box.save, keep = box.store;
/** The site gives stars from the account to rivals beaten on another device, so those are behind you here as well. */
export const catchUp = () => { save.tour = Math.min(RIVALS.length, Math.max(save.tour, ...Object.keys(save.stars).filter(k => save.stars[k] > 0).map(Number))); };
catchUp();
/** One star for the win, two for winning by 40 points, three for winning by 100. */
export const LEAD = [40, 100], starsFor = lead => lead > 0 ? 1 + (lead >= LEAD[0]) + (lead >= LEAD[1]) : 0;
