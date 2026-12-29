/* Patchlands: sew land on a cutting mat, snip rivals' threads. The rules are in world.js. This is the rest: drawing
   (three.js), difficulty, HUD, sound, menu and the save. Playing with friends: the match runs on the server, follow.js keeps
   this copy of it, and /shared/online.js has the room and the connection. Shared helpers: /shared/gshell.js (play reports and account sync). */
import * as THREE from './three.min.js';
import { Follower, STEP } from './follow.js';
import { BOTS, C, CELLS, LASTS, MODES, NAMES, NMAX, OFF, OUT, Path, R, STYLES, W, WORN, World, angd, brainOf, ci, cw, levelOf, toThread } from './world.js';

const $ = (id) => document.getElementById(id);
const { PI, sin, cos, hypot, atan2, min, max, abs, floor, random, round } = Math;
const TAU = PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, k) => a + (b - a) * k;
const rnd = (a, b) => a + random() * (b - a);
const pick = (a) => a[floor(random() * a.length)];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* =====================================================================  saved choices  */
const KEY = 'patchlands-v1', GS = window.GS || { level() {}, watch() {}, win() {}, fail() {} };
// stars: best stars per difficulty (1 Easy to 5 Adaptive). bests: biggest share per difficulty, in %. skill: how strong the
// Adaptive rivals are, 0 to 1. Buttons are kept per copy of the save (purse.l[copy] = { c: earned, cs: spent }), so play
// on two devices adds up instead of overwriting.
const S = Object.assign({ name: '', fabric: 0, owned: [0, 1, 2, 3], stars: {}, bests: [0, 0, 0, 0, 0], skill: .35, mode: 0, bot: 2, mat: 0, sound: true, music: true, runs: 0, at: 0 },
  (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
if (!S.stars || typeof S.stars !== 'object') S.stars = {};
if (!Array.isArray(S.bests) || S.bests.length !== 5) S.bests = [0, 0, 0, 0, 0];
S.skill = clamp(Number(S.skill) || .35, .02, .98); S.mode = clamp(S.mode | 0, 0, 4); S.mat = clamp(S.mat | 0, 0, 2); S.bot = clamp(S.bot | 0, 0, 4);
if (!S.purse?.me) S.purse = { me: (crypto.randomUUID?.() || random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24), l: {} };
const purse = () => (S.purse.l[S.purse.me] ||= { c: 0, cs: 0 });
const buttons = () => max(0, Object.values(S.purse.l).reduce((n, x) => n + (x.c || 0) - (x.cs || 0), 0));
const SYNC = window.GS?.sync ? GS.sync('patchlands') : null;
function fromAccount(f) {
  if (!f) return;
  S.bests = S.bests.map((v, i) => max(v, (f.max?.['best.' + (i + 1)] || 0) / 10));
  for (const k of f.has || []) { const i = k.startsWith('fabric:') ? +k.slice(7) : -1; if (i >= 0 && i < 16 && !S.owned.includes(i)) S.owned.push(i); }
  for (const [id, c] of Object.entries(f.cnt || {})) { const x = (S.purse.l[id] ||= {}); for (const [k, n] of Object.entries(c)) x[k] = max(x[k] || 0, n); }
  const p = f.pick; if (p && p.at > S.at) { S.at = p.at; if (S.owned.includes(p.v?.fabric)) S.fabric = p.v.fabric; if (p.v?.mat >= 0 && p.v.mat < 3) S.mat = p.v.mat; if (p.v?.skill > 0) S.skill = clamp(p.v.skill / 1000, .02, .98); }
}
fromAccount(SYNC?.get());
/** chose: the player just picked something, so this copy's choices are the newest. */
function save(chose) {
  if (chose) S.at = Date.now();
  // a fabric that is only being tried on is not saved
  const keep = { ...S, fabric: S.owned.includes(S.fabric) ? S.fabric : 0 };
  try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* private mode */ }
  SYNC?.put({ max: Object.fromEntries(S.bests.map((v, i) => ['best.' + (i + 1), round(v * 10)]).filter(([, v]) => v)), has: S.owned.map((i) => 'fabric:' + i), cnt: S.purse.l, pick: S.at ? { at: S.at, v: { fabric: keep.fabric, mat: S.mat, skill: round(S.skill * 1000) } } : undefined });
}

/* =====================================================================  fabrics  */
// Every fabric is a seamless 256px tile. `t` is the thread colour used for the trail, stitches and text.
const TILE = 256, TILE_U = 5.2;
const wrap = (g, f) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { g.save(); g.translate(i * TILE, j * TILE); f(g); g.restore(); } };
const grid = (g, n, odd, f) => wrap(g, () => { const s = TILE / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.save(); g.translate((x + .5 + (odd && y % 2 ? .5 : 0)) * s, (y + .5) * s); f(s, x, y); g.restore(); } });
const star = (g, r, n = 5, k = .48) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * PI / n - PI / 2, q = i % 2 ? r * k : r; g.lineTo(cos(a) * q, sin(a) * q); } g.closePath(); g.fill(); };
const bars = (g, c, w, n, a = 1) => { g.globalAlpha = a; g.fillStyle = c; const s = TILE / n; for (let i = 0; i < n; i++) { g.fillRect(i * s, 0, w, TILE); } for (let i = 0; i < n; i++) g.fillRect(0, i * s, TILE, w); g.globalAlpha = 1; };
// Saves and accounts know a fabric by its place in this list: add new ones at the end.
const FABRICS = [
  { name: 'Cherry gingham', t: '#d81f3d', p: 0, d(g) { fill(g, '#fff4f4'); bars(g, '#ee2f4b', 32, 4, .58); } },
  { name: 'Marigold dots', t: '#f39a00', p: 0, d(g) { fill(g, '#ffb81f'); g.fillStyle = '#fffbe9'; grid(g, 4, true, (s) => dot(g, s * .2)); } },
  { name: 'Cobalt stripe', t: '#2457e6', p: 0, d(g) { fill(g, '#2f66f2'); g.fillStyle = '#eef3ff'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 6, 0, 14, TILE); g.fillStyle = '#1c46bf'; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 40, 0, 5, TILE); } },
  { name: 'Bubblegum hearts', t: '#f0438f', p: 0, d(g) { fill(g, '#ff7db5'); g.fillStyle = '#fff0f7'; grid(g, 4, true, (s) => heart(g, s * .3)); } },
  { name: 'Lilac stars', t: '#8a55ea', p: 25, d(g) { fill(g, '#a679f7'); g.fillStyle = '#fff6cf'; grid(g, 4, true, (s, x, y) => { g.rotate((x + y) * .5); star(g, s * .26); }); } },
  { name: 'Tangerine zigzag', t: '#f0600f', p: 25, d(g) { fill(g, '#ff7a2a'); g.lineWidth = 15; g.lineJoin = 'miter'; for (let r = -1; r < 5; r++) { g.strokeStyle = r % 2 ? '#fff1dc' : '#d9480c'; g.beginPath(); for (let i = -1; i < 10; i++) g.lineTo(i * 32, r * 64 + (i % 2 ? 22 : -10)); g.stroke(); } } },
  { name: 'Pistachio leaf', t: '#6f9f1c', p: 40, d(g) { fill(g, '#b5d94c'); grid(g, 4, true, (s, x, y) => { g.rotate((x + y) % 2 ? .7 : -.7); g.fillStyle = '#5f8d17'; leaf(g, s * .4); g.strokeStyle = '#dff09b'; g.lineWidth = 2.5; line(g, 0, -s * .3, 0, s * .34); }); } },
  { name: 'Workshop denim', t: '#f2a735', p: 40, d(g) { fill(g, '#3f5fa8'); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let i = -32; i < 64; i++) line(g, i * 8, 0, i * 8 + 256, 256); g.strokeStyle = '#f2a735'; g.lineWidth = 4; g.setLineDash([13, 8.33]); for (const o of [58, 70]) line(g, o, 0, o, 256); g.setLineDash([]); } },
  { name: 'Granny floral', t: '#e8476a', p: 60, d(g) { fill(g, '#fdf3dd'); grid(g, 3, true, (s, x, y) => { g.rotate(x * 1.3 + y); g.fillStyle = '#58a05a'; for (const q of [-1, 1]) { g.save(); g.rotate(q * .9); g.translate(0, s * .3); leaf(g, s * .16); g.restore(); } flower(g, s * .15, ['#ef5577', '#f7a234', '#7b7bf0'][(x + y) % 3]); }); } },
  { name: 'Plum argyle', t: '#8d2a83', p: 60, d(g) { fill(g, '#a23a97'); g.fillStyle = '#6f1f69'; grid(g, 2, true, (s) => { g.beginPath(); g.moveTo(0, -s / 2); g.lineTo(s * .5, 0); g.lineTo(0, s / 2); g.lineTo(-s * .5, 0); g.fill(); }); g.strokeStyle = '#ffd7f6'; g.lineWidth = 3; g.setLineDash([9, 9.1]); wrap(g, () => { for (const o of [0, 128]) { line(g, o, 0, o + 256, 256); line(g, o + 256, 0, o, 256); } }); g.setLineDash([]); } },
  { name: 'Lagoon waves', t: '#0aa7c9', p: 90, d(g) { fill(g, '#19bfe0'); for (let y = 0; y < 9; y++) for (let x = -1; x < 5; x++) { const cx = x * 64 + (y % 2 ? 32 : 0), cy = y * 32 + 10; for (const [r, c] of [[32, '#0b8fb0'], [25, '#e9fcff'], [17, '#19bfe0'], [9, '#e9fcff']]) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, PI, 0); g.fill(); } } } },
  { name: 'Lumberjack check', t: '#c2231f', p: 90, d(g) { fill(g, '#d92c27'); bars(g, '#1c1414', 64, 2, .62); } },
  { name: 'Highland tartan', t: '#1d8a55', p: 130, d(g) { fill(g, '#22955d'); bars(g, '#0e3f4f', 52, 2, .6); g.globalAlpha = .95; g.fillStyle = '#ffd34d'; for (const o of [86, 214]) { g.fillRect(o, 0, 5, 256); g.fillRect(0, o, 256, 5); } g.fillStyle = '#f04a3e'; for (const o of [100, 228]) { g.fillRect(o, 0, 3, 256); g.fillRect(0, o, 256, 3); } g.globalAlpha = 1; } },
  { name: 'Midnight confetti', t: '#5a5f94', p: 130, d(g) { fill(g, '#2a2c56'); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const b = Array.from({ length: 44 }, () => [r() * 256, r() * 256, r() * 6, pick2(['#ff5d7d', '#ffd23e', '#4fe0c0', '#7fb2ff', '#fff'], r())]); wrap(g, () => b.forEach(([x, y, a, c]) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.fillRect(-9, -3.2, 18, 6.4); g.restore(); })); } },
  { name: 'Mint terrazzo', t: '#12a98a', p: 180, d(g) { fill(g, '#c9f7e6'); let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const b = Array.from({ length: 30 }, () => [r() * 256, r() * 256, 7 + r() * 13, r() * 6, pick2(['#12a98a', '#ff8d6b', '#3d4f8f', '#ffcf4a'], r())]); wrap(g, () => b.forEach(([x, y, q, a, c]) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); for (const [u, v] of [[1, .1], [.3, .8], [-.8, .5], [-.7, -.6], [.4, -.8]]) g.lineTo(u * q, v * q); g.fill(); g.restore(); })); } },
  { name: 'Sunday best', t: '#3a3d4e', p: 250, d(g) { fill(g, '#f4f4f8'); g.fillStyle = '#2b2d3c'; grid(g, 4, false, (s) => { const u = s / 4; g.fillRect(-2 * u, -2 * u, 2 * u, 2 * u); for (const [x, y] of [[0, -2], [-2, 0]]) { g.beginPath(); if (y < 0) { g.moveTo(0, -2 * u); g.lineTo(u, -2 * u); g.lineTo(0, -u); } else { g.moveTo(-2 * u, 0); g.lineTo(-2 * u, u); g.lineTo(-u, 0); } g.fill(); g.beginPath(); if (y < 0) { g.moveTo(2 * u, -2 * u); g.lineTo(2 * u, -u); g.lineTo(u, 0); g.lineTo(0, 0); g.fill(); } else { g.moveTo(-2 * u, 2 * u); g.lineTo(-u, 2 * u); g.lineTo(0, u); g.lineTo(0, 0); g.fill(); } } }); } },
];
function fill(g, c) { g.fillStyle = c; g.fillRect(0, 0, TILE, TILE); }
function dot(g, r) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }
function line(g, a, b, c, d) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
function heart(g, r) { g.beginPath(); g.moveTo(0, r); g.bezierCurveTo(-r * 1.9, -r * .25, -r * .85, -r * 1.35, 0, -r * .4); g.bezierCurveTo(r * .85, -r * 1.35, r * 1.9, -r * .25, 0, r); g.fill(); }
function leaf(g, r) { g.beginPath(); g.moveTo(0, -r); g.quadraticCurveTo(r * .85, 0, 0, r); g.quadraticCurveTo(-r * .85, 0, 0, -r); g.fill(); }
function flower(g, r, c) { g.fillStyle = c; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(cos(i * TAU / 5) * r, sin(i * TAU / 5) * r, r * .72, 0, TAU); g.fill(); } g.fillStyle = '#ffe07a'; dot(g, r * .55); }
function pick2(a, r) { return a[floor(r * a.length) % a.length]; }
for (const f of FABRICS) {
  const c = document.createElement('canvas'); c.width = c.height = TILE; const g = c.getContext('2d'); f.d(g);
  // woven threads: light warp, dark weft
  for (let i = 0; i < TILE; i += 4) { g.fillStyle = 'rgba(255,255,255,.085)'; g.fillRect(i, 0, 1.6, TILE); g.fillStyle = 'rgba(20,10,50,.075)'; g.fillRect(0, i, TILE, 1.6); }
  f.cv = c; f.url = `url(${c.toDataURL()})`; f.col = new THREE.Color(f.t);
  const one = document.createElement('canvas'); one.width = one.height = 1; const o = one.getContext('2d', { willReadFrequently: true }); o.drawImage(c, 0, 0, 1, 1);
  const a = o.getImageData(0, 0, 1, 1).data; f.rgb = [0, 1, 2].map((i) => round(a[i] * .45 + parseInt(f.t.slice(1 + i * 2, 3 + i * 2), 16) * .55));
}
{ // twill for the denim UI
  const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
  g.lineWidth = 1.5; for (let i = -12; i < 24; i++) { g.strokeStyle = i % 2 ? 'rgba(255,255,255,.085)' : 'rgba(0,0,0,.16)'; line(g, i * 4, 0, i * 4 + 48, 48); }
  document.documentElement.style.setProperty('--twill', `url(${c.toDataURL()})`);
  const zig = (n, d) => { const p = []; const side = (f) => { for (let i = 0; i < n; i++) p.push(f(i / n, 0), f((i + .5) / n, d)); }; const q = (x, y) => `${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%`;
    side((t, o) => q(t, o)); side((t, o) => q(1 - o, t)); side((t, o) => q(1 - t, 1 - o)); side((t, o) => q(o, 1 - t)); return `polygon(${p})`; };
  document.documentElement.style.setProperty('--pink', zig(7, .07));
  document.documentElement.style.setProperty('--pinkw', zig(9, .06));
}

const MATS = [
  { name: 'Green mat', c: '#128076', line: '#d3fff0', rim: '#ffd23e', ui: '#0d4f4d' },
  { name: 'Plum mat', c: '#5a3f9e', line: '#e6dcff', rim: '#ff8fc0', ui: '#3a2870' },
  { name: 'Charcoal mat', c: '#2c3548', line: '#bcd0ff', rim: '#5fe3c4', ui: '#1b2232' },
];
const ADAPT = 4, GOALS = [10, 20, 40]; // stars for holding this much of the mat, in %
const skillName = (s) => MODES[min(3, floor(s * 4))].name;
/** How strong Adaptive rivals are right now: what earlier runs taught them, plus a nudge for how this one is going. */
const skillNow = () => (state === 'menu' || !me?.alive ? S.skill : clamp(S.skill + clamp((pctOf(1) - 12) / 60, -.08, .3), 0, 1));
function modeNow(i = S.mode) { // Adaptive slides between the fixed difficulties
  if (i !== ADAPT) return { ...MODES[i], bots: MODES[i].mix.reduce((a, b) => a + b) };
  const s = skillNow(), x = s * 3, a = MODES[min(2, floor(x))], b = MODES[min(3, floor(x) + 1)], k = x - floor(x);
  return { ...MODES[ADAPT], bots: 12, sp: lerp(a.sp, b.sp, k), vsMe: lerp(a.vsMe, b.vsMe, k) };
}
const adaptiveLevel = () => clamp(round(1.2 + skillNow() * 3.6 + (random() + random() - 1) * 1.3), 1, 5);

/* ---------- watching ----------
   A bot can play in your place, at one of the same five difficulties. Nothing from a watched run is kept or reported. */
const PILOTS = [
  { lv: 1, desc: 'A Rookie. Slow to think and easy to snip.' },
  { lv: 3, desc: 'A Tailor. Steady, and careful with its thread.' },
  { lv: 4, desc: 'A Snipper. Bold loops and quick scissors.' },
  { lv: 5, desc: 'A Master. Sees everything and hunts everyone.' },
  { lv: 0, desc: 'Matches its rivals, and tries harder when it falls behind.' },
];
let watch = -1; // the bot playing for you, as an index into PILOTS. -1: you play
function pilotLevel() {
  if (PILOTS[watch].lv) return PILOTS[watch].lv;
  const L = players.filter((p) => p !== me && p.alive); if (!L.length) return 3;
  const mine = count[1], top = max(...L.map((p) => count[p.id])), avg = L.reduce((n, p) => n + p.brain.lv, 0) / L.length;
  return clamp(round(avg) + (mine < top * .6 ? 1 : mine > top * 1.5 ? -1 : 0), 1, 5);
}

/* =====================================================================  the mat: who owns which cell  */
const world = new World({ on: {} }), { owner, count, dirty, bb, players, drops, on } = world;
// sewn: when a cell last changed hands, so that new stitches run around new land only. due: when a patch is drawn anew.
const sewn = new Uint32Array(W * W), tmp = new Uint8Array(W * W), nextE = new Int32Array(W * W * 2), due = new Float64Array(NMAX);
let seq = 1;
const at = (x, z) => world.at(x, z), pctOf = (id) => world.pctOf(id);
world.nextLevel = (i = S.mode) => { // a rival coming in: its level follows the difficulty's mix
  if (i === ADAPT) return adaptiveLevel();
  return levelOf(MODES[i].mix, random);
};

/* ---------- cells -> smooth outlines (marching squares, then Taubin smoothing). Inside is on the right. ---------- */
function outlines(arr, val, b) {
  const starts = [], loops = [];
  for (let y = b[1] - 1; y <= b[3]; y++) for (let x = b[0] - 1; x <= b[2]; x++) {
    const i = y * W + x, a = arr[i] === val, q = arr[i + 1] === val, c = arr[i + W + 1] === val, d = arr[i + W] === val;
    if (a === q && q === c && c === d) continue;
    const T = i * 2, B = (i + W) * 2, L = T + 1, Rr = (i + 1) * 2 + 1;
    if (a && !q) { nextE[T] = (!d ? L : !c ? B : Rr) + 1; starts.push(T); }
    if (q && !c) { nextE[Rr] = (!a ? T : !d ? L : B) + 1; starts.push(Rr); }
    if (c && !d) { nextE[B] = (!q ? Rr : !a ? T : L) + 1; starts.push(B); }
    if (d && !a) { nextE[L] = (!c ? B : !q ? Rr : T) + 1; starts.push(L); }
  }
  for (const s of starts) {
    if (!nextE[s]) continue;
    const X = [], Z = []; let e = s;
    while (nextE[e]) { const i = e >> 1, x = i % W, y = (i / W) | 0; if (e & 1) { X.push(cw(x)); Z.push((y + 1) * C - OFF); } else { X.push((x + 1) * C - OFF); Z.push(cw(y)); } const n = nextE[e] - 1; nextE[e] = 0; e = n; }
    if (X.length < 10) continue;
    smooth(X, 22); smooth(Z, 22); loops.push(thin(X, Z));
  }
  return loops;
}
function smooth(a, n) { const N = a.length; let b = new Float32Array(N), s = Float32Array.from(a); for (let p = 0; p < n * 2; p++) { const k = p % 2 ? -.52 : .5; for (let i = 0; i < N; i++) b[i] = s[i] + k * ((s[i ? i - 1 : N - 1] + s[i < N - 1 ? i + 1 : 0]) / 2 - s[i]); [s, b] = [b, s]; } for (let i = 0; i < N; i++) a[i] = s[i]; }
function thin(X, Z) { // drop points that sit on a straight run
  const N = X.length, x = [X[0]], z = [Z[0]]; let a = 0;
  for (let c = 2; c < N; c++) { const dx = X[c] - X[a], dz = Z[c] - Z[a], l = hypot(dx, dz) || 1; let bad = l > .8; for (let m = a + 1; !bad && m < c; m++) bad = abs((X[m] - X[a]) * dz - (Z[m] - Z[a]) * dx) / l > .012; if (bad) { a = c - 1; x.push(X[a]); z.push(Z[a]); } }
  let area = 0; for (let i = 0, n = x.length; i < n; i++) { const j = (i + 1) % n; area += x[i] * z[j] - x[j] * z[i]; }
  return { x, z, area: area / 2 };
}

/* ---------- outlines -> a padded piece of fabric with a sewn edge ---------- */
const H = .62; // fabric thickness
function buildPatch(loops, isNew, owns, stitches = true) {
  const pos = [], nor = [], uv = [], idx = [], tops = [];
  const SP = [], SC = [], gi = [], oldD = [], newD = [];
  const rows = [[0, -.02, 1, 0], [0, H * .5, 1, .1], [.08, H * .84, .75, .7], [.27, H, 0, 1]];
  for (const L of loops) {
    const n = L.x.length; if (n < 4) { continue; }
    const nx = new Float32Array(n), nz = new Float32Array(n), base = pos.length / 3;
    for (let i = 0; i < n; i++) { const a = (i + n - 1) % n, b = (i + 1) % n, dx = L.x[b] - L.x[a], dz = L.z[b] - L.z[a], l = hypot(dx, dz) || 1; nx[i] = dz / l; nz[i] = -dx / l; }
    for (const [ins, y, h, v] of rows) for (let i = 0; i < n; i++) { const x = L.x[i] - nx[i] * ins, z = L.z[i] - nz[i] * ins; pos.push(x, y, z); const l = hypot(h, v); nor.push(nx[i] * h / l, v / l, nz[i] * h / l); uv.push((x + nx[i] * (H - y) * .8) / TILE_U, -(z + nz[i] * (H - y) * .8) / TILE_U); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = base + r * n + i, b = base + r * n + j; idx.push(a, a + n, b, b, a + n, b + n); }
    tops.push({ L, at: base + 3 * n, n });
    if (stitches) sew(L, nx, nz, n);
  }
  function quad(list, ax, az, bx, bz, px, pz, w, y, col, al) { const k = SP.length / 3; for (const [x, z] of [[ax - px * w, az - pz * w], [ax + px * w, az + pz * w], [bx - px * w, bz - pz * w], [bx + px * w, bz + pz * w]]) { SP.push(x, y, z); SC.push(col, col, col, al); } list.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  function sew(L, nx, nz, n) {
    const IN = .62, k0 = SP.length / 3; // the groove the stitches pull into the fabric
    for (let i = 0; i < n; i++) for (const o of [-.17, .17]) { SP.push(L.x[i] - nx[i] * (IN + o), H + .008, L.z[i] - nz[i] * (IN + o)); SC.push(0, 0, .05, .2); }
    // strips too thin for two seams get none, so stitches never cross
    const ok = []; for (let i = 0; i < n; i++) ok.push([.2, .6, 1].every((o) => owns(L.x[i] - nx[i] * (IN + o), L.z[i] - nz[i] * (IN + o))));
    for (let i = 0; i < n; i++) { if (!ok[i] || !ok[(i + 1) % n]) continue; const a = k0 + i * 2, b = k0 + ((i + 1) % n) * 2; gi.push(a, b, a + 1, a + 1, b, b + 1); }
    let acc = 0; const DL = .5, GAP = .34;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n; const ax = L.x[i] - nx[i] * IN, az = L.z[i] - nz[i] * IN, bx = L.x[j] - nx[j] * IN, bz = L.z[j] - nz[j] * IN; const l = hypot(bx - ax, bz - az); if (l < 1e-4) continue;
      const ux = (bx - ax) / l, uz = (bz - az) / l; let s = acc;
      while (s < l) { const x = ax + ux * s, z = az + uz * s; if (ok[i] && ok[j]) quad(isNew && isNew(x, z) ? newD : oldD, x, z, x + ux * DL, z + uz * DL, -uz, ux, .075, H + .03, 1, 1); s += DL + GAP; }
      acc = s - l;
    }
  }
  const outer = tops.filter((t) => t.L.area > 0), holes = tops.filter((t) => t.L.area < 0);
  for (const o of outer) o.holes = [];
  for (const h of holes) { let best = null; for (const o of outer) if (o.L.area > -h.L.area && inside(h.L.x[0], h.L.z[0], o.L) && (!best || o.L.area < best.L.area)) best = o; if (best) best.holes.push(h); }
  const V = (t) => { const a = []; for (let i = 0; i < t.n; i++) a.push(new THREE.Vector2(pos[(t.at + i) * 3], pos[(t.at + i) * 3 + 2])); return a; };
  for (const o of outer) {
    const map = []; for (const t of [o, ...o.holes]) for (let i = 0; i < t.n; i++) map.push(t.at + i);
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V(o), o.holes.map(V))) {
      const A = map[a], B = map[b], D = map[c], cr = (pos[B * 3 + 2] - pos[A * 3 + 2]) * (pos[D * 3] - pos[A * 3]) - (pos[B * 3] - pos[A * 3]) * (pos[D * 3 + 2] - pos[A * 3 + 2]);
      if (cr > 0) idx.push(A, B, D); else idx.push(A, D, B);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  let s = null;
  if (stitches) { s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(SP, 3)); s.setAttribute('color', new THREE.Float32BufferAttribute(SC, 4)); s.setIndex(gi.concat(oldD, newD)); s.userData = { from: gi.length + oldD.length, to: gi.length + oldD.length + newD.length }; }
  return { g, s };
}
function inside(x, z, L) { let c = false; const n = L.x.length; for (let i = 0, j = n - 1; i < n; j = i++) if ((L.z[i] > z) !== (L.z[j] > z) && x < (L.x[j] - L.x[i]) * (z - L.z[i]) / (L.z[j] - L.z[i]) + L.x[i]) c = !c; return c; }

/* =====================================================================  scene  */
const view = $('view');
const gl = new THREE.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' });
gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 1, 420);
scene.background = new THREE.Color('#c99a63'); scene.fog = new THREE.Fog('#a8763f', 95, 260);
scene.add(new THREE.HemisphereLight('#f3f6ff', '#a89078', 1.55));
const sun = new THREE.DirectionalLight('#fff3dd', 2.35); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05; sun.shadow.radius = 3;
scene.add(sun, sun.target);
const SUN = new THREE.Vector3(-.62, 1, .16).normalize(), SX = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), SY = SUN.clone().cross(SX);
const lam = (o) => new THREE.MeshLambertMaterial(o);
const tex = (c, rep) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
for (const f of FABRICS) f.map = tex(f.cv, true);

const matTop = lam({}), matRim = lam({}), matInk = new THREE.MeshBasicMaterial({ transparent: true, opacity: .55 }), matNum = new THREE.MeshBasicMaterial({ transparent: true, opacity: .75, depthWrite: false });
const tickPos = [];
{ // cutting mat, tape binding, degree marks, table and the things left on it
  const top = new THREE.Mesh(new THREE.CircleGeometry(R + 1.2, 120).rotateX(-PI / 2), matTop); top.receiveShadow = true;
  const uv = top.geometry.attributes.uv, p = top.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 10, p.getZ(i) / 10);
  scene.add(top);
  const side = new THREE.Mesh(new THREE.CylinderGeometry(R + 1.2, R + 1.2, 1, 120, 1, true).translate(0, -.5, 0), matTop); scene.add(side);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + .55, .55, 10, 200).rotateX(PI / 2).scale(1, 1.3, 1), matRim); rim.castShadow = rim.receiveShadow = true; scene.add(rim);
  const tp = []; for (let d = 0; d < 360; d++) { const a = d * PI / 180, l = d % 10 ? d % 5 ? .7 : 1.1 : 1.7, w = d % 10 ? .05 : .09, c = cos(a), s = sin(a), r0 = R - .4, r1 = r0 - l, P = (r, o) => tp.push(c * r - s * o, .012, s * r + c * o); P(r0, -w); P(r1, -w); P(r1, w); P(r0, -w); P(r1, w); P(r0, w); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); const tm = new THREE.Mesh(tg, matInk); matInk.side = THREE.DoubleSide; scene.add(tm);
  matNum.map = tex(cv(2304, 64, (g) => { g.fillStyle = '#fff'; g.font = '700 44px "Barlow Semi Condensed",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i < 24; i++) g.fillText(i * 15, i * 96 + 48, 34); }));
  for (let i = 0; i < 24; i++) { const q = new THREE.PlaneGeometry(3, 2).rotateX(-PI / 2), u = q.attributes.uv; for (let k = 0; k < 4; k++) u.setX(k, (i + u.getX(k)) / 24); const a = i * 15 * PI / 180, m = new THREE.Mesh(q, matNum); m.position.set(cos(a) * (R - 3.4), .015, sin(a) * (R - 3.4)); m.rotation.y = PI / 2 - a + (sin(a) >= -.01 ? 0 : PI); m.renderOrder = 1; scene.add(m); }
  const wood = tex(cv(1024, 1024, (g) => {
    g.fillStyle = '#d9a66b'; g.fillRect(0, 0, 1024, 1024);
    for (let b = 0; b < 4; b++) { g.fillStyle = ['#dcab71', '#d19c60', '#e0b27c', '#d5a268'][b]; g.fillRect(0, b * 256, 1024, 256); for (let i = 0; i < 46; i++) { const y = b * 256 + random() * 256, am = rnd(1, 7); g.strokeStyle = `rgba(122,72,28,${rnd(.05, .2)})`; g.lineWidth = rnd(.8, 3.4); g.beginPath(); for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + sin(x / 1024 * TAU + b) * am); g.stroke(); } g.fillStyle = 'rgba(70,36,10,.5)'; g.fillRect(0, b * 256, 1024, 4); }
  }), true); wood.repeat.set(9, 9);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(560, 560).rotateX(-PI / 2), lam({ map: wood })); table.position.y = -1; table.receiveShadow = true; scene.add(table);
}
function setMat(i) {
  const m = MATS[i];
  const old = matTop.map;
  matTop.map = tex(cv(512, 512, (g) => {
    g.fillStyle = m.c; g.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 5200; k++) { g.fillStyle = random() < .5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.05)'; g.fillRect(random() * 512, random() * 512, 2, 2); }
    g.strokeStyle = m.line; const s = 51.2;
    for (let k = 0; k < 10; k++) { g.globalAlpha = k ? k === 5 ? .3 : .13 : .5; g.lineWidth = k ? 1.6 : 3; const o = k * s + (k ? 0 : 1.5); line(g, o, 0, o, 512); line(g, 0, o, 512, o); }
    g.globalAlpha = .1; g.lineWidth = 2; line(g, 0, 0, 512, 512); g.globalAlpha = 1;
  }), true); matTop.needsUpdate = true; old?.dispose();
  matRim.color.set(m.rim); matInk.color.set(m.line); matNum.color.set(m.line);
  document.body.style.background = m.ui; document.querySelector('meta[name=theme-color]').content = m.ui; miniBase = hexRGB(m.c);
}
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let miniBase = [18, 128, 118];

/* ---------- merged models with painted vertices ---------- */
function merge(parts) { const P = [], N = [], K = [], c = new THREE.Color(); for (const [g0, col] of parts) { const g = g0.index ? g0.toNonIndexed() : g0; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); c.set(col); for (let i = 0; i < g.attributes.position.count; i++) K.push(c.r, c.g, c.b); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return o; }
const cyl = (r, r2, h, y, s = 28) => new THREE.CylinderGeometry(r, r2, h, s).translate(0, y, 0);
const spoolParts = (a, b) => [[cyl(.96, 1, .2, .12), a], [cyl(.9, .96, .06, .25), b], [cyl(.96, .9, .06, 1.22), b], [cyl(.94, .97, .2, 1.34), a], [cyl(.3, .3, .03, 1.445, 18), '#5d3413'], [new THREE.TorusGeometry(.33, .05, 6, 20).rotateX(PI / 2).translate(0, 1.45, 0), b]];
const eye = (z) => [[new THREE.SphereGeometry(.3, 16, 12).translate(.6, 1.56, z), '#ffffff'], [new THREE.SphereGeometry(.175, 12, 10).translate(.735, 1.685, z * 1.02), '#151a30'], [new THREE.SphereGeometry(.062, 8, 6).translate(.78, 1.835, z * 1.02 - .06), '#ffffff']];
const G_SPOOL = merge([...spoolParts('#e8b878', '#c98f4c'), ...eye(.33), ...eye(-.33)]);
const G_CORE = new THREE.CylinderGeometry(1, 1, .92, 26, 1, true).translate(0, .74, 0);
const T_WIND = tex(cv(8, 64, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 64); for (let i = 0; i < 64; i += 8) { g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(0, i, 8, 2.4); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, i + 2.4, 8, 2); } }));
const M_PAINT = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 40, specular: '#443a30' });
const M_GOLD = new THREE.MeshPhongMaterial({ color: '#ffc531', specular: '#fff3b0', shininess: 90, emissive: '#6b3d00' });
const G_THIMBLE = merge([[new THREE.LatheGeometry([[0, .86], [.25, .84], [.36, .72], [.44, .3], [.5, .08], [.56, .04], [.56, -.04], [.48, -.05]].reverse().map(([x, y]) => new THREE.Vector2(x, y)), 22), '#fff']]);
const G_BTN = merge([[cyl(.5, .5, .13, 0, 20), '#fff'], [new THREE.TorusGeometry(.42, .085, 6, 20).rotateX(PI / 2).translate(0, .07, 0), '#fff'], ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [cyl(.075, .075, .02, .072, 8).translate(x * .13, 0, z * .13), '#222'])]);
{ // props on the table
  const cols = ['#e2334a', '#2f66f2', '#ffb81f', '#12a98a', '#a679f7', '#ff7a2a', '#f7f4ec'];
  const put = (m, r, a, y = -1) => { m.position.set(cos(a) * r, y, sin(a) * r); m.traverse((o) => { o.castShadow = o.receiveShadow = true; }); scene.add(m); };
  const G_BIG = merge(spoolParts('#e8b878', '#c98f4c'));
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + rnd(-.1, .1), s = rnd(4, 6.5), g = new THREE.Group(), core = new THREE.Mesh(G_CORE, lam({ color: cols[i % 7], map: T_WIND })); core.scale.set(.84, 1, .84); g.add(new THREE.Mesh(G_BIG, M_PAINT), core); g.scale.setScalar(s); put(g, R + rnd(11, 22), a); }
  for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(G_BTN, lam({ color: pick(cols), vertexColors: true })); m.scale.setScalar(rnd(3, 7)); m.rotation.y = random() * 6; put(m, R + rnd(5, 30), random() * TAU, -.6); }
  for (let i = 0; i < 12; i++) { const g = merge([[cyl(.09, .09, 10, 0, 6), '#dfe6ee'], [new THREE.SphereGeometry(.7, 14, 10).translate(0, 5, 0), pick(cols)]]).rotateZ(PI / 2 - .06), m = new THREE.Mesh(g, M_PAINT); m.rotation.y = random() * 6; put(m, R + rnd(9, 24), i / 12 * TAU + .25, -.6); }
  for (let i = 0; i < 3; i++) { const g = merge([[cyl(1, 1, 30, 0, 6), ['#ffb81f', '#2f66f2', '#e2334a'][i]], [cyl(1, .35, 3, -16.5, 6), '#f1cf9c'], [cyl(.35, .02, 1, -18.5, 6), '#333'], [cyl(1.02, 1.02, 2, 16, 12), '#cfd6de'], [cyl(.95, .95, 2, 18, 12), '#ff8fa8']]).rotateZ(PI / 2), m = new THREE.Mesh(g, M_PAINT), a = i * 2.1 + .5; m.rotation.y = -a + PI / 2 + .2; put(m, R + 13, a, 0); }
}

/* ---------- thread ---------- */
const T_THREAD = tex(cv(32, 32, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 32, 32); g.strokeStyle = 'rgba(0,0,0,.42)'; g.lineWidth = 5; for (let i = -1; i < 3; i++) line(g, i * 32 - 16, -8, i * 32 + 24, 40); g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 12; for (let i = -1; i < 3; i++) line(g, i * 32 - 10, -8, i * 32 + 30, 40); }), true);
class Thread extends Path {
  constructor(col) { super(); this.cap = 0; this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), lam({ color: col, map: T_THREAD })); this.mesh.frustumCulled = false; this.mesh.castShadow = true; scene.add(this.mesh); this.grow(200); this.held = false; this.clear(); }
  grow(n) {
    const old = this.P; this.cap = n; this.P = new Float32Array(n * 12); if (old) this.P.set(old); const N = new Float32Array(n * 12), U = new Float32Array(n * 8), I = []; if (this.N) N.set(this.N); this.N = N;
    for (let i = 0; i < n; i++) { for (let k = 0; k < 4; k++) { U[i * 8 + k * 2] = i * .62; U[i * 8 + k * 2 + 1] = k / 3; } if (i < n - 1) for (let k = 0; k < 3; k++) { const a = i * 4 + k; I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(I); this.mesh.geometry.dispose(); this.mesh.geometry = g;
  }
  // held: the thread is home and stays visible until its land has dropped in
  clear() { super.clear(); if (this.mesh) this.mesh.visible = false; this.held = false; this.drawn = 0; }
  add(x, z) { if (this.held) this.clear(); super.add(x, z); }
  draw(hx, hz) { // only the newest rings change; the rest of the buffer keeps its values
    const n = this.x.length; if (this.held) return; if (!n) { this.mesh.visible = false; return; }
    if (n + 2 > this.cap) this.grow(this.cap * 2);
    const X = this.x, Z = this.z, gx = (i) => (i < n ? X[i] : hx), gz = (i) => (i < n ? Z[i] : hz);
    for (let i = max(0, min(this.drawn, n) - 2); i <= n; i++) {
      const a = max(0, i - 1), b = min(n, i + 1); let dx = gx(b) - gx(a), dz = gz(b) - gz(a); const l = hypot(dx, dz) || 1; dx /= l; dz /= l; const nx = dz, nz = -dx, x = gx(i), z = gz(i), w = .25;
      const P = this.P, N = this.N; let o = i * 12;
      for (const [s, y, ny] of [[1, H + .02, .25], [.55, H + .3, .9], [-.55, H + .3, .9], [-1, H + .02, .25]]) { P[o] = x + nx * w * s; P[o + 1] = y; P[o + 2] = z + nz * w * s; N[o] = nx * s * .8; N[o + 1] = ny; N[o + 2] = nz * s * .8; o += 3; }
    }
    this.drawn = n; const g = this.mesh.geometry; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.setDrawRange(0, n * 18); this.mesh.visible = true;
  }
}

/* ---------- scraps, lint and loose threads ---------- */
const PN = 620, parts = []; let pHead = 0;
const M_PART = lam({ side: THREE.DoubleSide }); const partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M_PART, PN); partMesh.frustumCulled = false; partMesh.castShadow = true; partMesh.setColorAt(0, new THREE.Color()); partMesh.count = 0; scene.add(partMesh);
function puff(x, y, z, o) { const p = { x, y, z, vx: 0, vy: 0, vz: 0, g: 16, drag: 1.6, life: .9, t: 0, sx: .4, sy: .06, sz: .4, rx: random() * 6, ry: random() * 6, rz: 0, wr: rnd(-9, 9), c: '#fff', ...o }; p.col = new THREE.Color(p.c); if (parts.length < PN) parts.push(p); else parts[pHead = (pHead + 1) % PN] = p; }
const dummy = new THREE.Object3D();
function updParts(dt) {
  let n = 0;
  for (let i = 0; i < parts.length; i++) { const p = parts[i]; p.t += dt; if (p.t > p.life) continue; parts[n++] = p; const k = 1 - p.drag * dt; p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < H + .05 && p.vy < 0) { p.y = H + .05; p.vy *= -.25; p.vx *= .6; p.vz *= .6; p.wr *= .5; } p.rx += p.wr * dt; p.ry += p.wr * .6 * dt; }
  parts.length = n;
  for (let i = 0; i < n; i++) { const p = parts[i], f = min(1, (p.life - p.t) / (p.life * .35)); dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx, p.ry, p.rz); dummy.scale.set(p.sx * f, p.sy * f, p.sz * f); dummy.updateMatrix(); partMesh.setMatrixAt(i, dummy.matrix); partMesh.setColorAt(i, p.col); }
  partMesh.count = n; partMesh.instanceMatrix.needsUpdate = true; partMesh.instanceColor.needsUpdate = true;
}
const rings = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 56).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false })); m.visible = false; m.position.y = H + .12; scene.add(m); return { m, t: 1, d: 1, r: 1 }; }); let rHead = 0;
function ring(x, z, r, c, d = .5) { const o = rings[rHead = (rHead + 1) % rings.length]; o.m.position.set(x, H + .12, z); o.m.material.color.set(c); o.m.visible = true; o.t = 0; o.d = d; o.r = r; }

/* ---------- buttons and power-ups lying on the mat ---------- */
const BN = 130, coins = [], coinMesh = new THREE.InstancedMesh(G_BTN, lam({ vertexColors: true }), BN); coinMesh.frustumCulled = false; coinMesh.castShadow = true; coinMesh.setColorAt(0, new THREE.Color()); coinMesh.count = 0; scene.add(coinMesh);
const COIN_C = ['#ff6b81', '#ffd23e', '#7fb2ff', '#8ff0c8', '#ffffff', '#ffa14d', '#c9a2ff'].map((c) => new THREE.Color(c));
const addCoin = (x, z, vx = 0, vz = 0) => { if (coins.length < BN && hypot(x, z) < R - 1.5) coins.push({ x, z, vx, vz, y: vx || vz ? 2 : 0, vy: vx || vz ? 5 : 0, c: pick(COIN_C), a: random() * 6, born: T }); };
const POWERS = {
  zip: { name: 'Zip!', say: 'Faster for a while', c: '#ffd23e', dur: LASTS.zip, icon(g) { g.beginPath(); g.moveTo(74, 22); g.lineTo(40, 70); g.lineTo(62, 70); g.lineTo(54, 106); g.lineTo(90, 56); g.lineTo(67, 56); g.closePath(); g.fill(); } },
  wax: { name: 'Waxed thread!', say: "Nobody can snip you", c: '#5fe3c4', dur: LASTS.wax, icon(g) { g.beginPath(); g.moveTo(64, 22); g.lineTo(98, 34); g.quadraticCurveTo(98, 84, 64, 106); g.quadraticCurveTo(30, 84, 30, 34); g.closePath(); g.fill(); } },
  swatch: { name: 'Free swatch!', say: 'Instant patch of land', c: '#ff8fc0', dur: 0, icon(g) { g.fillRect(36, 36, 56, 56); g.strokeStyle = '#ff8fc0'; g.lineWidth = 5; g.setLineDash([9, 6]); g.strokeRect(45, 45, 38, 38); g.setLineDash([]); } },
};
for (const k in POWERS) { const p = POWERS[k]; p.mat = new THREE.SpriteMaterial({ map: tex(cv(128, 128, (g) => { g.fillStyle = p.c; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i * TAU / 40, r = i % 2 ? 58 : 63; g.lineTo(64 + cos(a) * r, 64 + sin(a) * r); } g.fill(); g.strokeStyle = '#1b2340'; g.lineWidth = 3.5; g.setLineDash([8, 5]); g.beginPath(); g.arc(64, 64, 51, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = '#1b2340'; p.icon(g); })) }); }
on.drop = (d) => { d.t = random() * 6; d.s = new THREE.Sprite(POWERS[d.kind].mat); d.s.scale.setScalar(2.5); scene.add(d.s); };
on.take = (d) => scene.remove(d.s);

/* =====================================================================  players  */
let mate = null; // a match with friends, see further down
let T = 0, me = null, state = 'menu', leader = 0, slow = 1, shake = 0, run = {};
const anims = [];
/** Name tag: the name, and under it one pip for each level the rival has. */
function tag(name, col, lv) { const c = cv(320, 104, (g) => { if (!lv) return friendTag(g, name, col); for (let i = 0; i < 5; i++) { const x = 160 + (i - 2) * 22; g.fillStyle = 'rgba(17,27,54,.75)'; g.beginPath(); g.arc(x, 82, 10, 0, TAU); g.fill(); g.fillStyle = i < lv ? BOTS[lv - 1].c : 'rgba(255,255,255,.22)'; g.beginPath(); g.arc(x, 82, 6.6, 0, TAU); g.fill(); } g.font = '800 40px "Barlow Semi Condensed",Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = col; g.strokeText(name, 160, 38); g.fillStyle = '#fff'; g.fillText(name, 160, 38); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthTest: false, transparent: true })); s.scale.set(5.6, 1.82, 1); s.renderOrder = 20; return s; }
/** A friend's tag stands out: a label in their colour. */
function friendTag(g, name, col) { g.font = '800 42px "Barlow Semi Condensed",Arial'; const w = min(312, g.measureText(name).width + 48); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(160 - w / 2, 14, w, 64, 32); g.fill(); g.fillStyle = col; g.beginPath(); g.roundRect(165 - w / 2, 19, w - 10, 54, 27); g.fill(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeText(name, 160, 48, w - 30); g.fillText(name, 160, 48, w - 30); }
/** A spool on the mat, with everything it is drawn with. `is`: what world.add takes. */
function makePlayer(fab, is) {
  const F = FABRICS[fab], p = world.add({ ...is, th: new Thread(F.t) }); dress(p, F, fab); return p;
}
function dress(p, F, fab) {
  Object.assign(p, { F, fab, y: H, flash: 0, sew: null, btn: 0 });
  p.mat = lam({ map: F.map });
  p.land = new THREE.Mesh(new THREE.BufferGeometry(), p.mat); p.land.castShadow = p.land.receiveShadow = true; p.land.visible = false;
  p.st = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); p.st.visible = false; p.st.renderOrder = 2;
  p.g = new THREE.Group(); const b = new THREE.Mesh(G_SPOOL, M_PAINT); p.core = new THREE.Mesh(G_CORE, lam({ color: F.t, map: T_WIND, emissive: F.t, emissiveIntensity: .3 })); p.hat = new THREE.Mesh(G_THIMBLE, M_GOLD); p.hat.position.set(-.2, 1.47, 0); p.hat.rotation.z = .1; p.hat.scale.setScalar(1.12); p.hat.visible = false;
  p.g.add(b, p.core, p.hat); p.g.traverse((o) => { o.castShadow = true; }); p.g.scale.setScalar(1.12); p.g.visible = false;
  p.tag = null; if (p.brain || p.id > 1) retag(p, false);
  scene.add(p.land, p.st, p.g);
}
function retag(p, on) { if (p.tag) { scene.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); } p.tag = tag(p.name, p.F.t, p.person ? 0 : p.brain.lv); p.tag.visible = on; scene.add(p.tag); }
on.level = (p) => retag(p, p.alive);
function killMesh(p) { p.land.geometry.dispose(); p.st.geometry.dispose(); p.mat.dispose(); p.st.material.dispose(); p.core.material.dispose(); p.th.mesh.geometry.dispose(); p.th.mesh.material.dispose(); scene.remove(p.land, p.st, p.g, p.th.mesh); if (p.tag) { scene.remove(p.tag); p.tag.material.map.dispose(); p.tag.material.dispose(); } }
on.spawn = (p, fresh) => { ++seq; for (const i of fresh) sewn[i] = seq; p.tag2 = seq; due[p.id] = 0; p.y = H; p.g.visible = true; p.g.scale.setScalar(.01); p.pop = 0; if (p.tag) p.tag.visible = true; };
const near = (x, z) => hypot(x - look.x, z - look.z) < viewR;
const isLive = () => state === 'play';

on.dying = (p) => {
  const pct = pctOf(p.id), vis = near(p.x, p.z), F = p.F, b = bb[p.id];
  if (p === me) { run.cells = []; for (let y = b[1]; y <= b[3]; y += 2) for (let x = b[0]; x <= b[2]; x += 2) if (owner[y * W + x] === p.id) run.cells.push(x, y); }
  // the patch comes apart: the fabric sinks away while squares of it fly up
  const cells = []; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const i = y * W + x; if (owner[i] === p.id && random() < .02) cells.push(i); }
  const ghost = new THREE.Mesh(p.land.geometry, lam({ map: F.map, transparent: true })); p.land.geometry = new THREE.BufferGeometry(); p.land.visible = p.st.visible = false; scene.add(ghost); anims.push({ k: 'sink', m: ghost, t: 0, d: .7 }); p.sew = null;
  const cols = [F.t, '#' + F.rgb.map((v) => v.toString(16).padStart(2, '0')).join(''), '#fff'];
  const shown = cells.filter((i) => near(cw(i % W), cw((i / W) | 0))); const n = min(shown.length, 90); for (let k = 0; k < n; k++) { const i = shown[floor(k * shown.length / n)], x = cw(i % W), z = cw((i / W) | 0), s = rnd(.35, .8); puff(x, H, z, { vx: rnd(-3, 3), vz: rnd(-3, 3), vy: rnd(5, 13), life: rnd(.8, 1.5), sx: s, sz: s, c: pick(cols) }); }
  if (vis) { for (let k = 0; k < 26; k++) { const a = random() * TAU, v = rnd(4, 13); puff(p.x, 1.4, p.z, { vx: cos(a) * v, vz: sin(a) * v, vy: rnd(5, 14), life: rnd(.6, 1.2), sx: rnd(.3, .7), sz: .1, sy: .1, c: pick(cols) }); } ring(p.x, p.z, 6, '#fff', .45); }
  const X = p.th.x, Z = p.th.z; if (vis) for (let i = 0; i < X.length; i += max(1, floor(X.length / 50))) puff(X[i], H + .2, Z[i], { vx: rnd(-2, 2), vz: rnd(-2, 2), vy: rnd(2, 7), life: rnd(.5, 1), sx: rnd(.5, 1), sy: .12, sz: .12, c: F.t });
  p.g.visible = false; if (p.tag) p.tag.visible = false;
  if (mate) return;
  const drop = min(18, 3 + (p.brain?.lv || 1) + floor(pct * 1.5)); for (let k = 0; k < drop; k++) { const a = random() * TAU, v = rnd(3, 9); addCoin(p.x, p.z, cos(a) * v, sin(a) * v); }
};
on.died = (p, by, how, pct) => {
  const vis = near(p.x, p.z), F = p.F; { const k = how + (p.brain?.lv || ''); deaths[k] = (deaths[k] || 0) + 1; }
  if (by === me && p !== me && isLive()) snipped(p);
  if (isLive() && p !== me && by !== me && (pct > 2.5 || p.person || by?.person) && by) feed(`<b style="color:${tint(by.F)}">${esc(by.name)}</b> snipped <b style="color:${tint(F)}">${esc(p.name)}</b>`);
  if (p === me && isLive()) (mate ? fell : gameOver)(by, how); else if (vis && isLive()) sfx.burst(by === me ? 1 : .35);
};
const tint = (F) => '#' + F.col.clone().lerp(new THREE.Color('#fff'), .38).getHexString();
const esc = (s) => s.replace(/[<>&"]/g, '');
let chain = 0, chainT = 0, deaths = {};
function snipped(p) {
  chain = T - chainT < 5 ? chain + 1 : 1; chainT = T; if (!mate) slow = .16; shake = max(shake, .7); flash(.28); sfx.snip();
  toast(['Snip!', 'Double snip!', 'Triple snip!', 'Scissorhand!'][min(chain, 4) - 1], p.person ? `You got ${p.name}` : `${p.name} unravelled · ${BOTS[p.brain.lv - 1].name}`, tint(p.F)); run.snips = (run.snips || 0) + (p.brain?.lv || 0); $('hKill').textContent = me.kills;
}

on.land = (p, fresh, lost, x, z) => {
  ++seq; for (const i of fresh) sewn[i] = seq; p.tag2 = seq;
  const gain = fresh.length / CELLS * 100; if (!(fresh.length > 25 && (p === me || near(x, z)))) return false;
  let x0 = W, y0 = W, x1 = 0, y1 = 0; for (const i of fresh) { tmp[i] = 1; const u = i % W, v = (i / W) | 0; if (u < x0) x0 = u; if (u > x1) x1 = u; if (v < y0) y0 = v; if (v > y1) y1 = v; }
  const L = outlines(tmp, 1, [x0, y0, x1, y1]); for (const i of fresh) tmp[i] = 0;
  if (!L.length) return false;
  const m = new THREE.Mesh(buildPatch(L, null, null, false).g, p.mat); m.castShadow = true; m.position.y = 3; scene.add(m);
  const d = .24; due[p.id] = T + d; for (const v of lost) due[v] = T + d; if (!p.keep) p.th.held = true;
  anims.push({ k: 'fall', m, t: 0, d, done() {
    p.flash = 1; due[p.id] = 0; if (p.th.held) p.th.clear();
    const mine = p === me, all = L.flatMap((l) => l.x.map((x, i) => [x, l.z[i]])), n = min(all.length, mine ? 60 : 22);
    for (let k = 0; k < n; k++) { const [x, z] = all[floor(k * all.length / n)]; puff(x, H * .6, z, { vx: rnd(-2.5, 2.5), vz: rnd(-2.5, 2.5), vy: rnd(1.5, 5.5), life: rnd(.35, .75), sx: rnd(.12, .34), sz: rnd(.12, .34), sy: .09, g: 12, c: random() < .5 ? '#fff' : p.F.t }); }
    if (mine && isLive()) { shake = max(shake, clamp(.12 + gain * .12, 0, .75)); ring(x, z, 3 + min(11, gain * 3), p.F.t, .55); sfx.sew(gain); if (gain >= .1) floatText(x, z, `+${gain.toFixed(gain < 1 ? 2 : 1)}%`, tint(p.F), gain > 2.5); const r = $('read'); r.classList.remove('pop'); void r.offsetWidth; r.classList.add('pop'); }
  } });
  return true;
};
function rebuild(p) {
  dirty[p.id] = 0; const id = p.id; if (!count[id]) { p.land.visible = p.st.visible = false; return; }
  const b = bb[id]; let x0 = W, y0 = W, x1 = 0, y1 = 0; for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) if (owner[y * W + x] === id) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } bb[id] = [x0, y0, x1, y1];
  const tag = p.tag2, r = buildPatch(outlines(owner, id, bb[id]), (x, z) => sewn[ci(z) * W + ci(x)] === tag, (x, z) => at(x, z) === id);
  p.land.geometry.dispose(); p.land.geometry = r.g; p.st.geometry.dispose(); p.st.geometry = r.s; p.land.visible = p.st.visible = true;
  const { from, to } = r.s.userData; p.tag2 = 0; if (to > from) { p.sew = { from, to, t: 0 }; r.s.setDrawRange(0, from); }
}

on.lead = (l, was) => {
  leader = l; if (!me || !isLive() || T <= run.go + 6) return;
  if (l === me.id) { toast('Golden thimble!', watch >= 0 ? 'Your bot holds the most land' : 'You hold the most land', '#ffd23e'); sfx.lead(); } else if (was === me.id && l) feed(`<b style="color:${tint(players[l - 1].F)}">${esc(players[l - 1].name)}</b> took ${watch >= 0 ? "your bot's" : 'your'} thimble`);
};

/* ---------- one tick ---------- */
function tick(dt) {
  me.hold = state === 'menu'; T = world.T + dt; world.tick(dt); buttonsTick(dt);
  if (isLive() && me.alive) {
    const v = pctOf(me.id); run.peak = max(run.peak, v);
    if (run.stars < 3 && v >= GOALS[run.stars]) { run.stars++; S.stars[S.mode + 1] = max(S.stars[S.mode + 1] || 0, run.stars); save(); toast(['One star!', 'Two stars!', 'Three stars!'][run.stars - 1], run.stars < 3 ? `Next star at ${GOALS[run.stars]}%` : `${MODES[S.mode].name} mastered`, '#ffd23e'); sfx.lead(); }
    if (watch === ADAPT && T > run.tuneMe) { run.tuneMe = T + 5; world.setLevel(me, me.brain.lv + Math.sign(pilotLevel() - me.brain.lv), me.brain.st); }
    if (v > 96) gameOver(null, 'won');
    else if (S.mode === ADAPT && T > run.tune) { // Adaptive: one rival out of sight at a time gets sharper or gentler
      run.tune = T + 7; world.mode = modeNow(); const want = adaptiveLevel(), far = players.filter((p) => p !== me && p.alive && !near(p.x, p.z)).sort((a, b) => abs(b.brain.lv - want) - abs(a.brain.lv - want))[0];
      if (far && far.brain.lv !== want) world.setLevel(far, far.brain.lv + Math.sign(want - far.brain.lv), far.brain.st);
    }
  }
}
/** Buttons on the mat: everyone picks them up, and they are drawn to you. */
function buttonsTick(dt) {
  for (const p of players) {
    if (!p.alive || p.hold || T < p.go) continue;
    for (let i = coins.length; i--;) { const c = coins[i], dx = p.x - c.x, dz = p.z - c.z, q = dx * dx + dz * dz; if (q > 9 || T - c.born < .35) continue; if (q < 1.7) { coins.splice(i, 1); if (p === me) { p.btn++; sfx.coin(); $('hBtn').textContent = p.btn; } } else if (p === me) { c.x += dx * dt * 7; c.z += dz * dt * 7; } }
  }
  if (random() < dt * 3 && coins.length < 60) { const a = random() * TAU, r = random() ** .5 * (R - 3); addCoin(cos(a) * r, sin(a) * r); }
}
on.power = (p, k) => { const P = POWERS[k]; ring(p.x, p.z, 4, P.c); if (p === me && isLive()) { toast(P.name, P.say, P.c); sfx.power(); } };

/* =====================================================================  a new mat  */
function clearMat() {
  for (const p of players) killMesh(p); for (const d of drops) scene.remove(d.s); coins.length = 0; parts.length = 0;
  for (const a of anims) scene.remove(a.m); anims.length = 0;
  world.reset(); due.fill(0); leader = 0;
}
function newWorld() {
  clearMat();
  const mode = world.mode = modeNow();
  me = makePlayer(S.fabric, { name: watch >= 0 ? 'Your bot' : S.name || 'You', brain: watch >= 0 ? brainOf(PILOTS[watch].lv || 3, pick(STYLES)) : null, person: true, again: false }); world.spawn(me, 0, 0); me.a = me.ta = PI * .3; if (auto) me.brain ||= brainOf(auto);
  const fabs = FABRICS.map((_, i) => i).filter((i) => i !== S.fabric).sort(() => random() - .5), names = NAMES.filter((n) => n !== S.name).sort(() => random() - .5), bag = mode.mix ? mode.mix.flatMap((n, i) => Array(n).fill(i + 1)).sort(() => random() - .5) : Array.from({ length: mode.bots }, adaptiveLevel);
  for (let i = 0; i < mode.bots; i++) { const p = makePlayer(fabs[i], { name: names[i], brain: brainOf(bag[i], STYLES[i % 4]) }); world.spawn(p); p.think = T + random() * .5; }
  for (let i = 0; i < 45; i++) { const a = random() * TAU, r = random() ** .5 * (R - 3); addCoin(cos(a) * r, sin(a) * r); } world.addDrop(); world.addDrop();
  if (watch === ADAPT) world.setLevel(me, pilotLevel(), me.brain.st);
}
function dressMe() {
  killMesh(me); me.th = new Thread(FABRICS[S.fabric].t); me.name = S.name || 'You'; me.kills = 0; dress(me, FABRICS[S.fabric], S.fabric); me.g.visible = true; me.pop = .55;
  if (count[1]) { dirty[1] = 1; due[1] = 0; ++seq; for (let y = bb[1][1]; y <= bb[1][3]; y++) for (let x = bb[1][0]; x <= bb[1][2]; x++) sewn[y * W + x] = seq; me.tag2 = seq; }
  // nobody else wears what you picked
  for (const q of players) if (q !== me && q.fab === S.fabric) { const used = new Set(players.map((x) => x.fab)), f = FABRICS.findIndex((_, i) => !used.has(i)); if (f >= 0) wear(q, f); } }
function wear(q, f) { q.fab = f; const F = q.F = FABRICS[f]; q.mat.map = F.map; q.th.mesh.material.color.set(F.t); q.core.material.color.set(F.t); q.core.material.emissive.set(F.t); if (q.tag) retag(q, q.tag.visible); }

/** bot: who plays, as an index into PILOTS. Left out, you do. */
function play(bot = -1) {
  watch = bot; const seen = watch >= 0; keepAwake(seen); if (!seen) S.runs++;
  S.name = $('nick').value.trim(); save(); audio(); document.activeElement?.blur?.();
  const a = me.ta; newWorld(); me.a = me.ta = a; state = 'play'; me.go = T + .85; run = { go: me.go, t0: T + .85, peak: 0, topRank: 99, best: seen ? 0 : S.bests[S.mode], beat: false, cells: [], stars: seen ? 3 : 0, tune: T + 12, tuneMe: T + 5, snips: 0 }; chain = 0; if (seen) GS.watch?.(true); else GS.level(S.mode + 1);
  menuK = 1; $('menu').classList.add('off'); setTimeout(() => { if (state !== 'menu') $('menu').hidden = true; }, 420); $('over').hidden = $('watch').hidden = true; $('hud').classList.remove('off', 'mates'); $('hud').classList.toggle('seen', seen); $('seen').hidden = !seen; if (seen) $('seen').textContent = `Watching · ${MODES[watch].name} bot`; $('hBtn').textContent = $('hKill').textContent = 0; rowEls.clear(); $('rows').innerHTML = ''; tapeV = 0;
  const h = $('hint'); h.textContent = seen ? 'Sit back and watch. Pause when you want to stop.' : touch ? 'Drag anywhere to steer. Leave your patch, then loop back to claim land.' : 'Steer with the mouse or arrow keys. Leave your patch, then loop back to claim land.'; h.hidden = false; h.style.opacity = 1; setTimeout(() => { h.style.opacity = 0; }, 6000); sfx.start();
}
function toMenu() { mate = null; $('mates').hidden = true; if (!S.owned.includes(S.fabric)) S.fabric = 0; state = 'menu'; paused = false; watch = -1; keepAwake(false); GS.watch?.(false); $('over').hidden = $('pause').hidden = true; $('hud').classList.add('off'); $('menu').hidden = false; void $('menu').offsetWidth; $('menu').classList.remove('off'); pocketStitch(); newWorld(); drawMenu(); snap = true; $('danger').style.opacity = 0; }
function gameOver(by, how) {
  const won = how === 'won'; state = 'over'; slow = .22; shake = 1; if (!won) { flash(.5); sfx.dead(); } else sfx.lead(); $('danger').style.opacity = 0; $('joy').hidden = true;
  const best = run.peak > S.bests[S.mode] && S.bests[S.mode] > 0, t = floor(T - run.t0), was = skillName(S.skill), seen = watch >= 0; if (seen) keepAwake(false); else bank(how);
  if (won) { run.cells = []; for (let y = 0; y < W; y += 2) for (let x = 0; x < W; x += 2) if (owner[y * W + x] === 1) run.cells.push(x, y); }
  $('oTitle').textContent = won ? 'Quilt finished!' : how === 'self' ? 'Tangled!' : 'Unravelled!';
  if (seen) $('oWhy').textContent = won ? 'Your bot took the whole mat.' : how === 'self' ? 'Your bot crossed its own thread.' : how === 'swallowed' ? `${by.name} sewed over all your bot's land.` : how === 'bump' ? `Your bot ran into ${by.name}.` : `${by.name} snipped your bot's thread.`;
  else $('oWhy').textContent = won ? 'The whole mat is yours.' : whyYou(by, how);
  $('oPct').textContent = run.peak.toFixed(1); $('oKill').textContent = me.kills; $('oTime').textContent = `${floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; $('oRank').textContent = ord(run.topRank); $('oBtn').textContent = me.btn; $('oBest').hidden = !best || seen; quiltPic();
  $('oStars').innerHTML = starRow(run.stars, true); $('oStars').setAttribute('aria-label', `${run.stars} of 3 stars`);
  $('over').classList.toggle('seen', seen); $('oOf').textContent = `of the mat at ${seen ? 'its' : 'your'} biggest`; $('bAgain').textContent = seen ? 'Watch again' : 'Play again'; $('bMenu').textContent = seen ? 'Back to menu' : 'Change fabric';
  const nowS = skillName(S.skill); $('oNext').textContent = seen ? `${MODES[watch].name} bot against ${MODES[S.mode].name} rivals` : S.mode === ADAPT && nowS !== was ? `Adaptive rivals are now ${nowS}.` : run.stars < 3 ? `${MODES[S.mode].name}: ${run.stars ? 'next' : 'first'} star at ${GOALS[run.stars]}%` : `${MODES[S.mode].name} mastered`;
  setTimeout(() => { if (state === 'over' && !mate) { $('hud').classList.add('off'); $('over').hidden = false; $('bAgain').focus({ preventScroll: true }); } }, 1150);
}
const whyYou = (by, how) => (how === 'self' ? 'You crossed your own thread.' : !by ? 'You bumped into a rival.' : how === 'swallowed' ? `${by.name} sewed over all your land.` : how === 'bump' ? (by.th.x.length && !by.th.held ? `You ran into ${by.name}, and your thread was longer.` : `You ran into ${by.name} on their own land.`) : `${by.name} snipped your thread.`);
/** The run is over, or was left: keep its best, its buttons and its stars, and teach the Adaptive rivals. */
function bank(how) {
  const ms = round((T - run.t0) * 1000); S.bests[S.mode] = max(S.bests[S.mode], run.peak); purse().c += me.btn;
  if (S.mode === ADAPT && how !== 'left') {  // 6.5% is an even match. One unlucky start counts for little.
    const d = clamp(Math.log2(max(run.peak, .6) / 6.5) * .07, -.07, .14); S.skill = clamp(S.skill + (d < 0 && ms < 15000 ? d / 3 : d) + min(run.snips, 12) * .003, .02, .98); S.at = Date.now();
  }
  save(); if (run.stars) GS.win(run.stars, { ms }); else if (how !== 'left') { GS.fail(how || 'snip'); GS.done?.(); }
}
const STAR = '<svg viewBox="-12 -12 24 24"><path d="M0-9.6 2.8-3.4 9.5-2.7 4.5 1.9 5.9 8.5 0 5.1-5.9 8.5-4.5 1.9-9.5-2.7-2.8-3.4Z"/></svg>';
const starRow = (n, big) => [0, 1, 2].map((i) => STAR.replace('<svg', `<svg class="${i < n ? 'on' : ''}"${big ? ` style="--w:${.5 + i * .2}s"` : ''}`)).join('');
const ord = (n) => (n > 20 ? '–' : n + (['th', 'st', 'nd', 'rd'][n] || 'th'));
function quiltPic() { const c = $('oMap'), n = 400; c.width = c.height = n; const g = c.getContext('2d'), k = n / W; g.fillStyle = MATS[S.mat].c; g.fillRect(0, 0, n, n); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1; for (let i = 0; i < n; i += 28) { line(g, i, 0, i, n); line(g, 0, i, n, i); } const P = g.createPattern(me.F.cv, 'repeat'); P.setTransform(new DOMMatrix().scale(.3)); g.beginPath(); for (let i = 0; i < run.cells.length; i += 2) g.rect(run.cells[i] * k - .4, run.cells[i + 1] * k - .4, 2 * k + .8, 2 * k + .8); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowOffsetY = 4; g.shadowBlur = 5; g.fillStyle = me.F.t; g.fill(); g.shadowColor = 'transparent'; g.fillStyle = P; g.fill(); }

/* =====================================================================  HUD  */
const fx = $('fx'), v3 = new THREE.Vector3();
function toScreen(x, y, z) { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * VW, (1 - v3.y) / 2 * VH]; }
function floatText(x, z, s, c, big) { const [u, v] = toScreen(x, 2, z), d = document.createElement('div'); d.className = 'float' + (big ? ' big' : ''); d.textContent = s; d.style.color = c; const w = document.createElement('div'); w.style.cssText = `position:absolute;left:${clamp(u, 50, VW - 50)}px;top:${clamp(v - 30, 90, VH - 40)}px;pointer-events:none`; w.append(d); fx.append(w); setTimeout(() => w.remove(), 1150); }
let toastEl; function toast(a, b, c) { toastEl?.remove(); const d = toastEl = document.createElement('div'); d.className = 'toast'; d.innerHTML = `<b style="color:${c}">${esc(a)}</b><span>${esc(b)}</span>`; fx.append(d); setTimeout(() => d.remove(), 1900); }
function feed(h) { const f = $('feed'), d = document.createElement('div'); d.innerHTML = h; f.append(d); while (f.children.length > 4) f.firstChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 400); }, 3600); }
function flash(a) { if (CALM) return; const f = $('flash'); f.style.transition = 'none'; f.style.opacity = a; void f.offsetWidth; f.style.transition = 'opacity .45s'; f.style.opacity = 0; }
const rowEls = new Map();
function board() {
  const small = VW <= 820 || VH <= 560, n = small ? 4 : 5, rh = small ? 25 : 30, L = players.filter((p) => p.alive).sort((a, b) => count[b.id] - count[a.id]); const my = L.indexOf(me); if (my >= 0 && T > run.t0 + 4) run.topRank = min(run.topRank, my + 1);
  const show = mate ? L.filter((p, i) => p.person || i < n).sort((a, b) => b.person - a.person).slice(0, n).sort((a, b) => L.indexOf(a) - L.indexOf(b)) : L.slice(0, n); if (my >= 0 && !show.includes(me)) show[n - 1] = me; const seen = new Set();
  show.forEach((p, i) => { seen.add(p.id); let e = rowEls.get(p.id); if (!e) { e = document.createElement('div'); e.className = 'row' + (p === me ? ' me' : p.person ? ' mate' : ''); e.innerHTML = `<u></u><i style="background-image:${p.F.url}"></i><b></b><span></span>`; e.style.transform = `translateY(${n * rh}px)`; e.style.opacity = 0; $('rows').append(e); rowEls.set(p.id, e); void e.offsetWidth; } e.style.opacity = 1; e.style.transform = `translateY(${i * rh}px)`; e.children[0].textContent = L.indexOf(p) + 1; e.children[2].textContent = p.name; e.children[3].textContent = pctOf(p.id).toFixed(1) + '%'; });
  for (const [id, e] of rowEls) if (!seen.has(id)) { e.style.opacity = 0; e.style.transform = `translateY(${n * rh}px)`; }
}
/* The tape measure: your share of the mat slides under the needle, with rivals and your best pinned along it. */
let tapeV = 0; const tapeC = $('tape');
function tape(dt) {
  const v = me.alive ? pctOf(me.id) : mate ? 0 : run.peak; tapeV = lerp(tapeV, v, 1 - Math.exp(-dt * 5)); $('pct').textContent = tapeV.toFixed(1);
  const w = tapeW, h = tapeH, d = DPR, g = tapeC.getContext('2d'); if (tapeC.width !== round(w * d)) { tapeC.width = round(w * d); tapeC.height = round(h * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); const U = w < 260 ? 38 : 46, cx = w / 2, X = (p) => cx + (p - tapeV) * U, t0 = 14, th = h - t0; g.save(); g.beginPath(); g.roundRect(0, 0, w, h, 5); g.clip();
  const x0 = X(0), x1 = X(100); g.fillStyle = '#ffd23e'; g.fillRect(max(0, x0), t0, min(w, x1) - max(0, x0), th); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(max(0, x0), t0, w, 3); g.fillStyle = 'rgba(160,80,0,.28)'; g.fillRect(max(0, x0), h - 4, w, 4);
  if (x0 > -20) { g.fillStyle = '#c8d0da'; g.fillRect(x0 - 20, t0 - 1, 20, th + 1); g.fillStyle = '#8d97a5'; g.beginPath(); g.arc(x0 - 10, t0 + th / 2, 3.4, 0, TAU); g.fill(); }
  const a = max(0, floor((tapeV - cx / U) * 10)), b = min(1000, Math.ceil((tapeV + cx / U) * 10)); g.fillStyle = '#1b2340'; g.font = `800 ${h > 50 ? 19 : 16}px "Barlow Semi Condensed",Arial`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  for (let i = a; i <= b; i++) { const x = X(i / 10); if (i % 10 === 0) { g.fillRect(x - 1, t0, 2, th * .42); if (i) g.fillText(i / 10, x, h - 7); } else if (i % 5 === 0) g.fillRect(x - .75, t0, 1.5, th * .34); else if (U > 40 || i % 2 === 0) g.fillRect(x - .5, t0, 1, th * .18); }
  // a star waits at each goal you haven't reached in this run
  for (let i = run.stars; i < 3; i++) { const x = X(GOALS[i]); if (x < -12 || x > w + 12) continue; g.save(); g.translate(x, t0 + th * .62); g.scale(th / 34, th / 34); g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 11, a = k * PI / 5 - PI / 2; g.lineTo(cos(a) * r, sin(a) * r); } g.closePath(); g.fillStyle = '#e2334a'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.fill(); g.restore(); }
  g.restore();
  const pin = (p, c, s) => { const x = X(p); if (x < 5 || x > w - 5) return; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - .8, 9, 1.6, th * .55); g.fillStyle = c; g.beginPath(); g.arc(x, 7, 6, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); if (s) { g.font = '800 12px "Barlow Semi Condensed",Arial'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 3; g.strokeText(s, x + 10, 11); g.fillText(s, x + 10, 11); } };
  // only the rivals that matter: the leader, the one you're chasing and the one chasing you
  let up = null, dn = null; for (const p of players) if (p !== me && p.alive) { if (count[p.id] >= count[1]) { if (!up || count[p.id] < count[up.id]) up = p; } else if (!dn || count[p.id] > count[dn.id]) dn = p; }
  if (run.best > 0 && !run.beat) pin(run.best, '#1b2340', 'BEST');
  for (const p of new Set([players[leader - 1], dn, up])) if (p && p !== me && p.alive) pin(pctOf(p.id), p.F.t);
  g.fillStyle = '#e2334a'; g.fillRect(cx - 1.5, t0 - 4, 3, th + 4); g.beginPath(); g.moveTo(cx - 8, t0 - 6); g.lineTo(cx + 8, t0 - 6); g.lineTo(cx, t0 + 6); g.fill();
  if (!run.beat && run.best > 1 && v > run.best && me.alive) { run.beat = true; toast('New best!', `Past your old ${run.best.toFixed(1)}%`, '#ffd23e'); sfx.lead(); }
}
const miniC = $('mini'), MS = 3, MW = floor(W / MS); miniC.width = miniC.height = MW; const miniG = miniC.getContext('2d'), miniD = miniG.createImageData(MW, MW);
function mini() {
  const D = miniD.data; let o = 0; for (let y = 0; y < MW; y++) for (let x = 0; x < MW; x++, o += 4) { const v = owner[(y * MS + 1) * W + x * MS + 1], c = v === OUT || !v ? miniBase : players[v - 1].F.rgb; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = v === OUT ? 0 : 255; }
  miniG.putImageData(miniD, 0, 0); const P = (p, r, c) => { const x = (p.x + OFF) / C / MS, y = (p.z + OFF) / C / MS; miniG.fillStyle = '#fff'; miniG.beginPath(); miniG.arc(x, y, r + 2, 0, TAU); miniG.fill(); miniG.fillStyle = c; miniG.beginPath(); miniG.arc(x, y, r, 0, TAU); miniG.fill(); };
  const l = players[leader - 1]; if (l && l !== me && l.alive) P(l, 3, '#ffb300'); if (mate) for (const p of players) if (p !== me && p.person && p.alive) P(p, 4, p.F.t); if (me.alive) P(me, 5, '#1b2340');
}
function powersHud() { const el = $('pws'); for (const k of ['zip', 'wax']) { const left = me.alive ? me[k] - T : 0; let c = el.querySelector('.' + k); if (left > 0) { if (!c) { c = document.createElement('div'); c.className = 'pw ' + k; c.innerHTML = '<i></i>' + (k === 'zip' ? 'Zip' : 'Waxed thread'); c.style.setProperty('--c', POWERS[k].c); el.append(c); } c.firstChild.style.setProperty('--k', left / POWERS[k].dur); } else c?.remove(); } }

/* =====================================================================  sound: everything is synthesised  */
let AC, master, musicBus, nbuf;
function audio() { if (AC) { AC.resume(); return; } try { AC = new AudioContext(); } catch { return; } master = AC.createGain(); master.gain.value = S.sound ? .5 : 0; master.connect(AC.destination); musicBus = AC.createGain(); musicBus.gain.value = S.music ? .3 : 0; musicBus.connect(master); nbuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; beatAt = AC.currentTime + .1; }
function tone(f, t = 0, d = .2, v = .2, type = 'triangle', to, bus) { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(), s = AC.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(bus || master); o.start(s); o.stop(s + d + .02); }
function hiss(t, d, v, f, q = 1, type = 'bandpass') { if (!AC) return; const n = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(), s = AC.currentTime + t; n.buffer = nbuf; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0008, s + d); n.connect(b).connect(g).connect(master); n.start(s, random() * .6, d + .03); }
const PENT = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5]; let coinN = 0, coinT = 0;
const sfx = {
  start() { [0, 2, 4, 7].forEach((n, i) => tone(PENT[n], i * .07, .3, .16)); },
  sew(g) { tone(150, 0, .16, .5, 'sine', 58); hiss(0, .08, .35, 900, .7, 'lowpass'); const n = clamp(2 + floor(g * 1.6), 2, 8); for (let i = 0; i < n; i++) { tone(PENT[min(10, 2 + i)], .05 + i * .05, .28, .13); hiss(.06 + i * .055, .025, .12, 3800, 3); } },
  snip() { hiss(0, .05, .9, 5200, 4); hiss(.085, .07, 1, 3600, 5); tone(2900, .085, .16, .12, 'square', 2100); tone(170, .09, .25, .5, 'sine', 50); [5, 7, 9].forEach((n, i) => tone(PENT[n], .16 + i * .06, .3, .13)); },
  burst(v) { hiss(0, .32, .4 * v, 1300, .6); tone(240, 0, .22, .18 * v, 'triangle', 80); },
  dead() { hiss(0, .06, .9, 4200, 4); for (let i = 0; i < 9; i++) tone(640 * .86 ** i, .05 + i * .065, .13, .15, 'triangle', 560 * .86 ** i); tone(110, .6, .5, .4, 'sine', 40); },
  coin() { coinN = T - coinT < 1.2 ? min(coinN + 1, 8) : 0; coinT = T; tone(PENT[coinN + 2] * 2, 0, .12, .1, 'sine'); tone(PENT[coinN + 2] * 4, .02, .07, .04, 'square'); },
  power() { [0, 3, 5, 8, 10].forEach((n, i) => tone(PENT[n], i * .045, .25, .15, 'square', PENT[n] * 1.01)); },
  lead() { [5, 7, 8, 10].forEach((n, i) => { tone(PENT[n], i * .1, .4, .16); tone(PENT[n] * 2, i * .1, .3, .05, 'sine'); }); },
  ui() { tone(520, 0, .06, .09, 'triangle', 700); },
};
let beatAt = 0, beat = 0; const TUNE = [0, , 4, , 2, , 5, 4, , 2, , 3, 0, , , , 1, , 4, , 3, , 6, 5, , 3, , 4, 2, , 1, ,], BASS = [130.8, 98, 110, 98];
function musicTick() { if (!AC || !S.music || !S.sound || paused || document.hidden) { if (AC) beatAt = max(beatAt, AC.currentTime + .05); return; } while (beatAt < AC.currentTime + .25) { const t = beatAt - AC.currentTime, i = beat % 32, n = TUNE[i]; if (n !== undefined) { tone(PENT[n] * (floor(beat / 64) % 2 ? 2 : 1), t, .5, .2, 'sine', 0, musicBus); tone(PENT[n] * 4, t, .06, .05, 'triangle', 0, musicBus); } if (i % 8 === 0) tone(BASS[floor(beat / 8) % 4], t, .7, .3, 'triangle', 0, musicBus); if (i % 4 === 2) tone(BASS[floor(beat / 8) % 4] * 2, t, .16, .12, 'triangle', 0, musicBus); beatAt += .19; beat++; } }
let tickD = 0;

/* =====================================================================  input  */
let touch = matchMedia('(pointer:coarse)').matches, mouse = null, joy = null; const keys = new Set();
view.addEventListener('pointerdown', (e) => { audio(); if (e.pointerType === 'mouse') return; touch = true; if (state !== 'play' || watch >= 0) return; joy = { id: e.pointerId, x: e.clientX, y: e.clientY }; const j = $('joy'); j.hidden = false; j.style.left = joy.x + 'px'; j.style.top = joy.y + 'px'; $('joyK').style.transform = ''; try { view.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'mouse') { mouse = [e.clientX, e.clientY]; return; }
  if (!joy || e.pointerId !== joy.id) return; let dx = e.clientX - joy.x, dy = e.clientY - joy.y; const l = hypot(dx, dy), M = 46; if (l > M) { joy.x += dx * (1 - M / l); joy.y += dy * (1 - M / l); dx *= M / l; dy *= M / l; $('joy').style.left = joy.x + 'px'; $('joy').style.top = joy.y + 'px'; } $('joyK').style.transform = `translate(${dx}px,${dy}px)`; if (l > 9) me.ta = atan2(dy, dx);
});
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { if (joy && e.pointerId === joy.id) { joy = null; $('joy').hidden = true; } });
const KD = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') { if (e.key === 'Enter') $('bPlay').click(); return; } if (KD[e.code]) { keys.add(e.code); mouse = null; e.preventDefault(); } else if (e.code === 'KeyP' || e.code === 'Escape') { if (e.code === 'Escape' && !$('watch').hidden) openWatch(false); else if (state === 'play') setPause($('pause').hidden); } });
addEventListener('keyup', (e) => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
function aim() {
  if (!me.alive || auto || watch >= 0) return; let x = 0, y = 0; for (const k of keys) { x += KD[k][0]; y += KD[k][1]; }
  if (state === 'play' && (x || y)) { me.ta = atan2(y, x); return; }
  if (mouse && !touch) { const [u, v] = toScreen(me.x, 1, me.z), dx = mouse[0] - u, dy = mouse[1] - v; if (hypot(dx, dy) > 14) me.ta = atan2(dy, dx); } else if (state === 'menu') me.ta = PI * .5 + sin(T * .9) * .7;
}
let paused = false, auto = 0; // auto: the game plays itself as a rival of this level (testing, promo clips)
let awake = null; // a phone would dim and lock while you only watch
function keepAwake(on) { awake?.then((l) => l?.release()).catch(() => {}); awake = on ? navigator.wakeLock?.request('screen').catch(() => null) : null; }
function setPause(v) { if (mate) return mateMenu(v); paused = v; keepAwake(!v && watch >= 0); $('pause').hidden = !v; if (v) { $('pTitle').textContent = 'Paused'; $('bResume').textContent = 'Resume'; $('bQuit').textContent = 'Leave this mat'; $('bRoom').hidden = true; $('pWhy').textContent = `${MODES[S.mode].name} · ${watch >= 0 ? 'your bot holds' : 'you hold'} ${pctOf(1).toFixed(1)}% of the mat.`; $('bResume').focus({ preventScroll: true }); } }
document.addEventListener('visibilitychange', () => { if (mate) mateHidden(); else if (document.hidden && state === 'play') setPause(true); });

/* =====================================================================  menu  */
function drawMenu() {
  const cur = S.fabric, F = FABRICS[cur], own = S.owned.includes(cur); $('purse').textContent = buttons(); $('fabName').textContent = F.name;
  const b = $('bPlay'); b.textContent = own ? 'Play' : buttons() >= F.p ? `Unlock for ${F.p}` : `Needs ${F.p} buttons`; b.disabled = !own && buttons() < F.p; $('bWatch').hidden = !own;
  [...$('fabs').children].forEach((e, i) => { e.classList.toggle('on', i === cur); e.classList.toggle('lock', !S.owned.includes(i)); e.firstChild.setAttribute('aria-checked', i === cur); });
  [...$('modes').children].forEach((e, i) => { e.setAttribute('aria-checked', i === S.mode); const n = S.stars[i + 1] || 0; e.lastChild.innerHTML = starRow(n); e.setAttribute('aria-label', `${MODES[i].name}, ${n} of 3 stars`); });
  [...$('wModes').children].forEach((e, i) => e.setAttribute('aria-checked', i === S.mode)); [...$('wBots').children].forEach((e, i) => e.setAttribute('aria-checked', i === S.bot)); $('wDesc').textContent = PILOTS[S.bot].desc;
  // who you'll meet: one spool per rival level, with how many of them
  const ad = S.mode === ADAPT, now = 1.2 + S.skill * 3.6; $('mdesc').textContent = MODES[S.mode].desc + (ad ? ` Now: ${skillName(S.skill)}.` : '');
  [...$('rivals').children].forEach((e, i) => { const n = ad ? max(0, 1 - abs(now - 1 - i) / 1.6) : MODES[S.mode].mix[i]; e.classList.toggle('off', !(n > .05)); e.lastChild.textContent = ad ? '' : n ? `×${n}` : ''; e.style.setProperty('--o', ad ? .25 + n * .75 : 1); e.title = `${BOTS[i].name}${ad || !n ? '' : `: ${n}`}`; });
  document.querySelectorAll('.m').forEach((e, i) => e.setAttribute('aria-checked', i === S.mat)); document.querySelectorAll('[data-set]').forEach((e) => e.setAttribute('aria-pressed', S[e.dataset.set]));
}
FABRICS.forEach((F, i) => { const w = document.createElement('div'); w.className = 'fabw'; w.innerHTML = `<button class="fab" type="button" role="radio" aria-label="${F.name}${F.p ? `, ${F.p} buttons` : ''}" style="background-image:${F.url}"></button>`; w.firstChild.onclick = () => { audio(); sfx.ui(); S.fabric = i; dressMe(); drawMenu(); if (S.owned.includes(i)) save(true); }; $('fabs').append(w); });
MODES.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.innerHTML = `<b>${m.name}</b><span></span>`; b.onclick = () => setMode(i); $('modes').append(b); });
function setMode(i) { audio(); sfx.ui(); S.mode = i; save(); drawMenu(); newWorld(); }
function openWatch(v) { $('watch').hidden = !v; $(v ? 'bGo' : 'bWatch').focus({ preventScroll: true }); }
MODES.forEach((m, i) => { for (const [id, f] of [['wBots', () => { audio(); sfx.ui(); S.bot = i; save(); drawMenu(); }], ['wModes', () => setMode(i)]]) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.innerHTML = `<b>${m.name}</b>`; b.onclick = f; $(id).append(b); } });
$('bWatch').onclick = () => { audio(); sfx.ui(); openWatch(true); }; $('bGo').onclick = () => play(S.bot); $('bNoGo').onclick = () => openWatch(false);
BOTS.forEach((b, i) => { const e = document.createElement('div'); e.style.setProperty('--c', b.c); e.innerHTML = `<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="4" rx="1.6" fill="#e8b878"/><rect x="6" y="7" width="12" height="10" fill="var(--c)"/><path d="M6 10h12M6 13.5h12" stroke="#0004" stroke-width="1.2"/><rect x="4" y="17" width="16" height="4" rx="1.6" fill="#d19c5e"/></svg><em>${b.name}</em><b></b>`; $('rivals').append(e); });
MATS.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'm'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', m.name); b.title = m.name; b.style.backgroundColor = m.c; b.onclick = () => { audio(); sfx.ui(); S.mat = i; save(true); setMat(i); drawMenu(); }; $('mats').append(b); });
for (const k of ['sound', 'music']) { const b = document.createElement('button'); b.type = 'button'; b.className = 'tg'; b.dataset.set = k; b.textContent = k === 'sound' ? 'Sound' : 'Music'; $('mats').append(b); }
document.querySelectorAll('[data-set]').forEach((b) => { b.onclick = () => { audio(); const k = b.dataset.set; S[k] = !S[k]; save(); if (AC) { master.gain.value = S.sound ? .5 : 0; musicBus.gain.value = S.music ? .3 : 0; } sfx.ui(); drawMenu(); }; });
$('bPlay').onclick = () => { const F = FABRICS[S.fabric]; if (!S.owned.includes(S.fabric)) { if (buttons() < F.p) return; purse().cs += F.p; S.owned.push(S.fabric); save(true); audio(); sfx.power(); drawMenu(); for (let i = 0; i < 40; i++) { const a = random() * TAU, v = rnd(3, 9); puff(0, 1.5, 0, { vx: cos(a) * v, vz: sin(a) * v, vy: rnd(5, 11), c: pick([F.t, '#fff', '#ffd23e']) }); } return; } play(); };
$('bAgain').onclick = () => play(watch); $('bMenu').onclick = toMenu; $('bQuit').onclick = () => { if (mate) { $('pause').hidden = true; net.leave(); return; } if (watch < 0) bank('left'); toMenu(); }; $('bResume').onclick = () => setPause(false); $('bPause').onclick = () => setPause(true);
$('nick').value = S.name; if (!S.owned.includes(S.fabric)) S.fabric = 0;
function drawLogo() { // each letter is cut from a different fabric and whip-stitched on
  const NS = 'http://www.w3.org/2000/svg', svg = $('logo'); svg.innerHTML = ''; const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; }, defs = el('defs', {}, svg), m = document.createElement('canvas').getContext('2d'); m.font = '104px "Bagel Fat One","Arial Rounded MT Bold",sans-serif'; let n = 0;
  const use = [0, 2, 1, 4, 6, 5, 10, 3, 12, 13];
  [['PATCH', 92, 8], ['LANDS', 180, 40]].forEach(([w, y, x]) => { for (const ch of w) { const f = use[n], a = [-5, 3, -2, 4, -3, 4, -4, 2, -3, 5][n], id = 'lp' + n++, wd = m.measureText(ch).width; const p = el('pattern', { id, width: 62, height: 62, patternUnits: 'userSpaceOnUse' }, defs); el('image', { href: FABRICS[f].cv.toDataURL(), width: 62.5, height: 62.5 }, p); const g = el('g', { transform: `rotate(${a} ${x + wd / 2} ${y - 36})`, 'font-family': '"Bagel Fat One","Arial Rounded MT Bold",sans-serif', 'font-size': 104 }, svg); const t = (o) => { el('text', { x, y, ...o }, g).textContent = ch; }; t({ fill: '#fff', stroke: '#fff', 'stroke-width': 13, 'stroke-linejoin': 'round' }); t({ fill: `url(#${id})`, stroke: FABRICS[f].t, 'stroke-width': 2.6, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' }); x += wd + 7; } });
}
function pocketStitch() { const p = $('pocket'), w = p.offsetWidth, h = p.offsetHeight, v = VW <= 820 ? 34 : 44; if (w) for (const [id, o] of [['st1', 7], ['st2', 13]]) $(id).setAttribute('d', `M${o} 0V${h - v - o * .35}L${w / 2} ${h - o * 1.1}L${w - o} ${h - v - o * .35}V0M0 ${o + 22}H0`); }

/* =====================================================================  frame  */
let VW = 1, VH = 1, DPR = 1, quality = 0, look = { x: 0, z: 0 }, viewR = 40, dist = 40, menuK = 1, snap = true, tapeW = 300, tapeH = 62;
function size() { VW = innerWidth; VH = innerHeight; DPR = min(devicePixelRatio || 1, [2, 1.5, 1.2, 1][min(quality, 3)]); gl.setPixelRatio(DPR); gl.setSize(VW, VH, false); cam.aspect = VW / VH; tapeW = tapeC.clientWidth || 300; tapeH = tapeC.clientHeight || 62; pocketStitch(); }
addEventListener('resize', size);
function camera(dt) {
  menuK = state === 'menu' ? lerp(menuK, 1, snap ? 1 : 1 - Math.exp(-dt * 4)) : lerp(menuK, 0, 1 - Math.exp(-dt * 3.4)); if (menuK < .001) menuK = 0;
  const tall = VW / VH < .8, area = me ? count[me.id] / CELLS : 0, full = (tall ? 54 : 41) + min(17, area * 42) + (state === 'over' ? 9 : 0); dist = lerp(dist, full, snap ? 1 : 1 - Math.exp(-dt * 1.2));
  const tx = me.x + (state === 'play' ? cos(me.a) * 1.6 : 0), tz = me.z + (state === 'play' ? sin(me.a) * 1.6 : 0), k = snap ? 1 : 1 - Math.exp(-dt * (state === 'over' ? 2 : 7)); look.x = lerp(look.x, tx, k); look.z = lerp(look.z, tz, k); snap = false;
  const D = lerp(dist, tall ? 27 : 23, menuK), a = lerp(.5, .86, menuK), sx = CALM ? 0 : shake * shake * rnd(-1, 1) * 1.1, sz = CALM ? 0 : shake * shake * rnd(-1, 1) * 1.1; shake = max(0, shake - dt * 2.4);
  cam.position.set(look.x + sx, cos(a) * D, look.z + sin(a) * D + sz); cam.lookAt(look.x + sx, menuK * 1, look.z + sz);
  if (menuK > 0) cam.setViewOffset(VW, VH, VW > 820 ? -VW * .19 * menuK : 0, VW > 820 ? 0 : VH * .2 * menuK, VW, VH); else cam.clearViewOffset(); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  viewR = D * .36 * max(1, VW / VH) + 8;
  // the sun follows the view, snapped to whole shadow texels so edges don't crawl
  const e = D * .4 * max(1, min(1.9, VW / VH)) + 5, s = sun.shadow.camera; if (abs(s.right - e) > e * .06) { s.left = s.bottom = -e; s.right = s.top = e; s.near = 10; s.far = 220; s.updateProjectionMatrix(); }
  const tx2 = 2 * s.right / sun.shadow.mapSize.x, c = new THREE.Vector3(look.x, 0, look.z), u = round(c.dot(SX) / tx2) * tx2, w = round(c.dot(SY) / tx2) * tx2; c.copy(SX).multiplyScalar(u).addScaledVector(SY, w).addScaledVector(SUN, new THREE.Vector3(look.x, 0, look.z).dot(SUN)); sun.target.position.copy(c); sun.position.copy(c).addScaledVector(SUN, 100);
}
function draw(dt) {
  for (let i = anims.length; i--;) { const a = anims[i]; a.t += dt; const k = min(1, a.t / a.d); if (a.k === 'fall') { a.m.position.y = 3 * (1 - k * k); } else { a.m.scale.y = 1 - k * .9; a.m.position.y = -k * .4; a.m.material.opacity = 1 - k; } if (k >= 1) { scene.remove(a.m); a.m.geometry.dispose(); anims.splice(i, 1); if (a.done) a.done(); else a.m.material.dispose(); } }
  let built = 0;
  for (const p of players) {
    if (dirty[p.id] && T >= due[p.id] && (built < 3 || p === me)) { rebuild(p); built++; }
    if (p.sew) { const s = p.sew; s.t = min(1, s.t + dt / .55); p.st.geometry.setDrawRange(0, s.from + floor((s.to - s.from) / 6 * s.t) * 6); if (s.t >= 1) p.sew = null; }
    p.flash = max(0, p.flash - dt * 3); p.mat.emissive.setScalar(p.flash * p.flash * .38);
    if (!p.alive) continue;
    const onLand = at(p.x, p.z) > 0; p.y = lerp(p.y, onLand || p.out ? (onLand ? H : .1) : H, 1 - Math.exp(-dt * 12)); p.pop = min(1, (p.pop ?? 1) + dt * 2.6); const s = 1.12 * (1 + 2.1 * (p.pop - 1) ** 3 + 1.1 * (p.pop - 1) ** 2), still = p === me && (state === 'menu' || T < run.go), hop = still ? abs(sin(T * 3)) * .1 : abs(sin(T * 15 + p.id)) * .1;
    p.g.position.set(p.x, p.y + hop, p.z); p.g.rotation.set(0, -p.a, 0, 'YXZ'); p.g.rotation.x = p.lean * .2; p.g.rotation.z = still ? 0 : -.1; p.g.scale.set(s * (1 - hop * .25), s * (1 + hop * .5), s * (1 - hop * .25));
    const r = lerp(.86, .42, min(1, p.th.held ? 0 : p.th.x.length * .3 / 90)); p.core.scale.x = p.core.scale.z = lerp(p.core.scale.x, r, .15); p.hat.visible = p.id === leader; p.core.rotation.y = p.out ? T * 9 : 0;
    p.th.draw(p.x - cos(p.a) * .5, p.z - sin(p.a) * .5);
    const m = p.th.mesh.material; if (p.wax > T) m.emissive.setRGB(.28 + sin(T * 12) * .12, .34, .24); else m.emissive.setRGB(0, 0, 0);
    if (p.zip > T && near(p.x, p.z) && random() < dt * 50) puff(p.x, 1, p.z, { vx: -cos(p.a) * 4 + rnd(-2, 2), vz: -sin(p.a) * 4 + rnd(-2, 2), vy: rnd(0, 3), life: .45, sx: .7, sy: .08, sz: .08, rx: 0, ry: -p.a, wr: 0, g: 2, c: '#ffd23e' });
    if (p.tag) p.tag.position.set(p.x, p.y + 3.5, p.z - .8);
  }
  for (const r of rings) if (r.t < r.d) { r.t += dt; const k = min(1, r.t / r.d), q = 1 - (1 - k) ** 3; r.m.scale.setScalar(.3 + r.r * q); r.m.material.opacity = (1 - k) * .85; if (k >= 1) r.m.visible = false; }
  let n = 0; for (const c of coins) { if (c.vx || c.vz || c.vy) { c.x += c.vx * dt; c.z += c.vz * dt; c.vy -= 18 * dt; c.y += c.vy * dt; c.vx *= 1 - 2.2 * dt; c.vz *= 1 - 2.2 * dt; if (c.y < 0) { c.y = 0; c.vy = abs(c.vy) > 2 ? -c.vy * .4 : 0; if (!c.vy) c.vx = c.vz = 0; } } dummy.position.set(c.x, H + .42 + c.y + sin(T * 2.4 + c.a) * .12, c.z); dummy.rotation.set(.5, T * 1.4 + c.a, 0); dummy.scale.setScalar(1.15); dummy.updateMatrix(); coinMesh.setMatrixAt(n, dummy.matrix); coinMesh.setColorAt(n++, c.c); } coinMesh.count = n; coinMesh.instanceMatrix.needsUpdate = coinMesh.instanceColor.needsUpdate = true;
  for (const d of drops) { d.s.position.set(d.x, 2 + sin(T * 2.6 + d.t) * .25, d.z); d.s.scale.setScalar(2.5 + sin(T * 5 + d.t) * .12); }
  updParts(dt); gl.render(scene, cam);
}
let last = 0, shownAt = 0, fpsN = 0, fpsS = 0, tBoard = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - last) / 1000; last = now; shownAt = now / 1000; if (raw > .4 || raw <= 0) return; advance(min(raw, .05));
  // keep it smooth: step the resolution down, then drop shadows, if the device can't hold about 48 fps
  if (!paused && !document.hidden && raw < .12) { fpsS += raw; if (++fpsN === 90) { if (fpsS / 90 > .0208 && quality < 4) { quality++; if (quality === 4) { sun.castShadow = false; } else if (quality === 2) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; } size(); } fpsN = fpsS = 0; } }
}
function advance(dt) {
  if (paused) return; aim(); if (mate) together(dt); slow = min(1, slow + dt * 1.5); const g = dt * slow, n = Math.ceil(g / .0167); for (let i = 0; i < n && !paused && !mate; i++) tick(g / n);
  camera(dt); draw(g); musicTick();
  if (state !== 'menu') {
    tape(dt); if ((tBoard += dt) > .3) { tBoard = 0; if (state === 'play') board(); mini(); powersHud(); if (me.alive && me.out) { const h = world.nearestOwn(me); me.hd = h ? h.d : 60; } else me.hd = 0; let d = 99; if (me.alive && me.out && !(me.wax > T)) for (const q of players) if (q !== me && q.alive) d = min(d, toThread(q.x, q.z, me)[0]); $('danger').style.opacity = state === 'play' ? clamp((7 - d) / 6, 0, .8) : 0; }
    if (state === 'play' && me.out && T > run.go && (tickD += dt) > .085) { tickD = 0; hiss(0, .016, .07, 2600 + min(3000, me.th.x.length * 14), 4); }
  }
}

/* =====================================================================  with friends  */
// mate: the match on the server that this page follows. Everything that decides something happens there.
const RIVALS = ['easy', 'medium', 'hard', 'elite'], nowS = () => performance.now() / 1000;
const net = window.Online?.game({
  slug: 'patchlands', title: 'Patchlands',
  options: [
    { key: 'level', label: 'Bots', values: [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['elite', 'Elite']] },
    { key: 'minutes', label: 'Time', values: [[2, '2 min'], [3, '3 min'], [5, '5 min']] },
  ],
  preset: () => ({ level: RIVALS[S.mode] ?? 'medium', minutes: 3 }),
  hint: 'Bots take the other places. Friends can also come in during the match.',
  face: (i) => `<i class="sw" style="background-image:${FABRICS[WORN[i]].url}"></i>`,
  start: joinMat,
  live(f, match) {
    if (!mate) return; mate.k = f.k; mate.at = nowS(); mate.f.frame(f, mate.at);
    if (document.hidden) { for (const a of anims) { scene.remove(a.m); a.m.geometry.dispose(); } anims.length = parts.length = 0; }
    if (match.chairs.length !== mate.seats.length) nameChairs(match);
  },
  seats: nameChairs,
  end: matchOver,
  home() { if (mate) toMenu(); },
});
/** Puts the match on the mat as it is now: at its start, coming in later, or after the connection was away. */
function joinMat(m) {
  const v = m.state, mine = v.seats[m.me], map = (id) => (id === mine ? 1 : id === 1 ? mine : id), again = !!mate && !m.fresh && state === 'play';
  if (!S.owned.includes(S.fabric)) S.fabric = 0;
  setSheets(); watch = -1; auto = 0; paused = false; slow = 1; keepAwake(true); GS.watch?.(false); GS.level(0);
  clearMat(); world.mode = MODES[v.level]; world.T = T = v.k * STEP; mate = { seats: v.seats, worn: v.worn, ends: v.ends, k: v.k, at: nowS(), map, told: 0, sent: NaN, count: 9, rest: false, long: m.options.minutes * 60 };
  v.world.players.forEach((_, i) => { const id = map(i + 1), d = v.world.players[id - 1]; makePlayer(v.worn[id - 1], { name: d.name, person: d.person, brain: d.lv && !d.person ? brainOf(d.lv) : null }); });
  me = players[0]; world.unpack(v.world, map); nameChairs(m);
  for (const p of players) { p.g.visible = p.alive; if (p.tag) p.tag.visible = p.alive; }
  me.ta = me.a; mate.f = new Follower(world, { me, chair: m.me, map, now: mate.at }); mate.f.onNew = newcomer;
  state = 'play'; run = { go: me.go || T, t0: T, peak: pctOf(1), topRank: 99, best: 0, beat: true, cells: [], stars: 3, snips: 0 }; chain = 0; snap = !again; tapeV = pctOf(1);
  menuK = again ? 0 : menuK; $('menu').classList.add('off'); setTimeout(() => { if (state !== 'menu') $('menu').hidden = true; }, 420);
  $('hud').classList.remove('off', 'seen'); $('hud').classList.add('mates'); $('seen').hidden = true; $('hKill').textContent = me.kills; rowEls.clear(); $('rows').innerHTML = ''; $('danger').style.opacity = 0;
  if (m.fresh) { const h = $('hint'); h.textContent = `Hold the most land when the time is up. ${touch ? 'Drag anywhere to steer.' : 'Steer with the mouse or arrow keys.'}`; h.hidden = false; h.style.opacity = 1; setTimeout(() => { h.style.opacity = 0; }, 6000); }
}
function setSheets() { for (const id of ['over', 'watch', 'pause', 'mates']) $(id).hidden = true; }
/** Friends are called what they are called in the room, also when a bot plays on for one who left. */
function nameChairs(m) {
  if (!mate) return;
  mate.seats.forEach((id, i) => { const p = players[mate.map(id) - 1], name = m.chairs[i]?.name; if (!p || !name || (p.name === name && p.person)) return; p.name = name; p.person = true; if (p !== me) retag(p, p.alive); });
}
/** Someone comes in during the match, and takes over a bot's spool. */
function newcomer([, id, chair, worn]) {
  mate.seats[chair] = id; const p = players[mate.map(id) - 1]; p.person = true; p.brain = null; p.kills = 0;
  worn.forEach((f, i) => { const q = players[mate.map(i + 1) - 1]; if (q.fab !== f) { wear(q, f); rowEls.get(q.id)?.remove(); rowEls.delete(q.id); } }); mate.worn = worn; nameChairs(net.match);
}
const resting = () => document.hidden || !$('pause').hidden || !!$2('#onlineSheet')?.open;
const $2 = (s) => document.querySelector(s);
/** In place of the rules: tells the server where you steer to, and moves everyone to where they are. */
function together(dt) {
  T = world.T += dt; const now = shownAt, playing = state === 'play';
  if (playing) {
    const rest = resting(); if (rest !== mate.rest) { mate.rest = rest; mate.told = 0; if (rest) net.steer(0, null); }
    const a = round(angd(0, me.ta) * 1000) / 1000, by = now - mate.told;
    if (!rest && by > .045 && (!(abs(angd(mate.sent, a)) < .015) || by > .4)) { mate.told = now; mate.sent = a; net.steer(mate.f.steer(a, now), a); }
    mate.f.step(now, dt); world.lead(); if (me.alive) run.peak = max(run.peak, pctOf(1));
    const left = clamp(Math.ceil((mate.ends - mate.k) * STEP - min(1, now - mate.at)), 0, mate.long), text = `${floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, e = $('hTime');
    if (e.textContent !== text) { e.textContent = text; e.closest('.chip').classList.toggle('soon', left <= 10); if (left <= 10 && left > 0) tone(880, 0, .07, .12, 'square'); }
    const wait = Math.ceil(run.go - T); if (wait !== mate.count) { mate.count = wait; if (wait > 0 && wait < 4 && T < 4) { toast(String(wait), 'Get ready', '#ffd23e'); sfx.ui(); } else if (!wait && T < 4) { toast('Sew!', '', '#ffd23e'); sfx.start(); } }
  }
}
/** You came apart. In a match with friends you are back a moment later. */
function fell(by, how) { shake = 1; flash(.4); sfx.dead(); $('danger').style.opacity = 0; run.go = T + 2.8; toast('Unravelled!', `${whyYou(by, how)} You're back in a moment.`, '#ff8095'); }
function mateMenu(on) {
  if (state !== 'play') return; $('pause').hidden = !on; if (!on) return;
  $('pTitle').textContent = 'The match goes on'; $('pWhy').textContent = 'A bot steers for you until you are back.'; $('bResume').textContent = 'Keep playing'; $('bQuit').textContent = 'Leave the match'; $('bRoom').hidden = false; $('bResume').focus({ preventScroll: true });
}
/** In the background nothing is drawn, and a bot steers. Back again, the page asks how things stand. */
function mateHidden() { if (state !== 'play') return; if (document.hidden) { mate.rest = true; mate.gone = nowS(); net.steer(0, null); } else if (nowS() - mate.gone > .7) net.sync(); }
function matchOver(m) {
  state = 'over'; keepAwake(false); $('pause').hidden = $('joy').hidden = true; joy = null; $('danger').style.opacity = 0;
  const all = m.over.map((place, i) => ({ place, i, p: players[mate.map(mate.seats[i]) - 1] })).sort((a, b) => a.place - b.place), first = all.filter((x) => !x.place), won = m.over[m.me] === 0, bot = players.filter((p) => !p.person).sort((a, b) => count[b.id] - count[a.id])[0], above = bot && count[bot.id] > count[first[0].p.id];
  $('mTitle').textContent = all.length < 2 ? "Time's up!" : first.length > 1 ? "It's a tie!" : won ? 'You win!' : `${first[0].p.name} wins!`;
  $('mWhy').textContent = above ? `Only the bot ${bot.name} held more: ${pctOf(bot.id).toFixed(1)}%.` : all.length < 2 ? 'No bot held more land than you.' : 'Most land when the time was up.';
  $('mRanks').innerHTML = all.map(({ place, i, p }) => `<li class="${i === m.me ? 'me' : ''}"><u>${place + 1}</u><i class="sw" style="background-image:${p.F.url}"></i><b>${esc(p.name)}</b><small>${p.kills} ${p.kills === 1 ? 'snip' : 'snips'}</small><span>${pctOf(p.id).toFixed(1)}%</span></li>`).join('');
  mini(); const c = $('mMap'), g = c.getContext('2d'); c.width = c.height = 276; const flat = cv(MW, MW, (x) => x.putImageData(miniD, 0, 0)); g.drawImage(flat, 0, 0, 276, 276);
  if (won) sfx.lead(); else sfx.power();
  setTimeout(() => { if (state === 'over' && mate) { $('hud').classList.add('off'); $('mates').hidden = $2('#onlineSheet')?.open ?? false; $('bMore').focus({ preventScroll: true }); } }, 1100);
}
$('bFriends').hidden = !net; $('bFriends').onclick = () => { audio(); sfx.ui(); net.open(); }; $('bRoom').onclick = () => { $('pause').hidden = true; net.open(); };
$('bMore').onclick = () => net.open(); $('bBye').onclick = () => net.leave();

setMat(S.mat); newWorld(); drawMenu(); size(); drawLogo();
document.fonts?.load('104px "Bagel Fat One"').then(() => { drawLogo(); pocketStitch(); });
document.fonts?.load('700 44px "Barlow Semi Condensed"').then(() => { pocketStitch(); });
SYNC?.on((f) => { const fab = S.fabric; fromAccount(f); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } if (state === 'menu') { if (S.fabric !== fab) dressMe(); setMat(S.mat); } drawMenu(); });
document.body.classList.add('ready');
requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
if (location.hash === '#debug') window.PL = { S, get deaths() { return deaths; }, set deaths(v) { deaths = v; }, advance, get me() { return me; }, get players() { return players; }, get state() { return state; }, get T() { return T; }, get q() { return quality; }, pctOf, count, owner, world, net, get mate() { return mate; }, play, power: (p, k) => world.power(p, k), die: (p, by, how) => world.die(p, by, how), spawn: (p, x, z) => world.spawn(p, x, z), gl, keys, run: () => run, set auto(v) { auto = v; if (state === 'play') me.brain = v ? brainOf(v) : null; }, setTa(a) { me.ta = a; } };
