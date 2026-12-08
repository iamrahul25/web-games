// Generates public/cable-fix/levels.js. Every level is solved by a grid router
// (so it is guaranteed solvable) and its solution is stored for hints.
import { createRequire } from 'module';
import { writeFileSync, readFileSync, existsSync } from 'fs';
const require = createRequire(import.meta.url);
const G = require('../public/cable-fix/geo.js');
const { W, H, WD, PCL, OM } = G;

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = (r, a) => { for (let i = a.length - 1; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- cable layouts ----------
const T = {
  diag: [[105, 395, 135], [255, 165, -45]],
  diagM: [[255, 395, 45], [105, 165, -135]],
  horiz: [[78, 280, 180], [282, 280, 0]],
  vert: [[180, 118, -90], [180, 442, 90]],
  U: [[84, 420, 90], [276, 420, 90]],
  Ucap: [[84, 140, -90], [276, 140, -90]],
  L: [[86, 410, 180], [255, 128, -90]],
  side: [[72, 150, 180], [288, 410, 0]],
  tri: [[180, 440, 90], [92, 140, -135], [268, 140, -45]],
  tri2: [[76, 280, 180], [270, 128, -45], [270, 432, 45]],
  tri3: [[180, 118, -90], [92, 425, 135], [268, 425, 45]],
  quad: [[92, 138, -135], [268, 138, -45], [92, 422, 135], [268, 422, 45]],
  quad2: [[62, 280, 180], [298, 280, 0], [180, 84, -90], [180, 476, 90]],
};

function slots(n) {
  if (n <= 4) { const rr = [0, 0, 18, 21, 25][n]; return { R: rr + 32, s: [...Array(n)].map((_, i) => [rr, (i * 360) / n]) }; }
  const rr = 34; return { R: 66, s: [[0, 0], ...[...Array(n - 1)].map((_, i) => [rr, (i * 360) / (n - 1)])] };
}

function makeCable(x, y, ang, n, rot) {
  const a = (ang * Math.PI) / 180, sl = slots(n);
  const c = { x, y, dx: +Math.cos(a).toFixed(4), dy: +Math.sin(a).toFixed(4), R: sl.R, slots: [] };
  for (const [rr, th] of sl.s) { const t = ((th + rot) * Math.PI) / 180; c.slots.push([+(x + rr * Math.cos(t)).toFixed(1), +(y + rr * Math.sin(t)).toFixed(1)]); }
  return c;
}

function buildLevel(spec, seed) {
  const r = rng(seed);
  const tpl = T[spec.t];
  const counts = spec.n;
  const cables = tpl.map(([x, y, a], i) => makeCable(x + (r() - 0.5) * 18, y + (r() - 0.5) * 18, a + (r() - 0.5) * 14, counts[i], r() * 360));
  // assign colours to slots: each colour on two different cables
  const k = spec.k;
  let pins;
  for (let tries = 0; tries < 200; tries++) {
    const pool = [];
    cables.forEach((c, ci) => c.slots.forEach((s) => pool.push({ x: s[0], y: s[1], cab: ci })));
    shuffle(r, pool);
    if (cables.length === 2) {
      const a = pool.filter((p) => p.cab === 0), b = pool.filter((p) => p.cab === 1);
      if (r() < 0.8) {
        // ring order on B mirrors A, rotated by a random offset (forces some wires round the back)
        const ang = (p, c) => Math.atan2(p.y - c.y, p.x - c.x);
        const cA = cables[0], cB = cables[1];
        const ctr = (arr, c) => arr.find((p) => Math.hypot(p.x - c.x, p.y - c.y) < 2);
        const zA = ctr(a, cA), zB = ctr(b, cB);
        const ra = a.filter((p) => p !== zA).sort((p, q) => ang(p, cA) - ang(q, cA));
        const rb = b.filter((p) => p !== zB).sort((p, q) => ang(p, cB) - ang(q, cB));
        const m = ra.length, off = (r() * m) | 0, sg = r() < 0.5 ? 1 : -1;
        ra.forEach((p, i) => (p.c = i));
        rb.forEach((p, i) => (p.c = (((sg * i + off) % m) + m) % m));
        if (zA) { zA.c = m; zB.c = m; if (r() < 0.4) { const sw = rb[(r() * m) | 0]; [sw.c, zB.c] = [zB.c, sw.c]; } }
      } else { a.forEach((p, i) => (p.c = i)); b.forEach((p, i) => (p.c = i)); }
      pins = [...a, ...b];
      // forbid the trivial mirror image (every colour at the same angle)
      break;
    }
    // multi-cable: greedily pair slots from different cables
    const left = pool.slice(); let ok = true, col = 0; pins = [];
    while (left.length) {
      left.sort((p, q) => left.filter((z) => z.cab === q.cab).length - left.filter((z) => z.cab === p.cab).length);
      const p = left.shift();
      const j = left.findIndex((q) => q.cab !== p.cab);
      if (j < 0) { ok = false; break; }
      const q = left.splice(j, 1)[0];
      p.c = q.c = col++; pins.push(p, q);
    }
    if (ok) break;
  }
  const L = { cables: cables.map(({ x, y, dx, dy, R }) => ({ x: +x.toFixed(1), y: +y.toFixed(1), dx, dy, R })), pins, obs: [], locked: [] };
  // obstacles
  let guard = 0;
  while (L.obs.length < (spec.o || 0) && guard++ < 400) {
    const circ = r() < 0.5;
    const o = circ ? { t: 'c', x: 40 + r() * 280, y: 60 + r() * 440, r: 13 + r() * 9 } : (() => { const hor = r() < 0.5, w = hor ? 50 + r() * 50 : 18 + r() * 6, h = hor ? 18 + r() * 6 : 50 + r() * 50; return { t: 'r', x: 30 + r() * (300 - w), y: 50 + r() * (460 - h), w, h }; })();
    for (const kk of ['x', 'y', 'r', 'w', 'h']) if (o[kk] != null) o[kk] = +o[kk].toFixed(1);
    const cx = o.t === 'c' ? o.x : o.x + o.w / 2, cy = o.t === 'c' ? o.y : o.y + o.h / 2;
    const rad = o.t === 'c' ? o.r : Math.hypot(o.w, o.h) / 2;
    let bad = false;
    for (const c of L.cables) {
      if (Math.hypot(cx - c.x, cy - c.y) < c.R + rad + 26) bad = true;
      // stay clear of the cable body
      for (let s = 0; s < 1000 && !bad; s += 8) { const px = c.x + c.dx * s, py = c.y + c.dy * s; if (px < -60 || py < -60 || px > W + 60 || py > H + 60) break; if (Math.hypot(cx - px, cy - py) < c.R + rad + 22) bad = true; }
    }
    for (const q of L.obs) { const qx = q.t === 'c' ? q.x : q.x + q.w / 2, qy = q.t === 'c' ? q.y : q.y + q.h / 2, qr = q.t === 'c' ? q.r : Math.hypot(q.w, q.h) / 2; if (Math.hypot(cx - qx, cy - qy) < rad + qr + 40) bad = true; }
    if (!bad) L.obs.push(o);
  }
  for (let i = 0; i < L.cables.length; i++) for (let j = i + 1; j < L.cables.length; j++) { const a = L.cables[i], b = L.cables[j]; if (Math.hypot(a.x - b.x, a.y - b.y) < a.R + b.R + 30) return null; }
  for (const c of L.cables) if (c.x - c.R < 8 && c.dx > -0.5 || c.x + c.R > W - 8 && c.dx < 0.5 || c.y - c.R < 8 && c.dy > -0.5 || c.y + c.R > H - 8 && c.dy < 0.5) return null;
  L.k = k;
  return L;
}

// ---------- grid router ----------
const S = 5, NX = W / S + 1, NY = H / S + 1;    // routing nodes at (5i, 5j)
const F = 5, FX = W / F + 1, FY = H / F + 1;    // fine sample grid
const SL = 0.6;                                  // safety slack

function prep(L) {
  const stat = [];
  for (let c = 0; c < L.k; c++) {
    const m = new Uint8Array(FX * FY);
    for (let j = 0; j < FY; j++) for (let i = 0; i < FX; i++) m[j * FX + i] = G.staticFree(L, i * F, j * F, c, SL) ? 1 : 0;
    stat.push(m);
  }
  return stat;
}

function markWire(block, pts) {
  for (let s = 1; s < pts.length; s++) {
    const [ax, ay] = pts[s - 1], [bx, by] = pts[s];
    const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - 12) / F)), x1 = Math.min(FX - 1, Math.ceil((Math.max(ax, bx) + 12) / F));
    const y0 = Math.max(0, Math.floor((Math.min(ay, by) - 12) / F)), y1 = Math.min(FY - 1, Math.ceil((Math.max(ay, by) + 12) / F));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (G.segD(i * F, j * F, ax, ay, bx, by) < WD + SL) block[j * FX + i] = 1;
  }
}

class Heap { constructor() { this.a = []; } push(k, v) { const a = this.a; a.push([k, v]); let i = a.length - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } } pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, rr = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (rr < a.length && a[rr][0] < a[m][0]) m = rr; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; } get size() { return this.a.length; } }

const fi = (x, y) => Math.round(y / F) * FX + Math.round(x / F);
function freeAt(st, block, x, y) { const k = fi(x, y); return st[k] && !block[k]; }
function segFree(L, st, block, ax, ay, bx, by, col, wires) {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 2));
  for (let s = 0; s <= n; s++) {
    const x = ax + ((bx - ax) * s) / n, y = ay + ((by - ay) * s) / n;
    if (!G.staticFree(L, x, y, col, SL)) return false;
    for (const w of wires) if (G.polyD(x, y, w) < WD + SL) return false;
  }
  return true;
}

function route(L, st, block, col, wires, pen, jit) {
  const ps = L.pins.filter((p) => p.c === col), [A, B] = ps;
  const near = (p) => { const out = []; const ci = Math.round(p.x / S), cj = Math.round(p.y / S); for (let j = cj - 3; j <= cj + 3; j++) for (let i = ci - 3; i <= ci + 3; i++) { if (i < 0 || j < 0 || i >= NX || j >= NY) continue; const x = i * S, y = j * S, d = Math.hypot(x - p.x, y - p.y); if (d > 12) continue; if (!freeAt(st, block, x, y)) continue; if (!segFree(L, st, block, p.x, p.y, x, y, col, wires)) continue; out.push([j * NX + i, d]); } return out; };
  const sA = near(A), sB = new Map(near(B));
  if (!sA.length || !sB.size) return null;
  const dist = new Float64Array(NX * NY).fill(Infinity), prev = new Int32Array(NX * NY).fill(-1);
  const h = new Heap();
  for (const [n, d] of sA) { dist[n] = d / S; h.push(d / S, n); }
  let end = -1;
  while (h.size) {
    const [d, n] = h.pop();
    if (d > dist[n]) continue;
    if (sB.has(n)) { end = n; break; }
    const i = n % NX, j = (n / NX) | 0, x = i * S, y = j * S;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NY) continue;
      const m = jj * NX + ii, nx = ii * S, ny = jj * S;
      if (!freeAt(st, block, nx, ny)) continue;
      if (di && dj && (!freeAt(st, block, nx, y) || !freeAt(st, block, x, ny))) continue;
      const c = d + (di && dj ? 1.4142 : 1) + (pen ? pen[m] : 0) + (jit ? jit[m] : 0);
      if (c < dist[m]) { dist[m] = c; prev[m] = n; h.push(c, m); }
    }
  }
  if (end < 0) return null;
  const nodes = []; for (let n = end; n >= 0; n = prev[n]) nodes.push(n);
  nodes.reverse();
  const pts = [[A.x, A.y], ...nodes.map((n) => [(n % NX) * S, ((n / NX) | 0) * S]), [B.x, B.y]];
  // simplify collinear points
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) { const a = out[out.length - 1], b = pts[i], c = pts[i + 1]; if (Math.abs((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0])) > 1e-6) out.push(b); }
  out.push(pts[pts.length - 1]);
  return out;
}

function attempt(L, st, order, opt, r) {
  const block = new Uint8Array(FX * FY);
  const wires = [], sol = {};
  for (const lk of L.locked) { markWire(block, lk.p); wires.push(lk.p); sol[lk.c] = lk.p; }
  const done = new Set(L.locked.map((l) => l.c));
  for (const col of order) {
    if (done.has(col)) continue;
    let pen = null, jit = null;
    if (opt) {
      pen = new Float32Array(NX * NY);
      for (const p of L.pins) if (p.c !== col && !done.has(p.c)) { const ci = Math.round(p.x / S), cj = Math.round(p.y / S); for (let j = cj - 5; j <= cj + 5; j++) for (let i = ci - 5; i <= ci + 5; i++) if (i >= 0 && j >= 0 && i < NX && j < NY) pen[j * NX + i] += opt.pen / 2; }
      jit = new Float32Array(NX * NY).map(() => r() * opt.jit / 2);
    }
    const p = route(L, st[col], block, col, wires, pen, jit);
    if (!p) return { fail: col };
    markWire(block, p); wires.push(p); sol[col] = p; done.add(col);
  }
  return { sol };
}

function solve(L, st, r, maxA = 90) {
  let order = shuffle(r, [...Array(L.k).keys()]);
  for (let a = 0; a < maxA; a++) {
    const res = attempt(L, st, order, a ? { pen: 0.8 + r() * 2.5, jit: r() * 1.2 } : null, r);
    if (process.env.DBG && a < 5) console.log("fail", res.fail, order);
    if (res.sol) return { sol: res.sol, tries: a + 1 };
    order = [res.fail, ...order.filter((c) => c !== res.fail)];
    if (a % 6 === 5) order = shuffle(r, order);
  }
  return null;
}

function naive(L, st, r, n = 12) {
  let fail = 0;
  for (let i = 0; i < n; i++) if (!attempt(L, st, shuffle(r, [...Array(L.k).keys()]), null, r).sol) fail++;
  return fail / n;
}

// ---------- level plan ----------
const PLAN0 = [
  { t: 'diag', k: 4 },
  { t: 'diagM', k: 4 }, { t: 'horiz', k: 4 }, { t: 'U', k: 4 }, { t: 'vert', k: 4, o: 1 },
  { t: 'diag', k: 5 }, { t: 'L', k: 5 }, { t: 'side', k: 5, o: 1 }, { t: 'tri', k: 4, n: [4, 2, 2] },
  { t: 'U', k: 5, o: 1 }, { t: 'horiz', k: 5, lk: 1 }, { t: 'diagM', k: 6 }, { t: 'tri2', k: 5, n: [5, 3, 2] },
  { t: 'vert', k: 6, o: 2 }, { t: 'quad', k: 4, n: [2, 2, 2, 2] }, { t: 'Ucap', k: 6, lk: 1 }, { t: 'tri3', k: 6, n: [6, 3, 3] },
  { t: 'diag', k: 6, o: 2, lk: 1 }, { t: 'quad2', k: 5, n: [3, 3, 2, 2] }, { t: 'diagM', k: 7 }, { t: 'tri', k: 6, n: [6, 3, 3], o: 1 },
  { t: 'U', k: 7, lk: 1 }, { t: 'quad', k: 6, n: [3, 3, 3, 3] }, { t: 'horiz', k: 7, o: 2 }, { t: 'tri2', k: 7, n: [7, 4, 3] },
  { t: 'L', k: 7, o: 1, lk: 1 }, { t: 'quad2', k: 6, n: [3, 3, 3, 3], o: 1 }, { t: 'diagM', k: 7, o: 2, lk: 1 }, { t: 'tri3', k: 7, n: [7, 4, 3], lk: 1 },
  { t: 'quad', k: 7, n: [4, 4, 3, 3] }, { t: 'vert', k: 7, o: 3 }, { t: 'tri', k: 7, n: [7, 4, 3], o: 2 }, { t: 'quad2', k: 7, n: [4, 4, 3, 3], lk: 1 },
  { t: 'U', k: 7, o: 2, lk: 2 }, { t: 'quad', k: 8, n: [4, 4, 4, 4] }, { t: 'tri2', k: 7, n: [7, 4, 3], o: 2, lk: 1 }, { t: 'quad2', k: 8, n: [4, 4, 4, 4] },
  { t: 'diag', k: 7, o: 3, lk: 2 }, { t: 'quad', k: 8, n: [4, 4, 4, 4], o: 2 }, { t: 'quad2', k: 8, n: [4, 4, 4, 4], o: 2, lk: 1 },
];

function fixedLevel() {
  // the classic "broken cable": 4 colours, one wire must go the long way round
  const mk = (x, y, ang, pins) => { const a = (ang * Math.PI) / 180; return { cab: { x, y, dx: +Math.cos(a).toFixed(4), dy: +Math.sin(a).toFixed(4), R: 54 }, pins: pins.map(([rr, th, c]) => ({ x: +(x + rr * Math.cos((th * Math.PI) / 180)).toFixed(1), y: +(y + rr * Math.sin((th * Math.PI) / 180)).toFixed(1), c })) }; };
  const A = mk(105, 395, 135, [[30, -120, 1], [0, 0, 3], [30, 0, 2], [30, 120, 0]]);
  const B = mk(255, 165, -45, [[30, 180, 2], [30, -60, 0], [0, 0, 3], [30, 60, 1]]);
  return { cables: [A.cab, B.cab], pins: [...A.pins.map((p) => ({ ...p, cab: 0 })), ...B.pins.map((p) => ({ ...p, cab: 1 }))], obs: [], locked: [], k: 4 };
}

const PLAN = process.env.ONLY ? [PLAN0[+process.env.ONLY - 1]] : PLAN0;
const plen = (p) => p.reduce((q, v, i) => (i ? q + Math.hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1]) : 0), 0);
const out = [];
const t0 = Date.now();
const CACHE = process.env.CACHE;
const cache = CACHE && existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};
const SIB = { 2: ['diag', 'diagM', 'horiz', 'vert', 'U'], 3: ['tri', 'tri2', 'tri3'], 4: ['quad', 'quad2'] };
for (let li = 0; li < PLAN.length; li++) {
  if (cache[li + 1] && !process.env.ONLY) { out.push(cache[li + 1]); console.log(`L${li + 1} cached`); continue; }
  let spec = PLAN[li]; const lvl = li + 1;
  const target = Math.min(0.85, 0.2 + lvl * 0.018);
  let best = null;
  const cands = spec.fixed ? 1 : +(process.env.CANDS || 14);
  for (let c = 0; c < cands || (!best && c < 120); c++) {
    const seed = lvl * 1000 + c * 7 + 3;
    const L = spec.fixed ? fixedLevel() : buildLevel({ ...spec, n: spec.n || [spec.k, spec.k] }, seed);
    if (!L) { if (process.env.DBG2) console.log("layout reject", c); continue; }
    const r = rng(seed ^ 0x9e37);
    const st = prep(L);
    const s = solve(L, st, r);
    if (!s) { if (process.env.DBG2) console.log("unsolved", c); continue; }
    const f = naive(L, st, r);
    const len = Object.values(s.sol).reduce((a, p) => a + p.reduce((q, v, i) => (i ? q + Math.hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1]) : 0), 0), 0);
    const ratio = Math.max(...Object.values(s.sol).map((p) => plen(p) / Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1])));
    const score = -Math.abs(f - target) * 3 + len / 3000 + Math.min(ratio, 2.6) * 1.5;
    if (!best || score > best.score) best = { L, sol: s.sol, f, score, st, r };
  }
  if (!best) {
    // fall back to a sibling layout with the same number of cables
    const alts = SIB[T[spec.t].length].filter((t) => t !== spec.t);
    for (const t of alts) {
      for (let c = 0; c < 60 && !best; c++) {
        const seed = lvl * 7777 + c * 13 + 1;
        const L = buildLevel({ ...spec, t, n: spec.n || [spec.k, spec.k] }, seed);
        if (!L) continue;
        const r = rng(seed ^ 0x9e37), st = prep(L), s2 = solve(L, st, r);
        if (s2) { best = { L, sol: s2.sol, f: naive(L, st, r), score: 0 }; spec = { ...spec, t }; }
      }
      if (best) break;
    }
  }
  if (!best) throw new Error('no solvable candidate for level ' + lvl);
  const { L } = best;
  // lock the longest solution wires
  if (spec.lk) {
    // clip fairly direct wires in place, never the detour that is the heart of the puzzle
    const rat = (p) => plen(p) / Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]);
    const lens = Object.entries(best.sol).map(([c, p]) => [+c, plen(p) / Math.pow(rat(p), 3)]).sort((a, b) => b[1] - a[1]);
    for (let i = 0; i < spec.lk; i++) L.locked.push({ c: lens[i][0], p: best.sol[lens[i][0]] });
  }
  delete L.k;
  out.push({ ...L, k: spec.fixed ? 4 : spec.k, sol: best.sol });
  if (CACHE) { cache[lvl] = out[out.length - 1]; writeFileSync(CACHE, JSON.stringify(cache)); }
  console.log(`L${lvl} ${spec.t || 'fixed'} k=${spec.k || 4} naiveFail=${best.f.toFixed(2)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
}
writeFileSync(new URL('../public/cable-fix/levels.js', import.meta.url), '// generated by scripts/gen-cable-levels.mjs\nwindow.CABLE_LEVELS = ' + JSON.stringify(out) + ';\n');
