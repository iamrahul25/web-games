// The Leviathan: a head on a long plated neck, bent along a curve every frame.
import * as THREE from 'three';
import { Geo, facet } from './facet.js';
import { C, hex, mul } from './palette.js';
import { tube } from './creatures.js';

const BONE = hex(0xe9e2d2), HIDE = hex(0x2c3a78), HIDE2 = hex(0x1d2754), EYE = hex(0x6ff5ee), MOUTH = hex(0xd9436a);
const N = 15;

export class Leviathan {
  constructor() {
    this.mat = facet({ side: THREE.DoubleSide, glow: 0.08 });
    this.eye = facet({ glow: 1, side: THREE.DoubleSide });
    this.group = new THREE.Group();
    this.segs = [];
    for (let i = 0; i < N; i++) {
      const g = new Geo(), r = 0.44 - i * 0.011;
      tube(g, [[0, 0, -0.3], [0, 0, -0.05], [0, 0, 0.32]], [[r * 0.94, r * 0.9], [r * 1.05, r], [r * 0.86, r * 0.84]], 9, [HIDE, i % 2 ? HIDE2 : HIDE]);
      // pale back plates and a row of spines
      g.poly([[-r * 0.72, r * 0.72, 0.2], [0, r * 1.14, 0.26], [0, r * 1.2, -0.26], [-r * 0.86, r * 0.66, -0.2]], BONE);
      g.poly([[r * 0.72, r * 0.72, 0.2], [r * 0.86, r * 0.66, -0.2], [0, r * 1.2, -0.26], [0, r * 1.14, 0.26]], mul(BONE, 0.92));
      g.poly([[0.02, r * 1.1, 0.1], [0, r * 1.62, -0.3], [-0.02, r * 1.1, -0.14]], mul(BONE, 0.85)); g.poly([[-0.02, r * 1.1, 0.1], [0.02, r * 1.1, -0.14], [0, r * 1.62, -0.3]], BONE);
      if (i % 4 === 2) for (const s of [-1, 1]) g.poly([[s * r, 0.05, 0.12], [s * r * 1.9, -0.12, -0.3], [s * r, -0.1, -0.16]], HIDE2);
      const m = g.mesh(this.mat); this.group.add(m); this.segs.push(m);
    }
    this.head = new THREE.Group(); this.group.add(this.head);
    const h = new Geo();
    tube(h, [[0, 0.0, -0.35], [0, 0.1, 0.0], [0, 0.1, 0.4], [0, 0.03, 0.95], [0, 0.0, 1.12]], [[0.34, 0.3], [0.47, 0.34], [0.38, 0.25], [0.24, 0.13], [0.1, 0.06]], 9, [HIDE, HIDE, HIDE2, HIDE]);
    h.poly([[-0.3, 0.33, -0.1], [0, 0.48, 0], [0, 0.35, 0.5], [-0.24, 0.27, 0.42]], BONE); h.poly([[0.3, 0.33, -0.1], [0.24, 0.27, 0.42], [0, 0.35, 0.5], [0, 0.48, 0]], mul(BONE, 0.92));
    h.poly([[-0.24, 0.27, 0.42], [0, 0.35, 0.5], [0, 0.14, 1.0], [-0.14, 0.12, 0.92]], BONE); h.poly([[0.24, 0.27, 0.42], [0.14, 0.12, 0.92], [0, 0.14, 1.0], [0, 0.35, 0.5]], mul(BONE, 0.92));
    for (const s of [-1, 1]) {
      h.poly([[s * 0.28, 0.33, 0.0], [s * 0.36, 0.2, -0.1], [s * 0.62, 0.72, -0.75]], BONE); h.poly([[s * 0.36, 0.2, -0.1], [s * 0.2, 0.28, -0.2], [s * 0.62, 0.72, -0.75]], mul(BONE, 0.75)); h.poly([[s * 0.2, 0.28, -0.2], [s * 0.28, 0.33, 0], [s * 0.62, 0.72, -0.75]], mul(BONE, 0.85));
      h.poly([[s * 0.42, 0.02, -0.1], [s * 0.4, -0.12, 0.1], [s * 0.85, -0.1, -0.6]], HIDE2);
      for (let i = 0; i < 6; i++) { const z = 0.35 + i * 0.13, x = s * (0.33 - i * 0.045); h.poly([[x, 0.0, z], [x * 0.94, 0.0, z + 0.07], [x * 0.95, -0.15 - (i % 2) * 0.05, z + 0.04]], BONE); }
    }
    const up = h.mesh(this.mat); this.head.add(up);
    const e = new Geo(); for (const s of [-1, 1]) { const x = s * 0.4; e.poly([[x, 0.2, 0.18], [x * 0.92, 0.26, 0.28], [x * 0.88, 0.2, 0.42], [x * 0.99, 0.15, 0.3]], EYE); }
    this.head.add(e.mesh(this.eye, false));
    this.jaw = new THREE.Group(); this.jaw.position.set(0, -0.06, 0.02); this.head.add(this.jaw);
    const j = new Geo();
    tube(j, [[0, -0.06, -0.15], [0, -0.1, 0.3], [0, -0.04, 0.95]], [[0.33, 0.13], [0.3, 0.11], [0.1, 0.05]], 7, [HIDE2, HIDE]);
    j.poly([[-0.26, 0.012, 0.0], [0.26, 0.012, 0.0], [0.16, 0.012, 0.7], [-0.16, 0.012, 0.7]], MOUTH);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = 0.3 + i * 0.14, x = s * (0.26 - i * 0.035); j.poly([[x, -0.02, z], [x * 0.94, -0.02, z + 0.07], [x * 0.95, 0.13, z + 0.03]], BONE); }
    this.jaw.add(j.mesh(this.mat));
    this.p = [0, 1, 2, 3].map(() => new THREE.Vector3()); this.q = this.p.map((v) => v.clone());
    this.curve = new THREE.CubicBezierCurve3(...this.p);
    this.open = 0.1; this.openTo = 0.1; this.speed = 3.2; this.t = 0; this.fresh = true;
    this.look = new THREE.Vector3(0, -0.3, 1);
    this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.group.visible = false;
  }
  // four points of the neck, root first
  aim(a, b, c, d, speed = 3.2) { [a, b, c, d].forEach((v, i) => this.q[i].set(...v)); this.speed = speed; if (this.fresh) { this.p.forEach((v, i) => v.copy(this.q[i])); this.fresh = false; } }
  update(dt) {
    if (!this.group.visible) return;
    this.t += dt;
    const e = 1 - Math.exp(-dt * this.speed);
    this.p.forEach((v, i) => v.lerp(this.q[i], e));
    this.open += (this.openTo - this.open) * (1 - Math.exp(-dt * 9)); this.jaw.rotation.x = this.open;
    const c = this.curve; [c.v0, c.v1, c.v2, c.v3].forEach((v, i) => { v.copy(this.p[i]); if (i) { v.y += Math.sin(this.t * 0.9 + i) * 0.1; v.x += Math.sin(this.t * 0.7 + i * 2) * 0.08; } });
    for (let i = 0; i < N; i++) { const t = i / N, m = this.segs[i]; c.getPoint(t, m.position); c.getPoint(Math.min(1, t + 0.02), this.a); m.up.set(0, 1, 0.001); m.lookAt(this.a); m.scale.setScalar(1); }
    c.getPoint(1, this.head.position); c.getPoint(0.95, this.a); this.b.subVectors(this.head.position, this.a).normalize().lerp(this.look, 0.6).normalize();
    this.a.copy(this.head.position).add(this.b); this.head.lookAt(this.a);
  }
  dispose() { this.group.traverse((m) => m.geometry?.dispose()); this.mat.dispose(); this.eye.dispose(); }
}
