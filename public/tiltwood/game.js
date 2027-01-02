/*
 * Tiltwood: a 3D wooden labyrinth. Tip the board (phone tilt, a floating joystick, the mouse or the arrow keys) and
 * roll a steel marble past the holes into the glowing cup. three.js draws the board; the marble runs on a small
 * custom physics model in board space (cells are 1 x 1): gravity along the tilt, rolling friction, wall bounces, and
 * a hole "lip" that pulls the marble in once its centre passes the rim.
 */
import * as THREE from './three.min.js';
import { SPECS, K, buildLevel } from './levels.js';

const $ = (id) => document.getElementById(id);
const TOTAL = SPECS.length;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const rnd = (a, b) => a + Math.random() * (b - a);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const fmt = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const BR = K.BALL_R, HR = K.HOLE_R;
const BOARD_D = 0.42; // board thickness
const WALL_H = 0.3;
const MAX_TILT = 0.15; // radians the board leans at full input
const ACC = 7.2; // cells/s² at full tilt
const VMAX = 6.5;
const H = 1 / 240; // physics step

// ======================= worlds =======================
const WORLDS = [
  { name: 'Maple Morning', wood: ['#f4d4a2', '#dcab70', '#b97f48'], wall: ['#e9bb83', '#cf975c', '#a46c3a'], side: '#8a5a32', glow: '#ffd27a', mote: '#fff2cf', notes: [0, 2, 4, 7, 9], root: 293.66, sw: '#e2b077' },
  { name: 'Rosewood', wood: ['#f4a493', '#dc7566', '#b24c43'], wall: ['#f5b9aa', '#df8b7b', '#b9604f'], side: '#7a302a', glow: '#ffc9a6', mote: '#ffe3e6', notes: [0, 2, 4, 7, 9], root: 349.23, sw: '#e07f70' },
  { name: 'Sage Grove', wood: ['#dfe3bd', '#bcc394', '#929b6c'], wall: ['#f1f1dc', '#d2d6ad', '#a3a97e'], side: '#5f6844', glow: '#eaffb8', mote: '#f2ffe0', notes: [0, 2, 4, 7, 9], root: 392.0, sw: '#bcc394' },
  { name: 'Twilight Walnut', wood: ['#b07d58', '#8a5b3b', '#613d25'], wall: ['#cf9c70', '#a8764d', '#784f30'], side: '#3c2515', glow: '#ffcf8a', mote: '#ffe7c0', notes: [0, 3, 5, 7, 10], root: 220.0, sw: '#8a5b3b' },
  { name: 'Ebony & Gold', wood: ['#55433c', '#3b2e29', '#241b18'], wall: ['#f2d58f', '#d6aa52', '#a97b2b'], side: '#161010', glow: '#ffe08a', mote: '#fff0c0', notes: [0, 2, 4, 6, 9], root: 311.13, sw: '#3b2e29', gold: true },
];
const KEY_COLORS = [['#f5c451', '#c8901c'], ['#dfe5ee', '#9aa3b2']]; // single key: gold; two keys: silver then gold
const keyColor = (L, k) => (L.keys.length > 1 ? (k === 0 ? KEY_COLORS[1] : KEY_COLORS[0]) : KEY_COLORS[0]);
const keyName = (L, k) => (L.keys.length > 1 ? (k === 0 ? 'silver' : 'gold') : 'golden');

const SKINS = [
  { id: 'steel', name: 'Steel', need: 0, css: 'radial-gradient(circle at 34% 30%,#fff 0%,#d9dde3 22%,#8d939c 60%,#4c5058 100%)' },
  { id: 'agate', name: 'Agate', need: 12, css: 'radial-gradient(circle at 34% 30%,#fff7 0%,transparent 30%),repeating-linear-gradient(35deg,#c2562e 0 5px,#f2b880 5px 8px,#7a2c18 8px 11px)' },
  { id: 'pearl', name: 'Pearl', need: 30, css: 'radial-gradient(circle at 34% 30%,#fff 0%,#f6efe6 30%,#e1d3e8 62%,#b8b0c8 100%)' },
  { id: 'glass', name: 'Sea Glass', need: 50, css: 'radial-gradient(circle at 34% 30%,#fff 0%,#bff3ec 25%,#46b9b0 65%,#1d6f72 100%)' },
  { id: 'gold', name: 'Gold', need: 75, css: 'radial-gradient(circle at 34% 30%,#fffbe8 0%,#ffd76a 25%,#c9922a 62%,#6e4a10 100%)' },
];

// ======================= progress =======================
const KEY = 'tiltwood-v1';
let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true, music: true, skin: 'steel', mode: 'stick', seenStick: false };
try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
const TEST = new URLSearchParams(location.search).has('test'); // test runs never touch saved progress
const save = () => { if (TEST) return; try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
const totalStars = () => Object.values(prog.stars).reduce((a, b) => a + b, 0);

// ======================= audio =======================
const AU = { ac: null };
function audio() {
  if (AU.ac) { if (AU.ac.state === 'suspended') AU.ac.resume(); return AU.ac; }
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    AU.ac = ac;
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3.5;
    AU.master = ac.createGain(); AU.master.gain.value = prog.sound ? 0.9 : 0;
    AU.master.connect(comp).connect(ac.destination);
    AU.sfx = ac.createGain(); AU.sfx.connect(AU.master);
    AU.mus = ac.createGain(); AU.mus.gain.value = prog.music ? 0.55 : 0; AU.mus.connect(AU.master);
    // a soft room: generated impulse response
    const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) { lp = lp * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = lp * Math.pow(1 - i / len, 3.2); }
    }
    AU.rev = ac.createConvolver(); AU.rev.buffer = ir;
    const rg = ac.createGain(); rg.gain.value = 0.42; AU.rev.connect(rg).connect(AU.master);
    // noise buffers
    const nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    AU.white = nb;
    const bb = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), bd = bb.getChannelData(0);
    let b = 0;
    for (let i = 0; i < bd.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = b * 3.5; }
    AU.brown = bb;
    // the rolling marble: brown noise rumble + a little wood-grain texture, both driven by speed
    const src = ac.createBufferSource(); src.buffer = bb; src.loop = true;
    AU.rollLp = ac.createBiquadFilter(); AU.rollLp.type = 'lowpass'; AU.rollLp.frequency.value = 200; AU.rollLp.Q.value = 0.9;
    AU.rollG = ac.createGain(); AU.rollG.gain.value = 0;
    src.connect(AU.rollLp).connect(AU.rollG).connect(AU.sfx);
    const src2 = ac.createBufferSource(); src2.buffer = nb; src2.loop = true;
    AU.grainBp = ac.createBiquadFilter(); AU.grainBp.type = 'bandpass'; AU.grainBp.frequency.value = 1400; AU.grainBp.Q.value = 0.8;
    AU.grainG = ac.createGain(); AU.grainG.gain.value = 0;
    src2.connect(AU.grainBp).connect(AU.grainG).connect(AU.sfx);
    src.start(); src2.start();
  } catch (e) { AU.ac = null; }
  return AU.ac;
}
const live = () => AU.ac && AU.ac.state === 'running' && prog.sound;
function tone(f, d, type = 'sine', g = 0.1, when = 0, slide, rev = 0, bus) {
  if (!live()) return;
  const a = AU.ac, t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v).connect(bus || AU.sfx);
  if (rev) { const e = a.createGain(); e.gain.value = rev; v.connect(e).connect(AU.rev); }
  o.start(t); o.stop(t + d + 0.05);
}
function noise(d, g, f, when = 0, q = 1, fTo, type = 'bandpass', rev = 0) {
  if (!live()) return;
  const a = AU.ac, t = a.currentTime + when, s = a.createBufferSource(), fl = a.createBiquadFilter(), v = a.createGain();
  s.buffer = AU.white; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (fTo) fl.frequency.exponentialRampToValueAtTime(fTo, t + d);
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.004); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl).connect(v).connect(AU.sfx);
  if (rev) { const e = a.createGain(); e.gain.value = rev; v.connect(e).connect(AU.rev); }
  s.start(t, Math.random()); s.stop(t + d + 0.05);
}
/** A kalimba-like pluck: soft and round, with a bright partial that dies fast. */
function kal(f, g = 0.06, when = 0, bus, rev = 0.6) {
  tone(f, 1.6, 'sine', g, when, null, rev, bus);
  tone(f * 3.01, 0.35, 'sine', g * 0.18, when, null, rev * 0.5, bus);
  tone(f * 5.4, 0.08, 'sine', g * 0.06, when, null, 0, bus);
}
const note = (step, oct = 1) => {
  const w = WORLDS[L ? L.world : 0], n = w.notes.length;
  const o = Math.floor(step / n), k = ((step % n) + n) % n;
  return w.root * Math.pow(2, oct - 1 + o + w.notes[k] / 12);
};
const buzz = (p) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); } catch (e) { /* ignore */ } };
let lastKnock = 0;
const SFX = {
  knock(s, metal) {
    const now = performance.now();
    if (now - lastKnock < 45) return;
    lastKnock = now;
    const v = clamp(s / 4.5, 0, 1);
    if (metal) { tone(1500 + rnd(-80, 80), 0.25, 'sine', 0.06 * v, 0, null, 0.4); tone(2350, 0.12, 'sine', 0.025 * v); }
    tone(rnd(240, 330), 0.09, 'sine', 0.26 * v, 0, 150);
    tone(rnd(620, 760), 0.035, 'triangle', 0.07 * v);
    noise(0.025, 0.12 * v, 2400, 0, 1.4);
    if (v > 0.35) buzz(Math.round(6 + v * 10));
  },
  lip() { noise(0.03, 0.03, 3200, 0, 3); },
  fall() {
    tone(460, 0.28, 'sine', 0.2, 0, 120, 0.3);
    noise(0.32, 0.07, 700, 0, 5, 260, 'bandpass', 0.5);
    tone(95, 0.2, 'sine', 0.22, 0.24, 60);
    noise(0.08, 0.06, 500, 0.24, 1, null, 'lowpass');
    kal(note(2, 1), 0.04, 0.45, null, 0.8); kal(note(0, 1), 0.04, 0.62, null, 0.8);
    buzz([18, 40, 24]);
  },
  land(k) { tone(rnd(260, 300), 0.08, 'sine', 0.16 / (k + 1), 0, 160); noise(0.02, 0.05 / (k + 1), 2000, 0, 1.4); },
  key() { [4, 5, 7, 9, 11].forEach((s, i) => kal(note(s, 2), 0.05, i * 0.06, null, 0.7)); noise(0.6, 0.02, 6000, 0.05, 2, 9000, 'bandpass', 0.6); buzz(16); },
  gate() { noise(0.7, 0.05, 260, 0.15, 1.2, 1100, 'lowpass', 0.4); kal(note(0, 1), 0.06, 0.2, null, 0.8); kal(note(4, 1), 0.04, 0.45, null, 0.8); },
  cp() { kal(note(2, 2), 0.06, 0, null, 0.7); kal(note(4, 2), 0.06, 0.12, null, 0.7); buzz(10); },
  win() {
    [0, 2, 4, 5, 7, 9].forEach((s, i) => kal(note(s, 2), 0.06, i * 0.09, null, 0.8));
    [0, 2, 4].forEach((s) => tone(note(s, 0), 2.4, 'triangle', 0.025, 0.4, null, 0.8));
    noise(1.2, 0.015, 5000, 0.5, 1.5, 9000, 'bandpass', 0.8);
    buzz([20, 60, 30]);
  },
  star(k) { kal(note(4 + k * 2, 2), 0.06, 0, null, 0.6); },
  ui() { tone(880, 0.06, 'sine', 0.04); },
  whoosh() { noise(0.5, 0.03, 300, 0, 0.8, 2400, 'bandpass', 0.4); },
};
let rollLevel = 0;
function rollSound(speed, onBoard, surf) {
  if (!AU.ac) return;
  const t = AU.ac.currentTime;
  const s = onBoard ? clamp(speed / 5, 0, 1) : 0;
  rollLevel = s;
  const mul = surf === 'moss' ? 0.35 : surf === 'frost' ? 0.6 : 1;
  AU.rollG.gain.setTargetAtTime(prog.sound ? Math.pow(s, 0.85) * 0.42 * mul : 0, t, 0.04);
  AU.rollLp.frequency.setTargetAtTime(surf === 'frost' ? 900 + s * 900 : 160 + s * 260, t, 0.05);
  AU.grainG.gain.setTargetAtTime(prog.sound ? Math.pow(s, 1.4) * (surf === 'frost' ? 0.05 : surf === 'moss' ? 0.004 : 0.018) : 0, t, 0.05);
  AU.grainBp.frequency.setTargetAtTime(surf === 'frost' ? 5200 : 1100 + s * 900, t, 0.05);
}
let musicT = 0, padT = 0;
function music(now) {
  if (!live() || !prog.music || document.hidden || !L || phase === 'pause') return;
  if (now > musicT) {
    musicT = now + rnd(1800, 3400);
    const s = [0, 1, 2, 3, 4, 5, 7][Math.floor(Math.random() * 7)];
    kal(note(s, 1), 0.05, 0, AU.mus, 1);
    if (Math.random() < 0.35) kal(note(s + 2, 1), 0.035, rnd(0.3, 0.6), AU.mus, 1);
  }
  if (now > padT) {
    padT = now + rnd(9000, 13000);
    const base = [0, 3, 1][Math.floor(Math.random() * 3)];
    for (const s of [base, base + 2, base + 4]) {
      const a = AU.ac, t = a.currentTime, o = a.createOscillator(), v = a.createGain(), f = a.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = note(s, 0) * (1 + rnd(-0.002, 0.002));
      f.type = 'lowpass'; f.frequency.value = 900;
      v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.018, t + 2.5); v.gain.exponentialRampToValueAtTime(0.0001, t + 8);
      o.connect(f).connect(v).connect(AU.mus);
      const e = a.createGain(); e.gain.value = 0.8; v.connect(e).connect(AU.rev);
      o.start(t); o.stop(t + 8.2);
    }
  }
}

// ======================= renderer & scene =======================
const stageEl = $('stage'), canvas = $('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
// Lit once into the graphics memory, so again when a phone took that back.
function lightRoom() {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new THREE.RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
}
lightRoom();
renderer.domElement.addEventListener('webglcontextrestored', lightRoom);
scene.environmentIntensity = 0.6;

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
const hemi = new THREE.HemisphereLight(0xfff6ea, 0x6b4a30, 0.75);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.4);
sun.position.set(-2.2, 10, 2.8);
sun.castShadow = true;
sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
sun.shadow.radius = 3;
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0xd8e4ff, 0.35);
fill.position.set(4, 5, -3);
scene.add(fill);

// the table under the floating board: only its shadow shows
const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.12 }));
table.rotation.x = -Math.PI / 2;
table.position.y = -BOARD_D - 0.7;
table.receiveShadow = true;
scene.add(table);

const pivot = new THREE.Group(); // leans with the tilt (screen space)
const view = new THREE.Group(); // turns the board a quarter in wide stages
pivot.add(view);
scene.add(pivot);

// ======================= textures =======================
function hash2(i, j, s) {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y, s) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(i, j, s), b = hash2(i + 1, j, s), c = hash2(i, j + 1, s), d = hash2(i + 1, j + 1, s);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
/** Procedural wood: growth rings warped by noise, plus fine fibres. Grain runs along v. */
function woodCanvas(w, h, cols, seed, spanU, spanV) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'), img = g.createImageData(w, h), px = img.data;
  const [c0, c1, c2] = cols.map(hexRgb);
  const fib = new Float32Array(w);
  for (let x = 0; x < w; x++) fib[x] = vnoise(x * 0.9, 0.5, seed + 7) * 0.6 + vnoise(x * 0.23, 3.5, seed + 9) * 0.4;
  for (let y = 0; y < h; y++) {
    const v = (y / h) * spanV;
    for (let x = 0; x < w; x++) {
      const u = (x / w) * spanU;
      const warp = vnoise(u * 0.45, v * 0.09, seed) * 2.6 + vnoise(u * 1.3, v * 0.32, seed + 3) * 0.55;
      const t = u * 1.35 + warp;
      const band = t - Math.floor(t);
      const ring = Math.pow(Math.sin(band * Math.PI), 10); // thin dark latewood lines
      const soft = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 + 1.3);
      const n = vnoise(u * 9, v * 0.8, seed + 5);
      let k = 0.12 + soft * 0.42 + (fib[x] - 0.5) * 0.3 + (n - 0.5) * 0.16;
      k = clamp(k, 0, 1);
      const r = lerp(c0[0], c1[0], k), gg = lerp(c0[1], c1[1], k), bb = lerp(c0[2], c1[2], k);
      const m = clamp(ring * 0.85, 0, 1);
      const o = (y * w + x) * 4;
      px[o] = lerp(r, c2[0], m); px[o + 1] = lerp(gg, c2[1], m); px[o + 2] = lerp(bb, c2[2], m); px[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return cv;
}
function tex(cv, srgb = true) {
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function radialTex(inner, outer, size = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const SPRITE = radialTex('rgba(255,255,255,1)', 'rgba(255,255,255,0)', 64);
SPRITE.userData.keep = true;
const BLOB = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.userData.keep = true;
  return t;
})();
function patchCanvas(type, w, h) {
  const S = 96, cv = document.createElement('canvas'); cv.width = Math.round(w * S); cv.height = Math.round(h * S);
  const g = cv.getContext('2d'), r = 18;
  g.beginPath(); g.roundRect(3, 3, cv.width - 6, cv.height - 6, r); g.save(); g.clip();
  if (type === 'frost') {
    const gr = g.createLinearGradient(0, 0, cv.width, cv.height);
    gr.addColorStop(0, '#eaf8ff'); gr.addColorStop(1, '#bfe4f7');
    g.fillStyle = gr; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 1.2;
    for (let k = 0; k < 26 * w * h; k++) {
      let x = Math.random() * cv.width, y = Math.random() * cv.height;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 3; s++) { x += rnd(-16, 16); y += rnd(-16, 16); g.lineTo(x, y); }
      g.stroke();
    }
    for (let k = 0; k < 60 * w * h; k++) { g.fillStyle = `rgba(255,255,255,${rnd(0.3, 0.9)})`; g.fillRect(Math.random() * cv.width, Math.random() * cv.height, 1.5, 1.5); }
  } else {
    g.fillStyle = '#4f7d2e'; g.fillRect(0, 0, cv.width, cv.height);
    for (let k = 0; k < 900 * w * h; k++) {
      const l = rnd(28, 58);
      g.fillStyle = `hsla(${rnd(78, 110)},${rnd(35, 60)}%,${l}%,${rnd(0.35, 0.8)})`;
      g.beginPath(); g.arc(Math.random() * cv.width, Math.random() * cv.height, rnd(1, 3.2), 0, Math.PI * 2); g.fill();
    }
  }
  g.restore();
  g.lineWidth = 4; g.strokeStyle = type === 'frost' ? 'rgba(255,255,255,0.9)' : 'rgba(40,70,20,0.55)';
  g.beginPath(); g.roundRect(3, 3, cv.width - 6, cv.height - 6, r); g.stroke();
  return cv;
}
const woodCache = new Map();
function woodFor(world, C, R) {
  const k = `${world}:${C}x${R}`;
  if (!woodCache.has(k)) {
    const W = WORLDS[world], tw = 640, th = Math.min(1280, Math.round((tw * R) / C));
    woodCache.set(k, {
      top: woodCanvas(tw, th, W.wood, 11 + world * 17 + C * 3 + R, C, R),
      wall: woodCache.get('wall' + world) || woodCanvas(256, 256, W.wall, 3 + world * 5, 2, 6),
    });
    woodCache.set('wall' + world, woodCache.get(k).wall);
  }
  return woodCache.get(k);
}

// ======================= materials =======================
function ballMaterial(id) {
  switch (id) {
    case 'agate': {
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128;
      const g = cv.getContext('2d');
      for (let y = 0; y < 128; y++) {
        const t = y / 128, s = Math.sin(t * 30 + Math.sin(t * 7) * 2);
        g.fillStyle = s > 0.55 ? '#f6c89a' : s > -0.2 ? '#c4552c' : '#6e2614';
        g.fillRect(0, y, 256, 1);
      }
      return new THREE.MeshPhysicalMaterial({ map: tex(cv), roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 });
    }
    case 'pearl': return new THREE.MeshPhysicalMaterial({ color: 0xf6eee6, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, iridescence: 0.9, iridescenceIOR: 1.6, sheen: 0.5, sheenColor: 0xffe8f0 });
    case 'glass': return new THREE.MeshPhysicalMaterial({ color: 0x7fd8cf, roughness: 0.04, transmission: 0.92, thickness: 0.35, ior: 1.5, attenuationColor: 0x1e8a82, attenuationDistance: 0.5, clearcoat: 1 });
    case 'gold': return new THREE.MeshStandardMaterial({ color: 0xffcf6a, metalness: 1, roughness: 0.16 });
    default: return new THREE.MeshStandardMaterial({ color: 0xe3e6ea, metalness: 1, roughness: 0.11 });
  }
}

// ======================= geometry helpers =======================
function mergeBoxes(list) {
  // list of [w, h, d, x, y, z] boxes -> one geometry
  const parts = list.map(([w, h, d, x, y, z]) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z); return g; });
  let n = 0;
  for (const p of parts) n += p.attributes.position.count;
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  for (const p of parts) {
    pos.set(p.attributes.position.array, o * 3); nor.set(p.attributes.normal.array, o * 3); uv.set(p.attributes.uv.array, o * 2);
    o += p.attributes.position.count; p.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return g;
}

// ======================= level state =======================
let li = 0, L = null, LG = null; // level data, level group
let ball, blob, goalRing, goalGlow, goalLight, cpMesh, cpRing, keyMeshes = [], gateMeshes = [], patchRects = [];
let solids = []; // rects the marble collides with
let px = 0, py = 0, vx = 0, vy = 0, by = 0; // marble position (board), velocity, height
let phase = 'play'; // play | fall | drop | goal | done | pause
let phaseT = 0, fallHole = null, dropV = 0, bounces = 0;
let falls = 0, tRun = 0, started = false, cpOn = false, keysGot = [];
let rot = false; // board turned a quarter in a wide stage
let camDist = 10, camIntro = 1;
const ballQ = new THREE.Quaternion();
let lipSound = false;

function disposeTree(o) {
  o.traverse((m) => {
    if (m.geometry) m.geometry.dispose();
    if (m.material) {
      for (const mat of [].concat(m.material)) {
        for (const k of ['map', 'bumpMap', 'roughnessMap']) if (mat[k] && !mat[k].userData.keep) mat[k].dispose();
        mat.dispose();
      }
    }
  });
}

function buildScene() {
  if (LG) { view.remove(LG); disposeTree(LG); }
  LG = new THREE.Group();
  LG.position.set(-L.c / 2, 0, -L.r / 2);
  view.add(LG);
  const W = WORLDS[L.world], C = L.c, R = L.r, F = K.FRAME_T;
  const wood = woodFor(L.world, C, R);

  // --- board with real holes (extruded shape) ---
  const shape = new THREE.Shape();
  shape.moveTo(0, 0); shape.lineTo(C, 0); shape.lineTo(C, -R); shape.lineTo(0, -R); shape.lineTo(0, 0);
  const allHoles = [...L.holes, L.goal];
  for (const hh of allHoles) { const p = new THREE.Path(); p.absarc(hh.x, -hh.y, HR, 0, Math.PI * 2, true); shape.holes.push(p); }
  const bevel = 0.025;
  const bg = new THREE.ExtrudeGeometry(shape, { depth: BOARD_D - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: 0.018, bevelSegments: 2, curveSegments: 22 });
  const topTex = tex(wood.top);
  topTex.repeat.set(1 / C, 1 / R); topTex.offset.set(0, 1);
  const topMat = new THREE.MeshPhysicalMaterial({ map: topTex, roughness: 0.48, clearcoat: 0.45, clearcoatRoughness: 0.32, envMapIntensity: 0.5 });
  const sideMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(W.side), roughness: 0.85, envMapIntensity: 0.25 });
  const board = new THREE.Mesh(bg, [topMat, sideMat]);
  board.rotation.x = -Math.PI / 2;
  board.position.y = -BOARD_D + bevel; // top face at y = 0
  board.receiveShadow = true; board.castShadow = true;
  LG.add(board);

  // hole bottoms: dark, so the bores read as deep
  const hb = new THREE.CircleGeometry(HR + 0.01, 24); hb.rotateX(-Math.PI / 2);
  const hbm = new THREE.MeshBasicMaterial({ color: 0x0c0705 });
  const holeBottoms = new THREE.InstancedMesh(hb, hbm, L.holes.length || 1);
  const mtx = new THREE.Matrix4();
  L.holes.forEach((hh, k) => { mtx.makeTranslation(hh.x, -BOARD_D + 0.06, hh.y); holeBottoms.setMatrixAt(k, mtx); });
  holeBottoms.count = L.holes.length;
  LG.add(holeBottoms);
  // a soft dark ring around each hole on the top (wear + shadow)
  const halo = (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 30, 64, 64, 64);
    gr.addColorStop(0, 'rgba(40,18,6,0.5)'); gr.addColorStop(0.6, 'rgba(40,18,6,0.12)'); gr.addColorStop(1, 'rgba(40,18,6,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  })();
  const hg = new THREE.PlaneGeometry((HR + 0.1) * 2, (HR + 0.1) * 2); hg.rotateX(-Math.PI / 2);
  const halos = new THREE.InstancedMesh(hg, new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), L.holes.length || 1);
  L.holes.forEach((hh, k) => { mtx.makeTranslation(hh.x, 0.002, hh.y); halos.setMatrixAt(k, mtx); });
  halos.count = L.holes.length;
  halos.renderOrder = 1;
  LG.add(halos);

  // --- frame + walls ---
  const wallTex = tex(wood.wall);
  const wallMat = W.gold
    ? new THREE.MeshStandardMaterial({ color: 0xe2b860, metalness: 0.85, roughness: 0.3, map: wallTex })
    : new THREE.MeshPhysicalMaterial({ map: wallTex, roughness: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.55 });
  const boxes = L.walls.map((w) => [w.x1 - w.x0, WALL_H, w.y1 - w.y0, (w.x0 + w.x1) / 2, WALL_H / 2, (w.y0 + w.y1) / 2]);
  const walls = new THREE.Mesh(mergeBoxes(boxes), wallMat);
  walls.castShadow = true; walls.receiveShadow = true;
  LG.add(walls);
  const FH = WALL_H + 0.12;
  const frameBoxes = [
    [C + 2 * F, FH + BOARD_D, F, C / 2, (FH - BOARD_D) / 2, -F / 2],
    [C + 2 * F, FH + BOARD_D, F, C / 2, (FH - BOARD_D) / 2, R + F / 2],
    [F, FH + BOARD_D, R, -F / 2, (FH - BOARD_D) / 2, R / 2],
    [F, FH + BOARD_D, R, C + F / 2, (FH - BOARD_D) / 2, R / 2],
  ];
  const frameMat = new THREE.MeshPhysicalMaterial({ map: wallTex, color: new THREE.Color(W.gold ? '#6a5048' : '#d8c8b8'), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.5 });
  const frame = new THREE.Mesh(mergeBoxes(frameBoxes), frameMat);
  frame.castShadow = true; frame.receiveShadow = true;
  LG.add(frame);

  // --- gates: brass bars that sink when their key is taken ---
  gateMeshes = L.gates.map((gr) => {
    const [c0] = keyColor(L, gr.k);
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(c0), metalness: 1, roughness: 0.22, emissive: new THREE.Color(c0), emissiveIntensity: 0.08 });
    const g = new THREE.Group();
    const len = gr.dir === 'h' ? gr.x1 - gr.x0 : gr.y1 - gr.y0;
    const n = 6;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, WALL_H, 10), mat);
      bar.position.set(gr.dir === 'h' ? gr.x0 + t * len : (gr.x0 + gr.x1) / 2, WALL_H / 2, gr.dir === 'h' ? (gr.y0 + gr.y1) / 2 : gr.y0 + t * len);
      bar.castShadow = true;
      g.add(bar);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(gr.dir === 'h' ? len : 0.08, 0.06, gr.dir === 'h' ? 0.08 : len), mat);
    rail.position.set((gr.x0 + gr.x1) / 2, WALL_H - 0.03, (gr.y0 + gr.y1) / 2);
    rail.castShadow = true;
    g.add(rail);
    LG.add(g);
    return { g, rect: gr, open: false, t: 0 };
  });

  // --- keys ---
  keyMeshes = L.keys.map((k) => {
    const [c0, c1] = keyColor(L, k.k);
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(c0), metalness: 1, roughness: 0.2, emissive: new THREE.Color(c1), emissiveIntensity: 0.15 });
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 12, 28), mat); ring.position.y = 0.12;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.22, 10), mat); shaft.position.y = -0.04;
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.03), mat); t1.position.set(0.04, -0.12, 0);
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.03), mat); t2.position.set(0.03, -0.06, 0);
    g.add(ring, shaft, t1, t2);
    g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPRITE, color: new THREE.Color(c0), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.scale.set(0.8, 0.8, 1);
    const holder = new THREE.Group();
    holder.add(g, glow);
    holder.position.set(k.x, 0.34, k.y);
    LG.add(holder);
    return { holder, g, glow, k, got: false, t: 0 };
  });

  // --- checkpoint ---
  cpMesh = null;
  if (L.cp) {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.27, 0.34, 48), new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.55, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.004;
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.27, 40), new THREE.MeshBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.1, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.003;
    g.add(ring, disc);
    g.position.set(L.cp.x, 0, L.cp.y);
    LG.add(g);
    cpMesh = g; cpRing = ring;
  }
  // start marker
  {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.25, 0.29, 40), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(L.start.x, 0.003, L.start.y);
    LG.add(ring);
  }

  // --- goal: a lit cup ---
  goalRing = new THREE.Mesh(new THREE.TorusGeometry(HR + 0.02, 0.028, 12, 48), new THREE.MeshStandardMaterial({ color: new THREE.Color(W.glow), emissive: new THREE.Color(W.glow), emissiveIntensity: 1.4, metalness: 0.4, roughness: 0.3 }));
  goalRing.rotation.x = -Math.PI / 2; goalRing.position.set(L.goal.x, 0.01, L.goal.y);
  LG.add(goalRing);
  const gb = new THREE.Mesh(new THREE.CircleGeometry(HR, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(W.glow) }));
  gb.rotation.x = -Math.PI / 2; gb.position.set(L.goal.x, -BOARD_D + 0.08, L.goal.y);
  LG.add(gb);
  goalGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: SPRITE, color: new THREE.Color(W.glow), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  goalGlow.position.set(L.goal.x, 0.12, L.goal.y); goalGlow.scale.set(1.5, 1.5, 1);
  LG.add(goalGlow);
  goalLight = new THREE.PointLight(new THREE.Color(W.glow), 1.6, 2.2, 2);
  goalLight.position.set(L.goal.x, 0.25, L.goal.y);
  LG.add(goalLight);

  // --- frost / moss patches ---
  patchRects = L.patches;
  for (const p of L.patches) {
    const w = p.x1 - p.x0, h = p.y1 - p.y0;
    const t = tex(patchCanvas(p.type, w, h));
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const mat = p.type === 'frost'
      ? new THREE.MeshPhysicalMaterial({ map: t, transparent: true, opacity: 0.92, roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })
      : new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 1, envMapIntensity: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(p.x0 + w / 2, 0.004, p.y0 + h / 2);
    m.receiveShadow = true;
    LG.add(m);
  }

  // --- marble ---
  ball = new THREE.Mesh(new THREE.SphereGeometry(BR, 48, 32), ballMaterial(prog.skin));
  ball.castShadow = true;
  LG.add(ball);
  blob = new THREE.Mesh(new THREE.PlaneGeometry(BR * 3.6, BR * 3.6), new THREE.MeshBasicMaterial({ map: BLOB, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  blob.rotation.x = -Math.PI / 2;
  blob.renderOrder = 2;
  LG.add(blob);

  // burst particles live in the level group so they lean with the board
  burst.init(LG);

  // shadow camera to cover the board
  const ext = Math.max(C, R) / 2 + 1.2;
  Object.assign(sun.shadow.camera, { left: -ext, right: ext, top: ext, bottom: -ext, near: 1, far: 30 });
  sun.shadow.camera.updateProjectionMatrix();

  // dark stages get a dimmer, warmer lamp
  applyTheme();
}

function applyTheme() {
  const dark = matchMedia('(prefers-color-scheme: dark)').matches ? document.documentElement.dataset.theme !== 'light' : document.documentElement.dataset.theme === 'dark';
  hemi.intensity = dark ? 0.45 : 0.75;
  sun.intensity = dark ? 2.0 : 2.4;
  sun.color.set(dark ? 0xffe2b8 : 0xfff0d8);
  scene.environmentIntensity = dark ? 0.42 : 0.6;
  table.material.opacity = dark ? 0.3 : 0.12;
  motes.material.opacity = dark ? 0.75 : 0.45;
}
new MutationObserver(() => applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ======================= particles =======================
const motes = (() => {
  const n = 46, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), sp = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { pos[i * 3] = rnd(-6, 6); pos[i * 3 + 1] = rnd(0.5, 4); pos[i * 3 + 2] = rnd(-7, 7); sp[i * 3] = rnd(-0.06, 0.06); sp[i * 3 + 1] = rnd(0.02, 0.08); sp[i * 3 + 2] = rnd(-0.05, 0.05); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: SPRITE, size: 0.12, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff2cf }));
  m.userData.sp = sp;
  scene.add(m);
  return m;
})();
function stepMotes(dt) {
  const p = motes.geometry.attributes.position, a = p.array, sp = motes.userData.sp;
  for (let i = 0; i < a.length; i += 3) {
    a[i] += sp[i] * dt + Math.sin(performance.now() / 1700 + i) * 0.002;
    a[i + 1] += sp[i + 1] * dt;
    a[i + 2] += sp[i + 2] * dt;
    if (a[i + 1] > 4.2) { a[i + 1] = 0.4; a[i] = rnd(-6, 6); a[i + 2] = rnd(-7, 7); }
  }
  p.needsUpdate = true;
}
const burst = {
  n: 160, pts: null, life: null, vel: null, col: null, i: 0,
  init(parent) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(this.n * 3).fill(-99);
    this.col = new Float32Array(this.n * 3);
    this.vel = new Float32Array(this.n * 3);
    this.life = new Float32Array(this.n);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ map: SPRITE, size: 0.13, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.pts.frustumCulled = false;
    parent.add(this.pts);
  },
  emit(x, y, z, count, color, speed = 1.6, up = 1.4) {
    if (reduced) count = Math.ceil(count / 3);
    const c = new THREE.Color(color);
    for (let k = 0; k < count; k++) {
      const i = this.i = (this.i + 1) % this.n;
      const a = Math.random() * Math.PI * 2, s = rnd(0.3, 1) * speed;
      this.pos.set([x, y, z], i * 3);
      this.vel.set([Math.cos(a) * s, rnd(0.4, 1) * up, Math.sin(a) * s], i * 3);
      const tint = rnd(0.75, 1.1);
      this.col.set([c.r * tint, c.g * tint, c.b * tint], i * 3);
      this.life[i] = rnd(0.6, 1.1);
    }
  },
  step(dt) {
    if (!this.pts) return;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue;
      this.life[i] -= dt;
      const o = i * 3;
      this.vel[o + 1] -= 2.6 * dt;
      const d = Math.exp(-2.2 * dt);
      this.vel[o] *= d; this.vel[o + 2] *= d;
      this.pos[o] += this.vel[o] * dt; this.pos[o + 1] += this.vel[o + 1] * dt; this.pos[o + 2] += this.vel[o + 2] * dt;
      if (this.life[i] <= 0) this.pos[o + 1] = -99;
      const f = clamp(this.life[i] * 1.4, 0, 1);
      this.col[o] *= f < 1 ? 0.97 : 1; this.col[o + 1] *= f < 1 ? 0.97 : 1; this.col[o + 2] *= f < 1 ? 0.97 : 1;
    }
    this.pts.geometry.attributes.position.needsUpdate = true;
    this.pts.geometry.attributes.color.needsUpdate = true;
  },
};

// ======================= layout =======================
function fit() {
  if (!L) return;
  const w = Math.max(1, stageEl.clientWidth), h = Math.max(1, stageEl.clientHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  rot = w / h > 1.12 && L.r > L.c;
  view.rotation.y = rot ? Math.PI / 2 : 0;
  const F = K.FRAME_T;
  const bw = (rot ? L.r : L.c) + 2 * F + 0.25, bh = (rot ? L.c : L.r) + 2 * F + 0.25;
  const vf = THREE.MathUtils.degToRad(camera.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  camDist = Math.max((bh / 2) / Math.tan(vf / 2) * 1.12, (bw / 2) / Math.tan(hf / 2) * 1.06) + 0.6;
  camera.updateProjectionMatrix();
}
const CAM_TILT = THREE.MathUtils.degToRad(13);
function placeCamera(dt) {
  camIntro = Math.max(0, camIntro - dt * 1.3);
  const k = reduced ? 0 : ease(camIntro) * 0.35;
  const d = camDist * (1 + k);
  const sway = reduced ? 0 : Math.sin(performance.now() / 4200) * 0.06;
  camera.position.set(sway, d * Math.cos(CAM_TILT), d * Math.sin(CAM_TILT) + 0.2);
  camera.lookAt(0, 0, 0.2);
}

// ======================= input =======================
const inp = { sx: 0, sy: 0, kx: 0, ky: 0, cx: 0, cy: 0, bot: null };
let mode = prog.mode === 'tilt' || (prog.mode === 'hover' && coarse) ? 'stick' : prog.mode; // tilt needs a fresh permission each visit
const hasTilt = typeof window.DeviceOrientationEvent !== 'undefined' && coarse;
let tiltOn = false, tilt0 = null, tiltRaw = null, tiltSeen = 0;

// floating joystick
const stick = $('stick'), knob = $('knob');
let drag = null;
const STICK_R = 62;
function stickAt(x, y) { stick.style.left = x + 'px'; stick.style.top = y + 'px'; }
canvas.addEventListener('pointerdown', (e) => {
  audio();
  if (mode === 'tilt') { recenter(true); return; }
  if (mode === 'hover') return;
  if (drag) return;
  const r = stageEl.getBoundingClientRect();
  drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top };
  canvas.setPointerCapture(e.pointerId);
  canvas.classList.add('grab');
  stickAt(drag.ox, drag.oy);
  knob.style.transform = '';
  stick.classList.add('on');
  hideGhost();
});
canvas.addEventListener('pointermove', (e) => {
  if (mode === 'hover') {
    const r = stageEl.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2, ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    inp.sx = clamp(nx * 1.35, -1, 1); inp.sy = clamp(ny * 1.35, -1, 1);
    return;
  }
  if (!drag || e.pointerId !== drag.id) return;
  let dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
  const d = Math.hypot(dx, dy), R = STICK_R - 10;
  if (d > R) { dx *= R / d; dy *= R / d; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  const m = Math.min(1, d / R), curve = m < 0.06 ? 0 : Math.pow((m - 0.06) / 0.94, 1.25);
  const a = Math.atan2(dy, dx);
  inp.sx = Math.cos(a) * curve; inp.sy = Math.sin(a) * curve;
});
const endDrag = (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  drag = null;
  inp.sx = inp.sy = 0;
  knob.style.transform = '';
  stick.classList.remove('on');
  canvas.classList.remove('grab');
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointerleave', () => { if (mode === 'hover') { inp.sx = inp.sy = 0; } });

const keys = new Set();
addEventListener('keydown', (e) => {
  if (!$('endSheet').hidden || !$('levelSheet').hidden) {
    if (e.key === 'Escape') closeLevels();
    if (e.key === 'Enter' && !$('endSheet').hidden) $('bNext').click();
    return;
  }
  if (!$('startCard').hidden) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('bGo').click(); } return; }
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) { keys.add(k); e.preventDefault(); audio(); hideGhost(); }
  if (k === 'r') restart();
});
addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => { keys.clear(); inp.sx = inp.sy = 0; });

// phone tilt: the in-screen part of gravity, measured from the pose the phone had when the level started
function onOrient(e) {
  if (e.beta == null || e.gamma == null) return;
  const b = THREE.MathUtils.degToRad(e.beta), g = THREE.MathUtils.degToRad(e.gamma);
  let dx = Math.cos(b) * Math.sin(g), dy = Math.sin(b);
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  const a = ((ang % 360) + 360) % 360;
  if (a === 90) [dx, dy] = [dy, -dx];
  else if (a === 270) [dx, dy] = [-dy, dx];
  else if (a === 180) [dx, dy] = [-dx, -dy];
  tiltRaw = { x: dx, y: dy };
  tiltSeen++;
  if (!tilt0) tilt0 = { ...tiltRaw };
}
function recenter(show) {
  if (tiltRaw) tilt0 = { ...tiltRaw };
  if (show) banner('Board levelled', 'soft', 900);
}
async function enableTilt() {
  try {
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') { banner('Tilt needs motion access, using the stick', 'soft', 2200); return false; }
    }
  } catch (e) { return false; }
  if (!tiltOn) { addEventListener('deviceorientation', onOrient); tiltOn = true; }
  tilt0 = null; tiltSeen = 0;
  setTimeout(() => {
    if (mode === 'tilt' && tiltSeen === 0) { banner('No tilt sensor found, using the stick', 'soft', 2400); setMode('stick'); }
  }, 1500);
  return true;
}
async function setMode(m) {
  if (m === 'tilt' && !(await enableTilt())) m = 'stick';
  mode = m;
  prog.mode = m; save();
  inp.sx = inp.sy = 0;
  canvas.classList.toggle('hover', m === 'hover');
  const lab = { stick: 'Stick', tilt: 'Tilt', hover: 'Mouse' }[m];
  $('ctrlLabel').textContent = lab;
  $('bCtrl').classList.toggle('tilt', m === 'tilt');
  $('bCtrl').setAttribute('aria-label', `Control: ${lab}. Change control`);
  $('ctrlIcon').innerHTML = m === 'tilt'
    ? '<rect x="7" y="3" width="10" height="18" rx="2.5" transform="rotate(-14 12 12)"/><path d="M3 8a10 10 0 0 0 0 8M21 8a10 10 0 0 1 0 8"/>'
    : m === 'hover'
      ? '<rect x="7" y="3" width="10" height="17" rx="5"/><path d="M12 7v3"/>'
      : '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/>';
  if (m === 'tilt') banner('Tilt your phone. Tap the board to level it.', 'soft', 2400);
  if (m === 'hover') banner('Move the mouse over the board to tilt it', 'soft', 2200);
}

function readInput(dt) {
  // keyboard eases in, so a key press is a smooth lean rather than a jolt
  const kx = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  const ky = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
  const kr = 1 - Math.exp(-dt * 5);
  inp.kx += (kx * 0.85 - inp.kx) * kr; inp.ky += (ky * 0.85 - inp.ky) * kr;
  let tx = inp.sx + inp.kx, ty = inp.sy + inp.ky;
  if (mode === 'tilt' && tiltRaw && tilt0) {
    const range = Math.sin(THREE.MathUtils.degToRad(17));
    let ax = (tiltRaw.x - tilt0.x) / range, ay = (tiltRaw.y - tilt0.y) / range;
    const m = Math.hypot(ax, ay);
    if (m < 0.05) ax = ay = 0;
    tx += ax; ty += ay;
  }
  if (inp.bot) { const b = inp.bot(); tx = b.x; ty = b.y; }
  const m = Math.hypot(tx, ty);
  if (m > 1) { tx /= m; ty /= m; }
  // the board follows the input with a little weight
  const r = 1 - Math.exp(-dt * 11);
  inp.cx += (tx - inp.cx) * r; inp.cy += (ty - inp.cy) * r;
  if (!started && phase === 'play' && Math.hypot(inp.cx, inp.cy) > 0.1) started = true;
}
/** Screen tilt -> board-space acceleration direction. */
const toBoard = (sx, sy) => (rot ? { x: -sy, y: sx } : { x: sx, y: sy });
const toScreen = (bx, by2) => (rot ? { x: by2, y: -bx } : { x: bx, y: by2 });

// ======================= physics =======================
const surfaceAt = (x, y) => { for (const p of patchRects) if (x > p.x0 && x < p.x1 && y > p.y0 && y < p.y1) return p.type; return 'wood'; };
let impact = 0, impactMetal = false;
function step(h) {
  const t = toBoard(inp.cx, inp.cy);
  let ax = t.x * ACC, ay = t.y * ACC;
  const surf = surfaceAt(px, py);
  const fr = surf === 'frost' ? 0.06 : surf === 'moss' ? 3.4 : 0.42;
  // hole lips: once the marble's centre is past the rim it is pulled in
  let inLip = false;
  const pits = L.holes;
  for (let k = 0; k <= pits.length; k++) {
    const hh = k < pits.length ? pits[k] : L.goal, goal = k === pits.length;
    const dx = hh.x - px, dy = hh.y - py, d = Math.hypot(dx, dy);
    const rim = goal ? HR + 0.03 : HR;
    if (d < rim) {
      inLip = true;
      const pull = (goal ? 34 : 28) * (1 - d / rim) + 3;
      ax += (dx / (d || 1)) * pull; ay += (dy / (d || 1)) * pull;
      if (d < (goal ? 0.17 : 0.13)) { startFall(hh, goal); return; }
    }
  }
  if (inLip && !lipSound) SFX.lip();
  lipSound = inLip;
  vx += ax * h; vy += ay * h;
  const damp = Math.exp(-fr * h);
  vx *= damp; vy *= damp;
  let sp = Math.hypot(vx, vy);
  const rr = (surf === 'frost' ? 0.04 : 0.3) * h;
  if (sp > 0) { const ns = Math.max(0, sp - rr); vx *= ns / sp; vy *= ns / sp; sp = ns; }
  if (sp > VMAX) { vx *= VMAX / sp; vy *= VMAX / sp; }
  px += vx * h; py += vy * h;
  for (let it = 0; it < 2; it++) {
    for (const r of solids) {
      if (r.gate && r.gate.open) continue;
      const qx = clamp(px, r.x0, r.x1), qy = clamp(py, r.y0, r.y1);
      let dx = px - qx, dy = py - qy;
      const d2 = dx * dx + dy * dy;
      if (d2 >= BR * BR) continue;
      let d = Math.sqrt(d2), nx, ny;
      if (d < 1e-6) {
        const l = px - r.x0, rr2 = r.x1 - px, tp = py - r.y0, bt = r.y1 - py, m = Math.min(l, rr2, tp, bt);
        if (m === l) { nx = -1; ny = 0; px = r.x0; } else if (m === rr2) { nx = 1; ny = 0; px = r.x1; } else if (m === tp) { nx = 0; ny = -1; py = r.y0; } else { nx = 0; ny = 1; py = r.y1; }
        d = 0;
      } else { nx = dx / d; ny = dy / d; }
      px += nx * (BR - d); py += ny * (BR - d);
      const vn = vx * nx + vy * ny;
      if (vn < 0) {
        const rest = -vn > 0.35 ? 0.4 : 0;
        vx -= (1 + rest) * vn * nx; vy -= (1 + rest) * vn * ny;
        // no friction along the wall: contact repeats every step, so even a small loss here feels like glue
        if (-vn > impact) { impact = -vn; impactMetal = !!r.gate; }
      }
    }
  }
  // keys & checkpoint
  for (const km of keyMeshes) {
    if (km.got) continue;
    if (Math.hypot(km.k.x - px, km.k.y - py) < 0.46) takeKey(km);
  }
  if (L.cp && !cpOn && Math.hypot(L.cp.x - px, L.cp.y - py) < 0.42) {
    cpOn = true;
    SFX.cp();
    banner('Checkpoint saved', 'teal', 1300);
    burst.emit(L.cp.x, 0.1, L.cp.y, 26, '#5eead4', 1.2, 1.2);
  }
}
function takeKey(km) {
  km.got = true; km.t = 0;
  keysGot.push(km.k.k);
  SFX.key();
  burst.emit(km.k.x, 0.35, km.k.y, 40, keyColor(L, km.k.k)[0], 1.8, 1.8);
  const gm = gateMeshes.find((g) => g.rect.k === km.k.k);
  if (gm) { gm.open = true; gm.t = 0; setTimeout(() => SFX.gate(), 150); }
  banner(`The ${keyName(L, km.k.k)} gate is open`, '', 1500);
  drawHud();
}
const fallLog = [];
function startFall(hh, goal) {
  if (!goal && TEST) fallLog.push({ hole: hh, x: px, y: py, vx, vy, t: inp.cx.toFixed(2) + ',' + inp.cy.toFixed(2) });
  phase = goal ? 'goal' : 'fall';
  phaseT = 0;
  fallHole = { x: hh.x, y: hh.y, fx: px, fy: py, vx, vy };
  rollSound(0, false);
  if (goal) { winTime = tRun; SFX.win(); burst.emit(hh.x, 0.15, hh.y, 70, WORLDS[L.world].glow, 1.6, 2.4); }
  else {
    SFX.fall();
    falls++;
    $('falls').textContent = falls; GS.bump('falls');
    $('fallChip').classList.add('hit'); setTimeout(() => $('fallChip').classList.remove('hit'), 900);
  }
}
let winTime = 0;
function respawn() {
  const at = cpOn && L.cp ? L.cp : L.start;
  px = at.x; py = at.y; vx = vy = 0;
  by = 1.6; dropV = 0; bounces = 0;
  phase = 'drop';
  ball.scale.setScalar(1);
}

// ======================= HUD & banners =======================
let bannerT = 0;
function banner(text, cls = '', ms = 1400) {
  const b = $('banner');
  b.textContent = text; b.className = 'tw-banner' + (cls ? ' ' + cls : ''); b.hidden = false;
  b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  clearTimeout(bannerT);
  bannerT = setTimeout(() => { b.hidden = true; }, ms);
}
const KEY_SVG = '<svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="4.5"/><path d="M11.2 11.2 20 20M16.5 16.5l2.5-2.5M14 14l2-2"/></svg>';
function drawHud() {
  const hud = $('hud');
  hud.innerHTML = '';
  for (const k of L.keys) {
    const el = document.createElement('div');
    el.className = 'tw-key' + (keysGot.includes(k.k) ? ' got' : '');
    el.style.setProperty('--kc', keyColor(L, k.k)[0]);
    el.innerHTML = KEY_SVG + `<span>${keysGot.includes(k.k) ? 'Got it' : (L.keys.length > 1 ? (k.k ? 'Gold key' : 'Silver key') : 'Find the key')}</span>`;
    hud.append(el);
  }
}
let shownSec = -1;
function drawTime() {
  const ms = phase === 'goal' || phase === 'done' ? winTime : tRun;
  const s = Math.floor(ms / 1000);
  if (s !== shownSec) { shownSec = s; $('time').textContent = fmt(ms); }
}
function showGhost() { if (mode === 'stick' && !prog.seenStick) $('ghost').hidden = false; }
function hideGhost() { if (!$('ghost').hidden) { $('ghost').hidden = true; prog.seenStick = true; save(); } }

// ======================= levels =======================
function loadLevel(i) {
  li = clamp(i, 0, TOTAL - 1);
  GS.level(li + 1);
  L = buildLevel(li);
  prog.last = li + 1; save();
  stageEl.dataset.world = L.world;
  motes.material.color.set(WORLDS[L.world].mote);
  solids = [...L.frame, ...L.walls, ...L.gates.map((g) => ({ ...g, gate: null }))];
  buildScene();
  // link gate rects to their meshes
  solids.filter((s) => s.k !== undefined && s.dir).forEach((s) => { s.gate = gateMeshes.find((g) => g.rect.k === s.k && g.rect.x0 === s.x0 && g.rect.y0 === s.y0); });
  falls = 0; started = false; tRun = 0; cpOn = false; keysGot = []; winTime = 0; shownSec = -1;
  inp.cx = inp.cy = 0;
  respawn();
  by = 2.4;
  camIntro = 1;
  fit();
  const diff = GS.diff(li, TOTAL);
  GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL} · ${WORLDS[L.world].name}`, title: L.name, tag: diff });
  if (L.tip) GS.note('Tip:', L.tip); else GS.note();
  $('par').textContent = fmt(L.par * 1000);
  $('falls').textContent = '0';
  drawHud();
  drawTime();
  if (mode === 'tilt') tilt0 = null; // level the board to however the phone is held now
  $('endSheet').hidden = true;
  SFX.whoosh();
}
function restart() { SFX.ui(); loadLevel(li); }

function finish() {
  phase = 'done';
  const ms = winTime;
  const underPar = ms <= L.par * 1000;
  const stars = 1 + (falls === 0 ? 1 : 0) + (underPar ? 1 : 0);
  const n = li + 1;
  const before = totalStars();
  const prevBest = prog.best[n];
  prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
  prog.best[n] = prevBest === undefined ? Math.round(ms) : Math.min(prevBest, Math.round(ms));
  prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
  save();
  GS.win(stars, { ms: Math.round(ms) });
  const after = totalStars();
  const fresh = SKINS.find((s) => s.need > before && s.need <= after);

  $('endKicker').textContent = `Level ${n} · ${WORLDS[L.world].name}`;
  $('endTitle').textContent = stars === 3 ? ['Flawless roll!', 'Silky smooth!', 'Perfect run!'][n % 3] : ['Rolled home!', 'Made it!', 'Nicely done!'][n % 3];
  const st = $('endStars'); st.innerHTML = '';
  for (let k = 0; k < 3; k++) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.innerHTML = '<path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z"/>';
    if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.15 + k * 0.16}s`; setTimeout(() => SFX.star(k), 250 + k * 160); }
    st.append(s);
  }
  const goals = [
    ['Reached the cup', '', true],
    ['No falls', falls ? `${falls} fall${falls > 1 ? 's' : ''}` : '', falls === 0],
    [`Under par ${fmt(L.par * 1000)}`, fmt(ms), underPar],
  ];
  $('endGoals').innerHTML = goals.map(([a, b, ok]) => `<li class="${ok ? 'ok' : ''}"><i></i>${a}<b>${b}</b></li>`).join('');
  const best = prog.best[n];
  $('endNote').textContent = prevBest !== undefined && ms < prevBest ? `New best time: ${fmt(ms)}` : `Best time: ${fmt(best)}`;
  $('endUnlock').hidden = !fresh;
  if (fresh) $('endUnlock').textContent = `New marble unlocked: ${fresh.name}. Pick it in Levels.`;
  $('bNext').textContent = n >= TOTAL ? 'Play level 1' : 'Next level';
  $('endSheet').hidden = false;
}

// ======================= frame loop =======================
let lastT = performance.now(), acc = 0;
function frame(now, manual) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  readInput(dt);
  const paused = !$('levelSheet').hidden || !$('startCard').hidden || (document.hidden && !manual);
  impact = 0;
  if (L && !paused) {
    if (phase === 'play') {
      acc += dt;
      let n = 0;
      while (acc >= H && n < 20 && phase === 'play') { step(H); acc -= H; n++; }
      if (acc > H) acc = 0;
      if (impact > 0.3) SFX.knock(impact, impactMetal);
      const surf = surfaceAt(px, py);
      rollSound(Math.hypot(vx, vy), true, surf);
    } else if (phase === 'fall' || phase === 'goal') {
      phaseT += dt;
      const t = ease(phaseT / 0.35);
      px = lerp(fallHole.fx, fallHole.x, t); py = lerp(fallHole.fy, fallHole.y, t);
      by = -Math.pow(phaseT / 0.5, 2) * 0.45;
      vx = fallHole.vx * (1 - t); vy = fallHole.vy * (1 - t);
      if (phase === 'fall' && phaseT > 0.85) respawn();
      if (phase === 'goal' && phaseT > 1.0) finish();
    } else if (phase === 'drop') {
      dropV -= 14 * dt;
      by += dropV * dt;
      if (by <= 0) {
        by = 0;
        if (dropV < -1.2 && bounces < 3) { SFX.land(bounces); dropV = -dropV * 0.32; bounces++; if (!reduced) burst.emit(px, 0.02, py, 6, '#ffffff', 0.4, 0.3); }
        else { dropV = 0; phase = 'play'; acc = 0; }
      }
    }
    if (started && (phase === 'play' || phase === 'fall' || phase === 'drop')) tRun += dt * 1000;
  } else if (paused) rollSound(0, false);
  if (!L) { if (!manual) requestAnimationFrame(frame); return; }

  // ---- visuals ----
  pivot.rotation.x = inp.cy * MAX_TILT;
  pivot.rotation.z = -inp.cx * MAX_TILT;
  // marble: rolls without slipping, dips into a hole lip
  let dip = 0;
  if (phase === 'play') {
    for (const hh of L.holes) { const d = Math.hypot(hh.x - px, hh.y - py); if (d < HR) dip = Math.max(dip, (1 - d / HR) * 0.09); }
    const d = Math.hypot(L.goal.x - px, L.goal.y - py); if (d < HR) dip = Math.max(dip, (1 - d / HR) * 0.09);
  }
  const sp = Math.hypot(vx, vy);
  if (sp > 1e-4) {
    const axis = new THREE.Vector3(vy, 0, -vx).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(axis, (sp * dt) / BR);
    ballQ.premultiply(q);
  }
  ball.quaternion.copy(ballQ);
  ball.position.set(px, BR + by - dip, py);
  if (phase === 'goal' || phase === 'fall') ball.scale.setScalar(Math.max(0.55, 1 - phaseT * 0.4));
  blob.position.set(px, 0.003, py);
  const lift = Math.max(0, by);
  blob.scale.setScalar(1 + lift * 0.6);
  blob.material.opacity = phase === 'fall' || phase === 'goal' ? Math.max(0, 1 - phaseT * 3) : clamp(1 - lift * 0.5, 0.15, 1);

  const tt = now / 1000;
  goalRing.material.emissiveIntensity = 1.1 + Math.sin(tt * 2.4) * 0.4;
  goalGlow.material.opacity = 0.42 + Math.sin(tt * 2.4) * 0.14;
  goalLight.intensity = 1.4 + Math.sin(tt * 2.4) * 0.4;
  if (Math.random() < dt * 5 && !reduced) burst.emit(L.goal.x + rnd(-0.15, 0.15), 0.02, L.goal.y + rnd(-0.15, 0.15), 1, WORLDS[L.world].glow, 0.08, 0.7);
  for (const km of keyMeshes) {
    if (km.got) {
      km.t += dt;
      const s = Math.max(0, 1 - km.t * 2.2);
      km.holder.scale.setScalar(s * (1 + km.t));
      km.holder.position.y = 0.34 + km.t * 1.2;
      km.holder.visible = s > 0;
    } else {
      km.g.rotation.y = tt * 1.8;
      km.holder.position.y = 0.34 + Math.sin(tt * 2.2 + km.k.x) * 0.05;
      km.glow.material.opacity = 0.45 + Math.sin(tt * 3) * 0.12;
    }
  }
  for (const gm of gateMeshes) {
    if (!gm.open) continue;
    gm.t += dt;
    const k = ease(gm.t / 0.7);
    gm.g.position.y = -k * (WALL_H + 0.02);
    gm.g.visible = k < 1;
  }
  if (cpMesh) {
    cpRing.material.opacity = cpOn ? 0.95 : 0.45 + Math.sin(tt * 3) * 0.12;
    cpRing.material.color.set(cpOn ? 0x5eead4 : 0x2dd4bf);
    cpMesh.children[1].material.opacity = cpOn ? 0.35 : 0.1;
  }
  burst.step(dt);
  stepMotes(dt);
  placeCamera(dt);
  drawTime();
  music(now);
  if (!manual) { renderer.render(scene, camera); requestAnimationFrame(frame); }
}

// ======================= buttons & sheets =======================
const syncSound = () => {
  $('bSound').setAttribute('aria-pressed', String(prog.sound));
  $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
  $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
  if (AU.ac) AU.master.gain.setTargetAtTime(prog.sound ? 0.9 : 0, AU.ac.currentTime, 0.05);
};
$('bSound').onclick = () => {
  prog.sound = !prog.sound; save(); syncSound();
  try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
  audio();
  if (prog.sound) SFX.cp();
};
$('bRetry').onclick = restart;
$('bAgain').onclick = () => loadLevel(li);
$('bNext').onclick = () => loadLevel(li + 1 >= TOTAL ? 0 : li + 1);
$('bCtrl').onclick = () => {
  audio(); SFX.ui();
  const order = hasTilt ? ['stick', 'tilt'] : ['stick', 'hover'];
  setMode(order[(order.indexOf(mode) + 1) % order.length]);
};
$('musicToggle').onchange = (e) => {
  prog.music = e.target.checked; save();
  if (AU.ac) AU.mus.gain.setTargetAtTime(prog.music ? 0.55 : 0, AU.ac.currentTime, 0.2);
};

function openLevels() {
  const groups = $('levelGroups'); groups.innerHTML = '';
  const all = devAll();
  for (let w = 0; w < WORLDS.length; w++) {
    const sec = document.createElement('section');
    const idx = SPECS.map((s, k) => (s.w === w ? k : -1)).filter((k) => k >= 0);
    const got = idx.reduce((a, k) => a + (prog.stars[k + 1] || 0), 0);
    sec.innerHTML = `<h3><i style="--sw:${WORLDS[w].sw}"></i>${WORLDS[w].name}<span>${got}/${idx.length * 3} ★</span></h3>`;
    const grid = document.createElement('div'); grid.className = 'grid';
    for (const k of idx) {
      const n = k + 1, s = prog.stars[n] || 0, locked = !all && n > prog.unlocked;
      const b = document.createElement('button'); b.type = 'button';
      b.disabled = locked;
      if (n === li + 1) b.classList.add('cur');
      b.innerHTML = locked
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
        : `${n}<small>${'<b>★</b>'.repeat(s)}${'★'.repeat(3 - s)}</small>`;
      b.setAttribute('aria-label', locked ? `Level ${n}, locked` : `Level ${n}, ${SPECS[k].name}, ${s} stars`);
      b.title = SPECS[k].name;
      b.onclick = () => { closeLevels(); loadLevel(k); };
      grid.append(b);
    }
    sec.append(grid);
    groups.append(sec);
  }
  $('totalStars').textContent = `${totalStars()} of ${TOTAL * 3} stars`;
  drawSkins();
  $('musicToggle').checked = prog.music;
  $('levelSheet').hidden = false;
}
function drawSkins() {
  const box = $('skins'); box.innerHTML = '';
  const have = totalStars();
  for (const s of SKINS) {
    const b = document.createElement('button'); b.type = 'button';
    const ok = have >= s.need || devAll();
    b.disabled = !ok;
    if (prog.skin === s.id) b.classList.add('cur');
    b.innerHTML = `<i style="--ball:${s.css}"></i>${s.name}${ok ? '' : `<small>${s.need} ★</small>`}`;
    b.setAttribute('aria-label', ok ? `${s.name} marble` : `${s.name} marble, unlocks at ${s.need} stars`);
    b.onclick = () => {
      prog.skin = s.id; save(); SFX.ui();
      if (ball) { ball.material.dispose(); ball.material = ballMaterial(s.id); }
      drawSkins();
    };
    box.append(b);
  }
}
function closeLevels() { $('levelSheet').hidden = true; }
$('bLevels').onclick = () => { SFX.ui(); openLevels(); };
$('bClose').onclick = closeLevels;
$('levelSheet').addEventListener('click', (e) => { if (e.target.id === 'levelSheet') closeLevels(); });

// start card: the first tap also unlocks audio (and the motion permission on iPhone)
function showStart() {
  $('startCard').hidden = false;
  $('startSub').textContent = li > 0 ? `Level ${li + 1} · ${L.name}` : 'Tilt the board. Roll the marble home.';
  $('bGo').textContent = li > 0 ? 'Continue' : 'Play';
  $('bGoTilt').hidden = !hasTilt;
  $('startHint').textContent = hasTilt ? 'Drag on the board like a joystick, or tilt your phone.' : 'Drag on the board like a joystick, move the mouse (Controls), or use the arrow keys.';
}
$('bGo').onclick = () => { audio(); SFX.whoosh(); $('startCard').hidden = true; if (mode === 'tilt') setMode('stick'); showGhost(); };
$('bGoTilt').onclick = async () => { audio(); $('startCard').hidden = true; await setMode('tilt'); };

document.addEventListener('visibilitychange', () => { if (document.hidden) rollSound(0, false); });
GS.onResize(() => fit());

// ======================= boot =======================
syncSound();
setMode(mode);
let first = clamp((prog.last || 1) - 1, 0, TOTAL - 1);
if (!devAll() && first + 1 > prog.unlocked) first = prog.unlocked - 1;
loadLevel(first);
showStart();
requestAnimationFrame(frame);

// ======================= test hooks =======================
/** A simple autopilot that steers along the solver's route: used to check that levels can be rolled and to time them. */
let botSpeed = 2;
function makeBot() {
  let idx = 0;
  const nearest = () => { let b = 0, bd = 1e9; L.route.forEach((p, k) => { const d = Math.hypot(p.x - px, p.y - py); if (d < bd) { bd = d; b = k; } }); return b; };
  return () => {
    if (phase !== 'play') { idx = -1; return { x: 0, y: 0 }; }
    if (idx < 0) idx = nearest();
    const R = L.route;
    while (idx < R.length - 1 && Math.hypot(R[idx].x - px, R[idx].y - py) < 0.3) idx++;
    // skip ahead if we are already nearer a later point, but never past a key we still need
    let stop = R.length;
    for (const km of keyMeshes) if (!km.got) { let b = 0, bd = 1e9; R.forEach((p, k) => { const d = Math.hypot(p.x - km.k.x, p.y - km.k.y); if (d < bd) { bd = d; b = k; } }); if (b >= idx) stop = Math.min(stop, b + 1); }
    for (let k = idx + 1; k < Math.min(stop, idx + 6); k++) if (Math.hypot(R[k].x - px, R[k].y - py) < Math.hypot(R[idx].x - px, R[idx].y - py)) idx = k;
    const tg = R[Math.min(R.length - 1, idx + 1)];
    let dx = tg.x - px, dy = tg.y - py;
    const d = Math.hypot(dx, dy) || 1;
    // a careful player: slow near holes and on frost
    let vmax = botSpeed;
    for (let k = idx; k < Math.min(R.length, idx + 9); k++) {
      const p = k === idx ? { x: px, y: py } : R[k];
      let near = 9;
      for (const hh of L.holes) near = Math.min(near, Math.hypot(hh.x - p.x, hh.y - p.y) - HR);
      vmax = Math.min(vmax, 0.45 + near * 2.6 + (k - idx) * 0.12);
    }
    vmax = Math.max(0.45, vmax);
    if (surfaceAt(px, py) === 'frost') vmax *= 0.6;
    const dvx = (dx / d) * vmax - vx, dvy = (dy / d) * vmax - vy;
    let bx = dvx * 0.7, byy = dvy * 0.7;
    const m = Math.hypot(bx, byy); if (m > 1) { bx /= m; byy /= m; }
    return toScreen(bx, byy);
  };
}
window.__tw = {
  loadLevel, buildLevel,
  fallLog, get L() { return L; }, get phase() { return phase; }, get falls() { return falls; }, get pos() { return { x: px, y: py, vx, vy }; },
  autoplay(on = true, speed = 2) { botSpeed = speed; inp.bot = on ? makeBot() : null; },
  start() { $('startCard').hidden = true; },
  /** Run the game without drawing for up to `sec` seconds; stops at the win. */
  sim(sec = 60) {
    const steps = Math.round(sec * 60);
    let t = lastT;
    for (let k = 0; k < steps; k++) {
      t += 1000 / 60;
      frame(t, true);
      if (phase === 'done' || !$('endSheet').hidden) break;
    }
    return { phase, falls, ms: Math.round(winTime), par: L.par * 1000 };
  },
};
