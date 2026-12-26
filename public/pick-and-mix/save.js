// Progress, coins and tools, in this browser and in the player's account (/shared/account.js). `stars` holds the levels by their
// number from 1. A level's number must stay the same, or saved stars would move.
import { openSave } from '../shared/account.js';

export const COUNT = 1000, WORLD = 100; // ten worlds of a hundred levels
const TOOLS = ['hammer', 'tongs', 'pin', 'shake'], STARTS = ['duo', 'gob', 'ufo'];
const whole = (n) => Number.isInteger(n) && n >= 0, zero = (ids) => Object.fromEntries(ids.map((k) => [k, 0]));

function clean(s) {
  if (!whole(s.top) || s.top < 1 || s.top > COUNT) s.top = 1;
  if (!whole(s.at) || s.at > COUNT) s.at = 0;
  for (const k of ['coins', 'streak', 'jar', 'day']) if (!whole(s[k])) s[k] = 0;
  for (const [at, ids] of [[s.tools, TOOLS], [s.pre, STARTS]]) for (const k of ids) if (!whole(at[k])) at[k] = 0;
  for (const k of ['music', 'sfx']) if (!(s[k] >= 0 && s[k] <= 1)) s[k] = k === 'music' ? 0 : .8;
}

export const box = openSave({
  slug: 'pick-and-mix', clean, levels: COUNT,
  // top: the furthest level opened by finishing the one before. at: the level the map stands on, 0 for the top one. best: level -> points.
  // tools, pre: tools and starting boosts in hand. gave: first gifts already handed out. jar: star jars opened. day: the last daily treat
  fresh: () => ({
    top: 1, at: 0, best: {}, coins: 100, tools: zero(TOOLS), pre: zero(STARTS), gave: {}, seen: {}, streak: 0, jar: 0, day: 0,
    music: 0, sfx: .8, buzz: true, calm: !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, all: false,
  }),
  // the account keeps twelve counters a copy, two for each of these: the starting boosts stay on the device
  purses: { c: 'coins', ...Object.fromEntries(TOOLS.map((k) => [k, `tools.${k}`])) },
  tops: { top: 'top', jar: 'jar', day: 'day' },
  lists: { gave: { at: 'gave', ids: [...TOOLS, 'bug'] } },
});

/** The first level of every world is always open. After that, finishing a level opens the next one. */
export const isOpen = (s, n) => s.all || n <= s.top || (n - 1) % WORLD === 0 || !!s.stars[n - 1];
export const upAfter = (s, n) => { let k = n + 1; while (k < COUNT && s.stars[k]) k++; return Math.min(k, COUNT); };
/** A day as a number that grows: 20260131. */
export const dayOf = (d = new Date()) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
