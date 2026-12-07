// Generates public/snip-island/levels.js. Each level is built from a hidden set of cut lines:
// predators and prey are placed on alternating sides, and every cut is checked to be necessary.
import { writeFileSync } from 'node:fs';

const BW = 400, BH = 640, CELL = 4, GW = BW / CELL, GH = BH / CELL, HALF = 6;
const EATS = { w: 'lb', f: 'cb' };
const PRED = ['w', 'f'];
function rngOf(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function blobPoly(b) {
  const pts = [];
  for (let i = 0; i < 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    let r = 1; for (const [k, amp, ph] of b.h) r += amp * Math.sin(k * a + ph);
    pts.push([b.x + Math.cos(a) * b.r * r * b.sx, b.y + Math.sin(a) * b.r * r]);
  }
  return pts;
}
function pip(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
function island(blobs) { const polys = blobs.map(blobPoly), m = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * CELL + 2, y = j * CELL + 2; if (polys.some((p) => pip(p, x, y))) m[j * GW + i] = 1; } return m; }
function segDist(px, py, [x1, y1, x2, y2]) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); }
function cut(m, lines) { const o = m.slice(); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const k = j * GW + i; if (o[k] && lines.some((l) => segDist(i * CELL + 2, j * CELL + 2, l) <= HALF)) o[k] = 0; } return o; }
function comps(m) {
  const lab = new Int32Array(GW * GH).fill(-1), list = [];
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || lab[s] >= 0) continue;
    const id = list.length, st = [s], cells = []; lab[s] = id;
    while (st.length) { const k = st.pop(); cells.push(k); const i = k % GW, j = (k / GW) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= GW || jj >= GH) continue; const q = jj * GW + ii; if (m[q] && lab[q] < 0) { lab[q] = id; st.push(q); } } }
    list.push(cells);
  }
  return { lab, list };
}
const cellOf = (x, y) => Math.floor(y / CELL) * GW + Math.floor(x / CELL);
function clipLine(px, py, a) {
  const dx = Math.cos(a), dy = Math.sin(a), ts = [];
  for (const [t] of [[(0 - px) / dx], [(BW - px) / dx], [(0 - py) / dy], [(BH - py) / dy]]) if (Number.isFinite(t)) { const x = px + dx * t, y = py + dy * t; if (x >= -0.01 && x <= BW + 0.01 && y >= -0.01 && y <= BH + 0.01) ts.push(t); }
  ts.sort((p, q) => p - q);
  const t0 = ts[0], t1 = ts[ts.length - 1];
  return [px + dx * t0, py + dy * t0, px + dx * t1, py + dy * t1].map((v) => Math.round(v * 10) / 10);
}
function mixed(animals, m) {
  const { lab } = comps(m), by = new Map();
  for (const a of animals) { const id = lab[cellOf(a[1], a[2])]; if (!by.has(id)) by.set(id, []); by.get(id).push(a[0]); }
  for (const ts of by.values()) for (const p of ts) if (EATS[p]) for (const q of ts) if (EATS[p].includes(q)) return true;
  return false;
}

const levels = [];
for (let lv = 1; lv <= 45; lv++) {
  const K = lv <= 6 ? 1 : lv <= 17 ? 2 : lv <= 33 ? 3 : 4;
  const target = Math.min(14, 3 + Math.floor((lv - 1) / 4) + K);
  const nRocks = lv >= 10 ? Math.min(5, 1 + Math.floor((lv - 10) / 8)) : 0;
  const foxes = lv >= 16, decoys = lv >= 22 ? (lv >= 36 ? 2 : 1) : 0;
  const walkers = lv >= 24 ? Math.min(4, 1 + Math.floor((lv - 24) / 6)) : 0;
  let out = null;
  for (let at = 0; !out; at++) {
    if (at > 50000) throw new Error('level ' + lv);
    const r = rngOf(lv * 7919 + at * 104729);
    // island: one to three overlapping noisy blobs
    const nb = lv < 12 ? 1 : 1 + (r() < 0.5) + (lv >= 28 && r() < 0.4);
    const blobs = [];
    for (let b = 0; b < nb; b++) {
      const R = nb === 1 ? 120 + r() * 35 : 85 + r() * 30;
      const h = [[2, r() * 0.12, r() * 6.28], [3, r() * 0.14, r() * 6.28], [4 + Math.floor(r() * 2), r() * 0.08, r() * 6.28]];
      blobs.push({ x: nb === 1 ? 200 : 110 + r() * 180, y: nb === 1 ? 350 : 220 + r() * 270, r: Math.round(R), sx: Math.round((0.85 + r() * 0.3) * 100) / 100, h: h.map((q) => q.map((v) => Math.round(v * 1000) / 1000)) });
    }
    const m = island(blobs);
    let area = 0, edge = false;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) if (m[j * GW + i]) { area++; if (i < 5 || i > GW - 6 || j < 22 || j > GH - 6) edge = true; }
    if (edge || area < 2600 || comps(m).list.length !== 1) continue;
    // hidden solution lines
    const lines = [], angs = [];
    let ok = true;
    for (let k = 0; k < K && ok; k++) {
      let found = false;
      for (let t = 0; t < 60 && !found; t++) {
        const cells = []; for (let s = 0; s < m.length; s++) if (m[s]) cells.push(s);
        const c = cells[Math.floor(r() * cells.length)], px = (c % GW) * CELL + 2, py = ((c / GW) | 0) * CELL + 2;
        const a = r() * Math.PI;
        if (angs.some((b) => { const d = Math.abs(((a - b + Math.PI * 1.5) % Math.PI) - Math.PI / 2); return d < 0.45; })) continue;
        const L = clipLine(px, py, a);
        let s1 = 0; for (const q of cells) { const x = (q % GW) * CELL + 2, y = ((q / GW) | 0) * CELL + 2; if ((L[2] - L[0]) * (y - L[1]) - (L[3] - L[1]) * (x - L[0]) > 0) s1++; }
        if (s1 < area * 0.2 || s1 > area * 0.8) continue;
        lines.push(L); angs.push(a); found = true;
      }
      ok = found;
    }
    if (!ok) continue;
    const fm = cut(m, lines), { lab, list } = comps(fm);
    const usable = list.map((cells, id) => ({ id, cells })).filter((c) => c.cells.length >= 260);
    if (usable.length < K + 1) continue;
    const side = (x, y) => lines.reduce((s, L) => s + ((L[2] - L[0]) * (y - L[1]) - (L[3] - L[1]) * (x - L[0]) > 0 ? 1 : 0), 0) % 2;
    const predPar = r() < 0.5 ? 0 : 1;
    for (const u of usable) { const k = u.cells[(u.cells.length / 2) | 0]; u.team = side((k % GW) * CELL + 2, ((k / GW) | 0) * CELL + 2) === predPar ? 'pred' : 'prey'; }
    if (!usable.some((u) => u.team === 'pred') || !usable.some((u) => u.team === 'prey')) continue;
    // free spots: 16 px of land all around
    const spot = (k) => { const i = k % GW, j = (k / GW) | 0; for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { if (a * a + b * b > 17) continue; const ii = i + a, jj = j + b; if (ii < 0 || jj < 0 || ii >= GW || jj >= GH || !fm[jj * GW + ii]) return false; } return true; };
    const placed = [], rocks = [];
    const free = (x, y, d) => placed.every((p) => Math.hypot(p[1] - x, p[2] - y) >= d) && rocks.every((p) => Math.hypot(p[0] - x, p[1] - y) >= d + p[2] - 8);
    const place = (u, t) => { for (let tries = 0; tries < 200; tries++) { const k = u.cells[Math.floor(r() * u.cells.length)]; if (!spot(k)) continue; const x = (k % GW) * CELL + 2, y = ((k / GW) | 0) * CELL + 2; if (!free(x, y, 30)) continue; placed.push([t, x, y, 0]); return true; } return false; };
    const predT = () => (foxes && r() < 0.5 ? 'f' : 'w');
    const preyT = () => (foxes ? 'lbc' : 'lb')[Math.floor(r() * (foxes ? 3 : 2))];
    for (const u of usable) if (!place(u, u.team === 'pred' ? predT() : preyT())) ok = false;
    for (let n = placed.length; n < target && ok; n++) {
      const u = usable[Math.floor(r() * usable.length)];
      place(u, u.team === 'pred' ? predT() : preyT());
    }
    if (!ok || placed.length < Math.min(target, usable.length + 1)) continue;
    // harmless neighbours: prey that the predators on their piece don't eat
    for (let d = 0; d < decoys; d++) {
      const u = usable.filter((q) => q.team === 'pred')[Math.floor(r() * 9) % usable.filter((q) => q.team === 'pred').length];
      const ts = placed.filter((p) => lab[cellOf(p[1], p[2])] === u.id).map((p) => p[0]);
      const safe = [...'lbc'].filter((q) => (foxes || q !== 'c') && ts.every((p) => !EATS[p] || !EATS[p].includes(q)));
      if (safe.length) place(u, safe[Math.floor(r() * safe.length)]);
    }
    if (mixed(placed, fm)) continue;
    // every hidden cut must matter
    if (lines.some((_, k) => !mixed(placed, cut(m, lines.filter((__, q) => q !== k))))) continue;
    // rocks stay clear of the hidden cuts and the animals
    for (let n = 0; n < nRocks; n++) {
      for (let tries = 0; tries < 300; tries++) {
        const u = usable[Math.floor(r() * usable.length)], k = u.cells[Math.floor(r() * u.cells.length)];
        if (!spot(k)) continue;
        const x = (k % GW) * CELL + 2, y = ((k / GW) | 0) * CELL + 2, rr = 10 + Math.round(r() * 6);
        if (!free(x, y, 26 + rr)) continue;
        if (lines.some((L) => segDist(x, y, L) < rr + HALF + 8)) continue;
        rocks.push([x, y, rr]); break;
      }
    }
    // wanderers
    const preds = placed.filter((p) => PRED.includes(p[0]));
    for (let n = 0; n < walkers && n < placed.length; n++) { const pool = n < preds.length ? preds : placed; const p = pool[n % pool.length]; p[3] = 1; }
    out = { blobs, lines, animals: placed, rocks, k: K, cuts: K + (lv <= 8 ? 1 : 0) };
  }
  levels.push(out);
  const cnt = (t) => out.animals.filter((a) => a[0] === t).length;
  console.log(lv, 'cuts', out.k, 'animals', out.animals.length, 'w' + cnt('w'), 'f' + cnt('f'), 'l' + cnt('l'), 'b' + cnt('b'), 'c' + cnt('c'), 'rocks', out.rocks.length, 'walk', out.animals.filter((a) => a[3]).length, 'blobs', out.blobs.length);
}
writeFileSync(new URL('../public/snip-island/levels.js', import.meta.url), '// Generated by scripts/gen-snip-levels.mjs\nwindow.SNIP_LEVELS = ' + JSON.stringify(levels) + ';\n');
