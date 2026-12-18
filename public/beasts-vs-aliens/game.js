/* Beasts vs Aliens: a lane defense game.
   Farm animals hold a 5 x 9 field in front of the barn; space aliens walk in from the woods.
   Ten levels across a sunny farm, a night farm and a stormy moor. Plain canvas, no libraries. */
(() => {
'use strict';

// ---------- world layout (everything is drawn in these units, then scaled to the screen)
const W = 1280, H = 720, COLS = 9, ROWS = 5;
const BX = 212, BY = 172, TW = 104, TH = 106;      // board origin and tile size
const BR = BX + COLS * TW, BB = BY + ROWS * TH;    // board right and bottom edges
const INK = '#33211f', TAU = Math.PI * 2;
const SPEED = Math.min(8, +new URLSearchParams(location.search).get('speed') || 1);   // ?speed=4 fast-forwards, for testing
const cellX = c => BX + c * TW + TW / 2;
const rowY = r => BY + r * TH + TH * 0.8;          // where feet stand in a lane

const BVA = window.BVA;
const { ell, blob, glow, drawBee, drawGrub, drawHen, drawPorcupine, drawAlien } = BVA;   // characters.js
const BEAST = Object.fromEntries(BVA.BEASTS.map(d => [d.id, d]));
const ALIEN = Object.fromEntries(BVA.ALIENS.map(d => [d.id, d]));
const $ = id => document.getElementById(id);
const stage = $('stage'), cv = $('cv'), ctx = cv.getContext('2d');
const rand = (a, b) => a + Math.random() * (b - a);
const pickOne = a => a[Math.floor(Math.random() * a.length)];
const clamp01 = v => Math.max(0, Math.min(1, v));
const easeBack = t => { const k = 1.9; t -= 1; return 1 + (k + 1) * t * t * t + k * t * t; };
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- the animals: cost comes from the roster, the rest is tuned here
// hp is in "seconds of a Blorp chewing"; cd is the planting recharge
const KINDS = {
  hen:       { cd: 5,  hp: 5 },
  cow:       { cd: 20, hp: 10 },
  porcupine: { cd: 7,  hp: 6 },
  owl:       { cd: 7,  hp: 6 },
  llama:     { cd: 7,  hp: 6 },
  hive:      { cd: 10, hp: 6 },
  tortoise:  { cd: 20, hp: 40 },
  bear:      { cd: 28, hp: 45 },
  skunk:     { cd: 10, hp: 6 },
  mole:      { cd: 18, hp: 3 },
  rooster:   { cd: 10, hp: 5 },
  goat:      { cd: 8,  hp: 8 },
  glowbug:   { cd: 8,  hp: 3 },
};
for (const id in KINDS) Object.assign(KINDS[id], { id, cost: BEAST[id].cost, draw: BEAST[id].draw, name: BEAST[id].name, def: BEAST[id] });
// portrait scale for cards, matching the field guide's fit
const FIT = { hen: 0.95, glowbug: 1.1, mole: 1.05, tortoise: 0.98, porcupine: 0.9, skunk: 0.9, hive: 0.92, llama: 0.76, bear: 0.7, rooster: 0.9, cow: 0.86, goat: 0.98, owl: 1.08,
  blorp: 0.78, domehead: 0.82, zipper: 1.05, splitter: 0.95, shield: 0.82, hopper: 0.98, blinker: 0.8, cloaker: 0.95, gobbler: 0.62, saucer: 1.1, grabbler: 0.92, medic: 0.86, brood: 0.76, mothership: 0.6 };

// ---------- the aliens. bw is half the body width, head is how tall it stands (for stars and bees)
const FOES = {
  blorp:      { hp: 10,  speed: 20, bite: 1,   bw: 36, head: 130, col: 'hsl(275 46% 56%)' },
  domehead:   { hp: 26,  speed: 19, bite: 1,   bw: 30, head: 118, col: '#5fcf6a' },
  zipper:     { hp: 8,   speed: 64, bite: 1,   bw: 36, head: 84,  col: '#ff6bb5' },
  splitter:   { hp: 14,  speed: 18, bite: 1,   bw: 34, head: 98,  col: '#6fe0ff' },
  shield:     { hp: 10,  speed: 18, bite: 1,   bw: 32, head: 118, col: '#4a8ee8', shield: 14 },
  hopper:     { hp: 10,  speed: 26, bite: 1,   bw: 26, head: 104, col: '#ffa83a' },
  blinker:    { hp: 10,  speed: 20, bite: 1,   bw: 24, head: 124, col: '#7a5ae8' },
  cloaker:    { hp: 10,  speed: 21, bite: 1.5, bw: 28, head: 104, col: '#7fe0c8' },
  gobbler:    { hp: 60,  speed: 10, bite: 4,   bw: 50, head: 150, col: '#d9306a' },
  saucer:     { hp: 6,   speed: 24, bite: 0,   bw: 40, head: 92,  col: '#b9c3d2', fly: true },
  grabbler:   { hp: 14,  speed: 17, bite: 0.6, bw: 30, head: 112, col: '#2fb3a8' },
  medic:      { hp: 10,  speed: 18, bite: 0.6, bw: 30, head: 104, col: '#f07ac8' },
  brood:      { hp: 30,  speed: 10, bite: 1.5, bw: 40, head: 104, col: '#9a4ad6' },
  grub:       { hp: 3,   speed: 30, bite: 0.5, bw: 16, head: 26,  col: '#b46ae8' },
  mothership: { hp: 260, speed: 24, bite: 0,   bw: 100, head: 170, col: '#9a62d6', fly: true, boss: true },
};
for (const id in FOES) FOES[id].draw = ALIEN[id] ? ALIEN[id].draw : (c, t) => drawGrub(c, -8, 0, 1.6, t);
const GROUND_MINIONS = ['blorp', 'domehead', 'zipper', 'shield', 'splitter'];

// ---------- levels: three settings, each level brings one or two new animals and new aliens
const SETTINGS = { day: 'Sunny Farm', night: 'Night Farm', storm: 'Stormy Moor' };
const LEVELS = [
  { name: 'Morning Chores', set: 'day', give: ['hen', 'porcupine'], mix: [['blorp', 1]], flags: 1, trickle: 7, burst: 4, gap: 14, first: 22,
    tip: 'Hens lay golden eggs for energy. Porcupines fire quills down their lane. Tap eggs to collect them.' },
  { name: 'Helmet Season', set: 'day', give: ['tortoise'], mix: [['blorp', 3], ['domehead', 2, 0.15]], flags: 2, trickle: 5, burst: 4, gap: 12,
    rocks: [[6, 1], [7, 3]], tip: 'Domeheads wear glass helmets that soak up quills. A Tortoise holds a busy lane. Rocks block planting.' },
  { name: 'Fast Lane', set: 'day', give: ['mole'], mix: [['blorp', 3], ['domehead', 1], ['zipper', 2, 0.1]], flags: 2, trickle: 6, burst: 5, gap: 11,
    mud: [[5, 0], [5, 1], [5, 2], [5, 3], [5, 4]], tip: 'Zippers race in on jet boards. Mud slows every alien that wades through it. A Mole trap stuns the first alien over it.' },
  { name: 'Hold the Line', set: 'day', give: ['llama'], mix: [['blorp', 3], ['domehead', 1], ['zipper', 1], ['shield', 2, 0.1], ['splitter', 2, 0.35]], flags: 2, trickle: 6, burst: 6, gap: 10,
    rocks: [[7, 0], [6, 4]], mud: [[4, 1], [4, 2], [4, 3]], tip: 'Shieldbearers block straight shots. Llama spit sails over shields. Splitters pop into two.' },
  { name: 'Lights Out', set: 'night', give: ['glowbug'], mix: [['blorp', 3], ['domehead', 1], ['cloaker', 3, 0.1]], flags: 2, trickle: 6, burst: 5, gap: 11, energy: 300,
    tip: 'No eggs fall from the sky at night. Cloakers cannot be targeted until a Glowbug lights up their lane.' },
  { name: 'Moonlit Pasture', set: 'night', give: ['cow', 'owl'], mix: [['blorp', 2], ['domehead', 1], ['cloaker', 1], ['saucer', 2, 0.25], ['hopper', 2, 0.4]], flags: 2, trickle: 7, burst: 6, gap: 10, energy: 300,
    tip: 'Saucers fly over the field: only Snowy Owls and bees can hit them. Hoppers jump the first animal they meet.' },
  { name: 'Grabby Hands', set: 'night', give: ['goat', 'skunk'], mix: [['blorp', 2], ['shield', 1], ['cloaker', 1], ['grabbler', 2, 0.1], ['medic', 2, 0.3], ['blinker', 2, 0.5]], flags: 3, trickle: 5, burst: 6, gap: 10, energy: 300,
    craters: [[6, 0], [3, 2], [6, 4]], tip: 'Grabblers drag animals off the field. Medics heal nearby aliens. Blinkers teleport two tiles. Craters cannot be planted.' },
  { name: 'Thunder Moor', set: 'storm', give: ['hive'], mix: [['blorp', 2], ['zipper', 1], ['saucer', 1, 0.15], ['splitter', 1], ['brood', 2, 0.2], ['hopper', 1, 0.3]], flags: 3, trickle: 5, burst: 6, gap: 10,
    storm: true, mud: [[3, 0], [4, 0], [3, 4], [4, 4]], tip: 'Lightning strikes the moor: watch for the warning ring and keep animals out of it. Broodmothers drop grubs.' },
  { name: 'Fogbank', set: 'storm', give: ['rooster'], mix: [['blorp', 2], ['domehead', 1], ['cloaker', 1], ['blinker', 1], ['medic', 1], ['gobbler', 1, 0.3], ['brood', 1, 0.5]], flags: 3, trickle: 5, burst: 6, gap: 10,
    fog: true, rocks: [[8, 2]], tip: 'Fog hides the right side of the field. Glowbugs push it back. Gobblers swallow animals whole, except a Bear.' },
  { name: 'The Mothership', set: 'storm', give: ['bear'], mix: [['blorp', 2], ['domehead', 1], ['zipper', 1], ['shield', 1], ['saucer', 1], ['grabbler', 1], ['medic', 1], ['gobbler', 1, 0.4], ['hopper', 1], ['blinker', 1]], flags: 3, trickle: 5, burst: 6, gap: 9,
    storm: true, boss: true, energy: 250, craters: [[5, 0], [5, 4]], tip: 'The eye behind the invasion arrives on the last wave. Bring it down and the rest flee.' },
];
LEVELS.forEach((L, i) => { L.n = i + 1; });
const available = i => LEVELS.slice(0, i + 1).flatMap(L => L.give);
const MAX_SLOTS = 8;

// ---------- progress, saved in this browser
// the site's format for standalone games (src/lib/resume.ts): { unlocked, stars: { [level]: 1..3 }, last }, levels from 1
const SAVE_KEY = 'beasts-vs-aliens-v1';
const prog = (() => { try { return Object.assign({ unlocked: 1, stars: {}, last: 1, loadout: [] }, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { return { unlocked: 1, stars: {}, last: 1, loadout: [] }; } })();
function saveProg() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } }
const isDone = i => (prog.stars[i + 1] || 0) > 0;
const unlocked = i => i === 0 || isDone(i - 1) || i < prog.unlocked;
const starText = n => '★'.repeat(n) + '☆'.repeat(3 - n);

// ---------- sound: small synth blips, no files
let ac = null, muted = (() => { try { return localStorage.getItem('oolo.sound.muted') === '1'; } catch (e) { return false; } })();   // shared with the site's other games
function tone(f, d, { type = 'sine', v = 0.12, to = 0, delay = 0 } = {}) {
  if (muted || SPEED > 1) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + d);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g).connect(ac.destination); o.start(t0); o.stop(t0 + d + 0.02);
  } catch (e) { /* no audio */ }
}
const sfx = {
  plop() { tone(220, 0.18, { type: 'triangle', v: 0.18, to: 440 }); tone(660, 0.08, { v: 0.08, delay: 0.08 }); },
  pew() { tone(950, 0.07, { type: 'square', v: 0.025, to: 520 }); },
  whoosh() { tone(1300, 0.12, { type: 'sine', v: 0.04, to: 700 }); },
  spit() { tone(300, 0.09, { type: 'triangle', v: 0.07, to: 180 }); },
  splat() { tone(140, 0.12, { type: 'triangle', v: 0.1, to: 70 }); },
  buzz() { tone(210, 0.2, { type: 'sawtooth', v: 0.02, to: 240 }); },
  thud() { tone(170, 0.1, { type: 'triangle', v: 0.12, to: 90 }); },
  tink() { tone(1800, 0.06, { type: 'square', v: 0.03, to: 1500 }); },
  crack() { tone(2400, 0.08, { type: 'square', v: 0.04, to: 900 }); tone(900, 0.15, { type: 'triangle', v: 0.06, delay: 0.04, to: 300 }); },
  swipe() { tone(500, 0.12, { type: 'sawtooth', v: 0.05, to: 120 }); },
  butt() { tone(240, 0.08, { type: 'square', v: 0.07, to: 120 }); tone(120, 0.12, { type: 'triangle', v: 0.1, delay: 0.05 }); },
  stink() { tone(90, 0.4, { type: 'sawtooth', v: 0.04, to: 60 }); },
  trap() { tone(600, 0.1, { type: 'square', v: 0.06, to: 100 }); tone(80, 0.3, { type: 'triangle', v: 0.14, delay: 0.06 }); },
  crow() { [520, 660, 780, 620].forEach((f, i) => tone(f, 0.14, { type: 'square', v: 0.03, delay: i * 0.1, to: f * 1.1 })); },
  moo() { tone(150, 0.6, { type: 'sawtooth', v: 0.05, to: 115 }); },
  zap() { tone(1400, 0.2, { type: 'sawtooth', v: 0.04, to: 200 }); },
  beam() { tone(300, 0.5, { type: 'sine', v: 0.07, to: 900 }); },
  blink() { tone(1600, 0.08, { type: 'sine', v: 0.06, to: 400 }); },
  gulp() { tone(200, 0.25, { type: 'sine', v: 0.14, to: 60 }); },
  roll() { tone(90, 0.8, { type: 'triangle', v: 0.12, to: 140 }); },
  thunder() { tone(60, 0.9, { type: 'sawtooth', v: 0.12, to: 30 }); tone(110, 0.4, { type: 'square', v: 0.05, to: 40 }); },
  collect() { tone(880, 0.09, { v: 0.1 }); tone(1320, 0.14, { v: 0.08, delay: 0.07 }); },
  chomp() { tone(120, 0.09, { type: 'sawtooth', v: 0.05, to: 70 }); },
  poof() { tone(320, 0.3, { type: 'triangle', v: 0.14, to: 80 }); },
  lay() { tone(520, 0.08, { type: 'square', v: 0.035, to: 700 }); tone(700, 0.1, { type: 'square', v: 0.035, delay: 0.09, to: 950 }); },
  no() { tone(180, 0.15, { type: 'square', v: 0.05, to: 140 }); },
  horn() { tone(110, 0.7, { type: 'sawtooth', v: 0.07, to: 150 }); tone(165, 0.7, { type: 'sawtooth', v: 0.05, to: 210 }); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, { type: 'triangle', v: 0.12, delay: i * 0.12 })); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, { type: 'triangle', v: 0.12, delay: i * 0.16 })); },
};

// ---------- game state
let mode = 'title', S = null, last = 0, hover = null, bg = null, cards = [], curLevel = 0;
const view = { s: 1, ox: 0, oy: 0, w: 0, h: 0, dpr: 1, l: 0, r: W, t: 0, b: H };
const clouds = Array.from({ length: 6 }, (_, i) => ({ x: i * 260 - 100 + rand(0, 120), y: rand(26, 96), s: rand(0.7, 1.2), v: rand(6, 12) }));

function makePlan(L) {
  const plan = [], flags = []; let t = L.first || 20, prev = -1;
  const row = () => { let r; do r = Math.floor(Math.random() * ROWS); while (r === prev); prev = r; return r; };
  const pick = p => {
    const pool = L.mix.filter(m => (m[2] || 0) <= p), sum = pool.reduce((a, m) => a + m[1], 0);
    let x = Math.random() * sum;
    for (const m of pool) { x -= m[1]; if (x <= 0) return m[0]; }
    return pool[0][0];
  };
  let k = 0;
  for (let f = 0; f < L.flags; f++) {
    const n = L.trickle + f * 2;
    for (let i = 0; i < n; i++, k++) { plan.push({ t, row: row(), type: pick((f + i / n) / L.flags) }); t += Math.max(5, L.gap - k * 0.35); }
    t += 6; flags.push(t);
    const burst = L.burst + f * 2;
    for (let i = 0; i < burst; i++) plan.push({ t: t + i * 1.4, row: row(), type: pick((f + 1) / L.flags), big: i === 0, flag: f });
    if (L.boss && f === L.flags - 1) plan.push({ t: t + 3, row: 2, type: 'mothership' });
    t += burst * 1.4 + 16;
  }
  plan.sort((a, b) => a.t - b.t);
  return { plan, flags, end: plan[plan.length - 1].t };
}
function newState(L, loadout) {
  const s = {
    L, loadout: loadout || [], energy: L.energy || 150, units: [], aliens: [], shots: [], eggs: [], parts: [], texts: [], beams: [], dragged: [],
    t: 0, skyT: 6, next: 0, cds: {}, sel: null, flagShown: -1,
    shake: 0, killed: 0, gathered: 0, placed: 0, endT: 0, result: null, flash: 0, boltT: rand(14, 20), bolt: null,
    rocks: new Set((L.rocks || []).map(([c, r]) => c + ',' + r)), mud: new Set((L.mud || []).map(([c, r]) => c + ',' + r)),
    craters: (L.craters || []).map(([c, r]) => ({ c, r, life: Infinity })),
    rollers: Array.from({ length: ROWS }, () => ({ x: BX - 24, st: 'ready', rot: 0 })),
  };
  Object.assign(s, makePlan(L));
  for (const k of s.loadout) s.cds[k] = 0;
  return s;
}
function demoState() {
  const s = newState({ set: 'day', mix: [['blorp', 1]], flags: 1, trickle: 1, burst: 1, gap: 10 }, []);
  [['hen', 0, 0], ['owl', 1, 0], ['cow', 0, 1], ['porcupine', 1, 1], ['llama', 2, 1], ['hen', 0, 2], ['bear', 2, 2], ['hive', 1, 2], ['hen', 0, 3], ['porcupine', 1, 3], ['goat', 2, 3], ['glowbug', 3, 3], ['rooster', 0, 4], ['porcupine', 1, 4], ['tortoise', 2, 4]]
    .forEach(([k, c, r]) => { const u = addUnit(s, k, c, r); u.born = 1; });
  [['blorp', 1, 1010], ['domehead', 3, 930], ['gobbler', 4, 1100], ['zipper', 0, 1060], ['shield', 2, 1120]].forEach(([k, r, x]) => s.aliens.push(makeAlien(k, r, x)));
  return s;
}
function addUnit(s, kind, c, r) {
  const k = KINDS[kind];
  const u = { kind, c, r, x: cellX(c), y: rowY(r), hp: k.hp, max: k.hp, t: rand(0, 3), born: 0, act: 0, kick: 0, flap: 0, hurt: 0, buff: 0, tuck: 0,
    tm: { hen: rand(6, 9), cow: 12, porcupine: 0.6, owl: 0.6, llama: 0.8, hive: 1, bear: 0, skunk: 0.5, mole: 8, rooster: 3, goat: 0 }[kind] || 0 };
  s.units.push(u); return u;
}
function makeAlien(type, row, x, extra = {}) {
  const f = FOES[type];
  const b = { type, row, x, y: rowY(row), hp: f.hp, max: f.hp, speed: f.speed * rand(0.93, 1.07), bite: f.bite, bw: f.bw, fly: !!f.fly, boss: !!f.boss,
    walk: rand(0, 9), hit: 0, eat: null, chompT: 0, biteT: 0, dead: false, dieT: 0, size: 1, act: 0, slow: 0, stun: 0, reveal: 0, seen: false,
    hue: rand(262, 292), ph: rand(0, 9), timer: 0, ...extra };
  if (f.shield) b.shield = b.shieldMax = f.shield;
  if (type === 'blinker') b.timer = rand(3, 5);
  if (type === 'brood') b.timer = 6;
  if (type === 'medic') b.timer = 1;
  if (type === 'mothership') { b.timer = 7; b.gun = 5; b.y = rowY(2); }
  if (b.small) { b.size = 0.62; b.hp = b.max = 5; b.bw *= 0.62; b.speed *= 1.2; }
  return b;
}
const unitAt = (c, r) => S.units.find(u => u.c === c && u.r === r);
const blockedAt = (c, r) => S.rocks.has(c + ',' + r) || S.craters.some(k => k.c === c && k.r === r);
const canPlant = (c, r) => !unitAt(c, r) && !blockedAt(c, r);
const inRow = (b, r) => b.row === r || b.boss;
const tileOf = x => Math.floor((x - BX) / TW);

// who can hit what. kinds: quill feather spit bee area swipe butt trap roller bolt
function canHit(b, kind) {
  if (b.dead) return false;
  if (b.boss) return kind !== 'butt' && kind !== 'trap' && kind !== 'area';
  if (kind === 'roller' || kind === 'bolt') return true;
  if (b.fly) return kind === 'feather' || kind === 'bee';
  if (b.type === 'cloaker' && !b.seen) return kind === 'area' || kind === 'swipe' || kind === 'trap';
  return true;
}

// ---------- effects
function spray(x, y, color, n, kind) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), puff = kind === 'puff', sp = puff ? rand(20, 70) : rand(60, kind === 'fur' ? 260 : 170), life = puff ? rand(0.8, 1.3) : rand(0.4, 0.8);
    S.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (kind === 'dust' || puff ? 30 : 90), life, max: life, r: puff ? rand(9, 16) : rand(3, kind === 'fur' ? 9 : 5), color, g: kind === 'dust' || puff ? 0 : 520, puff });
  }
}
function floatText(x, y, txt, col) { S.texts.push({ x, y, txt, life: 1, col }); }
function banner(txt, cls = '') {
  const d = document.createElement('div'); d.className = 'pop ' + cls; d.textContent = txt;
  $('pops').append(d); setTimeout(() => d.remove(), 2100);
}
function bumpEnergy(cls = 'bump') {
  const e = $('energy'); e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls);
}

// ---------- damage
function hurtAlien(b, n, kind) {
  if (b.dead) return;
  if (b.shield > 0 && (kind === 'quill' || kind === 'feather')) {
    b.shield -= n; b.hit = 0.6; sfx.tink();
    spray(b.x - b.bw - 12, b.y - 54, '#9ff3ff', 3, 'spark');
    if (b.shield <= 0) { sfx.crack(); spray(b.x - b.bw - 12, b.y - 54, '#7fefff', 14, 'fur'); floatText(b.x, b.y - 130, 'Shield down!', '#7fefff'); }
    return;
  }
  const before = b.hp / b.max;
  b.hp -= n; b.hit = 1;
  if (kind === 'area' || kind === 'trap' || kind === 'swipe') b.reveal = 1.5;
  if (b.type === 'domehead' && before > 0.25 && b.hp / b.max <= 0.25) { sfx.crack(); spray(b.x, b.y - 92, '#d6f4ff', 16, 'fur'); }
  if (b.type === 'zipper' && !b.broke && b.hp <= 4) { b.broke = true; b.speed = 20; sfx.crack(); spray(b.x, b.y - 16, '#ff8a3a', 12, 'fur'); floatText(b.x, b.y - 100, 'Board broke!'); }
  if (b.hp <= 0) killAlien(b);
}
function killAlien(b, quiet) {
  if (b.dead) return;
  b.dead = true; b.dieT = 0; b.eat = null; b.grab = null; b.gulp = null; S.killed++;
  S.shake = Math.max(S.shake, b.boss ? 14 : 4); if (!quiet) sfx.poof();
  spray(b.x, b.y - (b.fly ? 80 : 60) * b.size, b.type === 'blorp' ? `hsl(${b.hue} 46% 56%)` : FOES[b.type].col, b.boss ? 60 : 18, 'fur');
  if (b.type === 'splitter' && !b.small) {
    for (const dx of [-14, 30]) { const k = makeAlien('splitter', b.row, b.x + dx, { small: true }); k.hit = 1; S.aliens.push(k); }
  }
  if (b.boss) {
    for (const o of S.aliens) if (!o.dead && o !== b) killAlien(o, true);
    banner('The Mothership is down!', 'soft');
  }
}
function hurtUnit(u, n) {
  u.hp -= n; u.hurt = 1;
  if (u.hp <= 0) eaten(u);
}
function eaten(u) {
  if (!S.units.includes(u)) return;
  S.units = S.units.filter(x => x !== u);
  S.shake = Math.max(S.shake, 6); sfx.poof();
  spray(u.x, u.y - 30, u.kind === 'hen' ? '#fffaf0' : '#a9714b', 16, 'fur');
}
function collect(e) {
  e.state = 'fly'; e.a = 1; sfx.collect(); floatText(e.x, e.y - 30, '+' + e.v);
}

// ---------- update
function energyTarget() {
  const r = $('eggPic').getBoundingClientRect();
  return toWorld(r.left + r.width / 2, r.top + r.height / 2);
}
// the first alien a lane shooter can hit, in front of it
function laneTarget(u, kind, reach = W + 10) {
  let best = null;
  for (const b of S.aliens) if (inRow(b, u.r) && canHit(b, kind) && b.x > u.x - 20 && b.x < reach && (!best || b.x < best.x)) best = b;
  return best;
}
function nearestAny(x, y, kind) {
  let best = null, bd = Infinity;
  for (const b of S.aliens) {
    if (!canHit(b, kind) || b.x > W - 10) continue;
    const d = Math.hypot(b.x - x, aimY(b) - y);
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
const aimY = b => b.boss ? b.y - 130 : b.fly ? b.y - 78 : b.y - 55 * b.size;

function update(dt) {
  const s = S;
  s.t += dt;
  for (const c of clouds) { c.x += c.v * dt; if (c.x > view.r + 160) c.x = view.l - 160; }
  s.shake = Math.max(0, s.shake - dt * 30);
  s.flash = Math.max(0, s.flash - dt * 2.5);
  for (const u of s.units) { u.t += dt; u.born = Math.min(1, u.born + dt / 0.35); u.kick = Math.max(0, u.kick - dt * 5); u.flap = Math.max(0, u.flap - dt * 2); u.hurt = Math.max(0, u.hurt - dt * 4); }
  for (const b of s.aliens) { b.hit = Math.max(0, b.hit - dt * 6); if (b.eat || b.gulp) b.chompT += dt; }
  for (const p of s.parts) { p.vy += p.g * dt; p.vx *= p.puff ? 0.94 : 0.97; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.puff) p.r += dt * 10; }
  s.parts = s.parts.filter(p => p.life > 0);
  for (const t of s.texts) { t.y -= 40 * dt; t.life -= dt; }
  s.texts = s.texts.filter(t => t.life > 0);
  for (const d of s.dragged) d.t += dt;
  s.dragged = s.dragged.filter(d => d.t < 0.8);
  for (const bm of s.beams) bm.life -= dt;
  s.beams = s.beams.filter(bm => bm.life > 0);
  if (mode !== 'play') { for (const b of s.aliens) b.walk += dt; return; }

  for (const k in s.cds) s.cds[k] = Math.max(0, s.cds[k] - dt);

  // aliens arrive on a schedule, with a big wave at every flag
  const nx = s.plan[s.next];
  if (nx && nx.big && s.flagShown < nx.flag && s.t > nx.t - 4) {
    s.flagShown = nx.flag; sfx.horn();
    banner(nx.flag === s.flags.length - 1 ? (s.L.boss ? 'The Mothership approaches!' : 'Final wave!') : 'A big wave is coming!', 'warn');
  }
  while (s.next < s.plan.length && s.t >= s.plan[s.next].t) {
    const p = s.plan[s.next++];
    s.aliens.push(makeAlien(p.type, p.row, W + (p.type === 'mothership' ? 140 : 60 + rand(0, 30))));
  }

  // golden eggs drift down from the sky by day
  if (s.L.set !== 'night') {
    s.skyT -= dt;
    if (s.skyT <= 0) {
      s.skyT = rand(8, 11);
      s.eggs.push({ x: rand(BX + 40, BR - 40), y: view.t - 30, ty: rand(BY + 40, BB - 30), vx: 0, vy: 0, state: 'fall', life: 10, v: 25, a: 1, t: rand(0, 5) });
    }
  }

  // lightning on the stormy moor: a warning ring, then a strike that leaves a crater
  if (s.L.storm) {
    if (s.bolt) {
      s.bolt.t -= dt;
      if (s.bolt.t <= 0) strike(s.bolt.c, s.bolt.r);
    } else if ((s.boltT -= dt) <= 0) {
      s.boltT = rand(15, 22);
      const pool = s.units.length && Math.random() < 0.5 ? s.units.map(u => [u.c, u.r]) : [[Math.floor(rand(0, COLS)), Math.floor(rand(0, ROWS))]];
      const [c, r] = pickOne(pool);
      s.bolt = { c, r, t: 2 };
    }
  }
  for (const k of s.craters) k.life -= dt;
  s.craters = s.craters.filter(k => k.life > 0);

  updateUnits(dt);
  updateShots(dt);
  if (updateAliens(dt)) return;
  updateRollers(dt);
  updateEggs(dt);

  if (s.next >= s.plan.length && !s.aliens.length) { s.endT += dt; if (s.endT > 1.2) finish(true); }
}

function strike(c, r) {
  const s = S; s.bolt = null; s.flash = 1; s.shake = 10; sfx.thunder();
  const x = cellX(c), y = rowY(r);
  const u = unitAt(c, r); if (u) hurtUnit(u, 4);
  for (const b of s.aliens) if (b.row === r && Math.abs(b.x - x) < TW * 0.6 && canHit(b, 'bolt')) hurtAlien(b, 5, 'bolt');
  if (!s.rocks.has(c + ',' + r)) s.craters.push({ c, r, life: 15, fresh: 1 });
  spray(x, y - 20, '#fff6a0', 14, 'spark'); spray(x, y - 10, 'rgba(90,80,70,.8)', 10, 'dust');
}

function updateUnits(dt) {
  const s = S;
  for (const u of s.units) {
    if (u.born < 1) continue;
    const tm = dt * (u.buff > 0 ? 1.5 : 1);
    u.buff = Math.max(0, u.buff - dt);
    switch (u.kind) {
      case 'hen':
        if ((u.tm -= tm) <= 0) {
          u.tm = rand(14, 17); u.flap = 1; sfx.lay();
          s.eggs.push({ x: u.x + 4, y: u.y - 40, ty: u.y - 12 + rand(-6, 6), vx: rand(-50, 50), vy: -280, state: 'pop', life: 10, v: 25, a: 1, t: 0 });
        }
        break;
      case 'cow':
        u.act = Math.max(0, u.act - dt * 0.8);
        if ((u.tm -= tm) <= 0) {
          u.tm = 28; u.act = 1; sfx.moo();
          s.eggs.push({ kind: 'churn', x: u.x + 30, y: u.y - 50, ty: u.y - 14 + rand(-6, 6), vx: rand(20, 70), vy: -300, state: 'pop', life: 12, v: 100, a: 1, t: 0 });
        }
        break;
      case 'porcupine':
        if (laneTarget(u, 'quill')) {
          if ((u.tm -= tm) <= 0) { u.tm = 1.4; u.kick = 1; sfx.pew(); s.shots.push({ type: 'quill', x: u.x + 46, y: u.y - 32, r: u.r, vx: 560 }); }
        } else u.tm = Math.min(u.tm, 0.5);
        break;
      case 'owl':
        u.act = Math.max(0, u.act - dt * 3);
        if (laneTarget(u, 'feather')) {
          if ((u.tm -= tm) <= 0) {
            u.tm = 1.6; u.act = 1; sfx.whoosh();
            const fly = laneTarget(u, 'feather').fly;
            s.shots.push({ type: 'feather', x: u.x + 34, y: u.y - 50, r: u.r, vx: 500, vy: fly ? -60 : 0 });
          }
        } else u.tm = Math.min(u.tm, 0.5);
        break;
      case 'llama': {
        u.act = Math.max(0, u.act - dt * 2.5);
        const tg = laneTarget(u, 'spit', BR + 30);
        if (tg) {
          if ((u.tm -= tm) <= 0) {
            u.tm = 2.6; u.act = 1; sfx.spit();
            const dur = 0.75, tx = Math.max(u.x + 40, tg.x - (tg.eat || tg.stun > 0 ? 0 : tg.speed * dur * 0.8));
            s.shots.push({ type: 'spit', x0: u.x + 34, y0: u.y - 100, x1: tx, y1: tg.y - 40, r: u.r, t: 0, dur, x: u.x + 34, y: u.y - 100 });
          }
        } else u.tm = Math.min(u.tm, 0.6);
        break;
      }
      case 'hive':
        u.act = Math.max(0, u.act - dt * 1.5);
        if (nearestAny(u.x, u.y - 50, 'bee')) {
          if ((u.tm -= tm) <= 0) {
            u.tm = 1.7; u.act = 1; sfx.buzz();
            s.shots.push({ type: 'bee', x: u.x, y: u.y - 60, vx: rand(-60, 60), vy: -160, r: u.r, life: 5, tg: null, t: rand(0, 3) });
          }
        } else u.tm = Math.min(u.tm, 0.6);
        break;
      case 'tortoise':
        u.tuck = Math.max(0, u.tuck - dt * 2); u.act = u.tuck;
        break;
      case 'bear': {
        u.act = Math.max(0, u.act - dt * 3);
        const near = s.aliens.filter(b => inRow(b, u.r) && !b.fly && canHit(b, 'swipe') && b.x > u.x - 10 && b.x - b.bw * b.size < u.x + TW * 0.9);
        if (near.length) {
          if ((u.tm -= tm) <= 0) { u.tm = 1.1; u.act = 1; sfx.swipe(); for (const b of near) { hurtAlien(b, 3, 'swipe'); spray(b.x - b.bw * 0.6, b.y - 60, '#fff', 5, 'spark'); } }
        } else u.tm = Math.min(u.tm, 0.3);
        break;
      }
      case 'skunk': {
        u.act = Math.max(0, u.act - dt * 0.9);
        const inCloud = b => !b.fly && !b.dead && Math.abs(b.row - u.r) <= 1 && Math.abs(b.x - u.x) <= TW * 1.5;
        if (s.aliens.some(inCloud)) {
          if ((u.tm -= tm) <= 0) {
            u.tm = 3; u.act = 1; sfx.stink();
            for (let dr = -1; dr <= 1; dr++) if (u.r + dr >= 0 && u.r + dr < ROWS) for (let dc = -1; dc <= 1; dc++) spray(u.x + dc * TW * 0.9, rowY(u.r + dr) - 40, 'rgba(160,215,90,.55)', 2, 'puff');
            for (const b of s.aliens) if (inCloud(b)) hurtAlien(b, 2, 'area');
          }
        } else u.tm = Math.min(u.tm, 0.8);
        break;
      }
      case 'mole':
        if (!u.armed) { u.tm -= tm; u.act = 0; if (u.tm <= 0) { u.armed = true; spray(u.x, u.y - 10, '#8d6238', 8, 'dust'); floatText(u.x, u.y - 50, 'Armed', '#fff'); } }
        else {
          u.act = Math.min(1, u.act + dt * 3);
          const v = s.aliens.find(b => b.row === u.r && !b.dead && !b.fly && !b.air && Math.abs(b.x - u.x) < 34);
          if (v) {
            sfx.trap(); hurtAlien(v, 8, 'trap'); if (!v.dead) { v.stun = 3; v.eat = null; }
            spray(u.x, u.y - 10, '#8d6238', 20, 'fur'); S.shake = Math.max(S.shake, 5);
            floatText(u.x, u.y - 80, 'Stuck!');
            s.units = s.units.filter(x => x !== u);
          }
        }
        break;
      case 'rooster':
        u.act = Math.max(0, u.act - dt * 1.2);
        if ((u.tm -= dt) <= 0) {
          u.tm = 12; u.act = 1; sfx.crow();
          for (const o of s.units) if (o !== u && Math.abs(o.c - u.c) <= 1 && Math.abs(o.r - u.r) <= 1) { o.buff = 5; spray(o.x, o.y - 70, '#ffd84a', 4, 'spark'); }
        }
        break;
      case 'goat': {
        u.act = Math.max(0, u.act - dt * 2.5);
        u.tm -= tm;
        const tg = s.aliens.find(b => b.row === u.r && !b.boss && !b.fly && canHit(b, 'butt') && b.x > u.x - 10 && b.x - b.bw * b.size < u.x + TW * 0.95);
        if (tg && u.tm <= 0) {
          u.tm = 6; u.act = 1; sfx.butt();
          tg.x = Math.min(tg.x + TW, BR + 40); tg.eat = null; tg.stun = Math.max(tg.stun, 0.4);
          hurtAlien(tg, 1, 'butt'); spray(tg.x - tg.bw, tg.y - 50, '#fff', 6, 'spark');
        }
        break;
      }
      case 'glowbug':
        u.act = s.aliens.some(b => b.type === 'cloaker' && !b.dead && Math.abs(b.row - u.r) <= 1 && b.x < BR + 60) ? Math.min(1, u.act + dt * 3) : Math.max(0, u.act - dt * 2);
        break;
    }
  }
}

function updateShots(dt) {
  const s = S;
  for (const q of s.shots) {
    if (q.type === 'quill' || q.type === 'feather') {
      q.x += q.vx * dt; if (q.vy) { q.y += q.vy * dt; q.vy *= 0.96; }
      for (const b of s.aliens) {
        if (!inRow(b, q.r) || !canHit(b, q.type)) continue;
        const front = b.x - b.bw * b.size - (b.shield > 0 ? 16 : 0);
        if (q.x >= front && q.x <= b.x + b.bw * b.size + 14) {
          q.hit = true;
          hurtAlien(b, 1, q.type);
          spray(q.x, q.y, q.type === 'quill' ? '#f3e6cf' : '#bfe8ff', 4, 'spark');
          if (q.type === 'feather' && !b.boss && !(b.shield > 0)) { b.slow = 3; }
          sfx.thud(); break;
        }
      }
      if (q.x > view.r + 40) q.hit = true;
    } else if (q.type === 'spit') {
      q.t += dt; const k = Math.min(1, q.t / q.dur);
      q.x = q.x0 + (q.x1 - q.x0) * k; q.y = q.y0 + (q.y1 - q.y0) * k - Math.sin(k * Math.PI) * 110;
      if (k >= 1) {
        q.hit = true; sfx.splat();
        spray(q.x, q.y, 'rgba(220,245,255,.95)', 10, 'spark');
        const hitList = s.aliens.filter(b => inRow(b, q.r) && canHit(b, 'spit') && Math.abs(b.x - q.x) < b.bw * b.size + 70).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x));
        hitList.forEach((b, i) => { if (i === 0 && Math.abs(b.x - q.x) < b.bw * b.size + 30) hurtAlien(b, 2, 'spit'); else hurtAlien(b, 1, 'spit'); });
      }
    } else if (q.type === 'bee') {
      q.t += dt; q.life -= dt;
      if (!q.tg || !canHit(q.tg, 'bee') || q.tg.x > W) q.tg = nearestAny(q.x, q.y, 'bee');
      if (q.tg) {
        const tx = q.tg.x, ty = aimY(q.tg), dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy) || 1;
        q.vx += (dx / d * 340 - q.vx) * Math.min(1, dt * 5); q.vy += (dy / d * 340 - q.vy) * Math.min(1, dt * 5);
        if (d < 24) { q.hit = true; hurtAlien(q.tg, 1, 'bee'); spray(q.x, q.y, '#ffd23c', 4, 'spark'); sfx.thud(); }
      } else q.vy -= 100 * dt;
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.life <= 0 || q.y < view.t - 60) q.hit = true;
    } else if (q.type === 'laser') {
      q.x += q.vx * dt;
      const u = s.units.filter(o => o.r === q.r && Math.abs(o.x - q.x) < 30)[0];
      if (u) { q.hit = true; hurtUnit(u, 5); spray(q.x, q.y, '#ff6a52', 10, 'spark'); sfx.thud(); }
      if (q.x < BX - 40) { q.hit = true; spray(q.x, q.y, '#ff6a52', 6, 'spark'); }
    }
  }
  s.shots = s.shots.filter(q => !q.hit);
}

// returns true when the level ended this frame
function updateAliens(dt) {
  const s = S;
  for (const b of s.aliens) {
    if (b.dead) { b.dieT += dt; continue; }
    b.slow = Math.max(0, b.slow - dt); b.stun = Math.max(0, b.stun - dt); b.reveal = Math.max(0, b.reveal - dt);
    if (b.type === 'cloaker') {
      b.seen = b.reveal > 0 || s.units.some(u => u.kind === 'glowbug' && u.born >= 1 && Math.abs(u.r - b.row) <= 1 && b.x < BR + 60);
      b.act += ((b.seen ? 1 : 0) - b.act) * Math.min(1, dt * 6);
    }
    if (b.boss) { updateBoss(b, dt); continue; }
    const mudHere = s.mud.has(tileOf(b.x) + ',' + b.row) && !b.fly;
    const mult = (b.slow > 0 ? 0.5 : 1) * (mudHere ? 0.5 : 1);
    if (b.stun > 0) { b.eat = null; continue; }

    // hopper vault
    if (b.jump) {
      b.jump.t += dt / 0.7; const k = Math.min(1, b.jump.t);
      b.x = b.jump.x0 + (b.jump.x1 - b.jump.x0) * k; b.air = k < 0.95; b.act = Math.sin(k * Math.PI);
      if (k >= 1) { b.jump = null; b.air = false; b.jumped = true; b.act = 0; spray(b.x, b.y, 'rgba(214,190,140,.8)', 6, 'dust'); }
      continue;
    }
    // grabbler pulling an animal away
    if (b.grab) {
      const u = b.grab.u;
      if (!s.units.includes(u)) { b.grab = null; }
      else {
        b.grab.t += dt; b.act = Math.min(1, b.grab.t / 1.1);
        if (b.grab.t >= 1.3) {
          s.units = s.units.filter(x => x !== u); sfx.poof();
          s.dragged.push({ kind: u.kind, x: u.x, y: u.y, tx: b.x - 30, t: 0 });
          floatText(u.x, u.y - 90, 'Grabbed!', '#ff8a72');
          b.grab = null; b.timer = 8;
        }
        continue;
      }
    }
    if (!b.grab) b.act = b.type === 'grabbler' || b.type === 'blinker' || b.type === 'brood' || b.type === 'medic' ? Math.max(0, b.act - dt * 2) : b.act;
    // gobbler swallowing
    if (b.gulp) {
      const u = b.gulp.u;
      if (!s.units.includes(u)) b.gulp = null;
      else {
        b.gulp.t += dt; u.hurt = 1; b.eat = u;
        if (b.gulp.t >= 0.7) { sfx.gulp(); floatText(u.x, u.y - 90, 'Gulp!', '#ff8a72'); eaten(u); b.gulp = null; b.eat = null; }
        continue;
      }
    }

    // specials that run whatever it is doing
    if (b.type === 'blinker' && b.x < BR + 20) {
      b.timer -= dt;
      if (b.timer < 0.5) b.act = Math.max(b.act, 1 - b.timer / 0.5);
      if (b.timer <= 0) {
        b.timer = 6; sfx.blink(); spray(b.x, b.y - 70, '#bff4ff', 10, 'spark');
        b.x = Math.max(BX + 30, b.x - TW * 2); b.eat = null; b.act = 1;
        spray(b.x, b.y - 70, '#bff4ff', 10, 'spark');
      }
    }
    if (b.type === 'medic' && b.x < W) {
      if ((b.timer -= dt) <= 0) {
        b.timer = 1.2;
        let healed = false;
        for (const o of s.aliens) if (o !== b && !o.dead && !o.boss && Math.abs(o.row - b.row) <= 1 && Math.abs(o.x - b.x) <= TW * 1.2 && o.hp < o.max) {
          o.hp = Math.min(o.max, o.hp + 1); healed = true; spray(o.x, o.y - 80 * o.size, '#8affb0', 2, 'spark');
        }
        if (healed) b.act = 1;
      }
    }
    if (b.type === 'brood' && b.x < BR) {
      if ((b.timer -= dt) <= 0.5) b.act = Math.max(b.act, 1 - b.timer * 2);
      if (b.timer <= 0) { b.timer = 8; s.aliens.push(makeAlien('grub', b.row, b.x + 34)); spray(b.x + 30, b.y - 10, '#e0c8ff', 6, 'dust'); }
    }
    if (b.type === 'grabbler') {
      b.timer = Math.max(0, b.timer - dt);
      if (b.timer <= 0 && b.x < BR + 10) {
        const u = s.units.filter(o => o.r === b.row && o.kind !== 'bear' && o.x < b.x && b.x - o.x < TW * 2 + 20).sort((a, c) => c.x - a.x)[0];
        if (u) { b.grab = { u, t: 0 }; b.eat = null; continue; }
      }
    }

    // eat what is in front, or walk on
    const mouth = b.x - b.bw * b.size;
    const u = b.fly ? null : s.units.find(o => o.r === b.row && !(o.kind === 'mole' && o.armed) && mouth <= o.x + 30 && mouth >= o.x - 34);
    if (u && b.type === 'hopper' && !b.jumped) {
      b.jump = { x0: b.x, x1: u.x - 58, t: 0 }; b.eat = null; continue;
    }
    if (u && b.type === 'gobbler' && u.kind !== 'bear') { b.gulp = { u, t: 0 }; b.eat = u; b.chompT = 0; continue; }
    b.eat = u || null;
    if (u) {
      u.hp -= dt * b.bite; u.hurt = 1; u.tuck = 1;
      b.biteT -= dt;
      if (b.biteT <= 0) { b.biteT = 0.45; sfx.chomp(); spray(u.x + 18, u.y - 40, u.kind === 'hen' ? '#fffaf0' : '#8a5a3c', 3, 'dust'); }
      if (u.hp <= 0) eaten(u);
    } else {
      const smooth = b.fly || b.type === 'zipper' || b.type === 'cloaker' || b.type === 'grabbler' || b.type === 'grub';
      b.walk += dt * mult;
      b.x -= b.speed * mult * dt * (smooth ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(b.walk * 3)));
      if (b.type === 'saucer') b.act = s.units.some(o => o.r === b.row && Math.abs(o.x - b.x) < 40) ? Math.min(1, b.act + dt * 4) : Math.max(0, b.act - dt * 3);
      if (b.type === 'zipper') b.act = b.broke ? 0 : 1;
      if (!b.fly && !smooth) {
        b.dust = (b.dust || 0) - dt;
        if (b.dust <= 0 && b.x < W) { b.dust = 0.55; spray(b.x + 6, b.y - 2, mudHere ? 'rgba(110,80,50,.8)' : 'rgba(214,190,140,.8)', 2, 'dust'); }
      }
    }

    // the last line: a hay roller, then the barn
    if (b.x < BX + 6) {
      const rl = s.rollers[b.row];
      if (rl.st === 'ready') { rl.st = 'rolling'; sfx.roll(); banner('Hay roller!', 'soft'); }
    }
    if (b.x < BX - 46) {
      if (rl_gone(b.row)) { finish(false); return true; }
      b.x = BX - 46;   // the roller is on its way: wait for it
    }
  }
  s.aliens = s.aliens.filter(b => !(b.dead && b.dieT > 0.8));
  return false;
}

const rl_gone = r => S.rollers[r].st === 'gone';
function updateBoss(b, dt) {
  const s = S, stopX = BX + 6.6 * TW;
  b.walk += dt;
  if (b.x > stopX) b.x -= b.speed * dt * (b.slow > 0 ? 0.6 : 1);
  if (b.x > BR) return;
  const angry = b.hp / b.max < 0.5;
  b.act = Math.max(0, b.act - dt * 1.2);
  if ((b.timer -= dt) <= 0) {
    b.timer = angry ? 6 : 9; b.act = 1; sfx.beam();
    const rows = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5).slice(0, angry ? 2 : 1);
    for (const r of rows) {
      const x = b.x + rand(-50, 70);
      const k = makeAlien(pickOne(GROUND_MINIONS), r, x); k.hit = 1; s.aliens.push(k);
      s.beams.push({ x, r, from: b.x, life: 0.8 });
    }
  }
  if ((b.gun -= dt) <= 0) {
    b.gun = angry ? 4 : 6;
    const lanes = [...new Set(s.units.map(u => u.r))];
    const r = lanes.length ? pickOne(lanes) : Math.floor(rand(0, ROWS));
    s.shots.push({ type: 'laser', x: b.x - 96, y: rowY(r) - 44, r, vx: -760 });
    sfx.zap();
  }
}

function updateRollers(dt) {
  const s = S;
  s.rollers.forEach((rl, r) => {
    if (rl.st !== 'rolling') return;
    rl.x += 520 * dt; rl.rot += dt * 14;
    for (const b of s.aliens) if (b.row === r && !b.dead && !b.boss && Math.abs(b.x - rl.x) < 40 + b.bw * b.size * 0.5) { hurtAlien(b, 999, 'roller'); spray(b.x, b.y - 20, '#e8c15a', 6, 'dust'); }
    if (Math.random() < dt * 20) spray(rl.x - 20, rowY(r) - 4, '#e8c15a', 1, 'dust');
    if (rl.x > view.r + 80) rl.st = 'gone';
  });
}

function updateEggs(dt) {
  const s = S, tgt = energyTarget();
  for (const e of s.eggs) {
    e.t += dt;
    if (e.state === 'fall') { e.y += 75 * dt; if (e.y >= e.ty) { e.y = e.ty; e.state = 'rest'; } }
    else if (e.state === 'pop') {
      e.vy += 950 * dt; e.x += e.vx * dt; e.y += e.vy * dt;
      if (e.vy > 0 && e.y >= e.ty) { e.y = e.ty; if (e.vy > 180) { e.vy *= -0.35; e.vx *= 0.5; } else e.state = 'rest'; }
    } else if (e.state === 'rest') {
      e.life -= dt; e.a = Math.min(1, e.life / 1.5);
      if (e.life <= 0) e.gone = true;
    } else if (e.state === 'fly') {
      const k = 1 - Math.pow(0.0008, dt);
      e.x += (tgt.x - e.x) * k; e.y += (tgt.y - e.y) * k;
      if (Math.hypot(tgt.x - e.x, tgt.y - e.y) < 16) { e.gone = true; s.energy += e.v; s.gathered += e.v; bumpEnergy(); }
    }
  }
  s.eggs = s.eggs.filter(e => !e.gone);
}

// ---------- input
function toWorld(cx, cy) { return { x: (cx - view.ox) / view.s, y: (cy - view.oy) / view.s }; }
function cellAt(p) {
  const c = Math.floor((p.x - BX) / TW), r = Math.floor((p.y - BY) / TH);
  return c >= 0 && c < COLS && r >= 0 && r < ROWS ? { c, r } : null;
}
cv.addEventListener('pointerdown', e => {
  if (mode !== 'play') return;
  const p = toWorld(e.clientX, e.clientY), reach = Math.max(44, 26 / view.s);
  for (let i = S.eggs.length - 1; i >= 0; i--) {
    const g = S.eggs[i];
    if (g.state !== 'fly' && Math.hypot(g.x - p.x, g.y - p.y) < reach) { collect(g); return; }
  }
  const cell = cellAt(p);
  hover = cell;
  if (S.sel && cell) place(S.sel, cell);
  else if (S.sel) select(null);
});
cv.addEventListener('pointermove', e => { hover = cellAt(toWorld(e.clientX, e.clientY)); });
cv.addEventListener('pointerleave', () => { hover = null; });

function select(kind, el) {
  if (kind) {
    const k = KINDS[kind];
    if (S.cds[kind] > 0 || S.energy < k.cost) {
      sfx.no();
      if (S.energy < k.cost) bumpEnergy('poor');
      const c = el || cards.find(x => x.dataset.type === kind);
      if (c) { c.classList.remove('nope'); void c.offsetWidth; c.classList.add('nope'); }
      return;
    }
    tone(660, 0.06, { v: 0.06 });
  }
  S.sel = kind;
  cards.forEach(c => c.classList.toggle('on', c.dataset.type === kind));
  stage.classList.toggle('picking', !!kind);
}
function place(kind, cell) {
  const k = KINDS[kind];
  if (!canPlant(cell.c, cell.r) || S.energy < k.cost || S.cds[kind] > 0) { sfx.no(); return false; }
  S.energy -= k.cost; S.cds[kind] = k.cd; S.placed++;
  const u = addUnit(S, kind, cell.c, cell.r);
  spray(u.x, u.y - 4, '#f6e7c4', 10, 'dust'); sfx.plop();
  select(null);
  return true;
}
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (mode === 'play') {
    const n = +e.key;
    if (n >= 1 && n <= 9 && S.loadout[n - 1]) { const k = S.loadout[n - 1]; select(S.sel === k ? null : k); }
    else if (e.key === 'Escape') { if (S.sel) select(null); else pause(); }
    else if (e.key === 'p' || e.key === 'P') pause();
  } else if (mode === 'paused' && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) resume();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

// ---------- screens
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === id)); }
function setMode(m) { mode = m; stage.dataset.mode = m; }
function paint(canvas, fn) { const c = canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); fn(c); }
function portrait(canvas, id, t = 0.5) {
  const def = KINDS[id] || FOES[id], s = (FIT[id] || 0.8) * 1.07 * (canvas.width / 140);
  const lift = id === 'saucer' ? 18 : id === 'mothership' ? 52 : 0;
  paint(canvas, c => { c.translate(canvas.width / 2, canvas.height * 0.9 + lift * s); c.scale(s, s); def.draw(c, t, { walk: 0.3, hue: 275, act: id === 'cloaker' ? 1 : 0 }); });
}

function start(i, loadout) {
  curLevel = i; const L = LEVELS[i];
  prog.last = L.n; saveProg(); window.GS?.level(L.n);
  S = newState(L, loadout); setMode('play'); show(null); buildTray(); select(null); syncUi(true);
  $('pops').textContent = '';
  hover = null; renderBg(); resize();
  banner(`Level ${L.n}: ${L.name}`, 'soft'); setTimeout(() => { if (mode === 'play' && S.t < 3) banner('Protect the barn!'); }, 1500); sfx.plop();
}
function home() { S = demoState(); setMode('title'); show('title'); stage.classList.remove('picking'); buildTray(); renderBg(); }
function toMenu(id) {
  if (!S || mode === 'play' || mode === 'paused' || mode === 'over') { S = demoState(); buildTray(); renderBg(); }
  setMode('menu'); show(id); stage.classList.remove('picking');
}
function pause() { if (mode !== 'play') return; setMode('paused'); show('paused'); }
function resume() { setMode('play'); show(null); last = performance.now(); }
function finish(win) {
  if (S.result) return;
  const L = S.L, i = curLevel;
  S.result = win ? 'win' : 'lose'; setMode('over'); select(null);
  $('over').classList.toggle('win', win);
  $('overLevel').textContent = `Level ${L.n} · ${L.name}`;
  $('overStars').textContent = '';
  const lastLevel = i === LEVELS.length - 1;
  let next = null;
  if (win) {
    const used = S.rollers.filter(r => r.st !== 'ready').length;
    S.stars = used === 0 ? 3 : used <= 2 ? 2 : 1;
    prog.stars[L.n] = Math.max(prog.stars[L.n] || 0, S.stars);
    prog.unlocked = Math.max(prog.unlocked, Math.min(LEVELS.length, L.n + 1));
    saveProg();
    window.GS?.win(S.stars, { ms: Math.round(S.t * 1000) });
    next = LEVELS[i + 1] || null;
  }
  if (win) { $('overStars').textContent = starText(S.stars); $('overStars').setAttribute('aria-label', `${S.stars} of 3 stars`); }
  $('overTitle').textContent = win ? (lastLevel ? 'The invasion is over!' : 'The barn is safe!') : 'The aliens got in!';
  $('overNote').textContent = win ? (lastLevel ? 'The Mothership is down and the farm is quiet again. Every level is open to replay.' : `Level ${L.n} complete. Every alien was sent packing.`)
    : 'An alien reached the barn door. Try a different mix of animals.';
  const un = $('overUnlock');
  un.hidden = !next;
  if (next) {
    portrait(un.querySelector('canvas'), next.give[0]);
    $('overUnlockName').textContent = next.give.map(k => KINDS[k].name).join(' & ');
  }
  $('nextBtn').hidden = !next; $('againBtn').hidden = !!next;
  $('againBtn').lastChild.textContent = win ? 'Play again' : 'Try again';
  if (win && lastLevel) $('againBtn').hidden = false;
  $('statKills').textContent = S.killed; $('statEggs').textContent = S.gathered; $('statPlaced').textContent = S.placed;
  if (win) sfx.win(); else { sfx.lose(); S.shake = 10; window.GS?.fail('barn'); }
  setTimeout(() => { if (mode === 'over') show('over'); }, win ? 300 : 900);
}

// level select
function openLevels() {
  const list = $('levelList'); list.textContent = '';
  for (const set of Object.keys(SETTINGS)) {
    const box = document.createElement('div'); box.className = 'set';
    const idx = LEVELS.map((L, i) => i).filter(i => LEVELS[i].set === set);
    box.innerHTML = `<h3>${SETTINGS[set]} <i>${idx.filter(i => isDone(i)).length} of ${idx.length}</i></h3>`;
    const row = document.createElement('div'); row.className = 'lvrow';
    for (const i of idx) {
      const L = LEVELS[i], open = unlocked(i), b = document.createElement('button');
      b.className = `lv ${set}${open ? '' : ' locked'}${isDone(i) ? ' done' : ''}`;
      b.innerHTML = `<b>${L.n}</b><span>${L.name}</span>${isDone(i) ? `<em>${starText(prog.stars[i + 1])}</em>` : ''}`;
      b.setAttribute('aria-label', `Level ${L.n}, ${L.name}${open ? '' : ', locked'}${isDone(i) ? `, complete, ${prog.stars[i + 1]} of 3 stars` : ''}`);
      b.onclick = () => { if (open) openPick(i); else { sfx.no(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); } };
      row.append(b);
    }
    box.append(row); list.append(box);
  }
  toMenu('levels');
}

// the animal picker, shown before every level
let pickSel = [], pickSlots = 0, pickAvail = [];
function openPick(i) {
  curLevel = i; const L = LEVELS[i];
  pickAvail = available(i); pickSlots = Math.min(MAX_SLOTS, pickAvail.length);
  const want = [...L.give, ...prog.loadout.filter(k => pickAvail.includes(k)), ...pickAvail];
  pickSel = [...new Set(want)].slice(0, pickSlots);
  $('pickSet').textContent = `Level ${L.n} · ${SETTINGS[L.set]}`;
  $('pickTitle').textContent = L.name;
  $('pickTip').textContent = L.tip;
  const foes = $('pickFoes'); foes.textContent = '';
  const types = [...new Set([...L.mix.map(m => m[0]), ...(L.boss ? ['mothership'] : []), ...(L.mix.some(m => m[0] === 'brood') ? ['grub'] : [])])];
  for (const id of types) {
    if (id === 'grub') continue;
    const cvs = document.createElement('canvas'); cvs.width = 76; cvs.height = 76; cvs.title = ALIEN[id].name;
    const prev = i > 0 && LEVELS.slice(0, i).some(P => P.mix.some(m => m[0] === id));
    portrait(cvs, id, 1.3); if (!prev) cvs.style.background = '#ffe7a8';
    foes.append(cvs);
  }
  const grid = $('pickGrid'); grid.textContent = '';
  for (const id of pickAvail) {
    const k = KINDS[id], b = document.createElement('button');
    b.className = 'pcard'; b.dataset.type = id;
    b.innerHTML = `<canvas width="140" height="120"></canvas><b>${k.name}</b><small><canvas width="36" height="42"></canvas>${k.cost}</small>${L.give.includes(id) && i > 0 ? '<span class="new">New</span>' : ''}`;
    portrait(b.querySelector('canvas'), id);
    paint(b.querySelector('small canvas'), c => { c.translate(18, 21); c.scale(0.95, 0.95); drawEggPlain(c); });
    b.onclick = () => togglePick(id, b);
    b.onpointerenter = () => info(id);
    grid.append(b);
  }
  info(L.give[L.give.length - 1]);
  syncPick();
  toMenu('pick');
}
function info(id) { const d = BEAST[id]; $('pickInfo').innerHTML = `<b>${d.name}</b> · ${d.role}. ${d.ability}`; }
function togglePick(id, el) {
  info(id);
  if (pickSel.includes(id)) pickSel = pickSel.filter(k => k !== id);
  else if (pickSel.length < pickSlots) pickSel.push(id);
  else { sfx.no(); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); return; }
  tone(660, 0.05, { v: 0.05 });
  syncPick();
}
function syncPick() {
  document.querySelectorAll('.pcard').forEach(b => { const on = pickSel.includes(b.dataset.type); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('pickCount').textContent = `${pickSel.length}/${pickSlots}`;
  $('pickGo').disabled = !pickSel.length;
}
$('pickGo').onclick = () => {
  if (!pickSel.length) return;
  prog.loadout = pickSel.slice(); saveProg();
  start(curLevel, pickAvail.filter(k => pickSel.includes(k)));
};
$('pickBack').onclick = openLevels;
$('levelsBack').onclick = home;
$('playBtn').onclick = () => { if (!Object.keys(prog.stars).length) openPick(0); else openLevels(); };
$('againBtn').onclick = () => start(curLevel, S.loadout);
$('restartBtn').onclick = () => start(curLevel, S.loadout);
$('nextBtn').onclick = () => openPick(curLevel + 1);
$('homeBtn').onclick = openLevels; $('quitBtn').onclick = openLevels;
$('resumeBtn').onclick = resume; $('pauseBtn').onclick = pause;
function drawMute() {
  $('muteIcon').innerHTML = '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/>' + (muted ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M16 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11"/>');
  $('muteBtn').setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
}
$('muteBtn').onclick = () => { muted = !muted; try { localStorage.setItem('oolo.sound.muted', muted ? '1' : '0'); } catch (e) { /* private mode */ } drawMute(); };

// the seed tray: one card per chosen animal
let ui = {};
function buildTray() {
  const tray = $('tray');
  tray.querySelectorAll('.card').forEach(e => e.remove());
  cards = S.loadout.map((kind, i) => {
    const k = KINDS[kind], b = document.createElement('button');
    b.className = 'card'; b.dataset.type = kind;
    b.setAttribute('aria-label', `${k.name}, ${k.cost} energy. ${k.def.ability}`);
    b.innerHTML = `<canvas width="140" height="120"></canvas><span class="cost"><canvas class="mini" width="36" height="42"></canvas>${k.cost}</span>${i < 9 ? `<kbd>${i + 1}</kbd>` : ''}`;
    portrait(b.querySelector('canvas'), kind);
    paint(b.querySelector('.mini'), c => { c.translate(18, 21); c.scale(0.95, 0.95); drawEggPlain(c); });
    b.addEventListener('click', () => select(S.sel === kind ? null : kind, b));
    tray.append(b);
    return b;
  });
  const fl = $('waveFlags'); fl.textContent = '';
  for (const f of S.flags) { const u = document.createElement('u'); u.style.left = Math.min(98, f / S.end * 100) + '%'; fl.append(u); }
  paint($('alienPic'), c => S.L.boss ? (c.translate(40, 70), c.scale(0.34, 0.34), FOES.mothership.draw(c, 0, {})) : (c.translate(44, 126), c.scale(0.92, 0.92), drawAlien(c, 0, { hue: 275 })));
  ui = {};
}
function syncUi(force) {
  if (force || ui.energy !== S.energy) { ui.energy = S.energy; $('energyNum').textContent = S.energy; }
  for (const c of cards) {
    const kind = c.dataset.type, k = KINDS[kind];
    const poor = S.energy < k.cost, cd = Math.ceil(S.cds[kind] / k.cd * 100);
    if (force || ui[kind + 'p'] !== poor) { ui[kind + 'p'] = poor; c.classList.toggle('poor', poor); }
    if (force || ui[kind + 'c'] !== cd) { ui[kind + 'c'] = cd; c.style.setProperty('--cd', cd + '%'); }
  }
  const pct = Math.min(100, S.t / S.end * 100).toFixed(1);
  if (force || ui.wave !== pct) {
    ui.wave = pct; $('waveBar').style.width = pct + '%';
    const big = S.flagShown >= 0 && S.t < S.flags[S.flagShown] + 12;
    $('wave').classList.toggle('big', big);
    $('waveTxt').textContent = big ? (S.flagShown === S.flags.length - 1 ? 'Final wave!' : 'Big wave!') : `Level ${S.L.n}`;
    [...$('waveFlags').children].forEach((u, i) => u.classList.toggle('past', S.t >= S.flags[i]));
  }
}
// keep the wave meter clear of a long tray
function layoutHud() {
  const wv = $('wave'); wv.classList.remove('low'); wv.style.top = '';
  const tr = $('tray').getBoundingClientRect(), wr = wv.getBoundingClientRect();
  if (wr.left < tr.right + 10) {
    wv.classList.add('low');
    const tools = document.querySelector('.tools').getBoundingClientRect();
    let top = tools.bottom + 8;
    if (wv.getBoundingClientRect().left < tr.right + 10) top = Math.max(top, tr.bottom + 8);
    wv.style.top = top + 'px';
  }
}

// ---------- drawing pieces
function drawEggPlain(c) {
  const eg = c.createLinearGradient(-14, -18, 14, 18);
  eg.addColorStop(0, '#fff5a8'); eg.addColorStop(0.5, '#ffc93c'); eg.addColorStop(1, '#f09a1a');
  c.beginPath(); c.moveTo(0, -19); c.bezierCurveTo(12, -19, 16, 2, 15, 7); c.bezierCurveTo(14, 16, 7, 18, 0, 18); c.bezierCurveTo(-7, 18, -14, 16, -15, 7); c.bezierCurveTo(-16, 2, -12, -19, 0, -19); c.closePath();
  c.fillStyle = eg; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  ell(c, -5, -6, 3, 5.5, 'rgba(255,255,255,.85)', 0, 0.3);
}
function drawEgg(c, e, sc = 1) {
  const { x, y, t, a = 1 } = e;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(sc, sc);
  const pulse = 1 + Math.sin(t * 5) * 0.12, churn = e.kind === 'churn';
  const g = c.createRadialGradient(0, 0, 4, 0, 0, (churn ? 42 : 34) * pulse);
  g.addColorStop(0, churn ? 'rgba(255,255,255,.8)' : 'rgba(255,230,110,.75)'); g.addColorStop(1, 'rgba(255,230,110,0)');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, (churn ? 42 : 34) * pulse, 0, TAU); c.fill();
  c.rotate(Math.sin(t * 3) * 0.15);
  if (churn) {
    c.lineJoin = 'round';
    const m = c.createLinearGradient(-14, 0, 14, 0); m.addColorStop(0, '#ffffff'); m.addColorStop(0.5, '#cfd8e2'); m.addColorStop(1, '#8e9aa8');
    c.beginPath(); c.moveTo(-10, -14); c.lineTo(10, -14); c.lineTo(15, 18); c.lineTo(-15, 18); c.closePath(); c.fillStyle = m; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.roundRect(-8, -24, 16, 10, 3); c.fill(); c.stroke();
    ell(c, 0, -26, 5, 3, '#cfd8e2', 2.5);
    c.fillStyle = '#e8452e'; c.fillRect(-13, 2, 26, 6); c.strokeRect(-13, 2, 26, 6);
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 14, -6, 5, s > 0 ? -1.4 : 1.7, s > 0 ? 1.4 : 4.5); c.lineWidth = 3; c.stroke(); }
    ell(c, -5, -4, 2.5, 7, 'rgba(255,255,255,.8)', 0);
  } else {
    const eg = c.createLinearGradient(-14, -18, 14, 18);
    eg.addColorStop(0, '#fff5a8'); eg.addColorStop(0.5, '#ffc93c'); eg.addColorStop(1, '#f09a1a');
    c.beginPath(); c.moveTo(0, -19); c.bezierCurveTo(12, -19, 16, 2, 15, 7); c.bezierCurveTo(14, 16, 7, 18, 0, 18); c.bezierCurveTo(-7, 18, -14, 16, -15, 7); c.bezierCurveTo(-16, 2, -12, -19, 0, -19); c.closePath();
    c.fillStyle = eg; c.fill(); c.lineWidth = 3.5; c.strokeStyle = INK; c.stroke();
    ell(c, -5, -6, 3.5, 6, 'rgba(255,255,255,.85)', 0, 0.3);
  }
  c.restore();
}
function drawRock(c, x, y) {
  blob(c, [[x - 18, y + 6, 20], [x + 14, y + 4, 22], [x, y - 12, 22]], '#a9a39a', 3.5);
  ell(c, x - 6, y - 20, 9, 5, 'rgba(255,255,255,.35)', 0, -0.4);
  c.strokeStyle = 'rgba(51,33,31,.4)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 8, y - 6); c.lineTo(x + 16, y + 6); c.stroke();
  for (const [dx, dy] of [[-24, 20], [26, 22]]) { c.strokeStyle = 'rgba(40,100,30,.6)'; c.beginPath(); c.moveTo(x + dx - 4, y + dy - 6); c.lineTo(x + dx, y + dy); c.lineTo(x + dx + 4, y + dy - 7); c.stroke(); }
}
function drawMud(c, x, y, rnd) {
  c.save(); c.beginPath(); c.roundRect(x + 5, y + 5, TW - 10, TH - 10, 18); c.clip();
  c.fillStyle = '#8a6440'; c.fillRect(x, y, TW, TH);
  for (let i = 0; i < 5; i++) ell(c, x + 18 + rnd() * (TW - 36), y + 18 + rnd() * (TH - 36), 10 + rnd() * 8, 5 + rnd() * 4, '#6e4c2e', 0);
  for (let i = 0; i < 3; i++) ell(c, x + 18 + rnd() * (TW - 36), y + 18 + rnd() * (TH - 36), 6, 2.5, 'rgba(255,255,255,.3)', 0);
  c.restore();
  c.beginPath(); c.roundRect(x + 5, y + 5, TW - 10, TH - 10, 18); c.lineWidth = 3; c.strokeStyle = 'rgba(51,33,31,.55)'; c.stroke();
}
function drawCrater(c, k) {
  const x = cellX(k.c), y = BY + k.r * TH + TH * 0.55, a = k.life === Infinity ? 1 : Math.min(1, k.life / 2);
  c.save(); c.globalAlpha = a;
  ell(c, x, y, 40, 24, '#5a4630', 3.5);
  ell(c, x, y + 3, 30, 16, '#3a2c1e', 0);
  c.strokeStyle = 'rgba(255,230,180,.35)'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 36, 20, 0, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
  if (k.life !== Infinity && k.life > 13) { glow(c, x, y, 40, '255,180,80', (k.life - 13) / 2 * 0.7); }
  c.restore();
}
function drawRoller(c, rl, r) {
  if (rl.st === 'gone') return;
  const x = rl.x, y = rowY(r) - 26;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(30,60,20,.25)'; c.beginPath(); c.ellipse(0, 26, 26, 6, 0, 0, TAU); c.fill();
  c.rotate(rl.rot);
  ell(c, 0, 0, 26, 26, '#e8c15a', 4);
  c.strokeStyle = '#c99a32'; c.lineWidth = 2.5;
  c.beginPath(); for (let a = 0; a < 12; a += 0.25) { const rr = 3 + a * 1.8; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.stroke();
  c.strokeStyle = '#b5482a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke();
  c.restore();
}
function drawUnit(c, u) {
  const s = easeBack(u.born), k = KINDS[u.kind];
  c.save(); c.translate(u.x + (u.hurt ? Math.sin(S.t * 60) * 1.5 : 0), u.y); c.scale(s, s);
  k.draw(c, u.t, u);
  c.restore();
  if (u.buff > 0) {   // a little note bobbing over animals the rooster has woken up
    const yy = u.y - 104 + Math.sin(S.t * 5 + u.c) * 4;
    c.save(); c.globalAlpha = Math.min(1, u.buff);
    c.fillStyle = '#ffd84a'; c.strokeStyle = INK; c.lineWidth = 2.5;
    ell(c, u.x + 26, yy, 6, 4.5, '#ffd84a', 2.5, -0.3);
    c.beginPath(); c.moveTo(u.x + 31, yy - 2); c.lineTo(u.x + 31, yy - 20); c.lineTo(u.x + 38, yy - 16); c.stroke();
    c.restore();
  }
  if (u.kind === 'mole' && !u.armed) {   // arming ring
    const k2 = 1 - Math.max(0, u.tm) / 8;
    c.beginPath(); c.arc(u.x, u.y - 64, 9, -Math.PI / 2, -Math.PI / 2 + k2 * TAU); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.5; c.strokeStyle = '#ffd84a'; c.stroke();
  }
  if (u.hp < u.max) {
    c.fillStyle = INK; c.beginPath(); c.roundRect(u.x - 26, u.y + 8, 52, 9, 4); c.fill();
    c.fillStyle = u.hp / u.max > 0.4 ? '#7fd34e' : '#ff6a52'; c.beginPath(); c.roundRect(u.x - 24, u.y + 10, 48 * Math.max(0, u.hp / u.max), 5, 2); c.fill();
  }
}
function drawQuill(c, q) {
  c.save(); c.translate(q.x, q.y); c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-44, 0); c.lineTo(-20, 0); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-18, 0); c.lineTo(8, 0); c.stroke();
  c.strokeStyle = '#5a3a2a'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-18, 0); c.lineTo(0, 0); c.stroke();
  c.strokeStyle = '#f3e6cf'; c.beginPath(); c.moveTo(0, 0); c.lineTo(8, 0); c.stroke();
  c.restore();
}
function drawFeather(c, q) {
  c.save(); c.translate(q.x, q.y); c.rotate(Math.sin(S.t * 18 + q.x) * 0.12); c.lineCap = 'round';
  c.strokeStyle = 'rgba(190,235,255,.5)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-20, 0); c.stroke();
  c.beginPath(); c.moveTo(14, 0); c.bezierCurveTo(6, -9, -12, -9, -18, -2); c.lineTo(-14, 0); c.lineTo(-18, 3); c.bezierCurveTo(-10, 9, 6, 8, 14, 0); c.closePath();
  c.fillStyle = '#f4fbff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.beginPath(); c.moveTo(-20, 0); c.lineTo(14, 0); c.lineWidth = 2; c.strokeStyle = '#7fb6e6'; c.stroke();
  c.restore();
}
function drawSpit(c, q) {
  ell(c, q.x, q.y, 9, 7, 'rgba(225,248,255,.95)', 3);
  ell(c, q.x - 3, q.y - 2, 3, 2, '#fff', 0);
  c.fillStyle = 'rgba(225,248,255,.5)'; c.beginPath(); c.arc(q.x - 12, q.y + 4, 3, 0, TAU); c.fill();
}
function drawLaser(c, q) {
  c.save(); c.lineCap = 'round';
  c.strokeStyle = 'rgba(255,90,80,.4)'; c.lineWidth = 16; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + 70, q.y); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + 46, q.y); c.stroke();
  c.strokeStyle = '#ff6a52'; c.lineWidth = 5; c.stroke();
  c.strokeStyle = '#fff4d0'; c.lineWidth = 2; c.beginPath(); c.moveTo(q.x + 3, q.y); c.lineTo(q.x + 30, q.y); c.stroke();
  c.restore();
}
function alienOpts(b) {
  const o = { walk: b.walk, hit: b.hit, eat: b.eat, chompT: b.chompT, hp: b.hp, max: b.max, act: b.act, hue: b.hue };
  if (b.type === 'shield') { o.hp = b.shield > 0 ? 0.2 + 0.8 * b.shield / b.shieldMax : 0; o.max = 1; }
  if (b.type === 'zipper') o.act = b.broke ? 0 : 0.6 + Math.sin(S.t * 8) * 0.2;
  return o;
}
function drawAlienAt(c, b) {
  const f = FOES[b.type];
  c.save(); c.translate(b.x, b.y);
  if (b.dead) { const k = b.dieT / 0.8; c.globalAlpha = Math.max(0, 1 - k); c.rotate(k * 1.2); c.scale(1 - k * 0.3, 1 - k * 0.3); }
  if (b.type === 'cloaker' && !b.dead) c.globalAlpha = 0.45 + 0.55 * b.act;
  if (b.slow > 0) { ell(c, 0, 0, b.bw * b.size + 8, 8, 'rgba(150,215,255,.55)', 0); }
  c.scale(b.size * (1 + b.hit * 0.07), b.size * (1 - b.hit * 0.07));
  if (b.type === 'grub') drawGrub(c, -10, 0, 1.6, b.walk * 1.5 + b.ph);
  else f.draw(c, b.type === 'hopper' ? b.walk + b.ph : S.t + b.ph, alienOpts(b));
  c.restore();
  if (b.dead) return;
  const hy = b.y - f.head * b.size - (b.fly ? (b.boss ? 150 : 70) : 0);
  if (b.stun > 0) {   // dizzy stars
    for (let i = 0; i < 3; i++) {
      const a = S.t * 4 + i * TAU / 3, sx = b.x + Math.cos(a) * 22, sy = hy - 6 + Math.sin(a) * 6;
      c.save(); c.translate(sx, sy); c.rotate(a);
      c.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? 3 : 7, aa = j / 10 * TAU; c.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath();
      c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.restore();
    }
  }
  if (b.slow > 0) {   // a frost flake over a chilled alien
    c.save(); c.translate(b.x + 18, hy + 4); c.rotate(S.t);
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(-Math.cos(a) * 8, -Math.sin(a) * 8); c.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); c.stroke(); }
    c.strokeStyle = '#7fc8f0'; c.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.beginPath(); c.moveTo(-Math.cos(a) * 8, -Math.sin(a) * 8); c.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); c.stroke(); }
    c.restore();
  }
  if (b.boss && b.x < W) {   // boss health bar
    const w = 180, x = b.x - w / 2, y = b.y - 250;
    c.fillStyle = INK; c.beginPath(); c.roundRect(x - 3, y - 3, w + 6, 16, 6); c.fill();
    c.fillStyle = '#ff6a52'; c.beginPath(); c.roundRect(x, y, w * Math.max(0, b.hp / b.max), 10, 4); c.fill();
  }
}

// ---------- scenery, drawn once per resize into its own canvas
function tree(c, x, y, s, rnd, dark) {
  c.fillStyle = '#7a5236'; c.strokeStyle = INK; c.lineWidth = 3;
  c.beginPath(); c.rect(x - 5 * s, y - 22 * s, 10 * s, 24 * s); c.fill(); c.stroke();
  blob(c, [[x - 16 * s, y - 34 * s, 17 * s], [x + 15 * s, y - 36 * s, 16 * s], [x, y - 52 * s, 21 * s]], dark ? (rnd() < 0.5 ? '#3f7a3a' : '#467f3f') : (rnd() < 0.5 ? '#4f9e3a' : '#5aab41'), 3);
  ell(c, x - 6 * s, y - 58 * s, 7 * s, 5 * s, 'rgba(255,255,255,.25)', 0, -0.5);
}
function pine(c, x, y, s) {
  c.fillStyle = '#5a3a28'; c.fillRect(x - 4 * s, y - 10 * s, 8 * s, 12 * s);
  for (let i = 0; i < 3; i++) {
    const yy = y - 8 * s - i * 16 * s, w = (26 - i * 6) * s;
    c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x, yy - 30 * s); c.lineTo(x + w, yy); c.closePath();
    c.fillStyle = i % 2 ? '#2f6e3c' : '#285f35'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  }
}
function hills(c, L, R, B, base, amp, f, ph, color) {
  c.beginPath(); c.moveTo(L, B);
  for (let x = L; x <= R + 20; x += 16) c.lineTo(x, base - (Math.sin(x * f + ph) * 0.6 + Math.sin(x * f * 2.3 + ph * 2) * 0.4 + 1) * amp);
  c.lineTo(R + 20, B); c.closePath();
  c.fillStyle = color; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(51,33,31,.35)'; c.stroke();
}
function barn(c, night) {
  const x0 = 38, x1 = 188, top = 250, wall = 330, g = 612, mx = (x0 + x1) / 2;
  c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x0, g); c.lineTo(x0, wall); c.lineTo(x0 + 18, top + 30); c.lineTo(mx, top - 8); c.lineTo(x1 - 18, top + 30); c.lineTo(x1, wall); c.lineTo(x1, g); c.closePath();
  c.fillStyle = '#d6452f'; c.fill();
  c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2;
  for (let x = x0 + 12; x < x1; x += 14) { c.beginPath(); c.moveTo(x, top - 10); c.lineTo(x, g); c.stroke(); }
  c.restore();
  c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(x0 - 10, wall + 6); c.lineTo(x0 + 16, top + 28); c.lineTo(mx, top - 12); c.lineTo(x1 - 16, top + 28); c.lineTo(x1 + 10, wall + 6);
  c.lineWidth = 16; c.strokeStyle = INK; c.lineCap = 'round'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#7d2a1f'; c.stroke();
  c.fillStyle = night ? '#ffd86a' : '#3b2420'; c.strokeStyle = '#fff3d6'; c.lineWidth = 5;
  c.beginPath(); c.rect(mx - 19, top + 36, 38, 32); c.fill(); c.stroke();
  c.beginPath(); c.rect(x0 + 22, 450, x1 - x0 - 44, g - 450); c.fillStyle = '#b8341f'; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(x0 + 22, 450); c.lineTo(x1 - 22, g); c.moveTo(x1 - 22, 450); c.lineTo(x0 + 22, g); c.moveTo(mx, 450); c.lineTo(mx, g); c.stroke();
  c.beginPath(); c.moveTo(x0, 420); c.lineTo(x1, 420); c.stroke();
  c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(x0 + 22, 450, x1 - x0 - 44, g - 450);
  c.fillStyle = '#e8c15a'; c.beginPath(); c.roundRect(150, 600, 58, 40, 8); c.fill(); c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = '#c99a32'; c.lineWidth = 2; for (const y of [610, 620, 630]) { c.beginPath(); c.moveTo(156, y); c.lineTo(202, y); c.stroke(); }
}
function renderBg() {
  if (!S || !view.w) return;
  bg = bg || document.createElement('canvas');
  bg.width = cv.width; bg.height = cv.height;
  const c = bg.getContext('2d'), v = view, d = v.dpr, rnd = seeded(11), set = S.L.set, night = set === 'night', storm = set === 'storm';
  c.setTransform(1, 0, 0, 1, 0, 0);
  const sky = c.createLinearGradient(0, 0, 0, (v.oy + 170 * v.s) * d);
  if (night) { sky.addColorStop(0, '#141a42'); sky.addColorStop(1, '#3d4c8c'); }
  else if (storm) { sky.addColorStop(0, '#56616e'); sky.addColorStop(1, '#a8b4bf'); }
  else { sky.addColorStop(0, '#58b4e6'); sky.addColorStop(1, '#c4ebf7'); }
  c.fillStyle = sky; c.fillRect(0, 0, bg.width, bg.height);
  c.setTransform(d * v.s, 0, 0, d * v.s, d * v.ox, d * v.oy);
  const L = v.l - 20, R = v.r + 20, B = v.b + 20;

  if (night) {
    const sr = seeded(5);
    for (let i = 0; i < 70; i++) { const x = L + sr() * (R - L), y = v.t + sr() * (140 - v.t), r = sr() * 1.8 + 0.6; ell(c, x, y, r, r, `rgba(255,250,220,${0.5 + sr() * 0.5})`, 0); }
    glow(c, 1000, 60, 90, '255,250,220', 0.35);
    ell(c, 1000, 60, 30, 30, '#fff6d6', 4);
    ell(c, 990, 52, 7, 6, '#ebe0bd', 0); ell(c, 1010, 70, 5, 4, '#ebe0bd', 0); ell(c, 1012, 48, 3.5, 3.5, '#ebe0bd', 0);
  } else if (!storm) {
    const sg = c.createRadialGradient(1000, 58, 10, 1000, 58, 90);
    sg.addColorStop(0, 'rgba(255,240,170,.9)'); sg.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = sg; c.fillRect(900, -40, 200, 200);
    ell(c, 1000, 58, 30, 30, '#ffe27a', 4);
  }

  hills(c, L, R, B, 128, 26, 0.006, 1, storm ? '#8fae7c' : '#a7dc7c');
  hills(c, L, R, B, 150, 18, 0.011, 4, storm ? '#7ea062' : '#8fd062');
  for (let x = L - 30; x < R + 40; x += 56 + rnd() * 26) tree(c, x, 168 + rnd() * 6, 0.75 + rnd() * 0.35, rnd, storm);

  c.fillStyle = storm ? '#5f9a46' : '#6cb847'; c.fillRect(L, 164, R - L, B - 164);
  c.fillStyle = '#4c8f39'; c.fillRect(BR + 4, 164, R - BR, B - 164);

  // the aliens' trail out of the woods
  for (let r = 0; r < ROWS; r++) {
    const y = BY + r * TH + TH / 2;
    c.beginPath(); c.roundRect(BR - 10, y - 30, R - BR + 40, 60, 30);
    c.fillStyle = '#b48552'; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(51,33,31,.45)'; c.stroke();
    for (let i = 0; i < 4; i++) ell(c, BR + 30 + rnd() * (R - BR), y + (rnd() - 0.5) * 34, 4, 3, '#8d6238', 0);
  }

  // board
  c.fillStyle = 'rgba(30,70,20,.35)'; c.beginPath(); c.roundRect(BX - 4, BY + 6, COLS * TW + 8, ROWS * TH + 8, 14); c.fill();
  c.save(); c.beginPath(); c.roundRect(BX, BY, COLS * TW, ROWS * TH, 12); c.clip();
  const g1 = storm ? '#70b24a' : '#7ccb4e', g2 = storm ? '#7dbf55' : '#8ad85a';
  for (let r = 0; r < ROWS; r++) for (let col = 0; col < COLS; col++) {
    const x = BX + col * TW, y = BY + r * TH;
    c.fillStyle = (r + col) % 2 ? g1 : g2; c.fillRect(x, y, TW, TH);
    c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(x, y, TW, 4);
    c.strokeStyle = 'rgba(40,100,30,.45)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const gx = x + 14 + rnd() * (TW - 28), gy = y + 18 + rnd() * (TH - 30);
      c.beginPath(); c.moveTo(gx - 4, gy - 6); c.lineTo(gx, gy); c.lineTo(gx + 4, gy - 7); c.stroke();
    }
    if (rnd() < 0.18) { const fx = x + 20 + rnd() * (TW - 40), fy = y + 20 + rnd() * (TH - 40); ell(c, fx, fy, 3.5, 3.5, rnd() < 0.5 ? '#fff' : '#ffd84a', 1.5); }
  }
  for (const key of S.mud) { const [col, r] = key.split(',').map(Number); drawMud(c, BX + col * TW, BY + r * TH, rnd); }
  c.restore();
  c.beginPath(); c.roundRect(BX, BY, COLS * TW, ROWS * TH, 12); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  for (const key of S.rocks) { const [col, r] = key.split(',').map(Number); drawRock(c, cellX(col), BY + r * TH + TH * 0.58); }

  // fence along the back of the field
  c.fillStyle = '#e9c48a'; c.strokeStyle = INK; c.lineWidth = 3;
  for (const y of [BY - 34, BY - 20]) { c.beginPath(); c.rect(BX - 10, y, COLS * TW + 20, 7); c.fill(); c.stroke(); }
  for (let x = BX - 6; x <= BR + 6; x += 52) { c.beginPath(); c.roundRect(x - 5, BY - 46, 10, 44, [5, 5, 1, 1]); c.fill(); c.stroke(); }

  // woods on the right, rows of pines between the trails
  for (let j = 0; j <= ROWS; j++) {
    const y = BY + j * TH + 8;
    for (let x = BR + 34 + (j % 2) * 30; x < R + 40; x += 62 + rnd() * 16) pine(c, x, y, 0.85 + rnd() * 0.25);
  }
  barn(c, night);

  // hedge in front
  c.fillStyle = '#5aa83c'; c.fillRect(L, BB + 6, R - L, B - BB);
  const front = [];
  for (let x = L; x < R + 40; x += 38 + rnd() * 14) front.push([x, BB + 30 + rnd() * 8, 22 + rnd() * 8]);
  blob(c, front, '#4f9e3a', 3);
  for (const [x, y] of front) if (rnd() < 0.6) ell(c, x + (rnd() - 0.5) * 20, y - 6 - rnd() * 10, 4, 4, ['#fff', '#ffd84a', '#ff9bb0'][Math.floor(rnd() * 3)], 1.5);
}
function drawCloud(c, cl, storm) {
  c.save(); c.translate(cl.x, cl.y); c.scale(cl.s * (storm ? 1.4 : 1), cl.s * (storm ? 1.2 : 1));
  blob(c, [[-34, 6, 20], [0, -4, 28], [34, 6, 20], [14, 10, 18], [-14, 10, 18]], storm ? '#7d8794' : '#fff', 3);
  c.restore();
}

// overlays: night darkness with light pools, and fog on the right side of the field
const shadeCv = document.createElement('canvas'), fogCv = document.createElement('canvas');
function worldTf(c) { const v = view, d = v.dpr; c.setTransform(d * v.s, 0, 0, d * v.s, d * v.ox, d * v.oy); }
function lightHole(c, x, y, r, k = 1) {
  const g = c.createRadialGradient(x, y, r * 0.15, x, y, r);
  g.addColorStop(0, `rgba(0,0,0,${k})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}
function drawNight(c) {
  if (shadeCv.width !== cv.width || shadeCv.height !== cv.height) { shadeCv.width = cv.width; shadeCv.height = cv.height; }
  const n = shadeCv.getContext('2d');
  n.setTransform(1, 0, 0, 1, 0, 0); n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, shadeCv.width, shadeCv.height);
  n.fillStyle = 'rgba(10,14,48,.58)'; n.fillRect(0, 0, shadeCv.width, shadeCv.height);
  worldTf(n); n.globalCompositeOperation = 'destination-out';
  lightHole(n, 113, 320, 150, 0.8);
  for (const u of S.units) {
    if (u.kind === 'glowbug') lightHole(n, u.x - 10, u.y - 50, 190 + Math.sin(S.t * 4) * 8, 0.95);
    else lightHole(n, u.x, u.y - 40, 62, 0.45);
  }
  for (const b of S.aliens) if (!b.dead && b.x < W + 40) lightHole(n, b.x, b.y - (b.fly ? 120 : 100) * b.size, 46, 0.4);
  for (const q of S.shots) lightHole(n, q.x, q.y, 34, 0.5);
  if (mode === 'play' && S.sel && hover) lightHole(n, cellX(hover.c), rowY(hover.r) - 40, 80, 0.6);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(shadeCv, 0, 0);
}
function drawFog(c) {
  if (fogCv.width !== cv.width || fogCv.height !== cv.height) { fogCv.width = cv.width; fogCv.height = cv.height; }
  const f = fogCv.getContext('2d'), x0 = BX + 5 * TW;
  f.setTransform(1, 0, 0, 1, 0, 0); f.globalCompositeOperation = 'source-over'; f.clearRect(0, 0, fogCv.width, fogCv.height);
  worldTf(f);
  const g = f.createLinearGradient(x0 - 70, 0, x0 + 60, 0);
  g.addColorStop(0, 'rgba(226,232,238,0)'); g.addColorStop(1, 'rgba(226,232,238,.94)');
  f.fillStyle = g; f.fillRect(x0 - 70, view.t - 10, view.r - x0 + 110, view.b - view.t + 20);
  for (let i = 0; i < 14; i++) {   // slow drifting puffs so it reads as fog, not a wall
    const px = x0 + ((i * 97 + S.t * 9) % (view.r - x0 + 120)) - 40, py = view.t + 60 + (i * 53) % (view.b - view.t - 60);
    const pg = f.createRadialGradient(px, py, 10, px, py, 90);
    pg.addColorStop(0, 'rgba(245,248,250,.55)'); pg.addColorStop(1, 'rgba(245,248,250,0)');
    f.fillStyle = pg; f.beginPath(); f.arc(px, py, 90, 0, TAU); f.fill();
  }
  f.globalCompositeOperation = 'destination-out';
  for (const u of S.units) if (u.kind === 'glowbug') lightHole(f, u.x + 60, u.y - 50, 230, 1);
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fogCv, 0, 0);
}
function drawRain(c) {
  c.strokeStyle = 'rgba(210,225,240,.45)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
  const w = view.r - view.l + 200, h = view.b - view.t + 100;
  for (let i = 0; i < 110; i++) {
    const x = view.l + ((i * 137.7 - S.t * 140) % w + w) % w - 100, y = view.t + ((i * 71.3 + S.t * 820) % h) - 50;
    c.moveTo(x, y); c.lineTo(x - 6, y + 22);
  }
  c.stroke();
}

// ---------- render
function render() {
  const c = ctx, v = view, d = v.dpr, set = S.L.set;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (bg) c.drawImage(bg, 0, 0);
  const sh = S.shake, sx = sh ? rand(-sh, sh) : 0, sy = sh ? rand(-sh, sh) : 0;
  c.setTransform(d * v.s, 0, 0, d * v.s, d * (v.ox + sx * v.s), d * (v.oy + sy * v.s));
  if (set !== 'night') for (const cl of clouds) if (cl.y * v.s + v.oy > -60) drawCloud(c, cl, set === 'storm');

  for (const k of S.craters) drawCrater(c, k);
  if (S.bolt) {   // lightning warning ring
    const x = cellX(S.bolt.c), y = BY + S.bolt.r * TH + TH * 0.55, k = 1 - S.bolt.t / 2, on = Math.sin(S.t * (10 + k * 20)) > 0;
    c.save(); c.globalAlpha = 0.5 + 0.5 * on;
    c.beginPath(); c.ellipse(x, y, 46, 30, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#ffd84a'; c.setLineDash([10, 8]); c.lineDashOffset = -S.t * 40; c.stroke(); c.setLineDash([]);
    c.restore();
  }
  if (mode === 'play' && S.sel && hover) {
    const busy = !canPlant(hover.c, hover.r), x = BX + hover.c * TW, y = BY + hover.r * TH;
    c.fillStyle = busy ? 'rgba(232,69,46,.3)' : 'rgba(255,255,255,.32)';
    c.beginPath(); c.roundRect(x + 4, y + 4, TW - 8, TH - 8, 10); c.fill();
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(BX, y, COLS * TW, TH);
    if (!busy) { c.save(); c.globalAlpha = 0.5; c.translate(cellX(hover.c), rowY(hover.r)); KINDS[S.sel].draw(c, S.t, {}); c.restore(); }
  }

  for (let r = 0; r < ROWS; r++) {
    drawRoller(c, S.rollers[r], r);
    for (const u of S.units) if (u.r === r) drawUnit(c, u);
    for (const q of S.shots) if (q.r === r && (q.type === 'quill' || q.type === 'feather' || q.type === 'laser')) (q.type === 'quill' ? drawQuill : q.type === 'feather' ? drawFeather : drawLaser)(c, q);
    for (const b of S.aliens.filter(b => b.row === r && !b.fly).sort((a, b) => a.x - b.x)) drawAlienAt(c, b);
  }
  for (const dg of S.dragged) {   // an animal being hauled off by a Grabbler
    const k = dg.t / 0.8;
    c.save(); c.globalAlpha = 1 - k; c.translate(dg.x + (dg.tx - dg.x) * k, dg.y - Math.sin(k * Math.PI) * 30); c.rotate(-k * 0.6); KINDS[dg.kind].draw(c, S.t, { hurt: 1 }); c.restore();
  }
  for (const bm of S.beams) {   // the Mothership beaming down a minion
    const a = Math.min(1, bm.life / 0.4), y = rowY(bm.r);
    c.save(); c.globalAlpha = a * 0.6;
    const g = c.createLinearGradient(0, rowY(2) - 130, 0, y); g.addColorStop(0, '#e8ff9a'); g.addColorStop(1, 'rgba(232,255,154,.2)');
    c.fillStyle = g; c.beginPath(); c.moveTo(bm.from - 20, rowY(2) - 120); c.lineTo(bm.from + 20, rowY(2) - 120); c.lineTo(bm.x + 50, y); c.lineTo(bm.x - 50, y); c.closePath(); c.fill();
    c.restore();
  }
  for (const b of S.aliens.filter(b => b.fly).sort((a, b) => a.row - b.row)) drawAlienAt(c, b);
  for (const q of S.shots) {
    if (q.type === 'spit') drawSpit(c, q);
    else if (q.type === 'bee') drawBee(c, q.x, q.y, 0.9, q.t, q.vx >= 0 ? 1 : -1);
  }
  for (const p of S.parts) {
    c.globalAlpha = Math.min(1, p.life / p.max * 1.5) * (p.puff ? 0.8 : 1);
    ell(c, p.x, p.y, p.r, p.r, p.color, p.puff ? 0 : 2);
  }
  c.globalAlpha = 1;

  if (S.L.fog) { drawFog(c); c.setTransform(d * v.s, 0, 0, d * v.s, d * (v.ox + sx * v.s), d * (v.oy + sy * v.s)); }
  if (set === 'night') { drawNight(c); c.setTransform(d * v.s, 0, 0, d * v.s, d * (v.ox + sx * v.s), d * (v.oy + sy * v.s)); }
  if (set === 'storm') { c.fillStyle = 'rgba(30,40,60,.12)'; c.fillRect(v.l, v.t, v.r - v.l, v.b - v.t); drawRain(c); }

  for (const e of S.eggs) {
    if (e.state === 'rest') { c.fillStyle = `rgba(30,60,20,${0.22 * e.a})`; c.beginPath(); c.ellipse(e.x, e.y + 22, 14, 4, 0, 0, TAU); c.fill(); }
    drawEgg(c, e, e.state === 'fly' ? 0.85 : 1);
  }
  c.font = '400 30px "Lilita One", sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round';
  for (const t of S.texts) {
    c.globalAlpha = Math.min(1, t.life * 2);
    c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(t.txt, t.x, t.y); c.fillStyle = t.col || '#ffd84a'; c.fillText(t.txt, t.x, t.y);
  }
  c.globalAlpha = 1;
  if (S.flash > 0) {   // lightning flash
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(255,255,240,${S.flash * 0.6})`; c.fillRect(0, 0, cv.width, cv.height);
  }
}

// ---------- sizing and the frame loop
function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  layoutHud();
  const wv = $('wave');
  const trayB = Math.max($('tray').getBoundingClientRect().bottom, wv.classList.contains('low') ? wv.getBoundingClientRect().bottom : 0) + 8;
  const s = Math.min(w / W, h / H, (h - trayB) / (H - BY));
  let oy = (h - H * s) / 2;
  if (oy + BY * s < trayB) oy = trayB - BY * s;
  const ox = (w - W * s) / 2;
  Object.assign(view, { s, ox, oy, w, h, dpr: d, l: -ox / s, r: (w - ox) / s, t: -oy / s, b: (h - oy) / s });
  renderBg();
}
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  if (mode !== 'paused') for (let i = 0; i < SPEED; i++) { update(dt); if (mode === 'over' && S.result && i > 0) break; }
  render();
  if (mode === 'play') syncUi();
  requestAnimationFrame(frame);
}

paint($('eggPic'), c => { c.translate(36, 42); c.scale(1.9, 1.9); drawEggPlain(c); });

// test hook, only with ?speed=
if (SPEED !== 1) window.bva = {
  get S() { return S; }, get mode() { return mode; }, place, collect, start, openPick, openLevels, finish, LEVELS, KINDS, FOES, prog,
  spawn: (type, row, x = BR - 40, extra) => { const b = makeAlien(type, row, x, extra); S.aliens.push(b); return b; },
  unit: (kind, c, r) => { const u = addUnit(S, kind, c, r); u.born = 1; return u; },
  step: sec => { for (let i = 0; i < sec * 60 && mode === 'play'; i++) update(1 / 60); },   // run the game without waiting on frames
  drawHen, drawPorcupine, drawAlien,
};
drawMute();
home();
resize();
addEventListener('resize', resize);
if (document.fonts) document.fonts.ready.then(resize);
requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
})();
