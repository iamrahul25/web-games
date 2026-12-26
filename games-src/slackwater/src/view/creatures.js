// Everything that moves by itself. All of it red.
import * as THREE from 'three';
import { Geo, facet, ring, outline } from './facet.js';
import { C, mul, mix, hex } from './palette.js';

const G = () => new THREE.Group();
// a tube along a list of points, with a radius (or [rx, ry]) at each
export function tube(g, pts, rad, n, cols, squash = 1) {
  const up = new THREE.Vector3(0, 1, 0), rings = [];
  pts.forEach((p, i) => {
    const a = new THREE.Vector3(...pts[Math.max(0, i - 1)]), b = new THREE.Vector3(...pts[Math.min(pts.length - 1, i + 1)]);
    const f = b.sub(a).normalize(), s = new THREE.Vector3().crossVectors(up, f);
    if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize();
    const u = new THREE.Vector3().crossVectors(f, s);
    const r = Array.isArray(rad[i]) ? rad[i] : [rad[i], rad[i] * squash];
    rings.push(Array.from({ length: n }, (_, k) => { const t = (k / n) * Math.PI * 2 + Math.PI / 2; return [0, 1, 2].map((q) => p[q] + s.getComponent(q) * Math.cos(t) * r[0] + u.getComponent(q) * Math.sin(t) * r[1]); }));
  });
  const one = !Array.isArray(cols[0]);
  g.skin(rings, one ? cols : cols[0], one ? {} : { cols });
  return g;
}
const joint = (parent, mat, x, y, z, build) => { const j = G(); j.position.set(x, y, z); if (build) { const g = new Geo(); build(g); j.add(g.mesh(mat)); } parent.add(j); return j; };

class Creature {
  constructor() { this.mat = facet({ side: THREE.DoubleSide }); this.group = G(); this.body = G(); this.group.add(this.body); this.t = Math.random() * 10; this.hit = 0; this.move = 0; this.dead = false; }
  attack() { this.hit = 1; }
  step(dur) { this.move = 1; this.mdur = dur; }
  update(dt) { this.t += dt; this.hit = Math.max(0, this.hit - dt / 0.34); this.move = Math.max(0, this.move - dt / (this.mdur || 0.25)); this.animate(dt); }
  dispose() { this.group.traverse((m) => m.geometry?.dispose()); this.mat.dispose(); }
}

export class Heron extends Creature {
  constructor() {
    super();
    const b = this.body, m = this.mat;
    joint(b, m, 0.035, 0, 0, (g) => { tube(g, [[0, 0.46, 0], [0.005, 0.24, 0.03], [0, 0.01, 0]], [0.017, 0.013, 0.013], 4, C.redDark); g.box(-0.035, 0, -0.04, 0.035, 0.014, 0.08, C.redDark); });
    this.leg = joint(b, m, -0.035, 0.45, 0, (g) => tube(g, [[0, 0, 0], [0, -0.13, 0.1], [0, -0.17, -0.06]], [0.017, 0.013, 0.012], 4, C.redDark));
    this.trunk = joint(b, m, 0, 0.5, 0, (g) => {
      tube(g, [[0, 0.03, -0.32], [0, 0.04, -0.15], [0, 0.04, 0.03], [0, 0.09, 0.16]], [[0.012, 0.02], [0.09, 0.075], [0.105, 0.1], [0.05, 0.055]], 6, [C.redDark, C.red, C.red, C.redLight]);
      for (const s of [-1, 1]) {
        g.poly([[s * 0.1, 0.1, 0.09], [s * 0.125, 0.0, 0.02], [s * 0.09, 0.02, -0.3], [s * 0.07, 0.12, -0.14]], C.redDark);
        g.poly([[s * 0.125, 0.0, 0.02], [s * 0.085, -0.04, -0.12], [s * 0.05, 0.0, -0.38], [s * 0.09, 0.02, -0.3]], C.ink);
      }
    });
    // neck of four short bones so it can whip forward
    const cols = [C.redLight, C.cream, C.cream, C.cream];
    let p = this.trunk; this.neck = [];
    const len = 0.115;
    for (let i = 0; i < 4; i++) {
      const j = joint(p, m, 0, i ? len : 0.1, i ? 0 : 0.13, (g) => tube(g, [[0, 0, 0], [0, len * 1.04, 0]], [0.05 - i * 0.008, 0.044 - i * 0.008], 6, cols[i]));
      this.neck.push(j); p = j;
    }
    this.head = joint(p, m, 0, len, 0, (g) => {
      tube(g, [[0, 0.0, -0.05], [0, 0.02, 0.0], [0, 0.01, 0.07]], [0.02, 0.043, 0.026], 6, C.red);
      tube(g, [[0, 0.008, 0.06], [0, 0.0, 0.16], [0, -0.012, 0.29]], [0.024, 0.016, 0.002], 4, [C.gold, C.orange]);
      g.poly([[0, 0.05, 0.02], [0.012, 0.03, -0.04], [0, 0.07, -0.2]], C.ink); g.poly([[0, 0.05, 0.02], [0, 0.07, -0.2], [-0.012, 0.03, -0.04]], C.ink);
      for (const s of [-1, 1]) g.box(s * 0.032 - 0.006, 0.02, 0.018, s * 0.032 + 0.006, 0.036, 0.034, C.cream);
    });
    this.rest = [-0.75, 0.05, 0.75, 0.55]; this.lunge = [1.0, 0.35, 0.1, 0.0];
  }
  animate() {
    const k = Math.sin(Math.min(1, this.hit * 1.0) * Math.PI) ** 0.6 * (this.hit > 0 ? 1 : 0), s = Math.sin(this.t * 1.5) * 0.05;
    this.neck.forEach((n, i) => { n.rotation.x = this.rest[i] * (1 - k) + this.lunge[i] * k + (i % 2 ? s : -s); });
    this.head.rotation.x = -0.55 * (1 - k) - 1.35 * k + 0.0 - s;
    this.head.rotation.y = Math.sin(this.t * 0.7) * Math.sin(this.t * 0.31) * 0.35 * (1 - k);
    this.trunk.rotation.x = k * 0.35; this.trunk.position.y = 0.5 + s * 0.12;
    this.leg.rotation.x = Math.sin(this.t * 0.6) * 0.08;
  }
}

export class Crab extends Creature {
  constructor() {
    super();
    const m = this.mat;
    this.shell = joint(this.body, m, 0, 0.17, 0, (g) => {
      const o = [[-0.13, 0.17], [0.13, 0.17], [0.27, 0.05], [0.25, -0.1], [0.12, -0.19], [-0.12, -0.19], [-0.25, -0.1], [-0.27, 0.05]];
      g.prism(o.map((p) => [p[0] * 0.8, p[1] * 0.8]), -0.055, 0, C.redDark, { s: 1.25 });
      g.prism(o, 0, 0.09, C.red, { s: 0.62, side: C.red });
      g.poly([[-0.07, 0.097, 0.06], [0.07, 0.097, 0.06], [0.04, 0.097, -0.07], [-0.04, 0.097, -0.07]], C.redLight);
      for (const s of [-1, 1]) { g.prism(outline(4, 0.03, s * 0.17, 0.0, 0.3), 0.04, 0.12, C.cream, { s: 0.1 }); g.prism(outline(4, 0.026, s * 0.1, -0.1, 0.3), 0.05, 0.13, C.cream, { s: 0.1 }); }
      for (const s of [-1, 1]) { g.box(s * 0.05 - 0.01, 0.02, 0.15, s * 0.05 + 0.01, 0.1, 0.17, C.redDark); g.box(s * 0.05 - 0.02, 0.09, 0.145, s * 0.05 + 0.02, 0.125, 0.185, C.cream); g.box(s * 0.05 - 0.009, 0.098, 0.18, s * 0.05 + 0.009, 0.118, 0.19, C.ink); }
    });
    this.legs = [];
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const l = joint(this.body, m, s * 0.2, 0.17, 0.06 - i * 0.11, (g) => { tube(g, [[0, 0, 0], [s * 0.13, 0.08, 0], [s * 0.2, -0.16, 0]], [0.026, 0.022, 0.006], 4, [C.red, C.redDark]); });
      l.rotation.y = -s * (i - 1) * 0.42; l.userData = { s, i, y: l.rotation.y };
      this.legs.push(l);
    }
    this.claws = [-1, 1].map((s) => {
      const a = joint(this.body, m, s * 0.17, 0.17, 0.14, (g) => tube(g, [[0, 0, 0], [s * 0.09, 0.04, 0.08], [s * 0.02, 0.05, 0.17]], [0.03, 0.026, 0.03], 5, C.red));
      const c = joint(a, m, s * 0.02, 0.05, 0.17, (g) => { tube(g, [[0, 0, -0.02], [s * 0.01, 0.02, 0.06], [-s * 0.03, 0.025, 0.17]], [[0.03, 0.03], [0.055, 0.042], [0.004, 0.006]], 5, C.redLight); });
      const p = joint(c, m, s * 0.03, 0, 0.05, (g) => tube(g, [[0, 0, 0], [s * 0.035, 0, 0.06], [-s * 0.02, 0.01, 0.13]], [0.022, 0.022, 0.003], 4, C.cream));
      return { a, p, s };
    });
  }
  animate() {
    const w = this.move > 0 ? 1 : 0, f = this.t * (w ? 34 : 1.6), k = Math.sin(this.hit * Math.PI);
    for (const l of this.legs) { const { s, i, y } = l.userData, ph = f + i * 2.1 + (s > 0 ? Math.PI : 0); l.rotation.z = Math.sin(ph) * (w ? 0.28 : 0.03); l.rotation.y = y + Math.cos(ph) * (w ? 0.25 : 0.0); }
    this.shell.position.y = 0.17 + Math.sin(f * 2) * (w ? 0.012 : 0.006);
    for (const { a, p, s } of this.claws) { a.rotation.y = -s * k * 0.5; a.rotation.x = -k * 0.5 + Math.sin(this.t * 1.7 + s) * 0.05; p.rotation.y = s * (0.28 + Math.sin(this.t * 2.3 + s * 2) * 0.12 - k * 0.25); }
  }
}

export class Hound extends Creature {
  constructor() {
    super();
    const m = this.mat, b = this.body;
    this.trunk = joint(b, m, 0, 0.33, 0, (g) => {
      tube(g, [[0, 0.0, -0.27], [0, 0.03, -0.16], [0, 0.0, 0.0], [0, -0.015, 0.14], [0, 0.03, 0.25]], [[0.035, 0.05], [0.062, 0.075], [0.05, 0.062], [0.075, 0.1], [0.05, 0.07]], 7, [C.redDark, C.red, C.red, C.redLight]);
      // dorsal fin
      for (const q of [[[0, 0.06, 0.16], [0, 0.05, -0.06], [0, 0.22, -0.02]], [[0, 0.07, -0.05], [0, 0.07, -0.2], [0, 0.17, -0.18]]]) { g.poly(q.map((p) => [0.008, p[1], p[2]]), C.cream); g.poly(q.map((p) => [-0.008, p[1], p[2]]).reverse(), C.cream); }
    });
    this.neck = joint(this.trunk, m, 0, 0.04, 0.23, (g) => tube(g, [[0, -0.02, -0.02], [0, 0.09, 0.06], [0, 0.15, 0.1]], [0.055, 0.042, 0.036], 6, C.red));
    this.head = joint(this.neck, m, 0, 0.16, 0.1, (g) => {
      tube(g, [[0, 0.0, -0.05], [0, 0.015, 0.02], [0, -0.01, 0.1], [0, -0.02, 0.2]], [[0.03, 0.03], [0.048, 0.044], [0.032, 0.03], [0.014, 0.014]], 6, [C.redDark, C.red, C.redLight]);
      for (const s of [-1, 1]) { g.poly([[s * 0.03, 0.045, 0.0], [s * 0.05, 0.03, -0.03], [s * 0.06, 0.1, -0.14]], C.redDark); g.box(s * 0.04 - 0.006, 0.02, 0.035, s * 0.04 + 0.006, 0.036, 0.056, C.gold); }
    });
    this.jaw = joint(this.head, m, 0, -0.025, 0.03, (g) => tube(g, [[0, 0, 0], [0, -0.01, 0.14]], [[0.024, 0.014], [0.008, 0.006]], 5, C.cream));
    this.tail = joint(this.trunk, m, 0, 0.02, -0.26, (g) => tube(g, [[0, 0, 0], [0, -0.03, -0.12], [0, 0.03, -0.26]], [0.024, 0.016, 0.004], 5, [C.redDark, C.ink]));
    this.legs = [[-1, 0.17], [1, 0.17], [-1, -0.19], [1, -0.19]].map(([s, z], i) => {
      const u = joint(this.trunk, m, s * 0.05, -0.02, z, (g) => tube(g, [[0, 0.02, 0], [0, -0.15, i > 1 ? 0.03 : -0.01]], [i > 1 ? 0.042 : 0.034, 0.02], 5, i > 1 ? C.red : C.redLight));
      const l = joint(u, m, 0, -0.15, i > 1 ? 0.03 : -0.01, (g) => { tube(g, [[0, 0.01, 0], [0, -0.145, 0]], [0.019, 0.013], 5, C.redDark); g.box(-0.018, -0.16, -0.015, 0.018, -0.142, 0.045, C.ink); });
      return { u, l, i };
    });
    this.awake = false; this.up = 0;
  }
  animate(dt) {
    this.up += ((this.awake ? 1 : 0) - this.up) * (1 - Math.exp(-dt * 9));
    const u = this.up, run = this.move > 0 ? 1 : 0, f = this.t * 30, k = Math.sin(this.hit * Math.PI), low = 1 - u;
    this.trunk.position.y = 0.33 - low * 0.17 + (run ? Math.abs(Math.sin(f * 0.5)) * 0.05 : Math.sin(this.t * 2.4) * 0.004);
    this.trunk.rotation.x = run ? Math.sin(f * 0.5) * 0.1 : 0;
    for (const { u: a, l, i } of this.legs) {
      const back = i > 1, ph = f * 0.5 + (back ? Math.PI * 0.8 : 0) + (i % 2) * 0.5;
      a.rotation.x = run ? Math.sin(ph) * 0.85 : low * (back ? -1.15 : -1.1) + (back ? 0.15 : 0);
      l.rotation.x = run ? Math.max(0, Math.cos(ph)) * 1.1 : low * (back ? 2.2 : 1.9) - (back ? 0.15 : 0);
    }
    this.neck.rotation.x = low * 0.55 - k * 0.4 + 0.1 + Math.sin(this.t * 1.1) * 0.03;
    this.head.rotation.x = -low * 0.55 + k * 0.2; this.head.rotation.y = u < 0.5 ? Math.sin(this.t * 0.6) * 0.16 : 0;
    this.jaw.rotation.x = 0.12 + k * 0.7 + (this.awake ? 0.14 + Math.sin(this.t * 11) * 0.08 : 0);
    this.tail.rotation.set(0.3 - u * 0.5, Math.sin(this.t * (this.awake ? 9 : 1.2)) * 0.3, 0);
  }
}

export class Millstone extends Creature {
  constructor(W) {
    super();
    const st = mix(W.stone2, C.iron, 0.35), n = 14, r = 0.41, w = 0.11;
    this.wheel = joint(this.body, this.mat, 0, r, 0, (g) => {
      const ringAt = (x, q) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; return [x, Math.cos(t) * q, Math.sin(t) * q]; });
      const A = ringAt(-w, r * 0.94), B = ringAt(-w * 0.72, r), D = ringAt(w * 0.72, r), E = ringAt(w, r * 0.94);
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = i % 2 ? st : mul(st, 0.88); g.poly([A[i], A[j], B[j], B[i]], c); g.poly([B[i], B[j], D[j], D[i]], i % 3 ? c : C.red); g.poly([D[i], D[j], E[j], E[i]], c); }
      g.poly(A, st); g.poly(E, st);
      for (const s of [-1, 1]) {
        const h = ringAt(s * (w + 0.002), r * 0.56), k = ringAt(s * (w + 0.002), r * 0.44);
        for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.poly([h[i], h[j], k[j], k[i]], mul(st, 0.7)); }
        for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + 0.3, c = Math.cos(t), q = Math.sin(t), x = s * (w + 0.003); g.poly([[x, c * r * 0.6 - q * 0.03, q * r * 0.6 + c * 0.03], [x, c * r * 0.6 + q * 0.03, q * r * 0.6 - c * 0.03], [x, c * r * 0.9 + q * 0.05, q * r * 0.9 - c * 0.05], [x, c * r * 0.9 - q * 0.05, q * r * 0.9 + c * 0.05]], C.red); }
      }
      g.box(-0.2, -0.05, -0.05, 0.2, 0.05, 0.05, C.orange); g.box(-0.23, -0.075, -0.075, -0.17, 0.075, 0.075, C.orangeDark); g.box(0.17, -0.075, -0.075, 0.23, 0.075, 0.075, C.orangeDark);
    });
    this.roll = 0; this.sign = 1;
  }
  animate(dt) { if (this.move > 0) this.roll += (dt / (this.mdur || 0.25)) * (1 / 0.41); this.wheel.rotation.x = this.roll; this.body.position.y = this.move > 0 ? Math.abs(Math.sin(this.t * 40)) * 0.008 : 0; }
}

export const KINDS = { H: Heron, C: Crab, K: Hound, M: Millstone };

// flat splinters for anything that breaks
export class Shards {
  constructor(at, cols, n = 14, power = 1, up = 1) {
    this.mat = facet({ side: THREE.DoubleSide, glow: 0.2 });
    this.group = G(); this.group.position.copy(at); this.life = 1; this.bits = [];
    for (let i = 0; i < n; i++) {
      const g = new Geo(), r = 0.05 + Math.random() * 0.1, c = cols[i % cols.length];
      const a = [0, 1, 2].map((k) => { const t = k * 2.1 + Math.random(); return [Math.cos(t) * r, (Math.random() - 0.5) * r, Math.sin(t) * r]; });
      const d = [0, r * 0.7, 0];
      g.tri(a[0], a[1], a[2], c); g.tri(a[0], a[1], d, c); g.tri(a[1], a[2], d, c); g.tri(a[2], a[0], d, c);
      const m = g.mesh(this.mat);
      m.position.set((Math.random() - 0.5) * 0.3, 0.1 + Math.random() * 0.5, (Math.random() - 0.5) * 0.3);
      this.group.add(m);
      this.bits.push({ m, v: [(Math.random() - 0.5) * 2.4 * power, (1.2 + Math.random() * 2.2) * up, (Math.random() - 0.5) * 2.4 * power], s: [Math.random() * 12 - 6, Math.random() * 12 - 6] });
    }
  }
  update(dt) {
    this.life -= dt / 0.9;
    for (const b of this.bits) { b.v[1] -= 9 * dt; b.m.position.x += b.v[0] * dt; b.m.position.y += b.v[1] * dt; b.m.position.z += b.v[2] * dt; b.m.rotation.x += b.s[0] * dt; b.m.rotation.z += b.s[1] * dt; }
    this.mat.uniforms.uFade.value = Math.max(0, Math.min(1, this.life * 1.8));
    return this.life > 0;
  }
  dispose() { this.group.traverse((m) => m.geometry?.dispose()); this.mat.dispose(); }
}
