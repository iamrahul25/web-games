// Tamsin Orr, and her echo: a small jointed figure, a set of poses, a scarf.
import * as THREE from 'three';
import { Geo, facet, ring } from './facet.js';
import { C, mul, mix, hex } from './palette.js';
import { OUTFITS } from '../ui/outfits.js';

const K = ['hy', 'hz', 'lean', 'twist', 'nod', 'look', 'lH', 'lK', 'rH', 'rK', 'lS', 'lO', 'lE', 'rS', 'rO', 'rE', 'pitch'];
const P = (o) => K.map((k) => o[k] || 0);
const flip = (p) => { const q = p.slice(); for (const [a, b] of [['lH', 'rH'], ['lK', 'rK'], ['lS', 'rS'], ['lO', 'rO'], ['lE', 'rE']]) { const i = K.indexOf(a), j = K.indexOf(b); q[i] = p[j]; q[j] = p[i]; } for (const k of ['twist', 'look']) q[K.indexOf(k)] *= -1; return q; };

const IDLE = P({ lO: 0.13, rO: 0.13, lE: 0.25, rE: 0.25, lH: 0.05, rH: -0.05, lK: 0.04, rK: 0.06 });
const RUN = P({ hy: -0.035, lean: 0.24, lH: 0.85, lK: 0.35, rH: -0.65, rK: 0.75, lS: -0.7, lE: 0.9, rS: 0.75, rE: 1.1, lO: 0.12, rO: 0.12, twist: 0.2 });
const PASS = P({ hy: 0.02, lean: 0.18, lH: 0.1, lK: 0.1, rH: 0.4, rK: 1.3, lS: 0.05, rS: -0.05, lE: 0.9, rE: 0.9, lO: 0.15, rO: 0.15 });
const CLING = P({ hy: -0.06, lean: -0.06, lH: 0.75, lK: 1.15, rH: 0.2, rK: 0.35, lS: 2.75, lE: 0.35, rS: 2.2, rE: 0.8, lO: 0.2, rO: 0.3, nod: -0.3 });
const REACH = P({ hy: 0.02, lean: 0.02, lH: 0.15, lK: 0.25, rH: 1.15, rK: 1.6, lS: 2.2, lE: 0.9, rS: 3.0, rE: 0.05, lO: 0.25, rO: 0.12, nod: -0.4 });
const VAULT = P({ hy: -0.14, lean: 0.85, lH: 1.5, lK: 1.7, rH: 0.1, rK: 0.4, lS: 0.9, lE: 0.1, rS: 0.9, rE: 0.1, lO: 0.25, rO: 0.25 });
const JUMP = P({ hy: 0.05, lean: 0.1, lH: 0.7, lK: 1.0, rH: 0.2, rK: 0.8, lS: 1.9, lO: 0.8, rS: 1.6, rO: 0.8, lE: 0.3, rE: 0.3 });
const LAND = P({ hy: -0.17, lean: 0.5, lH: 1.25, lK: 1.75, rH: 0.6, rK: 1.5, lS: 0.3, lO: 0.5, rS: -0.4, rO: 0.5, lE: 0.4, rE: 0.4 });
const PUSH = P({ hy: -0.1, lean: 0.62, lH: 0.95, lK: 0.8, rH: -0.6, rK: 0.35, lS: 1.0, lE: 0.12, rS: 1.0, rE: 0.12, nod: -0.2 });
const PULL0 = P({ hy: -0.04, lean: 0.45, lH: 0.35, lK: 0.35, rH: -0.25, rK: 0.3, lS: 0.95, lE: 0.1, rS: 0.95, rE: 0.1 });
const PULL1 = P({ hy: -0.13, lean: -0.32, lH: 0.7, lK: 0.8, rH: 0.1, rK: 0.8, lS: 0.95, lE: 0.75, rS: 0.95, rE: 0.75 });
const RING0 = P({ hy: 0.03, lean: -0.1, lS: 2.8, rS: 2.8, lE: 0.1, rE: 0.1, lH: 0.05, rH: -0.05, nod: -0.4 });
const RING1 = P({ hy: -0.16, lean: 0.35, lS: 1.5, rS: 1.5, lE: 0.9, rE: 0.9, lH: 0.8, rH: 0.7, lK: 1.3, rK: 1.3 });
const THROW0 = P({ hy: -0.05, lean: -0.22, twist: -0.75, lH: 0.55, lK: 0.25, rH: -0.45, rK: 0.4, lS: 1.5, lO: 0.2, rS: -0.2, rO: 1.45, rE: 1.6 });
const THROW1 = P({ hy: -0.06, lean: 0.45, twist: 0.65, lH: 0.85, lK: 0.6, rH: -0.7, rK: 0.2, lS: -0.5, lO: 0.3, rS: 1.55, rO: 0.1, rE: 0.05 });
const KICK0 = P({ hy: -0.03, lean: 0.05, twist: -0.5, lH: 0.1, lK: 0.3, rH: 0.9, rK: 1.7, lS: 0.6, rS: -0.4, lE: 1.3, rE: 1.2, lO: 0.4, rO: 0.5 });
const KICK1 = P({ hy: 0.0, lean: -0.42, twist: 0.5, lH: -0.1, lK: 0.12, rH: 1.65, rK: 0.05, lS: 0.9, rS: -0.8, lE: 0.7, rE: 0.4, lO: 0.5, rO: 0.7 });
const HURT = P({ hy: -0.05, lean: -0.55, nod: 0.5, lH: 0.35, lK: 0.35, rH: 0.55, rK: 0.8, lS: 1.2, rS: 1.5, lO: 0.9, rO: 0.9, lE: 0.4, rE: 0.3 });
const DOWN = P({ hy: -0.36, hz: -0.1, lean: -0.15, pitch: -1.3, nod: 0.2, lH: 0.35, lK: 0.6, rH: 0.1, rK: 0.25, lS: 0.4, rS: 0.2, lO: 1.1, rO: 0.8, lE: 0.5, rE: 0.7 });
const FALL = P({ hy: 0, lean: -0.3, pitch: -0.4, nod: -0.3, lH: 0.9, lK: 0.7, rH: 0.3, rK: 0.9, lS: 2.6, rS: 2.9, lO: 0.5, rO: 0.6, lE: 0.3, rE: 0.2 });
const PICK = P({ hy: -0.17, lean: 0.95, lH: 1.1, lK: 1.5, rH: 0.8, rK: 1.5, lS: 0.4, rS: 1.0, lE: 0.5, rE: 0.05, nod: 0.2 });
const LOOKUP = P({ nod: -0.5, lean: -0.12, lO: 0.2, rO: 0.2, lE: 0.2, rE: 0.2, lH: 0.06, rH: -0.06 });
const WAVE = P({ nod: -0.25, lean: -0.08, lO: 0.15, lE: 0.3, rS: 2.6, rO: 0.5, rE: 0.5, lH: 0.08, rH: -0.08 });

const CLIPS = {
  walk: [[0, PASS], [0.3, RUN], [0.62, RUN], [1, IDLE]],
  climb: [[0, CLING], [0.35, REACH], [0.8, CLING], [1, CLING]],
  toWall: [[0, IDLE], [0.35, REACH], [1, CLING]],
  mantle: [[0, REACH], [0.4, REACH], [0.75, VAULT], [1, IDLE]],
  offWall: [[0, CLING], [0.5, JUMP], [0.85, LAND], [1, IDLE]],
  overEdge: [[0, IDLE], [0.4, VAULT], [1, CLING]],
  jump: [[0, LAND], [0.2, JUMP], [0.7, JUMP], [0.85, LAND], [1, IDLE]],
  push: [[0, PUSH], [0.5, flip(PUSH)], [0.85, PUSH], [1, IDLE]],
  lever: [[0, PULL0], [0.45, PULL0], [0.75, PULL1], [1, IDLE]],
  ring: [[0, RING0], [0.4, RING0], [0.7, RING1], [1, IDLE]],
  throw: [[0, THROW0], [0.5, THROW0], [0.65, THROW1], [0.85, THROW1], [1, IDLE]],
  kick: [[0, KICK0], [0.35, KICK0], [0.5, KICK1], [0.75, KICK1], [1, IDLE]],
  hurt: [[0, HURT], [0.35, HURT], [0.7, DOWN], [1, DOWN]],
  fall: [[0, FALL], [1, FALL]],
  pick: [[0, PICK], [0.5, PICK], [1, IDLE]],
  look: [[0, LOOKUP], [0.8, LOOKUP], [1, IDLE]],
  wave: [[0, WAVE], [0.85, WAVE], [1, IDLE]],
};
const LOOPING = { idle: IDLE, cling: CLING, down: DOWN, falling: FALL, lookup: LOOKUP };

function body(o, mat) {
  const col = (x) => hex(x);
  const coat = col(o.coat), coat2 = col(o.coat2), scarf = col(o.scarf), tr = col(o.trousers), boot = col(o.boots), hair = col(o.hair), skin = C.skin;
  const G = () => new THREE.Group();
  const part = (parent, build, x = 0, y = 0, z = 0) => { const g = G(); g.position.set(x, y, z); const b = new Geo(); build(b); if (!b.empty) { const m = b.mesh(mat); g.add(m); } parent.add(g); return g; };
  const root = G();
  const hips = part(root, (b) => {
    b.skin([ring(7, 0.055, 0.045, -0.04), ring(7, 0.07, 0.052, 0.03)], tr);
    // short flared coat, open in front
    const lo = ring(9, 0.118, 0.105, -0.15, 0, -0.012, 0.35), mid = ring(9, 0.092, 0.076, -0.05, 0, -0.006, 0.35), hi = ring(9, 0.068, 0.05, 0.05, 0, 0, 0.35);
    b.skin([lo, mid, hi], coat, { capA: false, capB: false, cols: [coat2, coat] });
    b.skin([ring(7, 0.071, 0.053, 0.03), ring(7, 0.07, 0.052, 0.055)], C.brass, { capA: false, capB: false });
    b.box(-0.115, -0.09, -0.03, -0.075, 0.0, 0.045, mul(C.brass, 0.72)); // satchel
    b.box(0.08, -0.075, 0.02, 0.115, -0.03, 0.055, C.brass); b.box(0.085, -0.065, 0.025, 0.12, -0.04, 0.06, hex(0xfff0b0)); // lamp
  }, 0, 0.5);
  const leg = (sx) => {
    const h = part(hips, (b) => b.skin([ring(6, 0.031, 0.034, -0.235), ring(6, 0.043, 0.048, -0.09), ring(6, 0.046, 0.05, 0.01)], tr), sx * 0.038, -0.02, 0);
    const k = part(h, (b) => {
      b.skin([ring(6, 0.03, 0.036, -0.2, 0, -0.004), ring(6, 0.041, 0.046, -0.07, 0, -0.006), ring(6, 0.037, 0.041, -0.03)], boot);
      b.skin([ring(6, 0.031, 0.034, -0.04), ring(6, 0.032, 0.035, 0.01)], tr);
      b.poly([[-0.03, -0.24, 0.085], [-0.03, -0.24, -0.04], [-0.028, -0.18, -0.036], [-0.026, -0.2, 0.05]], boot);
      b.poly([[0.03, -0.24, 0.085], [0.026, -0.2, 0.05], [0.028, -0.18, -0.036], [0.03, -0.24, -0.04]], boot);
      b.poly([[-0.03, -0.24, 0.085], [-0.026, -0.2, 0.05], [0.026, -0.2, 0.05], [0.03, -0.24, 0.085]], boot);
      b.poly([[-0.03, -0.24, -0.04], [0.03, -0.24, -0.04], [0.028, -0.18, -0.036], [-0.028, -0.18, -0.036]], mul(boot, 0.8));
      b.poly([[-0.03, -0.24, 0.085], [0.03, -0.24, 0.085], [0.03, -0.24, -0.04], [-0.03, -0.24, -0.04]], mul(boot, 0.5));
    }, 0, -0.235, 0);
    return [h, k];
  };
  const [lH, lK] = leg(1), [rH, rK] = leg(-1);
  const chest = part(hips, (b) => {
    b.skin([ring(8, 0.064, 0.047, 0, 0, 0, 0.39), ring(8, 0.082, 0.058, 0.12, 0, 0.004, 0.39), ring(8, 0.096, 0.052, 0.205, 0, -0.004, 0.39), ring(8, 0.04, 0.036, 0.25, 0, -0.004, 0.39)], coat);
    b.poly([[-0.018, 0.02, 0.051], [0.018, 0.02, 0.051], [0.03, 0.19, 0.055], [-0.03, 0.19, 0.055]], mix(scarf, coat, 0.2));
    b.skin([ring(7, 0.05, 0.045, 0.225, 0, -0.003), ring(7, 0.056, 0.053, 0.25, 0, 0), ring(7, 0.04, 0.04, 0.285, 0, 0)], scarf);
    b.poly([[-0.05, 0.24, -0.04], [0.05, 0.24, -0.04], [0.035, 0.15, -0.085], [-0.035, 0.15, -0.085]], coat2); // hood
    b.poly([[-0.05, 0.24, -0.04], [-0.035, 0.15, -0.085], [0, 0.13, -0.05]], coat2); b.poly([[0.05, 0.24, -0.04], [0, 0.13, -0.05], [0.035, 0.15, -0.085]], coat2);
  }, 0, 0.03);
  const hook = part(chest, (b) => { // boat-hook across the back
    b.box(-0.011, -0.3, -0.011, 0.011, 0.36, 0.011, mix(C.brass, C.hair, 0.5));
    b.box(-0.014, 0.34, -0.014, 0.014, 0.42, 0.014, C.brass); b.box(0.01, 0.38, -0.01, 0.06, 0.4, 0.01, C.brass); b.box(0.045, 0.33, -0.01, 0.062, 0.4, 0.01, C.brass);
  }, 0.0, 0.12, -0.085);
  hook.rotation.z = 0.62;
  const head = part(chest, (b) => {
    b.skin([ring(6, 0.024, 0.024, -0.03, 0, -0.004), ring(6, 0.024, 0.024, 0.03, 0, 0)], skin);
    b.skin([ring(8, 0.026, 0.03, 0.018, 0, 0.018), ring(8, 0.045, 0.05, 0.045, 0, 0.008), ring(8, 0.054, 0.058, 0.09, 0, 0.002), ring(8, 0.048, 0.054, 0.135, 0, -0.002), ring(8, 0.02, 0.024, 0.16, 0, -0.004)], skin);
    b.poly([[-0.008, 0.07, 0.062], [0.008, 0.07, 0.062], [0, 0.092, 0.06]], mul(skin, 0.86)); // nose
    for (const s of [-1, 1]) b.poly([[s * 0.012, 0.086, 0.0615], [s * 0.031, 0.086, 0.053], [s * 0.031, 0.1, 0.053], [s * 0.012, 0.1, 0.0615]], hex(0x1d1420));
    // hair: a cap that leaves the face free, a fringe and a loose knot
    const cap = [ring(8, 0.056, 0.05, 0.05, 0, -0.022), ring(8, 0.064, 0.062, 0.1, 0, -0.012), ring(8, 0.058, 0.062, 0.145, 0, -0.006), ring(8, 0.024, 0.028, 0.178, 0, -0.008)];
    b.skin(cap, hair);
    b.poly([[-0.056, 0.105, 0.04], [0.02, 0.118, 0.066], [0.05, 0.15, 0.045], [-0.045, 0.155, 0.045]], hair);
    b.poly([[0.02, 0.118, 0.066], [0.057, 0.105, 0.038], [0.05, 0.15, 0.045]], hair);
    b.skin([ring(6, 0.018, 0.018, 0.15, 0.0, -0.06), ring(6, 0.037, 0.034, 0.172, 0, -0.07), ring(6, 0.034, 0.03, 0.205, 0, -0.072), ring(6, 0.012, 0.012, 0.222, 0, -0.07)], mul(hair, 1.25));
  }, 0, 0.27, 0);
  const arm = (sx) => {
    const s = part(chest, (b) => b.skin([ring(6, 0.024, 0.026, -0.14), ring(6, 0.031, 0.033, -0.05), ring(6, 0.032, 0.034, 0.012)], coat), sx * 0.098, 0.2, -0.004);
    const e = part(s, (b) => {
      b.skin([ring(6, 0.021, 0.023, -0.105), ring(6, 0.026, 0.027, -0.03), ring(6, 0.024, 0.025, 0.01)], coat);
      b.skin([ring(6, 0.024, 0.026, -0.118), ring(6, 0.026, 0.028, -0.095)], coat2);
      b.skin([ring(5, 0.012, 0.018, -0.168, 0, 0.004), ring(5, 0.018, 0.024, -0.14), ring(5, 0.016, 0.018, -0.115)], skin);
    }, 0, -0.14, 0);
    return [s, e];
  };
  const [lS, lE] = arm(1), [rS, rE] = arm(-1);
  const spear = part(rE, (b) => {
    b.box(-0.012, -0.012, -0.42, 0.012, 0.012, 0.44, C.orange);
    b.skin([[[-0.03, 0, 0.42], [0, -0.012, 0.42], [0.03, 0, 0.42], [0, 0.012, 0.42]], [[-0.002, 0, 0.6], [0, -0.001, 0.6], [0.002, 0, 0.6], [0, 0.001, 0.6]]], C.white);
    b.box(-0.016, -0.016, -0.3, 0.016, 0.016, -0.24, C.white);
  }, 0, -0.15, 0.01);
  spear.rotation.x = 0.25; spear.visible = false;
  return { root, hips, chest, head, lH, lK, rH, rK, lS, lE, rS, rE, spear, hook };
}

// A ribbon that trails behind the neck.
class Scarf {
  constructor(mat, col, n = 8) {
    this.n = n; this.len = 0.058;
    this.p = Array.from({ length: n }, () => new THREE.Vector3()); this.o = this.p.map((v) => v.clone());
    const g = new THREE.BufferGeometry(), c = (n - 1) * 6;
    this.pos = new THREE.Float32BufferAttribute(new Float32Array(c * 3), 3);
    g.setAttribute('position', this.pos);
    g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(c * 3).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    const t = []; for (let i = 0; i < n - 1; i++) for (let k = 0; k < 6; k++) { const q = i === n - 2 ? mul(col, 0.86) : col; t.push(...q, 0); }
    g.setAttribute('tone', new THREE.Float32BufferAttribute(t, 4));
    this.mesh = new THREE.Mesh(g, mat); this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.side = new THREE.Vector3(); this.fresh = true;
  }
  update(dt, anchor, back, floorY, time, wind) {
    const { p, o, n, len } = this;
    if (this.fresh || anchor.distanceToSquared(p[0]) > 4) { for (let i = 0; i < n; i++) { p[i].copy(anchor).addScaledVector(back, i * len * 0.5); p[i].y -= i * len * 0.8; o[i].copy(p[i]); } this.fresh = false; }
    const h = Math.min(dt, 0.033), g = 5.2 * h * h;
    p[0].copy(anchor);
    for (let i = 1; i < n; i++) {
      const v = p[i], q = o[i], dx = (v.x - q.x) * 0.93, dy = (v.y - q.y) * 0.93, dz = (v.z - q.z) * 0.93;
      q.copy(v);
      const s = Math.sin(time * 2.1 + i * 0.8) * 0.5 + Math.sin(time * 3.7 + i * 1.7) * 0.3;
      v.x += dx + (wind[0] * (1 + s * 0.6) + back.x * 0.9) * h * h * 3; v.y += dy - g + s * h * h * 1.4; v.z += dz + (wind[1] * (1 - s * 0.5) + back.z * 0.9) * h * h * 3;
    }
    for (let it = 0; it < 5; it++) for (let i = 1; i < n; i++) {
      const a = p[i - 1], b = p[i]; let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z;
      const d = Math.hypot(dx, dy, dz) || 1e-5, f = (d - len) / d;
      if (i === 1) { b.x -= dx * f; b.y -= dy * f; b.z -= dz * f; } else { const k = f * 0.5; b.x -= dx * k; b.y -= dy * k; b.z -= dz * k; a.x += dx * k; a.y += dy * k; a.z += dz * k; }
      if (b.y < floorY + 0.03) b.y = floorY + 0.03;
    }
    this.side.set(-back.z, 0, back.x).normalize();
    const A = this.pos.array; let k = 0;
    const put = (v, s, w) => { A[k++] = v.x + this.side.x * w * s; A[k++] = v.y + Math.abs(w) * 0.25 * s; A[k++] = v.z + this.side.z * w * s; };
    for (let i = 0; i < n - 1; i++) {
      const w0 = 0.02 + i * 0.0035, w1 = 0.02 + (i + 1) * 0.0035;
      put(p[i], 1, w0); put(p[i], -1, w0); put(p[i + 1], -1, w1); put(p[i], 1, w0); put(p[i + 1], -1, w1); put(p[i + 1], 1, w1);
    }
    this.pos.needsUpdate = true;
  }
}

export class Hero {
  constructor(outfit = OUTFITS[0], { echo = false } = {}) {
    this.mat = facet({ side: THREE.DoubleSide, glow: echo ? 0.55 : 0.2 });
    if (echo) { this.mat.uniforms.uTint.value.set(0.55, 0.95, 1, 0.72); this.mat.transparent = false; }
    this.b = body(outfit, this.mat);
    this.group = new THREE.Group();
    this.group.add(this.b.root); this.b.root.scale.setScalar(1.14);
    this.scarf = new Scarf(this.mat, echo ? [0.8, 1, 1] : hex(outfit.scarf));
    this.cur = IDLE.slice(); this.loop = 'idle'; this.clip = null; this.t = 0; this.foot = false; this.time = Math.random() * 9;
    this.yaw = 0; this.goal = 0; this.wind = [0.9, 0.5];
    this.floor = 0; this.v = new THREE.Vector3(); this.back = new THREE.Vector3();
  }
  get objects() { return [this.group, this.scarf.mesh]; }
  play(name, dur, after = 'idle') { this.clip = CLIPS[name]; this.dur = dur; this.t = 0; this.loop = after; this.foot = !this.foot; this.mir = this.foot && (name === 'walk' || name === 'climb' || name === 'push'); }
  rest(name) { this.loop = name; this.clip = null; }
  face(yaw, now = false) { this.goal = yaw; if (now) this.yaw = yaw; }
  carry(on) { this.b.spear.visible = on; }
  update(dt) {
    this.time += dt;
    let want = LOOPING[this.loop] || IDLE;
    if (this.clip) {
      this.t += dt / this.dur;
      if (this.t >= 1) this.clip = null;
      else {
        let i = 0; while (i < this.clip.length - 2 && this.clip[i + 1][0] <= this.t) i++;
        const [t0, a] = this.clip[i], [t1, b] = this.clip[i + 1];
        let f = Math.min(1, Math.max(0, (this.t - t0) / (t1 - t0))); f = f * f * (3 - 2 * f);
        want = a.map((v, k) => v + (b[k] - v) * f);
        if (this.mir) want = flip(want);
      }
    }
    const e = 1 - Math.exp(-dt * (this.clip ? 26 : 12)), c = this.cur;
    for (let i = 0; i < c.length; i++) c[i] += (want[i] - c[i]) * e;
    const o = {}; K.forEach((k, i) => { o[k] = c[i]; });
    if (!this.clip && this.loop === 'idle') {
      const br = Math.sin(this.time * 1.9);
      o.hy += br * 0.004; o.lean += br * 0.014; o.lO += br * 0.02; o.rO += br * 0.02;
      const g = Math.sin(this.time * 0.37) * Math.sin(this.time * 0.23); // now and then she looks about
      o.look += Math.max(-1, Math.min(1, g * 2.4)) * 0.5;
    }
    if (this.b.spear.visible && !this.clip) { o.rS += 0.35; o.rE += 0.7; }
    let d = this.goal - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.yaw += d * (1 - Math.exp(-dt * 20));
    const b = this.b;
    b.root.rotation.set(o.pitch, this.yaw, 0, 'YXZ');
    b.hips.position.set(0, 0.5 + o.hy, o.hz);
    b.hips.rotation.set(o.lean * 0.35, o.twist * 0.3, 0);
    b.chest.rotation.set(o.lean * 0.65, o.twist * 0.7, 0);
    b.head.rotation.set(o.nod - o.lean * 0.7, o.look - o.twist * 0.7, 0);
    b.lH.rotation.x = -o.lH - o.lean * -0.35; b.rH.rotation.x = -o.rH - o.lean * -0.35;
    b.lK.rotation.x = o.lK; b.rK.rotation.x = o.rK;
    b.lS.rotation.set(-o.lS, 0, o.lO); b.rS.rotation.set(-o.rS, 0, -o.rO);
    b.lE.rotation.x = -o.lE; b.rE.rotation.x = -o.rE;
    this.group.updateMatrixWorld(true);
    this.v.set(0, 0.245, -0.045); b.chest.localToWorld(this.v);
    this.back.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.scarf.update(dt, this.v, this.back, this.floor, this.time, this.wind);
  }
  dispose() { this.group.traverse((m) => m.geometry?.dispose()); this.scarf.mesh.geometry.dispose(); this.mat.dispose(); }
}
