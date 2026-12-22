import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Armour worn over the soldier: each piece follows one joint, and a whole kit is one mesh, so it costs one draw.
 *  Measured in the soldier's own space: centimetres, x to their right, y forwards, z up, arms straight out. */
export type KitId = 'field' | 'assault' | 'guard' | 'stealth' | 'crown';
type Paint = 'plate' | 'dark' | 'metal' | 'glow' | 'screen' | 'web';
const COL: Record<Paint, [number, number, number, number, number]> = { // r g b, glow, how much the suit colour shows
  plate: [0.5, 0.52, 0.55, 0, 1], dark: [0.03, 0.033, 0.038, 0, 0], metal: [0.2, 0.215, 0.235, 0, 0], glow: [0.1, 0.1, 0.1, 1, 0], screen: [0.02, 0.03, 0.035, 0.32, 0], web: [0.075, 0.075, 0.07, 0, 0.12],
};
type P2 = [number, number][];
class Kit {
  list: { bone: string; geo: THREE.BufferGeometry }[] = [];
  constructor(private flip = false) {}
  put(bone: string, paint: Paint, g: THREE.BufferGeometry) {
    let q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); const n = q.attributes.position.count, c = new Float32Array(n * 3), e = new Float32Array(n * 2), l = COL[paint]; for (let i = 0; i < n; i++) { c.set([l[0], l[1], l[2]], i * 3); e.set([l[3], l[4]], i * 2); }
    q.setAttribute('color', new THREE.BufferAttribute(c, 3)); q.setAttribute('aG', new THREE.BufferAttribute(e, 2)); this.list.push({ bone, geo: q }); return this;
  }
  /** Flat shape seen from the front, given a thickness from y0 to y1. */
  slab(bone: string, paint: Paint, pts: P2, y0: number, y1: number, bevel = 0.6) { const b = Math.min(bevel, (y1 - y0) * 0.35), g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([a, c]) => new THREE.Vector2(a, c))), { depth: y1 - y0 - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 4 }); g.rotateX(Math.PI / 2); g.translate(0, y1 - b, 0); return this.put(bone, paint, g); }
  box(bone: string, paint: Paint, x: number, y: number, z: number, w: number, d: number, h: number, cut = 0) { if (cut) { const a = w / 2, b = h / 2; return this.slab(bone, paint, [[x - a + cut, z - b], [x + a - cut, z - b], [x + a, z - b + cut], [x + a, z + b - cut], [x + a - cut, z + b], [x - a + cut, z + b], [x - a, z + b - cut], [x - a, z - b + cut]], y - d / 2, y + d / 2, 0.4); } const g = new THREE.BoxGeometry(w, d, h); g.translate(x, y, z); return this.put(bone, paint, g); }
  tube(bone: string, paint: Paint, axis: 'x' | 'y' | 'z', at: [number, number, number], len: number, r: number, r2 = r, seg = 10) { const g = new THREE.CylinderGeometry(r2, r, len, seg); if (axis === 'x') g.rotateZ(-Math.PI / 2); if (axis === 'z') g.rotateX(Math.PI / 2); g.translate(...at); return this.put(bone, paint, g); }
  /** Curved plate: part of a ring around `axis`, from angle a to b. Angle 0 is up for limbs and forwards for the head and neck. */
  shell(bone: string, paint: Paint, axis: 'x' | 'z', c: [number, number, number], r: number, thick: number, a: number, b: number, len: number, seg = 7) {
    const s = new THREE.Shape(), D = Math.PI / 180; for (let i = 0; i <= seg; i++) { const t = (a + ((b - a) * i) / seg) * D; s[i ? 'lineTo' : 'moveTo'](Math.sin(t) * (r + thick), Math.cos(t) * (r + thick)); } for (let i = seg; i >= 0; i--) { const t = (a + ((b - a) * i) / seg) * D; s.lineTo(Math.sin(t) * r, Math.cos(t) * r); }
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.35, bevelOffset: -0.35, bevelSegments: 1 }); g.translate(0, 0, -len / 2); if (axis === 'x') g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); g.translate(...c); return this.put(bone, paint, g);
  }
  /** Add a piece to the right side and its mirror image to the left. */
  pair(f: (k: Kit) => void) { const k = new Kit(); f(k); for (const { bone, geo } of k.list) { this.list.push({ bone, geo }); const m = geo.clone(); m.scale(-1, 1, 1); for (const n of Object.keys(m.attributes)) { const A = m.attributes[n], z = A.itemSize, v = A.array as Float32Array; for (let i = 0; i < A.count; i += 3) for (let j = 0; j < z; j++) { const t = v[(i + 1) * z + j]; v[(i + 1) * z + j] = v[(i + 2) * z + j]; v[(i + 2) * z + j] = t; } } this.list.push({ bone: bone.replace('Right', 'Left'), geo: m }); } return this; }
}

function sleeves(id: KitId): Kit {
  const k = new Kit(); k.pair((r) => { r.shell('RightForeArm', 'plate', 'x', [55, -7.2, 148.1], 6.9, 0.7, -62, 58, 13, 10).shell('RightForeArm', 'dark', 'x', [47.4, -7, 148], 7, 0.7, -110, 108, 1.8, 12).shell('RightForeArm', 'dark', 'x', [63, -7.1, 148.4], 6.4, 0.7, -120, 118, 1.6, 12).shell('RightForeArm', 'metal', 'x', [55, -7.2, 148.1], 7.5, 0.35, -50, -43, 12, 2).shell('RightForeArm', 'metal', 'x', [55, -7.2, 148.1], 7.5, 0.35, 40, 47, 12, 2);
    for (const [x, a] of [[49.6, 30], [60.4, 30], [49.6, -34], [60.4, -34]]) { const s = (a * Math.PI) / 180; r.box('RightForeArm', 'metal', x, -7.2 + Math.sin(s) * 7.7, 148.1 + Math.cos(s) * 7.7, 0.9, 0.9, 0.5); }
    r.box('RightHand', 'plate', 73.4, -5.8, 153.3, 6, 6.4, 0.9).box('RightHand', 'dark', 79, -5.6, 152.8, 2.2, 6.6, 1); });
  k.box('LeftForeArm', 'dark', -55.5, -6.8, 156, 8.4, 5, 0.9, 0.7).box('LeftForeArm', 'screen', -55.5, -6.8, 156.6, 7.2, 3.9, 0.2); for (let i = 0; i < 4; i++) k.box('LeftForeArm', 'glow', -57 + i * 0.4, -8.2 + i * 0.95, 156.75, 4 - (i % 2) * 2 - i * 0.3, 0.2, 0.06); k.box('RightForeArm', 'glow', 55, -7.2, 156, 8, 0.4, 0.3); if (id === 'guard' || id === 'crown') k.pair((r) => r.shell('RightForeArm', 'glow', 'x', [47.4, -7, 148], 7.6, 0.3, -60, 60, 0.5, 8)); return k;
}
function build(id: KitId): Kit {
  const k = new Kit(), heavy = id === 'guard' || id === 'crown', slim = id === 'stealth';
  // Chest plate with a power core, and two smaller plates over the stomach
  k.slab('Spine2', 'plate', [[-10, 149], [-4, 151], [4, 151], [10, 149], [13.5, 140], [11, 129], [5, 126], [-5, 126], [-11, 129], [-13.5, 140]], 12.6, 16.4, 1.1).slab('Spine2', 'dark', [[-4.6, 143], [4.6, 143], [6, 138], [3.6, 132], [-3.6, 132], [-6, 138]], 15.6, 17.2, 0.4);
  k.tube('Spine2', 'metal', 'y', [0, 17.2, 138], 1.6, 3.1, 2.8, 6).tube('Spine2', 'glow', 'y', [0, 18, 138], 0.7, 1.9, 1.7, 6); for (const s of [-1, 1]) k.box('Spine2', 'glow', s * 8.6, 16.3, 140.5, 0.7, 0.7, 7).box('Spine2', 'dark', s * 8.6, 15.6, 131, 3.4, 2, 2.4);
  k.box('Spine1', 'plate', 0, 16.4, 121, 13, 2.6, 5, 1.4).box('Spine', 'plate', 0, 16.6, 113.4, 11, 2.4, 4.8, 1.4).box('Spine1', 'glow', 0, 17.9, 121, 3, 0.4, 0.6);
  // Power pack
  const pw = slim ? 9 : 12.5; k.slab('Spine2', 'dark', [[-pw, 124], [pw, 124], [pw + 1, 130], [pw - 1, 153], [pw - 4, 156], [4 - pw, 156], [1 - pw, 153], [-pw - 1, 130]], -30, -20.5, 1.4).slab('Spine2', 'plate', [[-pw + 3, 135], [pw - 3, 135], [pw - 3.5, 150], [3.5 - pw, 150]], -32, -29, 0.8);
  k.pair((r) => { r.tube('Spine2', 'metal', 'z', [slim ? 5.4 : 8, -31, 131], 13, 2.7, 2.7, 10).tube('Spine2', 'glow', 'z', [slim ? 5.4 : 8, -31, 131], 1.5, 2.9, 2.9, 10).tube('Spine2', 'dark', 'z', [slim ? 5.4 : 8, -31, 138.2], 1.6, 3, 2.2, 10); }); for (let i = 0; i < 4; i++) k.box('Spine2', 'metal', 0, -32.4, 137.5 + i * 3.2, 8, 0.8, 1.2);
  if (slim) k.pair((r) => r.slab('Spine2', 'plate', [[5, 152], [9, 154], [13, 170], [11, 169]], -30, -28.4, 0.4)); else k.tube('Spine2', 'dark', 'z', [9.6, -26, 168], 26, 0.55, 0.3, 5).tube('Spine2', 'glow', 'z', [9.6, -26, 181.6], 1.2, 0.7, 0.7, 6);
  // Helmet: ear modules, a lit visor band in a dark frame, a rail on top
  k.pair((r) => { r.tube('Head', 'dark', 'x', [10.4, -4, 169], 3.4, 4.6, 4, 8).tube('Head', 'metal', 'x', [12.4, -4, 169], 1, 2.8, 2.6, 8).tube('Head', 'glow', 'x', [12.9, -4, 169], 0.5, 1.2, 1.2, 8); if (!slim) r.box('Head', 'dark', 11, 3.4, 166.5, 1.6, 9, 1.6); });
  k.shell('Head', 'dark', 'z', [0, -3.6, 170.6], 12.4, 1, -62, 62, slim ? 2.6 : 5.4, 8).shell('Head', 'glow', 'z', [0, -3.6, 170.6], 13.1, 0.6, -46, 46, slim ? 0.9 : 1.7, 8);
  if (!slim) { k.box('Head', 'dark', 0, -4, 183.6, 3, 15, 1.8); for (let i = 0; i < 4; i++) k.box('Head', 'metal', 0, 1.5 - i * 3.6, 184.8, 3.4, 1.5, 0.8); }
  if (heavy) k.shell('Spine2', 'plate', 'z', [0, -6, 156.5], 12.6, 1.7, 78, 282, 6.4, 9).shell('Spine2', 'glow', 'z', [0, -6, 158], 14.1, 0.5, 120, 240, 0.7, 7); if (id === 'crown') { k.slab('Head', 'metal', [[-1, 184], [1, 184], [0.8, 193], [-0.8, 191]], -14, 6, 0.4).pair((r) => r.slab('Head', 'metal', [[6, 180], [8, 178], [11, 190], [10, 190]], -8, -3, 0.4)); }
  // Shoulders
  const pad = (r: Kit) => r.shell('RightArm', 'plate', 'x', [24.5, -6, 148.5], 11.6, 1.9, -82, 78, 13.5).shell('RightArm', 'plate', 'x', [34, -5.8, 148.4], 9.6, 1.6, -70, 66, 7).shell('RightArm', 'glow', 'x', [31.4, -6, 148.5], 12.9, 0.7, -50, 46, 0.8).box('RightArm', 'dark', 24, -6, 162.5, 7, 8, 1.2);
  if (heavy) k.pair(pad); else if (id === 'assault') { const r = new Kit(); pad(r); k.list.push(...r.list); k.shell('LeftArm', 'web', 'x', [-28, -6, 148.4], 9.8, 1.2, -75, 70, 5).box('LeftArm', 'dark', -28, -6, 159.6, 4, 6, 2.4); } else if (!slim) k.pair((r) => r.shell('RightArm', 'plate', 'x', [27, -6, 148.4], 10.4, 1.5, -66, 62, 9));
  // Forearm guard, with a small screen on the left arm
  k.pair((r) => { r.shell('RightForeArm', 'plate', 'x', [55, -7.2, 148.1], 7.5, 1.4, -88, 84, 15).shell('RightForeArm', 'dark', 'x', [47, -7, 148], 7.7, 1.1, -120, 118, 2.6).shell('RightForeArm', 'dark', 'x', [64, -7.1, 148.4], 6.9, 1.2, -130, 128, 2.2).box('RightForeArm', 'metal', 55, -13, 155.6, 11, 1, 1); });
  k.box('LeftForeArm', 'dark', -55.5, -6.8, 157.4, 10, 6.4, 1.4).box('LeftForeArm', 'screen', -55.5, -6.8, 158.2, 8.6, 5, 0.4); for (let i = 0; i < 4; i++) k.box('LeftForeArm', 'glow', -57.6 + i * 0.4, -8.6 + i * 1.2, 158.45, 5 - (i % 2) * 2.4 - i * 0.4, 0.34, 0.12); k.box('RightForeArm', 'glow', 55, -7.2, 157.1, 9, 0.7, 0.5);
  k.pair((r) => { r.box('RightHand', 'plate', 73.4, -5.8, 153.6, 7, 7.4, 1.4).box('RightHand', 'dark', 79.4, -5.6, 153, 3, 7.6, 1.6); });
  // Legs
  k.pair((r) => {
    r.slab('RightLeg', 'plate', [[6, 53], [15, 53], [17, 58], [15.6, 66], [5.6, 66], [4.2, 58]], 11, 15.2, 1.2).box('RightLeg', 'dark', 10.6, 15, 59.6, 5, 1.2, 4, 1); if (id !== 'field') r.slab('RightLeg', 'plate', [[6.6, 24], [14, 24], [16.4, 44], [14.8, 49], [6, 49], [4.6, 44]], 6.4, 10, 1).box('RightLeg', 'glow', 10.6, 10.1, 38, 0.8, 0.5, 11);
    }); k.box('RightUpLeg', 'dark', 23, 1, 83, 3.6, 8.5, 17).box('RightUpLeg', 'metal', 24, 5.4, 91, 2.6, 4.4, 5).box('LeftUpLeg', 'web', -23, 0.6, 85, 4.6, 12, 11).box('LeftUpLeg', 'dark', -23.6, 0.6, 90, 5, 12.6, 3).box('LeftUpLeg', 'glow', -26.2, 0.6, 85, 0.4, 3, 0.8);
  return k;
}
const cache = new Map<string, THREE.BufferGeometry>();
/** One skinned geometry per kit, shared by everyone who wears it. */
export function gearGeometry(id: KitId, bones: THREE.Bone[], armsOnly = false): THREE.BufferGeometry {
  const key = id + armsOnly; let g = cache.get(key); if (g) return g; const at = new Map(bones.map((b, i) => [b.name.replace('mixamorig', ''), i])), l = (armsOnly ? sleeves(id) : build(id)).list.map(({ bone, geo }) => { const n = geo.attributes.position.count, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = at.get(bone)!; sw[i * 4] = 1; } geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return geo; });
  g = mergeGeometries(l)!; cache.set(key, g); return g;
}
