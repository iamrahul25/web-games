// Progress and choices, in this browser and in the player's account (/shared/account.js). The five difficulties are the site's levels.
import { openSave } from '../../shared/account.js';
import { noUpgrades, UPGRADES, MONSTERS, JAWS, ARENAS, DIFFICULTIES, COLORS, MAX_LEVEL, skillPay } from './data.js';
import { clamp } from './util.js';

const fresh = () => ({ bones: 60, genes: 0, crowns: 0, upgrades: noUpgrades(), monsters: ['gnaw'], jaws: ['nippers'], monster: 'gnaw', teeth: 'nippers', color: COLORS[0], arena: 'maple', difficulty: 'medium', rating: 0.25, matches: 0, best: 0, kills: 0, eaten: 0, sound: true, music: true, shake: true, helped: false });
const known = (all, id) => all.some(a => a.id === id);
// Never trust what comes back from storage.
function clean(s) {
  for (const k of ['bones', 'genes', 'crowns', 'matches', 'kills', 'eaten']) s[k] = clamp(Math.floor(s[k]), 0, 1e12);
  s.best = clamp(Math.floor(s.best), 0, 50); s.rating = clamp(s.rating, 0, 1);
  const own = (list, all, first) => [...new Set([first, ...list.filter(id => known(all, id))])];
  s.monsters = own(s.monsters, MONSTERS, 'gnaw'); s.jaws = own(s.jaws, JAWS, 'nippers');
  for (const u of UPGRADES) s.upgrades[u.id] = clamp(Math.floor(s.upgrades[u.id]) || 0, 0, MAX_LEVEL);
  if (!s.monsters.includes(s.monster)) s.monster = 'gnaw'; if (!s.jaws.includes(s.teeth)) s.teeth = 'nippers';
  if (!COLORS.includes(s.color)) s.color = COLORS[0]; if (!known(DIFFICULTIES, s.difficulty)) s.difficulty = 'medium';
  if (!open(s, s.arena)) s.arena = 'maple';
}
const open = (s, id) => (ARENAS.find(a => a.id === id)?.crowns ?? Infinity) <= s.crowns;

export const box = openSave({
  slug: 'last-bite', fresh, clean, levels: DIFFICULTIES.length,
  purses: { b: 'bones', g: 'genes' },
  adds: { w: 'crowns', m: 'matches', k: 'kills', z: 'eaten' },
  // best: the best place so far. Lower is better there, so the account keeps it turned around.
  tops: { best: { get: s => s.best ? 51 - s.best : 0, set: (s, n) => { s.best = clamp(51 - n, 1, 50); } }, ...Object.fromEntries(UPGRADES.map(u => [`up.${u.id}`, { get: s => s.upgrades[u.id], set: (s, n) => { s.upgrades[u.id] = clamp(n, 0, MAX_LEVEL); } }])) },
  lists: { monster: { at: 'monsters', ids: MONSTERS.map(m => m.id) }, teeth: { at: 'jaws', ids: JAWS.map(j => j.id) } },
  picks: {
    get: s => ({ monster: s.monster, teeth: s.teeth, color: s.color, arena: s.arena, difficulty: s.difficulty, rating: Math.round(s.rating * 1000) }),
    set: (s, v) => {
      if (s.monsters.includes(v.monster)) s.monster = v.monster; if (s.jaws.includes(v.teeth)) s.teeth = v.teeth; if (COLORS.includes(v.color)) s.color = v.color;
      if (open(s, v.arena)) s.arena = v.arena; if (known(DIFFICULTIES, v.difficulty)) s.difficulty = v.difficulty; if (v.rating >= 0 && v.rating <= 1000) s.rating = v.rating / 1000;
    },
  },
});
export const save = box.save, store = box.store;

/** The site's number for a difficulty: 1 Easy to 5 Adaptive. */
export const levelOf = s => DIFFICULTIES.findIndex(d => d.id === s.difficulty) + 1;
/** Three stars for winning, two for the last five, one for the last fifteen. */
export const starsFor = place => (place === 1 ? 3 : place <= 5 ? 2 : place <= 15 ? 1 : 0);

export const skillNow = s => { const d = DIFFICULTIES.find(v => v.id === s.difficulty); return d.skill ?? s.rating; };
// What a finished match is worth.
export function payout(p, s) {
  const arena = ARENAS.find(a => a.id === s.arena), mult = arena.pay * skillPay(skillNow(s)), won = p.place === 1;
  const found = Math.round(p.bones * mult), placing = Math.round(((50 - p.place) * 1.5 + (won ? 220 : 0)) * mult);
  return { mult, found, placing, bones: found + placing, genes: p.genes, geneBonus: won ? Math.round(6 * mult) : p.place <= 5 ? 2 : p.place <= 15 ? 1 : 0, crown: won ? 1 : 0 };
}
export const nextRating = (rating, place) => clamp(rating + (0.24 - (place - 1) / 49) * 0.13 + (place === 1 ? 0.05 : 0), 0, 1);
