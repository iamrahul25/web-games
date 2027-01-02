/*
 * Crowd Surge: a crowd runner. Steer a running crowd through number gates (+, -, x, /), past spinning bars, saws,
 * spike pads and hammers, recruit idle runners, crush rival crowds, storm the fort and climb ten multiplier steps.
 *
 * three.js draws it. Every runner of every crowd is one instance of a single InstancedMesh; the running, waving and
 * cheering is done in the vertex shader from a per-instance phase and an (run, cheer) pair, so a crowd of hundreds
 * costs one draw call. Track distance is `d` (forward, from the start line); world z is -d.
 */
import * as THREE from './three.min.js';
import { LEVELS, THEMES, SKINS } from './levels.js';

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const TOTAL = LEVELS.length;

// ======================= world constants =======================
const HW = 4.6;            // track half width
const SPEED = 9;           // run speed, units a second
const SP = 0.36;           // spacing between runners in a crowd
const MAXV = 440;          // most runners drawn for your crowd (the count itself can go higher)
const EMAXV = 280;         // most runners drawn for a rival crowd
const CAP = 1600;          // runner instances in total
const STEPS = 10, STEP_D = 1.7, STEP_H = 0.5;
const WATER_Y = -0.75;
const GA = Math.PI * (3 - Math.sqrt(5));
const FN = Math.max(MAXV, EMAXV) + 2;
const FX = new Float32Array(FN), FZ = new Float32Array(FN);
for (let i = 0; i < FN; i++) { const r = Math.sqrt(i + 0.5); FX[i] = r * Math.cos(i * GA); FZ[i] = r * Math.sin(i * GA); }

const ENEMY = '#ff4757', NEUTRAL = '#c3cad8';
const GOOD = '#26a4ff', BAD = '#ff3d6a';
const OPS = { '+': '+', '-': '−', x: '×', '/': '÷' };
const opText = (op, v) => OPS[op] + v;
const isGood = (op) => op === '+' || op === 'x';
const apply = (c, op, v) => (op === '+' ? c + v : op === '-' ? c - v : op === 'x' ? c * v : Math.floor(c / v));
const fmtN = (n) => (n >= 10000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + 'K' : String(n));

// ======================= progress =======================
const KEY = 'crowd-surge-v1';
const TEST = new URLSearchParams(location.search).has('test');
let prog = { unlocked: 1, last: 1, stars: {}, best: {}, coins: 0, skin: 'mint', owned: ['mint'], sound: true, plays: 0 };
try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
const save = () => { if (TEST) return; try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
const isOpen = (n) => devAll() || n <= prog.unlocked;
const totalStars = () => Object.values(prog.stars).reduce((a, b) => a + b, 0);

// ======================= audio (all synthesised) =======================
const AU = { ac: null, master: null, noise: null, last: {} };
function A() {
  if (!prog.sound) return null;
  try {
    if (!AU.ac) {
      AU.ac = new (window.AudioContext || window.webkitAudioContext)();
      AU.master = AU.ac.createGain(); AU.master.gain.value = 0.8;
      const comp = AU.ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5;
      AU.master.connect(comp).connect(AU.ac.destination);
      AU.noise = AU.ac.createBuffer(1, AU.ac.sampleRate, AU.ac.sampleRate);
      const d = AU.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (AU.ac.state === 'suspended') AU.ac.resume();
    return AU.ac;
  } catch (e) { return null; }
}
function tone(f, dur, type = 'sine', vol = 0.06, delay = 0, f2 = 0) {
  const a = A(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(AU.master); o.start(t); o.stop(t + dur + 0.03);
}
function hiss(dur, { f = 2000, q = 1, vol = 0.08, delay = 0, type = 'bandpass', f2 = 0 } = {}) {
  const a = A(); if (!a) return;
  const t = a.currentTime + delay, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
  s.buffer = AU.noise; s.playbackRate.value = rnd(0.8, 1.2);
  fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(AU.master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
const throttle = (k, ms) => { const n = performance.now(); if (n - (AU.last[k] || 0) < ms) return false; AU.last[k] = n; return true; };
const N = (s) => 2 ** (s / 12);
const sfx = {
  click() { tone(720, 0.05, 'triangle', 0.05); },
  good() { [0, 4, 7, 12].forEach((s, i) => tone(523 * N(s), 0.16, 'triangle', 0.07, i * 0.055)); tone(1046, 0.3, 'sine', 0.03, 0.22); },
  bad() { tone(392, 0.22, 'sawtooth', 0.035, 0, 196); tone(262, 0.32, 'triangle', 0.06, 0.08, 130); },
  pop() { if (throttle('pop', 35)) tone(rnd(520, 900), 0.07, 'sine', 0.035, 0, rnd(1000, 1500)); },
  join() { if (throttle('join', 45)) tone(rnd(880, 1100), 0.08, 'triangle', 0.045, 0, 1600); },
  hit() { if (!throttle('hit', 55)) return; hiss(0.09, { f: 1600, q: 1.5, vol: 0.11 }); tone(140, 0.09, 'square', 0.025, 0, 60); },
  clash() { if (!throttle('clash', 45)) return; hiss(0.05, { f: rnd(900, 2600), q: 4, vol: 0.075 }); tone(rnd(180, 260), 0.05, 'triangle', 0.03, 0, 90); },
  crush() { hiss(0.35, { f: 600, q: 0.7, vol: 0.12, f2: 2400 }); [0, 7, 12].forEach((s, i) => tone(392 * N(s), 0.14, 'square', 0.03, i * 0.05)); },
  step(i) { tone(330 * N(i * 2), 0.2, 'triangle', 0.08); tone(660 * N(i * 2), 0.14, 'sine', 0.035, 0.03); },
  win() { [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => tone(523 * N(s), 0.22, 'triangle', 0.07, i * 0.07)); hiss(0.6, { f: 6000, q: 0.5, vol: 0.04, delay: 0.3 }); },
  fail() { [0, -3, -7, -12].forEach((s, i) => tone(392 * N(s), 0.3, 'triangle', 0.07, i * 0.13)); },
  coin() { if (throttle('coin', 40)) { tone(1318, 0.06, 'square', 0.025); tone(1760, 0.09, 'square', 0.025, 0.05); } },
  whoosh() { hiss(0.25, { f: 500, q: 0.8, vol: 0.06, f2: 3000 }); },
};
const buzz = (ms) => { if (coarse && navigator.vibrate && navigator.userActivation?.hasBeenActive) try { navigator.vibrate(ms); } catch (e) { /* ignore */ } };

// ======================= renderer & scene =======================
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 2 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 420);
// Lit once into the graphics memory, so again when a phone took that back.
function lightRoom() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}
lightRoom();
renderer.domElement.addEventListener('webglcontextrestored', lightRoom);
scene.environmentIntensity = 0.55;
scene.fog = new THREE.Fog('#c6efff', 50, 175);

const hemi = new THREE.HemisphereLight('#ffffff', '#8899bb', 1.2);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 18, bottom: -18, near: 1, far: 60 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);

const U = { uTime: { value: 0 } };

// ---------- sky ----------
const sky = new THREE.Mesh(
  new THREE.SphereGeometry(380, 32, 16),
  new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Color() } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform vec3 uTop, uHor, uSun; varying vec3 vD;
      void main(){ float h = clamp(vD.y, -0.2, 1.); vec3 c = mix(uHor, uTop, pow(max(h, 0.), 0.55));
        vec3 sd = normalize(vec3(0.35, 0.22, -1.)); float s = max(dot(normalize(vD), sd), 0.);
        c += uSun * (pow(s, 90.) * 0.9 + pow(s, 7.) * 0.22);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }),
);
sky.renderOrder = -1;
scene.add(sky);

// ---------- water ----------
const waterMat = new THREE.ShaderMaterial({
  fog: true,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uTime: { value: 0 }, uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uFoam: { value: new THREE.Color() }, uHW: { value: HW }, uGlow: { value: 0 },
  }]),
  vertexShader: `varying vec3 vW;
    #include <fog_pars_vertex>
    void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `uniform float uTime, uHW, uGlow; uniform vec3 uDeep, uShallow, uFoam; varying vec3 vW;
    #include <common>
    #include <fog_pars_fragment>
    vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
    float vor(vec2 x, float sp){ vec2 n = floor(x), f = fract(x); float m1 = 8., m2 = 8.;
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)); vec2 o = h2(n + g);
        o = .5 + .5 * sin(uTime * sp + 6.2831 * o); vec2 r = g + o - f; float d = dot(r, r);
        if (d < m1) { m2 = m1; m1 = d; } else if (d < m2) m2 = d; }
      return sqrt(m2) - sqrt(m1); }
    void main(){
      vec2 p = vW.xz * .3;
      float e1 = vor(p, .9), e2 = vor(p * 2.1 + vec2(uTime * .06, -uTime * .05), 1.3);
      float l1 = 1. - smoothstep(.015, .11, e1), l2 = 1. - smoothstep(.02, .08, e2);
      float edge = abs(vW.x) - uHW - .4;
      float shore = smoothstep(0., 8., edge);
      float band = .5 + .5 * sin(vW.x * .045 + vW.z * .021 + uTime * .2);
      vec3 col = mix(uShallow, uDeep, .25 + .5 * band);
      col = mix(uDeep * .62, col, .35 + .65 * shore);
      col += (1. - smoothstep(0., .9, edge)) * uFoam * .35;
      col = mix(col, uFoam, clamp(l1 * .5 + l2 * .22, 0., 1.) * (.6 + .4 * shore));
      col += uGlow * uFoam * l1 * .6;
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(700, 900), waterMat);
water.rotation.x = -Math.PI / 2;
water.position.y = WATER_Y;
scene.add(water);

// ======================= runner model =======================
function mergeParts(parts) {
  let nv = 0, ni = 0;
  for (const p of parts) { p.g.translate(p.x, p.y, p.z); nv += p.g.attributes.position.count; ni += p.g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), part = new Float32Array(nv), idx = new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const p of parts) {
    const P = p.g.attributes.position.array, Nn = p.g.attributes.normal.array, I = p.g.index.array, n = p.g.attributes.position.count;
    pos.set(P, vo * 3); nor.set(Nn, vo * 3);
    for (let i = 0; i < n; i++) { col[(vo + i) * 3] = p.c; col[(vo + i) * 3 + 1] = p.c; col[(vo + i) * 3 + 2] = p.c; part[vo + i] = p.part; }
    for (let i = 0; i < I.length; i++) idx[io + i] = I[i] + vo;
    vo += n; io += I.length; p.g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aPart', new THREE.BufferAttribute(part, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
function runnerGeometry() {
  const P = [];
  const add = (g, part, x, y, z, c = 1) => P.push({ g, part, x, y, z, c });
  add(new THREE.CapsuleGeometry(0.165, 0.16, 4, 12), 0, 0, 0.53, 0);
  add(new THREE.SphereGeometry(0.158, 16, 12), 0, 0, 0.905, 0);
  add(new THREE.SphereGeometry(0.034, 8, 6), 0, -0.058, 0.935, -0.136, 0.025);
  add(new THREE.SphereGeometry(0.034, 8, 6), 0, 0.058, 0.935, -0.136, 0.025);
  add(new THREE.CapsuleGeometry(0.072, 0.2, 3, 8), 1, -0.085, 0.2, 0);
  add(new THREE.CapsuleGeometry(0.072, 0.2, 3, 8), 2, 0.085, 0.2, 0);
  add(new THREE.CapsuleGeometry(0.056, 0.2, 3, 8), 3, -0.218, 0.52, 0);
  add(new THREE.CapsuleGeometry(0.056, 0.2, 3, 8), 4, 0.218, 0.52, 0);
  return mergeParts(P);
}
const RUN_HEAD = /* glsl */`
attribute float aPart; attribute float aPhase; attribute vec2 aAnim;
uniform float uTime;
mat3 rX(float a){ float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 rZ(float a){ float c = cos(a), s = sin(a); return mat3(c, s, 0., -s, c, 0., 0., 0., 1.); }
mat3 limbR(out vec3 piv){
  float sw = sin(uTime * 12. + aPhase); float run = aAnim.x, ch = aAnim.y;
  piv = vec3(0.);
  if (aPart < .5) return mat3(1.);
  if (aPart < 2.5) { piv = vec3(0., .37, 0.); return rX(sw * .95 * run * (aPart < 1.5 ? 1. : -1.)); }
  float side = aPart < 3.5 ? -1. : 1.;
  piv = vec3(.2 * side, .66, 0.);
  float wave = sin(uTime * 10. + aPhase * 1.7) * .35;
  return rZ(side * (2.45 + wave) * ch) * rX(sw * .85 * run * side);
}`;
function patchRunner(mat, normals) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = U.uTime;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + RUN_HEAD)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { vec3 pv; mat3 LR = limbR(pv); transformed = LR * (transformed - pv) + pv;
          transformed = rX(-.15 * aAnim.x) * transformed;
          transformed.y += abs(sin(uTime * 12. + aPhase)) * .06 * aAnim.x + abs(sin(uTime * 7. + aPhase)) * .16 * aAnim.y; }`);
    if (normals) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        { vec3 pv; objectNormal = rX(-.15 * aAnim.x) * (limbR(pv) * objectNormal); }`);
  };
  return mat;
}
const runnerGeo = runnerGeometry();
const runnerMat = patchRunner(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.0 }), true);
const runners = new THREE.InstancedMesh(runnerGeo, runnerMat, CAP);
runners.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
runners.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 3), 3).setUsage(THREE.DynamicDrawUsage);
const aPhase = new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1).setUsage(THREE.DynamicDrawUsage);
const aAnim = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 2), 2).setUsage(THREE.DynamicDrawUsage);
runnerGeo.setAttribute('aPhase', aPhase);
runnerGeo.setAttribute('aAnim', aAnim);
runners.customDepthMaterial = patchRunner(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), false);
runners.castShadow = true;
runners.frustumCulled = false;
runners.count = 0;
scene.add(runners);

const RM = runners.instanceMatrix.array, RC = runners.instanceColor.array, RP = aPhase.array, RA = aAnim.array;
let ni = 0;
function put(x, y, d, ry, s, col, ph, run, cheer) {
  if (ni >= CAP) return;
  const o = ni * 16, c = Math.cos(ry) * s, sn = Math.sin(ry) * s;
  RM[o] = c; RM[o + 1] = 0; RM[o + 2] = -sn; RM[o + 3] = 0;
  RM[o + 4] = 0; RM[o + 5] = s; RM[o + 6] = 0; RM[o + 7] = 0;
  RM[o + 8] = sn; RM[o + 9] = 0; RM[o + 10] = c; RM[o + 11] = 0;
  RM[o + 12] = x; RM[o + 13] = y; RM[o + 14] = -d; RM[o + 15] = 1;
  RC[ni * 3] = col[0]; RC[ni * 3 + 1] = col[1]; RC[ni * 3 + 2] = col[2];
  RP[ni] = ph; RA[ni * 2] = run; RA[ni * 2 + 1] = cheer;
  ni++;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
function putRot(x, y, d, rx, ry, rz, s, col, ph, run, cheer) {
  if (ni >= CAP) return;
  _p.set(x, y, -d); _e.set(rx, ry, rz); _q.setFromEuler(_e); _s.setScalar(s);
  _m.compose(_p, _q, _s); _m.toArray(RM, ni * 16);
  RC[ni * 3] = col[0]; RC[ni * 3 + 1] = col[1]; RC[ni * 3 + 2] = col[2];
  RP[ni] = ph; RA[ni * 2] = run; RA[ni * 2 + 1] = cheer;
  ni++;
}
const rgb = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
const RAINBOW = Array.from({ length: 48 }, (_, i) => { const c = new THREE.Color().setHSL(i / 48, 0.82, 0.58); return [c.r, c.g, c.b]; });
const C_ENEMY = rgb(ENEMY), C_NEUTRAL = rgb(NEUTRAL);
let C_YOU = rgb(SKINS[0].color), rainbow = false;
const youCol = (ph) => (rainbow ? RAINBOW[Math.floor(ph * 7.64) % 48] : C_YOU);

// ======================= particles =======================
const PCAP = 1100;
const partMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1, flatShading: true }), PCAP);
partMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
partMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(PCAP * 3), 3).setUsage(THREE.DynamicDrawUsage);
partMesh.frustumCulled = false; partMesh.count = 0;
scene.add(partMesh);
const parts = [];
function emit(x, y, d, n, col, o = {}) {
  const sp = o.speed ?? 3, up = o.up ?? 3, size = o.size ?? 0.07, life = o.life ?? 0.6, grav = o.grav ?? 14;
  for (let k = 0; k < n && parts.length < PCAP; k++) {
    const a = Math.random() * 6.283, r = Math.random() * sp;
    const c = Array.isArray(col[0]) ? col[(Math.random() * col.length) | 0] : col;
    parts.push({ x, y, d, vx: Math.cos(a) * r, vy: up * rnd(0.5, 1.2), vd: Math.sin(a) * r + (o.vd || 0), life: life * rnd(0.7, 1.2), max: life, size: size * rnd(0.6, 1.3), c, rx: rnd(0, 6), ry: rnd(0, 6), w: rnd(-12, 12), grav, flat: !!o.flat });
  }
}
function stepParts(dt) {
  let n = 0;
  const M = partMesh.instanceMatrix.array, C = partMesh.instanceColor.array;
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.life -= dt;
    if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
    p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.d += p.vd * dt;
    if (p.flat) { p.vx *= 1 - dt * 1.2; p.vd *= 1 - dt * 1.2; if (p.vy < -2.2) p.vy = -2.2; }
    if (p.y < 0.03 && Math.abs(p.x) < HW + 0.3 && p.y > -0.5) { p.y = 0.03; p.vy *= -0.35; p.vx *= 0.6; p.vd *= 0.6; }
    p.rx += p.w * dt; p.ry += p.w * 0.7 * dt;
    const s = p.size * Math.min(1, (p.life / p.max) * 2.5);
    _p.set(p.x, p.y, -p.d); _e.set(p.rx, p.ry, 0); _q.setFromEuler(_e);
    if (p.flat) _s.set(s * 1.6, s * 0.2, s); else _s.setScalar(s);
    _m.compose(_p, _q, _s); _m.toArray(M, n * 16);
    C[n * 3] = p.c[0]; C[n * 3 + 1] = p.c[1]; C[n * 3 + 2] = p.c[2];
    n++;
  }
  partMesh.count = n;
  partMesh.instanceMatrix.needsUpdate = true;
  partMesh.instanceColor.needsUpdate = true;
}

// ======================= crowds =======================
class Crowd {
  constructor(cap, spacing = SP) {
    this.cap = cap; this.sp = spacing;
    this.x = new Float32Array(cap); this.d = new Float32Array(cap); this.y = new Float32Array(cap);
    this.s = new Float32Array(cap); this.ph = new Float32Array(cap);
    this.n = 0; this.count = 0; this.cx = 0; this.cd = 0; this.k = 1; this.kd = 1;
    this.run = 0; this.cheer = 0;
  }
  spawn(x, d, s = 0) {
    if (this.n >= this.cap) return -1;
    const i = this.n++;
    this.x[i] = x; this.d[i] = d; this.y[i] = 0; this.s[i] = s; this.ph[i] = Math.random() * 6.283;
    return i;
  }
  removeAt(i) {
    const l = --this.n;
    if (i !== l) { this.x[i] = this.x[l]; this.d[i] = this.d[l]; this.y[i] = this.y[l]; this.s[i] = this.s[l]; this.ph[i] = this.ph[l]; }
  }
  rawR() { return this.sp * Math.sqrt(Math.max(1, this.n)); }
  R() { return this.rawR() * this.k; }
  fit(hw) { const R = this.rawR(); this.k = Math.min(1, (hw - 0.35) / R); this.kd = Math.min(1, Math.sqrt(this.k) * 1.08); }
  /** Bring the drawn runners in line with the count: new ones pop in around (sx, sd), extra ones leave from the outside. */
  refill(sx = this.cx, sd = this.cd, spread = 0.5) {
    const want = Math.min(Math.max(0, this.count), this.cap);
    while (this.n < want) this.spawn(sx + rnd(-spread, spread), sd + rnd(-spread, spread));
    const gone = [];
    while (this.n > want) { const i = this.n - 1; gone.push(this.x[i], this.d[i]); this.n--; }
    return gone;
  }
  step(dt, vd, hw, t) {
    this.fit(hw);
    const a = 1 - Math.exp(-dt * 7.5), k = this.sp * this.k, kd = this.sp * this.kd;
    for (let i = 0; i < this.n; i++) {
      const tx = this.cx + FX[i] * k + Math.sin(t * 1.7 + this.ph[i]) * 0.025;
      const td = this.cd + FZ[i] * kd;
      this.d[i] += vd * dt;
      this.x[i] += (tx - this.x[i]) * a;
      this.d[i] += (td - this.d[i]) * a;
      if (this.s[i] < 1) this.s[i] = Math.min(1, this.s[i] + dt * 3.2);
    }
  }
}

const P = new Crowd(MAXV);
let enemies = [], recruits = [], hazards = [], gates = [], blocks = [], sitters = [], corpses = [];

// ======================= shared materials & textures =======================
const FONT = '"Lilita One", "Arial Black", system-ui, sans-serif';
function textTex(text, { w = 256, h = 128, size = 92, fg = '#ffffff', stroke = 'rgba(10,20,60,.35)', sw = 0.16 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = size; while (g.measureText(text).width > w * 0.9 && fs > 20) { fs -= 4; g.font = `${fs}px ${FONT}`; }
  g.lineJoin = 'round'; g.lineWidth = fs * sw; g.strokeStyle = stroke;
  g.strokeText(text, w / 2, h / 2 + fs * 0.06);
  g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + fs * 0.06);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
function stripeTex(a, b, n = 6, diag = true) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b;
  const w = 128 / n;
  for (let i = -n; i < n * 2; i += 2) {
    g.beginPath();
    if (diag) { g.moveTo(i * w, 0); g.lineTo(i * w + w, 0); g.lineTo(i * w + w + 128, 128); g.lineTo(i * w + 128, 128); }
    else { g.rect(i * w, 0, w, 128); }
    g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function trackTex(th) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = th.track[0]; g.fillRect(0, 0, 512, 512);
  // soft chevrons pointing forward
  g.fillStyle = th.track[1];
  for (let k = 0; k < 2; k++) {
    const y = k * 256 + 40;
    g.beginPath();
    g.moveTo(40, y + 150); g.lineTo(256, y + 40); g.lineTo(472, y + 150); g.lineTo(472, y + 200); g.lineTo(256, y + 90); g.lineTo(40, y + 200);
    g.closePath(); g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1;
  }
  // lane edges
  g.fillStyle = th.track[1];
  g.fillRect(0, 0, 14, 512); g.fillRect(498, 0, 14, 512);
  g.globalAlpha = 0.5; g.fillRect(22, 0, 5, 512); g.fillRect(485, 0, 5, 512); g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// ======================= level world =======================
let world = new THREE.Group();
scene.add(world);
const disposeWorld = () => {
  world.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) for (const m of [].concat(o.material)) { if (m.map) m.map.dispose(); m.dispose(); }
  });
  scene.remove(world); world = new THREE.Group(); scene.add(world);
};
const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5, metalness: 0.05 }, o));
const mesh = (geo, mat, x = 0, y = 0, d = 0, parent = world) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, -d); parent.add(m); return m; };
const shadow = (m, cast = true, recv = false) => { m.castShadow = cast; m.receiveShadow = recv; return m; };

let L = null, TH = null, LI = 0;
let bossD = 0, castleD = 0, stairsD = 0, endD = 0;
let stairs = [], chest = null, portcullis = null, lampMesh = null, fortFade = [];

function applyTheme(th) {
  sky.material.uniforms.uTop.value.set(th.sky[0]);
  sky.material.uniforms.uHor.value.set(th.sky[1]);
  sky.material.uniforms.uSun.value.set(th.sun);
  scene.fog.color.set(th.fog);
  scene.background = new THREE.Color(th.fog);
  waterMat.uniforms.uDeep.value.set(th.water[0]);
  waterMat.uniforms.uShallow.value.set(th.water[1]);
  waterMat.uniforms.uFoam.value.set(th.water[2]);
  waterMat.uniforms.uGlow.value = th.dark ? 1 : 0;
  hemi.color.set(th.hemi[0]); hemi.groundColor.set(th.hemi[1]); hemi.intensity = th.hemi[2];
  sun.color.set(th.sun); sun.intensity = th.sunI;
  document.documentElement.style.setProperty('--accent', th.accent);
  document.documentElement.style.setProperty('--sky0', th.sky[0]);
  document.documentElement.style.setProperty('--sky1', th.sky[1]);
}

function buildTrack() {
  const len = endD + 22, d0 = -16;
  const top = new THREE.MeshStandardMaterial({ map: trackTex(TH), roughness: 0.55 });
  top.map.repeat.set(1, len / (2 * HW + 0.6));
  const plane = mesh(new THREE.PlaneGeometry(2 * HW + 0.6, len), top, 0, 0, d0 + len / 2);
  plane.rotation.x = -Math.PI / 2; plane.receiveShadow = true;
  const slab = mesh(new THREE.BoxGeometry(2 * HW + 0.6, 1.6, len), std(TH.track[2], { roughness: 0.6 }), 0, -0.802, d0 + len / 2);
  slab.receiveShadow = true;
  // curbs and the glow strip under them
  const curbG = new THREE.BoxGeometry(0.34, 0.24, len), curbM = std(TH.curb, { roughness: 0.25 });
  const stripM = new THREE.MeshBasicMaterial({ color: TH.accent });
  for (const s of [-1, 1]) {
    shadow(mesh(curbG, curbM, s * (HW + 0.22), 0.1, d0 + len / 2), true, true);
    mesh(new THREE.BoxGeometry(0.08, 0.1, len), stripM, s * (HW + 0.42), -0.06, d0 + len / 2);
  }
  // lamps along the curbs
  const lampN = Math.floor(len / 7) * 2;
  lampMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: TH.lamp }), lampN);
  let k = 0;
  for (let d = d0 + 3; d < d0 + len - 2 && k < lampN; d += 7) for (const s of [-1, 1]) {
    _m.makeTranslation(s * (HW + 0.22), 0.27, -d); lampMesh.setMatrixAt(k++, _m);
  }
  lampMesh.count = k; world.add(lampMesh);
  // start line: chequered band
  const c = document.createElement('canvas'); c.width = 256; c.height = 32;
  const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#1f2440' : '#ffffff'; g.fillRect(i * 16, j * 16, 16, 16); }
  const st = new THREE.CanvasTexture(c); st.colorSpace = THREE.SRGBColorSpace;
  const sl = mesh(new THREE.PlaneGeometry(2 * HW, 0.6), new THREE.MeshStandardMaterial({ map: st, roughness: 0.6 }), 0, 0.012, -2.5);
  sl.rotation.x = -Math.PI / 2; sl.receiveShadow = true;
}

// ---------- gates ----------
function gatePanel(parent, x, w, op, v) {
  const col = isGood(op) ? GOOD : BAD;
  const glassMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, transparent: true, opacity: 0.55, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const glass = mesh(new THREE.BoxGeometry(w - 0.16, 2.2, 0.06), glassMat, x, 1.18, 0, parent);
  const barMat = std(col, { emissive: col, emissiveIntensity: 0.25, roughness: 0.3 });
  mesh(new THREE.BoxGeometry(w - 0.1, 0.3, 0.24), barMat, x, 2.36, 0, parent).castShadow = true;
  const lw = Math.min(w * 0.86, 2.9);
  const label = mesh(new THREE.PlaneGeometry(lw, lw / 2), new THREE.MeshBasicMaterial({ map: textTex(opText(op, v), { size: 100, stroke: isGood(op) ? '#0b4f9c' : '#9c0b34', sw: 0.2 }), transparent: true, depthWrite: false }), x, 1.3, -0.06, parent);
  label.renderOrder = 2;
  return { op, v, glass, glassMat, label };
}
function gatePost(parent, x) {
  const m = mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.55, 14), std('#ffffff', { roughness: 0.3 }), x, 1.27, 0, parent);
  m.castShadow = true;
  mesh(new THREE.SphereGeometry(0.2, 14, 10), std(TH.accent, { roughness: 0.3 }), x, 2.62, 0, parent).castShadow = true;
}
function buildGate(it) {
  const g = new THREE.Group(); g.position.z = -it.z; world.add(g);
  const m = it.opts.length, w = (2 * HW) / m;
  const panels = it.opts.map((o, i) => Object.assign(gatePanel(g, -HW + i * w + w / 2, w, o[0], o[1]), { x0: -HW + i * w, x1: -HW + (i + 1) * w }));
  for (let i = 0; i <= m; i++) gatePost(g, -HW + i * w);
  gates.push({ d: it.z, g, panels, done: false, t: 0 });
}
function buildSlide(it) {
  const g = new THREE.Group(); g.position.z = -it.z; world.add(g);
  const inner = new THREE.Group(); g.add(inner);
  const p = gatePanel(inner, 0, it.w, it.op[0], it.op[1]);
  gatePost(inner, -it.w / 2); gatePost(inner, it.w / 2);
  // guide rail across the track
  mesh(new THREE.BoxGeometry(2 * HW, 0.05, 0.3), std('#9aa3b8', { roughness: 0.4, metalness: 0.4 }), 0, 0.03, 0, g).receiveShadow = true;
  gates.push({ d: it.z, g, inner, panels: [Object.assign(p, { x0: 0, x1: 0 })], slide: true, w: it.w, sp: it.sp, x: 0, done: false, t: 0 });
}

// ---------- hazards ----------
const darkMetal = () => std('#3b4256', { roughness: 0.35, metalness: 0.6 });
function buildSpin(it) {
  const g = new THREE.Group(); g.position.set(it.x, 0, -it.z); world.add(g);
  shadow(mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.9, 18), darkMetal(), 0, 0.45, 0, g));
  mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.08, 24), std('#ffcc33', { roughness: 0.4 }), 0, 0.04, 0, g).receiveShadow = true;
  const bar = new THREE.Group(); bar.position.y = 0.42; g.add(bar);
  const tex = stripeTex('#ffffff', '#ff3b55', 8); tex.repeat.set(it.len / 1.2, 1);
  shadow(mesh(new THREE.BoxGeometry(it.len, 0.24, 0.24), std('#ffffff', { map: tex, roughness: 0.35 }), 0, 0, 0, bar));
  for (const s of [-1, 1]) shadow(mesh(new THREE.SphereGeometry(0.2, 14, 10), std('#ff3b55', { roughness: 0.3 }), s * it.len / 2, 0, 0, bar));
  mesh(new THREE.SphereGeometry(0.24, 14, 10), std('#ffcc33', { roughness: 0.3, metalness: 0.3 }), 0, 0.5, 0, g);
  const h = { d: it.z, ang: 0, update(t) { this.ang = t * it.w; bar.rotation.y = this.ang; },
    hit(x, d) {
      const c = Math.cos(this.ang), s = Math.sin(this.ang), px = x - it.x, pd = d - it.z;
      if (px * px + pd * pd < 0.42 * 0.42) return true;
      const pr = clamp(px * c + pd * s, -it.len / 2, it.len / 2), dx = px - pr * c, dd = pd - pr * s;
      return dx * dx + dd * dd < 0.27 * 0.27;
    },
    fling(x, d) { const px = x - it.x, pd = d - it.z, w = Math.sign(it.w) * 7; return [-pd * w * 0.6, px * w * 0.6]; } };
  hazards.push(h);
}
function buildSaw(it) {
  const g = new THREE.Group(); g.position.z = -it.z; world.add(g);
  mesh(new THREE.BoxGeometry(it.x1 - it.x0 + 2 * it.r, 0.04, 0.34), std('#262b3a', { roughness: 0.8 }), (it.x0 + it.x1) / 2, 0.02, 0, g);
  const blade = new THREE.Group(); g.add(blade);
  const spin = new THREE.Group(); blade.add(spin); spin.position.y = it.r * 0.55;
  const disc = mesh(new THREE.CylinderGeometry(it.r, it.r, 0.07, 32), std('#d9dee8', { roughness: 0.2, metalness: 0.85 }), 0, 0, 0, spin);
  disc.rotation.x = Math.PI / 2; disc.castShadow = true;
  const hub = mesh(new THREE.CylinderGeometry(it.r * 0.32, it.r * 0.32, 0.12, 18), std('#ff3b55', { roughness: 0.35 }), 0, 0, 0, spin);
  hub.rotation.x = Math.PI / 2;
  const teethG = new THREE.ConeGeometry(0.09, 0.22, 4), teethM = std('#c3c9d6', { roughness: 0.2, metalness: 0.85 });
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, tm = mesh(teethG, teethM, Math.cos(a) * (it.r + 0.06), Math.sin(a) * (it.r + 0.06), 0, spin);
    tm.rotation.z = a - Math.PI / 2;
  }
  const mid = (it.x0 + it.x1) / 2, half = (it.x1 - it.x0) / 2;
  const h = { d: it.z, sx: mid, update(t) { this.sx = mid + Math.sin(t * it.sp + it.ph) * half; blade.position.x = this.sx; spin.rotation.z = -t * 14; },
    hit(x, d) { return Math.abs(d - it.z) < 0.32 && Math.abs(x - this.sx) < it.r * 0.92; },
    fling(x) { return [Math.sign(x - this.sx || 1) * 6, rnd(-2, 2)]; } };
  hazards.push(h);
}
function buildSpikes(it) {
  const g = new THREE.Group(); g.position.z = -it.z; world.add(g);
  const w = it.x1 - it.x0, mx = (it.x0 + it.x1) / 2;
  const plateM = std('#59607a', { roughness: 0.4, metalness: 0.5, emissive: '#ff2a3d', emissiveIntensity: 0 });
  mesh(new THREE.BoxGeometry(w, 0.06, it.depth), plateM, mx, 0.03, 0, g).receiveShadow = true;
  const cols = Math.max(2, Math.round(w / 0.5)), rows = Math.max(2, Math.round(it.depth / 0.5));
  const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(0.13, 0.55, 8), std('#e6eaf2', { roughness: 0.2, metalness: 0.8 }), cols * rows);
  let k = 0;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    _m.makeTranslation(it.x0 + (i + 0.5) * (w / cols), 0.28, (j + 0.5) * (it.depth / rows) - it.depth / 2); cone.setMatrixAt(k++, _m);
  }
  cone.castShadow = true; g.add(cone);
  const h = { d: it.z, y: -0.6, update(t, dt) {
      const p = ((t / it.period + it.ph) % 1 + 1) % 1, up = p < 0.45;
      this.y = damp(this.y, up ? 0 : -0.62, up ? 30 : 8, dt || 0.016);
      cone.position.y = this.y;
      plateM.emissiveIntensity = p > 0.78 ? 0.5 + 0.5 * Math.sin(t * 40) : up ? 0.25 : 0;
    },
    hit(x, d) { return this.y > -0.22 && x > it.x0 && x < it.x1 && Math.abs(d - it.z) < it.depth / 2; },
    fling() { return [rnd(-2, 2), rnd(-1, 1)]; } };
  hazards.push(h);
}
function buildHammer(it) {
  const g = new THREE.Group(); g.position.z = -it.z; world.add(g);
  const frame = std('#f3f4fa', { roughness: 0.35 }), H = 4.8, Lm = 4.05;
  for (const s of [-1, 1]) shadow(mesh(new THREE.BoxGeometry(0.4, H + 0.4, 0.4), frame, s * (HW + 0.75), (H + 0.4) / 2, 0, g));
  shadow(mesh(new THREE.BoxGeometry(2 * HW + 1.9, 0.45, 0.5), frame, 0, H + 0.2, 0, g));
  const piv = new THREE.Group(); piv.position.set(it.x, H, 0); g.add(piv);
  shadow(mesh(new THREE.BoxGeometry(0.16, Lm, 0.16), darkMetal(), 0, -Lm / 2, 0, piv));
  const tex = stripeTex('#ff3b55', '#ffffff', 4, false); tex.repeat.set(1, 1);
  const head = mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.5, 24), std('#ffffff', { map: tex, roughness: 0.35 }), 0, -Lm, 0, piv);
  head.rotation.x = Math.PI / 2; head.castShadow = true;
  for (const s of [-1, 1]) { const cap = mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 24), darkMetal(), 0, -Lm, s * 0.78, piv); cap.rotation.x = Math.PI / 2; }
  const h = { d: it.z, hx: it.x, hy: 1, vx: 0, update(t) {
      const a = Math.sin(t * it.w + it.ph) * it.amp; piv.rotation.z = a;
      const nx = it.x + Lm * Math.sin(a); this.vx = nx - this.hx; this.hx = nx; this.hy = H - Lm * Math.cos(a);
    },
    hit(x, d) { return this.hy < 1.15 && Math.abs(x - this.hx) < 0.72 && Math.abs(d - it.z) < 0.85; },
    fling() { return [Math.sign(this.vx || 1) * 11, rnd(-1, 1)]; } };
  hazards.push(h);
}
function buildBlock(it) {
  const tex = stripeTex(TH.accent, '#ffffff', 6); tex.repeat.set(it.w / 1.2, 1);
  const m = mesh(new THREE.BoxGeometry(it.w, 1.3, it.depth), [std(TH.accent), std(TH.accent), std('#ffffff'), std(TH.accent), std('#ffffff', { map: tex }), std('#ffffff', { map: tex })], it.x, 0.65, it.z);
  shadow(m, true, true);
  blocks.push({ x0: it.x - it.w / 2, x1: it.x + it.w / 2, d0: it.z - it.depth / 2, d1: it.z + it.depth / 2 });
}

// ---------- crowds on the track ----------
function placeFormation(c, x, d, n) {
  c.cx = x; c.cd = d; c.count = n;
  const vis = Math.min(n, c.cap);
  c.fit(HW + 1);
  for (let i = 0; i < vis; i++) { const j = c.spawn(x + FX[i] * c.sp * c.k, d + FZ[i] * c.sp * c.kd, 1); if (j < 0) break; }
}
const BUB = $('labels');
function bubble(cls) { const b = document.createElement('div'); b.className = 'bub ' + cls; b.innerHTML = '<span></span>'; BUB.appendChild(b); return b; }
function buildEnemy(it, boss = false) {
  const c = new Crowd(EMAXV, boss ? 0.37 : SP);
  placeFormation(c, it.x, it.z, it.n);
  c.run = 0.12;
  enemies.push({ c, boss, alive: true, el: bubble('enemy' + (boss ? ' boss' : '')), shown: -1 });
}
function buildRecruit(it) {
  const c = new Crowd(40, 0.62);
  placeFormation(c, it.x, it.z, it.n);
  c.cheer = 1;
  recruits.push({ c, el: bubble('neutral'), shown: -1 });
}

// ---------- the fort and the steps ----------
function buildCastle() {
  const stone = std(TH.dark ? '#4a4060' : '#f1eefb', { roughness: 0.75 });
  const stone2 = std(TH.dark ? '#3a3250' : '#dcd6f2', { roughness: 0.8 });
  const roof = std(ENEMY, { roughness: 0.45 });
  const g = new THREE.Group(); g.position.z = -castleD; world.add(g);
  for (const s of [-1, 1]) {
    const tx = s * (HW + 1.25);
    shadow(mesh(new THREE.CylinderGeometry(1.25, 1.45, 7, 12), stone, tx, 3.5, 0, g), true, true);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      shadow(mesh(new THREE.BoxGeometry(0.42, 0.5, 0.42), stone2, tx + Math.cos(a) * 1.15, 7.2, Math.sin(a) * 1.15, g));
    }
    shadow(mesh(new THREE.ConeGeometry(1.55, 2.4, 12), roof, tx, 8.6, 0, g));
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), std('#ffffff'), tx, 10.4, 0, g);
    const flag = mesh(new THREE.PlaneGeometry(0.9, 0.55), std(ENEMY, { side: THREE.DoubleSide, roughness: 0.6 }), tx + 0.47, 10.85, 0, g);
    flag.userData.flag = true;
    // side walls running out over the water
    shadow(mesh(new THREE.BoxGeometry(6, 3.6, 1), stone2, s * (HW + 5.2), 1.4, 0, g));
  }
  // wall over the gateway, with battlements; it fades out while the camera passes under it
  const wallM = stone.clone(), wall2M = stone2.clone();
  wallM.transparent = wall2M.transparent = true;
  fortFade = [wallM, wall2M];
  shadow(mesh(new THREE.BoxGeometry(2 * HW + 0.4, 2.6, 1.3), wallM, 0, 5.2, 0, g), true, true);
  for (let k = 0; k < 9; k++) shadow(mesh(new THREE.BoxGeometry(0.55, 0.5, 1.3), wall2M, -HW + 0.5 + k * ((2 * HW - 1) / 8), 6.75, 0, g));
  // banner over the arch
  const banM = new THREE.MeshBasicMaterial({ map: textTex('FORT', { size: 84, fg: '#ffffff', stroke: ENEMY, sw: 0.22 }), transparent: true });
  fortFade.push(banM);
  mesh(new THREE.PlaneGeometry(3.2, 1.2), banM, 0, 5.2, 0.66, g);
  // portcullis: sinks into the track once the boss crowd is beaten
  portcullis = new THREE.Group(); g.add(portcullis);
  const bar = darkMetal();
  for (let x = -HW + 0.3; x <= HW - 0.2; x += 0.6) shadow(mesh(new THREE.BoxGeometry(0.12, 3.9, 0.12), bar, x, 1.95, 0, portcullis));
  for (const y of [0.9, 2.0, 3.1]) mesh(new THREE.BoxGeometry(2 * HW, 0.1, 0.1), bar, 0, y, 0, portcullis);
}
const STEP_COLS = ['#ff5a6e', '#ff7f50', '#ffa53a', '#ffd23a', '#b7e33a', '#4fd67a', '#2fd4c4', '#38a8ff', '#6f7bff', '#b06bff'];
function buildStairs() {
  stairs = [];
  for (let s = 0; s < STEPS; s++) {
    const h = (s + 1) * STEP_H, col = STEP_COLS[s];
    const mat = std(col, { roughness: 0.4, emissive: col, emissiveIntensity: 0 });
    const m = mesh(new THREE.BoxGeometry(2 * HW + 0.6, h, STEP_D), mat, 0, h / 2, stairsD + s * STEP_D + STEP_D / 2);
    m.receiveShadow = true; m.castShadow = true;
    const lab = mesh(new THREE.PlaneGeometry(4, 1.6), new THREE.MeshBasicMaterial({ map: textTex('×' + (s + 1), { size: 100, stroke: 'rgba(0,0,0,.28)' }), transparent: true, depthWrite: false }), 0, h + 0.012, stairsD + s * STEP_D + STEP_D / 2);
    lab.rotation.x = -Math.PI / 2;
    stairs.push({ mat, col: new THREE.Color(col), flash: 0 });
  }
  // the summit with a treasure chest
  const topH = STEPS * STEP_H, topD = stairsD + STEPS * STEP_D;
  const plat = mesh(new THREE.BoxGeometry(2 * HW + 0.6, topH, 7), std('#ffe08a', { roughness: 0.35, metalness: 0.2 }), 0, topH / 2, topD + 3.5);
  plat.receiveShadow = true;
  chest = new THREE.Group(); chest.position.set(0, topH, -(topD + 4)); world.add(chest);
  const wood = std('#b8672e', { roughness: 0.6 }), gold = std('#ffcc33', { roughness: 0.25, metalness: 0.8 });
  shadow(mesh(new THREE.BoxGeometry(1.8, 0.9, 1.1), wood, 0, 0.45, 0, chest));
  shadow(mesh(new THREE.BoxGeometry(1.84, 0.14, 1.14), gold, 0, 0.82, 0, chest));
  const lid = new THREE.Group(); lid.position.set(0, 0.9, 0.55); chest.add(lid);
  const lidM = mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.8, 16, 1, false, 0, Math.PI), wood, 0, 0, -0.55, lid);
  lidM.rotation.z = Math.PI / 2; lidM.rotation.y = Math.PI / 2; lidM.castShadow = true;
  chest.userData.lid = lid;
  mesh(new THREE.SphereGeometry(0.5, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0 }), 0, 0.9, 0, chest).userData.glow = true;
}

// ---------- scenery ----------
function prop(type, x, d, s) {
  const g = new THREE.Group(); g.position.set(x, WATER_Y, -d); g.scale.setScalar(s); g.rotation.y = rnd(0, 6.28); world.add(g);
  const sand = std(TH.sand, { roughness: 0.9 }), leaf = std(TH.leaf, { roughness: 0.6, flatShading: true });
  if (type === 'palm' || type === 'coral') {
    mesh(new THREE.CylinderGeometry(2.4, 3, 0.9, 10), sand, 0, 0.2, 0, g);
    if (type === 'palm') {
      const trunk = std('#a8743f', { roughness: 0.8 });
      let px = 0, py = 0.6;
      for (let k = 0; k < 5; k++) { mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.75, 7), trunk, px, py + 0.37, 0, g).rotation.z = -0.12 * k; px += 0.09 * k; py += 0.72; }
      for (let k = 0; k < 6; k++) {
        const lf = mesh(new THREE.ConeGeometry(0.45, 2.4, 4), leaf, px, py + 0.1, 0, g);
        lf.rotation.set(0, (k / 6) * 6.28, 0); lf.rotateX(1.9); lf.scale.set(1, 1, 0.25); lf.translateY(-1.1);
      }
      mesh(new THREE.SphereGeometry(0.22, 8, 6), std('#6b4a2a'), px, py - 0.1, 0.2, g);
    } else {
      for (let k = 0; k < 5; k++) {
        const br = mesh(new THREE.CylinderGeometry(0.12, 0.22, rnd(1.2, 2.4), 7), leaf, rnd(-1.2, 1.2), 1.2, rnd(-1.2, 1.2), g);
        br.rotation.set(rnd(-0.5, 0.5), 0, rnd(-0.5, 0.5));
        mesh(new THREE.SphereGeometry(0.22, 8, 6), leaf, br.position.x, 2.2, br.position.z, g);
      }
      mesh(new THREE.DodecahedronGeometry(0.9, 0), std('#ffb38a', { flatShading: true, roughness: 0.8 }), 1.2, 0.8, -0.6, g);
    }
  } else if (type === 'candy') {
    mesh(new THREE.CylinderGeometry(2.2, 2.6, 0.8, 16), std(TH.sand, { roughness: 0.4 }), 0, 0.2, 0, g);
    const stick = std('#ffffff', { roughness: 0.3 });
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.2, 8), stick, 0, 2.1, 0, g);
    const tex = stripeTex(['#ff5fa8', '#7be0c0', '#ffd23a', '#a78bfa'][(Math.random() * 4) | 0], '#ffffff', 6);
    const pop = mesh(new THREE.CylinderGeometry(1, 1, 0.3, 28), std('#ffffff', { map: tex, roughness: 0.25 }), 0, 3.8, 0, g); pop.rotation.x = Math.PI / 2;
    for (let k = 0; k < 3; k++) mesh(new THREE.SphereGeometry(rnd(0.35, 0.6), 14, 10, 0, 6.29, 0, 1.6), std(['#ff7ab8', '#7be0c0', '#ffd23a'][k], { roughness: 0.2 }), rnd(-1.4, 1.4), 0.55, rnd(-1.4, 1.4), g);
  } else if (type === 'ice') {
    const ice = std('#f3fbff', { roughness: 0.15, flatShading: true }), ice2 = std('#bfe6ff', { roughness: 0.15, flatShading: true });
    const b = mesh(new THREE.IcosahedronGeometry(2.2, 0), ice, 0, 0.6, 0, g); b.scale.set(1, rnd(0.8, 1.6), 1);
    mesh(new THREE.IcosahedronGeometry(1.2, 0), ice2, 1.6, 0.2, 0.6, g);
  } else if (type === 'rock') {
    const rock = std('#2a2238', { flatShading: true, roughness: 0.9 });
    const b = mesh(new THREE.DodecahedronGeometry(2.1, 0), rock, 0, 0.7, 0, g); b.scale.set(1, rnd(0.7, 1.5), 1);
    mesh(new THREE.DodecahedronGeometry(0.9, 0), std('#ff6a1a', { emissive: '#ff4a0a', emissiveIntensity: 1.2, flatShading: true }), 1.1, 1.1, 0.8, g);
  }
}
function buildScenery() {
  const type = TH.props;
  let d = -10;
  while (d < endD + 40) {
    for (const s of [-1, 1]) if (Math.random() < 0.75) prop(type, s * rnd(13, 36), d + rnd(-6, 6), rnd(0.8, 1.5));
    d += rnd(16, 26);
  }
  // a few big islands on the horizon
  for (let k = 0; k < 6; k++) prop(type, (k % 2 ? 1 : -1) * rnd(45, 80), rnd(0, endD + 80), rnd(2.2, 3.5));
  // clouds
  const cm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, fog: false, transparent: true, opacity: TH.dark ? 0.35 : 0.92 });
  const cg = new THREE.SphereGeometry(1, 12, 8);
  for (let k = 0; k < 12; k++) {
    const g = new THREE.Group(); g.position.set(rnd(-140, 140), rnd(30, 55), -rnd(60, endD + 220)); world.add(g);
    for (let j = 0; j < 5; j++) { const c = mesh(cg, cm, j * 3 - 6 + rnd(-1, 1), rnd(0, 1.5), rnd(-1, 1), g); c.scale.setScalar(rnd(3, 5.5)); }
    g.scale.set(1, 0.5, 0.7);
  }
}

// ======================= game state =======================
let state = 'menu', paused = false;
let T = 0;               // level clock (drives hazards)
let tx = 0;              // steering target
let mult = 0, nextStep = 0, stairY = 0;
let clash = null, clashAcc = 0;
let shake = 0, slow = 1;
let runMs = 0, maxCount = 0;
let winTimer = 0, failTimer = 0, finishMult = 0;
const keys = { l: false, r: false };

function loadLevel(i) {
  LI = clamp(i, 0, TOTAL - 1);
  L = LEVELS[LI]; TH = THEMES[L.theme];
  prog.last = LI + 1; save();
  disposeWorld();
  enemies.forEach((e) => e.el.remove()); recruits.forEach((r) => r.el.remove());
  enemies = []; recruits = []; hazards = []; gates = []; blocks = []; sitters = []; corpses = []; parts.length = 0;
  applyTheme(TH);
  const lastZ = Math.max(...L.items.map((it) => it.z));
  bossD = lastZ + 26; castleD = bossD + 10; stairsD = castleD + 7; endD = stairsD + STEPS * STEP_D + 7;
  buildTrack();
  for (const it of L.items) {
    ({ gate: buildGate, slide: buildSlide, spin: buildSpin, saw: buildSaw, spikes: buildSpikes, hammer: buildHammer, block: buildBlock, enemy: buildEnemy, recruit: buildRecruit })[it.t](it);
  }
  buildEnemy({ x: 0, z: bossD, n: L.boss }, true);
  buildCastle(); buildStairs(); buildScenery();
  // your crowd at the start line
  P.n = 0; P.count = 0; P.cx = 0; P.cd = 0; P.run = 0; P.cheer = 0; tx = 0;
  P.count = L.start; P.refill(0, 0, 0.2);
  for (let i = 0; i < P.n; i++) P.s[i] = 1;
  T = 0; mult = 0; nextStep = 0; stairY = 0; clash = null; clashAcc = 0; shake = 0; slow = 1; runMs = 0; maxCount = L.start;
  state = 'menu'; paused = false;
  for (const h of hazards) h.update(0, 0.016);
  snapCamera();
  updateHud(true);
  showMenu(true);
  if (window.GS) GS.level(LI + 1);
}

function setCount(c, sx, sd) {
  c = Math.max(0, Math.min(99999, Math.round(c)));
  const before = P.count;
  P.count = c;
  const gone = P.refill(sx ?? P.cx, sd ?? P.cd, Math.max(0.4, P.R() * 0.6));
  for (let k = 0; k < gone.length; k += 2) emit(gone[k], 0.5, gone[k + 1], 2, C_YOU, { speed: 2, up: 3, size: 0.06, life: 0.5 });
  maxCount = Math.max(maxCount, c);
  bumpBubble(c > before);
}
function killRunner(i, vx = 0, vd = 0) {
  const x = P.x[i], d = P.d[i], y = P.y[i], ph = P.ph[i];
  P.removeAt(i); P.count = Math.max(0, P.count - 1);
  if (corpses.length < 110) corpses.push({ x, y, d, vx: vx + rnd(-1.5, 1.5), vy: rnd(4.5, 8), vd: vd + rnd(-1, 2.5), rx: 0, rz: 0, wx: rnd(-10, 10), wz: rnd(-10, 10), life: 1.8, ph, col: youCol(ph) });
  emit(x, y + 0.5, d, 3, youCol(ph), { speed: 2.5, up: 4, size: 0.07, life: 0.55 });
  sfx.hit();
  shake = Math.min(0.35, shake + 0.05);
}

function start() {
  if (state !== 'menu') return;
  A(); sfx.whoosh();
  state = 'run'; P.run = 1;
  showMenu(false);
  pop('GO!', 'go');
  toast(L.tip, 3200);
  prog.plays = (prog.plays || 0) + 1; save();
  buzz(12);
}

function passGate(g) {
  g.done = true; g.t = 0;
  let ch = null;
  if (g.slide) { if (Math.abs(P.cx - g.x) < g.w / 2 + 0.25) ch = g.panels[0]; }
  else ch = g.panels.find((p) => P.cx >= p.x0 && P.cx < p.x1) || (P.cx < 0 ? g.panels[0] : g.panels[g.panels.length - 1]);
  if (!ch) { sfx.whoosh(); return; }
  g.chosen = ch;
  const before = P.count, after = Math.max(0, apply(before, ch.op, ch.v));
  const good = after >= before;
  setCount(after, P.cx, P.cd + 0.6);
  if (good) { sfx.good(); for (let k = 0; k < Math.min(60, (after - before)); k++) sfx.pop(); }
  else { sfx.bad(); buzz(25); }
  const col = good ? rgb('#ffe15a') : rgb('#ff5a7a');
  emit(P.cx, 1.4, g.d, 26, [col, rgb('#ffffff'), good ? rgb(GOOD) : col], { speed: 5, up: 5, size: 0.08, life: 0.9, flat: true, grav: 9 });
  pop(opText(ch.op, ch.v), good ? 'good' : 'bad');
  floatAt(P.cx, 2.2, P.cd, (good ? '+' : '−') + Math.abs(after - before), good ? 'good' : 'bad');
  if (after <= 0) fail();
}

function startClash(e) {
  clash = e; clashAcc = 0;
  e.c.run = 1; P.run = 1;
  if (e.boss) pop('Storm the fort!', 'boss');
  buzz(20);
}
function killFront(c, you) {
  if (c.count <= 0) return;
  if (c.count > c.n) { c.count--; return; }
  let bi = -1, bd = you ? -1e9 : 1e9;
  for (let i = 0; i < c.n; i++) { const d = c.d[i]; if (you ? d > bd : d < bd) { bd = d; bi = i; } }
  if (bi < 0) { c.count--; return; }
  const x = c.x[bi], d = c.d[bi], y = c.y[bi];
  emit(x, y + 0.55, d, 2, you ? youCol(c.ph[bi]) : C_ENEMY, { speed: 2.6, up: 3.5, size: 0.075, life: 0.5 });
  c.removeAt(bi); c.count--;
}
function stepClash(dt) {
  const e = clash, c = e.c;
  const rP = P.R(), rE = c.R();
  const dist = Math.hypot(c.cd - P.cd, c.cx - P.cx);
  const contact = (rP + rE) * 0.62 + 0.35;
  if (dist > contact) {
    c.cd -= 4 * dt; P.cd += 2.4 * dt;
    c.cx = damp(c.cx, P.cx, 3, dt);
  }
  if (dist < (rP + rE) * 0.95 + 0.6) {
    const rate = Math.max(18, Math.min(P.count, c.count) * 1.7);
    clashAcc += rate * dt;
    while (clashAcc >= 1 && P.count > 0 && c.count > 0) { clashAcc--; killFront(P, true); killFront(c, false); sfx.clash(); }
    shake = Math.min(0.22, shake + dt * 0.5);
  }
  if (c.count <= 0) {
    e.alive = false; clash = null; c.n = 0;
    sfx.crush(); buzz(30);
    P.refill();
    if (e.boss) { pop('Fort taken!', 'good'); }
    else floatAt(P.cx, 2.2, P.cd, 'Crushed!', 'good');
  }
  if (P.count <= 0) { e.c.run = 0; e.c.cheer = 1; fail(); }
}

function stepRecruits() {
  for (const r of recruits) {
    const c = r.c;
    if (!c.n || Math.abs(c.cd - P.cd) > P.R() + 4) continue;
    for (let j = c.n - 1; j >= 0; j--) {
      const x = c.x[j], d = c.d[j];
      for (let i = 0; i < P.n; i++) {
        const dx = P.x[i] - x, dd = P.d[i] - d;
        if (dx * dx + dd * dd < 0.36) {
          c.removeAt(j); c.count--;
          P.count++; maxCount = Math.max(maxCount, P.count);
          const k = P.spawn(x, d, 1);
          if (k >= 0) P.y[k] = 0;
          emit(x, 0.9, d, 6, [youCol(Math.random() * 6.28), rgb('#ffffff')], { speed: 1.6, up: 3, size: 0.06, life: 0.6 });
          sfx.join(); bumpBubble(true);
          break;
        }
      }
    }
  }
}

function stepY(d) {
  if (d < stairsD) return 0;
  return Math.min(STEPS, Math.floor((d - stairsD) / STEP_D) + 1) * STEP_H;
}
function startStairs() {
  state = 'stairs';
  pop('Climb!', 'go');
}
function payStep() {
  const s = nextStep, pay = Math.min(L.K, P.count);
  P.count -= pay; nextStep++; mult = s + 1;
  // the runners who stay behind stand on the step and cheer
  const show = Math.min(pay, 14), top = (s + 1) * STEP_H, dMid = stairsD + s * STEP_D + STEP_D / 2;
  for (let k = 0; k < show; k++) {
    const cols = Math.min(show, 7), row = Math.floor(k / 7), col = k % 7;
    const x = (col - (cols - 1) / 2) * 1.15 + (row ? 0.55 : 0);
    sitters.push({ x, y: top, d: dMid + (row ? 0.4 : -0.3), ph: rnd(0, 6.28), s: 0 });
  }
  // the drawn crowd shrinks from the back
  const want = Math.min(P.count, P.cap);
  while (P.n > want) {
    let bi = 0, bd = 1e9;
    for (let i = 0; i < P.n; i++) if (P.d[i] < bd) { bd = P.d[i]; bi = i; }
    P.removeAt(bi);
  }
  stairs[s].flash = 1;
  sfx.step(s);
  pop('×' + mult, 'mult');
  emit(0, top + 0.6, dMid, 24, [stairs[s].col.toArray(), rgb('#ffffff')], { speed: 5, up: 6, size: 0.08, life: 1, flat: true, grav: 8 });
  bumpBubble(false);
  if (P.count <= 0) finish(mult);
}
function finish(m) {
  if (state === 'win') return;
  state = 'win'; finishMult = m; winTimer = 0;
  P.run = 0; P.cheer = 1;
  const top = m >= STEPS && P.count > 0;
  if (top && chest) { chest.userData.open = true; }
  sfx.win(); buzz(40);
  const conf = [rgb('#ff5a6e'), rgb('#ffd23a'), rgb('#4fd67a'), rgb('#38a8ff'), rgb('#b06bff'), rgb('#ffffff')];
  for (let k = 0; k < 4; k++) emit(P.cx + rnd(-3, 3), stairY + 5, P.cd + rnd(-1, 3), 60, conf, { speed: 5, up: 7, size: 0.1, life: 2.4, flat: true, grav: 5 });
  // reward
  const coins = L.reward * m + (top ? Math.min(P.count, L.reward * 3) : 0);
  const stars = m >= L.stars[1] ? 3 : m >= L.stars[0] ? 2 : 1;
  const prevStars = prog.stars[LI + 1] || 0;
  prog.stars[LI + 1] = Math.max(prevStars, stars);
  prog.best[LI + 1] = Math.max(prog.best[LI + 1] || 0, m);
  const wasUnlocked = prog.unlocked;
  prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, LI + 2));
  prog.coins += coins;
  save();
  if (window.GS) GS.win(stars, { ms: Math.round(runMs) });
  endData = { win: true, m, coins, stars, top, newLevel: prog.unlocked > wasUnlocked };
}
function fail() {
  if (state === 'fail' || state === 'win') return;
  state = 'fail'; failTimer = 0; slow = 0.35;
  sfx.fail(); buzz([30, 40, 30]);
  if (window.GS) GS.fail('wiped');
  endData = { win: false, pct: clamp(Math.round((P.cd / stairsD) * 100), 1, 99) };
}
let endData = null;

// ======================= camera =======================
let W = 1, H = 1, zoom = 1;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
function resize() {
  const r = canvas.parentElement.getBoundingClientRect();
  W = Math.max(1, r.width); H = Math.max(1, r.height);
  renderer.setSize(W, H, false);
  const a = W / H, want = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(31)) / a);
  const v = clamp(want, THREE.MathUtils.degToRad(48), THREE.MathUtils.degToRad(68));
  camera.fov = THREE.MathUtils.radToDeg(v); camera.aspect = a; camera.updateProjectionMatrix();
  zoom = Math.max(1.5, Math.tan(THREE.MathUtils.degToRad(31)) / (Math.tan(v / 2) * a));
}
function camGoal(out, look) {
  const R = P.n ? P.R() : 1;
  if (state === 'win') {
    const sy = stairY;
    out.set(P.cx + 6.5 * zoom, sy + 4.2 + R * 0.5, -(P.cd - 6.5 * zoom));
    look.set(P.cx * 0.3, sy + 0.6, -(P.cd + 1.5));
    return;
  }
  const back = (5.6 + R * 1.15) * zoom, up = (5.0 + R * 1.05) * zoom;
  const swayX = state === 'menu' ? Math.sin(performance.now() / 2600) * 1.2 : 0;
  out.set(P.cx * 0.45 + swayX, stairY + up, -(P.cd - back));
  look.set(P.cx * 0.6, stairY + 0.4, -(P.cd + 5.5));
}
function snapCamera() { camGoal(camPos, camLook); camera.position.copy(camPos); camera.lookAt(camLook); }
const _v = new THREE.Vector3(), _gp = new THREE.Vector3(), _gl = new THREE.Vector3();
function updateCamera(dt) {
  camGoal(_gp, _gl);
  const k = state === 'win' ? 1.8 : 5;
  camPos.x = damp(camPos.x, _gp.x, k, dt); camPos.y = damp(camPos.y, _gp.y, k * 0.8, dt); camPos.z = damp(camPos.z, _gp.z, k * 1.6, dt);
  camLook.x = damp(camLook.x, _gl.x, k, dt); camLook.y = damp(camLook.y, _gl.y, k, dt); camLook.z = damp(camLook.z, _gl.z, k * 1.6, dt);
  camera.position.copy(camPos);
  if (shake > 0.001 && !reduced) camera.position.add(_v.set(rnd(-1, 1) * shake, rnd(-1, 1) * shake * 0.6, 0));
  camera.lookAt(camLook);
  shake = damp(shake, 0, 8, dt);
  sky.position.copy(camera.position);
  water.position.x = camera.position.x; water.position.z = camera.position.z - 200;
  sun.position.set(P.cx + 6, stairY + 18, -(P.cd - 7));
  sun.target.position.set(P.cx, stairY, -(P.cd + 5));
}

// ======================= main loop =======================
function update(dt) {
  T += dt;
  U.uTime.value += dt;
  waterMat.uniforms.uTime.value += dt;
  for (const h of hazards) h.update(T, dt);
  for (const g of gates) {
    if (g.slide && !g.done) { g.x = Math.sin(T * g.sp) * (HW - g.w / 2); g.inner.position.x = g.x; }
    if (g.done) {
      g.t += dt;
      if (g.chosen) { const f = Math.max(0, 1 - g.t * 2); g.chosen.glassMat.emissiveIntensity = 0.35 + f * 2; g.chosen.glassMat.opacity = 0.55 + f * 0.4; }
      if (g.t > 0.25) g.g.position.y = -Math.pow((g.t - 0.25) * 2.2, 2) * 3;
      if (g.t > 1.2) g.g.visible = false;
    }
  }
  const run = state === 'run' || state === 'stairs';
  if (run) runMs += dt * 1000;

  // steering
  if (keys.l) tx -= dt * 9; if (keys.r) tx += dt * 9;
  const lim = Math.max(0, HW - 0.3 - P.R());
  tx = clamp(tx, -HW + 0.4, HW - 0.4);
  if (state === 'run' && !clash) P.cx = damp(P.cx, clamp(tx, -lim, lim), 14, dt);

  // forward motion
  let vd = 0;
  if (state === 'run' && !clash) vd = SPEED;
  else if (state === 'stairs') vd = 6.2;
  P.cd += vd * dt;
  P.step(dt, vd, state === 'stairs' ? HW + 0.3 : HW, T);

  // blocks push runners aside
  for (const b of blocks) {
    if (b.d1 < P.cd - 6 || b.d0 > P.cd + 6) continue;
    for (let i = 0; i < P.n; i++) {
      const x = P.x[i], d = P.d[i];
      if (x > b.x0 - 0.18 && x < b.x1 + 0.18 && d > b.d0 - 0.18 && d < b.d1 + 0.18) {
        const toL = x - (b.x0 - 0.18), toR = b.x1 + 0.18 - x, toB = d - (b.d0 - 0.18);
        const m = Math.min(toL, toR, toB);
        if (m === toB) { P.d[i] = b.d0 - 0.18; P.x[i] += (toL < toR ? -1 : 1) * dt * 6; }
        else if (m === toL) P.x[i] = b.x0 - 0.18; else P.x[i] = b.x1 + 0.18;
      }
    }
  }

  if (state === 'run') {
    // hazards
    for (const h of hazards) {
      if (Math.abs(h.d - P.cd) > P.R() + 3) continue;
      // a trap chews through a crowd at a limited rate, so it hurts without wiping a big crowd out
      h.budget = Math.min((h.budget ?? 3) + dt * 8, 3);
      for (let i = P.n - 1; i >= 0 && h.budget >= 1; i--) if (h.hit(P.x[i], P.d[i])) { h.budget--; const f = h.fling(P.x[i], P.d[i]); killRunner(i, f[0], f[1]); }
    }
    if (P.n < Math.min(P.count, P.cap)) P.refill();
    if (P.count <= 0 && state === 'run') fail();
    // gates
    for (const g of gates) if (!g.done && P.cd >= g.d && state === 'run') passGate(g);
    // rival crowds
    if (!clash) {
      for (const e of enemies) {
        if (!e.alive) continue;
        const c = e.c, gap = c.cd - P.cd;
        if (gap < -6) continue;
        if (gap < 14 && !e.boss) c.cx = damp(c.cx, P.cx, 0.9, dt);
        const near = e.boss ? gap < P.R() + c.R() + 0.8 : Math.hypot(gap, c.cx - P.cx) < P.R() + c.R() + 0.6;
        if (near && gap > -2) { startClash(e); break; }
      }
    }
    if (clash) stepClash(dt);
    stepRecruits();
    if (state === 'run' && P.cd >= stairsD - 0.5) startStairs();
  }
  if (state === 'stairs') {
    if (nextStep < STEPS && P.cd + P.R() * 0.4 >= stairsD + nextStep * STEP_D + 0.25) payStep();
    else if (nextStep >= STEPS && P.cd >= stairsD + STEPS * STEP_D + 2.4) finish(STEPS);
  }

  // enemies and recruits keep formation
  for (const e of enemies) if (e.c.n && Math.abs(e.c.cd - P.cd) < 130) e.c.step(dt, 0, HW + 0.2, T);
  for (const r of recruits) if (r.c.n && Math.abs(r.c.cd - P.cd) < 130) {
    const c = r.c; for (let i = 0; i < c.n; i++) if (c.s[i] < 1) c.s[i] = Math.min(1, c.s[i] + dt * 3);
  }

  // runner heights (steps)
  const ya = 1 - Math.exp(-dt * 16);
  for (let i = 0; i < P.n; i++) P.y[i] += (stepY(P.d[i]) - P.y[i]) * ya;
  stairY = damp(stairY, stepY(P.cd), 4, dt);

  // fort gate opens once the boss crowd is beaten
  const boss = enemies[enemies.length - 1];
  if (portcullis && boss && !boss.alive) portcullis.position.y = damp(portcullis.position.y, -4.2, 2.5, dt);
  const camD = -camera.position.z, hideFort = P.cd > castleD - 4 && camD < castleD + 1.5;
  for (const m of fortFade) { m.opacity = damp(m.opacity, hideFort ? 0.1 : 1, 6, dt); m.depthWrite = m.opacity > 0.9; }
  for (const s of stairs) if (s.flash > 0) { s.flash = Math.max(0, s.flash - dt * 1.6); s.mat.emissiveIntensity = s.flash * 0.9; }
  if (chest && chest.userData.open) {
    const lid = chest.userData.lid; lid.rotation.x = damp(lid.rotation.x, -1.9, 4, dt);
    chest.children.forEach((c) => { if (c.userData.glow) c.material.opacity = damp(c.material.opacity, 0.85, 3, dt); });
    if (Math.random() < dt * 14) emit(0, stepY(endD) + 1.4, stairsD + STEPS * STEP_D + 4, 3, [rgb('#ffd23a'), rgb('#fff3a0')], { speed: 2, up: 7, size: 0.12, life: 1.3, grav: 9 });
  }
  world.traverse((o) => { if (o.userData.flag) o.rotation.y = Math.sin(T * 3 + o.position.x) * 0.35; });

  // corpses tumble off
  for (let i = corpses.length - 1; i >= 0; i--) {
    const c = corpses[i];
    c.life -= dt; c.vy -= 22 * dt;
    c.x += c.vx * dt; c.y += c.vy * dt; c.d += c.vd * dt; c.rx += c.wx * dt; c.rz += c.wz * dt;
    if (c.y < 0 && Math.abs(c.x) < HW + 0.2 && c.vy < 0 && c.y > -0.4) { c.y = 0; c.vy *= -0.3; c.vx *= 0.5; c.vd *= 0.5; c.wx *= 0.5; c.wz *= 0.5; }
    if (c.life <= 0 || c.y < WATER_Y - 1.5) { corpses[i] = corpses[corpses.length - 1]; corpses.pop(); }
  }
  stepParts(dt);

  if (state === 'win') { winTimer += dt; if (winTimer > 1.7 && endData && !endShown) showEnd(); }
  if (state === 'fail') { failTimer += dt; slow = damp(slow, 1, 1.5, dt); if (failTimer > 1.3 && endData && !endShown) showEnd(); }
}

function draw() {
  ni = 0;
  const pr = P.run, pc = P.cheer;
  for (let i = 0; i < P.n; i++) {
    const ph = P.ph[i];
    put(P.x[i], P.y[i], P.d[i], state === 'win' ? Math.PI : 0, 0.15 + 0.85 * P.s[i], youCol(ph), ph, pr, pc);
  }
  for (const s of sitters) { s.s = Math.min(1, s.s + 0.05); put(s.x, s.y, s.d, Math.PI, s.s, youCol(s.ph), s.ph, 0, 1); }
  for (const c of corpses) putRot(c.x, c.y, c.d, c.rx, 0, c.rz, Math.min(1, c.life * 2), c.col, c.ph, 1, 0);
  const near = P.cd - 25, far = P.cd + 125;
  for (const e of enemies) {
    const c = e.c; if (!c.n || c.cd < near || c.cd > far) continue;
    for (let i = 0; i < c.n; i++) put(c.x[i], c.y[i], c.d[i], Math.PI, 1, C_ENEMY, c.ph[i], c.run, c.cheer);
  }
  for (const r of recruits) {
    const c = r.c; if (!c.n || c.cd < near || c.cd > far) continue;
    for (let i = 0; i < c.n; i++) put(c.x[i], 0, c.d[i], Math.PI, c.s[i], C_NEUTRAL, c.ph[i], 0, 1);
  }
  runners.count = ni;
  runners.instanceMatrix.needsUpdate = true; runners.instanceColor.needsUpdate = true;
  aPhase.needsUpdate = true; aAnim.needsUpdate = true;
  renderer.render(scene, camera);
  drawLabels();
}

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (paused) { draw(); return; }
  dt *= slow;
  update(dt);
  updateCamera(dt);
  draw();
}

// ======================= labels over the 3D view =======================
const youBub = bubble('you');
let youShown = -1, youBump = 0;
function bumpBubble(up) { youBump = up ? 1 : -1; }
function project(x, y, d) {
  _v.set(x, y, -d).project(camera);
  return { x: (_v.x + 1) * 0.5 * W, y: (1 - _v.y) * 0.5 * H, ok: _v.z < 1 && _v.z > -1 };
}
function setBub(el, n, x, y, d, cur) {
  const p = project(x, y, d);
  if (!p.ok || n <= 0 || p.y < 0 || p.y > H) { el.style.opacity = 0; return cur; }
  el.style.opacity = 1;
  el.style.transform = `translate(${p.x}px, ${p.y}px)`;
  if (n !== cur) el.firstChild.textContent = fmtN(n);
  return n;
}
function drawLabels() {
  const R = P.n ? P.R() : 0.5;
  if (state === 'win' || state === 'fail') youBub.style.opacity = 0;
  else youShown = setBub(youBub, P.count, P.cx, (stairY || 0) + 1.55, P.cd + R * 0.25, youShown);
  if (youBump) { youBub.classList.remove('up', 'down'); void youBub.offsetWidth; youBub.classList.add(youBump > 0 ? 'up' : 'down'); youBump = 0; }
  for (const e of enemies) {
    const c = e.c;
    if (!e.alive || c.cd - P.cd > 70 || c.cd < P.cd - 6) { e.el.style.opacity = 0; continue; }
    e.shown = setBub(e.el, c.count, c.cx, 1.6, c.cd - c.R() * 0.2, e.shown);
  }
  for (const r of recruits) {
    const c = r.c;
    if (!c.n || c.cd - P.cd > 60 || c.cd < P.cd - 4) { r.el.style.opacity = 0; continue; }
    r.shown = setBub(r.el, c.count, c.cx, 1.65, c.cd, r.shown);
  }
}
function floatAt(x, y, d, text, cls) {
  const p = project(x, y, d); if (!p.ok) return;
  const el = document.createElement('div');
  el.className = 'float ' + cls; el.textContent = text;
  el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
  BUB.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
const popEl = $('pop');
function pop(text, cls) {
  popEl.textContent = text;
  popEl.className = 'pop ' + cls;
  void popEl.offsetWidth;
  popEl.classList.add('show');
}
let toastT = 0;
function toast(text, ms = 2400) {
  const el = $('toast'); el.textContent = text; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
}

// ======================= HUD & screens =======================
let shownCoins = prog.coins;
function updateHud(now) {
  $('lvNum').textContent = LI + 1;
  $('lvNext').textContent = Math.min(TOTAL, LI + 2);
  $('lvNext').parentElement.classList.toggle('last', LI + 1 >= TOTAL);
  if (now) shownCoins = prog.coins;
  $('coinN').textContent = fmtN(shownCoins);
}
function hudTick() {
  const f = state === 'menu' ? 0 : clamp(P.cd / stairsD, 0, 1);
  $('barFill').style.width = (f * 100).toFixed(1) + '%';
  requestAnimationFrame(hudTick);
}
function showMenu(on) {
  const m = $('menu');
  m.hidden = !on;
  if (on) {
    $('menuLevel').textContent = `Level ${LI + 1}`;
    $('menuName').textContent = L.name;
    $('menuBest').textContent = prog.best[LI + 1] ? `Best ×${prog.best[LI + 1]}` : TH.name;
    $('hud').classList.add('idle');
  } else $('hud').classList.remove('idle');
}

let endShown = false;
function showEnd() {
  endShown = true;
  const e = endData, sh = $('endSheet');
  sh.classList.toggle('win', e.win); sh.classList.toggle('fail', !e.win);
  $('endRibbon').textContent = e.win ? (e.top ? 'Treasure!' : 'Level complete') : 'Wiped out';
  $('endTitle').textContent = e.win ? L.name : 'So close!';
  const st = $('endStars'); st.innerHTML = '';
  st.hidden = !e.win;
  if (e.win) for (let k = 0; k < 3; k++) { const i = document.createElement('i'); if (k < e.stars) i.className = 'on'; i.style.animationDelay = 0.25 + k * 0.18 + 's'; st.appendChild(i); }
  $('endMult').hidden = !e.win;
  $('endMultN').textContent = e.win ? e.m : '';
  $('endReward').hidden = !e.win;
  $('endFail').hidden = e.win;
  if (!e.win) { $('endPct').textContent = e.pct + '%'; $('endBar').style.width = e.pct + '%'; }
  $('endNote').textContent = e.win
    ? (LI + 1 >= TOTAL ? 'You cleared every island. More levels are on the way!' : e.newLevel ? `Level ${LI + 2} unlocked.` : `Best on this level: ×${prog.best[LI + 1]}`)
    : `Peak crowd: ${fmtN(maxCount)}. Pick the gates that grow you most, and dodge the traps.`;
  $('bNext').textContent = e.win ? (LI + 1 >= TOTAL ? 'All levels' : 'Next level') : 'Try again';
  $('bReplay').textContent = e.win ? 'Replay' : 'Levels';
  sh.hidden = false;
  if (e.win) {
    const n0 = prog.coins - e.coins, el = $('endCoins'); let t0 = 0;
    el.textContent = '0';
    const tick = (now) => {
      if (!t0) t0 = now;
      const f = clamp((now - t0 - 500) / 1100, 0, 1), v = Math.round(e.coins * (1 - Math.pow(1 - f, 3)));
      el.textContent = v; shownCoins = n0 + v; updateHud();
      if (f > 0 && f < 1) sfx.coin();
      if (f < 1 && !sh.hidden) requestAnimationFrame(tick); else { shownCoins = prog.coins; updateHud(); }
    };
    requestAnimationFrame(tick);
  }
}
function hideEnd() { $('endSheet').hidden = true; endShown = false; endData = null; }

// ---------- level list ----------
function openLevels() {
  const box = $('levelList'); box.innerHTML = '';
  LEVELS.forEach((lv, i) => {
    const th = THEMES[lv.theme], n = i + 1, open = isOpen(n);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'lvcard' + (open ? '' : ' locked') + (i === LI ? ' cur' : '');
    b.style.setProperty('--a', th.sky[0]); b.style.setProperty('--b', th.water[1]); b.style.setProperty('--c', th.water[0]);
    const stars = prog.stars[n] || 0;
    b.innerHTML = `<span class="num">${n}</span><span class="nm"><b></b><small></small></span><span class="st">${[0, 1, 2].map((k) => `<i class="${k < stars ? 'on' : ''}"></i>`).join('')}</span>${open ? '' : '<span class="lock"></span>'}`;
    b.querySelector('b').textContent = lv.name;
    b.querySelector('small').textContent = prog.best[n] ? `Best ×${prog.best[n]}` : open ? th.name : 'Locked';
    b.disabled = !open;
    b.onclick = () => { sfx.click(); closeSheets(); hideEnd(); loadLevel(i); };
    box.appendChild(b);
  });
  const soon = document.createElement('div'); soon.className = 'lvcard soon'; soon.innerHTML = '<span class="num">+</span><span class="nm"><b>More islands</b><small>Coming soon</small></span>';
  box.appendChild(soon);
  $('starTotal').textContent = `${totalStars()} / ${TOTAL * 3}`;
  openSheet('levelSheet');
}

// ---------- skins ----------
function skinCss(s) { return s.color === 'rainbow' ? 'conic-gradient(from 30deg,#ff5a6e,#ffd23a,#4fd67a,#38a8ff,#b06bff,#ff5a6e)' : s.color; }
function openSkins() {
  const box = $('skinList'); box.innerHTML = '';
  for (const s of SKINS) {
    const owned = prog.owned.includes(s.id), on = prog.skin === s.id;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'skin' + (on ? ' on' : '') + (owned ? '' : ' buy') + (!owned && prog.coins < s.price ? ' poor' : '');
    b.innerHTML = `<span class="dude" style="--c:${skinCss(s)}"><i class="h"></i><i class="b"></i></span><b></b><small></small>`;
    b.querySelector('b').textContent = s.name;
    b.querySelector('small').innerHTML = on ? 'Equipped' : owned ? 'Tap to use' : `<i class="coin"></i>${s.price}`;
    b.onclick = () => {
      if (!owned) {
        if (prog.coins < s.price) { sfx.bad(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
        prog.coins -= s.price; prog.owned.push(s.id); sfx.win();
      } else sfx.click();
      prog.skin = s.id; save(); applySkin(); updateHud(true); openSkins();
    };
    box.appendChild(b);
  }
  $('skinCoins').textContent = fmtN(prog.coins);
  openSheet('skinSheet');
}
function applySkin() {
  const s = SKINS.find((k) => k.id === prog.skin) || SKINS[0];
  rainbow = s.color === 'rainbow';
  if (!rainbow) C_YOU = rgb(s.color);
  document.documentElement.style.setProperty('--you', rainbow ? '#2fe08b' : s.color);
  youBub.classList.toggle('rainbow', rainbow);
}

// ---------- sheets ----------
function openSheet(id) { document.querySelectorAll('.sheet').forEach((s) => { if (s.id !== 'endSheet') s.hidden = s.id !== id; }); }
function closeSheets() { document.querySelectorAll('.sheet').forEach((s) => { if (s.id !== 'endSheet') s.hidden = true; }); }
function setPaused(p) {
  if (p && !(state === 'run' || state === 'stairs')) return;
  paused = p;
  if (p) openSheet('pauseSheet'); else closeSheets();
}
function setSound(on) {
  prog.sound = on; save();
  try { localStorage.setItem('oolo.sound.muted', on ? '0' : '1'); } catch (e) { /* ignore */ }
  document.querySelectorAll('[data-sound]').forEach((b) => { b.classList.toggle('off', !on); b.setAttribute('aria-pressed', String(on)); });
  if (on) sfx.click();
}

// ======================= input =======================
const stage = $('stage');
let drag = null;
stage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, .sheet, .hud')) return;
  if (paused || !$('endSheet').hidden) return;
  if (state === 'menu') start();
  drag = { id: e.pointerId, x: e.clientX };
  try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
});
stage.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  const dx = e.clientX - drag.x; drag.x = e.clientX;
  tx += (dx / Math.min(W, 700)) * 2 * HW * 1.35;
});
const endDrag = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);
addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.l = true; if (state === 'menu' && $('endSheet').hidden && !anySheet()) start(); }
  else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.r = true; if (state === 'menu' && $('endSheet').hidden && !anySheet()) start(); }
  else if ((k === ' ' || k === 'Enter') && state === 'menu' && $('endSheet').hidden && !anySheet() && !e.target.closest('button')) { e.preventDefault(); start(); }
  else if (k === 'Escape' || k === 'p' || k === 'P') { if (paused) setPaused(false); else setPaused(true); }
});
addEventListener('keyup', (e) => {
  const k = e.key;
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.l = false;
  if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.r = false;
});
const anySheet = () => [...document.querySelectorAll('.sheet')].some((s) => !s.hidden);
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
addEventListener('blur', () => { keys.l = keys.r = false; });

$('bPause').onclick = () => { sfx.click(); if (state === 'run' || state === 'stairs') setPaused(true); else openLevels(); };
$('bLevels').onclick = () => { sfx.click(); openLevels(); };
$('bSkins').onclick = () => { sfx.click(); openSkins(); };
document.querySelectorAll('[data-sound]').forEach((b) => { b.onclick = () => setSound(!prog.sound); });
document.querySelectorAll('[data-close]').forEach((b) => { b.onclick = () => { sfx.click(); closeSheets(); }; });
$('bResume').onclick = () => { sfx.click(); setPaused(false); };
$('bRestart').onclick = () => { sfx.click(); paused = false; closeSheets(); loadLevel(LI); };
$('bQuitLevels').onclick = () => { sfx.click(); paused = false; closeSheets(); loadLevel(LI); openLevels(); };
$('bNext').onclick = () => {
  sfx.click();
  const e = endData; hideEnd();
  if (e && e.win) { if (LI + 1 >= TOTAL) { loadLevel(LI); openLevels(); } else loadLevel(LI + 1); }
  else loadLevel(LI);
};
$('bReplay').onclick = () => {
  sfx.click();
  const e = endData; hideEnd();
  loadLevel(LI);
  if (e && !e.win) openLevels();
};
document.querySelectorAll('.sheet').forEach((s) => s.addEventListener('pointerdown', (e) => { if (e.target === s && s.id !== 'endSheet') { if (s.id === 'pauseSheet') setPaused(false); else closeSheets(); } }));

// ======================= boot =======================
new ResizeObserver(resize).observe(stage);
resize();
applySkin();
setSound(prog.sound);
const qLevel = parseInt(new URLSearchParams(location.search).get('level'), 10);
const first = qLevel && isOpen(qLevel) ? qLevel - 1 : clamp((prog.last || 1) - 1, 0, Math.min(TOTAL, prog.unlocked) - 1);
const fontReady = document.fonts ? Promise.race([document.fonts.load(`80px ${FONT}`), new Promise((r) => setTimeout(r, 1500))]) : Promise.resolve();
fontReady.then(() => {
  loadLevel(first);
  document.body.classList.add('ready');
  requestAnimationFrame(frame);
  requestAnimationFrame(hudTick);
});
window.__cs = { get state() { return state; }, get P() { return P; }, get gates() { return gates; }, get mult() { return mult; }, loadLevel, start, finish, get stairsD() { return stairsD; }, setX: (x) => { tx = x; } };
