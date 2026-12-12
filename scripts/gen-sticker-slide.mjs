/**
 * Builds public/sticker-slide/levels.js: 50 sliding sticker puzzles. Every level is scrambled by a seeded random
 * walk of legal moves from the finished picture (so it is always solvable), then solved with A* to set its par.
 *
 * Usage: node scripts/gen-sticker-slide.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'public', 'sticker-slide');
vm.runInThisContext(fs.readFileSync(path.join(DIR, 'engine.js'), 'utf8'));
const E = globalThis.SlideEngine;

// art: index into the sticker list (art/NN.webp); d: the par range we aim for; axis/hidden: how many tiles get them
const SPECS = [
  // ---- 1 Cozy Critters ----
  { name: 'Honey Bear', art: 0, rows: ['##', '#o'], d: [3, 3], tut: 'tap' },
  { name: 'Carrot Bun', art: 1, rows: ['##', 'o#'], d: [4, 5] },
  { name: 'Yarn Kitty', art: 2, rows: ['#o', '##'], d: [6, 6] },
  { name: 'Bone Pup', art: 3, rows: ['###', '#o#'], d: [7, 9] },
  { name: 'Bamboo Panda', art: 4, rows: ['##', '##', 'o#'], d: [8, 11] },
  { name: 'Scarf Fox', art: 5, rows: ['.##', '##o', '##.'], d: [7, 10], tut: 'shape' },
  { name: 'Apple Hog', art: 6, rows: ['##.', '###', '.o#'], d: [9, 12] },
  { name: 'Cone Penguin', art: 7, rows: ['###', '#o#', '###'], d: [10, 13] },
  { name: 'Cuddle Koala', art: 8, rows: ['##', '##', '+ '], d: [7, 10], tut: 'park' },
  { name: 'Cheeky Hamster', art: 9, rows: ['###', '#o#', '###'], d: [14, 16] },
  // ---- 2 Sweet Treats ----
  { name: 'Sprinkle Donut', art: 12, rows: ['###', '###', ' + '], d: [11, 14] },
  { name: 'Cherry Cupcake', art: 13, rows: ['####', '#o##', '###o'], d: [13, 16] },
  { name: 'Triple Scoop', art: 14, rows: ['###', '###', '###', '+ +'], d: [14, 17] },
  { name: 'Berry Shake', art: 15, rows: ['.##.', '####', '####', '.o#.'], d: [15, 18] },
  { name: 'Pancake Stack', art: 16, rows: ['+###', ' #o#', ' ###'], d: [16, 19] },
  { name: 'Macaron Tower', art: 17, rows: ['####', '##o#', '####'], d: [17, 20] },
  { name: 'Party Cake', art: 18, rows: ['##o#', '####', '#.##', '####'], d: [18, 21] },
  { name: 'Bubble Tea', art: 19, rows: ['###', '###', '###', '###', ' + '], d: [18, 22] },
  { name: 'Choc Chip', art: 20, rows: ['####', '#o##', '##o#', '####'], d: [20, 23] },
  { name: 'Swirl Pop', art: 21, rows: ['.###.', '#####', '##o##', '.###.'], d: [20, 24] },
  // ---- 3 Garden Party: frozen tiles ----
  { name: 'Prickly Pal', art: 24, rows: ['###', '#I#', '#o#'], d: [9, 12], tut: 'ice' },
  { name: 'Sunny Flower', art: 25, rows: ['####', '#I##', '##o#', '####'], d: [18, 21] },
  { name: 'Toadstool Home', art: 26, rows: ['####', '##I#', '#o##', '####', '+  +'], d: [19, 23] },
  { name: 'Lucky Ladybug', art: 27, rows: ['I###', '####', '##o#', '###I'], d: [20, 24] },
  { name: 'Slow Snail', art: 28, rows: ['#####', '##I##', '#o#o#', '##I##'], d: [21, 25] },
  { name: 'Busy Bee', art: 29, rows: ['.###.', '##I##', '#####', '##o##', '.###.'], d: [22, 26] },
  { name: 'Lily Frog', art: 30, rows: ['####', '#I##', '####', '##I#', '#o##'], d: [23, 27] },
  { name: 'Melon Smile', art: 31, rows: ['#####', '#o###', '##I##', '###o#', '#####'], d: [24, 28] },
  { name: 'Avo Buddy', art: 32, rows: ['I###I', '#####', '##o##', '#####', ' + + '], d: [25, 29] },
  { name: 'Berry Sweet', art: 33, rows: ['#####', '#I#I#', '##o##', '#I#I#', '#####'], d: [26, 30] },
  // ---- 4 Ocean Dreams: rail tiles ----
  { name: 'Spout Whale', art: 36, rows: ['###', '###', '##o'], d: [11, 14], axis: 1, tut: 'rail' },
  { name: 'Inky Octopus', art: 37, rows: ['####', '##o#', '####'], d: [15, 18], axis: 2 },
  { name: 'Sea Turtle', art: 38, rows: ['####', '#o##', '####', '##I#'], d: [19, 23], axis: 2 },
  { name: 'Puff Puff', art: 39, rows: ['#####', '##o##', '#####', '#####'], d: [23, 27], axis: 3 },
  { name: 'Jelly Glow', art: 40, rows: ['####', '####', '#o##', '####', '+  +'], d: [24, 28], axis: 3 },
  { name: 'Seal Ball', art: 41, rows: ['.####.', '######', '##o###', '######', '.####.'], d: [26, 30], axis: 3 },
  { name: 'Snappy Crab', art: 42, rows: ['#####', '#I###', '##o##', '###I#', '#####'], d: [27, 31], axis: 3 },
  { name: 'Narwhal Horn', art: 43, rows: ['####', '####', '##o#', '####', '####', ' ++ '], d: [28, 32], axis: 4 },
  { name: 'Axolotl Grin', art: 44, rows: ['#####', '##o##', '#I#I#', '##o##', '#####'], d: [29, 33], axis: 4 },
  { name: 'Otter Shell', art: 45, rows: ['######', '#o####', '######', '####o#', '######'], d: [31, 35], axis: 4 },
  // ---- 5 Dreamland: tiles without numbers ----
  { name: 'Rocket Ride', art: 47, rows: ['###', '#o#', '###'], d: [14, 17], hidden: 3, tut: 'hidden' },
  { name: 'Saucer Alien', art: 51, rows: ['####', '##o#', '#I##', '####'], d: [22, 26], axis: 2, hidden: 4 },
  { name: 'Ringed Planet', art: 50, rows: ['#####', '#o###', '#####', '###o#'], d: [26, 30], axis: 2, hidden: 5 },
  { name: 'Space Cat', art: 46, rows: ['.###.', '#####', '##o##', '#####', '.###.'], d: [28, 32], axis: 3, hidden: 5 },
  { name: 'Cool Pineapple', art: 34, rows: ['#####', '##I##', '#o#o#', '##I##', '#####', '+   +'], d: [30, 34], axis: 3, hidden: 6 },
  { name: 'Splash Elephant', art: 10, rows: ['######', '##o###', '#I##I#', '###o##', '######'], d: [32, 36], axis: 4, hidden: 6 },
  { name: 'Pizza Party', art: 22, rows: ['#####', '#####', '##o##', '#####', '#####'], d: [34, 38], axis: 3, hidden: 8 },
  { name: 'Sushi Roll', art: 23, rows: ['######', '#o####', '##I###', '###I##', '####o#', '######'], d: [36, 40], axis: 4, hidden: 8 },
  { name: 'Moon Owl', art: 49, rows: ['######', '######', '##o###', '###I##', '######', '######', ' +  + '], d: [38, 42], axis: 4, hidden: 10 },
  { name: 'Little Dragon', art: 48, rows: ['######', '#o##I#', '######', '##I###', '####o#', '######'], d: [40, 46], axis: 5, hidden: 12 },
];

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/** Optimal length on small boards; on big ones a near-optimal bound (weighted A*), which only makes 3 stars easier. */
function measure(G, pos) {
  const big = G.homes.length > 12;
  let r = E.solve(G, pos, { limit: big ? 40000 : 250000 });
  if (r) return { len: r.length, exact: true };
  for (const [w, limit] of [[1.25, 150000], [1.6, 200000], [2.5, 300000], [5, 400000]]) {
    r = E.solve(G, pos, { limit, w });
    if (r) return { len: r.length, exact: false };
  }
  return null;
}

const out = [];
const t0 = Date.now();
SPECS.forEach((sp, li) => {
  const rand = rng(1000 + li * 7919);
  const base = E.parse({ rows: sp.rows });
  const nT = base.homes.length;
  let best = null;
  let K = Math.max(6, sp.d[1] * 3);
  const maxTrials = base.homes.length > 12 ? 14 : 40;
  for (let trial = 0; trial < maxTrials; trial++) {
    // rail tiles: only tiles that can slide along their rail from home
    const axis = {};
    const pool = [...Array(nT).keys()].sort(() => rand() - 0.5);
    for (const t of pool) {
      if (Object.keys(axis).length >= (sp.axis || 0)) break;
      const nb = base.nbr[base.homes[t]];
      const ok = [0, 1].filter((a) => { for (let k = 0; k < nb.length; k += 2) if (nb[k + 1] === a) return true; return false; });
      if (!ok.length) continue;
      axis[t] = ok[Math.floor(rand() * ok.length)] === 0 ? 'h' : 'v';
    }
    const G = E.parse({ rows: sp.rows, axis });
    const pos = Int16Array.from(G.homes);
    let last = -1;
    for (let s = 0; s < K; s++) {
      const ms = E.moves(G, pos).filter(([t]) => t !== last || rand() < 0.15);
      const pick = ms.length ? ms[Math.floor(rand() * ms.length)] : null;
      if (!pick) break;
      pos[pick[0]] = pick[1]; last = pick[0];
    }
    if (E.solved(G, pos)) { K = Math.ceil(K * 1.3); continue; }
    const displaced = [...pos].filter((p, t) => p !== G.homes[t]).length;
    const railsMoved = Object.keys(axis).every((t) => pos[t] !== G.homes[t]);
    const m = measure(G, pos);
    if (!m) continue;
    const inRange = m.len >= sp.d[0] && m.len <= sp.d[1];
    const goodMix = nT <= 3 || displaced >= Math.ceil(nT * 0.6);
    const score = (inRange ? 0 : Math.min(Math.abs(m.len - sp.d[0]), Math.abs(m.len - sp.d[1])) * 10) + (goodMix ? 0 : 50) + (railsMoved ? 0 : 30);
    if (!best || score < best.score) best = { score, pos: [...pos], axis, m };
    if (score === 0) break;
    if (m.len < sp.d[0]) K = Math.ceil(K * 1.35); else if (m.len > sp.d[1]) K = Math.max(4, Math.floor(K * 0.75));
  }
  // tiles without numbers: chosen among the tiles that start away from home
  const hidden = [];
  if (sp.hidden) {
    const cands = [...Array(nT).keys()].filter((t) => best.pos[t] !== base.homes[t]).sort(() => rand() - 0.5);
    hidden.push(...cands.slice(0, sp.hidden).sort((a, b) => a - b));
  }
  const L = { n: li + 1, name: sp.name, art: sp.art, rows: sp.rows, start: best.pos, par: best.m.len, exact: best.m.exact };
  if (Object.keys(best.axis).length) L.axis = best.axis;
  if (hidden.length) L.hidden = hidden;
  if (sp.tut) L.tut = sp.tut;
  out.push(L);
  console.log(`${String(li + 1).padStart(2)} ${sp.name.padEnd(16)} tiles ${String(nT).padStart(2)} par ${String(best.m.len).padStart(2)}${best.m.exact ? '' : '~'} want ${sp.d.join('-')} score ${best.score}  ${((Date.now() - t0) / 1000).toFixed(1)}s`);
});

const js = `/* Generated by scripts/gen-sticker-slide.mjs. Do not edit by hand. */\nwindow.SLIDE_LEVELS = ${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(DIR, 'levels.js'), js);
console.log('wrote', out.length, 'levels');
