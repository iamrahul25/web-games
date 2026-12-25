// Progress and choices, in this browser and in the player's account (/shared/account.js).
import { openSave } from '../../shared/account.js';
import { SUITS, PAINTS, HELMETS, TRAILS, WEAPONS, NADES, CONTRACTS, MODES, DIFFS } from './data.js';
import { MAPS } from './maps.js';
import { pick, clamp } from './util.js';

export const GOODS = { suit: SUITS, helmet: HELMETS, paint: PAINTS, trail: TRAILS, weapon: Object.fromEntries(Object.entries(WEAPONS).filter(([, w]) => w.own)), nade: Object.fromEntries(Object.entries(NADES).map(([k, n]) => [k, { ...n, cost: 0 }])) };
const START = { suit: 'courier', helmet: 'dome', paint: 'signal', trail: 'burner', weapon: 'rattler', nade: 'frag' };
const fresh = () => ({ name: '', scrap: 250, xp: 0, owned: {}, eq: { ...START }, skill: 0.3, taught: false, jobs: [], set: { sfx: 0.8, music: 0.5, shake: 1, assist: true, edgeFire: false, quality: 'auto' }, last: { map: 'mosswork', mode: 'ffa', diff: 'adaptive', bots: 5, target: 1, minutes: 5 }, total: { kills: 0, deaths: 0, wins: 0, games: 0, wave: 0 } });
const has = (d, kind, id) => !!GOODS[kind][id] && (!GOODS[kind][id].cost || !!d.owned[`${kind}.${id}`]);
const FOR_SALE = Object.entries(GOODS).flatMap(([kind, list]) => Object.keys(list).filter((id) => list[id].cost).map((id) => `${kind}.${id}`));
const whole = (n, lo, hi) => Math.round(clamp(n, lo, hi));

function clean(d) {
  const f = fresh(), L = d.last;
  for (const k of ['scrap', 'xp']) d[k] = whole(d[k], 0, 1e12); for (const k in d.total) d.total[k] = whole(d.total[k], 0, 1e9);
  for (const kind in GOODS) if (!has(d, kind, d.eq[kind])) d.eq[kind] = START[kind];
  if (!MAPS[L.map]) L.map = f.last.map; if (!MODES[L.mode]) L.mode = f.last.mode; if (!DIFFS[L.diff]) L.diff = f.last.diff;
  L.bots = whole(L.bots, 1, 11); L.target = whole(L.target, 0, 2); L.minutes = whole(L.minutes, 2, 15); d.skill = clamp(d.skill, 0, 1);
  for (const k of ['sfx', 'music', 'shake']) d.set[k] = clamp(d.set[k], 0, 1); if (!['auto', 0, 1, 2].includes(d.set.quality)) d.set.quality = 'auto';
  d.jobs = d.jobs.filter((j) => j && CONTRACTS.some((c) => c.id === j.id) && [j.n, j.pay, j.got].every((n) => Number.isFinite(n) && n >= 0)).slice(0, 3); fill(d);
}
const newJob = (d) => { const free = CONTRACTS.filter((c) => !d.jobs.some((j) => j.id === c.id)), c = pick(free), lvl = Math.floor(Math.random() * 3); return { id: c.id, n: c.n[lvl], pay: Math.round(c.pay * (0.8 + lvl * 0.4)), got: 0 }; };
const fill = (d) => { while (d.jobs.length < 3) d.jobs.push(newJob(d)); };

export const box = openSave({
  slug: 'low-fuel', fresh, clean, levels: Object.keys(MAPS).length,
  purses: { c: 'scrap' }, tops: { wave: 'total.wave' },
  adds: { xp: 'xp', k: 'total.kills', d: 'total.deaths', w: 'total.wins', g: 'total.games' },
  lists: { own: { at: 'owned', ids: FOR_SALE } },
  picks: { get: (d) => ({ ...d.eq }), set: (d, v) => { for (const kind in GOODS) if (has(d, kind, v[kind])) d.eq[kind] = v[kind]; } },
});
export const save = box.save, store = box.store;

export const owns = (kind, id) => has(save, kind, id);
export function buy(kind, id) { const c = GOODS[kind][id].cost; if (owns(kind, id) || save.scrap < c) return false; save.scrap -= c; save.owned[kind + '.' + id] = 1; store(); return true; }
export const rankOf = (xp) => { let r = 1, need = 120; while (xp >= need) { xp -= need; r++; need = 120 + r * 45; } return { rank: r, have: xp, need }; };
/** Stars for a match: one for a win against easy bots, two for medium, three for hard. Adaptive bots count by how good they had become. */
export const starsFor = (w) => (w.won ? 1 + (w.skill >= DIFFS.medium.skill) + (w.skill >= DIFFS.hard.skill) : 0);
export const jobText = (j) => (CONTRACTS.find((c) => c.id === j.id) || { text: '' }).text.replace('{n}', j.n);
// Returns the contracts finished by this event.
export function progress(ids, streak) {
  const done = []; save.jobs = save.jobs.map((j) => { if (j.id === 'streak') { if (streak) j.got = Math.max(j.got, streak); } else if (ids.includes(j.id)) j.got++; if (j.got >= j.n && !j.done) { j.done = true; save.scrap += j.pay; done.push(j); } return j; }); return done;
}
export function refreshJobs() { save.jobs = save.jobs.filter((j) => !j.done); fill(save); }
