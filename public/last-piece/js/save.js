// The save: in this browser and in the player's account (/shared/account.js). A puzzle left half done stays in this browser.
import { openSave } from '../../shared/account.js';
import { BRAINS } from './brain.js';
import { PEOPLE } from './people.js';
import { PICTURES } from './pictures.js';
import { LEVELS, Table } from './table.js';

const LONG = 1e6; // seconds
const STEPS = Object.keys(LEVELS), TOPS = ['walnut', 'oak', 'felt', 'slate'], MODES = ['solo', 'table', 'race'], ANY = ['any', ...Object.keys(BRAINS)];
/** Every picture at every difficulty, as "sky-isles.easy". */
export const IDS = PICTURES.flatMap((p) => STEPS.map((l) => `${p.id}.${l}`));
/** Each picture is a level of the site, and its three difficulties are its stars. */
export const levelOf = (pic) => PICTURES.findIndex((p) => p.id === pic) + 1;
export const starsOf = (level) => STEPS.indexOf(level) + 1;

export const fresh = () => ({ pic: PICTURES[0].id, level: 'easy', mode: 'solo', top: 'walnut', sound: true, seats: [{ who: 'rosa', brain: 'any' }, { who: 'juno', brain: 'any' }], best: {}, done: {}, save: null, taught: false });

const only = (o, ok) => Object.fromEntries(Object.entries(o).filter(([k, v]) => IDS.includes(k) && ok(v)));
function resumable(s) {
  try {
    const t = Table.load(JSON.parse(JSON.stringify(s.table)));
    return PICTURES.some((p) => p.id === s.pic && p.shape === t.shape) && LEVELS[s.table.level] && ['solo', 'table'].includes(s.mode) && Array.isArray(s.seats) && s.seats.every((q) => PEOPLE.some((p) => p.id === q.who)) && s.total === t.total && Number.isFinite(s.clock) && t.joins > 0 && !t.done;
  } catch { return false; }
}
export function clean(d) {
  const f = fresh(), one = (k, list) => { if (!list.includes(d[k])) d[k] = f[k]; };
  one('pic', PICTURES.map((p) => p.id)); one('level', STEPS); one('mode', MODES); one('top', TOPS);
  const seen = new Set();
  d.seats = d.seats.filter((s) => PEOPLE.some((p) => p.id === s?.who) && !seen.has(s.who) && seen.add(s.who)).slice(0, 4).map((s) => ({ who: s.who, brain: ANY.includes(s.brain) ? s.brain : 'any' }));
  if (!d.seats.length) d.seats = f.seats;
  d.best = only(d.best, (n) => Number.isFinite(n) && n > 0 && n < LONG); d.done = only(d.done, (n) => Number.isFinite(n) && n > 0);
  if (d.save && !resumable(d.save)) d.save = null;
  d.unlocked = PICTURES.length; d.last = levelOf(d.pic); // for the site: every picture is open from the start, and this is the one on the table
}

// The account keeps the higher record, so a best time goes there as what is left of a long time.
export const box = openSave({
  slug: 'last-piece', fresh, clean, levels: PICTURES.length,
  tops: Object.fromEntries(IDS.map((id) => [id, { get: (d) => (d.best[id] ? LONG - d.best[id] : 0), set: (d, n) => { d.best[id] = LONG - n; } }])),
  lists: { fin: { at: 'done', ids: IDS } },
  picks: {
    get: (d) => ({ pic: d.pic, level: d.level, mode: d.mode, top: d.top }),
    set: (d, v) => { if (levelOf(v.pic)) d.pic = v.pic; if (STEPS.includes(v.level)) d.level = v.level; if (MODES.includes(v.mode)) d.mode = v.mode; if (TOPS.includes(v.top)) d.top = v.top; },
  },
});

export const { save, onAccount } = box;
export function store() { save.last = levelOf(save.pic); box.store(); }

/** A puzzle was finished: counts it, gives the picture its stars and keeps the time when it is the best one. Returns whether it is. */
export function finish(d, pic, level, seconds) {
  const id = `${pic}.${level}`, s = seconds && Math.min(LONG - 1, Math.max(1, Math.round(seconds)));
  d.done[id] = (d.done[id] || 0) + 1; d.stars[levelOf(pic)] = Math.max(d.stars[levelOf(pic)] || 0, starsOf(level));
  const best = !!s && (!d.best[id] || s < d.best[id]); if (best) d.best[id] = s;
  return best;
}
