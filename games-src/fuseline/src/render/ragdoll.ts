import * as THREE from 'three';
import type { World } from '../sim/collision';
import type { Soldier } from './soldier';
import { aim, up1, wp, wq, setWorldQ } from './soldier';

const V = () => new THREE.Vector3();
const enum J { Head, Neck, Hips, ShL, ShR, ElL, ElR, HaL, HaR, HpL, HpR, KnL, KnR, FtL, FtR }
const BONES = ['', 'Neck', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
const RAD = [0.11, 0.09, 0.13, 0.1, 0.1, 0.055, 0.055, 0.045, 0.045, 0.12, 0.12, 0.07, 0.07, 0.06, 0.06];
const BODY = [J.Neck, J.Hips, J.ShL, J.ShR, J.HpL, J.HpR], LIMBS = [[J.ShL, J.ElL], [J.ElL, J.HaL], [J.ShR, J.ElR], [J.ElR, J.HaR], [J.HpL, J.KnL], [J.KnL, J.FtL], [J.HpR, J.KnR], [J.KnR, J.FtR], [J.Neck, J.Head]];
interface Stick { a: number; b: number; d: number; k: number; min: boolean }
const x = V(), y = V(), z = V(), t = V(), m = new THREE.Matrix4(), q = new THREE.Quaternion();
/** Facing of a body part from its left-right line and its upward line. */
const basis = (r: THREE.Vector3, l: THREE.Vector3, hi: THREE.Vector3, lo: THREE.Vector3, out: THREE.Quaternion) => { x.copy(r).sub(l).normalize(); y.copy(hi).sub(lo).normalize(); z.crossVectors(x, y).normalize(); x.crossVectors(y, z); return out.setFromRotationMatrix(m.makeBasis(x, y, z)); };

export interface Hit { from: { x: number; y: number; z: number } | null; at: 'head' | 'body' | 'blast'; vel: { x: number; y: number; z: number } }
/** A falling body: fifteen points held together by fixed lengths, so it crumples over whatever it lands on. */
export class Ragdoll {
  p: THREE.Vector3[] = []; private o: THREE.Vector3[] = []; private sticks: Stick[] = []; private hipQ = new THREE.Quaternion(); private chestQ = new THREE.Quaternion(); private headL = V(); private acc = 0; private quiet = 0; awake = true; age = 0; landed = false; private gv = V(); private gw = V(); private gunRest = false; private dir = V(); private knees: Stick[] = [];
  constructor(private s: Soldier, private world: World, hit: Hit, private dropGun: boolean) {
    const B = s.bones; for (let i = 0; i < 15; i++) this.p.push(i ? wp(B[BONES[i]], V()) : V()); const p = this.p, H = B.Head; this.headL.set(0, 0.2, 0); p[J.Head].copy(p[J.Neck]).add(t.set(0, 0.24, 0)); this.headL.copy(p[J.Head]).applyMatrix4(m.copy(H.matrixWorld).invert());
    basis(p[J.HpR], p[J.HpL], p[J.Neck], p[J.Hips], q).invert(); this.hipQ.copy(q).multiply(wq(B.Hips, new THREE.Quaternion())); basis(p[J.ShR], p[J.ShL], p[J.Neck], p[J.Hips], q).invert(); this.chestQ.copy(q).multiply(wq(B.Spine2, new THREE.Quaternion()));
    const st = (a: number, b: number, k = 1, min = false, f = 1) => this.sticks.push({ a, b, d: p[a].distanceTo(p[b]) * f, k, min }); for (let i = 0; i < BODY.length; i++) for (let j = i + 1; j < BODY.length; j++) st(BODY[i], BODY[j], (BODY[i] >= J.HpL) === (BODY[j] >= J.HpL) ? 1 : 0.55); for (const [a, b] of LIMBS) st(a, b);
    // Joint limits, written as distances that may not get shorter
    const len = (a: number, b: number, c: number) => p[a].distanceTo(p[b]) + p[b].distanceTo(p[c]), min = (a: number, b: number, d: number) => this.sticks.push({ a, b, d, k: 0.7, min: true });
    for (const [a, b, c, f] of [[J.ShL, J.ElL, J.HaL, 0.42], [J.ShR, J.ElR, J.HaR, 0.42], [J.HpL, J.KnL, J.FtL, 0.5], [J.HpR, J.KnR, J.FtR, 0.5]]) min(a, c, len(a, b, c) * f); for (const [a, c, k, w] of [[J.HpL, J.FtL, J.KnL, 0.9], [J.HpR, J.FtR, J.KnR, 0.72]]) { const s = { a, b: c, d: len(a, k, c) * w, k: 0.5, min: true }; this.knees.push(s); this.sticks.push(s); } min(J.KnL, J.KnR, 0.17); min(J.FtL, J.FtR, 0.15); min(J.Head, J.ShL, 0.24); min(J.Head, J.ShR, 0.24); min(J.Head, J.Hips, 0.6); for (const e of [J.ElL, J.ElR, J.HaL, J.HaR]) min(e, J.Hips, 0.2); for (const k of [J.KnL, J.KnR]) min(k, J.Neck, 0.46);
    // The shot decides which way everything goes
    const dir = V().set(0, 0, 0); let far = 1; if (hit.from) { dir.set(p[J.Hips].x - hit.from.x, 0, p[J.Hips].z - hit.from.z); far = dir.length(); dir.normalize(); } const R = Math.random, blast = hit.at === 'blast', k = blast ? Math.max(1.5, 6.5 - far * 0.7) : hit.at === 'head' ? 0.9 : 1.7, spin = (R() - 0.5) * 2; this.dir.copy(dir).lerp(t.set(R() - 0.5, 0, R() - 0.5), 0.35).normalize(); if (blast) for (const s of this.knees) s.d = 0;
    for (let i = 0; i < 15; i++) { const hi = i <= J.HaR && i !== J.Hips, legs = i >= J.KnL, v = V().set(hit.vel.x, Math.min(hit.vel.y, 2), hit.vel.z).multiplyScalar(0.85); v.addScaledVector(dir, k * (blast ? 1 : legs ? 0.05 : hi ? 1.15 : 0.6)); if (blast) v.y += k * 0.62; if (hit.at === 'head' && (i === J.Head || i === J.Neck)) v.addScaledVector(dir, 2.6); if (i === J.ShL || i === J.ElL) v.addScaledVector(dir, spin * 0.8); if (i === J.ShR || i === J.ElR) v.addScaledVector(dir, -spin * 0.8); if (i === J.KnL || i === J.KnR) v.addScaledVector(dir, -0.5); v.x += (R() - 0.5) * 0.5; v.z += (R() - 0.5) * 0.5; this.o.push(p[i].clone().addScaledVector(v, -1 / 60)); }
    this.gv.set(hit.vel.x * 0.6 + dir.x * 0.6 + (R() - 0.5), 1 + R(), hit.vel.z * 0.6 + dir.z * 0.6 + (R() - 0.5)); this.gw.set(R() * 5 - 2.5, R() * 6 - 3, R() * 8 - 4); s.gun.visible = dropGun;
  }
  get hips() { return this.p[J.Hips]; }
  update(dt: number) {
    if (!this.awake) return; this.age += dt; this.acc = Math.min(this.acc + dt, 0.07); let moved = false; while (this.acc >= 1 / 60) { this.acc -= 1 / 60; this.step(); moved = true; } if (moved) this.pose(); if (this.dropGun) this.gun(dt); if (this.age > 5 || (this.quiet > 25 && this.age > 1.2 && (this.gunRest || !this.dropGun))) this.awake = false;
  }
  private step() {
    const p = this.p, o = this.o, W = this.world, g = 11.5 / 3600; let top = 0;
    // The legs give way over a moment instead of vanishing, and an upright torso keeps toppling until it lies down
    for (const s of this.knees) s.d *= 0.955; const up = p[J.Neck].y - p[J.Hips].y; if (up > 0.16 && this.age < 3) { const f = Math.min(1, this.age * 4) * 0.0021; p[J.Neck].addScaledVector(this.dir, f); p[J.ShL].addScaledVector(this.dir, f); p[J.ShR].addScaledVector(this.dir, f); p[J.Head].addScaledVector(this.dir, f); }
    for (let i = 0; i < 15; i++) {
      const a = p[i], b = o[i], r = RAD[i]; t.copy(a).sub(b).multiplyScalar(0.992); const sp = t.length(); if (sp > 0.25) t.multiplyScalar(0.25 / sp); b.copy(a); t.y -= g; const l = Math.hypot(t.x, t.z);
      if (l > 0.002) { const h = W.raycast(a.x, a.y, a.z, t.x / l, 0, t.z / l, l + r); if (h) { t.x = h.nx * 0.004; t.z = h.nz * 0.004; } } a.add(t); top = Math.max(top, l + Math.abs(t.y + g));
    }
    for (let n = 0; n < 9; n++) {
      for (const s of this.sticks) { const a = p[s.a], b = p[s.b]; t.copy(b).sub(a); const d = t.length() || 1e-6; if (s.min && d >= s.d) continue; t.multiplyScalar(((d - s.d) / d) * 0.5 * s.k); a.add(t); b.sub(t); }
      // Knees bend forwards and elbows backwards
      x.copy(p[J.HpR]).sub(p[J.HpL]); y.copy(p[J.Neck]).sub(p[J.Hips]); z.crossVectors(y, x).normalize();
      for (const [h, k, f, s] of [[J.HpL, J.KnL, J.FtL, 1], [J.HpR, J.KnR, J.FtR, 1], [J.ShL, J.ElL, J.HaL, -1], [J.ShR, J.ElR, J.HaR, -1]]) { const off = (p[k].x - (p[h].x + p[f].x) / 2) * z.x + (p[k].y - (p[h].y + p[f].y) / 2) * z.y + (p[k].z - (p[h].z + p[f].z) / 2) * z.z, need = 0.015 - off * s; if (need > 0) { const c = need * 0.3 * s; p[k].addScaledVector(z, c); p[h].addScaledVector(z, -c * 0.5); p[f].addScaledVector(z, -c * 0.5); } }
      if (n % 3 === 2) for (let i = 0; i < 15; i++) { const a = p[i], y0 = W.ground(a.x, a.z, 0.02, Math.max(a.y, o[i].y) + 0.12) + RAD[i]; if (a.y < y0) { a.y = y0; o[i].x += (a.x - o[i].x) * 0.3; o[i].z += (a.z - o[i].z) * 0.3; if (i === J.Hips || i === J.Neck) this.landed = true; } }
    }
    let v = 0; for (let i = 0; i < 15; i++) v = Math.max(v, p[i].distanceTo(o[i])); this.quiet = v < 0.0035 ? this.quiet + 1 : 0;
  }
  private pose() {
    const s = this.s, B = s.bones, p = this.p, L = s.limb; basis(p[J.HpR], p[J.HpL], p[J.Neck], p[J.Hips], q).multiply(this.hipQ); const hq = q.clone(); up1(B.Hips); setWorldQ(B.Hips, hq); B.Hips.position.copy(t.copy(p[J.Hips]).applyMatrix4(m.copy(B.Hips.parent!.matrixWorld).invert())); up1(B.Hips); up1(B.Spine); up1(B.Spine1); up1(B.Spine2);
    basis(p[J.ShR], p[J.ShL], p[J.Neck], p[J.Hips], q).multiply(this.chestQ); const cq = q.clone(); setWorldQ(B.Spine2, cq); for (const o of L.Head) up1(o);
    aimPoint(B.Neck, B.Head, this.headL, p[J.Head]); for (const [l, a, b, c, e, h] of [['LeftArm', 'LeftArm', 'LeftForeArm', 'LeftHand', J.ElL, J.HaL], ['RightArm', 'RightArm', 'RightForeArm', 'RightHand', J.ElR, J.HaR], ['LeftLeg', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', J.KnL, J.FtL], ['RightLeg', 'RightUpLeg', 'RightLeg', 'RightFoot', J.KnR, J.FtR]] as [string, string, string, string, number, number][]) { for (const o of L[l]) up1(o); aim(B[a], B[b], p[e]); up1(B[b]); up1(B[c]); aim(B[b], B[c], p[h]); }
    s.skel.updateMatrixWorld(true);
  }
  private gun(dt: number) {
    const g = this.s.gun; if (this.gunRest) return; this.gv.y -= 11 * dt; const l = Math.hypot(this.gv.x, this.gv.z); if (l > 0.05 && this.world.raycast(g.position.x, g.position.y, g.position.z, this.gv.x / l, 0, this.gv.z / l, l * dt + 0.12)) this.gv.x = this.gv.z = 0; g.position.addScaledVector(this.gv, dt); g.quaternion.premultiply(q.setFromEuler(new THREE.Euler(this.gw.x * dt, this.gw.y * dt, this.gw.z * dt)));
    const y0 = this.world.ground(g.position.x, g.position.z, 0.03, g.position.y + 0.3) + 0.035; if (g.position.y <= y0 && this.gv.y < 0) { g.position.y = y0; if (this.gv.y < -1.6) { this.gv.y *= -0.25; this.gv.x *= 0.5; this.gv.z *= 0.5; this.gw.multiplyScalar(0.4); } else { this.gv.set(0, 0, 0); this.gw.set(0, 0, 0); } }
    // Settle onto its side
    if (g.position.y <= y0 + 0.02) { x.set(1, 0, 0).applyQuaternion(g.quaternion); q.setFromUnitVectors(x, t.set(0, x.y < 0 ? -1 : 1, 0)).multiply(g.quaternion); g.quaternion.slerp(q, Math.min(1, dt * 12)); if (Math.abs(x.y) > 0.995 && !this.gv.y) this.gunRest = true; } g.updateMatrix(); g.matrixWorld.copy(g.matrix);
  }
}
function aimPoint(bone: THREE.Object3D, via: THREE.Object3D, local: THREE.Vector3, to: THREE.Vector3) { const a = wp(bone, V()), b = local.clone().applyMatrix4(via.matrixWorld).sub(a).normalize(), c = to.clone().sub(a).normalize(), d = new THREE.Quaternion().setFromUnitVectors(b, c); setWorldQ(bone, d.multiply(wq(bone, new THREE.Quaternion()))); up1(via); }
