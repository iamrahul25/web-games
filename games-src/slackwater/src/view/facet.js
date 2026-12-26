// The painted, flat-faced look: one material and one geometry builder.
import * as THREE from 'three';

THREE.ColorManagement.enabled = false; // every color in the game is written as it should appear

export const LOOK = {
  uUp: { value: new THREE.Vector3(1, 1, 1) }, uDown: { value: new THREE.Vector3() },
  uPX: { value: new THREE.Vector3() }, uNX: { value: new THREE.Vector3() }, uPZ: { value: new THREE.Vector3() }, uNZ: { value: new THREE.Vector3() },
  uShadow: { value: new THREE.Vector3() }, uSun: { value: new THREE.Vector3(-0.5, 1, 0.32).normalize() },
  uSkyTop: { value: new THREE.Vector3() }, uSkyBot: { value: new THREE.Vector3() }, uFogY: { value: new THREE.Vector2(-6, 0) },
  uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uDark: { value: 0 },
};
export function applyLook(w) {
  LOOK.uUp.value.fromArray(w.up); LOOK.uDown.value.fromArray(w.down);
  LOOK.uPX.value.fromArray(w.right); LOOK.uNX.value.fromArray(w.back);
  LOOK.uPZ.value.fromArray(w.left); LOOK.uNZ.value.fromArray(w.back);
  LOOK.uShadow.value.fromArray(w.shadow);
  LOOK.uSkyTop.value.fromArray(w.skyTop); LOOK.uSkyBot.value.fromArray(w.skyBot);
  LOOK.uFogY.value.fromArray(w.fogY);
}

const VERT = `
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 tone;
varying vec4 vTone;
varying vec3 vWorld;
void main() {
  vTone = tone;
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  vec4 worldPosition = modelMatrix * vec4(transformed, 1.0);
  vWorld = worldPosition.xyz;
  #include <shadowmap_vertex>
}`;
const FRAG = `
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
varying vec4 vTone;
varying vec3 vWorld;
uniform vec3 uUp, uDown, uPX, uNX, uPZ, uNZ, uShadow, uSun, uSkyTop, uSkyBot;
uniform vec2 uFogY, uRes;
uniform float uDark, uGlow, uFade;
uniform vec4 uTint;
vec3 sky() { return mix(uSkyBot, uSkyTop, smoothstep(0.05, 0.95, gl_FragCoord.y / uRes.y)); }
void main() {
  if (uFade < 1.0) {
    vec2 q = floor(gl_FragCoord.xy / 3.0);
    if (fract(sin(dot(q, vec2(12.9898, 78.233))) * 43758.5453) > uFade) discard;
  }
  vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
  vec3 n2 = n * n;
  vec3 light = n2.x * (n.x > 0.0 ? uPX : uNX) + n2.y * (n.y > 0.0 ? uUp : uDown) + n2.z * (n.z > 0.0 ? uPZ : uNZ);
  float facing = smoothstep(0.02, 0.2, dot(n, uSun));
  light *= mix(vec3(1.0), mix(uShadow, vec3(1.0), getShadowMask()), facing);
  vec3 col = vTone.rgb * mix(light, vec3(1.0), uGlow);
  col = mix(col, uTint.rgb, uTint.a);
  float fog = 1.0 - smoothstep(uFogY.x, uFogY.y, vWorld.y);
  col = mix(col, sky(), max(vTone.a, fog * (1.0 - uGlow)));
  gl_FragColor = vec4(col * (1.0 - uDark), 1.0);
}`;

export function facet({ glow = 0, side = THREE.FrontSide } = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, lights: true, side,
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), uGlow: { value: glow }, uFade: { value: 1 }, uTint: { value: new THREE.Vector4(0, 0, 0, 0) } },
  });
  Object.assign(m.uniforms, LOOK);
  return m;
}
export const STONE = facet();
export const GLOW = facet({ glow: 1 });

// flat see-through color: light shafts, water, lane marks
export function veil(color, opacity, { add = false, side = THREE.DoubleSide } = {}) {
  return new THREE.MeshBasicMaterial({ color: new THREE.Color(...color), transparent: true, opacity, depthWrite: false, side, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending });
}

const V = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]];

// Collects flat-colored polygons and turns them into one mesh.
export class Geo {
  constructor() { this.p = []; this.c = []; this.n = []; this.haze = 0; this.m = null; }
  at(matrix) { this.m = matrix; return this; }
  tri(a, b, c, col) {
    if (this.m) { a = this.x(a); b = this.x(b); c = this.x(c); }
    const u = V(a, b), v = V(a, c);
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1; n = [n[0] / l, n[1] / l, n[2] / l];
    this.p.push(...a, ...b, ...c); this.n.push(...n, ...n, ...n);
    for (let i = 0; i < 3; i++) this.c.push(col[0], col[1], col[2], this.haze);
    return this;
  }
  x(p) { const e = this.m.elements, [x, y, z] = p; return [e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]]; }
  poly(pts, col) { for (let i = 1; i < pts.length - 1; i++) this.tri(pts[0], pts[i], pts[i + 1], col); return this; }
  // box between two corners. col may be one color or {top, x, z}
  box(x0, y0, z0, x1, y1, z1, col) {
    const t = col.top || col, a = col.x || col, b = col.z || col;
    this.poly([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], t);
    this.poly([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], a);
    this.poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], b);
    this.poly([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], a);
    this.poly([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], b);
    this.poly([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], a);
    return this;
  }
  // outline (counter-clockwise seen from above, as [x,z]) pulled up from y0 to y1.
  // top may shrink (s) or shift (dx,dz)
  prism(pts, y0, y1, col, { s = 1, dx = 0, dz = 0, side = null, tilt = 0, cap = true } = {}) {
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const lo = pts.map((p) => [p[0], y0, p[1]]);
    const hi = pts.map((p) => { const X = cx + (p[0] - cx) * s + dx, Z = cz + (p[1] - cz) * s + dz; return [X, y1 + (X - cx) * tilt, Z]; });
    const n = pts.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.poly([lo[i], lo[j], hi[j], hi[i]], side || col); }
    if (cap) this.poly(hi, col);
    return this;
  }
  // rings of points joined into a skin: tubes, necks, limbs. rings: [[ [x,y,z]... ], ...]
  skin(rings, col, { capA = true, capB = true, cols = null } = {}) {
    for (let r = 0; r < rings.length - 1; r++) {
      const A = rings[r], B = rings[r + 1], n = A.length, c = cols ? cols[r] : col;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.poly([A[i], A[j], B[j], B[i]], c); }
    }
    if (capA) this.poly([...rings[0]].reverse(), cols ? cols[0] : col);
    if (capB) this.poly(rings[rings.length - 1], cols ? cols[cols.length - 1] : col);
    return this;
  }
  add(g) { for (const k of ['p', 'c', 'n']) for (const v of g[k]) this[k].push(v); return this; }
  get empty() { return !this.p.length; }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('tone', new THREE.Float32BufferAttribute(this.c, 4));
    return g;
  }
  mesh(mat = STONE, cast = true, receive = true) {
    const m = new THREE.Mesh(this.geometry(), mat);
    m.castShadow = cast; m.receiveShadow = receive;
    return m;
  }
}

// a ring of points around a center, for skin() and prism()
export const ring = (n, rx, rz, y, cx = 0, cz = 0, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = turn - (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * rx, y, cz + Math.sin(a) * rz];
});
export const outline = (n, r, cx = 0, cz = 0, turn = 0) => Array.from({ length: n }, (_, i) => {
  const a = turn - (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
});

export function rng(seed) {
  let t = (seed * 2654435761) >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
