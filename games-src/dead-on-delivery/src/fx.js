// Pooled effects: chunks, puffs, tracers, goo, warnings, damage numbers, health bars and weather.
import * as THREE from 'three';
import { scene, camera, addOverlay, toon, timeU } from './render.js';
import { rand, clamp, TAU } from './util.js';

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), E = new THREE.Euler(), D = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);

class Pool {
  constructor(geo, mat, n, cast = false) {
    this.m = new THREE.InstancedMesh(geo, mat, n); this.n = n; this.i = 0; this.a = [];
    this.m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3);
    this.m.frustumCulled = false; this.m.castShadow = cast; this.m.count = n;
    for (let i = 0; i < n; i++) { this.a.push({ on: false, i }); this.m.setMatrixAt(i, ZERO); }
    scene.add(this.m);
  }
  get(color) { const p = this.a[this.i]; this.i = (this.i + 1) % this.n; p.on = true; p.t = 0; if (color !== undefined) { this.m.setColorAt(p.i, C.set(color)); this.m.instanceColor.needsUpdate = true; } return p; }
  off(p) { p.on = false; this.m.setMatrixAt(p.i, ZERO); }
  clear() { for (const p of this.a) if (p.on) this.off(p); this.m.instanceMatrix.needsUpdate = true; }
}

let chunks, puffs, trac, coins, flashM, flashT = 0, splats, splatI = 0, teles = [], numbers, bars, air, airKind = null;
const NSPLAT = 170, NGLY = 620, NBAR = 90, NAIR = 260;

export function initFx() {
  chunks = new Pool(new THREE.BoxGeometry(1, 1, 1), toon({ vertexColors: false }), 620, true);
  puffs = new Pool(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshBasicMaterial(), 280);
  trac = new Pool(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.92, depthWrite: false }), 170);
  // muzzle star
  const s = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? 0.16 : (i % 4 ? 0.34 : 0.55); s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  flashM = new THREE.Group(); const g = new THREE.ShapeGeometry(s);
  const f1 = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffa92e, side: THREE.DoubleSide, depthWrite: false, transparent: true })), f2 = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfffbe0, side: THREE.DoubleSide, depthWrite: false, transparent: true }));
  f2.scale.setScalar(0.62); f2.position.z = 0.02; const f3 = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.9, 8).rotateX(Math.PI / 2).translate(0, 0, 0.45), f1.material); flashM.add(f1, f2, f3); flashM.visible = false; scene.add(flashM);
  makeSplats(); makeNumbers(); makeBars(); makeAir();
  for (let i = 0; i < 26; i++) teles.push(makeTele());
}

// ---- chunks, puffs, sparks ----
export function burst(x, y, z, color, n = 10, pow = 5, size = 0.12, o = {}) {
  for (let i = 0; i < n; i++) {
    const p = chunks.get(Array.isArray(color) ? color[(Math.random() * color.length) | 0] : color), a = rand(TAU), v = pow * rand(0.35, 1);
    p.x = x + rand(-0.15, 0.15); p.y = y + rand(-0.15, 0.15); p.z = z + rand(-0.15, 0.15);
    p.vx = Math.cos(a) * v + (o.dx || 0); p.vz = Math.sin(a) * v + (o.dz || 0); p.vy = rand(0.3, 1.1) * pow * (o.up ?? 0.9);
    p.s = size * rand(0.5, 1.35); p.life = rand(0.55, 1.15); p.rx = rand(6); p.ry = rand(6); p.w = rand(-14, 14); p.long = o.long || 1;
  }
}
export function puff(x, y, z, color, size = 0.5, n = 1, spread = 0.3, life = 0.42, rise = 1) {
  for (let i = 0; i < n; i++) { const p = puffs.get(color); p.x = x + rand(-spread, spread); p.y = y + rand(-spread, spread) * 0.7; p.z = z + rand(-spread, spread); p.vx = rand(-1, 1) * spread * 2; p.vz = rand(-1, 1) * spread * 2; p.vy = rand(0.4, 1.4) * rise; p.s = size * rand(0.6, 1.2); p.life = life * rand(0.7, 1.3); }
}
export function explosion(x, y, z, r, hot = [0xffffff, 0xffe27a, 0xff9a2e, 0xff5a2a], smoke = 0x4a4a60) {
  puff(x, y + r * 0.2, z, hot[0], r * 0.42, 2, r * 0.15, 0.2); puff(x, y + r * 0.25, z, hot[1], r * 0.36, 5, r * 0.36, 0.34); puff(x, y + r * 0.25, z, hot[2], r * 0.3, 7, r * 0.5, 0.44, 2.4); puff(x, y + r * 0.35, z, hot[3], r * 0.2, 6, r * 0.62, 0.52, 3); puff(x, y + r * 0.5, z, smoke, r * 0.24, 5, r * 0.5, 0.9, 4);
  burst(x, y + 0.3, z, hot.slice(1), 14, r * 2.6, 0.15); ringWave(x, z, r * 1.25, 0.34, hot[1]);
}
export function tracer(a, b, color, w = 0.035, life = 0.07) { const p = trac.get(color); p.ax = a.x; p.ay = a.y; p.az = a.z; p.bx = b.x; p.by = b.y; p.bz = b.z; p.w = w; p.life = life; p.fly = true; }
export function line(a, b, color, w = 0.05, life = 0.12) { const p = trac.get(color); p.ax = a.x; p.ay = a.y; p.az = a.z; p.bx = b.x; p.by = b.y; p.bz = b.z; p.w = w; p.life = life; p.fly = false; }
const A1 = new THREE.Vector3(), B1 = new THREE.Vector3();
export function lightning(a, b, color = 0xbff4ff, w = 0.06, life = 0.14) { const n = Math.max(3, Math.ceil(a.distanceTo(b) / 1.1)); A1.copy(a); for (let i = 1; i <= n; i++) { B1.lerpVectors(a, b, i / n); if (i < n) { B1.x += rand(-0.32, 0.32); B1.y += rand(-0.32, 0.32); B1.z += rand(-0.32, 0.32); } line(A1, B1, color, w, life); A1.copy(B1); } }
export function muzzle(pos, dir, size) { flashM.position.copy(pos); flashM.quaternion.setFromUnitVectors(Z, dir); flashM.rotateZ(rand(TAU)); flashM.scale.setScalar(size * rand(0.8, 1.25)); flashM.visible = true; flashT = 0.045; }

// ---- goo on the floor ----
function makeSplats() {
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2));
  g.setAttribute('ip', new THREE.InstancedBufferAttribute(new Float32Array(NSPLAT * 4), 4)); g.setAttribute('ic', new THREE.InstancedBufferAttribute(new Float32Array(NSPLAT * 4), 4)); g.instanceCount = NSPLAT;
  splats = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'attribute vec4 ip, ic; varying vec2 vU; varying vec4 vC; varying float vS; uniform float time; void main(){ vU = position.xz; vC = ic; vS = ip.x * 3.7 + ip.z * 1.9; vec3 p = vec3(position.x * ip.w + ip.x, ip.y + .045, position.z * ip.w + ip.z); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }',
    fragmentShader: 'varying vec2 vU; varying vec4 vC; varying float vS; void main(){ float a = atan(vU.y, vU.x), r = length(vU); float e = .52 + .16 * sin(a * 3. + vS) + .11 * sin(a * 7. + vS * 2.) + .07 * sin(a * 11. - vS); float d = step(r, e); vec2 q = fract(vU * 2.2 + vS) - .5; d = max(d, step(length(q), .13) * step(r, .92)); if (d < .5 || vC.a <= 0.) discard; float hi = step(length(vU - vec2(-.16, -.2)), .13); gl_FragColor = vec4(mix(vC.rgb * (r > e - .1 ? .72 : 1.), vec3(1.), hi * .5), vC.a); }' }));
  splats.frustumCulled = false; splats.renderOrder = 2; scene.add(splats);
}
export function splat(x, y, z, color, size = 0.9) { const g = splats.geometry, i = splatI; splatI = (splatI + 1) % NSPLAT; g.attributes.ip.setXYZW(i, x, y, z, size); C.set(color); g.attributes.ic.setXYZW(i, C.r, C.g, C.b, 0.92); g.attributes.ip.needsUpdate = g.attributes.ic.needsUpdate = true; }

// ---- ground warnings and rings ----
const teleMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
  uniforms: { k: { value: 0 }, c: { value: new THREE.Color() }, sh: { value: 0 }, a: { value: 1 }, ang: { value: 0.6 }, asp: { value: 1 } },
  vertexShader: 'varying vec2 u; void main(){ u = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 u; uniform float k, sh, a, ang, asp; uniform vec3 c;
void main(){ float r = length(u), f = 0., al = 0.;
 if (sh < .5) { if (r > 1.) discard; al = .26 + .4 * step(r, k) + .55 * smoothstep(.93, .95, r); }
 else if (sh < 1.5) { vec2 q = u * .5 + .5; float ed = max(step(q.x, .03) + step(.97, q.x), step(q.y, .03 * asp) + step(1. - .03 * asp, q.y)); float ch = step(.5, fract(q.y / asp * 1.4 + abs(q.x - .5) - k * 2.)); al = .24 + .34 * step(q.y, k) + .16 * ch + .4 * ed; }
 else if (sh < 2.5) { float t = abs(atan(u.x, u.y)); if (r > 1. || t > ang) discard; al = .26 + .4 * step(r, k) + .5 * smoothstep(.95, .96, r) + .5 * step(ang - .05 / max(r, .2), t); }
 else { float w = mix(.3, .04, k); if (r > 1. || r < 1. - w) discard; al = 1. - k * k; }
 gl_FragColor = vec4(c, min(al, 1.) * a); }` });
function makeTele() { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), teleMat()); m.frustumCulled = false; m.renderOrder = 3; m.visible = false; scene.add(m); return { m, on: false }; }
function tele(sh, x, z, sx, sz, ry, dur, color, y = 0) { let t = teles.find((q) => !q.on); if (!t) { t = makeTele(); teles.push(t); } t.on = true; t.t = 0; t.dur = dur; t.sh = sh; t.follow = null; const u = t.m.material.uniforms; u.sh.value = sh; u.c.value.set(color); u.asp.value = sx / sz; t.m.position.set(x, 0.06 + y + Math.random() * 0.01, z); t.m.rotation.y = ry; t.m.scale.set(sx, 1, sz); t.m.visible = true; t.sx = sx; t.sz = sz; return t; }
export const warnCircle = (x, z, r, dur, color = 0xff2a3a) => tele(0, x, z, r, r, 0, dur, color);
/** Lane from (x,z) heading ry, length L and width w. */
export const warnLane = (x, z, ry, L, w, dur, color = 0xff2a3a) => tele(1, x + Math.sin(ry) * L / 2, z + Math.cos(ry) * L / 2, w / 2, L / 2, ry, dur, color);
export const warnCone = (x, z, ry, r, ang, dur, color = 0xff2a3a) => { const t = tele(2, x, z, r, r, ry, dur, color); t.m.material.uniforms.ang.value = ang; return t; };
export const ringWave = (x, z, r, dur, color = 0xffffff, y = 0) => tele(3, x, z, r, r, 0, dur, color, y + 0.05);

// ---- damage numbers ----
const GL = '0123456789KMBT.!+$';
function makeNumbers() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const c = cv.getContext('2d'); c.font = '92px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  [...GL].forEach((ch, i) => { const x = (i % 9) * 113 + 56, y = (i / 9 | 0) * 128 + 66; c.strokeStyle = '#000'; c.lineWidth = 24; c.strokeText(ch, x, y); c.fillStyle = '#fff'; c.fillText(ch, x, y); });
  const t = new THREE.CanvasTexture(cv); t.anisotropy = 4;
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); for (const [n, s] of [['ip', 3], ['id', 4], ['ic', 3]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(NGLY * s), s).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: t } },
    vertexShader: 'attribute vec3 ip, ic; attribute vec4 id; varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vec4 mv = viewMatrix * vec4(ip, 1.); float k = id.y * (.45 + -mv.z * .052); mv.xy += vec2(position.x * .92 + id.x * .56, position.y) * k; gl_Position = projectionMatrix * mv; float g = id.z; vU = vec2((mod(g, 9.) * 113. + 6. + uv.x * 100.) / 1024., 1. - (floor(g / 9.) * 128. + 8. + (1. - uv.y) * 112.) / 256.); vC = ic; vA = id.w; }',
    fragmentShader: 'uniform sampler2D t; varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vec4 s = texture2D(t, vU); if (s.a < .02) discard; gl_FragColor = vec4(mix(vec3(.075,.08,.16), vC, s.r), s.a * vA); }' }));
  m.frustumCulled = false; m.renderOrder = 20; addOverlay(m); numbers = { g, list: [] };
}
export function number(x, y, z, text, color = 0xffffff, size = 0.4) { const L = numbers.list; if (L.length > 85) L.shift(); C.set(color); L.push({ x: x + rand(-0.25, 0.25), y: y + rand(0, 0.25), z: z + rand(-0.25, 0.25), s: String(text), r: C.r, g: C.g, b: C.b, size, t: 0, vx: rand(-0.7, 0.7) }); }

// ---- health bars ----
function makeBars() {
  const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); g.setAttribute('ip', new THREE.InstancedBufferAttribute(new Float32Array(NBAR * 4), 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('id', new THREE.InstancedBufferAttribute(new Float32Array(NBAR * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'attribute vec4 ip; attribute vec3 id; varying vec2 vU; varying vec3 vD; void main(){ vec4 mv = viewMatrix * vec4(ip.xyz, 1.); mv.xy += position.xy * vec2(ip.w, .15 * (.7 + -mv.z * .03)); vU = uv; vD = id; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec2 vU; varying vec3 vD; void main(){ vec2 b = vec2(.035, .2); vec3 c = vec3(.075,.08,.16); if (vU.x > b.x && vU.x < 1.-b.x && vU.y > b.y && vU.y < 1.-b.y) { float x = (vU.x - b.x) / (1. - 2.*b.x); vec3 f = vD.z > .5 ? vec3(.42,.75,1.) : mix(vec3(1.,.27,.27), mix(vec3(1.,.82,.13), vec3(.55,.9,.25), smoothstep(.45,.75,vD.x)), smoothstep(.15,.45,vD.x)); c = x < vD.x ? f * (vU.y > .5 ? 1. : .84) : x < vD.y ? vec3(1.) : vec3(.2,.21,.33); } gl_FragColor = vec4(c, 1.); }' }));
  m.frustumCulled = false; m.renderOrder = 15; addOverlay(m); bars = { g, n: 0 };
}
export const barsBegin = () => { bars.n = 0; };
export function bar(x, y, z, w, v, lag, shield) { if (bars.n >= NBAR) return; const i = bars.n++; bars.g.attributes.ip.setXYZW(i, x, y, z, w); bars.g.attributes.id.setXYZ(i, v, lag, shield ? 1 : 0); }
export const barsEnd = () => { bars.g.instanceCount = bars.n; bars.g.attributes.ip.needsUpdate = bars.g.attributes.id.needsUpdate = true; };

// ---- weather ----
function makeAir() { air = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }), NAIR); air.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NAIR * 3).fill(1), 3); air.frustumCulled = false; air.visible = false; air.p = [...Array(NAIR)].map(() => ({ x: rand(40), y: rand(14), z: rand(40), s: rand(0.6, 1.4), r: rand(TAU) })); scene.add(air); }
export function setAir(kind) { airKind = kind; air.visible = !!kind; const pal = { snow: [0xffffff], leaf: [0xff9a3a, 0xe5603a, 0xffd25a], dust: [0xfff0d0], bubble: [0xffffff, 0xc8f4ff] }[kind] || [0xffffff]; for (let i = 0; i < NAIR; i++) air.setColorAt(i, C.set(pal[i % pal.length])); air.instanceColor.needsUpdate = true; air.count = kind === 'snow' ? NAIR : kind === 'leaf' ? 46 : kind === 'bubble' ? 40 : 90; }

export function updateFx(dt) {
  for (const p of chunks.a) {
    if (!p.on) continue; p.t += dt; if (p.t > p.life) { chunks.off(p); continue; }
    p.vy -= 20 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.s * 0.5) { p.y = p.s * 0.5; p.vy *= -0.42; p.vx *= 0.6; p.vz *= 0.6; p.w *= 0.5; } p.rx += p.w * dt; p.ry += p.w * 0.7 * dt;
    const s = p.s * clamp((p.life - p.t) * 4.5, 0, 1); chunks.m.setMatrixAt(p.i, M.compose(P.set(p.x, p.y, p.z), Q.setFromEuler(E.set(p.rx, p.ry, 0)), S.set(s, s, s * p.long)));
  }
  chunks.m.instanceMatrix.needsUpdate = true;
  for (const p of puffs.a) { if (!p.on) continue; p.t += dt; const k = p.t / p.life; if (k > 1) { puffs.off(p); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = p.s * Math.sin(Math.min(1, k * 2.6) * 1.57) * (k > 0.45 ? 1 - ((k - 0.45) / 0.55) ** 2 : 1); puffs.m.setMatrixAt(p.i, M.compose(P.set(p.x, p.y, p.z), Q.identity(), S.setScalar(Math.max(0.001, s)))); }
  puffs.m.instanceMatrix.needsUpdate = true;
  for (const p of trac.a) {
    if (!p.on) continue; p.t += dt; const k = p.t / p.life; if (k > 1) { trac.off(p); continue; }
    D.set(p.bx - p.ax, p.by - p.ay, p.bz - p.az); const L = D.length() || 0.01; D.divideScalar(L); let a = 0, b = L; if (p.fly) { b = L * Math.min(1, k * 1.7); a = Math.max(0, b - Math.max(1.6, L * 0.45)); }
    const m = (a + b) / 2, w = p.w * (p.fly ? 1 : 1 - k * 0.75); trac.m.setMatrixAt(p.i, M.compose(P.set(p.ax + D.x * m, p.ay + D.y * m, p.az + D.z * m), Q.setFromUnitVectors(Z, D), S.set(w, w, b - a)));
  }
  trac.m.instanceMatrix.needsUpdate = true;
  if (flashT > 0) { flashT -= dt; if (flashT <= 0) flashM.visible = false; }
  for (const t of teles) { if (!t.on) continue; t.t += dt; const k = t.t / t.dur, u = t.m.material.uniforms; if (k >= 1) { t.on = false; t.m.visible = false; continue; } u.k.value = k; u.a.value = t.sh === 3 ? 0.85 : Math.min(1, t.t * 8); if (t.sh === 3) { const e = 1 - (1 - k) ** 2.4; t.m.scale.set(t.sx * e, 1, t.sz * e); } if (t.follow) { t.m.position.x = t.follow.x; t.m.position.z = t.follow.z; } }
  // numbers
  const L = numbers.list, g = numbers.g; let n = 0;
  for (let i = L.length - 1; i >= 0; i--) if (L[i].t > 0.75) L.splice(i, 1);
  for (const q of L) { q.t += dt; q.y += (2.5 - q.t * 3) * dt; q.x += q.vx * dt; const pop = q.t < 0.08 ? 0.6 + q.t * 10 : Math.max(1, 1.4 - (q.t - 0.08) * 5), al = clamp((0.75 - q.t) * 5, 0, 1); for (let i = 0; i < q.s.length && n < NGLY; i++) { const gi = GL.indexOf(q.s[i]); if (gi < 0) continue; g.attributes.ip.setXYZ(n, q.x, q.y, q.z); g.attributes.id.setXYZW(n, i - (q.s.length - 1) / 2, q.size * pop, gi, al); g.attributes.ic.setXYZ(n, q.r, q.g, q.b); n++; } }
  g.instanceCount = n; for (const a of ['ip', 'id', 'ic']) g.attributes[a].needsUpdate = true;
  if (airKind) {
    const t = timeU.value, c = camera.position, wrap = (v, o) => ((v - o + 20) % 40 + 40) % 40 - 20 + o;
    for (let i = 0; i < air.count; i++) {
      const p = air.p[i]; let s = 0.07 * p.s;
      if (airKind === 'snow') { p.y -= dt * 1.7 * p.s; p.x += dt * (0.7 + Math.sin(t + p.r) * 0.5); }
      else if (airKind === 'leaf') { p.y -= dt * 0.8; p.x += dt * 1.6; p.z += Math.sin(t * 1.5 + p.r) * dt; s = 0.16; }
      else if (airKind === 'bubble') { p.y += dt * 0.7 * p.s; p.x += Math.sin(t + p.r) * dt * 0.4; s = 0.12 * p.s; }
      else { p.x += dt * 0.5; p.y += Math.sin(t * 0.6 + p.r) * dt * 0.2; s = 0.035 * p.s; }
      if (p.y < 0) p.y += 14; if (p.y > 14) p.y -= 14;
      if (airKind === 'leaf') Q.setFromEuler(E.set(t * 2 + p.r, t + p.r, p.r)); else Q.copy(camera.quaternion);
      air.setMatrixAt(i, M.compose(P.set(wrap(p.x, c.x), p.y, wrap(p.z, c.z)), Q, S.setScalar(s)));
    }
    air.instanceMatrix.needsUpdate = true;
  }
}
export function clearFx() { chunks.clear(); puffs.clear(); trac.clear(); numbers.list.length = 0; for (const t of teles) { t.on = false; t.m.visible = false; } const c = splats.geometry.attributes.ic; for (let i = 0; i < NSPLAT; i++) c.setW(i, 0); c.needsUpdate = true; barsBegin(); barsEnd(); flashM.visible = false; }
