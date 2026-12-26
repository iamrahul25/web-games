// Chips, notebook and record, in this browser and in the player's account (/shared/account.js). `stars` holds the venues by number from 1:
// a tournament won there gives one star against easy rivals, two against normal ones and three against hard ones.
import { openSave } from '../../shared/account.js';
import { START_BANK, VENUES, LEVELS, RIVALS } from './data.js';

const count = (v, d = 0) => (Number.isFinite(v) && v >= 0 ? Math.floor(v) : d);
const pick = (v, list, d) => (list.includes(v) ? v : d);
const who = Object.keys(RIVALS), TOTALS = ['hands', 'won', 'played', 'first', 'bluffs'];

/** Anything damaged falls back to a fresh value, without losing what is good. */
function clean(s) {
  s.bank = count(s.bank, START_BANK);
  s.venue = pick(s.venue, VENUES.map((v) => v.id), 'bait');
  for (const list of [s.tells, s.met]) for (const [k, n] of Object.entries(list)) if (!who.includes(k) || !(n > 0)) delete list[k];
  s.set.gfx = pick(s.set.gfx, ['auto', 'high', 'low'], 'auto'); s.set.speed = pick(s.set.speed, ['relaxed', 'normal', 'fast'], 'normal');
  s.set.level = pick(s.set.level, Object.keys(LEVELS), 'normal'); s.set.vol = Math.min(1, Math.max(0, s.set.vol));
  for (const k of Object.keys(s.stats)) s.stats[k] = count(s.stats[k]);
  if (!goodSession(s.session)) s.session = null;
}
function goodSession(x) {
  const t = x?.t;
  if (!t || !['t', 'c'].includes(x.mode) || !VENUES.some((v) => v.id === x.venue) || !(x.level in LEVELS)) return false;
  const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  if (!Array.isArray(t.seats) || t.seats.length !== 6 || !Array.isArray(t.board) || !Array.isArray(t.deck)) return false;
  if (!t.seats.every((s, i) => s && int(s.stack, 0, 1e12) && int(s.bet, 0, 1e12) && int(s.total, 0, 1e12) && (i === 0 ? s.who === 'you' : RIVALS[s.who]) && Array.isArray(s.hole) && s.hole.every((c) => int(c, 0, 51)))) return false;
  if (![...t.board, ...t.deck].every((c) => int(c, 0, 51)) || !int(t.button, 0, 5) || !(t.sb > 0 && t.bb > 0) || typeof t.over !== 'boolean') return false;
  if (!t.over && (!int(t.toAct, 0, 5) || t.seats[t.toAct].hole.length !== 2 || t.seats[t.toAct].stack <= 0)) return false;
  return Number.isInteger(t.handNo) && Number.isFinite(x.skill) && !!x.told && typeof x.told === 'object';
}

export const box = openSave({
  slug: 'river-rats', clean, levels: VENUES.length,
  // session: the game in progress. tells: rival -> bluffs seen with the habit. met: rivals played against. stats.best: the best hand's score
  fresh: () => ({
    bank: START_BANK, venue: 'bait', tells: {}, met: {}, session: null, autoLow: false,
    set: { gfx: 'auto', speed: 'normal', vol: 0.7, helper: true, four: false, fps: false, level: 'normal' },
    stats: { hands: 0, won: 0, big: 0, best: 0, played: 0, first: 0, bluffs: 0 },
  }),
  purses: { c: 'bank' },
  adds: Object.fromEntries(TOTALS.map((k) => [k, `stats.${k}`])),
  tops: { big: 'stats.big', best: 'stats.best' },
  lists: { tell: { at: 'tells', ids: who }, met: { at: 'met', ids: who } },
});
export const { save, store } = box;

/** The site's number of a venue, 1 to 4. The first is always open; a tournament won opens the next. */
export const numberOf = (id) => VENUES.findIndex((v) => v.id === id) + 1;
export const isOpen = (s, n) => n === 1 || s.stars[n - 1] > 0;
export const starsFor = (level) => Object.keys(LEVELS).indexOf(level) + 1;

/** A finished hand, for the player's record. Without a showdown nobody's cards are compared. */
export function record(stats, result) {
  const got = result.pots.reduce((a, p) => a + (p.winners.find((w) => w.i === 0)?.amt || 0), 0);
  if (got > 0) { stats.won++; stats.big = Math.max(stats.big, got); }
  if (result.scores[0] > stats.best) stats.best = result.scores[0];
}
