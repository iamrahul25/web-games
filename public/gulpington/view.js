/* Gulpington: the picture. One painted material for every toy, drawn in batches; the ground is cut away wherever a hole is. */
import * as THREE from './three.min.js';
import { PI, sin, cos, abs, min, max, floor, round, ceil, random, pow, TAU, clamp, rng, rgb, TOWNS, geo, tri, poly, box, lathe, cyl, ball, TYPES, KIND } from './models.js';
import { HALF, INNER, SIDE, EDGE, BOARD, LINE, RAILWAY, railAt } from './town.js';
import { FOV, PITCH_CAM } from './sim.js';

const MAXH = 8, DEEP = 'vec3(.0065, .003, .016)';
class View {
  constructor(canvas) {
    const gl = this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap; gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = .96;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(FOV * 180 / PI, 1, 5, 900); this.q = 0; this.T = 0; this.shake = 0; this.shift = [0, 0]; this.shiftTo = [0, 0];
    // Lit once into the graphics memory, so again when a phone took that back.
    const room = () => { const pm = new THREE.PMREMGenerator(gl); this.scene.environment = pm.fromScene(new THREE.RoomEnvironment(), .04).texture; pm.dispose(); this._ts = null; };
    room(); this.scene.environmentIntensity = .34; canvas.addEventListener('webglcontextrestored', room);
    this.sun = new THREE.DirectionalLight('#fff', 2.75); this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048); this.sun.shadow.radius = 3; this.hemi = new THREE.HemisphereLight('#fff', '#888', .95); this.scene.add(this.sun, this.sun.target, this.hemi);
    this.uH = { value: Array.from({ length: MAXH }, () => new THREE.Vector3(0, 0, 0)) }; this.uT = { value: 0 }; this.geos = {}; this.thumbs = {}; this.batches = [];

    // paint: a tint per toy, a glow for the next bite, see-through by dots, and darkness down a hole
    this.paint = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: 0 });
    this.paint.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tint; attribute vec3 aTint; attribute vec3 aFx; varying vec3 vFx; varying float vWy;')
        .replace('#include <color_vertex>', 'vColor = vec4(color * mix(vec3(1.), aTint, tint), 1.);')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvFx = aFx; vWy = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).y;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vFx; varying float vWy;
float bay(vec2 p) { vec2 a = floor(mod(p, 2.)), b = floor(mod(p / 2., 2.)); float x = mod(a.x + a.y, 2.), y = mod(b.x + b.y, 2.); return (x * 8. + a.y * 4. + y * 2. + b.y) / 16. + .03; }`)
        .replace('void main() {', 'void main() {\nif (vFx.x > .01 && bay(gl_FragCoord.xy) < vFx.x) discard;')
        .replace('#include <opaque_fragment>', `#include <opaque_fragment>
if (vWy < 0.) { float k = clamp(1. + vWy / vFx.z, 0., 1.); gl_FragColor.rgb = mix(${DEEP}, gl_FragColor.rgb, k * k); }
gl_FragColor.rgb += vec3(1., .72, .18) * vFx.y;`);
    };
    this.floor = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0 });
    this.floor.onBeforeCompile = (s) => {
      s.uniforms.uH = this.uH;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform vec3 uH[${MAXH}]; varying vec3 vW;
float h21(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.35); return fract(p.x * p.y); }`)
        .replace('void main() {', `void main() {\nfor (int i = 0; i < ${MAXH}; i++) { vec2 q = vW.xz - uH[i].xy; if (dot(q, q) < uH[i].z * uH[i].z) discard; }`)
        .replace('#include <color_fragment>', '#include <color_fragment>\n{ float w = fwidth(vW.x) + fwidth(vW.z), n = h21(floor(vW.xz * 7.)) - .5; diffuseColor.rgb *= 1. + n * .1 * clamp(1. - w * 2.4, 0., 1.); }');
    };
    this.wood = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0 });
    this.holes = Array.from({ length: MAXH }, () => this.holeMesh()); this.ring = this.markMesh(); this.bits(); this.size();
  }
  size() {
    const w = innerWidth, h = innerHeight, dpr = min(devicePixelRatio || 1, 2) * [1, .85, .72, .6, .6][this.q];
    this.gl.setPixelRatio(dpr); this.gl.setSize(w, h, false); this.cam.aspect = this.asp = w / h; this.w = w; this.h = h;
  }
  slower() {
    if (this.q >= 4) return; this.q++;
    if (this.q === 2) { this.sun.shadow.mapSize.set(1024, 1024); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    if (this.q === 4) this.sun.castShadow = false; this.size();
  }
  toGeo(g) {
    const b = new THREE.BufferGeometry(), set = (k, a, n) => b.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    set('position', g.p, 3); set('normal', g.n, 3); set('color', g.c, 3); set('tint', g.t, 1); return b;
  }

  holeMesh() {
    const u = { r: { value: 1 }, col: { value: new THREE.Color('#fff') }, lit: { value: new THREE.Color('#fff') }, prog: { value: 1 }, pulse: { value: 0 }, style: { value: 0 }, t: this.uT, dep: { value: 3 } }, g = new THREE.Group();
    const fin = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 56, 1, true).translate(0, -.5, 0), new THREE.ShaderMaterial({
      uniforms: u, side: THREE.BackSide,
      vertexShader: 'varying vec3 vP; uniform float r, dep; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * r, position.y * dep + .02, position.z * r, 1.); }',
      fragmentShader: `varying vec3 vP; uniform vec3 col; uniform float t, style;
void main() {
  float v = -vP.y, a = atan(vP.z, vP.x), s;
  if (style < .5) s = smoothstep(.1, .5, sin(a * 5. + v * 8. - t * 1.5));
  else if (style < 1.5) s = step(0., sin(v * 26. - t * 3.));
  else if (style < 2.5) s = step(0., sin(a * 12.));
  else s = step(0., sin(a * 9.) * sin(v * 17. - t * 2.));
  vec3 c = col * (.42 + .4 * s); float k = 1. - smoothstep(0., .72, v);
  gl_FragColor = vec4(mix(${DEEP}, c, k * k), 1.);${fin}}`,
    }));
    const pit = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(.0065, .003, .016), toneMapped: false }));
    const rim = new THREE.Mesh(new THREE.RingGeometry(1, 2, 96, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vA; varying float vK; uniform float r, pulse;
void main() { vec2 d = normalize(position.xz); vK = length(position.xz) - 1.; vA = d; float w = (.13 + .052 * r) * (1. + pulse * .5), q = r - .03 + vK * w; gl_Position = projectionMatrix * modelViewMatrix * vec4(d.x * q, .17, d.y * q, 1.); }`,
      fragmentShader: `varying vec2 vA; varying float vK; uniform vec3 col, lit; uniform float prog, pulse;
void main() {
  float a = fract(atan(vA.x, -vA.y) / 6.28318), on = step(a, prog); vec3 c = mix(mix(col * .38, col, step(.999, prog)), lit, on); c = mix(c, vec3(1.), pulse * .35);
  float e = smoothstep(0., .1, vK) * smoothstep(1., .86, vK); c *= mix(.55, 1., smoothstep(.02, .3, vK)); gl_FragColor = vec4(c, e);\n#include <colorspace_fragment>\n}`,
    }));
    rim.renderOrder = 3; for (const m of [wall, pit, rim]) m.frustumCulled = false; g.add(wall, pit, rim); g.visible = false; this.scene.add(g); return { g, u, pit };
  }
  /** The dotted ring round your next bite; it fills as you grow towards it. */
  markMesh() {
    const u = { r: { value: 1 }, k: { value: 0 }, t: this.uT, on: { value: 0 } }, m = new THREE.Mesh(new THREE.RingGeometry(1, 2, 72, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({
      uniforms: u, transparent: true, depthWrite: false,
      vertexShader: 'varying vec2 vA; varying float vK; uniform float r; void main() { vec2 d = normalize(position.xz); vK = length(position.xz) - 1.; vA = d; float q = r + vK * (.12 + .07 * r); gl_Position = projectionMatrix * modelViewMatrix * vec4(d.x * q, .19, d.y * q, 1.); }',
      fragmentShader: `varying vec2 vA; varying float vK; uniform float k, t, on;
void main() { float a = fract(atan(vA.x, -vA.y) / 6.28318), dash = step(.28, fract(a * 18. + t * .25)), full = step(a, k); vec3 c = mix(vec3(1.), vec3(1., .62, .02), full); float e = smoothstep(0., .14, vK) * smoothstep(1., .84, vK); gl_FragColor = vec4(c, e * on * mix(dash * .8, 1., full));
#include <colorspace_fragment>
}`,
    }));
    m.frustumCulled = false; m.renderOrder = 2; this.scene.add(m); return { m, u };
  }
  bits() {
    const m = this.dust = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: .8 }), 260); m.frustumCulled = false; m.setColorAt(0, new THREE.Color('#fff')); m.count = 0; this.scene.add(m); this.parts = [];
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3(); this._c = new THREE.Color();
  }
  puff(x, y, z, n, o = {}) {
    for (let i = 0; i < n; i++) {
      if (this.parts.length > 255) this.parts.shift(); const a = random() * TAU, v = (o.v || 3) * (.4 + random());
      this.parts.push({ x: x + cos(a) * (o.r || 0), y, z: z + sin(a) * (o.r || 0), vx: cos(a) * v, vz: sin(a) * v, vy: (o.up || 4) * (.5 + random() * .8), s: (o.s || .2) * (.5 + random()), t: 0, d: (o.d || .7) * (.7 + random() * .6), g: o.g ?? 13, c: Array.isArray(o.c) ? o.c[floor(random() * o.c.length)] : o.c || '#d9cfc0', a });
    }
  }

  /* ---------- building a village ---------- */
  load(sim, town) {
    const W = TOWNS[town], S = this.scene; this.sim = sim; this.parts.length = 0;
    if (this.town !== town) {
      this.town = town; S.background = new THREE.Color(W.table[1]); this.sun.color.set(W.sun); this.hemi.color.set(W.hemi[0]); this.hemi.groundColor.set(W.hemi[1]);
      for (const k in this.geos) this.geos[k].dispose(); this.geos = {}; for (const T of TYPES) { const g = geo(); T.make(g, W); this.geos[T.id] = this.toGeo(g); }
      if (this.table) { S.remove(this.table); this.table.geometry.dispose(); } this.table = new THREE.Mesh(this.toGeo(this.makeTable(W)), this.wood); this.table.receiveShadow = this.table.castShadow = true; S.add(this.table);
    }
    if (this.ground) { S.remove(this.ground); this.ground.geometry.dispose(); } this.ground = new THREE.Mesh(this.toGeo(this.makeGround(W, sim.lay)), this.floor); this.ground.receiveShadow = true; S.add(this.ground);
    for (const b of this.batches) { S.remove(b.m); b.m.dispose(); b.geo.dispose(); }
    const count = TYPES.map(() => 0); for (const o of sim.objs) count[o.T.k]++;
    this.batches = TYPES.map((T, k) => this.batch(T, T.need > 90 ? 12 : count[k] + 20)); for (const b of this.batches) S.add(b.m);
    this.tints = TYPES.map((T) => T.tints ? T.tints.map(rgb) : null);
  }
  batch(T, cap) {
    const src = this.geos[T.id], g = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color', 'tint']) g.setAttribute(k, src.getAttribute(k));
    const tint = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3).fill(1), 3), fx = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); tint.setUsage(THREE.DynamicDrawUsage); fx.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aTint', tint); g.setAttribute('aFx', fx);
    const m = new THREE.InstancedMesh(g, this.paint, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; return { m, geo: g, tint, fx, cap, n: 0 };
  }

  makeGround(W, lay) {
    const g = geo(), up = [0, 1, 0], R = rng(W.seed);
    const flat = (x0, z0, x1, z1, y, hex) => { const c = rgb(hex); tri(g, [x0, y, z0], [x0, y, z1], [x1, y, z1], up, up, up, c, 0); tri(g, [x0, y, z0], [x1, y, z1], [x1, y, z0], up, up, up, c, 0); };
    const span = (a, b, c, d, y, hex) => flat(min(a, c), min(b, d), max(a, c), max(b, d), y, hex);
    const disc = (x, z, r, y, hex, n = 20) => { const c = rgb(hex); for (let i = 0; i < n; i++) { const a = i * TAU / n, b = a + TAU / n; tri(g, [x, y, z], [x + cos(b) * r, y, z + sin(b) * r], [x + cos(a) * r, y, z + sin(a) * r], up, up, up, c, 0); } };
    flat(-BOARD, -BOARD, BOARD, BOARD, -.01, W.verge);
    for (let i = 0; i < 95; i++) { const s = floor(R() * 4), u = (R() - .5) * (EDGE * 2 + 20), v = EDGE + 7 + R() * 2, [x, z] = [[u, v], [v, u], [u, -v], [-v, u]][s]; disc(x, z, 1 + R() * 2, -.002 + i * .0001, W.grass2, 12); }
    const RIM = EDGE + 5; for (let i = 0; i <= SIDE; i++) { flat(LINE(i) - 5, -RIM, LINE(i) + 5, RIM, .012, W.road); for (let j = 0; j < SIDE; j++) flat(LINE(j) + 5, LINE(i) - 5, LINE(j + 1) - 5, LINE(i) + 5, .012, W.road); }
    for (const s of [-1, 1]) { span(s * RIM, -RIM - .5, s * (RIM + .6), RIM + .5, .03, W.pave); span(-RIM - .5, s * RIM, RIM + .5, s * (RIM + .6), .031, W.pave); }
    for (let i = 0; i <= SIDE; i++) for (let j = 0; j <= SIDE; j++) {
      const X = LINE(i), Z = LINE(j), y = .035;
      for (const [dx, dz] of [[1, 0], [0, 1]]) {
        const a = i + dx, b = j + dz; if (a > SIDE || b > SIDE) continue; const P = (u0, v0, u1, v1, h, c) => dx ? span(X + u0, Z + v0, X + u1, Z + v1, h, c) : span(X + v0, Z + u0, X + v1, Z + u1, h, c);
        if (lay.closed.has(lay.key(i, j, a, b))) { P(11, -2.8, 29, 2.8, .024, '#8a6a4c'); P(13, -1.8, 24, 1.6, .03, '#75573d'); } else for (let k = 0; k < 6; k++) P(10.4 + k * 3.4, -.12, 12.2 + k * 3.4, .12, y, W.line);
      }
      if ((i + j) % 2 === 0) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + dx, b = j + dz; if (a < 0 || b < 0 || a > SIDE || b > SIDE) continue; for (let k = 0; k < 6; k++) { const v = -4.2 + k * 1.5; if (dx) span(X + dx * 6.2, Z + v, X + dx * 8.6, Z + v + .8, y, W.line); else span(X + v, Z + dz * 6.2, X + v + .8, Z + dz * 8.6, y, W.line); } }
    }
    const HARD = { cars: W.road, market: W.pave, shops: W.pave, office: W.pave, square: W.pave, cinema: W.pave, works: '#b08a62' };
    for (const b of lay.blocks) {
      box(g, b.x, -.02, b.z, HALF * 2, .14, HALF * 2, W.pave);
      for (let i = 0; i < 9; i++) for (let s = 0; s < 4; s++) { const u = -HALF + 3 * i + 3, [x0, z0, x1, z1] = [[u, INNER, u + .07, HALF], [INNER, u, HALF, u + .07], [u, -HALF, u + .07, -INNER], [-HALF, u, -INNER, u + .07]][s]; flat(b.x + x0, b.z + z0, b.x + x1, b.z + z1, .126, '#b9b2a6'); }
      const hard = HARD[b.kind]; flat(b.x - INNER, b.z - INNER, b.x + INNER, b.z + INNER, .13, hard || W.grass);
      if (!hard) for (let i = 0; i < 9; i++) disc(b.x + (R() - .5) * 19, b.z + (R() - .5) * 19, 1 + R() * 2.2, .136 + i * .001, W.grass2, 14);
      if (b.kind === 'park') { disc(b.x, b.z, 7.4, .152, W.pave, 28); flat(b.x - 1, b.z - INNER, b.x + 1, b.z + INNER, .15, W.pave); flat(b.x - INNER, b.z - 1, b.x + INNER, b.z + 1, .151, W.pave); }
      if (b.kind === 'cars') for (let r = -1; r <= 1; r++) for (let i = 0; i < 7; i++) { const P = (u, v) => [b.x + u * b.c - v * b.s, b.z + u * b.s + v * b.c], p = P(-12 + i * 4 - .06, r * 8 - 2.4), q = P(-12 + i * 4 + .06, r * 8 + 2.4); span(...p, ...q, .14, W.line); }
      if (b.kind === 'square') { disc(b.x, b.z - .4, 11.8, .138, '#b9ac98', 40); disc(b.x, b.z - .4, 11.1, .144, W.pave, 40); }
      if (b.kind === 'farm') for (let i = 0; i < 4; i++) flat(b.x - 11, b.z - 11 + i * 1.2, b.x + 11, b.z - 10.5 + i * 1.2, .15, W.grass2);
    }
    // the railway: ballast, sleepers, rails
    const N = round(RAILWAY / 3) * 2; for (let i = 0; i < N; i++) {
      const a = railAt(i / N * RAILWAY), b = railAt((i + 1) / N * RAILWAY), at = (p, v, y) => [p[0] - cos(p[2]) * v, y, p[1] + sin(p[2]) * v];
      const quad = (v0, v1, y, hex) => poly(g, [at(a, v0, y), at(a, v1, y), at(b, v1, y), at(b, v0, y)], rgb(hex), 0, [a[0], -50, a[1]]);
      quad(-1.9, 1.9, .04, '#a79c8f'); if (i % 2 === 0) { const m = railAt((i + .5) / N * RAILWAY); box(g, m[0], .04, m[1], 2.6, .08, .5, '#7b563a', { ry: m[2] }); } for (const s of [-.84, .84]) quad(s - .07, s + .07, .19, '#d7dbe4');
    }
    return g;
  }
  /** The table the village stands on, with the modeller's things left lying about. */
  makeTable(W) {
    const g = geo(), E = BOARD + 3.2, Y = -2.6, F = 560, up = [0, 1, 0], flat = (x0, z0, x1, z1, hex) => { if (x1 <= x0 || z1 <= z0) return; const c = rgb(hex); tri(g, [x0, Y, z0], [x0, Y, z1], [x1, Y, z1], up, up, up, c, 0); tri(g, [x0, Y, z0], [x1, Y, z1], [x1, Y, z0], up, up, up, c, 0); };
    const strip = (z0, z1, c) => { if (z1 < -E || z0 > E) return flat(-F, z0, F, z1, c); flat(-F, z0, -E, z1, c); flat(E, z0, F, z1, c); if (z0 < -E) flat(-E, z0, E, -E, c); if (z1 > E) flat(-E, E, E, z1, c); };
    for (let i = 0; i < 40; i++) { const z = -F + i * 28; strip(z, z + 27.4, W.table[(i * 7) % 4]); strip(z + 27.4, z + 28, '#3b261b'); }
    for (const s of [-1, 1]) { box(g, 0, Y, s * (BOARD + 1.6), BOARD * 2 + 6.4, 3.5, 3.2, '#2f5d50', { b: .5 }); box(g, s * (BOARD + 1.6), Y, 0, 3.2, 3.5, BOARD * 2 + .1, '#2f5d50', { b: .5 }); }
    // a mug of tea
    const O = BOARD - 118, X = -176 - O, Z = -70; lathe(g, X, Y, Z, [[17, 0], [19, 3], [20, 34], [18.6, 34.4], [17.6, 32], [16.6, 29]], '#f2efe6', 36, { soft: 1 }); cyl(g, X, Y + 28, Z, 17.2, 17.2, .8, '#7a4a2c', 32); lathe(g, X, Y + 9, Z, [[19.8, 0], [20.1, 12]], '#2f7fd0', 36);
    for (let i = 0; i < 10; i++) { const a = -1.3 + i * .29; box(g, X + 20 + cos(a) * 9, Y + 16 + sin(a) * 10, Z, 4, 4.4, 4, '#f2efe6', { rz: a, b: .6 }); }
    // a pencil, pots of paint and a brush, spare track, a box of parts
    cyl(g, 60, Y + 4, 150 + O, 4, 4, 130, '#f4b92f', 6, { rz: PI / 2 }); cyl(g, 69, Y + 4, 150 + O, 4.05, 4.05, 9, '#ef8f9f', 10, { rz: PI / 2 }); lathe(g, -70, Y + 4, 150 + O, [[4, 0], [1, 11], [0, 14]], '#eccb9a', 6, { rz: PI / 2 });
    [['#e2483d', 168 + O, -96], ['#2f7fd0', 196 + O, -52], ['#f4b92f', 160 + O, -22]].forEach(([c, x, z], i) => { cyl(g, x, Y, z, 12, 12, 17, '#c9ced8', 28); cyl(g, x, Y + 4, z, 12.2, 12.2, 9, c, 28); cyl(g, x, Y + 17, z, 11, 11, .4, c, 28); if (!i) cyl(g, x + 2, Y + 14, z, 1.1, 1.5, 44, '#b87540', 10, { rz: -.42, rx: -.2 }); });
    for (let i = 0; i < 3; i++) box(g, 170 + O + i * 4, Y + i * 1.5, 62 + i * 5, 10, 1.4, 54, '#a79c8f', { ry: .3 - i * .34, b: .2 });
    box(g, -168 - O, Y, 60, 46, 5, 62, '#35a878', { ry: .2, b: .6 }); box(g, -168 - O, Y + .7, 60, 44.4, 3.7, 62.4, '#f7f1e2', { ry: .2 }); box(g, -166 - O, Y + 5, 58, 42, 4.4, 56, '#e2483d', { ry: -.12, b: .6 });
    ball(g, 20, Y, -168 - O, 13, '#4b5568', { n: 8, seg: 20, sy: .9 }); return g;
  }

  /* ---------- a small picture of one toy, for the signs ---------- */
  thumb(id) {
    const key = this.town + id; if (this.thumbs[key]) return this.thumbs[key]; const N = 144, T = KIND[id], b = this.batch(T, 1), gl = this.gl, Y = new THREE.Vector3(0, 1, 0);
    const s = this._ts ||= (() => { const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff', 2.6); s.environment = this.scene.environment; s.environmentIntensity = .5; l.position.set(-2, 4, 3); s.add(l, new THREE.HemisphereLight('#fff', '#9a94a8', 1.6)); return s; })();
    b.m.castShadow = b.m.receiveShadow = false; b.m.setMatrixAt(0, new THREE.Matrix4().makeRotationY(.62)); b.m.count = 1; b.fx.setXYZ(0, 0, 0, 1); if (T.tints) b.tint.setXYZ(0, ...rgb(T.tints[0])); s.add(b.m); b.geo.computeBoundingSphere();
    const c = b.geo.boundingSphere, r = c.radius * .93, mid = c.center.clone().applyAxisAngle(Y, .62), cam = new THREE.OrthographicCamera(-r, r, r, -r, .1, r * 8); cam.position.copy(mid).add(new THREE.Vector3(0, r * 1.7, r * 3)); cam.lookAt(mid);
    const rt = this._rt ||= new THREE.WebGLRenderTarget(N, N, { samples: 4 }), px = new Uint8Array(N * N * 4); gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); gl.render(s, cam); gl.readRenderTargetPixels(rt, 0, 0, N, N, px); gl.setRenderTarget(null); s.remove(b.m); b.m.dispose(); b.geo.dispose();
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = cv.height = N; const im = x.createImageData(N, N), lut = this._lut ||= Uint8ClampedArray.from({ length: 256 }, (_, i) => { const v = i / 255; return (v <= .0031308 ? v * 12.92 : 1.055 * pow(v, 1 / 2.4) - .055) * 255; });
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = ((N - 1 - j) * N + i) * 4, q = (j * N + i) * 4, a = px[p + 3]; for (let k = 0; k < 3; k++) im.data[q + k] = lut[a ? min(255, round(px[p + k] * 255 / a)) : 0]; im.data[q + 3] = a; }
    x.putImageData(im, 0, 0); return this.thumbs[key] = cv.toDataURL();
  }

  /* ---------- one frame ---------- */
  draw(dt) {
    const S = this.sim, c = S.cam, me = S.me, f = S.focus || me, T = this.T += dt, half = Math.tan(FOV / 2), slope = Math.tan(PITCH_CAM), p = this._p ||= [0, 0, 0]; this.uT.value = T % 1000; c.asp = this.asp;
    for (const b of this.batches) b.n = 0;
    for (const o of S.objs) {
      if (o.st === 2) continue; S.project(o.x, o.y + o.h * .4, o.z, p); if (p[2] < 1) continue; const m = (o.h + o.f) * 1.25 / (p[2] * half) + .06 + abs(this.shift[0]) * 2 + abs(this.shift[1]) * 2; if (abs(p[0]) > 1 + m / min(1, c.asp) || abs(p[1]) > 1 + m) continue;
      const b = this.batches[o.T.k];
      // see-through when it stands between you and the camera
      let veil = 0; if (o.h > 2.6 && o.st === 0 && f.dead <= 0) { const dz = o.z - f.z, dx = abs(o.x - f.x); if (dx < o.f * .8 + f.r * .85 && dz > -o.f * .5 && dz - o.f * .7 < o.h / slope + f.r * .5) veil = .72; } o.fade += (veil - o.fade) * min(1, dt * 9);
      let s = o.sc, sy = o.sc; if (o.st === 1 && o.y < -o.h * .5) { const k = clamp(1 + (o.y + o.h * .5) / (o.h + 6), .55, 1); s *= k; sy *= k; } else if (o.hop > 0) sy *= 1 + min(.12, o.hop * .1); else if (o.vh > 0) sy *= .96;
      const near = o === S.mark && !S.demo ? .07 + .07 * sin(T * 6) : 0; this.put(b, o.x, o.y + o.hop, o.z, o.ry, o.ti, o.ax, o.az, s, sy, o.c >= 0 ? this.tints[o.T.k][o.c] : null, o.fade, max(near, min(.4, o.glow * .42)), o.hole ? o.hole.r * 1.5 + 2.2 : 4);
      if (o.st === 3) this.put(this.batches[KIND.chute.k], o.x, o.y + o.h * .8, o.z, T * .4, sin(T * 3) * .08, 1, 0, o.f * .8 + .9, o.f * .8 + .9, null, 0, 0, 4);
    }
    for (const w of S.pows) { const s = (1.25 + me.r * .16) * min(1, w.t * 3); this.put(this.batches[KIND[w.k].k], w.x, .5 + sin(T * 3 + w.x) * .2, w.z, sin(T * 1.6 + w.z) * .5, -.35, 1, 0, s, s, null, w.t > 30 && sin(T * 16) > 0 ? .6 : 0, .05, 4); }
    for (const b of this.batches) { b.m.count = b.n; b.m.visible = b.n > 0; if (b.n) for (const a of [b.m.instanceMatrix, b.tint, b.fx]) { a.clearUpdateRanges(); a.addUpdateRange(0, b.n * a.itemSize); a.needsUpdate = true; } }

    this.holes.forEach((H, i) => {
      const h = S.holes[i], on = h && (h.dead <= 0 || h.r > .15); H.g.visible = !!on; if (!on) { this.uH.value[i].set(0, 0, 0); return; } if (h.dead > 0) h.r *= Math.exp(-dt * 7);
      const r = h.r * (h.safe > 0 && h.me && !S.demo ? 1 + sin(T * 14) * .02 : 1), dep = r * 1.5 + 2; this.uH.value[i].set(h.x, h.z, r); H.g.position.set(h.x, 0, h.z); H.u.r.value = r; H.u.dep.value = dep; H.pit.position.y = .01 - dep; H.pit.scale.setScalar(r);
      H.u.pulse.value = h.pulse; H.u.col.value.set(h.col); H.u.lit.value.set(h.me && !S.demo ? '#ffc51f' : h.col); H.u.style.value = h.me ? this.style || 0 : 0; H.u.prog.value = h.me && !S.demo && S.mark ? S.near() : 1;
    });
    const k = S.mark, M = this.ring; M.u.on.value += ((k && !S.demo ? 1 : 0) - M.u.on.value) * min(1, dt * 8); if (k) { M.m.position.set(k.x, 0, k.z); M.u.r.value = k.f * 1.05 + .25; M.u.k.value = S.near(); }

    let n = 0; for (const q of this.parts) { q.t += dt; if (q.t > q.d) continue; q.vy -= q.g * dt; q.x += q.vx * dt; q.y = max(.1, q.y + q.vy * dt); q.z += q.vz * dt; q.vx *= 1 - 2 * dt; q.vz *= 1 - 2 * dt; const s = q.s * (1 - (q.t / q.d) ** 3); this._m.compose(this._v.set(q.x, q.y, q.z), this._q.setFromEuler(this._e.set(q.t * 5 + q.a, q.a * 3, q.t * 4)), this._s.set(s, s, s)); this.dust.setMatrixAt(n, this._m); this.dust.setColorAt(n++, this._c.set(q.c)); }
    this.parts = this.parts.filter((q) => q.t <= q.d); this.dust.count = n; this.dust.instanceMatrix.needsUpdate = this.dust.instanceColor.needsUpdate = true;

    this.shake = max(0, this.shake - dt * 2.6); const sh = this.calm ? 0 : this.shake * this.shake * c.d * .012, cam = this.cam;
    cam.position.set(c.x + sin(T * 47) * sh, c.d * sin(PITCH_CAM) + cos(T * 53) * sh, c.z + c.d * cos(PITCH_CAM)); cam.rotation.set(-PITCH_CAM, 0, 0); cam.near = c.d * .22; cam.far = c.d * 4 + 120;
    for (const i of [0, 1]) this.shift[i] += (this.shiftTo[i] - this.shift[i]) * min(1, dt * 5); if (abs(this.shift[0]) + abs(this.shift[1]) > .002) cam.setViewOffset(this.w, this.h, -this.shift[0] * this.w, -this.shift[1] * this.h, this.w, this.h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    // the shadow box grows in steps and moves in whole texels, so shadows do not crawl
    const ext = 1.18 ** ceil(Math.log(c.d * (c.asp > 1 ? .4 * c.asp + .16 : .56)) / Math.log(1.18)), sun = this.sun, sc = sun.shadow.camera; if (this.ext !== ext) { this.ext = ext; sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.near = 1; sc.far = ext * 5; sc.updateProjectionMatrix(); sun.shadow.normalBias = ext * .0022; sun.shadow.bias = -.0006; }
    const st = ext * 2 / sun.shadow.mapSize.x * 4, tx = round(c.x / st) * st, tz = round((c.z - c.d * .06) / st) * st; sun.target.position.set(tx, 0, tz); sun.position.set(tx - ext * 1.05, ext * 2, tz + ext * .75);
    this.gl.render(this.scene, cam);
  }
  put(b, x, y, z, ry, ti, ax, az, s, sy, tint, fade, glow, dep) {
    if (b.n >= b.cap) return; const i = b.n++, A = b.m.instanceMatrix.array, j = i * 16, sn = sin(ti / 2), qx = ax * sn, qz = az * sn, qw = cos(ti / 2), hy = sin(ry / 2), hw = cos(ry / 2);
    const X = qx * hw - qz * hy, Y = qw * hy, Z = qz * hw + qx * hy, W = qw * hw, x2 = X + X, y2 = Y + Y, z2 = Z + Z, xx = X * x2, xy = X * y2, xz = X * z2, yy = Y * y2, yz = Y * z2, zz = Z * z2, wx = W * x2, wy = W * y2, wz = W * z2;
    A[j] = (1 - yy - zz) * s; A[j + 1] = (xy + wz) * s; A[j + 2] = (xz - wy) * s; A[j + 3] = 0; A[j + 4] = (xy - wz) * sy; A[j + 5] = (1 - xx - zz) * sy; A[j + 6] = (yz + wx) * sy; A[j + 7] = 0; A[j + 8] = (xz + wy) * s; A[j + 9] = (yz - wx) * s; A[j + 10] = (1 - xx - yy) * s; A[j + 11] = 0; A[j + 12] = x; A[j + 13] = y; A[j + 14] = z; A[j + 15] = 1;
    const t = b.tint.array, f = b.fx.array, q = i * 3; if (tint) { t[q] = tint[0]; t[q + 1] = tint[1]; t[q + 2] = tint[2]; } f[q] = fade; f[q + 1] = glow; f[q + 2] = dep;
  }
  /** Screen pixels for a point in the village. */
  at(x, y, z) { const p = this.sim.project(x, y, z, this._a ||= [0, 0, 0]); return [(p[0] * .5 + .5) * this.w, (.5 - p[1] * .5) * this.h, p[2]]; }
}

export { View };
