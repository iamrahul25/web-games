// Copied by `npm run gen:games` from public/blind-salvo/js/brain.js: do not edit here.
// The computer captain. It is given Sea.view(), which holds only what a human opponent could see,
// so it has no way to peek at your ships.
import { WEAPONS, allForms } from './boards.js';
import { clamp, pick } from './util.js';

// How likely each square is to hold a ship, 0 to 1.
export function odds(v, trail = 1) {
  const { w, h, cells } = v, n = w * h, p = new Float64Array(n);
  const block = new Uint8Array(n), mark = new Uint8Array(n);
  let marks = 0;
  cells.forEach((c, i) => {
    if (c === 'rock' || c === 'miss' || c === 'clear' || c === 'sunk') block[i] = 1;
    else if (c === 'hit' || c === 'ship') { mark[i] = c === 'hit' ? 2 : 1; marks++; }
  });
  // Every place a ship could still lie, weighted hard towards those that explain the hits.
  const pull = 1 + 24 * trail;
  for (const shape of v.ships) {
    const own = new Float64Array(n);
    let total = 0;
    for (const { pts } of allForms(shape)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let weight = 1, hits = 0, ok = true;
      for (const [a, b] of pts) {
        const X = a + x, Y = b + y, i = Y * w + X;
        if (X >= w || Y >= h || block[i]) { ok = false; break; }
        if (mark[i]) { weight *= pull; if (mark[i] === 2) hits++; }
      }
      // A ship hit all over would have been called as sunk, except where sinkings are silent.
      if (!ok || (hits === pts.length && !v.silent)) continue;
      total += weight;
      for (const [a, b] of pts) own[(b + y) * w + a + x] += weight;
    }
    if (total) for (let i = 0; i < n; i++) p[i] = 1 - (1 - p[i]) * (1 - own[i] / total);
  }
  for (let i = 0; i < n; i++) if (mark[i] === 1) p[i] = 1; else if (mark[i] === 2) p[i] = 0;
  // Bend the odds until they agree with every sonar and hydrophone reading.
  for (let k = 0; k < 6; k++) for (const s of v.scans) {
    const open = s.cells.filter(i => cells[i] === 'open');
    let sum = 0;
    for (const i of open) sum += p[i];
    if (sum > 0) for (const i of open) p[i] = Math.min(.99, p[i] * s.left / sum);
  }
  return { p, marks };
}

const gauss = r => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283 * r());

// skill runs from 0 (guessing) to 1 (best play). ready: ids of the special weapons that can be fired.
export function think(sea, view, ready, skill, r = Math.random) {
  const { w, h } = view, fresh = [];
  for (let i = 0; i < w * h; i++) if (sea.fresh(i)) fresh.push(i);
  const at = (wid, i, dir = 0) => ({ wid, x: i % w, y: Math.floor(i / w), dir });

  const { p, marks } = odds(view, clamp(skill * 1.6, .06, 1));
  const chasing = view.cells.some(c => c === 'ship') || (marks > 0 && !view.silent) || Math.max(...p) > .5;

  // A weak captain often ignores the odds altogether.
  if (r() < (1 - skill) ** 2 * .62) {
    const wid = ready.length && r() < .2 ? pick(ready, r) : 'cannon';
    for (let k = 0; k < 20; k++) {
      const i = pick(fresh, r), dir = Math.floor(r() * (WEAPONS[wid].dirs || 1));
      if (sea.canAim(wid, i % w, Math.floor(i / w), dir)) return at(wid, i, dir);
    }
    return at('cannon', pick(fresh, r));
  }

  const blur = (1 - skill) * 1.1;
  const worth = i => p[i] * (view.ice[i] ? .45 : 1);
  let best = -1, target = fresh[0];
  for (const i of fresh) {
    const s = (worth(i) + 1e-6) * Math.exp(blur * gauss(r)) * (1 + r() * 1e-3);
    if (s > best) { best = s; target = i; }
  }
  const single = worth(target);
  let choice = at('cannon', target), value = single;

  // Then see whether a special weapon beats a plain shell.
  for (const wid of ready) {
    if (r() > .3 + skill * .7) continue;
    const W = WEAPONS[wid];
    let top = null, score = -1, expect = 0;
    const spots = [];
    if (W.area === 'line') {
      for (let y = 0; y < h; y++) spots.push([y * w, 0], [y * w, 2]);
      for (let x = 0; x < w; x++) spots.push([x, 1], [x, 3]);
    } else for (let i = 0; i < w * h; i++) spots.push([i, 0]);
    for (const [i, dir] of spots) {
      if (dir >= (W.dirs || 1)) continue;
      const x = i % w, y = Math.floor(i / w), cells = sea.reach(wid, x, y, dir);
      if (!cells.length || !sea.canAim(wid, x, y, dir)) continue;
      let e = 0, miss = 1, open = 0;
      for (const c of cells) {
        if (!sea.fresh(c)) continue;
        open++;
        const q = W.stops || W.seeks ? p[c] : worth(c);
        if (view.cells[c] === 'open') { e += q; miss *= 1 - q; } else if (W.kind === 'hit') { e += q; miss *= 1 - q; }
      }
      if (W.stops || W.seeks) e = 1 - miss;
      else if (W.random) e *= Math.min(1, W.random / Math.max(1, open));
      // A scan is worth most where it could go either way.
      const s = (W.kind === 'scan' ? Math.min(e, open - e) * .5 : e) * Math.exp(blur * .5 * gauss(r));
      if (s > score) { score = s; expect = e; top = at(wid, i, dir); }
    }
    if (!top) continue;
    if (W.kind === 'scan') {
      // Listen while hunting, never in the middle of a chase.
      if (!chasing && single < .42 && score > .3 && r() < .25 + skill * .5 && value < 1) { choice = top; value = 1; }
    } else if (expect > value * 1.25 + .12) { choice = top; value = expect; }
  }
  return choice;
}

// The adaptive captain: a skill that drifts with how the match is going...
export const adaptiveSkill = (base, botHealth, humanHealth) => clamp(base - (botHealth - humanHealth) * .5, 0, 1);
// ...and a base that moves after each game. A close win for you barely shifts it.
export const adaptAfter = (base, won, margin) => clamp(base + (won ? 1 : -1) * (.05 + .13 * margin), 0, 1);
export const skillName = s => s < .19 ? 'Easy' : s < .5 ? 'Medium' : s < .85 ? 'Hard' : 'Elite';
