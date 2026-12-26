// Progress, in this browser and in the player's account (/shared/account.js). `stars` holds the pips of every level, by its number from 1.
import { openSave } from '../shared/account.js';
import { LEVELS } from './levels.js';

export const box = openSave({
  slug: 'knock-on', levels: LEVELS.length,
  fresh: () => ({ sound: true }),
});

const AHEAD = 3; // how many unsolved levels are open at any time
export const pipsOf = (s, i) => s.stars[i + 1] || 0;
export function isOpen(s, i) { let missing = 0; for (let j = 0; j < i; j++) if (!pipsOf(s, j) && ++missing >= AHEAD) return false; return true; }
/** One push gives three pips, up to three pushes two, more one. A hint caps it at two. */
export const pipsFor = (pushes, hinted) => Math.min(hinted ? 2 : 3, pushes === 1 ? 3 : pushes <= 3 ? 2 : 1);
