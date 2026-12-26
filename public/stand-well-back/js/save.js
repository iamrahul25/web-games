// The save: in this browser and in the player's account (/shared/account.js). Photos are large, so they stay in this browser, on their own.
import { openSave } from '../../shared/account.js';
import { blank, clean, today } from './progress.js';
import { BALLS, ORDERS, VENUES } from './data.js';
import { TYPES } from './shells.js';

const PHOTOS = 'stand-well-back-photos';
const tidy = (d) => { const { photos: _, ...rest } = clean(d); return Object.assign(d, rest); };

export const box = openSave({
  slug: 'stand-well-back', clean: tidy, fresh: () => { const b = blank(); delete b.photos; return b; },
  adds: { shows: 'shows' },
  tops: { best: 'best', ...Object.fromEntries(VENUES.map((v) => [v.id, `bests.${v.id}`])) },
  lists: { order: { at: 'done', ids: ORDERS.map((o) => o.id) }, shell: { at: 'album', ids: TYPES.map((t) => t.id), as: () => ({ n: 1, cal: 3, best: 0 }) } },
  picks: {
    get: (d) => ({ venue: d.venue, ball: d.ball, night: d.daily.last, run: d.daily.streak }),
    // checked by tidy(), once the orders that open them are in
    set: (d, v) => {
      if (VENUES.some((x) => x.id === v.venue)) d.venue = v.venue;
      if (BALLS.some((x) => x.id === v.ball)) d.ball = v.ball;
      if (/^\d{4}-\d\d-\d\d$/.test(v.night) && v.night > d.daily.last && v.night <= today(new Date(Date.now() + 864e5))) { d.daily.last = v.night; d.daily.streak = Number(v.run) || 0; }
    },
  },
});
export const save = box.save;
tidy(save); // what the account just added also counts for the rank

let photos = []; try { photos = clean({ photos: JSON.parse(localStorage.getItem(PHOTOS)) }).photos; } catch { /* none yet */ }
Object.defineProperty(save, 'photos', { value: photos, writable: true, enumerable: false });

export function store() {
  box.store();
  for (;;) { // out of room: drop the weakest photo
    try { if (save.photos.length) localStorage.setItem(PHOTOS, JSON.stringify(save.photos)); else localStorage.removeItem(PHOTOS); return; } catch { if (!save.photos.length) return; save.photos.pop(); }
  }
}
/** Calls back after the account's copy came in while the game is open. */
export const onAccount = (fn) => box.onAccount(() => { tidy(save); fn(); });
