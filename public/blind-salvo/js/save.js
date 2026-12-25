// Progress, in this browser and in the player's account. The boards are the site's levels: 1 to 10.
import { openSave } from '../../shared/account.js';
import { BOARDS, LEVELS } from './boards.js';
const has = (list, id) => list.some(x => x.id === id);
/** Every win there is to have, as board-level: "ice-hard". */
export const WINS = BOARDS.flatMap(b => LEVELS.map(l => `${b.id}-${l.id}`));
/** Stars for beating a bot of this skill: one for Easy, two for Medium, three from Hard. */
export const starsFor = skill => (skill < .19 ? 1 : skill < .5 ? 2 : 3);

export const box = openSave({
  slug: 'blind-salvo', levels: BOARDS.length,
  // adapt: how good the adaptive bot is by now, 0 to 1
  fresh: () => ({ board: 'open', level: 'medium', mode: 'bot', sound: true, confirm: false, fast: false, adapt: .32, beat: [], met: false }),
  clean(d) {
    if (!has(BOARDS, d.board)) d.board = 'open';
    if (!has(LEVELS, d.level)) d.level = 'medium';
    if (!['duo', 'net'].includes(d.mode)) d.mode = 'bot';
    if (!(d.adapt >= 0 && d.adapt <= 1)) d.adapt = .32;
    d.beat = [...new Set(d.beat.filter(id => WINS.includes(id)))];
  },
  lists: { beat: { at: 'beat', ids: WINS } },
  picks: {
    get: d => ({ level: d.level, adapt: Math.round(d.adapt * 100) }),
    set: (d, v) => { if (has(LEVELS, v.level)) d.level = v.level; if (v.adapt >= 0 && v.adapt <= 100) d.adapt = v.adapt / 100; },
  },
});
export const save = box.save;
export function keep(patch) { Object.assign(save, patch); box.store(); }
export const starsOn = board => save.stars[BOARDS.indexOf(board) + 1] || 0;
/** A win against the bot: gives back its stars. */
export function won(board, level, skill) {
  const n = starsFor(skill), id = `${board.id}-${level}`;
  if (!save.beat.includes(id)) save.beat.push(id);
  box.star(BOARDS.indexOf(board) + 1, n); box.store();
  return n;
}
