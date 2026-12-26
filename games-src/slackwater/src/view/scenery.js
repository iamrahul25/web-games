// Everything around the board that cannot be touched. Grown from the board's own
// shape: tall things where nothing is hidden, broken things in front.
import * as THREE from 'three';
import { Geo, STONE, facet, veil, rng, outline, ring } from './facet.js';
import { C, mix, mul, hex } from './palette.js';
import { tube } from './creatures.js';
import { H, BOTTOM } from './stone.js';

const TWO = facet({ side: THREE.DoubleSide });
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
const put = (g, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) => g.at(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), new THREE.Vector3(s, s, s)));

// --- things ---------------------------------------------------------------
function pillar(g, R, W, x, z, lo, hi, w, col = W.stone2, broken = true) {
  const a = w / 2, sx = x + (R() - 0.5) * 0.12, sz = z + (R() - 0.5) * 0.12;
  let y = lo;
  const tones = { top: mul(W.stone, 0.98), x: col, z: col };
  while (y < hi - 0.05) {
    const h = Math.min(hi - y, 0.7 + R() * 1.6), k = a * (0.94 + R() * 0.1), t = 0.93 + R() * 0.12;
    g.box(sx - k, y, sz - k, sx + k, y + h, sz + k, { top: tones.top, x: mul(col, t), z: mul(col, t) });
    y += h;
  }
  if (R() < 0.5) g.box(sx - a * 1.16, hi, sz - a * 1.16, sx + a * 1.16, hi + 0.14, sz + a * 1.16, tones);
  if (broken && R() < 0.6) g.prism(outline(5, a * 0.7, sx + a * 0.2, sz - a * 0.1, R() * 3), hi, hi + 0.16 + R() * 0.35, tones.top, { s: 0.6, side: col, tilt: (R() - 0.5) * 0.8 });
}
function rock(g, R, W, x, z, lo, hi, w, col = W.rock) {
  const n = 5 + Math.floor(R() * 2);
  g.prism(outline(n, w * 0.62, x, z, R() * 3), lo, hi, mix(col, W.stone, 0.25), { s: 0.7 + R() * 0.2, side: col, tilt: (R() - 0.5) * 0.4 });
  if (R() < 0.7) g.prism(outline(5, w * 0.4, x + (R() - 0.5) * w, z + (R() - 0.5) * w, R() * 3), lo, lo + (hi - lo) * 0 + hi - 0.25 - R() * 0.5, mix(col, W.stone, 0.15), { s: 0.75, side: mul(col, 0.94), tilt: (R() - 0.5) * 0.5 });
}
function leafFan(g, R, W, x, y, z, s, n = 9, col = W.leaf) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + R() * 0.5, len = s * (0.75 + R() * 0.5), up = s * (0.3 + R() * 0.45), w = s * 0.13;
    const c = Math.cos(a), q = Math.sin(a), k = mul(R() < 0.35 ? W.leaf2 : col, 0.88 + R() * 0.24);
    const p = [[0, 0, 0], [len * 0.45, up, 0], [len * 0.85, up * 0.75, 0], [len * 1.1, up * 0.1, 0]].map(([r, h]) => [x + c * r, y + h, z + q * r]);
    const o = [-q * w, 0, c * w];
    const L = (v, k2) => [v[0] + o[0] * k2, v[1], v[2] + o[2] * k2], mid = (v) => [v[0], v[1] - w * 0.35, v[2]];
    g.poly([p[0], L(p[1], 1), L(p[2], 0.8), p[3], mid(p[2]), mid(p[1])], k);
    g.poly([p[0], mid(p[1]), mid(p[2]), p[3], L(p[2], -0.8), L(p[1], -1)], mul(k, 0.84));
  }
}
function vine(g, R, W, x, y, z, len, col = W.wood) {
  const p = []; const n = 6; let dx = (R() - 0.5) * 0.3, dz = (R() - 0.5) * 0.3;
  for (let i = 0; i <= n; i++) p.push([x + dx * i + Math.sin(i * 1.3) * 0.08, y - (len * i) / n, z + dz * i + Math.cos(i * 1.7) * 0.08]);
  tube(g, p, p.map((_, i) => 0.045 - i * 0.004), 5, col);
}
function trunk(g, R, W, x, z, lo, hi, r, col = W.wood) {
  const p = [], n = 7, bx = (R() - 0.5) * 2.2, bz = (R() - 0.5) * 1.2, ph = R() * 6;
  for (let i = 0; i <= n; i++) { const t = i / n; p.push([x + bx * t * t + Math.sin(ph + t * 5) * 0.25, lo + (hi - lo) * t, z + bz * t * t + Math.cos(ph + t * 4) * 0.25]); }
  tube(g, p, p.map((_, i) => r * (1.35 - 0.7 * (i / n))), 7, p.map((_, i) => mul(col, 0.92 + (i % 2) * 0.12)));
  for (let k = 0; k < 2; k++) { const i = 3 + Math.floor(R() * 3), a = R() * 6.28, q = p[i]; tube(g, [q, [q[0] + Math.cos(a) * 0.7, q[1] + 0.35, q[2] + Math.sin(a) * 0.7], [q[0] + Math.cos(a) * 1.5, q[1] + 0.3 + R() * 0.8, q[2] + Math.sin(a) * 1.5]], [r * 0.5, r * 0.35, r * 0.12], 5, col); }
}
function shelves(g, R, W, x, y, z, s) {
  for (let i = 0; i < 6; i++) { const a = R() * 6.28, r = s * (0.18 + R() * 0.2), cx = x + Math.cos(a) * s * 0.35 * i * 0.35, cz = z + Math.sin(a) * s * 0.35 * i * 0.35, h = y + i * 0.09 * s + R() * 0.05; g.prism(outline(8, r * 0.45, cx, cz, R()), h - 0.13 * s, h, mul(W.leaf, 0.95 + R() * 0.12), { s: 2.2, side: W.leaf2 }); }
}
function arch(g, W, x, z, lo, hi, span, w, col, along = 'z') {
  const n = 7, r = span / 2, T = (a, b) => (along === 'z' ? [x + b, z + a] : [x + a, z + b]);
  const box = (a0, a1, y0, y1) => { const p = T(a0, -w / 2), q = T(a1, w / 2); g.box(Math.min(p[0], q[0]), y0, Math.min(p[1], q[1]), Math.max(p[0], q[0]), y1, Math.max(p[1], q[1]), { top: mul(W.stone, 0.95), x: col, z: col }); };
  box(-r - w, -r, lo, hi); box(r, r + w, lo, hi); box(-r - w * 1.3, r + w * 1.3, hi, hi + w * 0.8);
  for (let i = 0; i < n; i++) { const t0 = -r + (span * i) / n, t1 = -r + (span * (i + 1)) / n, m = (t0 + t1) / 2; box(t0, t1, hi - (r - Math.sqrt(Math.max(0, r * r - m * m))) * 0.8, hi); }
}
function tower(g, R, W, x, z, lo, hi, w, col) {
  pillar(g, R, W, x, z, lo, hi, w, col, false);
  const o = outline(4, w * 0.92, x, z, Math.PI / 4);
  g.prism(o, hi, hi + w * 1.7, mix(W.wood, W.leaf, 0.35), { s: 0.03 });
  for (const s of [0.18, 0.55]) { const y = hi - w * (0.9 + s * 2); g.poly([[x + w / 2 + 0.02, y, z + 0.13 * w], [x + w / 2 + 0.02, y, z - 0.13 * w], [x + w / 2 + 0.02, y + 0.5 * w, z - 0.13 * w], [x + w / 2 + 0.02, y + 0.68 * w, z], [x + w / 2 + 0.02, y + 0.5 * w, z + 0.13 * w]], mul(W.wood, 0.9)); g.poly([[x - 0.13 * w, y, z + w / 2 + 0.02], [x + 0.13 * w, y, z + w / 2 + 0.02], [x + 0.13 * w, y + 0.5 * w, z + w / 2 + 0.02], [x, y + 0.68 * w, z + w / 2 + 0.02], [x - 0.13 * w, y + 0.5 * w, z + w / 2 + 0.02]], W.wood); }
}
function crystal(g, R, x, y, z, s, col) { for (let i = 0; i < 5; i++) { put(g, x + (R() - 0.5) * s * 0.7, y - 0.05, z + (R() - 0.5) * s * 0.7, R() * 3, 1, (R() - 0.5) * 0.9, (R() - 0.5) * 0.9); const r = s * (0.07 + R() * 0.08), h = s * (0.35 + R() * 0.7); const o = outline(5, r); g.prism(o, 0, h, mul(col, 0.95 + R() * 0.1)); g.prism(o, h, h + r * 2, mul(col, 1.05), { s: 0.02 }); } g.at(null); }
function links(g, R, col, x, y, z, n, s, dir) {
  for (let i = 0; i < n; i++) {
    const p = [x + dir[0] * i * s * 1.25, y + dir[1] * i * s * 1.25, z + dir[2] * i * s * 1.25];
    const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...dir), new THREE.Vector3(), new THREE.Vector3(0.01, 1, 0)); const t = new THREE.Matrix4().makeRotationZ(i % 2 ? Math.PI / 2 : 0); m.multiply(t).setPosition(...p); g.at(m);
    const k = 8, a = (r, l, w) => Array.from({ length: k }, (_, j) => { const q = (j / k) * 6.283; return [w, Math.cos(q) * r, Math.sin(q) * l]; });
    const A = a(s * 0.45, s * 0.85, -s * 0.13), B = a(s * 0.45, s * 0.85, s * 0.13), D = a(s * 0.22, s * 0.6, s * 0.13), F = a(s * 0.22, s * 0.6, -s * 0.13);
    for (let j = 0; j < k; j++) { const q = (j + 1) % k; g.poly([A[j], A[q], B[q], B[j]], mul(col, 1.15)); g.poly([B[j], B[q], D[q], D[j]], col); g.poly([D[j], D[q], F[q], F[j]], mul(col, 0.7)); g.poly([F[j], F[q], A[q], A[j]], mul(col, 0.9)); }
  }
  g.at(null);
}
function bellShape(g, x, y, z, s, col, rope) { g.at(null); g.skin([ring(9, s, s, y, x, z), ring(9, s * 0.7, s * 0.7, y + s * 0.6, x, z), ring(9, s * 0.58, s * 0.58, y + s * 1.5, x, z), ring(9, s * 0.2, s * 0.2, y + s * 2, x, z)], col, { cols: [mul(col, 0.8), col, mul(col, 1.1)] }); g.box(x - 0.02, y + s * 2, z - 0.02, x + 0.02, y + s * 2 + rope, z + 0.02, mul(col, 0.6)); }

// --- the set for one board --------------------------------------------------
export function dress(L, stone, W, world, seed, bounds) {
  const R = rng(seed * 7 + 3), near = new Geo(), soft = new Geo(), far = new Geo();
  const { busy, nodes } = bounds; // busy: "x,y" that any platform may visit. nodes: [x,y,z]
  const x0 = Math.floor(bounds.x0), x1 = Math.ceil(bounds.x1), y0 = Math.floor(bounds.y0), y1 = Math.ceil(bounds.y1);
  // how tall may something at x,y be without covering a node behind it?
  const cap = (x, y) => {
    let c = Infinity;
    for (const [nx, ny, nz] of nodes) {
      const a = x - nx, b = y - ny;
      if (a < -0.4 || b < -0.4 || Math.abs(a - b) > 1.3) continue;
      c = Math.min(c, nz * H + Math.min(a, b) * 0.95 - 0.35);
    }
    return c;
  };
  const localZ = (x, y) => { let best = 0, d = 99; for (const [nx, ny, nz] of nodes) { const q = Math.abs(nx - x) + Math.abs(ny - y); if (q < d) { d = q; best = nz; } } return [best * H, d]; };

  const spots = [];
  for (let y = y0 - 3; y <= y1 + 3; y++) for (let x = x0 - 3; x <= x1 + 3; x++) {
    if (busy.has(x + ',' + y)) continue;
    const c = cap(x, y), [z, d] = localZ(x, y);
    spots.push({ x, y, c, z, d, back: c === Infinity });
  }
  // haze grows with distance, so the board always stands clear of its surroundings
  const veilOf = (d, back) => Math.min(0.72, Math.max(0, d - 1) * (back ? 0.2 : 0.12) + (back ? 0.05 : 0));
  const tallOnes = []; // keep tall ruins apart
  for (const s of spots) {
    const { x, y, c, z, d, back } = s;
    let r = R();
    s.top = back ? z + 0.4 : Math.min(c, z - 0.4);
    if (d > 4) continue;
    r *= d <= 1 ? 1 : d === 2 ? 1.6 : 2.4;
    near.haze = veilOf(d, back);
    const free = tallOnes.every(([a, b]) => Math.abs(a - x) + Math.abs(b - y) > 2);
    if (back) {
      if (r < 0.3 && free) { pillar(near, R, W, x, y, BOTTOM, z + 0.9 + R() * 2.3, 0.42 + R() * 0.34, R() < 0.5 ? W.stone2 : mix(W.stone2, W.rock, 0.45)); tallOnes.push([x, y]); }
      else if (r < 0.62) rock(near, R, W, x, y, BOTTOM, z - 0.5 + R() * 0.75, 0.8 + R() * 0.5);
      else if (r < 0.84) { const w = 0.5 + R() * 0.4; pillar(near, R, W, x + (R() - 0.5) * 0.3, y + (R() - 0.5) * 0.3, BOTTOM, z - 0.3 + R() * 0.7, w, W.stone2); }
    } else {
      const top = Math.min(c, z - 0.35 - R() * 2.2);
      if (top < BOTTOM + 2) continue;
      if (r < 0.26) rock(near, R, W, x, y, BOTTOM, top, 0.7 + R() * 0.4);
      else if (r < 0.42) pillar(near, R, W, x, y, BOTTOM, top, 0.4 + R() * 0.4, mix(W.stone2, W.rock, 0.5));
      else if (r < 0.6 && d <= 1) for (let k = 0; k < 3; k++) { const w = 0.12 + R() * 0.2, q = Math.min(c, z - 0.15 - R() * 0.9); near.prism(outline(4, w, x + (R() - 0.5) * 0.7, y + (R() - 0.5) * 0.7, R() * 3), BOTTOM, q, mix(W.stone, W.rock, 0.3), { s: 0.8, side: W.stone2, tilt: (R() - 0.5) * 0.5 }); }
    }
  }
  near.haze = 0;
  const backs = spots.filter((s) => s.back && s.d <= 3), fronts = spots.filter((s) => !s.back && s.d <= 1 && s.c > -3);
  const some = function* (list, n) { for (let i = 0; i < Math.min(n, list.length); i++) { const s = list[Math.floor(R() * list.length)]; near.haze = soft.haze = veilOf(s.d, s.back); yield s; } near.haze = soft.haze = 0; };
  const kit = {
    landing() {
      for (const s of some(backs, 2)) { trunk(soft, R, W, s.x - 0.5, s.y - 0.5, -6, s.z + 5, 0.16); }
      for (const s of some(spots.filter((q) => q.d <= 2), 9)) leafFan(soft, R, W, s.x + (R() - 0.5) * 0.4, Math.min(s.c, s.z) - 0.35, s.y + (R() - 0.5) * 0.4, 0.3 + R() * 0.25, 7);
    },
    kelpwood() {
      for (const s of some(backs, 5)) trunk(soft, R, W, s.x - 0.6, s.y - 0.6, -6, s.z + 5.5, 0.17 + R() * 0.12);
      for (const s of some(backs, 7)) leafFan(soft, R, W, s.x, s.z + R() * 1.6, s.y, 0.7 + R() * 0.5, 10);
      for (const s of some(fronts, 9)) leafFan(soft, R, W, s.x + (R() - 0.5) * 0.3, s.c - 0.55 - R() * 0.5, s.y + (R() - 0.5) * 0.3, 0.5 + R() * 0.25, 10);
      for (const s of some(backs, 4)) vine(soft, R, W, s.x, s.z + 4.6, s.y, 3 + R() * 2);
    },
    cisterns() {
      for (const s of some(backs, 6)) shelves(soft, R, W, s.x + 0.3, s.z + 0.1 + R(), s.y + 0.3, 0.9 + R() * 0.7);
      for (const s of some(fronts, 5)) shelves(soft, R, W, s.x, s.c - 0.9 - R() * 0.8, s.y, 0.8 + R() * 0.4);
      for (const s of some(backs, 3)) { const y = s.z + 1.6 + R(); near.box(s.x - 1.5, y, s.y - 0.09, s.x + 0.7, y + 0.18, s.y + 0.09, mul(W.wood, 0.9)); near.box(s.x - 0.12, y - 2.6, s.y - 0.14, s.x + 0.12, y, s.y + 0.14, mul(W.wood, 0.75)); }
      for (const s of some(backs, 4)) vine(soft, R, W, s.x, s.z + 4, s.y, 2.5 + R() * 2, mix(W.leaf2, W.rock, 0.5));
    },
    brineworks() {
      for (const s of some(backs, 6)) crystal(near, R, s.x, s.z + 0.1, s.y, 1 + R(), W.leaf);
      for (const s of some(fronts, 5)) crystal(near, R, s.x, s.c - 0.9, s.y, 0.7, W.leaf);
      for (const s of some(backs, 4)) { const y = s.z + 0.4 + R() * 1.4; tube(soft, [[s.x - 2.5, y, s.y], [s.x + 0.2, y, s.y], [s.x + 0.45, y - 0.25, s.y], [s.x + 0.45, -8, s.y]], [0.13, 0.13, 0.13, 0.13], 7, mix(C.orangeDark, W.rock, 0.55)); }
    },
    belfry() {
      for (const s of some(backs, 3)) bellShape(near, s.x, s.z + 1.5 + R(), s.y, 0.24 + R() * 0.14, mix(C.brass, W.rock, 0.4), 6);
      for (const s of some(backs, 4)) { const h = s.z + 2.2 + R(); pillar(near, R, W, s.x, s.y, BOTTOM, h, 0.34, W.stone2, false); soft.poly([[s.x + 0.2, h - 0.2, s.y + 0.24], [s.x + 0.62, h - 0.25, s.y + 0.2], [s.x + 0.6, h - 1.4, s.y + 0.22], [s.x + 0.4, h - 1.65, s.y + 0.22], [s.x + 0.2, h - 1.35, s.y + 0.24]], W.leaf); }
      for (const s of some(backs, 1)) arch(near, W, s.x - 1, s.y - 0.5, BOTTOM, s.z + 2.4, 1.5, 0.3, W.stone2, 'x');
    },
    chain() {
      const glow = W.leaf;
      for (const s of some(spots.filter((q) => q.d <= 2), 12)) { const y = Math.min(s.c, s.z) - 0.3; for (let i = 0; i < 4; i++) { const a = R() * 6.28, h = 0.2 + R() * 0.45; tube(soft, [[s.x, y - 0.3, s.y], [s.x + Math.cos(a) * 0.12, y + h * 0.5, s.y + Math.sin(a) * 0.12], [s.x + Math.cos(a) * 0.24, y + h, s.y + Math.sin(a) * 0.24]], [0.03, 0.022, 0.04], 5, [W.leaf2, glow]); } }
      for (const s of some(backs, 2)) links(near, R, mix(W.rock, C.iron, 0.4), s.x, s.z - 1, s.y, 9, 0.7, [-0.45, 0.75, -0.45]);
      for (const s of some(backs, 4)) crystal(near, R, s.x, s.z, s.y, 1.2 + R(), W.leaf2);
    },
  };
  kit[world]();

  // far away: placed by where they should appear on screen, then hazed
  const cx = (bounds.x0 + bounds.x1) / 2, cy = (bounds.y0 + bounds.y1) / 2, half = Math.max(5, bounds.size);
  const spot = (side, d, v) => [cx - (d + side * -1) * 0.7071, cy - (d + side) * 0.7071, (v - d * 0.588) / 0.809];
  const count = 26;
  for (let i = 0; i < count; i++) {
    const t = i / count, d = half * 0.75 + 3 + (1 - t) * 15 + R() * 2, side = (R() * 2 - 1) * half * 2.3, v = half * (0.05 + R() * 0.95) * (0.6 + 0.4 * Math.abs(side) / (half * 2.3));
    const [x, z, top] = spot(side, d, v);
    far.haze = Math.min(0.93, 0.42 + (d - half * 0.75 - 3) * 0.034);
    const w = 0.8 + R() * 1.6, r = R(), lo = top - 9, col = mix(W.stone2, W.rock, 0.4 + R() * 0.4);
    if (world === 'landing') { if (r < 0.3) arch(far, W, x, z, lo, top, 1.6 + R(), 0.4, col, R() < 0.5 ? 'x' : 'z'); else if (r < 0.65) pillar(far, R, W, x, z, lo, top, w * 0.6, col); else rock(far, R, W, x, z, lo, top, w * 1.8, W.rock); }
    else if (world === 'kelpwood') { if (r < 0.5) { far.haze *= 1; trunk(far, R, W, x, z, lo, top + 6, 0.25 + R() * 0.4, mix(W.wood, W.leaf2, 0.25)); } else if (r < 0.75) leafFan(far, R, W, x, top, z, 1.4 + R() * 1.4, 10); else pillar(far, R, W, x, z, lo, top, w, col); }
    else if (world === 'cisterns') { if (r < 0.35) arch(far, W, x, z, lo, top, 1.8 + R(), 0.5, col, R() < 0.5 ? 'x' : 'z'); else if (r < 0.65) pillar(far, R, W, x, z, lo, top + 1, w * 0.7, col); else rock(far, R, W, x, z, lo, top, w * 2, W.rock); if (R() < 0.35) far.prism(outline(5, 0.4 + R() * 0.5, x, z), top + 9, top + 9.01, W.rock, { cap: false }); }
    else if (world === 'brineworks') { const h = top + R() * 3; far.box(x - w * 0.7, lo, z - w * 0.7, x + w * 0.7, h, z + w * 0.7, { top: W.stone, x: mix(W.rock, W.stone2, R() * 0.5), z: mix(W.rock, W.stone2, R() * 0.7) }); if (R() < 0.4) far.box(x - w * 0.9, h - 0.9, z - w * 0.9, x + w * 0.9, h - 0.6, z + w * 0.9, W.rock); }
    else if (world === 'belfry') { if (r < 0.55) tower(far, R, W, x, z, lo, top, w * 0.8, col); else if (r < 0.75) arch(far, W, x, z, lo, top, 1.6 + R(), 0.4, col, R() < 0.5 ? 'x' : 'z'); else pillar(far, R, W, x, z, lo, top, w * 0.6, col); }
    else { if (r < 0.3) links(far, R, W.rock, x, top - 3, z, 10, 1.1 + R(), [(R() - 0.5) * 0.7, 0.8, -0.2]); else if (r < 0.7) rock(far, R, W, x, z, lo, top, w * 2, W.rock); else pillar(far, R, W, x, z, lo, top, w * 0.8, col); }
  }
  far.haze = 0;
  const group = new THREE.Group();
  group.add(near.mesh(STONE)); if (!soft.empty) group.add(soft.mesh(TWO)); group.add(far.mesh(TWO, false, false));
  return { group, spots };
}

// --- the black cut-out frame -------------------------------------------------
// Polygons in screen units: x from -a to a, y from -1 to 1.
export function framePolys(world, a, seed) {
  const R = rng(seed + 77), out = [];
  const jag = (n, f, k = 0.05) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [t, f(t) + (R() - 0.5) * k]; });
  const corner = (t) => Math.pow(Math.abs(t * 2 - 1), 2.6);
  // bottom ridge
  const step = world === 'belfry' || world === 'landing' || world === 'brineworks';
  const b = [];
  for (const [t, h] of jag(Math.round(9 * a), (q) => 0.035 + corner(q) * 0.36, 0.09)) { const x = -a + t * 2 * a; if (step && b.length) b.push([x, b[b.length - 1][1]]); b.push([x, -1 + Math.max(0.015, h)]); }
  out.push([[-a - 1, -2], ...[[-a - 1, b[0][1]]], ...b, [a + 1, b[b.length - 1][1]], [a + 1, -2]].reverse());
  // sides
  for (const s of [-1, 1]) {
    const p = [];
    for (const [t, w] of jag(8, (q) => 0.02 + Math.pow(Math.abs(q * 2 - 1), 2) * 0.16 * Math.min(1.4, a), 0.07)) p.push([s * (a - Math.max(0.0, w)), -1 + t * 2]);
    const q = [[s * (a + 1), -1.2], ...p, [s * (a + 1), 1.2]];
    out.push(s > 0 ? q.reverse() : q);
  }
  // top corners
  const top = jag(Math.round(8 * a), (q) => 0.01 + Math.pow(Math.abs(q * 2 - 1), 3.2) * 0.3, 0.06).map(([t, h]) => [-a + t * 2 * a, 1 - Math.max(0, h)]);
  out.push([[-a - 1, 2], ...top, [a + 1, 2]]);
  const spike = (x, y, w, h) => out.push([[x - w, y], [x + (R() - 0.5) * w, y + h], [x + w, y]]);
  const frond = (x, y, ang, len, w) => { const c = Math.cos(ang), s = Math.sin(ang), bend = c > 0 ? -0.25 : 0.25; const P = (l, o) => { const k = ang + bend * l * 2.4; return [x + Math.cos(k) * len * l - s * o, y + Math.sin(k) * len * l + c * o]; }; out.push([P(0, -w * 0.3), P(0.4, -w), P(0.75, -w * 0.7), P(1, 0), P(0.75, w * 0.7), P(0.4, w), P(0, w * 0.3)]); };
  if (world === 'cisterns' || world === 'chain') { for (let i = 0; i < 7; i++) { const x = (R() < 0.5 ? -1 : 1) * a * (0.55 + R() * 0.45); spike(x, 1, 0.03 + R() * 0.05, -(0.18 + R() * 0.3)); } for (let i = 0; i < 5; i++) spike((R() < 0.5 ? -1 : 1) * a * (0.6 + R() * 0.4), -1, 0.04 + R() * 0.05, 0.28 + R() * 0.25); }
  if (world === 'kelpwood' || world === 'landing') { const n = world === 'landing' ? 3 : 8; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, x = s * a * (0.72 + R() * 0.26), y = -0.98 + R() * 0.18; for (let k = 0; k < 6; k++) frond(x, y, 0.5 + (k / 5) * 2.1 + R() * 0.2, 0.24 + R() * 0.2, 0.026); } if (world === 'kelpwood') for (let i = 0; i < 3; i++) { const s = i % 2 ? 1 : -1, x = s * a * (0.86 + R() * 0.1), w = 0.05 + R() * 0.05; out.push([[x - w, -1.1], [x + w, -1.1], [x + w * 0.8 + 0.06 * s, 0], [x + w * 0.7 - 0.05 * s, 1.1], [x - w * 0.7 - 0.05 * s, 1.1], [x - w * 0.8 + 0.06 * s, 0]]); } }
  if (world === 'belfry') { for (const s of [-1, 1]) { const x = s * a * 0.93, w = 0.07; out.push([[x - w, -1.1], [x + w, -1.1], [x + w, 1.1], [x - w, 1.1]]); out.push([[x - w * 1.5, -0.55], [x + w * 1.5, -0.55], [x + w * 1.5, -0.48], [x - w * 1.5, -0.48]]); } const x = a * 0.7, r = 0.11; out.push([[x - 0.006, 0.5], [x + 0.006, 0.5], [x + 0.006, 1.1], [x - 0.006, 1.1]]); out.push([[x - r, 0.42], [x + r, 0.42], [x + r * 0.62, 0.5], [x + r * 0.5, 0.62], [x + r * 0.15, 0.68], [x - r * 0.15, 0.68], [x - r * 0.5, 0.62], [x - r * 0.62, 0.5]]); }
  if (world === 'brineworks') for (const s of [-1, 1]) { const y = 0.45 + R() * 0.2; const p = [[s * (a + 0.1), y], [s * (a - 0.28), y], [s * (a - 0.28), y + 0.07], [s * (a + 0.1), y + 0.07]]; out.push(s > 0 ? p.reverse() : p); }
  if (world === 'chain') for (let i = 0; i < 4; i++) { const cx = -a * 0.86 + i * 0.05, cy = 1 - i * 0.16, r = 0.085; out.push(Array.from({ length: 9 }, (_, k) => [cx + Math.cos(k / 9 * 6.283) * r * (i % 2 ? 0.4 : 0.62), cy + Math.sin(k / 9 * 6.283) * r])); }
  return out;
}
export { TWO, veil };
