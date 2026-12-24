import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { clamp, lerp, wrap } from '../sim/math';
import { lit } from './materials';
import { Anchors, gunGeometry, gunWorldGeometry } from './guns';
import { gearGeometry, KitId } from './gear';

/** What a suit looks like: two colours, a pattern (0 plain, 1 camo, 2 blocks, 3 hexagons), the armour kit and its light colour. */
export interface SuitLook { tint: string | number; two?: string | number; pat?: number; mix: number; kit?: KitId; glow?: string | number }
const HITS = 5, SKIN_PARS = `varying vec3 vBp; uniform float uFade, uBlood; uniform vec3 uGlow; uniform vec4 uHit[ ${HITS} ]; uniform vec3 uHd[ ${HITS} ]; float gBump = 0.0, gRough = 0.8, gMetal = 0.0;
float h31( vec3 p ){ p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
float n3( vec3 p ){ vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( mix( h31( i ), h31( i + vec3( 1, 0, 0 ) ), f.x ), mix( h31( i + vec3( 0, 1, 0 ) ), h31( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( h31( i + vec3( 0, 0, 1 ) ), h31( i + vec3( 1, 0, 1 ) ), f.x ), mix( h31( i + vec3( 0, 1, 1 ) ), h31( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`;
// Bullet wounds go right through the body along the shot; a finished body breaks up into glowing blocks.
const SKIN_END = `for( int i = 0; i < ${HITS}; i ++ ) if( uHit[ i ].w > 0.0 ){ vec3 q = vBp - uHit[ i ].xyz; float al = dot( q, uHd[ i ] ); if( abs( al ) < 24.0 ){ float r = length( q - uHd[ i ] * al ) / uHit[ i ].w; r *= 0.62 + 0.76 * h31( floor( vBp * 1.6 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.018 ), vec3( 0.12, 0.004, 0.004 ), uBlood ), 0.93 * smoothstep( 1.0, 0.45, r ) ); diffuseColor.rgb *= mix( 0.1, 1.0, smoothstep( 0.18, 0.34, r ) ); gRough = mix( gRough, 0.35, uBlood * smoothstep( 1.0, 0.5, r ) ); } }
if( uFade > 0.0 ){ float dn = h31( floor( vBp * 0.42 ) ); if( dn < uFade ) discard; totalEmissiveRadiance += uGlow * 3.0 * smoothstep( uFade + 0.16, uFade, dn ); }`;

interface Src { scene: THREE.Group; clips: THREE.AnimationClip[]; lo: THREE.BufferGeometry; map: THREE.Texture; sleeves: THREE.BufferGeometry; hands: THREE.BufferGeometry }
let src: Src | null = null;
export async function loadSoldier() {
  if (src) return; const L = new GLTFLoader(), [hi, lo] = await Promise.all([L.loadAsync('./assets/soldier.glb'), L.loadAsync('./assets/soldier_low.glb')]);
  const body = (s: THREE.Object3D) => { let r: THREE.SkinnedMesh | null = null; s.traverse((o) => { const m = o as THREE.SkinnedMesh; if (m.isSkinnedMesh && (!r || m.geometry.attributes.position.count > r.geometry.attributes.position.count)) r = m; }); return r! as THREE.SkinnedMesh; };
  const m = body(hi.scene), names = m.skeleton.bones.map((b) => b.name), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, ix = m.geometry.index!;
  const dom = (v: number) => { let b = 0, w = -1; for (let k = 0; k < 4; k++) { const q = sw.getComponent(v, k); if (q > w) { w = q; b = si.getComponent(v, k); } } return names[b]; };
  const pick = (f: (n: string[]) => boolean) => { const out: number[] = []; for (let i = 0; i < ix.count; i += 3) { const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)]; if (f(t.map(dom))) out.push(...t); } const g = m.geometry.clone(); g.setIndex(out); return g; };
  const hand = (n: string) => /Hand/.test(n), arm = (n: string) => /Hand|ForeArm|(Left|Right)Arm$/.test(n);
  for (const cl of hi.animations) cl.tracks = cl.tracks.filter((t) => (/\.quaternion$/.test(t.name) && !/Hand(Thumb|Index|Middle|Ring|Pinky)/.test(t.name)) || /Hips\.position$/.test(t.name));
  src = { scene: hi.scene as THREE.Group, clips: hi.animations, lo: body(lo.scene).geometry, map: (m.material as THREE.MeshStandardMaterial).map!, hands: pick((n) => n.every(hand)), sleeves: pick((n) => n.every(arm) && !n.every(hand)) };
}
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), a = V(), b = V(), c = V(), d = V(), e = V(), f = V(), g = V(), q = Q(), q2 = Q(), q3 = Q(), m4 = new THREE.Matrix4(), m5 = new THREE.Matrix4(), Y = new THREE.Vector3(0, 1, 0);
// Joint maths reads world matrices directly and refreshes only the joint it changed. The whole
// skeleton is refreshed once per frame at the end, which is what keeps ten soldiers cheap on a phone.
export const up1 = (o: THREE.Object3D) => { if (o.matrixAutoUpdate) o.updateMatrix(); if (o.parent) o.matrixWorld.multiplyMatrices(o.parent.matrixWorld, o.matrix); else o.matrixWorld.copy(o.matrix); };
const all = (l: THREE.Object3D[]) => { for (const o of l) up1(o); };
export const wp = (o: THREE.Object3D, out: THREE.Vector3) => out.setFromMatrixPosition(o.matrixWorld);
export const wq = (o: THREE.Object3D, out: THREE.Quaternion) => out.setFromRotationMatrix(m5.extractRotation(o.matrixWorld));
export const setWorldQ = (bone: THREE.Object3D, w: THREE.Quaternion) => { wq(bone.parent!, q3).invert(); bone.quaternion.copy(q3.multiply(w)); up1(bone); };
const turn = (bone: THREE.Object3D, axis: THREE.Vector3, ang: number, axis2?: THREE.Vector3, ang2 = 0) => { up1(bone); wq(bone, q2); q.setFromAxisAngle(axis, ang).multiply(q2); if (axis2) q.premultiply(q2.setFromAxisAngle(axis2, ang2)); setWorldQ(bone, q); };
export const aim = (bone: THREE.Object3D, child: THREE.Object3D, to: THREE.Vector3) => { wp(bone, a); wp(child, b); b.sub(a).normalize(); c.copy(to).sub(a).normalize(); q.setFromUnitVectors(b, c); wq(bone, q2); setWorldQ(bone, q.multiply(q2)); };

const WOUND = ['Head', 'Neck', 'Spine2', 'Spine1', 'Spine', 'Hips', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftFoot', 'RightFoot'];
/** Two-bone reach: bends the middle joint toward the pole so the end lands on the target. */
let slide = false;
function reach(up: THREE.Object3D, mid: THREE.Object3D, end: THREE.Object3D, to: THREE.Vector3, pole: THREE.Vector3) {
  wp(up, d); wp(mid, e); wp(end, f);
  if (slide) { const over = d.distanceTo(to) - (d.distanceTo(e) + e.distanceTo(f)) * 0.93; if (over > 0) { g.copy(to).sub(d).normalize().multiplyScalar(over).add(d); up.position.copy(g.applyMatrix4(m4.copy(up.parent!.matrixWorld).invert())); up1(up); up1(mid); up1(end); wp(up, d); wp(mid, e); wp(end, f); } } const l1 = d.distanceTo(e), l2 = e.distanceTo(f); g.copy(to).sub(d); const D = clamp(g.length(), 0.05, (l1 + l2) * 0.998); g.normalize();
  const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)); f.copy(pole).addScaledVector(g, -pole.dot(g)).normalize(); const el = e.copy(d).addScaledVector(g, x).addScaledVector(f, y).clone(), en = d.clone().addScaledVector(g, D); aim(up, mid, el); up1(mid); up1(end); aim(mid, end, en); up1(end);
}

/** Wrist position, finger direction and index-side direction for each hold, in weapon space. */
export const HOLD: Record<string, number[]> = {
  rGun: [0.026, -0.05, 0.102, -0.12, -0.12, -1, 0, 1, -0.25], lGun: [-0.074, -0.04, 0.03, 0.8, 0.1, -0.45, 0.4, 0.1, -0.9],
  rPistol: [0.038, -0.048, 0.112, 0.05, -0.12, -1, 0, 1, -0.25], lPistol: [-0.05, -0.062, 0.045, 0.42, 0.1, -0.9, 0.1, 0.95, -0.2],
};
export class Rig {
  /** `root` is what gets drawn; `skel` holds the joints, kept out of the scene so three.js never walks them. */
  root = new THREE.Group(); skel = new THREE.Group(); model: THREE.Group; trunk: THREE.Object3D[] = []; limb: Record<string, THREE.Object3D[]> = {}; bones: Record<string, THREE.Bone> = {}; body!: THREE.SkinnedMesh; visor: THREE.SkinnedMesh | null = null; lit = { value: new THREE.Vector3(1, 1, 0) }; private handBasis: Record<string, THREE.Quaternion> = {}; private fingers: { b: THREE.Bone; q: THREE.Quaternion; ax: THREE.Vector3; k: number; idx: boolean }[] = []; hi!: THREE.BufferGeometry; tint = { value: new THREE.Color(1, 1, 1) }; mix = { value: 0.4 }; rim = { value: new THREE.Color(0, 0, 0) };
  tint2 = { value: new THREE.Color(1, 1, 1) }; glow = { value: new THREE.Color(0.2, 0.8, 1) }; private pat = { value: 0 }; fade = { value: 0 }; blood = { value: 1 }; private hit = { value: Array.from({ length: HITS }, () => new THREE.Vector4()) }; private hitD = { value: Array.from({ length: HITS }, () => new THREE.Vector3(0, 1, 0)) }; private hitN = 0; gear!: THREE.SkinnedMesh; private kitId = ''; protected armsOnly = false;
  private look: SuitLook | null = null;
  dress(l: SuitLook) { if (this.look === l) return; this.look = l; this.tint.value.set(l.tint); this.tint2.value.set(l.two ?? l.tint); this.mix.value = l.mix; this.pat.value = l.pat ?? 0; this.glow.value.set(l.glow ?? 0x4fd2ff); this.wear(l.kit ?? 'field'); }
  wear(kit: KitId) { const id = kit + this.armsOnly; if (this.kitId === id) return; this.kitId = id; const g = gearGeometry(kit, this.body.skeleton.bones, this.armsOnly); if (this.gear) { this.gear.geometry = g; return; } const m = (this.gear = new THREE.SkinnedMesh(g, this.armour())); m.bind(this.body.skeleton, this.body.bindMatrix); m.frustumCulled = false; this.root.add(m); }
  /** Mark a bullet hit. The point and direction are carried back to the pose the suit was made in, so the mark stays put as they move. */
  wound(p: { x: number; y: number; z: number }, dir: THREE.Vector3, size: number) {
    const sk = this.body.skeleton; let best = -1, bd = 1e9; for (const n of WOUND) { const bn = this.bones[n]; if (!bn) continue; const k = bn.children.find((c) => WOUND.includes(c.name)) ?? bn; wp(bn, a); wp(k, b); b.lerp(a, 0.5); const s = b.distanceToSquared(c.set(p.x, p.y, p.z)); if (s < bd) { bd = s; best = sk.bones.indexOf(bn); } } if (best < 0) return;
    m4.copy(sk.boneInverses[best]).invert().multiply(m5.copy(sk.bones[best].matrixWorld).invert()); const i = this.hitN++ % HITS; c.set(p.x, p.y, p.z).applyMatrix4(m4); this.hit.value[i].set(c.x, c.y, c.z, size); this.hitD.value[i].copy(dir).transformDirection(m4);
  }
  heal() { this.hitN = 0; for (const h of this.hit.value) h.w = 0; this.fade.value = 0; }
  private skin() { return { uFade: this.fade, uBlood: this.blood, uGlow: this.glow, uHit: this.hit, uHd: this.hitD, uTint: this.tint }; }
  private armour() { const std = this.std; return lit(new (std ? THREE.MeshStandardMaterial : THREE.MeshLambertMaterial)({ vertexColors: true, ...(std ? { roughness: 0.45, metalness: 0.35 } : {}) } as any), this.lit, { id: 'gear', vpars: 'varying vec3 vBp; attribute vec2 aG; varying vec2 vG;', vert: 'vBp = position; vG = aG;', pars: SKIN_PARS + ' uniform vec3 uTint, uRim; varying vec2 vG;', color: `diffuseColor.rgb = mix( diffuseColor.rgb, min( vec3( 0.7 ), uTint * 0.66 + 0.015 ), vG.y ); ${std ? 'float wr = n3( vBp * 1.7 ); diffuseColor.rgb *= 0.86 + 0.28 * wr; gRough = mix( 0.62, 0.4, wr );' : ''} totalEmissiveRadiance += uGlow * vG.x * 2.6; float rm = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); totalEmissiveRadiance += uRim * rm * rm * rm; ${SKIN_END}`, rough: 'roughnessFactor = gRough;', uniforms: { ...this.skin(), uRim: this.rim } }); }
  constructor(public std: boolean) {
    this.model = cloneSkinned(src!.scene) as THREE.Group; this.skel.add(this.model);
    this.model.traverse((o) => { const m = o as THREE.SkinnedMesh; if ((o as THREE.Bone).isBone) this.bones[o.name] ??= o as THREE.Bone; if (m.isSkinnedMesh) { m.frustumCulled = false; if (m.geometry.attributes.position.count > 1000) this.body = m; else this.visor = m; } });
    this.hi = this.body.geometry; this.body.material = this.cloth(this.tint, this.mix); if (this.visor) this.visor.material = lit(new (std ? THREE.MeshStandardMaterial : THREE.MeshLambertMaterial)({ color: 0x101820, ...(std ? { roughness: 0.12, metalness: 0.7 } : {}) } as any), this.lit); this.skel.updateMatrixWorld(true); this.root.add(this.body); if (this.visor) this.root.add(this.visor); for (const m of [this.body, this.visor]) if (m) { m.position.set(0, 0, 0); m.quaternion.identity(); m.scale.setScalar(1); }
    const path = (from: THREE.Object3D, to: THREE.Object3D) => { const l: THREE.Object3D[] = []; for (let o: THREE.Object3D | null = to; o && o !== from; o = o.parent) l.unshift(o); return l; }, B = this.bones; this.trunk = path(this.skel, B.Hips); for (const s of ['Left', 'Right']) { this.limb[s + 'Leg'] = path(B.Hips, B[s + 'Foot']); this.limb[s + 'Arm'] = path(B.Spine2, B[s + 'Hand']); } this.limb.Head = path(B.Spine2, B.Head);
    for (const s of ['Right', 'Left']) { // read each hand's own axes from its finger bones
      const h = this.bones[s + 'Hand'], F = this.bones[s + 'HandMiddle1'].position.clone().normalize(), S = this.bones[s + 'HandIndex1'].position.clone().sub(this.bones[s + 'HandPinky1'].position); S.addScaledVector(F, -S.dot(F)).normalize(); m4.makeBasis(S, F, V().crossVectors(S, F)); this.handBasis[s] = Q().setFromRotationMatrix(m4).invert();
      h.getWorldQuaternion(q); const sw = S.clone().applyQuaternion(q), nw = V().crossVectors(S, F).applyQuaternion(q); for (const [n, bn] of Object.entries(this.bones)) if (n.startsWith(s + 'Hand') && n !== s + 'Hand') { bn.parent!.getWorldQuaternion(q2).invert(); this.fingers.push({ b: bn, q: bn.quaternion.clone(), ax: (/Thumb/.test(n) ? nw : sw).clone().applyQuaternion(q2).normalize(), k: /Thumb/.test(n) ? 0.06 : (/1$/.test(n) ? 0.55 : 0.75) * (s === 'Right' ? 1.55 : 1.3), idx: n.startsWith('RightHandIndex') }); }
      { // lay the thumb along the weapon instead of leaving it sticking out
        const t = this.bones[s + 'HandThumb1'], t2 = this.bones[s + 'HandThumb2']; if (t && t2) { const x = this.fingers.find((k) => k.b === t)!, from = t2.getWorldPosition(V()).sub(t.getWorldPosition(V())).normalize(), N = nw.clone().normalize(), to = S.clone().applyQuaternion(q3.copy(h.getWorldQuaternion(Q()))).multiplyScalar(0.42).addScaledVector(F.clone().applyQuaternion(q3), 0.9).addScaledVector(N, s === 'Right' ? 0.12 : -0.3).normalize(); const W = Q().setFromUnitVectors(from, to), P = t.parent!.getWorldQuaternion(Q()); x.q.premultiply(P.clone().invert().multiply(W).multiply(P)); }
      }
    }
  }
  cloth(tint: { value: THREE.Color }, mix: { value: number }, two = this.tint2, pat: { value: number } = this.pat) {
    const std = this.std; return lit(new (std ? THREE.MeshStandardMaterial : THREE.MeshLambertMaterial)({ map: src!.map, ...(std ? { roughness: 0.82, metalness: 0.05, envMapIntensity: 0.6 } : {}) } as any), this.lit, { id: 'cloth', vpars: 'varying vec3 vBp;', vert: 'vBp = position;', pars: SKIN_PARS + ' uniform vec3 uTint, uTwo, uRim; uniform float uMix, uPat;',
      color: `float lu = dot( diffuseColor.rgb, vec3( 0.35, 0.5, 0.15 ) ), pt = 0.0, pl = smoothstep( 0.05, 0.2, lu );
if( uPat > 2.5 ){ vec2 h = vec2( vBp.x + vBp.y * 0.6, vBp.z ) * 0.3; h.x *= 1.1547; float od = mod( floor( h.x ), 2.0 ); h.y += od * 0.5; vec2 hf = abs( fract( h ) - 0.5 ); pt = step( 0.62, h31( vec3( floor( h ), 3.0 ) ) ) * 0.8 + 0.5 * smoothstep( 0.42, 0.47, max( hf.x, hf.y ) ); }
else if( uPat > 1.5 ) pt = step( 0.52, h31( floor( vBp * 0.36 ) ) * 0.6 + h31( floor( vBp * 0.13 ) ) * 0.4 );
else if( uPat > 0.5 ) pt = ${std ? 'smoothstep( 0.47, 0.53, n3( vBp * 0.13 ) * 0.65 + n3( vBp * 0.31 + 7.0 ) * 0.35 )' : 'step( 0.5, h31( floor( vBp * 0.22 ) ) )'};
vec3 tA = mix( uTint, uTwo, pt ), suit = mix( vec3( 0.03, 0.033, 0.038 ) * ( 0.7 + lu * 5.0 ), min( vec3( 0.9 ), pow( lu, 0.8 ) * tA * 2.5 ), pl ); diffuseColor.rgb = mix( diffuseColor.rgb * 1.25, suit, uMix );
${std ? `{ vec2 w = vec2( vBp.x + vBp.y * 0.7, vBp.z + vBp.y * 0.7 ) * 9.0; float fw = max( fwidth( w.x ), fwidth( w.y ) ), near = 1.0 - smoothstep( 0.7, 2.2, fw ), wv = sin( w.x ) * sin( w.y ); diffuseColor.rgb *= 1.0 + 0.2 * near * wv * ( 1.1 - pl * 0.7 ); gBump = near * wv * 0.00022 * ( 1.0 - pl * 0.6 );
 vec2 s = abs( fract( vec2( vBp.x + 4.5, vBp.z ) / 11.0 ) - 0.5 ) * 11.0; float seam = 1.0 - smoothstep( 0.12, 0.3, min( s.x, s.y ) ); diffuseColor.rgb *= 1.0 - 0.45 * seam * pl; gBump -= seam * 0.0011 * pl; gRough = mix( 0.92, 0.56, pl ); }` : ''}
float rm = 1.0 - abs( dot( normalize( vNormal ), normalize( vViewPosition ) ) ); totalEmissiveRadiance += uRim * rm * rm * rm; ${SKIN_END}`, rough: 'roughnessFactor = gRough;', bump: std, uniforms: { ...this.skin(), uTint: tint, uTwo: two, uMix: mix, uPat: pat, uRim: this.rim } });
  }
  /** Point the fingers along `dir` with the index-finger side toward `up`, both in world space. */
  private hand(side: 'Right' | 'Left', dir: THREE.Vector3, up: THREE.Vector3) { const F = dir.clone().normalize(), S = up.clone().addScaledVector(F, -up.dot(F)).normalize(); m4.makeBasis(S, F, V().crossVectors(S, F)); setWorldQ(this.bones[side + 'Hand'], Q().setFromRotationMatrix(m4).multiply(this.handBasis[side])); }
  curl(sign: number, trigger = 0) { for (const x of this.fingers) { x.b.quaternion.setFromAxisAngle(x.ax, x.k * sign * (x.idx ? 0.9 + trigger * 0.15 : 1.08)).multiply(x.q); x.b.matrixAutoUpdate = false; x.b.updateMatrix(); } }
  /** Put both hands on a weapon whose world matrix is current. `leftOff` moves the left hand in weapon space. */
  grip(gun: THREE.Object3D, an: Anchors, kind: 'gun' | 'pistol' | 'knife' | 'nade', leftOff: THREE.Vector3 | null, leftOn = true) {
    const w = gun.matrixWorld, B = this.bones, pt = (x: number, y: number, z: number) => V().set(x, y, z).applyMatrix4(w), dr = (x: number, y: number, z: number) => V().set(x, y, z).transformDirection(w);
    if (kind === 'nade') { reach(B.RightArm, B.RightForeArm, B.RightHand, pt(0.05, -0.05, 0.03), dr(0.7, -0.8, 0.3)); this.hand('Right', dr(-0.35, 0.65, -0.65), dr(-0.75, 0.3, 0.5)); }
    else if (kind === 'knife') { reach(B.RightArm, B.RightForeArm, B.RightHand, pt(0.045, -0.035, 0.09), dr(0.7, -0.8, 0.2)); this.hand('Right', dr(-0.3, 0.12, -0.55), dr(-0.35, 0.3, -0.85)); }
    else { const h = kind === 'pistol' ? HOLD.rPistol : HOLD.rGun; reach(B.RightArm, B.RightForeArm, B.RightHand, pt(h[0], h[1], h[2]), dr(0.75, -0.9, 0.35)); this.hand('Right', dr(h[3], h[4], h[5]), dr(h[6], h[7], h[8])); }
    if (!leftOn) return; const [lf, ly] = an.left, o = leftOff ?? a.set(0, 0, 0);
    const h = kind === 'pistol' ? HOLD.lPistol : HOLD.lGun; reach(B.LeftArm, B.LeftForeArm, B.LeftHand, kind === 'pistol' ? pt(h[0] + o.x, h[1] + o.y, h[2] + o.z) : pt(h[0] + o.x, ly + h[1] + o.y, -lf + h[2] + o.z), dr(-0.75, -0.95, 0.2)); this.hand('Left', dr(h[3], h[4], h[5]), dr(h[6], h[7], h[8]));
  }
}

/** First-person arms: the soldier's own sleeves and gloves, posed onto the weapon. */
export class Arms extends Rig {
  gloveTint = { value: new THREE.Color(1, 1, 1) }; private gm = { value: 0.8 };
  constructor(std: boolean) { super(std); this.armsOnly = true; if (this.visor) this.visor.visible = false; const hands = this.body.clone() as THREE.SkinnedMesh; this.body.geometry = src!.sleeves; hands.geometry = src!.hands; hands.material = this.cloth(this.gloveTint, this.gm, this.gloveTint, { value: 0 }); hands.bind(this.body.skeleton, this.body.bindMatrix); hands.frustumCulled = false; this.root.add(hands); for (const n of ['LeftArm', 'RightArm']) this.rest[n] = this.bones[n].position.clone(); }
  private rest: Record<string, THREE.Vector3> = {};
  /** Shoulders are never on screen in first person, so they may slide to let the hands reach. */
  grip(...p: Parameters<Rig['grip']>) { for (const n in this.rest) this.bones[n].position.copy(this.rest[n]); this.bones.LeftArm.scale.setScalar(p[4] === false ? 0.0001 : 1); this.skel.updateMatrix(); this.skel.matrixWorld.copy(this.skel.matrix); all(this.trunk); up1(this.bones.Spine); up1(this.bones.Spine1); up1(this.bones.Spine2); all(this.limb.LeftArm); all(this.limb.RightArm); slide = true; super.grip(...p); slide = false; this.skel.updateMatrixWorld(true); }
}

export interface Pose { x: number; y: number; z: number; yaw: number; pitch: number; vx: number; vz: number; duck: number; ground: boolean; gun: string; kick: number; reload: number; plant: boolean; flinch?: number }
export class Soldier extends Rig {
  private mixer: THREE.AnimationMixer; private act: Record<string, THREE.AnimationAction> = {}; private legs = 0; private played: { b: THREE.Bone; q: THREE.Quaternion; p: THREE.Vector3 }[] = []; gun: THREE.Mesh; private gunId = ''; private an!: Anchors; private speed = 0; private nLeft = V(); private nRight = V();
  constructor(std: boolean) {
    super(std); this.mixer = new THREE.AnimationMixer(this.model); for (const cl of src!.clips) { const x = this.mixer.clipAction(cl); x.play(); x.setEffectiveWeight(cl.name === 'Idle' ? 1 : 0); this.act[cl.name] = x; } this.mixer.setTime(Math.random() * 2);
    for (const [n, b] of Object.entries(this.bones)) if (!/Hand./.test(n)) this.played.push({ b, q: b.quaternion.clone(), p: b.position.clone() });
    this.gun = new THREE.Mesh(new THREE.BufferGeometry(), lit(new (std ? THREE.MeshStandardMaterial : THREE.MeshLambertMaterial)({ vertexColors: true, ...(std ? { roughness: 0.5, metalness: 0.45 } : {}) } as any), this.lit)); this.gun.frustumCulled = false; this.root.add(this.gun); this.curl(1);
  }
  lod(far: boolean) { const w = far ? src!.lo : this.hi; if (this.body.geometry !== w) this.body.geometry = w; if (this.visor) this.visor.visible = !far; if (this.gear) this.gear.visible = !far; }
  /** detail 0 keeps timers going for someone out of sight, 1 skips the arms, 2 is everything. */
  update(p: Pose, dt: number, detail: 0 | 1 | 2) {
    const r = this.skel, full = detail === 2, B = this.bones, v = Math.hypot(p.vx, p.vz); this.speed += (v - this.speed) * Math.min(1, dt * 12); if (!detail) return;
    // Feet follow the direction of travel, the chest follows the aim
    let rel = 0, back = 1; if (v > 0.4) { rel = wrap(Math.atan2(-p.vx, -p.vz) - p.yaw); if (Math.abs(rel) > 1.75) { rel = wrap(rel + Math.PI); back = -1; } } this.legs += wrap(clamp(rel, -1.35, 1.35) - this.legs) * Math.min(1, dt * 9);
    r.position.set(p.x, p.y, p.z); r.rotation.set(0, p.yaw + this.legs, 0); const run = clamp((this.speed - 2.4) / 2, 0, 1), mv = clamp(this.speed / 1.2, 0, 1); this.act.Idle.setEffectiveWeight(1 - mv); this.act.Walk.setEffectiveWeight(mv * (1 - run)); this.act.Run.setEffectiveWeight(mv * run); this.act.Walk.setEffectiveTimeScale((this.speed / 1.25) * back); this.act.Run.setEffectiveTimeScale((this.speed / 5.2) * back); 
    // The mixer only writes joints whose movement changed, so what was added on top of it last time has to go first
    for (const o of this.played) { o.b.quaternion.copy(o.q); o.b.position.copy(o.p); } this.mixer.update(dt); for (const o of this.played) { o.q.copy(o.b.quaternion); o.p.copy(o.b.position); }
    const duck = p.duck, fl = p.flinch ?? 0; if (p.gun !== this.gunId) { this.gunId = p.gun; this.gun.geometry = gunWorldGeometry(p.gun); this.an = gunGeometry(p.gun).a; }
    r.updateMatrix(); r.matrixWorld.copy(r.matrix); all(this.trunk);
    if (duck > 0.02) { all(this.limb.LeftLeg); all(this.limb.RightLeg); wp(B.LeftFoot, this.nLeft); wp(B.RightFoot, this.nRight); B.Hips.position.z -= 46 * duck; up1(B.Hips); all(this.limb.LeftLeg); all(this.limb.RightLeg); const fw = V().set(0, 0, -1).applyQuaternion(r.quaternion); fw.y += 0.25; const sp = V().set(1, 0, 0).applyQuaternion(r.quaternion); reach(B.LeftUpLeg, B.LeftLeg, B.LeftFoot, this.nLeft.addScaledVector(sp, -0.06 * duck), fw); reach(B.RightUpLeg, B.RightLeg, B.RightFoot, this.nRight.addScaledVector(sp, 0.06 * duck), fw); }
    this.gun.visible = true;
    const right = V().set(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), pit = p.pitch * 0.8 - duck * 0.32 + (p.plant ? -0.5 : 0) + fl * 0.34; for (const s of ['Spine', 'Spine1', 'Spine2']) turn(B[s], Y, -this.legs / 3 - 0.12 + fl * 0.1, right, pit / 3 - 0.04); all(this.limb.Head); turn(B.Head, Y, 0.3, right, p.pitch * 0.25 + duck * 0.2 + fl * 0.3); all(this.limb.LeftArm); all(this.limb.RightArm);
    if (!full) { wp(B.RightHand, this.gun.position); this.gun.rotation.set(p.pitch, p.yaw, 0, 'YXZ'); r.updateMatrixWorld(true); return; }
    // Weapon sits at the shoulder along the aim direction, then the arms reach for it
    const cls = p.gun === 'talon' ? 'knife' : ['frag', 'flash', 'smoke', 'fire', 'decoy', 'bomb'].includes(p.gun) ? 'nade' : this.an.two ? 'pistol' : 'gun', nk = wp(B.Neck, V()), fw = V().set(-Math.sin(p.yaw) * Math.cos(p.pitch), Math.sin(p.pitch), -Math.cos(p.yaw) * Math.cos(p.pitch)), up = V().crossVectors(right, fw), out = cls === 'gun' ? 0.27 - p.kick * 0.05 : cls === 'pistol' ? 0.46 - p.kick * 0.04 : 0.34, lo = p.reload > 0 ? Math.sin(p.reload * Math.PI) : 0;
    nk.addScaledVector(right, cls === 'gun' ? 0.1 : cls === 'pistol' ? 0.05 : 0.2).addScaledVector(up, (cls === 'gun' ? 0.0 : cls === 'pistol' ? 0.05 : -0.12) - lo * 0.1).addScaledVector(fw, out); q.setFromRotationMatrix(m4.makeBasis(right, up, fw.clone().negate())); if (lo) q.multiply(q2.setFromAxisAngle(V().set(1, 0, 0), lo * 0.35)); this.gun.quaternion.copy(q); this.gun.position.copy(nk); this.gun.updateMatrix(); this.gun.matrixWorld.copy(this.gun.matrix);
    const lf = lo ? V().set(0, -0.16 * lo, this.an.left[0] * 0.7 * lo) : null; this.grip(this.gun, this.an, cls, lf, cls === 'gun' || cls === 'pistol'); r.updateMatrixWorld(true);
  }
  muzzle(o: THREE.Vector3) { return o.set(0, this.an?.bore ?? 0.05, -(this.an?.muzzle ?? 0.5)).applyMatrix4(this.gun.matrixWorld); }
}
