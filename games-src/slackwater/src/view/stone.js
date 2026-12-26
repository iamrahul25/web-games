// Builds the walkable stone of a board: floors, walls, the carved lines, worn paint.
import * as THREE from 'three';
import { Geo, STONE, rng } from './facet.js';
import { mix, mul, MACHINE, C } from './palette.js';
import { topo, initial } from '../core/rules.js';
import { DX, DY, FLOOR, WALLX, WALLY } from '../core/level.js';

export const H = 0.94;       // height of one level
export const BOTTOM = -9;
const LIFT = 0.012;

// where a node is in the world, and which way is out of its surface
export function place(L, T, n, out = new THREE.Vector3()) {
  const m = L.nodes[n], x = T.X[n], y = T.Y[n], z = T.Z[n];
  if (m.surf === FLOOR) return out.set(x, z * H, y);
  if (m.surf === WALLX) return out.set(x + 0.5, (z + 0.5) * H, y);
  return out.set(x, (z + 0.5) * H, y + 0.5);
}

// Every link a node could ever have, over all settings of platforms and water.
export function allLinks(L) {
  const s = initial(L), set = new Uint8Array(L.nodes.length * 4);
  const go = (g) => {
    if (g < L.groups.length) { for (let k = 0; k < L.groups[g].n; k++) { s[L.O.G + g] = k; go(g + 1); } return; }
    for (const w of L.water ? [0, 1] : [0]) {
      s[L.O.WATER] = w;
      const T = topo(L, s);
      for (let i = 0; i < set.length; i++) if (T.link[i] >= 0 && !L.nodes[T.link[i]].pilTop) set[i] = 1;
    }
  };
  s.fill(0, L.O.GP, L.O.GP + L.groups.length);
  go(0);
  return set;
}

// node square and half-lines, on a floor or a wall. o: local origin of the node
function marks(g, surf, o, links, col, drops = 0) {
  const up = surf === FLOOR;
  const P = up ? (a, b) => [o[0] + a, o[1] + LIFT, o[2] + b]
    : surf === WALLX ? (a, b) => [o[0] + LIFT + 0.03, o[1] - a * H, o[2] + b] : (a, b) => [o[0] + a, o[1] - b * H, o[2] + LIFT + 0.03];
  const quad = (x0, y0, x1, y1) => g.poly([P(x0, y1), P(x1, y1), P(x1, y0), P(x0, y0)], col);
  const r = 0.085, w = 0.03;
  quad(-r, -r, r, -r + w); quad(-r, r - w, r, r); quad(-r, -r + w, -r + w, r - w); quad(r - w, -r + w, r, r - w);
  for (let d = 0; d < 4; d++) {
    if (!(links & (1 << d))) continue;
    const a = 0.19, b = 0.5, t = 0.016;
    if (d === 0) quad(-t, -b, t, -a); if (d === 2) quad(-t, a, t, b);
    if (d === 1) quad(a, -t, b, t); if (d === 3) quad(-b, -t, -a, t);
    if (drops & (1 << d)) {
      const k = [DX[d], DY[d]], s = [-k[1], k[0]];
      for (const q of [0.3, 0.41]) {
        const A = [k[0] * (q + 0.09), k[1] * (q + 0.09)], B1 = [k[0] * q + s[0] * 0.13, k[1] * q + s[1] * 0.13], B2 = [k[0] * q - s[0] * 0.13, k[1] * q - s[1] * 0.13], I = [k[0] * (q + 0.03), k[1] * (q + 0.03)];
        g.poly([P(...A), P(...B2), P(...I)], col); g.poly([P(...A), P(...I), P(...B1)], col);
        g.poly([P(...A), P(...I), P(...B2)], col); g.poly([P(...A), P(...B1), P(...I)], col);
      }
    }
  }
}

const blob = (R, cx, cz, r, y, n = 7) => {
  const t = R() * 6;
  return Array.from({ length: n }, (_, i) => { const a = t - (i / n) * Math.PI * 2, q = r * (0.62 + R() * 0.6); return [cx + Math.cos(a) * q, y, cz + Math.sin(a) * q]; });
};

// rough stone between two heights on one side of a cell
function rough(g, R, W, x, y, d, lo, hi, deep) {
  const s = [-DY[d], DX[d]], n = [DX[d], DY[d]];
  const box = (a0, a1, y0, y1, out, col) => {
    const p = [x + n[0] * 0.5 + s[0] * a0, y + n[1] * 0.5 + s[1] * a0], q = [x + n[0] * (0.5 + out) + s[0] * a1, y + n[1] * (0.5 + out) + s[1] * a1];
    g.box(Math.min(p[0], q[0]), y0, Math.min(p[1], q[1]), Math.max(p[0], q[0]), y1, Math.max(p[1], q[1]), col);
  };
  // backing so there is never a gap
  box(-0.5, 0.5, lo, hi, 0.001, mul(W.stone2, 0.86));
  let a = -0.5;
  while (a < 0.499) {
    let b = Math.min(0.5, a + 0.24 + R() * 0.45);
    if (0.5 - b < 0.16) b = 0.5;
    let top = hi - (R() < 0.5 ? 0.13 : 0.13 + R() * 0.3);
    while (top > lo + 0.05) {
      const depth = Math.max(0, -(top - 0.2) / 5);
      let bot = Math.max(lo, top - (0.35 + R() * (deep ? 1.5 : 0.6)));
      if (bot - lo < 0.2) bot = lo;
      const out = 0.01 + R() * 0.06 + (deep && top < -1 && R() < 0.4 ? R() * 0.3 : 0);
      const col = mul(mix(W.stone2, W.rock, Math.min(1, depth * 1.4 + R() * 0.25)), 0.9 + R() * 0.2);
      if (R() < 0.86) box(a, b, bot, top, out, col);
      top = bot;
    }
    a = b;
  }
}

function lip(g, R, W, x, y, d, Y) {
  const s = [-DY[d], DX[d]], n = [DX[d], DY[d]];
  let a = -0.5;
  while (a < 0.499) {
    let b = Math.min(0.5, a + 0.3 + R() * 0.6);
    if (0.5 - b < 0.2) b = 0.5;
    const out = 0.05 + (R() < 0.3 ? 0.03 : 0);
    if (R() < 0.88) {
      const p = [x + n[0] * 0.5 + s[0] * a, y + n[1] * 0.5 + s[1] * a], q = [x + n[0] * (0.5 + out) + s[0] * b, y + n[1] * (0.5 + out) + s[1] * b];
      g.box(Math.min(p[0], q[0]), Y - 0.13, Math.min(p[1], q[1]), Math.max(p[0], q[0]), Y - 0.028, Math.max(p[1], q[1]), mul(W.stone, 0.96));
    }
    a = b;
  }
}

export function buildStone(L, W, seed) {
  const R = rng(seed + 11);
  const links = allLinks(L);
  const g = new Geo(), paint = new Geo();
  const special = (n) => n.g >= 0 || n.raft || n.crack >= 0 || n.hole >= 0;
  const solid = new Map();
  for (const n of L.nodes) if (n.surf === FLOOR && !n.pilTop && (!special(n) || n.under)) solid.set(n.x + ',' + n.y, n);
  const at = (x, y) => solid.get(x + ',' + y);
  const linkBits = (id) => [0, 1, 2, 3].reduce((a, d) => a | (links[id * 4 + d] ? 1 << d : 0), 0);
  const dropBits = (n) => [0, 1, 2, 3].reduce((a, d) => a | (L.drops.has(`${n.x},${n.y},${d}`) ? 1 << d : 0), 0);
  const floorCol = mul(W.stone, 0.875), line = mul(W.stone, 0.6);
  const wallCol = mul(W.stone, 0.97);

  for (const n of solid.values()) {
    const { x, y } = n, Y = n.z * H;
    g.poly([[x - 0.5, Y, y + 0.5], [x + 0.5, Y, y + 0.5], [x + 0.5, Y, y - 0.5], [x - 0.5, Y, y - 0.5]], floorCol);
    const cell = L.cells.find((c) => c.node === n.id);
    for (let d = 0; d < 4; d++) {
      const m = at(x + DX[d], y + DY[d]);
      if (m && m.z >= n.z) continue;
      const lo = m ? m.z * H : BOTTOM;
      const climb = cell && (d === 1 ? cell.cx : d === 2 ? cell.cy : 0);
      if (d === 0 || d === 3) { // never seen, but it must cast a shadow
        const e = 0.5, px = x + DX[d] * e, py = y + DY[d] * e, s = [-DY[d] * e, DX[d] * e];
        g.poly([[px + s[0], lo, py + s[1]], [px - s[0], lo, py - s[1]], [px - s[0], Y, py - s[1]], [px + s[0], Y, py + s[1]]].reverse(), W.rock);
        continue;
      }
      if (climb) {
        const mid = (n.z - climb) * H;
        const f = d === 1 ? (a, b, o) => [x + 0.5 + o, b, y - a] : (a, b, o) => [x + a, b, y + 0.5 + o];
        // a smooth, pale slab with a worn edge
        const o = 0.03, y0 = Math.max(lo, mid);
        g.poly([f(-0.44, y0, o), f(0.44, y0, o), f(0.44, Y, o), f(-0.44, Y, o)], wallCol);
        g.poly([f(0.44, y0, o), f(0.44, y0, 0), f(0.44, Y, 0), f(0.44, Y, o)], mul(wallCol, 0.8));
        g.poly([f(-0.44, y0, 0), f(-0.44, y0, o), f(-0.44, Y, o), f(-0.44, Y, 0)], mul(wallCol, 0.8));
        g.poly([f(-0.5, lo, 0), f(0.5, lo, 0), f(0.5, Y, 0), f(-0.5, Y, 0)], mul(W.stone2, 0.8));
        for (let k = 0; k < 2; k++) {
          const c = -0.3 + R() * 0.6, h0 = y0 + R() * (Y - y0) * 0.7, hh = 0.15 + R() * 0.35;
          paint.poly([f(c - 0.13, h0, o + 0.006), f(c + 0.16, h0 + 0.05, o + 0.006), f(c + 0.1, Math.min(Y, h0 + hh), o + 0.006), f(c - 0.1, Math.min(Y, h0 + hh * 0.8), o + 0.006)], mul(W.stone, 1.03));
        }
        if (mid > lo + 0.01) rough(g, R, W, x, y, d, lo, mid, !m);
        g.poly([f(-0.5, Y, 0), f(-0.5, Y, 0.05), f(0.5, Y, 0.05), f(0.5, Y, 0)].reverse(), W.stone);
      } else {
        rough(g, R, W, x, y, d, lo, Y, !m);
        lip(g, R, W, x, y, d, Y);
      }
    }
    // worn, paler paint: along broken edges and between the lines
    for (let d = 0; d < 4; d++) {
      const m = at(x + DX[d], y + DY[d]);
      if (m && m.z === n.z) continue;
      const s = [-DY[d], DX[d]], k = [DX[d], DY[d]];
      const e = (a, b) => [x + k[0] * (0.5 - b) + s[0] * a, Y + LIFT * 0.5, y + k[1] * (0.5 - b) + s[1] * a];
      const a0 = -0.5 + R() * 0.2, a1 = 0.5 - R() * 0.2, q = 0.07 + R() * 0.12;
      paint.poly([e(a0, 0), e(a0 + 0.12, q), e((a0 + a1) / 2, q * (0.5 + R())), e(a1 - 0.1, q * (0.6 + R() * 0.6)), e(a1, 0)], W.stone);
    }
    const quadSame = [[1, 0], [0, 1], [1, 1]].filter(([a, b]) => { const m = at(x + a, y + b); return m && m.z === n.z; }).length;
    if (quadSame === 3) {
      paint.poly(blob(R, x + 0.5, y + 0.5, 0.27, Y + LIFT * 0.5), W.stone);
      const roll = R();
      if (roll < 0.22) { // a small set stone, only where it hides no line
        const r = 0.1 + R() * 0.05, a = R() * 0.6 - 0.3;
        const pts = [0, 1, 2, 3].map((i) => { const t = a - i * Math.PI / 2 + Math.PI / 4; return [x + 0.5 + Math.cos(t) * r * 1.3, y + 0.5 + Math.sin(t) * r * 1.3]; });
        g.prism(pts, Y, Y + 0.09, mix(W.rock, W.stone2, 0.4), { s: 0.8 });
      } else if (roll < 0.45) paint.poly(blob(R, x + 0.5, y + 0.5, 0.08, Y + LIFT, 5), mul(W.stone, 0.82));
    } else if (R() < 0.5) paint.poly(blob(R, x + (R() < 0.5 ? 0.33 : -0.33), y + (R() < 0.5 ? 0.33 : -0.33), 0.12, Y + LIFT * 0.5, 6), W.stone);
    marks(paint, FLOOR, [x, Y + LIFT * 0.5, y], linkBits(n.id), line, dropBits(n));
  }
  for (const n of L.nodes) {
    if (n.surf === FLOOR || n.g >= 0 || n.raft) continue;
    let b = linkBits(n.id);
    if (!b) continue;
    if (n.surf === WALLX) marks(paint, WALLX, [n.x + 0.5, (n.z + 0.5) * H, n.y], b, mul(wallCol, 0.66));
    else marks(paint, WALLY, [n.x, (n.z + 0.5) * H, n.y + 0.5], b, mul(wallCol, 0.66));
  }

  const group = new THREE.Group();
  group.add(g.mesh(STONE));
  const pm = paint.mesh(STONE, false, true);
  group.add(pm);

  // --- parts that move -------------------------------------------------
  const parts = { groups: [], cracks: [], rafts: [], holes: [] };
  const cellsOf = (test) => L.nodes.filter((n) => n.surf === FLOOR && !n.pilTop && !n.under && test(n));
  const wallMarks = (geo, n, col) => {
    for (const w of L.nodes) if (w.surf !== FLOOR && w.x === n.x && w.y === n.y && w.g === n.g && w.raft === n.raft) {
      const b = linkBits(w.id);
      if (b) marks(geo, w.surf, w.surf === WALLX ? [0.5, (w.z - n.z + 0.5) * H, 0] : [0, (w.z - n.z + 0.5) * H, 0.5], b, col);
    }
  };
  L.groups.forEach((G, gi) => {
    const col = MACHINE[gi], root = new THREE.Group();
    const cells = cellsOf((n) => n.g === gi);
    const anchor = G.rot ? new THREE.Vector3(G.rot[0], 0, G.rot[1]) : new THREE.Vector3();
    root.position.copy(anchor);
    for (const n of cells) {
      const a = new Geo(), p = new Geo();
      const e = 0.485, lift = !G.rot && G.move[2] !== 0;
      const side = lift ? { x: mix(C.iron, W.wood, 0.4), z: mix(C.iron, W.wood, 0.3) } : { x: mul(col, 0.75), z: mul(col, 0.9) };
      a.box(-e, -0.16, -e, e, 0, e, { top: col, x: mul(col, 0.8), z: mul(col, 0.92) });
      if (lift) {
        a.box(-e + 0.03, BOTTOM - 3, -e + 0.03, e - 0.03, -0.16, e - 0.03, side);
        for (const q of [-0.32, 0.26]) { a.box(e - 0.03, BOTTOM - 3, q, e - 0.005, -0.16, q + 0.1, mul(side.x, 1.18)); a.box(q, BOTTOM - 3, e - 0.03, q + 0.1, -0.16, e - 0.005, mul(side.z, 1.18)); }
      } else {
        a.box(-0.4, -0.27, -0.12, 0.4, -0.16, 0.12, W.wood); a.box(-0.12, -0.33, -0.4, 0.12, -0.16, 0.4, W.wood);
        if (G.rot && n.x === G.rot[0] && n.y === G.rot[1]) a.prism(Array.from({ length: 8 }, (_, i) => { const t = -i * Math.PI / 4 + 0.39; return [Math.cos(t) * 0.36, Math.sin(t) * 0.36]; }), BOTTOM - 1, -0.3, mix(C.iron, W.rock, 0.4));
      }
      p.poly(blob(R, 0.25, 0.28, 0.13, LIFT * 0.5, 6), mul(mix(col, C.white, 0.14), 1));
      p.poly(blob(R, -0.27, -0.22, 0.11, LIFT * 0.5, 6), mul(mix(col, C.white, 0.14), 1));
      marks(p, FLOOR, [0, 0, 0], G.rot ? 15 : linkBits(n.id), mix(col, C.cream, 0.5));
      wallMarks(p, n, mix(C.iron, C.cream, 0.5));
      const c = new THREE.Group();
      c.add(a.mesh(), p.mesh(STONE, false));
      c.position.set(n.x - anchor.x, n.z * H, n.y - anchor.z);
      root.add(c);
    }
    group.add(root);
    parts.groups.push({ root, anchor, G });
  });
  for (const n of cellsOf((n) => n.raft)) {
    const a = new Geo(), p = new Geo();
    for (let i = 0; i < 4; i++) a.box(-0.47 + i * 0.236, -0.14 - R() * 0.03, -0.46 - R() * 0.03, -0.25 + i * 0.236, 0, 0.46 + R() * 0.03, mul(mix(W.wood, C.orange, 0.55), 0.9 + R() * 0.2));
    a.box(-0.5, -0.2, -0.32, 0.5, -0.05, -0.22, mul(W.wood, 0.8)); a.box(-0.5, -0.2, 0.22, 0.5, -0.05, 0.32, mul(W.wood, 0.8));
    marks(p, FLOOR, [0, 0, 0], linkBits(n.id), C.cream);
    wallMarks(p, n, C.cream);
    const c = new THREE.Group();
    c.add(a.mesh(), p.mesh(STONE, false));
    c.position.set(n.x, n.z * H, n.y);
    group.add(c);
    parts.rafts.push({ root: c, node: n });
  }
  for (const n of cellsOf((n) => n.crack >= 0 && n.g < 0)) {
    const base = new Geo(), less = new Geo(), more = new Geo();
    const q = [];
    for (const [cx, cz] of [[-0.5, 0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]]) {
      const cut = 0.06 + R() * 0.12;
      q.push([cx * (1 - (cx * cz > 0 ? cut : 0)), cz * (1 - (cx * cz > 0 ? 0 : cut))], [cx * (1 - (cx * cz > 0 ? 0 : cut)), cz * (1 - (cx * cz > 0 ? cut : 0))]);
    }
    const f = mix(W.stone, W.stone2, 0.55);
    base.prism(q.map((p) => [p[0] * 0.965, p[1] * 0.965]), -0.17, 0, f, { side: W.stone2 });
    base.poly(blob(R, 0.2, -0.24, 0.12, LIFT * 0.5, 6), W.stone);
    marks(base, FLOOR, [0, 0, 0], linkBits(n.id), line);
    const crack = (geo, a, r0, r1, w, c) => {
      let px = Math.cos(a) * r0, pz = Math.sin(a) * r0;
      const seg = 3;
      for (let i = 1; i <= seg; i++) {
        const t = a + (R() - 0.5) * 0.75, r = r0 + ((r1 - r0) * i) / seg;
        const nx = Math.cos(t) * r, nz = Math.sin(t) * r, ww = w * (1 - (i - 1) / seg), we = w * (1 - i / seg) + 0.003;
        const ox = -(nz - pz), oz = nx - px, l = Math.hypot(ox, oz) || 1;
        const A = [px + ox / l * ww, LIFT, pz + oz / l * ww], B = [px - ox / l * ww, LIFT, pz - oz / l * ww], D = [nx + ox / l * we, LIFT, nz + oz / l * we], E = [nx - ox / l * we, LIFT, nz - oz / l * we];
        geo.poly([A, D, E, B], c); geo.poly([B, E, D, A], c);
        px = nx; pz = nz;
      }
    };
    const dark = mul(W.rock, 0.42);
    for (let i = 0; i < 5; i++) crack(less, i * 1.257 + R() * 0.5 + 0.4, 0.12, 0.44, 0.02, dark);
    for (let i = 0; i < 9; i++) crack(more, i * 0.698 + R() * 0.4, 0.05, 0.48, 0.042, dark);
    const c = new THREE.Group(), m1 = less.mesh(STONE, false), m2 = more.mesh(STONE, false);
    m2.visible = false;
    c.add(base.mesh(), m1, m2);
    c.position.set(n.x, n.z * H, n.y);
    group.add(c);
    parts.cracks[n.crack] = { root: c, less: m1, more: m2, node: n, col: f };
  }
  for (const n of cellsOf((n) => n.hole >= 0)) {
    const a = new Geo(), Y = n.z * H, r = mix(W.stone, W.stone2, 0.3), x = n.x, y = n.y;
    a.box(x - 0.5, BOTTOM, y - 0.5, x + 0.5, Y - H * 0.98, y + 0.5, mul(W.rock, 0.5));
    for (const [x0, z0, x1, z1] of [[-0.5, -0.5, 0.5, -0.38], [-0.5, 0.38, 0.5, 0.5], [-0.5, -0.38, -0.38, 0.38], [0.38, -0.38, 0.5, 0.38]]) a.box(x + x0, Y - H, y + z0, x + x1, Y - 0.002, y + z1, { top: r, x: W.stone2, z: W.stone2 });
    const p = new Geo();
    for (let d = 0; d < 4; d++) if (links[n.id * 4 + d]) {
      const k = [DX[d], DY[d]], s = [-k[1] * 0.06, k[0] * 0.06], c = [x + k[0] * 0.44, y + k[1] * 0.44];
      p.box(c[0] - 0.05, Y, c[1] - 0.05, c[0] + 0.05, Y + 0.012, c[1] + 0.05, C.orange);
    }
    const root = new THREE.Group();
    root.add(a.mesh(), p.mesh(STONE, false));
    group.add(root);
    parts.holes[n.hole] = { root, node: n };
  }
  return { group, parts, solid };
}
