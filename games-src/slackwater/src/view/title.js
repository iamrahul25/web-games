// The name, cut into the corner of a drowned building. SLACK on one side, WATER on the other.
import * as THREE from 'three';
import { Geo, STONE, facet, rng } from './facet.js';
import { WORLDS, C, mix, mul } from './palette.js';
import { Hero } from './hero.js';
import { OUTFITS } from '../ui/outfits.js';
import { Heron, Crab } from './creatures.js';
import { waterMaterial } from './stage.js';
import { dress } from './scenery.js';
import { Leviathan } from './leviathan.js';

const w = 0.235;
const GLYPH = {
  S: [[[0.93, 1.05], [0.72, 1.28], [0.28, 1.28], [0.12, 1.12], [0.12, 0.9], [0.27, 0.75], [0.73, 0.65], [0.88, 0.5], [0.88, 0.28], [0.72, 0.12], [0.28, 0.12], [0.07, 0.35]]],
  L: [[[0.14, 1.4], [0.14, 0.12], [0.95, 0.12]]],
  A: [[[0.02, 0], [0.46, 1.4]], [[0.54, 1.4], [0.98, 0]], [[0.22, 0.42], [0.78, 0.42]]],
  C: [[[0.94, 1.02], [0.74, 1.28], [0.32, 1.28], [0.12, 1.06], [0.12, 0.34], [0.32, 0.12], [0.74, 0.12], [0.94, 0.38]]],
  K: [[[0.14, 0], [0.14, 1.4]], [[0.93, 1.4], [0.22, 0.6]], [[0.42, 0.8], [0.96, 0]]],
  W: [[[0, 1.4], [0.25, 0.06], [0.5, 1.0], [0.75, 0.06], [1, 1.4]]],
  T: [[[0, 1.28], [1, 1.28]], [[0.5, 1.28], [0.5, 0]]],
  E: [[[0.93, 1.28], [0.14, 1.28], [0.14, 0.12], [0.93, 0.12]], [[0.14, 0.7], [0.78, 0.7]]],
  R: [[[0.14, 0], [0.14, 1.28], [0.7, 1.28], [0.88, 1.1], [0.88, 0.83], [0.7, 0.65], [0.14, 0.65]], [[0.5, 0.65], [0.94, 0]]],
};
function stroke(pts) { // polyline to mitred quads
  const out = [], n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const d = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y); return [x / l, y / l]; };
    const p = i ? d(pts[i - 1], pts[i]) : d(pts[0], pts[1]), q = i < n - 1 ? d(pts[i], pts[i + 1]) : p;
    let m = [-(p[1] + q[1]), p[0] + q[0]]; const l = Math.hypot(...m); m = [m[0] / l, m[1] / l];
    const k = (w / 2) / Math.max(0.5, m[0] * -p[1] + m[1] * p[0]);
    L.push([pts[i][0] + m[0] * k, pts[i][1] + m[1] * k]); R.push([pts[i][0] - m[0] * k, pts[i][1] - m[1] * k]);
  }
  for (let i = 0; i < n - 1; i++) out.push([R[i], R[i + 1], L[i + 1], L[i]]);
  return out;
}

export class Title {
  constructor(stage, outfit = OUTFITS[0], world = 'cisterns', tide = false) {
    this.stage = stage; this.world = world; this.tide = tide; // tide: the sea coming back, for the ending
    const W = (this.W = WORLDS[world]); stage.setWorld(world);
    const g = (this.group = new THREE.Group()); stage.scene.add(g); this.t = 0;
    const S = 6.0, T = 1.2, base = new Geo(), letters = new Geo(), R = rng(4);
    // the block: corner at the origin, running back along -x and -z
    const side = { top: W.stone, x: W.stone2, z: W.stone2 };
    base.box(-S - 0.35, -9, -S - 0.35, 0, T + 0.62, 0, { top: mul(W.stone, 0.9), x: mul(mix(W.stone2, W.rock, 0.45), 1.2), z: mul(mix(W.stone2, W.rock, 0.45), 0.92) });
    base.box(-S - 0.45, T + 0.62, -S - 0.45, 0.12, T + 0.86, 0.12, side);
    base.box(-S - 0.45, -0.62, -S - 0.45, 0.16, -0.42, 0.16, side);
    for (let i = 0; i < 9; i++) { const a = -R() * S, q = 0.2 + R() * 0.4; base.box(a, -9, 0.02, a + q, -0.75 - R() * 1.2, 0.1 + R() * 0.3, mix(W.stone2, W.rock, 0.5)); const b = -R() * S; base.box(0.02, -9, b, 0.1 + R() * 0.3, -0.75 - R() * 1.2, b + q, mix(W.stone2, W.rock, 0.5)); }
    for (let i = 0; i < 6; i++) { const a = -0.6 - R() * (S - 1), b = -0.8 - R() * (S - 1.4); base.box(a, T + 0.86, b, a + 0.4 + R() * 0.5, T + 1.0 + R() * 0.7 * (i % 2), b + 0.4 + R() * 0.5, side); }
    const adv = S / 5, k = adv * 0.8, depth = 0.17, cream = W.stone;
    const cut = (word, P) => [...word].forEach((ch, i) => { for (const line of GLYPH[ch]) for (const quad of stroke(line)) {
      const f = quad.map(([x, y]) => P(i * adv + (adv - k) / 2 + x * k, -0.24 + y * k * 1.12, depth)), b = quad.map(([x, y]) => P(i * adv + (adv - k) / 2 + x * k, -0.24 + y * k * 1.12, 0));
      letters.poly(f, cream); for (let e = 0; e < 4; e++) { const e2 = (e + 1) % 4; letters.poly([b[e], b[e2], f[e2], f[e]], mul(cream, 0.72)); }
    } });
    cut('SLACK', (a, y, d) => [-S + a - 0.12, y, d]);
    cut('WATER', (a, y, d) => [d, y, -a - 0.12]);
    this.mat = facet({ glow: 0.66, side: THREE.DoubleSide });
    g.add(base.mesh(STONE), letters.mesh(this.mat));
    const nodes = []; const busy = new Set();
    for (let x = -7; x <= 0; x++) for (let y = -7; y <= 0; y++) { busy.add(x + ',' + y); }
    for (let x = -6; x <= 1; x++) { nodes.push([x, 1, -0.9], [1, x, -0.9]); }
    for (let x = -7; x <= 3; x++) for (const y of [1, 2, 3]) { busy.add(x + ',' + y); busy.add(y + ',' + x); }
    g.add(dress(null, null, W, world, 9, { busy, nodes, x0: -7, x1: 1, y0: -7, y1: 1, size: 6 }).group);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), waterMaterial(W)); m.position.set(-2, -0.7, -2); m.renderOrder = 2; m.material.uniforms.uMid.value.set(-3, -3); g.add(m); this.water = m;
    this.hero = new Hero(outfit); g.add(...this.hero.objects); this.hero.group.position.set(-0.45, T + 0.86, -0.45); this.hero.floor = T + 0.86; this.hero.face(Math.PI / 4, true);
    this.bird = new Heron(); this.bird.group.position.set(-4.4, T + 0.86, -0.4); this.bird.group.rotation.y = 0.5; if (!tide) g.add(this.bird.group);
    this.crab = new Crab(); this.crab.group.position.set(-0.4, T + 0.86, -3.6); this.crab.group.rotation.y = 1.2; if (!tide) g.add(this.crab.group);
    this.lev = new Leviathan(); this.lev.group.visible = true; g.add(this.lev.group);
    this.lev.aim([-11.5, -7, -5], [-11.9, -1.5, -5], [-11.2, 2.2, -5.2], [-9.2, 1.5, -5.0], 99); this.lev.look.set(0.85, -0.25, 0.35);
    const v = (x, y, z) => new THREE.Vector3(x, y, z);
    stage.frameBoard([v(-S - 0.4, -0.9, 0.2), v(0.2, -0.9, -S - 0.4), v(0.2, -1.2, 0.2), v(-S - 2, T + 1, 0), v(0, T + 1, -S - 2), v(-S * 0.86, T + 1.2, -S * 0.86)]);
  }
  update(dt) { this.t += dt; const up = this.tide ? Math.min(1, this.t / 14) : 1, e = up * up * (3 - 2 * up); this.water.position.y = -5.5 + 4.8 * e + Math.sin(this.t * 0.6) * (this.tide ? 0.09 : 0.05);
    if (this.tide) { const a = this.t * 0.22, x = -10 + Math.sin(a) * 9, z = -10 - Math.sin(a) * 9, y = this.water.position.y; this.lev.aim([x - 5, y - 3, z + 5], [x - 3, y + 0.4, z + 3], [x - 1, y + 2.2 + Math.sin(this.t * 0.9), z + 1], [x + 1.5, y + 1.2 + Math.sin(this.t * 0.9 + 0.7) * 0.9, z - 1.5], 3); this.lev.look.set(0.6, Math.sin(this.t * 0.9 + 1.5) * 0.3, -0.6); }
     this.hero.update(dt); this.bird.update(dt); this.crab.update(dt); this.lev.update(dt); }
  get focus() { return this.hero.group.position; }
  dispose() { this.stage.scene.remove(this.group); this.group.traverse((m) => m.geometry?.dispose()); this.hero.dispose(); this.bird.dispose(); this.crab.dispose(); this.lev.dispose(); }
}
