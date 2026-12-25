// Copied by `npm run gen:games` from public/blind-salvo/js/pack.js: do not edit here.
// A match as plain data, for playing with friends online: the server keeps it, and each player is sent the part they may see.
import { Match, Sea, shipCells, size } from './engine.js';

const list = flags => flags.flatMap((on, i) => (on ? [i] : []));
const flags = (n, on) => { const out = Array(n).fill(false); for (const i of on) out[i] = true; return out; };

/** The whole match. No Infinity in it, because that doesn't survive being saved: a weapon without a number never runs out. */
export function pack(m) {
  return {
    turn: m.turn, first: m.first, round: m.round, winner: m.winner, shotsLeft: m.shotsLeft, skip: [...m.skip],
    arms: m.arms.map(a => Object.fromEntries(Object.entries(a).map(([id, s]) => [id, s.n === Infinity ? {} : { ...s }]))),
    stats: m.stats.map(s => ({ ...s })),
    seas: m.seas.map(s => ({
      ice: list(s.ice), mines: list(s.mine), shot: s.shot.join(''), seen: s.seen.join(''),
      scans: s.scans.map(x => ({ ...x })), places: s.ships.map(x => x.place), left: s.ships.map(x => x.left),
    })),
  };
}
/** The match back from its data. Ships that the data doesn't have are out there somewhere: they have no place and no squares. */
export function unpack(d, board, terrain, r = Math.random) {
  const n = terrain.w * terrain.h;
  const seas = d.seas.map(s => {
    const ship = Array(n).fill(-1);
    const ships = board.fleet.map((def, k) => {
      const place = s.places[k], cells = place ? shipCells(def, place).map(([x, y]) => y * terrain.w + x) : [];
      for (const i of cells) ship[i] = k;
      return { k, def, place, cells, left: place ? s.left[k] : size(def), sunk: !!place && s.left[k] === 0 };
    });
    return Object.assign(Object.create(Sea.prototype), {
      board, w: terrain.w, h: terrain.h, terrain, ice: flags(n, s.ice), mine: flags(n, s.mines), ship, ships,
      shot: [...s.shot].map(Number), seen: [...s.seen].map(Number), scans: s.scans,
    });
  });
  const arms = d.arms.map(a => Object.fromEntries(Object.entries(a).map(([id, w]) => [id, w.cd === undefined && w.n === undefined ? { n: Infinity } : { ...w }])));
  return Object.assign(Object.create(Match.prototype), { ...d, board, r, seas, arms, skip: [...d.skip], stats: d.stats.map(s => ({ ...s })) });
}

/**
 * What player `me` may know of a match. Of the other fleet that is only what the shots and scans have shown, and the ships
 * that went down, unless the board keeps sinkings silent. Mines are nobody's business until one goes off.
 */
export function hide(d, board, me) {
  const over = d.winner >= 0, silent = !!board.rules.silent;
  return {
    ...d,
    arms: d.arms.map((a, p) => (p === me ? a : {})),
    stats: d.stats.map((s, p) => (silent && !over && p === me ? { ...s, sunk: 0 } : s)),
    seas: d.seas.map((s, p) => {
      if (p === me || over) return { ...s, mines: [] };
      const known = k => s.left[k] === 0 && !silent;
      return { ...s, mines: [], places: s.places.map((x, k) => (known(k) ? x : null)), left: s.left.map((x, k) => (known(k) ? 0 : null)) };
    }),
  };
}
/** The same for what just happened: `out` is what Match.shoot() gave back. */
export function hideShot(out, board, me) {
  const blind = ({ ship, sunk, ...e }) => (sunk === undefined || board.rules.silent ? e : { ...e, sunk });
  return {
    p: out.p,
    shot: out.p === me ? { ...out.shot, events: out.shot.events.map(blind) } : out.shot,
    then: out.then.map(t => (t.t === 'erupt' ? { ...t, hits: t.hits.map(e => (e.sea === me ? e : blind(e))) } : t)),
  };
}
