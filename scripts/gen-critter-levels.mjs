// Generates public/critter-crate/levels.js: irregular crates, each split exactly into critter pieces.
import { writeFileSync } from 'node:fs';

function rngOf(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const K = (x, y) => x + ',' + y;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

function region(r, W, H, bumps, notches) {
  const set = new Set();
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) set.add(K(x, y));
  // grow bumps from the edge outward
  for (let b = 0; b < bumps; b++) {
    const side = Math.floor(r() * 4), len = 1 + Math.floor(r() * 3);
    if (side < 2) { const y = side ? H - 1 : 0, x0 = 1 + Math.floor(r() * (W - 2 - len + 1)); for (let x = x0; x < x0 + len && x < W - 1; x++) set.add(K(x, y)); }
    else { const x = side === 2 ? 0 : W - 1, y0 = 1 + Math.floor(r() * (H - 2 - len + 1)); for (let y = y0; y < y0 + len && y < H - 1; y++) set.add(K(x, y)); }
  }
  // bite notches out of the border
  for (let n = 0; n < notches; n++) {
    const cells = [...set].map((k) => k.split(',').map(Number)).filter(([x, y]) => N4.filter(([dx, dy]) => set.has(K(x + dx, y + dy))).length <= 2);
    if (!cells.length) break;
    const [x, y] = cells[Math.floor(r() * cells.length)];
    set.delete(K(x, y));
    if (!connected(set)) set.add(K(x, y));
  }
  return set;
}
function connected(set) {
  if (!set.size) return false;
  const first = set.values().next().value, seen = new Set([first]), q = [first];
  while (q.length) { const [x, y] = q.pop().split(',').map(Number); for (const [dx, dy] of N4) { const k = K(x + dx, y + dy); if (set.has(k) && !seen.has(k)) { seen.add(k); q.push(k); } } }
  return seen.size === set.size;
}
function bbox(cells) { const xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; }

function partition(r, set, smin, smax) {
  const owner = new Map(), pieces = [];
  const free = (k) => set.has(k) && !owner.has(k);
  const freeN = (k) => { const [x, y] = k.split(',').map(Number); return N4.filter(([dx, dy]) => free(K(x + dx, y + dy))).length; };
  while (true) {
    const left = [...set].filter((k) => !owner.has(k));
    if (!left.length) break;
    let best = Infinity, cand = [];
    for (const k of left) { const f = freeN(k); if (f < best) { best = f; cand = [k]; } else if (f === best) cand.push(k); }
    const seed = cand[Math.floor(r() * cand.length)];
    const target = smin + Math.floor(r() * (smax - smin + 1));
    const id = pieces.length, cells = [seed]; owner.set(seed, id);
    while (cells.length < target) {
      const fr = [];
      for (const c of cells) { const [x, y] = c.split(',').map(Number); for (const [dx, dy] of N4) { const k = K(x + dx, y + dy); if (free(k) && !fr.includes(k)) fr.push(k); } }
      const ok = fr.filter((k) => { const [x, y] = k.split(',').map(Number); const b = bbox(cells.map((c) => c.split(',').map(Number)).concat([[x, y]])); return b[2] - b[0] < 4 && b[3] - b[1] < 4; });
      if (!ok.length) break;
      ok.sort((a, b) => freeN(a) - freeN(b) + (r() - 0.5) * 1.6);
      const k = ok[0]; cells.push(k); owner.set(k, id);
    }
    pieces.push(cells);
  }
  // merge undersized pieces into a neighbour
  for (let i = 0; i < pieces.length; i++) {
    if (pieces[i].length >= smin) continue;
    const nb = new Set();
    for (const c of pieces[i]) { const [x, y] = c.split(',').map(Number); for (const [dx, dy] of N4) { const o = owner.get(K(x + dx, y + dy)); if (o !== undefined && o !== i && pieces[o].length) nb.add(o); } }
    const opts = [...nb].filter((o) => pieces[o].length + pieces[i].length <= smax + 1);
    if (!opts.length) return null;
    const o = opts.sort((a, b) => pieces[a].length - pieces[b].length)[0];
    for (const c of pieces[i]) owner.set(c, o);
    pieces[o] = pieces[o].concat(pieces[i]); pieces[i] = [];
  }
  const out = pieces.filter((p) => p.length).map((p) => p.map((k) => k.split(',').map(Number)));
  for (const p of out) { const b = bbox(p); if (b[2] - b[0] > 3 || b[3] - b[1] > 3) return null; if (p.length < smin) return null; }
  return out;
}

function rotate(cells, k) {
  let c = cells.map(([x, y]) => [x, y]);
  for (let i = 0; i < k; i++) c = c.map(([x, y]) => [-y, x]);
  const [mx, my] = bbox(c);
  return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
const sig = (c) => JSON.stringify(c);

const levels = [];
for (let i = 1; i <= 45; i++) {
  const f = (i - 1) / 44;
  const want = Math.round(3 + f * 9);
  const smax = i <= 6 ? 4 : i <= 18 ? 5 : i <= 32 ? 6 : 7;
  const smin = i <= 3 ? 3 : i <= 30 ? 3 : 4;
  const avg = (smin + smax) / 2;
  let lvl = null;
  for (let attempt = 0; !lvl; attempt++) {
    if (attempt > 200000) throw new Error('level ' + i + ' failed');
    const r = rngOf(i * 104729 + attempt * 7919);
    const area = want * avg;
    const core = area * (0.78 + r() * 0.12);
    const H = Math.max(2, Math.min(7, Math.round(Math.sqrt(core) + (r() - 0.5) * 1.5)));
    const W = Math.max(2, Math.min(8, Math.round(core / H)));
    const set = region(r, W + 2, H + 2, 2 + Math.floor(f * 4 + r() * 2), 1 + Math.floor(r() * (1 + f * 4)));
    if (set.size < want * smin || !connected(set)) continue;
    const parts = partition(r, set, smin, smax);
    if (!parts || parts.length < want - 1 || parts.length > Math.min(12, want + 1)) continue;
    const [mx, my, Mx, My] = bbox([...set].map((k) => k.split(',').map(Number)));
    if (Mx - mx + 1 > 9 || My - my + 1 > 8) continue;
    const rows = [];
    for (let y = my; y <= My; y++) { let s = ''; for (let x = mx; x <= Mx; x++) s += set.has(K(x, y)) ? '#' : '.'; rows.push(s); }
    // rotations: none early, some mid, all late
    const rotCount = i < 16 ? 0 : i < 31 ? Math.min(parts.length, 1 + Math.floor((i - 16) / 3)) : parts.length;
    const order = parts.map((_, k) => k).sort(() => r() - 0.5);
    const pieces = parts.map((p, k) => {
      const [px, py] = bbox(p);
      const base = p.map(([x, y]) => [x - px, y - py]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      let rot = 0;
      if (order.indexOf(k) < rotCount) {
        const opts = [1, 2, 3].filter((q) => sig(rotate(base, q)) !== sig(base));
        if (opts.length) rot = opts[Math.floor(r() * opts.length)];
      }
      return { c: base, s: [px - mx, py - my], r: rot };
    });
    const animals = [...Array(12).keys()].sort(() => r() - 0.5).slice(0, pieces.length);
    pieces.forEach((p, k) => (p.a = animals[k]));
    lvl = { rows, pieces, rotate: rotCount > 0 };
  }
  levels.push(lvl);
  console.log(i, lvl.rows[0].length + 'x' + lvl.rows.length, 'pieces', lvl.pieces.length, 'sizes', lvl.pieces.map((p) => p.c.length).join(''), 'rot', lvl.pieces.filter((p) => p.r).length);
}
writeFileSync(new URL('../public/critter-crate/levels.js', import.meta.url), '// Generated by scripts/gen-critter-levels.mjs\nwindow.CRITTER_LEVELS = ' + JSON.stringify(levels) + ';\n');
