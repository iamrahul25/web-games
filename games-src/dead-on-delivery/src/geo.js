// Geometry kit: builds one merged, vertex-coloured mesh out of many small shapes.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

const _c = new THREE.Color(), _c2 = new THREE.Color(), _m = new THREE.Matrix4(), _n = new THREE.Matrix3();
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3();

export class Kit {
  constructor() { this.parts = []; this.verts = 0; this.idx = 0; this.base = null; }
  /** Everything added inside fn is placed relative to this transform. */
  at(x, y, z, ry, fn, scale = 1) {
    const prev = this.base;
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(scale, scale, scale));
    this.base = prev ? prev.clone().multiply(m) : m;
    fn(this);
    this.base = prev;
    return this;
  }
  /** color: hex, or [bottomHex, topHex] for a vertical gradient. o: {x,y,z,rx,ry,rz,sx,sy,sz} */
  add(geo, color, o = {}) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, o.order || 'XYZ');
    _q.setFromEuler(_e);
    const s = o.s || 1;
    _m.compose(_p.set(o.x || 0, o.y || 0, o.z || 0), _q, _s.set((o.sx || 1) * s, (o.sy || 1) * s, (o.sz || 1) * s));
    if (this.base) _m.premultiply(this.base);
    _n.getNormalMatrix(_m);
    const pos = geo.attributes.position, nor = geo.attributes.normal, n = pos.count;
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3);
    let lo = 0, hi = 1;
    const grad = Array.isArray(color);
    if (grad) { geo.computeBoundingBox(); lo = geo.boundingBox.min.y; hi = geo.boundingBox.max.y; _c.set(color[0]); _c2.set(color[1]); }
    else if (color !== null) _c.set(color);
    const own = color === null ? geo.attributes.color : null;
    for (let i = 0; i < n; i++) {
      _v.fromBufferAttribute(pos, i);
      const t = grad ? (_v.y - lo) / (hi - lo || 1) : 0;
      _v.applyMatrix4(_m).toArray(P, i * 3);
      _v.fromBufferAttribute(nor, i).applyMatrix3(_n).normalize().toArray(N, i * 3);
      if (own) { C[i * 3] = own.getX(i); C[i * 3 + 1] = own.getY(i); C[i * 3 + 2] = own.getZ(i); }
      else { C[i * 3] = grad ? _c.r + (_c2.r - _c.r) * t : _c.r; C[i * 3 + 1] = grad ? _c.g + (_c2.g - _c.g) * t : _c.g; C[i * 3 + 2] = grad ? _c.b + (_c2.b - _c.b) * t : _c.b; }
    }
    let I;
    if (geo.index) I = geo.index.array; else { I = new Uint32Array(n); for (let i = 0; i < n; i++) I[i] = i; }
    this.parts.push([P, N, C, I]);
    this.verts += n; this.idx += I.length;
    return this;
  }
  build() {
    const P = new Float32Array(this.verts * 3), N = new Float32Array(this.verts * 3), C = new Float32Array(this.verts * 3), I = new Uint32Array(this.idx);
    let v = 0, k = 0;
    for (const [p, n, c, i] of this.parts) {
      P.set(p, v * 3); N.set(n, v * 3); C.set(c, v * 3);
      for (let j = 0; j < i.length; j++) I[k + j] = i[j] + v;
      k += i.length; v += p.length / 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    return g;
  }
  // ---- shapes. Boxes sit centred; use y to lift them. ----
  box(w, h, d, c, o) { return this.add(cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, o); }
  rbox(w, h, d, r, c, o) { return this.add(cached(`r${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, r)), c, o); }
  cyl(rt, rb, h, c, o, seg = 14) { return this.add(cached(`c${rt},${rb},${h},${seg}`, () => new THREE.CylinderGeometry(rt, rb, h, seg)), c, o); }
  cone(r, h, c, o, seg = 14) { return this.add(cached(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), c, o); }
  ball(r, c, o, seg = 14) { return this.add(cached(`s${r},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.max(6, (seg * 0.7) | 0))), c, o); }
  dome(r, c, o, seg = 14) { return this.add(cached(`d${r},${seg}`, () => new THREE.SphereGeometry(r, seg, 7, 0, Math.PI * 2, 0, Math.PI / 2)), c, o); }
  rock(r, c, o, seed = 1) { return this.add(cached(`o${r},${seed}`, () => rockGeo(r, seed)), c, o); }
  torus(r, t, c, o, arc = Math.PI * 2, seg = 22) { return this.add(cached(`t${r},${t},${arc},${seg}`, () => new THREE.TorusGeometry(r, t, 8, seg, arc)), c, o); }
  tube(points, r, c, o, seg = 24) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 8), c, o); }
  /** Extruded outline (points in x/y), depth along z, centred, with a small bevel. */
  ext(pts, d, c, o, bevel = 0.012) {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 8 });
    g.translate(0, 0, -(d - bevel * 2) / 2);
    return this.add(g, c, o);
  }
  /** Flat patch on the ground. */
  flat(w, d, c, o = {}) { return this.add(cached(`f${w},${d}`, () => new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2)), c, o); }
  disc(r, c, o = {}, seg = 28) { return this.add(cached(`i${r},${seg}`, () => new THREE.CircleGeometry(r, seg).rotateX(-Math.PI / 2)), c, o); }
}

const cache = new Map();
function cached(k, f) { let g = cache.get(k); if (!g) { g = f(); cache.set(k, g); } return g; }

function rockGeo(r, seed) {
  const g = new THREE.IcosahedronGeometry(r, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    _v.fromBufferAttribute(p, i);
    const n = Math.sin(_v.x * 3.1 / r + seed * 7) * Math.cos(_v.z * 2.7 / r + seed * 3) * Math.sin(_v.y * 2.3 / r + seed);
    _v.multiplyScalar(1 + n * 0.28); _v.y *= 0.72;
    p.setXYZ(i, _v.x, _v.y, _v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Canvas-texture sign. draw(ctx,w,h) gets a pixel canvas. */
export function signTexture(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
