// Small geometry helpers. Table coordinates (x, y up the table, height) become three.js (x, height, -y).
import * as THREE from '../three.min.js';
import { SHEET } from './art.js';

export const v3 = (x, y, h = 0) => new THREE.Vector3(x, h, -y);

// Joins geometries into one, so a whole wall set is a single draw. Colours are kept when present.
export function merge(list) {
  const geos = list.map((g) => (g.index ? g.toNonIndexed() : g)), n = geos.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) {
    if (!geos.every((g) => g.attributes[name])) continue;
    const a = new Float32Array(n * size); let o = 0;
    for (const g of geos) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(a, size));
  }
  list.forEach((g) => g.dispose());
  return out;
}

export function stadium(ax, ay, bx, by, r, n = 7) {
  const a = Math.atan2(by - ay, bx - ax), p = [];
  for (let i = 0; i <= n; i++) { const t = a - Math.PI / 2 + (i / n) * Math.PI; p.push(new THREE.Vector2(bx + Math.cos(t) * r, by + Math.sin(t) * r)); }
  for (let i = 0; i <= n; i++) { const t = a + Math.PI / 2 + (i / n) * Math.PI; p.push(new THREE.Vector2(ax + Math.cos(t) * r, ay + Math.sin(t) * r)); }
  return new THREE.Shape(p);
}
// Outline of a tapered flipper lying along +x.
export function batShape(len, r0, r1, n = 12) {
  const k = Math.asin((r0 - r1) / len), p = [], h = Math.PI / 2;
  for (let i = 0; i <= n; i++) { const t = -(h - k) + (i / n) * (Math.PI - 2 * k); p.push(new THREE.Vector2(len + Math.cos(t) * r1, Math.sin(t) * r1)); }
  for (let i = 0; i <= n; i++) { const t = h - k + (i / n) * (Math.PI + 2 * k); p.push(new THREE.Vector2(Math.cos(t) * r0, Math.sin(t) * r0)); }
  return new THREE.Shape(p);
}
export const polyShape = (pts) => new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));

// A flat shape in table coordinates pulled up from height h0 to h1. `print` maps the top on to the printed sheet;
// `top` and `side` paint it with vertex colours instead.
export function slab(shape, h0, h1, { bevel = 0, print = false, top, side, curve = 6 } = {}) {
  let g = new THREE.ExtrudeGeometry(shape, { depth: h1 - h0 - bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: curve });
  if (bevel) g.translate(0, 0, bevel);
  if (g.index) g = g.toNonIndexed();
  const p = g.attributes.position, uv = g.attributes.uv, nm = g.attributes.normal;
  if (print) for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - SHEET.x) / SHEET.w, (p.getY(i) - SHEET.y) / SHEET.h);
  if (top) { const a = new THREE.Color(top), b = new THREE.Color(side || top), c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) (nm.getZ(i) > 0.6 ? a : b).toArray(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
  g.rotateX(-Math.PI / 2); g.translate(0, h0, 0); g.clearGroups();
  return g;
}

// A thin tube along a list of vectors.
export const wire = (pts, r = 0.07, seg = 90, sides = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, sides, false);
export const tex = (canvas, { srgb = true, aniso = 8 } = {}) => { const t = new THREE.CanvasTexture(canvas); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
export { THREE };
