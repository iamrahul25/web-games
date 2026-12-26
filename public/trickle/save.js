// Progress and settings, in this browser and in the player's account (/shared/account.js). `stars` holds the levels by their number
// from 1, set after set. A level's number must stay the same, or saved stars would move.
import { openSave } from '../shared/account.js';

export const SETS = 5, PER = 50; // five sets of fifty levels
export const idOf = (t, n) => t * PER + n; // set 0-4 and level 1-50, to the site's number 1-250
const CHOICES = { gfx: ['low', 'medium', 'high'], cap: [45, 60, 0] };

function clean(s) {
  const [t, n] = s.at; if (!(Number.isInteger(t) && t >= 0 && t < SETS && Number.isInteger(n) && n >= 1 && n <= PER)) s.at = [0, 1];
  if (!CHOICES.gfx.includes(s.set.gfx)) s.set.gfx = 'low'; if (!CHOICES.cap.includes(s.set.cap)) s.set.cap = 45;
}

export const box = openSave({
  slug: 'trickle', clean, levels: SETS * PER,
  // seen: tools already explained. at: the set and level played last
  fresh: () => ({ seen: {}, at: [0, 1], set: { sound: true, ambience: true, buzz: true, symbols: false, unlock: false, gfx: 'low', cap: 45, fps: false } }),
});

export const starsOf = (s, t, n) => s.stars[idOf(t, n)] || 0;
/** Every set starts open at level 1. Finishing a level opens the next one in that set. */
export const isOpen = (s, t, n) => s.set.unlock || n === 1 || starsOf(s, t, n - 1) > 0 || starsOf(s, t, n) > 0;
