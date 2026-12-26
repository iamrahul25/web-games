// Progress and choices, in this browser and in the player's account (/shared/account.js).
// The site counts the levels 1 to 1,300 in the order of levels.js: new packs go at the end, or saved stars would move.
import { openSave } from '../shared/account.js';

export const LEVEL_COUNT = 1300, START_HINTS = 10, LEVELS_PER_HINT = 5;
export const THEME_IDS = ['autumn', 'winter', 'spring', 'summer', 'night'];

const plain = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const SWITCHES = { music: true, sfx: true, colorblind: true, still: false };

function clean(s) {
  s.used = Math.max(0, Math.floor(s.used));
  if (!THEME_IDS.includes(s.theme)) s.theme = 'summer';
  for (const [n, b] of Object.entries(s.boards)) if (!plain(b) || !Array.isArray(b.paths) || !plain(b.turned)) delete s.boards[n];
  for (const [n, m] of Object.entries(s.best)) if (!(m > 0)) delete s.best[n];
}

export const box = openSave({
  slug: 'connect-the-dots', clean, levels: LEVEL_COUNT,
  // used: hints ever taken. best: level -> fewest moves. boards: level -> unfinished game
  fresh: () => ({ theme: 'summer', ...SWITCHES, used: 0, best: {}, boards: {} }),
  adds: { h: 'used' },
  picks: { get: (s) => ({ theme: s.theme }), set: (s, v) => { if (THEME_IDS.includes(v.theme)) s.theme = v.theme; } },
});

const solved = (s) => Object.entries(s.stars).filter(([n, k]) => k > 0 && n >= 1 && n <= LEVEL_COUNT).length;
/** Ten to start with, and one more for every fifth level solved. */
export const hintsLeft = (s) => Math.max(0, START_HINTS + Math.floor(solved(s) / LEVELS_PER_HINT) - s.used);
