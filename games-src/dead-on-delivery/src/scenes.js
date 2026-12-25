// Ten hand-laid routes. Each one fills a Stage: static mesh, colliders, moving pieces, hazards and light.
import * as THREE from 'three';
import { Kit, signTexture } from './geo.js';
import { toon, makeGrass } from './render.js';
import { seeded, TAU, pick } from './util.js';

const P2 = Math.PI / 2;
const INK = 0x1c1f33, WOOD = [0x8a5a34, 0xb98350], STEEL = [0x8791ab, 0xc3cbdd];

export class Stage {
  constructor(hx, hz) {
    this.hx = hx; this.hz = hz; this.k = new Kit(); this.d = new Kit(); this.cols = []; this.group = new THREE.Group(); this.anim = []; this.barrels = []; this.pads = []; this.belts = []; this.ice = []; this.grass = [];
    this.T = { x: 0, z: 0, y: 0, ry: 0 }; this.rnd = seeded(77); this.mats = []; this.tex = [];
  }
  at(x, z, ry, fn, y = 0) {
    const p = this.T, c = Math.cos(p.ry), s = Math.sin(p.ry);
    this.T = { x: p.x + x * c + z * s, z: p.z - x * s + z * c, y: p.y + y, ry: p.ry + ry };
    this.k.at(x, y, z, ry, () => this.d.at(x, y, z, ry, () => fn(this.k, this)));
    this.T = p; return this;
  }
  w(x, z) { const p = this.T, c = Math.cos(p.ry), s = Math.sin(p.ry); return [p.x + x * c + z * s, p.z - x * s + z * c]; }
  solid(x, z, w, d, h, ry = 0, y0 = 0) { const [a, b] = this.w(x, z), r = this.T.ry + ry; this.cols.push({ x: a, z: b, hw: w / 2, hd: d / 2, c: Math.cos(r), s: Math.sin(r), y0: this.T.y + y0, y1: this.T.y + y0 + h, R: Math.hypot(w, d) / 2 }); }
  round(x, z, r, h, y0 = 0) { const [a, b] = this.w(x, z); this.cols.push({ x: a, z: b, r, y0: this.T.y + y0, y1: this.T.y + y0 + h, R: r }); }
  barrel(type, x, z) { const [a, b] = this.w(x, z); this.barrels.push({ type, x: a, z: b }); }
  sign(text, x, y, z, w, h, o = {}) {
    const t = signTexture(512, Math.max(64, Math.round(512 * h / w)), (c, W, H) => {
      c.fillStyle = o.bg || '#ff6a1a'; c.fillRect(0, 0, W, H);
      if (o.border) { c.strokeStyle = o.border; c.lineWidth = 18; c.strokeRect(12, 12, W - 24, H - 24); }
      const L = String(text).split('\n'); let fs = H / L.length * 0.74; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = o.fg || '#ffffff';
      do { c.font = `${fs}px "Lilita One", sans-serif`; fs *= 0.94; } while (L.some((l) => c.measureText(l).width > W * 0.88));
      L.forEach((l, i) => c.fillText(l, W / 2, H * (i + 0.53) / L.length));
    });
    this.tex.push(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: t, emissive: o.glow ? 0x888888 : 0, side: o.two ? THREE.DoubleSide : THREE.FrontSide }));
    if (o.glow) m.material.emissiveMap = t, m.material.emissive.set(0xffffff), m.material.emissiveIntensity = 0.65;
    const [a, b] = this.w(x, z); m.position.set(a, this.T.y + y, b); m.rotation.set(o.rx || 0, this.T.ry + (o.ry || 0), 0, 'YXZ');
    this.group.add(m); this.mats.push(m.material); return m;
  }
  /** A moving piece with its own mesh. */
  mover(fn, x, y, z, ry = 0, shadow = true) { const k = new Kit(); fn(k); const m = new THREE.Mesh(k.build(), this.matD); const [a, b] = this.w(x, z); m.position.set(a, this.T.y + y, b); m.rotation.y = this.T.ry + ry; m.castShadow = shadow; this.group.add(m); return m; }
  tufts(n, test, size = 1) { for (let i = 0; i < n; i++) { const x = (this.rnd() * 2 - 1) * (this.hx + 9), z = (this.rnd() * 2 - 1) * (this.hz + 9); if (test(x, z) && !this.cols.some((c) => !c.y0 && Math.hypot(c.x - x, c.z - z) < Math.min(c.R, c.hw ? Math.min(c.hw, c.hd) : c.r) + 0.1)) this.grass.push(x, z, (0.75 + this.rnd() * 0.7) * size, this.rnd()); } }
  finish(gc) {
    const mk = (k, cast) => { if (!k.verts) return; const m = new THREE.Mesh(k.build(), this.matS); m.castShadow = cast; m.receiveShadow = true; this.group.add(m); };
    mk(this.k, true); mk(this.d, false); this.k = this.d = null;
    if (this.grass.length) this.group.add(makeGrass(this.grass, gc[0], gc[1], gc[2] || 1));
    return this;
  }
  dispose() { this.group.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); this.mats.forEach((m) => m.dispose()); this.tex.forEach((t) => t.dispose()); }
}
const matS = () => (matS.m ||= toon({ world: true })), matD = () => (matD.m ||= toon({ rim: 0.15 }));

// ---------- shared props ----------
const ground = (S, c, y = 0) => S.d.flat(260, 260, c, { y });
const tiles = (S, hx, hz, s, a, b, y = 0.01) => { for (let x = -hx; x < hx; x += s) for (let z = -hz; z < hz; z += s) S.d.flat(s, s, (Math.round(x / s) + Math.round(z / s)) & 1 ? a : b, { x: x + s / 2, z: z + s / 2, y }); };
function tree(S, x, z, h = 5, c = [0x2f7a3f, 0x6fc04f], solid = true) {
  S.at(x, z, S.rnd() * 6, (k) => {
    k.cyl(0.18, 0.32, h * 0.6, WOOD, { y: h * 0.3 }, 9);
    for (const [a, b, d, r] of [[0, 0.82, 0, 0.36], [0.24, 0.68, 0.1, 0.27], [-0.22, 0.7, -0.12, 0.28], [0.03, 0.66, -0.24, 0.25], [-0.05, 0.72, 0.25, 0.25]]) k.ball(h * r, c, { x: a * h, y: b * h, z: d * h, sy: 0.85 }, 12);
    if (solid) S.round(0, 0, 0.42, h * 0.6);
  });
}
const pine = (S, x, z, h = 6, snow = true, solid = true) => S.at(x, z, S.rnd() * 6, (k) => { k.cyl(0.16, 0.26, h * 0.25, WOOD, { y: h * 0.12 }, 8); for (let i = 0; i < 4; i++) { const r = h * (0.3 - i * 0.06), y = h * (0.28 + i * 0.19); k.cone(r, h * 0.32, [0x1d5a4a, 0x2f8a60], { y }, 9); if (snow) k.cone(r * 0.66, h * 0.2, 0xf4f9ff, { y: y + h * 0.065 }, 9); } if (solid) S.round(0, 0, 0.4, h * 0.5); });
const bush = (S, x, z, r = 0.8, c = [0x2f7a3f, 0x64b84a]) => S.at(x, z, S.rnd() * 6, (k) => { k.ball(r, c, { y: r * 0.45, sy: 0.8 }, 10); k.ball(r * 0.7, c, { x: r * 0.7, y: r * 0.35, z: 0.2 }, 10); k.ball(r * 0.65, c, { x: -r * 0.7, y: r * 0.35, z: -0.1 }, 10); });
function crate(S, x, z, s = 1.2, ry = 0, y = 0, c = WOOD) { S.at(x, z, ry, (k) => { k.box(s, s, s, c, { y: s / 2 }); for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box(s * 0.12, s * 1.03, s * 0.12, 0x7a4c28, { x: a * s * 0.46, z: b * s * 0.46, y: s / 2 }); k.box(s * 1.03, s * 0.1, s * 1.03, 0x7a4c28, { y: s / 2 + a * s * 0.46 }); } S.solid(0, 0, s, s, s); }, y); }
function parcel(S, x, z, w, h, d, ry = 0, y = 0, tape = 0xff6a1a, solid = true) { S.at(x, z, ry, (k) => { k.box(w, h, d, [0xb8834a, 0xdcae72], { y: h / 2 }); k.box(w * 0.18, h * 1.01, d * 1.01, tape, { y: h / 2 }); k.box(w * 0.3, h * 0.26, 0.02, 0xf7f8fc, { x: w * 0.28, y: h * 0.6, z: d / 2 }); if (solid) S.solid(0, 0, w, d, h); }, y); }
function car(S, x, z, ry, c, o = {}) {
  S.at(x, z, ry, (k) => {
    const dark = new THREE.Color(c).multiplyScalar(0.72).getHex();
    k.rbox(1.95, 0.62, 4.3, 0.18, [dark, c], { y: 0.68 }); k.rbox(1.65, 0.62, 2.2, 0.2, c, { y: 1.22, z: -0.2 });
    k.box(1.5, 0.42, 2.24, 0x2c3a5c, { y: 1.24, z: -0.2 }); k.box(1.69, 0.4, 1.7, 0x2c3a5c, { y: 1.24, z: -0.2 }); k.box(1.72, 0.44, 0.1, c, { y: 1.24, z: -0.2 });
    for (const a of [-1, 1]) for (const b of [-1.35, 1.35]) { k.cyl(0.38, 0.38, 0.26, INK, { x: a * 0.9, y: 0.38, z: b, rz: P2 }); k.cyl(0.2, 0.2, 0.28, 0xc3cbdd, { x: a * 0.9, y: 0.38, z: b, rz: P2 }, 8); }
    for (const a of [-1, 1]) { k.rbox(0.36, 0.18, 0.08, 0.03, 0xfff3b0, { x: a * 0.68, y: 0.76, z: 2.14 }); k.rbox(0.36, 0.16, 0.08, 0.03, 0xe5304a, { x: a * 0.68, y: 0.78, z: -2.14 }); }
    k.box(1.9, 0.14, 0.12, 0xc3cbdd, { y: 0.46, z: 2.13 }); k.box(1.9, 0.14, 0.12, 0xc3cbdd, { y: 0.46, z: -2.13 });
    if (o.taxi) k.rbox(0.6, 0.2, 0.25, 0.04, 0xffd21f, { y: 1.62, z: -0.2 });
    S.solid(0, 0, 1.95, 4.3, 1.0); S.solid(0, -0.2, 1.6, 2.2, 1.53);
  });
}
function van(S, x, z, ry, c = 0xff6a1a) {
  S.at(x, z, ry, (k) => {
    k.rbox(2.3, 2.2, 3.9, 0.12, [0xe4e8f2, 0xffffff], { y: 1.65, z: -0.75 }); k.rbox(2.2, 1.5, 1.5, 0.22, c, { y: 1.2, z: 1.8 }); k.box(2.0, 0.6, 0.1, 0x2c3a5c, { y: 1.55, z: 2.55, rx: -0.1 }); k.box(2.24, 0.5, 0.8, 0x2c3a5c, { y: 1.55, z: 1.9 });
    k.box(2.32, 0.3, 3.92, c, { y: 0.95, z: -0.75 }); k.box(2.2, 0.25, 0.2, INK, { y: 0.55, z: 2.55 });
    for (const a of [-1, 1]) { for (const b of [-1.7, 1.75]) { k.cyl(0.44, 0.44, 0.3, INK, { x: a * 1.02, y: 0.44, z: b, rz: P2 }); k.cyl(0.22, 0.22, 0.32, 0xc3cbdd, { x: a * 1.02, y: 0.44, z: b, rz: P2 }, 8); } k.ball(0.16, 0xfff3b0, { x: a * 0.8, y: 0.95, z: 2.52, sz: 0.5 }); }
    S.sign('DOD', -1.165, 1.95, -0.75, 2.2, 0.9, { ry: -P2, bg: '#ffffff', fg: '#ff6a1a' }); S.sign('DOD', 1.165, 1.95, -0.75, 2.2, 0.9, { ry: P2, bg: '#ffffff', fg: '#ff6a1a' });
    S.solid(0, -0.75, 2.3, 3.9, 2.75); S.solid(0, 1.85, 2.2, 1.5, 1.95);
  });
}
const lamp = (S, x, z, ry = 0, c = 0xfff0b0, col = INK) => S.at(x, z, ry, (k) => { k.cyl(0.07, 0.1, 4.6, col, { y: 2.3 }, 8); k.box(0.1, 0.1, 1.1, col, { y: 4.6, z: 0.5 }); k.rbox(0.34, 0.16, 0.6, 0.05, col, { y: 4.55, z: 1 }); k.box(0.24, 0.06, 0.45, c, { y: 4.45, z: 1 }); S.round(0, 0, 0.16, 4.6); });
const bench = (S, x, z, ry, c = WOOD) => S.at(x, z, ry, (k) => { for (let i = 0; i < 3; i++) { k.box(1.9, 0.06, 0.15, c, { y: 0.5, z: -0.18 + i * 0.18 }); k.box(1.9, 0.15, 0.05, c, { y: 0.68 + i * 0.18, z: -0.3 }); } for (const a of [-0.8, 0.8]) k.box(0.08, 0.5, 0.5, INK, { x: a, y: 0.25 }); S.solid(0, -0.05, 1.9, 0.6, 0.55); });
const dumpster = (S, x, z, ry, c = 0x2f8f6a) => S.at(x, z, ry, (k) => { k.box(2.4, 1.3, 1.4, [0x1f6a4f, c], { y: 0.8 }); k.box(2.5, 0.12, 1.5, INK, { y: 1.48, rx: 0.06 }); for (let i = 0; i < 5; i++) k.box(0.08, 1.2, 1.46, 0x1f6a4f, { x: -1 + i * 0.5, y: 0.8 }); S.solid(0, 0, 2.4, 1.4, 1.5); });
const rock = (S, x, z, r, c = [0x8a7a6a, 0xc4b096], solid = true) => { S.at(x, z, S.rnd() * 6, (k) => { k.rock(r, c, { y: r * 0.35 }, 1 + (S.rnd() * 6 | 0)); if (solid) S.round(0, 0, r * 0.88, r * 0.85); }); };
const ring = (n, r, fn) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; fn(Math.sin(a) * r, Math.cos(a) * r, a, i); } };

function house(S, x, z, ry, wall, roof, trim = 0xffffff, door = 0xe5304a) {
  S.at(x, z, ry, (k) => {
    const W = 11, H = 4.6, D = 8, lo = new THREE.Color(wall).multiplyScalar(0.82).getHex();
    k.box(W, H, D, [lo, wall], { y: H / 2 }); for (let i = 0; i < 9; i++) k.box(W + 0.06, 0.05, D + 0.06, lo, { y: 0.5 + i * 0.5 });
    k.ext([[-W / 2 - 0.7, 0], [W / 2 + 0.7, 0], [0, 3.6]], D + 1.2, [new THREE.Color(roof).multiplyScalar(0.7).getHex(), roof], { y: H }, 0.05); k.box(1, 2.4, 1, 0xa8553a, { x: 3, y: H + 2.6, z: -1.5 }); k.box(1.2, 0.25, 1.2, 0x7a3a2a, { x: 3, y: H + 3.8, z: -1.5 });
    k.rbox(1.5, 2.6, 0.2, 0.03, trim, { y: 1.6, z: D / 2 }); k.box(1.2, 2.35, 0.25, door, { y: 1.5, z: D / 2 + 0.03 }); k.ball(0.08, 0xffc933, { x: 0.42, y: 1.5, z: D / 2 + 0.2 }); k.box(3.4, 0.3, 2, 0xc9c4bc, { y: 0.15, z: D / 2 + 1 }); k.box(2.4, 0.16, 0.5, 0xc9c4bc, { y: 0.08, z: D / 2 + 2.2 });
    for (const a of [-1, 1]) { k.box(0.16, 2.9, 0.16, trim, { x: a * 1.5, y: 1.6, z: D / 2 + 1.8 }); k.rbox(2.2, 1.7, 0.16, 0.03, trim, { x: a * 3.4, y: 2.2, z: D / 2 }); k.box(1.9, 1.4, 0.2, 0xffe28a, { x: a * 3.4, y: 2.2, z: D / 2 + 0.01 }); k.box(0.1, 1.4, 0.26, trim, { x: a * 3.4, y: 2.2, z: D / 2 }); k.box(1.9, 0.1, 0.26, trim, { x: a * 3.4, y: 2.2, z: D / 2 }); for (const b of [-1, 1]) k.box(0.42, 1.8, 0.14, roof, { x: a * 3.4 + b * 1.3, y: 2.2, z: D / 2 + 0.03 }); }
    k.ext([[-1.9, 0], [1.9, 0], [0, 0.9]], 2.1, roof, { y: 3.05, z: D / 2 + 1 }, 0.03); k.cyl(0.6, 0.6, 0.18, 0xffe28a, { y: H + 1.5, z: D / 2 + 0.62, rx: P2 });
  });
}

// ---------- routes ----------
const R = {};
R.suburb = () => {
  const S = new Stage(26, 21); S.matS = matS(); S.matD = matD();
  ground(S, 0x6fae4a); S.d.flat(260, 9, 0x5a5f78, { y: 0.012 }); for (const s of [-1, 1]) { S.d.flat(260, 2.2, 0xd8cfc4, { y: 0.02, z: s * 5.7 }); S.k.box(260, 0.12, 0.25, 0xb8b0a8, { y: 0.06, z: s * 4.6 }); for (let i = -20; i < 20; i++) S.d.flat(0.06, 2.2, 0xb8aea4, { x: i * 3, y: 0.025, z: s * 5.7 }); }
  for (let i = -16; i < 17; i++) S.d.flat(1.8, 0.22, 0xf5e9b0, { x: i * 4, y: 0.02 });
  S.d.flat(5, 4, 0x4b5069, { x: 10, z: -1.5, y: 0.016 }); for (let i = 0; i < 6; i++) S.d.flat(0.5, 7.6, 0xf4f0e6, { x: -13 + i * 0.95, y: 0.021 });
  const H = [[0xf6d9a8, 0x3f6f9f, 0xe5304a], [0xa9d5e8, 0xb0503a, 0xffd21f], [0xf3b9b0, 0x4a5578, 0x2fb6a8], [0xd6e6b0, 0x8a5a7a, 0xff6a1a]];
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) { const h = H[(i + 4 + (s > 0 ? 2 : 0)) % 4]; house(S, i * 18 + (s > 0 ? 6 : 0), s * 29, s > 0 ? Math.PI : 0, h[0], h[1], 0xffffff, h[2]); S.d.flat(3.6, 16, 0xc9c4bc, { x: i * 18 + (s > 0 ? -2 : 8), z: s * 14.5, y: 0.014 }); S.d.flat(1.6, 16, 0xe0d8cc, { x: i * 18 + (s > 0 ? 6 : 0), z: s * 15, y: 0.016 }); }
  for (const s of [-1, 1]) for (let i = 0; i < 28; i++) { const x = -52 + i * 4; bush(S, x + S.rnd(), s * 23.4, 1.15 + S.rnd() * 0.4); }
  van(S, 4.6, 2.9, P2 + 0.05); car(S, -8, -3.1, P2, 0x3fa0d8); car(S, 18, 8.2, 0.35, 0xe8b23a, { taxi: true }); car(S, -10.6, 14, Math.PI - 0.06, 0xb7415a);
  tree(S, -17, -11, 6.4); tree(S, 8, -13, 5.6, [0xb0562a, 0xf0a03a]); tree(S, 22, -14, 6.8); tree(S, 1, 15, 6, [0xb0562a, 0xf0a03a]); tree(S, -22, 9, 5.5); tree(S, 14, 16, 6.2);
  for (const [x, z, r] of [[-20, 6.9, 0], [-3, -6.9, Math.PI], [12, 6.9, 0], [20, -6.9, Math.PI]]) S.at(x, z, r, (k) => { k.box(0.12, 1.1, 0.12, WOOD, { y: 0.55 }); k.rbox(0.36, 0.3, 0.6, 0.05, 0x3f78d8, { y: 1.2 }); k.cyl(0.18, 0.18, 0.6, 0x3f78d8, { y: 1.33, rx: P2 }); k.box(0.03, 0.26, 0.1, 0xe5304a, { x: 0.2, y: 1.45, z: 0.1 }); S.round(0, 0, 0.25, 1.4); });
  for (const [x, z, r] of [[-14, -5.2, 0], [-14, 5.2, Math.PI], [15, -5.2, 0], [22, 5.2, Math.PI]]) lamp(S, x, z, r);
  for (const [x, z] of [[-1, 6.4], [24, -6.2]]) S.at(x, z, 0, (k) => { k.cyl(0.17, 0.2, 0.7, 0xe5304a, { y: 0.35 }); k.dome(0.18, 0xe5304a, { y: 0.7 }); k.cyl(0.09, 0.09, 0.5, 0xffd21f, { y: 0.5, rz: P2 }); S.round(0, 0, 0.24, 0.9); });
  for (let i = 0; i < 9; i++) S.at(-26 + i * 1.6, -16.5, 0, (k) => { k.box(1.55, 0.1, 0.06, WOOD, { y: 0.4 }); k.box(1.55, 0.1, 0.06, WOOD, { y: 0.85 }); k.box(0.14, 1.15, 0.14, WOOD, { x: -0.75, y: 0.57 }); });
  S.at(-3.5, -12.5, 0.4, (k) => { k.dome(0.55, [0x23263a, 0x4a5070], { y: 0.98 }); k.cyl(0.55, 0.35, 0.35, INK, { y: 0.84 }); for (let i = 0; i < 3; i++) k.cyl(0.03, 0.03, 0.9, STEEL, { x: Math.sin(i * 2.1) * 0.3, z: Math.cos(i * 2.1) * 0.3, y: 0.42 }, 6); k.box(0.3, 0.05, 0.05, WOOD, { y: 1.45, z: 0.35 }); S.round(0, 0, 0.55, 1.4); });
  S.at(16, -11, 0.7, (k) => { k.cyl(1.7, 1.7, 0.45, [0x2f86c9, 0x6ac0ff], { y: 0.22 }, 20); k.torus(1.7, 0.16, 0xffd21f, { y: 0.45, rx: P2 }); k.cyl(1.55, 1.55, 0.02, 0x9ae8ff, { y: 0.44 }, 20); k.torus(0.45, 0.16, 0xff5a8a, { x: 0.4, y: 0.5, rx: P2 }); S.round(0, 0, 1.75, 0.5); });
  bush(S, 5, -8.6, 0.8); bush(S, -7, 8.8, 0.9); bush(S, 24, 12, 1); parcel(S, 8.6, 5, 0.9, 0.8, 0.8, 0.4); parcel(S, 9.4, 4.4, 0.6, 0.5, 0.6, 1.1); parcel(S, 8.7, 4.95, 0.5, 0.45, 0.5, 0.9, 0.8);
  for (const [x, z] of [[-5, -10.8], [12, -9.5], [-18, 3], [7, 10.5], [-14, 11], [21, 1]]) S.barrel('gas', x, z);
  S.tufts(5200, (x, z) => Math.abs(z) > 7.1 && Math.abs(z) < 23);
  S.mood = { top: 0x4a5fc0, mid: 0xffb27a, cloud: 0xffe0c4, cloudShade: 0xf09a9a, sun: 0xffc27a, sunI: 3.4, hemi: 0xc0b8ff, bounce: 0x8a7a70, hemiI: 1.9, fog: 0xffb890, dir: [0.75, 0.55, 0.45], cover: 0.5, air: 'leaf' };
  S.cam = [9.5, 9.5, -2.4]; return S.finish([0x5a9a3c, 0xb2dc5a]);
};

function shelf(S, x, z, ry, L = 7, seed = 0) {
  S.at(x, z, ry, (k) => {
    k.box(L, 2.2, 0.12, 0xe9edf5, { y: 1.1 }); k.box(L + 0.1, 0.22, 1.5, 0x2f86c9, { y: 0.11 }); k.box(L + 0.1, 0.16, 1.0, 0xe5304a, { y: 2.24 });
    for (const a of [-1, 1]) k.box(0.1, 2.3, 1.4, 0xc3cbdd, { x: a * L / 2, y: 1.15 });
    const C = [0xff5a5a, 0xffd21f, 0x3fb56a, 0x3f9fe0, 0xff8ab8, 0xf4f0e6, 0x8f6cf0, 0xff8a1f];
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { k.box(L, 0.05, 0.62, 0xc3cbdd, { y: 0.24 + r * 0.66, z: s * 0.36 }); let px = -L / 2 + 0.3, i = 0; while (px < L / 2 - 0.3) { const c = C[(seed + r * 3 + (i++ / 3 | 0) + (s > 0 ? 2 : 0)) % 8], ww = 0.2 + ((seed + r) % 3) * 0.06, hh = 0.32 + ((seed * 3 + r + (i / 3 | 0)) % 3) * 0.07; if (S.rnd() > 0.12) { if ((seed + r + (i / 3 | 0)) % 2) k.box(ww, hh, 0.4, c, { x: px, y: 0.27 + r * 0.66 + hh / 2, z: s * 0.42 }); else k.cyl(ww * 0.45, ww * 0.45, hh, c, { x: px, y: 0.27 + r * 0.66 + hh / 2, z: s * 0.48 }, 8); } px += ww + 0.06; } }
    S.solid(0, 0, L, 1.4, 2.3);
  });
}
const cart = (S, x, z, ry) => S.at(x, z, ry, (k) => { for (let i = 0; i < 4; i++) k.box(0.7, 0.03, 1.0, 0xc3cbdd, { y: 0.55 + i * 0.14 }); for (const a of [-1, 1]) for (const b of [-1, 0, 1]) k.box(0.03, 0.5, 0.03, 0x8791ab, { x: a * 0.34, z: b * 0.48, y: 0.77 }); k.box(0.76, 0.07, 0.07, 0xe5304a, { y: 1.08, z: -0.58 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(0.08, 0.08, 0.05, INK, { x: a * 0.28, y: 0.08, z: b * 0.4, rz: P2 }, 8); k.box(0.5, 0.04, 0.8, 0x8791ab, { y: 0.25 }); S.solid(0, 0, 0.75, 1.1, 1); });
function room(S, wall, h, o = {}) {
  const X = S.hx + 1, Z = S.hz + 1, lo = new THREE.Color(wall).multiplyScalar(0.8).getHex();
  for (const s of [-1, 1]) { S.d.box(X * 2, h, 0.6, [lo, wall], { z: s * (Z + 0.3), y: h / 2 }); S.d.box(0.6, h, Z * 2, [lo, wall], { x: s * (X + 0.3), y: h / 2 }); S.d.box(X * 2, 0.5, 0.75, o.trim || 0xffffff, { z: s * (Z + 0.3), y: 0.25 }); S.d.box(0.75, 0.5, Z * 2, o.trim || 0xffffff, { x: s * (X + 0.3), y: 0.25 }); if (o.band) { S.d.box(X * 2, 0.5, 0.7, o.band, { z: s * (Z + 0.3), y: h * 0.62 }); S.d.box(0.7, 0.5, Z * 2, o.band, { x: s * (X + 0.3), y: h * 0.62 }); } }
  S.d.box(X * 2 + 1.2, 0.3, Z * 2 + 1.2, o.ceil || 0xe9edf5, { y: h + 0.15 });
  for (let i = -2; i <= 2; i++) { S.d.box(X * 2, 0.4, 0.4, o.beam || 0xb8c0d4, { y: h - 0.2, z: i * Z / 2.5 }); }
  if (o.light) for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) S.d.box(4.5, 0.12, 0.5, o.light, { x: i * X / 2.6, y: h - 0.55, z: j * Z / 1.6 });
}
R.market = () => {
  const S = new Stage(24, 20); S.matS = matS(); S.matD = matD();
  ground(S, 0xe9dfc8); tiles(S, 26, 22, 2, 0xf8efd8, 0xbfe3cf); room(S, 0xffd98a, 8.5, { trim: 0xe5304a, band: 0xe5304a, ceil: 0xf0ead8, beam: 0xd6c8a8, light: 0xffffff });
  shelf(S, -11, -9, 0, 8, 1); shelf(S, -11, -3, 0, 8, 4); shelf(S, -11, 3, 0, 8, 6); shelf(S, 3, -9, 0, 7, 2); shelf(S, 3, -3, 0, 7, 5);
  for (const [t, x, z] of [['1 CEREAL', -11, -6], ['2 CANNED REGRET', -11, 0], ['3 SNACKS', 3, -6], ['4 BRAINS (OUT)', 3, 0]]) { const m = S.sign(t, x, 4.6, z, 3.6, 0.9, { bg: '#2f86c9', two: true, border: '#ffffff' }); S.d.box(0.04, 3, 0.04, INK, { x: x - 1.4, y: 6.4, z }); S.d.box(0.04, 3, 0.04, INK, { x: x + 1.4, y: 6.4, z }); m.rotation.y = 0.0; }
  for (let i = 0; i < 9; i++) S.at(-20 + i * 5, -19.6, 0, (k) => { k.box(4.8, 2.8, 1.6, [0xc3cbdd, 0xf4f6fb], { y: 1.4 }); k.box(4.4, 2.1, 0.1, 0x9ae0ff, { y: 1.5, z: 0.78 }); for (let r = 0; r < 3; r++) for (let j = 0; j < 7; j++) k.box(0.42, 0.42, 0.12, [0xff8ab8, 0x6ac0ff, 0xffffff, 0xffd21f][(i + r + (j >> 1)) % 4], { x: -1.9 + j * 0.63, y: 0.8 + r * 0.7, z: 0.84 }); for (const a of [-1.5, 0, 1.5]) k.box(0.07, 2.1, 0.16, 0x8791ab, { x: a, y: 1.5, z: 0.86 }); S.solid(0, 0, 5, 1.8, 2.8); });
  S.sign('FROZEN', 0, 5.0, -20.6, 9, 1.6, { bg: '#3f9fe0' }); S.sign('MEGASAVER', 0, 6.6, 20.6, 15, 2.4, { ry: Math.PI, bg: '#e5304a', fg: '#ffd21f' }); S.sign('MEAT', 24.6, 5.2, -8, 6, 1.6, { ry: -P2, bg: '#b0243c' }); S.sign('SALE\n-100%', -24.6, 4.6, 6, 4.4, 3, { ry: P2, bg: '#ffd21f', fg: '#e5304a' });
  for (let i = 0; i < 4; i++) S.at(-14 + i * 7, 14, 0, (k) => { k.rbox(1.3, 1.05, 4, 0.06, [0xc3cbdd, 0xf4f6fb], { y: 0.52 }); k.box(0.9, 0.06, 2.4, INK, { y: 1.08, z: -0.6 }); k.rbox(0.6, 0.5, 0.3, 0.04, INK, { y: 1.35, z: 1.1 }); k.box(0.5, 0.35, 0.05, 0x8ff0a0, { y: 1.38, z: 0.94 }); k.cyl(0.05, 0.05, 2.6, 0x8791ab, { x: 0.5, y: 1.3, z: 1.6 }); k.cyl(0.3, 0.3, 0.5, i % 2 ? 0xe5304a : 0x3fb56a, { x: 0.5, y: 2.7, z: 1.6 }); S.solid(0, 0, 1.3, 4, 1.1); });
  for (const [x, z, c] of [[13, 5, 0xff5a3a], [17, 5, 0xffc93a], [13, 9, 0x7ac04a], [17, 9, 0x9a5fc0]]) S.at(x, z, 0, (k) => { k.box(2.6, 0.8, 2.2, WOOD, { y: 0.4 }); k.box(2.7, 0.1, 2.3, 0x3f8f4a, { y: 0.8, rx: 0.06 }); for (let a = 0; a < 6; a++) for (let b = 0; b < 5; b++) k.ball(0.2, c, { x: -1.05 + a * 0.42, y: 0.98 + ((a + b) % 2) * 0.08, z: -0.85 + b * 0.42 }, 8); S.solid(0, 0, 2.6, 2.2, 1.05); });
  cart(S, -4, 9, 0.6); cart(S, 8.5, 7, 2.2); cart(S, -19, 9, 1.3); cart(S, 20, -2, 0.2); cart(S, 9, -13, 1.8);
  S.at(17, -8, 0.3, (k) => { for (let y = 0; y < 4; y++) for (let a = 0; a < 4 - y; a++) for (let b = 0; b < 4 - y; b++) k.cyl(0.26, 0.26, 0.62, (a + b + y) % 3 ? 0xe5304a : 0xffffff, { x: (a - (3 - y) / 2) * 0.56, y: 0.31 + y * 0.64, z: (b - (3 - y) / 2) * 0.56 }, 10); S.solid(0, 0, 2.3, 2.3, 1.2); S.solid(0, 0, 1.1, 1.1, 2.4); });
  for (const [x, z] of [[-4, -6], [9, -5], [-17, 0], [0, 6], [20, 1], [-20, 14], [11, -15]]) S.barrel('soda', x, z);
  for (let i = 0; i < 10; i++) S.d.disc(0.5 + S.rnd(), [0x9ae0a0, 0xff9ab0, 0xf0d080][i % 3], { x: (S.rnd() - 0.5) * 40, z: (S.rnd() - 0.5) * 32, y: 0.02 }, 14);
  S.mood = { indoor: true, top: 0xf0e0c0, mid: 0xf6e6c4, sun: 0xfff6e0, sunI: 2.9, hemi: 0xfff2dc, bounce: 0xb0a8c0, hemiI: 2.1, fog: 0xf8e4bc, fogNear: 40, fogFar: 110, dir: [0.3, 1, 0.35] };
  S.cam = [-2, 8.5, 0.6]; return S.finish();
};

const cactus = (S, x, z, h = 2.6) => S.at(x, z, S.rnd() * 6, (k) => { const c = [0x2f7a4a, 0x5fb05a]; k.cyl(0.26, 0.3, h, c, { y: h / 2 }, 9); k.ball(0.26, c, { y: h }, 9); for (const [s, y, l] of [[1, 0.45, 0.8], [-1, 0.6, 0.55]]) { k.cyl(0.16, 0.16, 0.6, c, { x: s * 0.4, y: h * y, rz: P2 }, 8); k.ball(0.17, c, { x: s * 0.68, y: h * y }, 8); k.cyl(0.15, 0.16, l, c, { x: s * 0.68, y: h * y + l / 2 }, 8); k.ball(0.15, c, { x: s * 0.68, y: h * y + l }, 8); } k.ball(0.12, 0xff5a8a, { y: h + 0.26 }); S.round(0, 0, 0.42, h); });
R.desert = () => {
  const S = new Stage(26, 22); S.matS = matS(); S.matD = matD();
  ground(S, 0xe3a862); S.d.flat(26, 18, 0x6d6a78, { y: 0.012, z: -2 }); S.d.flat(260, 8, 0x5f5e70, { y: 0.014, z: 17 }); for (let i = -14; i < 15; i++) S.d.flat(2, 0.22, 0xffd21f, { x: i * 4.4, y: 0.02, z: 17 }); S.d.flat(5, 8, 0x6d6a78, { x: 8, z: 10, y: 0.013 }); S.d.flat(5, 8, 0x6d6a78, { x: -8, z: 10, y: 0.013 });
  // canopy and pumps
  S.at(0, 0, 0, (k) => { k.rbox(16, 0.8, 8.5, 0.12, [0xe5304a, 0xf4f0e6], { y: 5.4 }); k.box(16.1, 0.3, 8.6, 0xffd21f, { y: 5.15 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(0.5, 5, 0.5, 0xf4f0e6, { x: a * 6.4, y: 2.5, z: b * 2.8 }); k.box(0.7, 0.8, 0.7, 0xe5304a, { x: a * 6.4, y: 0.4, z: b * 2.8 }); S.solid(a * 6.4, b * 2.8, 0.6, 0.6, 5); } S.solid(0, 0, 16, 8.5, 0.8, 0, 5); for (const a of [-1, 1]) { k.box(4.6, 0.2, 1.3, 0xd8cfc4, { x: a * 2.9, y: 0.1 }); } });
  S.sign('LAST GAS', 0, 5.45, 4.32, 7, 0.75, { bg: '#f4f0e6', fg: '#e5304a' });
  for (const [x, z] of [[-3.8, 0], [-2, 0], [2, 0], [3.8, 0]]) S.barrel('pump', x, z);
  S.at(0, -15, 0, (k) => { k.box(17, 4, 7, [0xc9743f, 0xf0b070], { y: 2 }); k.box(17.6, 0.5, 7.6, 0x2fb6a8, { y: 4.1 }); k.box(17.2, 0.7, 7.2, 0xf4f0e6, { y: 0.35 }); k.rbox(5.4, 2.2, 0.2, 0.03, 0xf4f0e6, { x: -4.6, y: 2, z: 3.5 }); k.box(5, 1.8, 0.24, 0x4a6a8f, { x: -4.6, y: 2, z: 3.52 }); k.box(1.9, 2.9, 0.24, 0x2fb6a8, { x: 1, y: 1.5, z: 3.5 }); k.box(1.5, 1.6, 0.28, 0x4a6a8f, { x: 1, y: 2, z: 3.5 }); for (let i = 0; i < 9; i++) k.box(1.9, 0.06, 1.8, i % 2 ? 0xe5304a : 0xf4f0e6, { x: -7.6 + i * 1.9, y: 3.4, z: 4.2, rx: 0.35 }); k.box(1, 2, 0.9, 0xe5304a, { x: 4, y: 1, z: 4.1 }); k.box(0.8, 1.2, 0.1, 0x9ae0ff, { x: 4, y: 1.3, z: 4.55 }); k.box(1.4, 1.1, 0.9, 0x9ae0ff, { x: 6, y: 0.55, z: 4.1 }); S.solid(0, 0, 17.6, 7.6, 4.4); S.solid(5, 4.1, 3.6, 1, 1.4); });
  S.sign('EAT · SLEEP · RUN', 0, 5.0, -11.2, 8, 1.0, { bg: '#2fb6a8', fg: '#fff3c0', glow: true });
  S.at(15, 9, -0.5, (k) => { k.cyl(0.2, 0.24, 7.5, STEEL, { y: 3.7 }); k.rbox(4, 2.4, 0.5, 0.1, 0xe5304a, { y: 7.6 }); S.sign('GAS\n$66.6', 0, 7.6, 0.27, 3.6, 2.1, { bg: '#ffd21f', fg: '#1c1f33', glow: true }); S.sign('GAS\n$66.6', 0, 7.6, -0.27, 3.6, 2.1, { bg: '#ffd21f', fg: '#1c1f33', glow: true, ry: Math.PI }); S.round(0, 0, 0.3, 7.5); });
  // roadside dinosaur
  S.at(-17, -8, 0.8, (k) => { const c = [0x3f8f4a, 0x8fd05a]; k.ball(1.7, c, { y: 2.4, sz: 1.5, sy: 0.95 }); k.tube([[0, 2.8, 1.8], [0, 4.4, 2.8], [0, 6.2, 3], [0, 7, 3.6]], 0.55, c); k.ball(0.8, c, { y: 7.1, z: 3.9, sz: 1.35, sy: 0.85 }); k.tube([[0, 2.2, -2], [0, 1.5, -4], [0.6, 0.6, -5.8]], 0.5, c); for (const a of [-1, 1]) { for (const b of [-1.2, 1.2]) { k.cyl(0.45, 0.5, 2, c, { x: a * 0.95, y: 1, z: b }); S.round(a * 0.95, b, 0.5, 2); } k.ball(0.2, 0xffffff, { x: a * 0.5, y: 7.5, z: 4.2 }); k.ball(0.1, INK, { x: a * 0.56, y: 7.52, z: 4.36 }); } for (let i = 0; i < 6; i++) k.cone(0.3, 0.7, 0xff8a1f, { y: 4.1 - Math.abs(i - 2) * 0.22, z: 1.4 - i * 0.7, sx: 0.4 }, 5); S.solid(0, 0, 3.2, 5, 4, 0, 1.6); });
  car(S, 13, -1, 0.3, 0x4a9f9a); car(S, -11, 6.5, 1.3, 0xd9b26a); car(S, 6, 17.6, P2, 0xb0503a);
  for (const [x, z, h] of [[-23, 3, 2.8], [21, -9, 3.2], [23, 12, 2.4], [-14, 12.5, 2.6], [-24, -16, 3], [17, -17, 2.5], [-21, 19, 2.2]]) cactus(S, x, z, h);
  for (const [x, z, r] of [[19, 3, 1.3], [-20, 9, 1.5], [23, -3, 1], [-13, -14, 1.2], [12, -8, 0.9], [-4, 11, 0.9]]) rock(S, x, z, r, [0xa8603a, 0xe0975a]);
  S.at(24, -20, 0, (k) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(0.14, 0.14, 7, WOOD, { x: a * 1.6, y: 3.5, z: b * 1.6 }, 6); k.cyl(2.4, 2.4, 3, [0x8a5a34, 0xc98a50], { y: 8.4 }); k.cone(2.7, 1.4, 0x8791ab, { y: 10.6 }); });
  ring(16, 92, (x, z, a, i) => { const h = 14 + (i * 7 % 5) * 5, w = 13 + (i * 5 % 4) * 4; S.d.cyl(w * 0.8, w, h, [0xb0562f, 0xf0a060], { x, z, y: h / 2 }, 7); S.d.cyl(w * 0.84, w * 0.84, h * 0.12, 0xc86a3a, { x, z, y: h * 0.7 }, 7); });
  ring(26, 38, (x, z, a, i) => { if (Math.abs(z - 17) > 7) i % 3 ? rock(S, x, z, 1.6 + (i % 4) * 0.8, [0xa8603a, 0xe0975a], false) : cactus(S, x, z, 3.4); });
  for (let i = 0; i < 3; i++) { const m = S.mover((k) => { for (let j = 0; j < 7; j++) k.torus(0.42, 0.025, 0xb98350, { rx: j * 0.9, ry: j * 1.3 }, TAU, 12); }, 0, 0.45, -8 + i * 11); const sp = 3 + i; S.anim.push((t) => { m.position.x = ((t * sp + i * 21) % 70) - 35; m.position.y = 0.45 + Math.abs(Math.sin(t * 2.4 + i)) * 0.5; m.rotation.z = -t * sp * 2; }); }
  S.barrel('gas', 9, -9); S.barrel('gas', -9, -8.5); S.barrel('gas', 20, 7); S.barrel('gas', -18, 14);
  S.tufts(420, (x, z) => (Math.abs(x) > 14 || z > 8 || z < -12) && Math.abs(z - 17) > 4.6, 1.5);
  S.mood = { top: 0x2f7fd0, mid: 0xffdf9a, cloud: 0xfff4dc, cloudShade: 0xf5c08a, sun: 0xffe2a8, sunI: 3.7, hemi: 0xffe8c8, bounce: 0xc08a5a, hemiI: 1.6, fog: 0xffd79a, dir: [0.5, 0.8, 0.5], cover: 0.6, air: 'dust', sat: 1.05 };
  S.cam = [9, 6.5, -2.4]; return S.finish([0xb08a3a, 0xe8d07a, 1]);
};

const palm = (S, x, z, h = 5) => S.at(x, z, S.rnd() * 6, (k) => { k.tube([[0, 0, 0], [0.15, h * 0.4, 0], [0.6, h * 0.8, 0], [0.9, h, 0]], 0.17, WOOD, {}, 10); for (let i = 0; i < 8; i++) { const a = i * 0.785, c = Math.cos(a), s = Math.sin(a); k.at(0.9, h, 0, a, () => k.ext([[0, 0.05], [0.9, 0.45], [2.1, 0.0], [2.5, -0.75], [1.9, -0.25], [0.9, 0.15]], 0.5, [0x2f8f4a, 0x7ad05a], {}, 0.02)); } for (let i = 0; i < 3; i++) k.ball(0.17, 0x7a4a24, { x: 0.9 + Math.sin(i * 2) * 0.2, y: h - 0.2, z: Math.cos(i * 2) * 0.2 }); S.round(0, 0, 0.28, h * 0.8); });
R.splash = () => {
  const S = new Stage(25, 22); S.matS = matS(); S.matD = matD();
  ground(S, 0xf3e2b8); tiles(S, 26, 24, 2, 0xfdf4dc, 0xf6e4c0, 0.008);
  const pool = (x, z, r, sx = 1) => S.at(x, z, 0, (k, s) => { s.d.cyl(r, r, 0.02, 0x35c4e8, { y: 0.02, sx }, 40); s.d.cyl(r * 0.8, r * 0.8, 0.02, 0x5fdcf5, { y: 0.026, sx }, 36); k.torus(r, 0.2, 0xffffff, { y: 0.04, rx: P2, sx }, TAU, 40); s.water.push([x, z, r * sx, r]); });
  S.water = []; pool(-7, 4, 6, 1.35); pool(12, -7, 5); pool(9, 12, 3.6, 1.2);
  // slide tower
  S.at(-14, -13, 0, (k) => { for (const a of [-1, 1]) for (const b of [-1, 1]) { k.cyl(0.2, 0.2, 8, 0xffffff, { x: a * 2, y: 4, z: b * 2 }); S.round(a * 2, b * 2, 0.24, 8); } k.box(5, 0.3, 5, 0x2f86c9, { y: 5 }); k.box(5, 0.3, 5, 0x2f86c9, { y: 8 }); k.cone(3.9, 2, [0xe5304a, 0xff7a8a], { y: 9.1 }, 4); for (let i = 0; i < 14; i++) k.box(1.4, 0.1, 0.35, 0xffd21f, { x: -3.6, y: 0.35 + i * 0.35, z: -2.6 + i * 0.35 }); k.tube([[2, 5.6, 1], [6, 5, 2], [8.5, 4, 5.5], [6, 3, 9], [2.5, 2, 10.5], [3, 1, 14]], 0.95, [0xff8a1f, 0xffb84a], {}, 50); k.tube([[-1, 8.6, 2], [-2, 7.4, 7], [2, 6, 11], [7, 4.5, 11.5], [10, 2.8, 14], [8.5, 1.1, 17]], 0.85, [0x8f3fc0, 0xc88af0], {}, 50); });
  S.at(18, 5, 0, (k) => { k.cyl(0.24, 0.3, 6.4, 0xffffff, { y: 3.2 }); k.cyl(1.4, 0.8, 1.6, [0xe5304a, 0xff7a8a], { y: 7 }); S.round(0, 0, 0.34, 6); });
  S.sign('SPLASH VALLEY', 0, 6.2, -23.4, 15, 2.6, { bg: '#14a3c8', fg: '#ffffff', border: '#ffd21f' }); for (const a of [-1, 1]) S.k.cyl(0.25, 0.25, 6, 0xffffff, { x: a * 6.5, y: 3, z: -23.6 });
  for (const [x, z, c] of [[4, -14, 0xff5a8a], [-20, 12, 0xffd21f], [20, 15, 0x3fb5e0], [1, 14, 0xff8a1f], [21, -14, 0x8f6cf0]]) S.at(x, z, S.rnd() * 6, (k) => { k.cyl(0.06, 0.06, 2.8, 0xffffff, { y: 1.4 }, 6); for (let i = 0; i < 8; i++) k.add(new THREE.ConeGeometry(1.7, 0.8, 4, 1, false, i * TAU / 8, TAU / 8), i % 2 ? 0xffffff : c, { y: 2.9 }); k.rbox(0.8, 0.18, 2, 0.06, c, { x: 1.4, y: 0.4 }); k.rbox(0.8, 0.18, 0.9, 0.06, c, { x: 1.4, y: 0.68, z: -1.2, rx: 0.8 }); S.solid(1.4, -0.2, 0.9, 2.4, 0.5); S.round(0, 0, 0.1, 2); });
  for (const [x, z, c] of [[-20, 1, 0xff5a8a], [3, -5, 0xffd21f], [18, 0, 0x7ad05a], [-4, 17, 0xff8a1f], [-22, -19, 0x8f6cf0]]) { S.at(x, z, 0, (k) => { k.torus(1.0, 0.36, c, { y: 0.34, rx: P2 }); for (let i = 0; i < 6; i++) k.torus(0.365, 0.05, 0xffffff, { x: Math.sin(i * 1.047), y: 0.34, z: Math.cos(i * 1.047), ry: i * 1.047 + P2 }); k.cyl(0.85, 0.85, 0.1, 0xffffff, { y: 0.4 }); }); S.pads.push({ x, z, r: 1.35, v: 15 }); }
  for (const [x, z] of [[-24, 7], [22, 19], [-23, 19], [23, -19], [7, -20], [24, 9], [-8, -20]]) palm(S, x, z, 5 + S.rnd() * 2);
  S.at(-1, -9.5, 0, (k) => { k.cyl(1.6, 1.7, 1, WOOD, { y: 0.5 }); k.cyl(1.9, 1.9, 0.12, 0xf0d9a0, { y: 1.05 }); for (let i = 0; i < 4; i++) k.cyl(0.07, 0.07, 2, WOOD, { x: Math.sin(i * P2) * 1.3, z: Math.cos(i * P2) * 1.3, y: 2 }); k.cone(2.7, 1.5, [0xb08a4a, 0xe8c87a], { y: 3.6 }, 12); S.round(0, 0, 1.75, 1.1); });
  S.at(4, 8, 2.4, (k) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.14, 2.3, 0.14, 0xffffff, { x: a * 0.6, y: 1.15, z: b * 0.6 }); k.box(1.5, 0.12, 1.5, 0xe5304a, { y: 2.3 }); k.box(1.2, 1, 0.12, 0xe5304a, { y: 2.9, z: -0.6 }); S.solid(0, 0, 1.4, 1.4, 2.4); });
  for (const [x, z] of [[-14, -4], [6, -1], [15, 11], [-13, 14], [7, -13], [20, -8]]) S.barrel('chlorine', x, z);
  ring(30, 34, (x, z, a, i) => { S.at(x, z, a, (k) => { k.box(7.4, 3, 0.4, i % 2 ? [0x1f8fb0, 0x3fc4e0] : [0xe8b020, 0xffd85a], { y: 1.5 }); k.torus(1.6, 0.25, 0xffffff, { y: 3 }, Math.PI); }); if (i % 3 === 0) palm(S, x * 1.16, z * 1.16, 8); });
  ring(14, 80, (x, z, a, i) => S.d.ball(18 + (i % 3) * 6, [0x3f9f5a, 0x9ad86a], { x, z, y: -4, sy: 0.7 }));
  S.mood = { top: 0x1f8fe8, mid: 0xb8f0ff, cloud: 0xffffff, cloudShade: 0xd0ecff, sun: 0xfff6dc, sunI: 3.4, hemi: 0xd8f4ff, bounce: 0xc8b890, hemiI: 1.8, fog: 0xb8ecff, dir: [0.4, 0.95, 0.35], cover: 0.55, air: 'bubble' };
  S.cam = [5, 1.5, -2.4]; return S.finish();
};

R.metro = () => {
  const S = new Stage(28, 17); S.matS = matS(); S.matD = matD();
  ground(S, 0x4a4f6a); tiles(S, 30, 18, 2, 0x9aa3bd, 0x8791ad);
  S.d.flat(60, 6.4, 0x3a3d52, { y: 0.02 }); for (const z of [-1.6, 1.6]) S.k.box(60, 0.12, 0.14, 0xc3cbdd, { y: 0.08, z }); for (let i = -30; i < 30; i++) S.d.box(0.4, 0.05, 4.4, 0x6a4a34, { x: i, y: 0.03 });
  for (const s of [-1, 1]) { S.d.flat(60, 0.5, 0xffd21f, { y: 0.022, z: s * 3.5 }); for (let i = -40; i < 40; i++) S.d.flat(0.35, 0.5, INK, { x: i * 0.72, y: 0.026, z: s * 3.5 }); }
  const Z = 18; for (const s of [-1, 1]) {
    S.d.box(60, 6, 0.6, [0x2f6f78, 0x7fd0c8], { y: 3, z: s * (Z + 0.3) }); S.d.box(60, 0.5, 0.7, 0xffd21f, { y: 4.4, z: s * (Z + 0.3) }); for (let i = -14; i <= 14; i++) S.d.box(0.05, 6, 0.64, 0x4a9a98, { x: i * 2.1, y: 3, z: s * (Z + 0.3) }); for (let i = 1; i < 5; i++) S.d.box(60, 0.05, 0.64, 0x4a9a98, { y: i, z: s * (Z + 0.3) });
    S.d.box(60, 0.5, 7, 0x4a5272, { y: 7.2, z: s * 15, rx: s * 0.35 }); S.d.box(60, 0.5, 9, 0x3f4666, { y: 8.6, z: s * 7.5, rx: s * 0.12 });
    for (const [x, t, bg, fg] of [[-20, 'NIGHT METRO', '#23263a', '#ffd21f'], [-9, 'MIND THE\nEVERYTHING', '#e5304a', '#ffffff'], [2, 'DEADWOOD ST.', '#ffffff', '#23263a'], [13, 'LOST A LIMB?\nCALL 555', '#8f6cf0', '#ffffff'], [23, 'EXIT (SORRY)', '#3fb56a', '#ffffff']]) S.sign(t, x, 2.5, s * 17.98, 5, 2.3, { ry: s > 0 ? Math.PI : 0, bg, fg, border: '#c3cbdd' });
    for (let i = -2; i <= 2; i++) { S.at(i * 11, s * 7, 0, (k) => { k.box(1, 7.6, 1, [0x4a9a98, 0xbff0e8], { y: 3.8 }); k.box(1.3, 0.8, 1.3, 0x2f6f78, { y: 0.4 }); k.box(1.3, 0.4, 1.3, 0x2f6f78, { y: 7 }); S.solid(0, 0, 1.2, 1.2, 7); }); if (i < 2) bench(S, i * 11 + 5.5, s * 15.4, s > 0 ? Math.PI : 0, 0xff8a1f); S.d.box(5, 0.14, 0.4, 0xfff6d0, { x: i * 11 + 5, y: 6.6, z: s * 9 }); S.d.box(5.3, 0.2, 0.6, INK, { x: i * 11 + 5, y: 6.76, z: s * 9 }); }
  }
  S.d.box(60, 0.5, 9, 0x353b58, { y: 9.2 }); for (const s of [-1, 1]) { S.d.box(1, 10, 40, 0x353b58, { x: s * 30, y: 5, z: 0 }); S.d.cyl(4, 4, 1.1, 0x0c0e1c, { x: s * 29.9, y: 2.6, rz: P2 }, 26); S.d.torus(4, 0.4, 0xffd21f, { x: s * 29.4, y: 2.6, ry: P2 }); }
  for (const [x, z, r, c] of [[-24, 15.8, Math.PI, 0xe5304a], [18, -15.8, 0, 0x2f86c9], [20.2, -15.8, 0, 0xe5304a], [-7, 15.8, Math.PI, 0x3fb56a]]) S.at(x, z, r, (k) => { k.rbox(1.7, 2.5, 1, 0.06, c, { y: 1.25 }); k.box(1.1, 1.5, 0.1, 0xd8f4ff, { x: -0.15, y: 1.5, z: 0.48 }); for (let a = 0; a < 9; a++) k.box(0.22, 0.28, 0.08, [0xffd21f, 0xff8ab8, 0x6ac0ff][a % 3], { x: -0.5 + (a % 3) * 0.34, y: 1.05 + (a / 3 | 0) * 0.45, z: 0.5 }); k.box(1.1, 0.24, 0.1, INK, { x: -0.15, y: 0.4, z: 0.48 }); S.solid(0, 0, 1.7, 1, 2.5); });
  for (let i = 0; i < 5; i++) S.at(25, -13 + i * 1.8, 0, (k) => { k.rbox(1.8, 1.1, 0.4, 0.06, STEEL, { y: 0.55 }); k.cyl(0.05, 0.05, 1.1, 0xc3cbdd, { y: 0.8, z: 0.7, rx: P2 }); S.solid(0, 0, 1.8, 0.5, 1.1); });
  dumpster(S, -25, -14, P2, 0x6a7fb0); parcel(S, 7, 11, 1.2, 1, 1, 0.3); parcel(S, 8.3, 11.4, 0.8, 0.7, 0.8, 0.9); parcel(S, -16, -11, 1.3, 1.1, 1, 0.6); crate(S, -17.5, -11.6, 1.2, 0.2);
  for (const [x, z] of [[-5, -9], [6, -12], [16, 9.5], [-14, 10], [0, 8], [24, 5.5], [-24, -7]]) S.barrel('spark', x, z);
  const train = S.mover((k) => { for (let c = 0; c < 3; c++) k.at(-c * 14.6, 0, 0, 0, () => { k.rbox(14, 3.4, 3.4, 0.35, [0xb8c0d4, 0xf4f6fb], { y: 2.2 }); k.box(14.1, 0.6, 3.46, 0xff6a1a, { y: 1.3 }); for (let i = 0; i < 5; i++) k.box(1.7, 1.2, 3.5, 0xfff0a0, { x: -5 + i * 2.5, y: 2.7 }); k.box(13, 0.7, 2.6, INK, { y: 0.45 }); }); k.rbox(1, 3, 3.2, 0.4, 0xff6a1a, { x: 6.8, y: 2.1 }); k.box(0.3, 1.2, 2.4, 0x2c3a5c, { x: 7.3, y: 2.8 }); for (const s of [-1, 1]) k.ball(0.32, 0xffffff, { x: 7.3, y: 1.2, z: s * 1.1 }); }, -90, 0, 0);
  S.train = { mesh: train, period: 24, z: 1.9 };
  S.mood = { indoor: true, top: 0x23263f, mid: 0x23263f, sun: 0xdff4ff, sunI: 2.7, hemi: 0xb0d0ff, bounce: 0x6a5a90, hemiI: 2.2, fog: 0x3a4468, fogNear: 26, fogFar: 85, dir: [0.25, 1, 0.3], air: 'dust' };
  S.cam = [2, 11.2, -0.6]; return S.finish();
};

R.fair = () => {
  const S = new Stage(26, 23); S.matS = matS(); S.matD = matD();
  ground(S, 0x4a5f5a); S.d.disc(24, 0x9a7f8f, { y: 0.01 }, 44); S.d.disc(8.6, 0xc0a0a0, { y: 0.016 }, 36); ring(14, 16.5, (x, z, a, i) => S.d.flat(1.6, 1.6, i % 2 ? 0xb08fa8 : 0x8a6f84, { x, z, y: 0.018, ry: a }));
  const tent = (x, z, r, c, h = 3.4) => S.at(x, z, 0, (k) => { const n = 12; for (let i = 0; i < n; i++) { k.add(new THREE.CylinderGeometry(r, r, h, 2, 1, false, i * TAU / n, TAU / n), i % 2 ? 0xfff3e0 : c, { y: h / 2 }); k.add(new THREE.ConeGeometry(r * 1.14, h * 0.95, 2, 1, false, i * TAU / n, TAU / n), i % 2 ? 0xfff3e0 : c, { y: h * 1.46 }); } k.cyl(0.06, 0.06, 1.4, 0xffd21f, { y: h * 2.05 }); k.ext([[0, 0], [1, 0.22], [0, 0.45]], 0.04, c, { y: h * 2.1 }); S.round(0, 0, r, h); });
  tent(-17, -13, 4.4, 0xe5304a); tent(18, 13, 3.6, 0x2f86c9); tent(-20, 13, 3.2, 0x8f3fc0);
  const stall = (x, z, ry, c, name) => S.at(x, z, ry, (k) => { k.box(4, 1.1, 1.4, [0x9a5f34, 0xd9964f], { y: 0.55 }); k.box(4.2, 0.12, 1.7, 0xfff3e0, { y: 1.12 }); for (const a of [-1, 1]) k.box(0.14, 3, 0.14, 0xfff3e0, { x: a * 1.95, y: 1.5, z: -0.6 }); for (let i = 0; i < 8; i++) k.box(0.53, 0.08, 2.3, i % 2 ? 0xfff3e0 : c, { x: -1.86 + i * 0.53, y: 3.0, z: 0.1, rx: 0.28 }); for (let i = 0; i < 7; i++) k.ball(0.17, [0xffd21f, 0xff5a8a, 0x5fe0c0][i % 3], { x: -1.5 + i * 0.5, y: 1.32, z: 0.1 }, 8); S.solid(0, 0, 4, 1.4, 1.2); S.sign(name, 0, 0.6, 0.72, 3.2, 0.75, { bg: '#ffd21f', fg: '#e5304a' }); });
  stall(-8, -17, 0, 0xe5304a, 'POPCORN'); stall(1, -18.5, 0, 0x2f86c9, 'RING TOSS'); stall(20, -4, -P2, 0xff8a1f, 'HOT DOGS'); stall(-22, 1, P2, 0x3fb56a, 'DUCK SHOOT'); stall(6, 18.5, Math.PI, 0xff5a8a, 'CANDY');
  // carousel
  S.at(0, 0, 0, (k) => { k.cyl(3.6, 3.8, 0.4, [0xb0243c, 0xe5304a], { y: 0.2 }, 28); k.cyl(0.8, 0.8, 4, 0xffd21f, { y: 2.2 }); S.round(0, 0, 3.7, 0.42); S.round(0, 0, 0.9, 4); });
  const car1 = S.mover((k) => { for (let i = 0; i < 12; i++) { k.add(new THREE.ConeGeometry(4.2, 1.5, 2, 1, false, i * TAU / 12, TAU / 12), i % 2 ? 0xfff3e0 : 0xe5304a, { y: 4.7 }); k.ball(0.13, 0xfff0a0, { x: Math.sin(i * TAU / 12) * 4.1, y: 3.95, z: Math.cos(i * TAU / 12) * 4.1 }, 8); } for (let i = 0; i < 6; i++) k.at(Math.sin(i * 1.047) * 2.7, 0, Math.cos(i * 1.047) * 2.7, i * 1.047 + P2, () => { k.cyl(0.05, 0.05, 3.6, 0xffd21f, { y: 2.2 }, 6); const c = [0xffffff, 0x8a5a34, 0xff8ab8][i % 3]; k.rbox(0.4, 0.5, 1.1, 0.16, c, { y: 1.4 }); k.rbox(0.28, 0.7, 0.32, 0.1, c, { y: 1.85, z: 0.55, rx: 0.4 }); k.rbox(0.24, 0.26, 0.5, 0.08, c, { y: 2.15, z: 0.8 }); k.rbox(0.44, 0.12, 0.4, 0.05, 0x3f9fe0, { y: 1.7 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.1, 0.6, 0.1, c, { x: a * 0.13, y: 0.95, z: b * 0.4, rx: b * 0.3 }); }); }, 0, 0, 0);
  S.anim.push((t) => { car1.rotation.y = t * 0.5; });
  // ferris wheel, far side
  S.at(6, -38, 0, (k) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.7, 20, 0.7, 0x4a5a9a, { x: a * 5, y: 9, z: b * 1.6, rz: a * 0.5 }); });
  const wheel = S.mover((k) => { for (const z of [-1.1, 1.1]) { k.torus(13, 0.28, 0xff5a8a, { z }, TAU, 44); k.torus(8, 0.16, 0xffd21f, { z }, TAU, 36); } for (let i = 0; i < 12; i++) { k.box(0.22, 26, 0.22, i % 2 ? 0xffd21f : 0x5fe0f0, { rz: i * TAU / 24 }); k.ball(0.35, 0xfff0a0, { x: Math.sin(i * TAU / 12) * 13, y: Math.cos(i * TAU / 12) * 13, z: 1.3 }, 8); } k.cyl(1.4, 1.4, 3, 0xe5304a, { rx: P2 }); }, 6, 17, -38, 0, false);
  const cabs = [...Array(12)].map((_, i) => S.mover((k) => { k.rbox(2.2, 1.8, 2, 0.3, [0xe5304a, 0xffd21f, 0x3f9fe0, 0x5fe08a][i % 4], { y: -1.4 }); k.box(2.24, 0.7, 1.4, 0xfff0a0, { y: -1.1 }); }, 6, 17, -38, 0, false));
  S.anim.push((t) => { wheel.rotation.z = -t * 0.12; cabs.forEach((m, i) => { const a = i * TAU / 12 + t * 0.12; m.position.set(6 + Math.sin(a) * 13, 17 + Math.cos(a) * 13, -38); }); });
  // light strings
  const poles = []; ring(10, 21.5, (x, z) => { S.at(x, z, 0, (k) => { k.cyl(0.08, 0.1, 5.6, INK, { y: 2.8 }, 6); S.round(0, 0, 0.14, 5); }); poles.push([x, z]); });
  poles.forEach(([x, z], i) => { const [a, b] = poles[(i + 1) % 10]; for (const [ex, ez, n] of [[a, b, 9], [0, 0, 13]]) for (let j = 0; j <= n; j++) { const t = j / n; S.d.ball(0.13, [0xffe08a, 0xff8ab8, 0x8af0ff, 0xc8ff8a][j % 4], { x: x + (ex - x) * t, z: z + (ez - z) * t, y: 5.5 - Math.sin(t * Math.PI) * 1.1 + (ex === 0 ? t * 0.4 : 0) }, 6); } });
  S.at(12, -13, 0.6, (k) => { k.box(1.2, 6, 0.4, [0xb0243c, 0xff5a5a], { y: 3 }); for (let i = 0; i < 7; i++) k.box(0.7, 0.36, 0.45, [0x5fe08a, 0xffd21f, 0xff8a1f][Math.min(2, i / 3 | 0)], { y: 1 + i * 0.6 }); k.cyl(0.5, 0.5, 0.3, 0xffd21f, { y: 6.2, rx: P2 }); k.cyl(0.7, 0.8, 0.5, INK, { y: 0.25, z: 1 }); S.solid(0, 0, 1.3, 0.6, 6); S.round(0, 1, 0.75, 0.5); });
  for (let i = 0; i < 5; i++) { const m = S.mover((k) => { for (let j = 0; j < 5; j++) { const a = j * 1.257; k.ball(0.34, [0xff5a5a, 0xffd21f, 0x3f9fe0, 0x5fe08a, 0xff8ab8][j], { x: Math.sin(a) * 0.45, y: 2.6 + (j % 2) * 0.5, z: Math.cos(a) * 0.45, sy: 1.2 }); k.tube([[0, 0, 0], [Math.sin(a) * 0.45, 2.3, Math.cos(a) * 0.45]], 0.015, 0xffffff, {}, 3); } }, [-12, 14, 9, -9, 23][i], 0.4, [8, 4, -20, 18, -14][i]); S.anim.push((t) => { m.rotation.x = Math.sin(t + i) * 0.08; m.rotation.z = Math.cos(t * 0.8 + i) * 0.08; }); }
  bench(S, 9, 9, 2.4); bench(S, -10, 7, 0.6 + P2); crate(S, 13, -4, 1.1, 0.3); crate(S, -13, -5, 1.2, 0.8);
  for (const [x, z] of [[8, -8], [-8, -9], [-13, 3], [13, 8], [2, 12], [19, -13], [-6, 17]]) S.barrel('firework', x, z);
  S.tufts(1800, (x, z) => Math.hypot(x, z) > 24.4);
  ring(34, 33, (x, z, a, i) => { if (!(z < -20 && x > -10 && x < 22)) tree(S, x, z, 7 + (i % 3) * 2, [0x1f4a5a, 0x3a8a7a], false); });
  S.mood = { top: 0x1c1650, mid: 0x7a3f9a, cloud: 0x9a5ab8, cloudShade: 0x5f3a90, sun: 0xffd0e8, sunI: 2.5, hemi: 0xb8a0ff, bounce: 0xff8a6a, hemiI: 1.9, fog: 0x5a3a88, fogNear: 34, fogFar: 130, dir: [0.4, 0.85, 0.55], cover: 0.58, stars: 1, sunDisc: 0xfff0f8 };
  S.cam = [5, 7.5, 2.7]; return S.finish([0x2f6f5a, 0x6fc08a]);
};

R.frost = () => {
  const S = new Stage(26, 22); S.matS = matS(); S.matD = matD();
  ground(S, 0xe9f3ff); S.at(6, 6, 0, (k, s) => { s.d.cyl(7.5, 7.5, 0.02, 0x8fd4f5, { y: 0.02, sx: 1.2 }, 34); s.d.cyl(6, 6, 0.02, 0xb8ebff, { y: 0.027, sx: 1.2 }, 30); for (let i = 0; i < 9; i++) s.d.flat(2.4, 0.07, 0xffffff, { x: (S.rnd() - 0.5) * 10, z: (S.rnd() - 0.5) * 8, y: 0.045, ry: S.rnd() * 3 }); }); S.ice.push([6, 6, 9, 7.5]);
  for (let i = 0; i < 40; i++) S.d.disc(1 + S.rnd() * 2.6, 0xd6e6fa, { x: (S.rnd() - 0.5) * 60, z: (S.rnd() - 0.5) * 50, y: 0.008 + i * 0.0001 }, 12);
  const cabin = (x, z, ry, solid = true) => S.at(x, z, ry, (k) => { for (let i = 0; i < 9; i++) { const y = 0.25 + i * 0.42; for (const s of [-1, 1]) { k.cyl(0.23, 0.23, 8.6, i % 2 ? 0x9a5f34 : 0xb0703f, { y, z: s * 3, rz: P2 }, 8); k.cyl(0.23, 0.23, 6.8, i % 2 ? 0x9a5f34 : 0xb0703f, { y: y + 0.12, x: s * 4, rx: P2 }, 8); } } k.box(7.8, 3.9, 5.8, 0x7a4a28, { y: 1.95 }); k.ext([[-5.2, 0], [5.2, 0], [0, 3.6]], 8, [0xc8dcf4, 0xffffff], { y: 3.8 }, 0.12); k.ext([[-4.6, 0], [4.6, 0], [0, 3.1]], 8.2, 0x7a4a28, { y: 3.8 }, 0.02); k.box(1.4, 2.5, 0.3, 0xb0243c, { y: 1.3, z: 3.15 }); k.torus(0.32, 0.1, 0x2f8f5a, { y: 1.8, z: 3.35 }); for (const a of [-1, 1]) { k.box(1.6, 1.3, 0.3, 0xffe08a, { x: a * 2.5, y: 2, z: 3.12 }); k.box(1.8, 0.14, 0.4, 0xffffff, { x: a * 2.5, y: 1.3, z: 3.2 }); k.box(0.1, 1.3, 0.36, 0x7a4a28, { x: a * 2.5, y: 2, z: 3.12 }); } k.box(1.1, 3, 1.1, 0x8a94b0, { x: 2.6, y: 6.2, z: -1 }); k.box(1.3, 0.3, 1.3, 0xffffff, { x: 2.6, y: 7.8, z: -1 }); for (let i = 0; i < 15; i++) k.ball(0.1, [0xff4a5a, 0x5fe08a, 0xffd21f, 0x6ac0ff][i % 4], { x: -4.4 + i * 0.63, y: 3.62 - (i % 2) * 0.1, z: 3.6 }, 6); if (solid) S.solid(0, 0, 9, 6.8, 4.4); });
  cabin(-14, -15, 0.2); cabin(16, -17, -0.25); cabin(-31, 8, P2, false); cabin(31, 4, -P2, false);
  // the big tree
  S.at(-3, -4, 0, (k) => { k.cyl(0.4, 0.55, 1.4, WOOD, { y: 0.7 }); for (let i = 0; i < 5; i++) { k.cone(3 - i * 0.52, 2.5, [0x1d5a4a, 0x2f9a60], { y: 2.3 + i * 1.45 }, 14); for (let j = 0; j < 11 - i * 2; j++) { const a = j / (11 - i * 2) * TAU + i, r = 2.72 - i * 0.49; k.ball(0.17, [0xff4a5a, 0xffd21f, 0x6ac0ff, 0xff8ab8][(i + j) % 4], { x: Math.sin(a) * r, z: Math.cos(a) * r, y: 1.3 + i * 1.45 }, 8); } } k.ext([...Array(10)].map((_, i) => { const r = i % 2 ? 0.26 : 0.6, a = i * Math.PI / 5; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.2, 0xffd21f, { y: 9.9 }); S.round(0, 0, 1.3, 7); });
  for (const [x, z, c, t] of [[-5.4, -2.2, 0xe5304a, 0xffd21f], [-0.8, -1.6, 0x2f86c9, 0xffffff], [-6, -4.8, 0x3fb56a, 0xe5304a], [0.3, -5.2, 0x8f6cf0, 0xffd21f]]) S.at(x, z, S.rnd(), (k) => { k.box(0.9, 0.8, 0.9, c, { y: 0.4 }); k.box(0.16, 0.82, 0.92, t, { y: 0.4 }); k.box(0.92, 0.82, 0.16, t, { y: 0.4 }); for (const s of [-1, 1]) k.torus(0.14, 0.045, t, { x: s * 0.13, y: 0.9, rz: s * 0.6 }); S.solid(0, 0, 0.9, 0.9, 0.85); });
  for (const [x, z, r] of [[13, -7, 0.4], [-18, 7, 2], [20, 15, 3.6]]) S.at(x, z, r, (k) => { k.ball(0.72, 0xffffff, { y: 0.6 }); k.ball(0.52, 0xffffff, { y: 1.5 }); k.ball(0.38, 0xffffff, { y: 2.2 }); k.cone(0.07, 0.4, 0xff8a1f, { y: 2.2, z: 0.5, rx: P2 }, 7); for (const s of [-1, 1]) { k.ball(0.05, INK, { x: s * 0.14, y: 2.3, z: 0.34 }); k.cyl(0.03, 0.04, 0.9, WOOD, { x: s * 0.75, y: 1.7, rz: s * -1 }, 5); } k.torus(0.34, 0.09, 0xe5304a, { y: 1.9, rx: P2 }); k.cyl(0.26, 0.26, 0.4, INK, { y: 2.65 }); k.cyl(0.42, 0.42, 0.06, INK, { y: 2.48 }); S.round(0, 0, 0.7, 2.4); });
  S.at(-12, 12, 0, (k) => { for (let i = 0; i < 8; i++) k.rock(0.3, STEEL, { x: Math.sin(i * 0.785) * 0.9, z: Math.cos(i * 0.785) * 0.9, y: 0.12 }, i % 5 + 1); for (let i = 0; i < 4; i++) k.cyl(0.1, 0.1, 1.2, WOOD, { y: 0.3, rz: 1.1, ry: i * 0.8 }, 6); S.round(0, 0, 0.9, 0.5); }); S.fire = [-12, 0.5, 12];
  for (const [x, z, r] of [[-14.4, 12, P2], [-12, 14.6, Math.PI], [-9.6, 12, -P2]]) S.at(x, z, r, (k) => { k.cyl(0.3, 0.3, 2, WOOD, { y: 0.3, rz: P2 }, 9); S.solid(0, 0, 2, 0.6, 0.55); });
  for (const [x, z, h] of [[-23, -6, 7], [23, -4, 7.5], [-22, 17, 6], [15, 18, 7], [1, 18, 6.5], [22, 7, 6], [4, -17, 7], [-7, 19, 6]]) pine(S, x, z, h);
  ring(44, 36, (x, z, a, i) => pine(S, x * (1 + (i % 3) * 0.13), z * (1 + (i % 3) * 0.13), 8 + (i % 4) * 2, true, false));
  ring(12, 105, (x, z, a, i) => { const h = 34 + (i * 5 % 4) * 10; S.d.cone(30, h, [0x8fa8d0, 0xc8d8f0], { x, z, y: h / 2 - 4 }, 6); S.d.cone(15, h * 0.5, 0xffffff, { x, z, y: h * 0.75 - 3.6 }, 6); });
  // ski lift overhead
  S.at(12, -23.5, 0, (k) => { k.cyl(0.25, 0.3, 11, STEEL, { y: 5.5 }); k.box(4, 0.3, 0.5, 0xe5304a, { y: 11 }); }); S.at(-20, -23.5, 0, (k) => { k.cyl(0.25, 0.3, 11, STEEL, { y: 5.5 }); k.box(4, 0.3, 0.5, 0xe5304a, { y: 11 }); }); S.d.box(120, 0.05, 0.05, INK, { y: 11.2, z: -23.5 });
  for (let i = 0; i < 6; i++) { const m = S.mover((k) => { k.cyl(0.05, 0.05, 2.4, INK, { y: -1.2 }, 6); k.rbox(2, 0.14, 0.7, 0.05, 0xe5304a, { y: -2.7 }); k.rbox(2, 0.9, 0.12, 0.05, 0xe5304a, { y: -2.2, z: -0.35 }); }, 0, 11.2, -23.5, 0, false); S.anim.push((t) => { m.position.x = ((t * 2.2 + i * 18) % 108) - 54; m.rotation.z = Math.sin(t + i) * 0.05; }); }
  for (const [x, z] of [[9, -10], [-9, 5], [20, 1], [-17, -4], [4, 16], [-4, -12], [13, 12]]) S.barrel('cryo', x, z);
  S.mood = { top: 0x3f7fd0, mid: 0xdff0ff, cloud: 0xffffff, cloudShade: 0xc0d8f5, sun: 0xfff0dc, sunI: 2.6, hemi: 0xc8e0ff, bounce: 0xa8bce8, hemiI: 1.75, fog: 0xd8eaff, fogNear: 34, fogFar: 150, dir: [0.65, 0.65, 0.5], cover: 0.46, air: 'snow' };
  S.cam = [1.5, 3.5, 2.7]; return S.finish();
};

R.hospital = () => {
  const S = new Stage(25, 20); S.matS = matS(); S.matD = matD();
  ground(S, 0x9fc4c0); tiles(S, 27, 22, 2, 0xdcefeb, 0xb4d8d2); room(S, 0x9fd4cc, 7.5, { trim: 0x3f8f98, band: 0x3f8f98, ceil: 0xc8dedc, beam: 0x8fb4b8, light: 0xf4ffff });
  S.d.flat(3, 60, 0xe5304a, { x: 0, y: 0.014, sx: 0.12 }); S.d.flat(0.3, 60, 0x3f9fe0, { x: 0.8, y: 0.014 }); S.d.flat(0.3, 60, 0xffd21f, { x: -0.8, y: 0.014 });
  const bed = (x, z, ry, c) => S.at(x, z, ry, (k) => { k.rbox(1.3, 0.3, 2.7, 0.1, 0xffffff, { y: 0.85 }); k.rbox(1.34, 0.32, 1.7, 0.1, c, { y: 0.87, z: 0.5 }); k.rbox(0.9, 0.2, 0.5, 0.08, 0xffffff, { y: 1.05, z: -1 }); k.box(1.4, 0.12, 2.8, 0x8791ab, { y: 0.62 }); k.box(1.4, 0.8, 0.08, 0xc3cbdd, { y: 1.05, z: -1.4 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { k.cyl(0.04, 0.04, 0.6, 0x8791ab, { x: a * 0.6, y: 0.35, z: b * 1.2 }, 6); k.cyl(0.1, 0.1, 0.07, INK, { x: a * 0.6, y: 0.1, z: b * 1.2, rz: P2 }, 8); } S.solid(0, 0, 1.4, 2.8, 1); });
  const curtain = (x, z, ry, c) => S.at(x, z, ry, (k) => { k.cyl(0.04, 0.04, 4, 0xc3cbdd, { y: 3, rz: P2 }, 6); for (let i = 0; i < 13; i++) k.box(0.32, 2.5, 0.1 + (i % 2) * 0.12, i % 2 ? c : new THREE.Color(c).multiplyScalar(0.85).getHex(), { x: -1.9 + i * 0.32, y: 1.7 }); S.solid(0, 0, 4, 0.25, 3); });
  for (let i = 0; i < 4; i++) { bed(-21 + i * 6, -17, 0, [0x6ac0ff, 0xff8ab8, 0x8fe0a0, 0xffd21f][i]); curtain(-18 + i * 6, -16, P2, 0x5fc0c0); }
  bed(10, 3, 1.2, 0x6ac0ff); bed(-9, 6, 0.4, 0xff8ab8); bed(17, 12, 2.6, 0x8fe0a0);
  S.at(12, -12, 0, (k) => { k.rbox(9, 1.15, 1.3, 0.1, [0x3f8f98, 0x6ac4c4], { y: 0.57 }); k.rbox(1.3, 1.15, 5, 0.1, [0x3f8f98, 0x6ac4c4], { x: -3.9, y: 0.57, z: -2.4 }); k.rbox(9.2, 0.12, 1.5, 0.04, 0xffffff, { y: 1.2 }); for (const x of [-1.5, 2]) { k.rbox(0.9, 0.6, 0.1, 0.03, INK, { x, y: 1.65 }); k.box(0.1, 0.3, 0.1, INK, { x, y: 1.35 }); } S.solid(0, 0, 9.2, 1.5, 1.26); S.solid(-3.9, -2.4, 1.3, 5, 1.2); });
  S.sign('RECEPTION', 12, 5.4, -20.6, 7, 1.5, { bg: '#3f8f98' }); S.sign('ST. MORTIS', 0, 5.6, 20.6, 11, 1.9, { ry: Math.PI, bg: '#ffffff', fg: '#e5304a' }); S.sign('MORGUE\n(FULL)', -25.6, 4.2, -4, 5, 2.2, { ry: P2, bg: '#23263a', fg: '#9cff5a' }); S.sign('QUIET\nPLEASE', 25.6, 4.2, 4, 4.4, 2.2, { ry: -P2, bg: '#ffd21f', fg: '#23263a' });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) S.at(s * 25.8, -13 + i * 13 + (s > 0 ? -3 : 5), s > 0 ? -P2 : P2, (k, st) => { st.d.box(3.6, 3, 0.2, 0xffffff, { y: 3 }); st.d.box(3.2, 2.6, 0.25, [0x1c2458, 0x5a5fc0], { y: 3 }); st.d.ball(0.45, 0xfff6d0, { x: 0.8, y: 3.7, z: 0.1, sz: 0.2 }); st.d.box(0.1, 2.6, 0.3, 0xffffff, { y: 3 }); });
  const iv = (x, z) => S.at(x, z, 0, (k) => { k.cyl(0.03, 0.03, 2.1, 0xc3cbdd, { y: 1.05 }, 6); k.box(0.5, 0.04, 0.04, 0xc3cbdd, { y: 2.1 }); k.rbox(0.2, 0.34, 0.1, 0.03, 0xff6a7a, { x: 0.2, y: 1.85 }); k.cyl(0.3, 0.3, 0.06, 0x8791ab, { y: 0.05 }, 8); });
  iv(-22.8, -16); iv(-10.6, -16); iv(8.4, 3.6); iv(-10.4, 6);
  const chair = (x, z, ry) => S.at(x, z, ry, (k) => { for (const a of [-1, 1]) { k.torus(0.36, 0.05, INK, { x: a * 0.4, y: 0.4, ry: P2 }); k.cyl(0.1, 0.1, 0.06, INK, { x: a * 0.34, y: 0.1, z: 0.5, rz: P2 }, 8); } k.rbox(0.65, 0.1, 0.6, 0.03, 0x2f86c9, { y: 0.55 }); k.rbox(0.65, 0.7, 0.1, 0.03, 0x2f86c9, { y: 0.95, z: -0.32 }); S.solid(0, 0, 0.85, 0.9, 0.7); });
  chair(4, 12, 0.7); chair(-15, -2, 2); chair(20, -2, 4);
  for (let i = 0; i < 4; i++) S.at(-20 + i * 1.3, 17, Math.PI, (k) => { k.rbox(1.1, 0.12, 0.9, 0.04, 0xff8a1f, { y: 0.55 }); k.rbox(1.1, 0.8, 0.12, 0.04, 0xff8a1f, { y: 0.95, z: -0.4 }); k.box(1, 0.5, 0.08, INK, { y: 0.27 }); S.solid(0, 0, 1.3, 0.9, 0.6); });
  for (const [x, z] of [[-4, -8], [4, 8]]) S.at(x, z, 0, (k) => { k.box(1, 7.4, 1, [0x7fbab8, 0xc8e8e4], { y: 3.7 }); k.box(1.2, 0.6, 1.2, 0x3f8f98, { y: 0.3 }); k.box(0.7, 0.2, 1.04, 0xe5304a, { y: 2.6 }); k.box(0.2, 0.7, 1.04, 0xe5304a, { y: 2.6 }); S.solid(0, 0, 1.1, 1.1, 7); });
  for (const [x, z] of [[-12, -9], [6, -4], [21, 7], [-17, 9], [0, 15], [-3, 1], [21, -9]]) S.barrel('oxygen', x, z);
  S.mood = { indoor: true, top: 0x8fb8b8, mid: 0x8fb8b8, sun: 0xeafff8, sunI: 2.6, hemi: 0xc8f4f0, bounce: 0x7a6fa8, hemiI: 2, fog: 0x8ec4c0, fogNear: 32, fogFar: 95, dir: [0.3, 1, 0.4] };
  S.cam = [-5, 11, 0.5]; return S.finish();
};

const CC = [0xe5503a, 0x2f86c9, 0x3f9f6a, 0xffb02a, 0x8f5fc0, 0xe8edf5];
const container = (S, x, z, ry, c, y = 0) => S.at(x, z, ry, (k) => { const lo = new THREE.Color(c).multiplyScalar(0.68).getHex(); k.box(2.5, 2.5, 6.2, [lo, c], { y: 1.3 }); for (let i = 0; i < 15; i++) k.box(2.62, 2.1, 0.17, c, { y: 1.3, z: -2.8 + i * 0.4 }); for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box(0.18, 2.6, 0.18, lo, { x: a * 1.24, y: 1.3, z: b * 3.08 }); k.box(1.1, 2.2, 0.08, c, { x: a * 0.58, y: 1.3, z: 3.14 }); k.cyl(0.03, 0.03, 2.2, 0xe8edf5, { x: a * 0.3, y: 1.3, z: 3.22 }, 6); } S.solid(0, 0, 2.6, 6.3, 2.6); }, y);
R.harbor = () => {
  const S = new Stage(26, 21); S.matS = matS(); S.matD = matD();
  S.d.flat(300, 300, 0x3f8fa0, { y: -1.4 }); S.d.box(64, 1.4, 52, 0x9aa4ae, { y: -0.7 }); S.d.flat(64, 52, 0xa8b2ba, { y: 0.005 }); for (let i = -8; i < 9; i++) S.d.flat(0.08, 52, 0x86909a, { x: i * 4, y: 0.01 }); for (let i = -6; i < 7; i++) S.d.flat(64, 0.08, 0x86909a, { z: i * 4, y: 0.01 });
  for (const s of [-1, 1]) { S.d.flat(56, 0.35, 0xffd21f, { z: s * 21.6, y: 0.016 }); for (let i = -6; i <= 6; i++) S.at(i * 4.4, s * 23, 0, (k) => { k.cyl(0.28, 0.36, 0.7, 0xffb02a, { y: 0.35 }); k.cyl(0.42, 0.42, 0.2, 0xffb02a, { y: 0.75 }); }); }
  S.d.flat(5, 24, 0xc4cad0, { x: 0, y: 0.012 }); for (let i = 0; i < 6; i++) S.d.flat(0.3, 2, 0xffffff, { x: 0, z: -10 + i * 4, y: 0.018 });
  container(S, -13, -10, 0, CC[0]); container(S, -10.3, -10, 0, CC[1]); container(S, -11.6, -10, 0, CC[3], 2.6); container(S, 12, -13, P2, CC[2]); container(S, 18.5, -13, P2, CC[4]); container(S, 13.4, 9, 0.15, CC[1]); container(S, -16, 10, P2 - 0.1, CC[5]); container(S, -16, 13, P2, CC[0]); container(S, -15.4, 11.6, P2, CC[2], 2.6); container(S, 21, 3, 0, CC[3]);
  crate(S, 9.8, 9.2, 1.3, 0.2); crate(S, 9.7, 7.4, 1.1, 0.5); crate(S, -7.8, -8.6, 1.35, 0.1); crate(S, -11.8, 9.6, 1.3, 0.3); crate(S, 8, -11.5, 1.3, 0.4); parcel(S, 5, 2, 1.2, 1, 1, 0.5); parcel(S, -4, 13, 1.4, 1.1, 1.1, 0.2, 0, 0x14a3a0);
  S.at(3, -8, 2.3, (k) => { k.rbox(1.6, 0.9, 2.4, 0.12, [0xe09a10, 0xffc93a], { y: 0.85 }); k.box(1.4, 0.1, 1.2, INK, { y: 2.4 }); for (const a of [-1, 1]) { for (const b of [-1, 1]) k.box(0.08, 1.2, 0.08, INK, { x: a * 0.62, y: 1.8, z: b * 0.5 }); for (const b of [-0.8, 0.8]) k.cyl(0.36, 0.36, 0.3, INK, { x: a * 0.75, y: 0.36, z: b, rz: P2 }); k.box(0.12, 2.8, 0.14, 0x636d8a, { x: a * 0.4, y: 1.5, z: 1.35 }); k.box(0.16, 0.06, 1.3, 0xaab4c8, { x: a * 0.4, y: 0.3, z: 2 }); } S.solid(0, 0, 1.7, 2.6, 1.4); });
  for (const [x, z, r] of [[-24, -19, 0.6], [24, 19, Math.PI + 0.6], [-24, 19, 2.4], [6, 19.5, Math.PI]]) lamp(S, x, z, r, 0xd8f8ff);
  // gantry crane, hook and load
  for (const s of [-1, 1]) S.at(0, s * 27, 0, (k) => { for (const a of [-1, 1]) k.box(1, 15, 1, [0xc84a1a, 0xff8a3a], { x: a * 5, y: 7.5 }); k.box(11, 0.8, 0.9, 0xff8a3a, { y: 11 }); }); S.k.box(1.6, 1.4, 60, [0xc84a1a, 0xff8a3a], { x: -4, y: 15.5 }); S.k.box(1.6, 1.4, 60, [0xc84a1a, 0xff8a3a], { x: 4, y: 15.5 });
  const load = S.mover((k) => { k.box(2.5, 2.5, 6.2, [0x8f1f2f, 0xe5304a], { y: 1.25 }); for (let i = 0; i < 15; i++) k.box(2.62, 2.1, 0.17, 0xe5304a, { y: 1.25, z: -2.8 + i * 0.4 }); for (const a of [-1, 1]) k.tube([[a * 1.1, 2.5, a * 2.8], [0, 5, 0]], 0.05, INK, {}, 4); k.box(0.8, 0.5, 0.8, 0xffd21f, { y: 5 }); k.cyl(0.05, 0.05, 20, INK, { y: 15 }, 6); }, 0, 9.5, 0); S.crane = { mesh: load, period: 15 };
  // ship and far shore
  S.at(0, -62, 0, (k) => { k.ext([[-34, 0], [-30, -9], [28, -9], [36, 0.8]], 14, [0x7a1f2f, 0x23305c], { y: 7 }, 0.1); for (let i = 0; i < 9; i++) for (let j = 0; j < 2 + (i % 3); j++) k.box(6, 3, 10, CC[(i * 2 + j) % 6], { x: -14 + i * 5, y: 8.6 + j * 3.05, sx: 0.8 }); k.box(9, 11, 11, 0xf4f6fb, { x: -26, y: 12.5 }); k.box(9.2, 1.4, 11.2, 0x2c3a5c, { x: -26, y: 16 }); k.cyl(1.4, 1.6, 5, 0xff6a1a, { x: -28, y: 20 }); });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { container(S, s * 30, -16 + i * 8, 0, CC[(i + (s > 0 ? 2 : 0)) % 6]); container(S, s * 30, -16 + i * 8, 0, CC[(i + 3) % 6], 2.6); if (i % 2) container(S, s * 30, -16 + i * 8, 0, CC[(i + 1) % 6], 5.2); }
  ring(18, 120, (x, z, a, i) => { if (z > -60) { const h = 12 + (i * 7 % 6) * 6; S.d.box(14, h, 14, [0x5f8fa8, 0x9ac4d0], { x, z, y: h / 2, ry: a }); } });
  for (const [x, z] of [[-5, -13], [9, 14], [-20, 0], [17, -4], [-7, 3], [6, -16], [-3, 18]]) S.barrel('gas', x, z);
  S.mood = { top: 0x5fa8c0, mid: 0xf0e2c0, cloud: 0xfffaf0, cloudShade: 0xb8ccd0, sun: 0xffe8c0, sunI: 2.7, hemi: 0xd0f0f0, bounce: 0x8a94a0, hemiI: 1.9, fog: 0xc8dcd4, fogNear: 28, fogFar: 125, dir: [0.7, 0.6, -0.5], cover: 0.44 };
  S.cam = [4, 5.5, -2.4]; return S.finish();
};

R.hub = () => {
  const S = new Stage(27, 22); S.matS = matS(); S.matD = matD();
  ground(S, 0x4a5070); tiles(S, 28, 24, 4, 0x5f6688, 0x565d80); room(S, 0x3a4270, 11, { trim: 0xff6a1a, band: 0xff6a1a, ceil: 0x2a3058, beam: 0xff6a1a, light: 0xfff0d0 });
  const belt = (x, z, w, d, vx, vz) => { S.at(x, z, 0, (k, s) => { s.d.flat(w, d, 0x23263a, { y: 0.03 }); const L = Math.max(w, d); for (const a of [-1, 1]) vx ? k.box(w, 0.16, 0.2, 0xffd21f, { y: 0.08, z: a * d / 2 }) : k.box(0.2, 0.16, d, 0xffd21f, { y: 0.08, x: a * w / 2 }); }); S.belts.push({ x, z, hw: w / 2, hd: d / 2, vx, vz });
    const ms = []; const n = Math.floor(Math.max(w, d) / 2.4); for (let i = 0; i < n; i++) ms.push(S.mover((k) => k.ext([[-0.7, -0.4], [0, 0.35], [0.7, -0.4], [0.7, 0], [0, 0.75], [-0.7, 0]], 0.02, 0xff8a3a, { rx: P2, rz: 0 }, 0), x, 0.045, z, Math.atan2(-vx, -vz), false)); const L = Math.max(w, d); S.anim.push((t) => ms.forEach((m, i) => { const p = ((i / n * L + t * Math.hypot(vx, vz)) % L) - L / 2; if (vx) m.position.x = x + Math.sign(vx) * p; else m.position.z = z + Math.sign(vz) * p; })); };
  belt(0, -11, 46, 3, 4.5, 0); belt(0, 11, 46, 3, -4.5, 0); belt(-20, 0, 3, 18, 0, -4.5); belt(20, 0, 3, 18, 0, 4.5);
  // sorting machine in the middle
  S.at(0, 0, 0, (k) => { k.cyl(3, 3.4, 1.2, [0x23263a, 0x434a78], { y: 0.6 }, 20); k.cyl(3.45, 3.45, 0.2, 0xffd21f, { y: 0.3 }, 20); k.cyl(1.1, 1.5, 7, [0xd84f0a, 0xff8a3a], { y: 4.5 }); k.cyl(2, 1.2, 1.6, 0x434a78, { y: 8.6 }); S.round(0, 0, 3.3, 1.2); S.round(0, 0, 1.4, 8); });
  const arms = S.mover((k) => { for (let i = 0; i < 3; i++) k.at(0, 0, 0, i * 2.094, () => { k.box(0.5, 0.5, 4.6, [0xff6a1a, 0xffa04a], { z: 2.6 }); k.box(0.4, 1.6, 0.4, 0x8791ab, { y: -0.8, z: 4.8 }); k.box(1.2, 0.2, 0.2, 0x8791ab, { y: -1.6, z: 4.8 }); k.box(0.9, 0.8, 0.8, [0xb8834a, 0xdcae72], { y: -2.1, z: 4.8 }); k.box(0.16, 0.82, 0.82, 0xff6a1a, { y: -2.1, z: 4.8 }); }); }, 0, 6, 0); S.anim.push((t) => { arms.rotation.y = t * 0.7; });
  for (const [x, z, n] of [[-12, -5, 3], [12, 5, 3], [-11, 5.5, 2], [12, -5, 2]]) { for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) parcel(S, x + (j - (n - i - 1) / 2) * 1.5, z + (i % 2) * 0.1, 1.35, 1.0, 1.2, (S.rnd() - 0.5) * 0.25, i * 1.0, [0xff6a1a, 0x14a3a0, 0xe5304a][(i + j) % 3]); }
  for (const s of [-1, 1]) for (let i = -2; i <= 2; i++) S.at(i * 10, s * 20.6, s > 0 ? Math.PI : 0, (k) => { for (let r = 0; r < 4; r++) { k.box(8.6, 0.14, 1.8, 0x3f78d8, { y: 0.4 + r * 1.7 }); let x = -3.6; while (x < 3.8) { const w = 0.8 + S.rnd() * 0.9, h = 0.6 + S.rnd() * 0.7; if (S.rnd() > 0.15) { k.box(w, h, 1.2, [0xb8834a, 0xdcae72], { x: x + w / 2, y: 0.48 + r * 1.7 + h / 2 }); k.box(w * 0.2, h * 1.01, 1.21, [0xff6a1a, 0x14a3a0, 0xffd21f][r % 3], { x: x + w / 2, y: 0.48 + r * 1.7 + h / 2 }); } x += w + 0.12; } } for (const a of [-1, 1]) k.box(0.2, 7, 1.9, 0xff6a1a, { x: a * 4.4, y: 3.5 }); S.solid(0, 0, 9, 2, 7); });
  S.sign('RETURN TO SENDER', 0, 8.9, -22.6, 17, 2.2, { bg: '#ff6a1a', glow: true }); S.sign('ZOMBIES SINCE\nLAST ACCIDENT: 0', 27.6, 6.4, 0, 9, 3.2, { ry: -P2, bg: '#14162b', fg: '#a8f03a', glow: true, border: '#ffd21f' }); S.sign('DEAD ON\nDELIVERY', -27.6, 6.4, 0, 9, 3.4, { ry: P2, bg: '#ffffff', fg: '#ff6a1a', border: '#14162b' }); S.sign('SMILE! YOU ARE FAMILY', 0, 8.9, 22.6, 14, 1.8, { ry: Math.PI, bg: '#ffd21f', fg: '#14162b' });
  van(S, -23.4, 15.8, P2 + 0.2); van(S, 23.6, -15.8, -P2 + 0.1, 0x14a3a0);
  for (const [x, z] of [[-7, -7.5], [7, 7.5], [-15, 1], [15, -1], [-5, 15.5], [6, -15.5], [23, 8]]) S.barrel('gas', x, z);
  S.mood = { indoor: true, top: 0x2a3058, mid: 0x2a3058, sun: 0xffecd0, sunI: 2.9, hemi: 0xb0b8ff, bounce: 0xc07a5a, hemiI: 2.2, fog: 0x39406e, fogNear: 34, fogFar: 105, dir: [0.35, 1, 0.25], air: 'dust' };
  S.cam = [-6, 7.5, -0.5]; return S.finish();
};

export function buildScene(id) { return R[id](); }
export const SCENE_IDS = Object.keys(R);
