// Oak & Ivory — the board, the turn flow, the screens. The rules and bots are in engine.js.
{
'use strict';
const E = Engine;
const $ = s => document.querySelector(s);
const app = $('#app'), wrap = $('#boardWrap'), cv = $('#cv'), ctx = cv.getContext('2d');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sleep = ms => new Promise(r => setTimeout(r, ms * SPEED));
let SPEED = 1;

// ---------------- saved data ----------------
const KEY = 'oak-and-ivory-v1';
const LVLS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
const LNAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
const LDESC = {
  easy: 'Relaxed and forgiving. Leaves blots, misses hits and often picks a so-so play.',
  medium: 'Plays sensible moves: makes points, hits when it pays, but slips now and then.',
  hard: 'Weighs every legal play for structure, safety and the race. Rarely gives gifts.',
  elite: 'Looks one roll ahead at all 21 replies you could throw before it moves. Tough.',
  adaptive: ''
};
const LCOL = { easy: '#6cc070', medium: '#5aa9e6', hard: '#f0a443', elite: '#e2555a', adaptive: '#3cc7a6' };
let S = { set: { sound: true, hints: true, auto: false, nums: true }, mode: 'bot', level: 'medium', matchTo: 3,
  st: { easy: [0, 0], medium: [0, 0], hard: [0, 0], elite: [0, 0], adaptive: [0, 0], pvp: [0, 0] }, skill: 0.35, ag: 0, game: null };
try { const sv = JSON.parse(localStorage.getItem(KEY)); if (sv && sv.set) { S = Object.assign(S, sv); S.st = Object.assign({ easy: [0, 0], medium: [0, 0], hard: [0, 0], elite: [0, 0], adaptive: [0, 0], pvp: [0, 0] }, sv.st || {}); } } catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const lv10 = s => 1 + Math.round(clamp(s, 0, 1) * 9);

// ---------------- site telemetry ----------------
// A bot level is a site level (1 Easy to 5 Adaptive). A try starts at the first roll or move of a match against a bot,
// and ends when the match is won or lost. Two-player matches are not reported.
let told = false;
const levelId = () => LVLS.indexOf(game.level) + 1;
function report() { if (!told && game && game.mode === 'bot') { told = true; GS.level(levelId()); } }
/** One star for the first match won against a bot, two after three wins, three after ten. */
const starsOf = wins => wins >= 10 ? 3 : wins >= 3 ? 2 : 1;

// ---------------- sound ----------------
const Snd = {
  ac: null, nb: null,
  ensure() {
    if (!S.set.sound) return null;
    try {
      if (!this.ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
        this.ac = new AC(); this.out = this.ac.createGain(); this.out.gain.value = .9;
        const comp = this.ac.createDynamicsCompressor(); this.out.connect(comp); comp.connect(this.ac.destination);
        const n = this.ac.sampleRate * .5, b = this.ac.createBuffer(1, n, this.ac.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        this.nb = b;
      }
      if (this.ac.state === 'suspended') this.ac.resume();
      return this.ac;
    } catch (e) { return null; }
  },
  noise(t, dur, f, q, g, type) {
    const a = this.ac, s = a.createBufferSource(), fl = a.createBiquadFilter(), gn = a.createGain();
    s.buffer = this.nb; fl.type = type || 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
    gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(fl); fl.connect(gn); gn.connect(this.out); s.start(t, Math.random() * .3); s.stop(t + dur + .02);
  },
  tone(t, f, dur, g, type, f2) {
    const a = this.ac, o = a.createOscillator(), gn = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(g, t + .008); gn.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(gn); gn.connect(this.out); o.start(t); o.stop(t + dur + .02);
  },
  clack(k = 1, dt = 0) { const a = this.ensure(); if (!a) return; const t = a.currentTime + dt;
    this.noise(t, .045, 1900 + Math.random() * 500, 2.2, .55 * k); this.noise(t, .02, 4200, 1.5, .25 * k);
    this.tone(t, 240 + Math.random() * 30, .09, .32 * k, 'triangle', 110); },
  hit() { const a = this.ensure(); if (!a) return; const t = a.currentTime;
    this.clack(1.5); this.tone(t + .01, 120, .22, .45, 'sine', 55); this.noise(t + .02, .12, 900, 1, .25); },
  dice(n = 7) { const a = this.ensure(); if (!a) return; const t = a.currentTime;
    for (let i = 0; i < n; i++) { const dt = i * .05 + Math.random() * .03; this.noise(t + dt, .03, 2600 + Math.random() * 2400, 3, .32 + Math.random() * .2); }
    this.noise(t + n * .05 + .06, .05, 1700, 2, .5); this.tone(t + n * .05 + .06, 300, .07, .18, 'triangle', 160); },
  off() { const a = this.ensure(); if (!a) return; const t = a.currentTime;
    this.noise(t, .22, 1200, .7, .22, 'highpass'); this.tone(t + .05, 660, .16, .12, 'sine', 990); this.clack(.6, .12); },
  tick() { const a = this.ensure(); if (!a) return; this.noise(a.currentTime, .02, 3200, 4, .22); },
  chime(notes, gap = .11, g = .2) { const a = this.ensure(); if (!a) return; const t = a.currentTime;
    notes.forEach((f, i) => { this.tone(t + i * gap, f, .55, g, 'sine'); this.tone(t + i * gap, f * 2, .3, g * .25, 'sine'); }); },
  win() { this.chime([523.3, 659.3, 784, 1046.5, 1318.5], .1, .2); },
  lose() { this.chime([392, 349.2, 311.1, 261.6], .16, .14); },
  turn() { this.chime([784, 1046.5], .07, .07); }
};

// ---------------- wood textures & sprites ----------------
function srand(seed) { let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function woodTex(w, h, c1, c2, c3, grain, vertical, seed, dens = .22) {
  const c = document.createElement('canvas'); c.width = Math.max(2, w | 0); c.height = Math.max(2, h | 0);
  const x = c.getContext('2d'), R = srand(seed);
  const g = vertical ? x.createLinearGradient(0, 0, c.width, 0) : x.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, c1); g.addColorStop(.35, c2); g.addColorStop(.7, c3); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  const span = vertical ? c.width : c.height, len = vertical ? c.height : c.width;
  // broad soft bands of figure
  for (let i = 0; i < span / 18; i++) {
    const p = R() * span, wdt = 6 + R() * 26;
    x.fillStyle = (R() < .5 ? 'rgba(255,235,200,' : 'rgba(40,15,0,') + (0.03 + R() * .05) + ')';
    if (vertical) x.fillRect(p, 0, wdt, len); else x.fillRect(0, p, len, wdt);
  }
  const n = span * dens;
  for (let i = 0; i < n; i++) {
    const p = R() * span, amp = .6 + R() * 3.2, f = .002 + R() * .012, ph = R() * 6.3, f2 = f * (2 + R() * 2), ph2 = R() * 6.3;
    x.beginPath();
    for (let t = -4; t <= len + 6; t += 6) {
      const o = Math.sin(t * f + ph) * amp + Math.sin(t * f2 + ph2) * amp * .45;
      if (vertical) (t < 0 ? x.moveTo(p + o, t) : x.lineTo(p + o, t)); else (t < 0 ? x.moveTo(t, p + o) : x.lineTo(t, p + o));
    }
    x.strokeStyle = grain.replace('A', (0.03 + R() * .13).toFixed(3)); x.lineWidth = .4 + R() * 1.6; x.stroke();
  }
  // pores
  for (let i = 0; i < span * len / 900; i++) {
    const a = R() * span, b = R() * len;
    x.fillStyle = grain.replace('A', (0.05 + R() * .08).toFixed(3));
    if (vertical) x.fillRect(a, b, .8, 2 + R() * 5); else x.fillRect(b, a, 2 + R() * 5, .8);
  }
  return c;
}
function checkerSprite(d, side) {
  const pad = Math.ceil(d * .22), c = document.createElement('canvas'), sz = Math.ceil(d + pad * 2);
  c.width = sz; c.height = sz; const x = c.getContext('2d'), r = d / 2, cx = sz / 2, cy = sz / 2;
  const iv = side === 0;
  x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = d * .13; x.shadowOffsetY = d * .07; x.shadowOffsetX = d * .02;
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = iv ? '#d9ccb0' : '#141414'; x.fill(); x.restore();
  let g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  if (iv) { g.addColorStop(0, '#fffdf7'); g.addColorStop(.5, '#efe5cf'); g.addColorStop(1, '#c8b995'); }
  else { g.addColorStop(0, '#5b5b5b'); g.addColorStop(.45, '#262626'); g.addColorStop(1, '#070707'); }
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = g; x.fill();
  // rim edge line
  x.beginPath(); x.arc(cx, cy, r - .5, 0, 7); x.strokeStyle = iv ? 'rgba(120,100,60,.35)' : 'rgba(0,0,0,.7)'; x.lineWidth = 1; x.stroke();
  // inner dished face
  const ri = r * .72;
  g = x.createLinearGradient(cx - ri, cy - ri, cx + ri, cy + ri);
  if (iv) { g.addColorStop(0, '#e2d6bc'); g.addColorStop(.55, '#f4ecdb'); g.addColorStop(1, '#fffaf0'); }
  else { g.addColorStop(0, '#0d0d0d'); g.addColorStop(.6, '#1d1d1d'); g.addColorStop(1, '#333'); }
  x.beginPath(); x.arc(cx, cy, ri, 0, 7); x.fillStyle = g; x.fill();
  x.beginPath(); x.arc(cx, cy, ri, 0, 7); x.lineWidth = Math.max(1, d * .025);
  x.strokeStyle = iv ? 'rgba(110,90,55,.28)' : 'rgba(255,255,255,.1)'; x.stroke();
  x.beginPath(); x.arc(cx, cy, ri * .55, 0, 7); x.strokeStyle = iv ? 'rgba(110,90,55,.10)' : 'rgba(255,255,255,.04)'; x.stroke();
  // gloss
  g = x.createRadialGradient(cx - r * .35, cy - r * .45, 0, cx - r * .35, cy - r * .45, r * .9);
  g.addColorStop(0, iv ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = g; x.fill();
  return { c, pad };
}
function sliceSprite(w, h, side) {
  const c = document.createElement('canvas'); c.width = Math.ceil(w + 4); c.height = Math.ceil(h + 4); const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 2, 0, h + 2);
  if (side === 0) { g.addColorStop(0, '#fffaf0'); g.addColorStop(.5, '#e8dcc2'); g.addColorStop(1, '#bfae8a'); }
  else { g.addColorStop(0, '#555'); g.addColorStop(.5, '#222'); g.addColorStop(1, '#050505'); }
  rr(x, 2, 2, w, h, h / 2); x.fillStyle = g; x.fill();
  x.strokeStyle = side === 0 ? 'rgba(90,70,40,.35)' : 'rgba(0,0,0,.8)'; x.lineWidth = 1; x.stroke();
  return c;
}
function rr(x, X, Y, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

// ---------------- geometry ----------------
let G = null, DPR = 1, BG = null, SPR = null, SLICE = null, ROT = false, SW = 0, SH = 0;
// logical board point -> screen, and back
const toScreen = (x, y) => ROT ? [SW - y, x] : [x, y];
const toBoard = (x, y) => ROT ? [y, SW - x] : [x, y];
function layout() {
  const vw = innerWidth, vh = innerHeight;
  const side = vw / vh > 1.42 && vw >= 640;
  app.className = side ? 'side' : 'stack';
  const r = wrap.getBoundingClientRect();
  DPR = Math.min(2.5, window.devicePixelRatio || 1);
  cv.width = Math.round(r.width * DPR); cv.height = Math.round(r.height * DPR);
  // tall screens: turn the board a quarter turn so checkers can be larger
  ROT = r.height > r.width * 1.12; SW = r.width; SH = r.height;
  const W = ROT ? r.height : r.width, H = ROT ? r.width : r.height;
  const F = .42, B = 1.1, T = 1.25, Wu = 12 + 3 * F + B + T, Hmin = 11.6;
  const U = Math.min(W / Wu, H / Hmin, 78);
  const bw = Wu * U, fH = Math.min(H - 2 * F * U, 13.4 * U), bh = fH + 2 * F * U;
  const x0 = (W - bw) / 2, y0 = (H - bh) / 2;
  const cd = U * .94, L = Math.min(5.7 * U, (fH - 1.3 * U) / 2);
  G = { W, H, U, F: F * U, cd, L, x0, y0, bw, bh,
    fy: y0 + F * U, fh: fH,
    xL: x0 + F * U, xBar: x0 + F * U + 6 * U, xR: x0 + F * U + 6 * U + B * U, barW: B * U,
    xT: x0 + F * U + 12 * U + B * U + F * U, tW: T * U };
  G.midY = G.fy + G.fh / 2; G.fieldR = G.xR + 6 * U;
  buildStatic();
  placeRoll(); draw(true);
}
function colX(n) { const U = G.U; if (n <= 6) return G.xR + (6 - n + .5) * U; if (n <= 12) return G.xL + (12 - n + .5) * U; if (n <= 18) return G.xL + (n - 13 + .5) * U; return G.xR + (n - 19 + .5) * U; }
function slotXY(n, k, count) {
  const cd = G.cd, L = G.L, top = n >= 13, fit = Math.floor(L / cd + .001);
  const step = count <= fit ? cd : Math.max(cd * .22, (L - cd) / (count - 1));
  const y = top ? G.fy + cd / 2 + k * step : G.fy + G.fh - cd / 2 - k * step;
  return [colX(n), y];
}
function barXY(side, k, count) {
  const cd = G.cd, avail = G.fh / 2 - cd * .8, step = Math.min(cd * .9, count > 1 ? (avail - cd) / (count - 1) : cd);
  const x = G.xBar + G.barW / 2, y = side === 0 ? G.midY - cd * .75 - k * step : G.midY + cd * .75 + k * step;
  return [x, y];
}
function trayXY(side, k) {
  const h = G.cd * .3, x = G.xT + G.tW / 2;
  return side === 0 ? [x, G.fy + G.fh - G.cd * .25 - h / 2 - k * h] : [x, G.fy + G.cd * .25 + h / 2 + k * h];
}
// board numbering (from Ivory's side) for side s's own index i
const bn = (s, i) => s === 0 ? i : 25 - i;
function stackXY(s, i, k, count) {
  if (i === 25) return barXY(s, k, count);
  if (i === 0) return trayXY(s, k);
  return slotXY(bn(s, i), k, count);
}

function buildStatic() {
  const d = DPR, c = document.createElement('canvas'); c.width = Math.round(G.W * d); c.height = Math.round(G.H * d);
  const x = c.getContext('2d'); x.scale(d, d);
  const { x0, y0, bw, bh, U, F } = G;
  // table shadow
  x.save(); x.shadowColor = 'rgba(0,0,0,.65)'; x.shadowBlur = U * 1.2; x.shadowOffsetY = U * .5;
  rr(x, x0, y0, bw, bh, U * .45); x.fillStyle = '#2a1307'; x.fill(); x.restore();
  // frame wood
  const frame = woodTex(bw * d, bh * d, '#4a210d', '#5b2a12', '#43200d', 'rgba(20,6,0,A)', false, 7, .12);
  x.save(); rr(x, x0, y0, bw, bh, U * .45); x.clip(); x.drawImage(frame, x0, y0, bw, bh);
  let g = x.createLinearGradient(0, y0, 0, y0 + bh); g.addColorStop(0, 'rgba(255,220,170,.10)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.25)');
  x.fillStyle = g; x.fillRect(x0, y0, bw, bh); x.restore();
  x.save(); rr(x, x0 + 1, y0 + 1, bw - 2, bh - 2, U * .44); x.strokeStyle = 'rgba(255,215,160,.18)'; x.lineWidth = 1.5; x.stroke(); x.restore();
  // fields
  const field = woodTex(6 * U * d, G.fh * d, '#5e2a12', '#6b3118', '#552511', 'rgba(25,8,0,A)', true, 11, .3);
  const field2 = woodTex(6 * U * d, G.fh * d, '#5a2811', '#6a3017', '#582712', 'rgba(25,8,0,A)', true, 23, .3);
  const light = woodTex(U * 1.3 * d, G.L * 1.1 * d, '#f0c086', '#e5b074', '#d99d5c', 'rgba(120,64,20,A)', true, 31, .35);
  const light2 = woodTex(U * 1.3 * d, G.L * 1.1 * d, '#ecb97c', '#f2c690', '#dca160', 'rgba(120,64,20,A)', true, 37, .35);
  const dark = woodTex(U * 1.3 * d, G.L * 1.1 * d, '#a9491d', '#9a3f18', '#843214', 'rgba(50,12,0,A)', true, 41, .35);
  const dark2 = woodTex(U * 1.3 * d, G.L * 1.1 * d, '#9c4019', '#ad4d20', '#8a3515', 'rgba(50,12,0,A)', true, 43, .35);
  [[G.xL, field], [G.xR, field2]].forEach(([fx, tex]) => {
    x.drawImage(tex, fx, G.fy, 6 * U, G.fh);
    const lg = x.createRadialGradient(fx + 2 * U, G.fy + G.fh * .2, U, fx + 3 * U, G.midY, 7 * U);
    lg.addColorStop(0, 'rgba(255,190,120,.10)'); lg.addColorStop(1, 'rgba(0,0,0,.18)');
    x.fillStyle = lg; x.fillRect(fx, G.fy, 6 * U, G.fh);
  });
  // points
  for (let n = 1; n <= 24; n++) {
    const cx = colX(n), top = n >= 13, isLight = n % 2 === (top ? 1 : 0);
    const bx = cx - U * .47, wdt = U * .94, by = top ? G.fy : G.fy + G.fh, ty = top ? G.fy + G.L : G.fy + G.fh - G.L;
    const path = () => { x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + wdt, by); x.lineTo(cx + U * .03, ty + (top ? -U * .06 : U * .06)); x.quadraticCurveTo(cx, ty, cx - U * .03, ty + (top ? -U * .06 : U * .06)); x.closePath(); };
    x.save(); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = U * .25; x.shadowOffsetX = U * .05; x.shadowOffsetY = top ? U * .07 : -U * .02;
    path(); x.fillStyle = isLight ? '#d9a061' : '#8f3a17'; x.fill(); x.restore();
    x.save(); path(); x.clip();
    const tex = isLight ? (n % 4 < 2 ? light : light2) : (n % 4 < 2 ? dark : dark2);
    const off = ((n * 37) % 11) / 11 * U * .3;
    x.drawImage(tex, bx - off, top ? G.fy : G.fy + G.fh - G.L * 1.1, U * 1.3, G.L * 1.1);
    g = x.createLinearGradient(0, by, 0, ty); g.addColorStop(0, 'rgba(255,240,210,.10)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,10,0,.25)');
    x.fillStyle = g; x.fillRect(bx, Math.min(by, ty) - 2, wdt, G.L + 4);
    g = x.createLinearGradient(bx, 0, bx + wdt, 0); g.addColorStop(0, 'rgba(255,240,210,.14)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)');
    x.fillStyle = g; x.fillRect(bx, Math.min(by, ty) - 2, wdt, G.L + 4);
    x.restore();
  }
  // inner shadows on fields
  [[G.xL], [G.xR]].forEach(([fx]) => {
    x.save(); x.beginPath(); x.rect(fx, G.fy, 6 * U, G.fh); x.clip();
    x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = U * .45; x.lineWidth = U * .4; x.strokeStyle = '#000';
    x.strokeRect(fx - U * .2, G.fy - U * .2, 6 * U + U * .4, G.fh + U * .4); x.restore();
  });
  // bar
  const barTex = woodTex(G.barW * d, G.fh * d, '#4c220e', '#5d2a12', '#46200d', 'rgba(20,6,0,A)', true, 53, .25);
  x.drawImage(barTex, G.xBar, G.fy, G.barW, G.fh);
  g = x.createLinearGradient(G.xBar, 0, G.xBar + G.barW, 0);
  g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.12, 'rgba(255,210,150,.10)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(.88, 'rgba(255,210,150,.06)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
  x.fillStyle = g; x.fillRect(G.xBar, G.fy, G.barW, G.fh);
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(G.xBar + G.barW / 2 - .75, G.fy, 1.5, G.fh);
  // brass hinges
  [G.fy + G.fh * .14, G.fy + G.fh * .86].forEach(hy => {
    const hw = G.barW * .5, hh = U * .9, hx = G.xBar + G.barW / 2 - hw / 2;
    g = x.createLinearGradient(hx, 0, hx + hw, 0); g.addColorStop(0, '#8a6427'); g.addColorStop(.45, '#e7c77a'); g.addColorStop(.55, '#c9a253'); g.addColorStop(1, '#7a5520');
    x.save(); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 4; x.shadowOffsetY = 2; rr(x, hx, hy - hh / 2, hw, hh, 3); x.fillStyle = g; x.fill(); x.restore();
    x.fillStyle = 'rgba(60,35,5,.7)'; [-.3, .3].forEach(o => { x.beginPath(); x.arc(G.xBar + G.barW / 2, hy + o * hh, Math.max(1.2, U * .05), 0, 7); x.fill(); });
  });
  // tray
  x.save(); rr(x, G.xT, G.fy, G.tW, G.fh, U * .2); x.clip();
  x.fillStyle = '#2a1208'; x.fillRect(G.xT, G.fy, G.tW, G.fh);
  const trayTex = woodTex(G.tW * d, G.fh * d, '#3a190a', '#44200d', '#341609', 'rgba(10,3,0,A)', true, 61, .25);
  x.globalAlpha = .9; x.drawImage(trayTex, G.xT, G.fy, G.tW, G.fh); x.globalAlpha = 1;
  x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = U * .4; x.lineWidth = U * .4; x.strokeStyle = '#000';
  x.strokeRect(G.xT - U * .2, G.fy - U * .2, G.tW + U * .4, G.fh + U * .4); x.restore();
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(G.xT, G.midY - U * .06, G.tW, U * .12);
  x.fillStyle = 'rgba(255,210,150,.10)'; x.fillRect(G.xT, G.midY + U * .06, G.tW, 1);
  BG = c;
  SPR = [checkerSprite(G.cd * d, 0), checkerSprite(G.cd * d, 1)];
  SLICE = [sliceSprite(G.tW * .78 * d, G.cd * .3 * d * .86, 0), sliceSprite(G.tW * .78 * d, G.cd * .3 * d * .86, 1)];
}

// ---------------- game state ----------------
let game = null;          // persisted match/game state
let gm = null, finals = null, allowed = [], sel = null, dests = null, hintPath = null;
let GEN = 0, busy = false, adj = [new Array(26).fill(0), new Array(26).fill(0)], flyers = [], drag = null, diceAnim = null, lastHover = null;
const isHuman = s => game && (game.mode === 'pvp' || s === 0);
function displayCount(s, i) { return game.pos[s][i] + adj[s][i]; }

function newMatch(mode, level, matchTo) {
  game = { mode, level, matchTo, score: [0, 0], gameNo: 0, pos: null, phase: 'opening', side: null, dice: null, dl: [], rem: [], hist: [], start: null, last: null, regrets: [] };
  S.mode = mode; S.level = level; S.matchTo = matchTo;
  told = false;
  newGame();
}
function newGame() {
  game.gameNo++; game.pos = E.initialPos(); game.phase = 'opening'; game.side = null; game.dice = null; game.dl = []; game.rem = [];
  game.hist = []; game.start = null; game.last = null; game.regrets = []; game.result = null; game.opening = null;
  gm = null; allowed = []; sel = null; dests = null; hintPath = null;
  S.game = game; persist(); refresh();
}
function save() { S.game = game; persist(); }

// ---------------- turn flow ----------------
async function rollPressed() {
  if (busy || !game) return;
  Snd.ensure(); report();
  if (game.phase === 'opening') return openingRoll();
  if (game.phase === 'roll' && isHuman(game.side)) { const g0 = GEN; busy = true; refresh(); const d = E.roll(); await animateDice(game.side, d); if (g0 !== GEN) return; busy = false; startTurn(game.side, d); }
}
async function openingRoll() {
  const g0 = GEN;
  busy = true; game.opening = null; refresh();
  let a, b;
  a = 1 + (Math.random() * 6 | 0); b = 1 + (Math.random() * 6 | 0);
  await animateDice('open', [a, b]);
  if (g0 !== GEN) return;
  game.opening = [a, b];
  if (a === b) { toast('Both rolled ' + a + '. Roll again'); busy = false; refresh(); return; }
  const first = a > b ? 0 : 1;
  toast(first === 0 ? (game.mode === 'pvp' ? 'Ivory moves first' : 'You move first') : (game.mode === 'pvp' ? 'Ebony moves first' : 'Bot moves first'));
  await sleep(900);
  if (g0 !== GEN) return;
  busy = false; game.opening = null;
  startTurn(first, [a, b]);
}
function startTurn(side, dice) {
  game.side = side; game.dice = dice; game.phase = 'move';
  game.dl = (dice[0] === dice[1] ? [dice[0], dice[0], dice[0], dice[0]] : [Math.max(...dice), Math.min(...dice)]).map(v => ({ v, used: false }));
  game.rem = E.diceList(dice); game.start = E.clone(game.pos); game.hist = [];
  gm = E.genMoves(game.pos, side, dice); finals = E.finalSet(gm);
  sel = null; dests = null; hintPath = null;
  if (gm.max === 0) {
    game.phase = 'nomove'; refresh();
    toast(isHuman(side) && game.mode !== 'pvp' ? 'No legal moves for you' : 'No legal moves');
    const g0 = GEN; setTimeout(() => { if (g0 === GEN) endTurn(); }, 1500 * SPEED);
    return;
  }
  if (!isHuman(side)) { botTurn(); return; }
  calcAllowed(); refresh();
}
function calcAllowed() {
  allowed = E.allowedSteps(game.pos, game.side, game.rem, finals);
  if (!allowed.length) {
    game.phase = 'confirm';
    if (S.set.auto) setTimeout(() => { if (game && game.phase === 'confirm' && !busy) endTurn(); }, 500 * SPEED);
  } else game.phase = 'move';
}
function useDie(v) { const d = game.dl.find(x => !x.used && x.v === v); if (d) d.used = true; game.rem.splice(game.rem.indexOf(v), 1); }
async function doPath(path, fast, startXY) {
  const g0 = GEN;
  busy = true; sel = null; dests = null; hintPath = null; refresh();
  for (let i = 0; i < path.length; i++) {
    const st = path[i];
    game.hist.push({ pos: E.clone(game.pos), dl: game.dl.map(x => ({ ...x })), rem: game.rem.slice() });
    await animateStep(game.side, st.from, st.to, fast || i > 0, i === 0 ? startXY : null);
    if (g0 !== GEN) return;
    useDie(st.die);
  }
  busy = false;
  calcAllowed(); refresh();
}
function undo() {
  if (busy || !game.hist.length || !isHuman(game.side)) return;
  const h = game.hist.pop(); game.pos = h.pos; game.dl = h.dl; game.rem = h.rem;
  sel = null; dests = null; hintPath = null; Snd.tick(); calcAllowed(); refresh();
}
function endTurn() {
  if (!game || busy) return;
  if (game.phase !== 'confirm' && game.phase !== 'nomove' && game.phase !== 'botdone') return;
  const side = game.side;
  // read the player's level for the adaptive bot
  if (game.mode === 'bot' && side === 0 && gm && gm.moves.length > 1) {
    const r = E.regret(game.start, 0, game.dice, E.key(game.pos)); if (r != null) game.regrets.push(r);
  }
  if (game.dice && game.start) {
    game.last = { side, from: [], to: [] };
    for (let i = 1; i <= 25; i++) { const dlt = game.pos[side][i] - game.start[side][i]; if (dlt < 0) game.last.from.push(i); if (dlt > 0) game.last.to.push(i); }
  }
  const res = E.result(game.pos);
  game.dice = null; game.dl = []; game.hist = []; allowed = []; sel = null; dests = null; hintPath = null;
  if (res) return gameOver(res);
  game.side = 1 - side; game.phase = 'roll';
  save(); refresh();
  if (!isHuman(game.side)) { const g0 = GEN; setTimeout(() => { if (g0 === GEN) botRoll(); }, 450 * SPEED); }
  else if (game.mode === 'pvp') Snd.turn();
}
async function botRoll() {
  if (!game || game.phase !== 'roll' || isHuman(game.side)) return;
  const g0 = GEN; busy = true; refresh();
  const d = E.roll(); await animateDice(game.side, d); if (g0 !== GEN) return; busy = false;
  startTurn(game.side, d);
}
function adaptiveSkill() {
  let s = S.skill;
  if (game.regrets.length >= 4) { const avg = game.regrets.reduce((a, b) => a + b, 0) / game.regrets.length; s = clamp(s + clamp((3 - avg) / 40, -.1, .1), 0, 1); }
  return s;
}
async function botTurn() {
  const g0 = GEN;
  busy = true; game.phase = 'bot'; refresh();
  await sleep(350); if (g0 !== GEN) return;
  const t0 = performance.now();
  const m = E.chooseMove(game.pos, game.side, game.dice, game.level, Math.random, { skill: adaptiveSkill() });
  const wait = 380 - (performance.now() - t0); if (wait > 0) await sleep(wait);
  if (g0 !== GEN) return;
  for (const st of m.steps) {
    game.hist.push({ pos: E.clone(game.pos) });
    await animateStep(game.side, st.from, st.to);
    if (g0 !== GEN) return;
    useDie(st.die); refresh();
    await sleep(140); if (g0 !== GEN) return;
  }
  await sleep(320); if (g0 !== GEN) return;
  busy = false; game.phase = 'botdone'; endTurn();
}
function gameOver(res) {
  game.phase = 'over'; game.result = res; game.score[res.winner] += res.points;
  const matchOver = game.score[res.winner] >= game.matchTo;
  let skillMsg = '';
  if (matchOver) {
    game.phase = 'matchover';
    const key = game.mode === 'pvp' ? 'pvp' : game.level;
    S.st[key][res.winner === 0 ? 0 : 1]++;
    if (game.mode === 'bot') {
      report();
      if (res.winner === 0) GS.win(starsOf(S.st[game.level][0]), { moves: game.gameNo });
      else GS.fail('lost');
    }
  }
  if (game.mode === 'bot' && game.level === 'adaptive') {
    const before = S.skill, avg = game.regrets.length ? game.regrets.reduce((a, b) => a + b, 0) / game.regrets.length : 4;
    let dd = (res.winner === 0 ? .07 : -.06) * (res.points > 1 ? 1.4 : 1) + clamp((3.5 - avg) / 50, -.05, .05);
    S.skill = clamp(before + dd, .02, 1); S.ag++;
    skillMsg = `The Adaptive bot ${S.skill >= before ? 'stepped up' : 'eased off'} to level ${lv10(S.skill)} of 10.`;
  }
  game.skillMsg = skillMsg; save(); refresh();
  const humanWon = game.mode === 'pvp' || res.winner === 0;
  if (humanWon) { Snd.win(); confetti(res.winner === 0 ? ['#fff4dd', '#f2b65a', '#e38a2c', '#ffffff'] : ['#222', '#f2b65a', '#888', '#e38a2c']); } else Snd.lose();
  setTimeout(() => showOver(), 900 * SPEED);
}

// ---------------- hint ----------------
function computeHint() {
  if (!isHuman(game.side) || game.phase !== 'move') return null;
  // legal finals still reachable from here, ranked by the strongest bot's judgement
  const cands = gm.moves.filter(m => { const f = {}; f[m.key] = 1; return E.allowedSteps(game.pos, game.side, game.rem, f).length || E.key(game.pos) === m.key; });
  if (!cands.length) return null;
  let sc = cands.map(m => ({ m, v: E.evaluate(m.pos, game.side) })).sort((a, b) => b.v - a.v);
  let best = sc[0].m;
  if (sc.length > 1 && sc[0].v < 5000) {
    let bv = -Infinity;
    for (const c of sc.slice(0, 6)) { const v = E.ply2 ? E.ply2(c.m.pos, game.side) : c.v; if (v > bv) { bv = v; best = c.m; } }
  }
  const f = {}; f[best.key] = 1; const path = []; let p = E.clone(game.pos), rem = game.rem.slice();
  for (let i = 0; i < 4; i++) { const al = E.allowedSteps(p, game.side, rem, f); if (!al.length) break; const st = al[0]; path.push(st); E.apply(p, game.side, st.from, st.to); rem.splice(rem.indexOf(st.die), 1); }
  return path;
}

// destinations for one checker, following chains of its own moves
function destsFor(from) {
  const res = new Map(), side = game.side;
  const q = [{ p: E.clone(game.pos), rem: game.rem.slice(), cur: from, path: [] }];
  while (q.length) {
    const nd = q.shift();
    const al = E.allowedSteps(nd.p, side, nd.rem, finals).filter(s => s.from === nd.cur);
    for (const st of al) {
      const path = nd.path.concat([st]), old = res.get(st.to);
      if (!old || old.length > path.length || (old.length === path.length && st.to === 0 && path[path.length - 1].die < old[old.length - 1].die)) res.set(st.to, path);
      if (st.to > 0) { const p2 = E.clone(nd.p); E.apply(p2, side, st.from, st.to); const r2 = nd.rem.slice(); r2.splice(r2.indexOf(st.die), 1); q.push({ p: p2, rem: r2, cur: st.to, path }); }
    }
  }
  return res;
}

// ---------------- animation ----------------
function flyTo(f) { return new Promise(res => { f.res = res; f.t0 = performance.now(); flyers.push(f); }); }
async function animateStep(side, from, to, fast, startXY) {
  const pos = game.pos, o = 1 - side, g0 = GEN;
  const cnt = pos[side][from] + adj[side][from];
  const a = startXY || stackXY(side, from, cnt - 1, pos[side][from]);
  const hit = E.apply(pos, side, from, to);
  // keep the moving checker hidden at its target until it lands; keep a hit blot on its point
  adj[side][to]--;
  if (hit) { adj[o][25 - to]++; adj[o][25]--; }
  const tc = pos[side][to];
  const b = to === 0 ? trayXY(side, tc - 1) : stackXY(side, to, tc - 1, tc);
  const dist = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dur = fast ? 160 : clamp(230 + dist * .35, 260, 520);
  await flyTo({ side, a, b, dur: dur * SPEED, arc: startXY ? 0 : Math.min(G.U * 1.6, dist * .25), slice: to === 0 });
  if (g0 !== GEN) return;
  adj[side][to]++;
  if (to === 0) Snd.off(); else Snd.clack(hit ? 1.2 : 1);
  if (hit) {
    adj[o][25 - to]--;
    const hp = slotXY(bn(side, to), 0, 1);
    const bc = pos[o][25];
    const bb = barXY(o, bc - 1, bc);
    Snd.hit(); shake = 1;
    await flyTo({ side: o, a: hp, b: bb, dur: 380 * SPEED, arc: G.U * 1.2 });
    if (g0 !== GEN) return;
    adj[o][25]++;
  }
}
let shake = 0;
function animateDice(side, vals) {
  Snd.dice();
  return new Promise(res => {
    const U = G.U, n = vals.length;
    const dice = vals.map((v, i) => {
      let cx, cy;
      if (side === 'open') { cx = i === 0 ? G.xR + 3 * U : G.xL + 3 * U; cy = G.midY; }
      else { const base = side === 0 ? G.xR + 3 * U : G.xL + 3 * U; cx = base + (i - (n - 1) / 2) * U * 1.55; cy = G.midY; }
      const fromX = side === 1 || (side === 'open' && i === 1) ? G.xL - U * .5 : G.fieldR + U * .5;
      return { v, fx: fromX, fy: G.midY + (Math.random() - .5) * U * 3, tx: cx, ty: cy, rot0: (Math.random() - .5) * 8, rot1: (Math.random() - .5) * .5, face: v };
    });
    diceAnim = { t0: performance.now(), dur: 720 * SPEED, dice, side, res };
  });
}

// ---------------- drawing ----------------
function drawChecker(side, x, y, scale = 1, alpha = 1) {
  const sp = SPR[side], s = sp.c.width / DPR * scale;
  ctx.globalAlpha = alpha; ctx.drawImage(sp.c, x - s / 2, y - s / 2, s, s); ctx.globalAlpha = 1;
}
function drawSlice(side, x, y) { const c = SLICE[side], w = c.width / DPR, h = c.height / DPR; ctx.drawImage(c, x - w / 2, y - h / 2, w, h); }
function drawDie(x, y, size, v, ang, alpha = 1, used = false) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = alpha;
  const s = size, r = s * .2;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = s * .22; ctx.shadowOffsetY = s * .1;
  rr(ctx, -s / 2, -s / 2, s, s, r); ctx.fillStyle = used ? '#bfb5a6' : '#efe9de'; ctx.fill();
  ctx.shadowColor = 'transparent';
  let g = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
  g.addColorStop(0, used ? '#d8d0c3' : '#ffffff'); g.addColorStop(.6, used ? '#c9c0b2' : '#f6f1e8'); g.addColorStop(1, used ? '#aaa092' : '#ddd4c4');
  rr(ctx, -s / 2, -s / 2, s, s, r); ctx.fillStyle = g; ctx.fill();
  rr(ctx, -s / 2 + s * .07, -s / 2 + s * .07, s * .86, s * .86, r * .8);
  g = ctx.createRadialGradient(-s * .15, -s * .2, 0, 0, 0, s * .7); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fill();
  rr(ctx, -s / 2, -s / 2, s, s, r); ctx.strokeStyle = 'rgba(80,60,40,.25)'; ctx.lineWidth = 1; ctx.stroke();
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
  const k = s * .26, pr = s * .085;
  P.forEach(([a, b]) => {
    const px = a * k, py = b * k;
    g = ctx.createRadialGradient(px - pr * .3, py - pr * .3, 0, px, py, pr);
    g.addColorStop(0, used ? '#4a4038' : '#3a3a3a'); g.addColorStop(1, used ? '#2a221c' : '#050505');
    ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); ctx.arc(px, py + pr * .25, pr, 0, Math.PI); ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = .8; ctx.stroke();
  });
  ctx.restore();
}
function glowRing(x, y, r, col, a) {
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.lineWidth = Math.max(2, G.U * .09); ctx.strokeStyle = col;
  ctx.shadowColor = col; ctx.shadowBlur = G.U * .4; ctx.stroke(); ctx.restore();
}
function destMarker(s, to, a) {
  const U = G.U;
  if (to === 0) {
    ctx.save(); ctx.globalAlpha = a; rr(ctx, G.xT + 2, s === 0 ? G.midY + 4 : G.fy + 2, G.tW - 4, G.fh / 2 - 6, U * .2);
    ctx.fillStyle = 'rgba(242,182,90,.18)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd283'; ctx.shadowColor = '#f2b65a'; ctx.shadowBlur = U * .5; ctx.stroke(); ctx.restore();
    return;
  }
  const n = bn(s, to), cnt = game.pos[s][to], top = n >= 13;
  const [x, y] = slotXY(n, cnt, cnt + 1);
  // tint the point
  ctx.save(); ctx.globalAlpha = .28 * a; const cx = colX(n), by = top ? G.fy : G.fy + G.fh, ty = top ? G.fy + G.L : G.fy + G.fh - G.L;
  ctx.beginPath(); ctx.moveTo(cx - U * .47, by); ctx.lineTo(cx + U * .47, by); ctx.lineTo(cx, ty); ctx.closePath(); ctx.fillStyle = '#ffd283'; ctx.fill(); ctx.restore();
  drawChecker(s, x, y, 1, .38 * a);
  glowRing(x, y, G.cd * .5, '#ffd283', .9 * a);
}
function draw() {
  if (!G || !BG) return;
  const now = performance.now();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  let sx = 0, sy = 0;
  if (shake > 0) { sx = (Math.random() - .5) * shake * G.U * .12; sy = (Math.random() - .5) * shake * G.U * .12; shake = Math.max(0, shake - .08); }
  ctx.setTransform(DPR, 0, 0, DPR, sx * DPR, sy * DPR);
  if (ROT) { ctx.translate(SW, 0); ctx.rotate(Math.PI / 2); }
  ctx.drawImage(BG, 0, 0, G.W, G.H);
  if (S.set.nums) {
    ctx.fillStyle = 'rgba(255,226,186,.5)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `800 ${Math.max(8, Math.min(13, G.F * .62))}px Nunito, system-ui, sans-serif`;
    for (let n = 1; n <= 24; n++) uprightText(String(n), colX(n), n >= 13 ? G.y0 + G.F / 2 : G.y0 + G.bh - G.F / 2);
  }
  if (!game) return;
  const pulse = .55 + .45 * Math.sin(now / 260);
  // last move marks
  if (game.last && (game.phase === 'roll' || game.phase === 'move' || game.phase === 'opening' || game.phase === 'confirm')) {
    const s = game.last.side;
    game.last.from.forEach(i => {
      if (i === 25 || i === 0) return; const n = bn(s, i), c = displayCount(s, i);
      const [x, y] = slotXY(n, c, c + 1);
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, G.cd * .42, 0, 7); ctx.setLineDash([4, 4]); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,226,186,.45)'; ctx.stroke(); ctx.restore();
    });
  }
  // checkers on points
  const selFrom = sel != null ? sel : null;
  for (let s = 0; s < 2; s++) {
    for (let i = 1; i <= 24; i++) {
      const c = displayCount(s, i); if (c <= 0) continue;
      const n = bn(s, i), layoutN = game.pos[s][i];
      const lifted = drag && drag.side === s && drag.from === i ? 1 : 0;
      for (let k = 0; k < c - lifted; k++) {
        const [x, y] = slotXY(n, k, Math.max(layoutN, c));
        drawChecker(s, x, y);
      }
      const layoutC = Math.max(layoutN, c);
      if (layoutC > Math.floor(G.L / G.cd + .001) && c - lifted > 0) {
        const [x, y] = slotXY(n, c - lifted - 1, layoutC);
        ctx.save(); ctx.font = `900 ${G.cd * .42}px Nunito,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = s === 0 ? '#5a4326' : '#f3e6cf'; uprightText(String(c - lifted), x, y + 1); ctx.restore();
      }
    }
    // bar
    const bc = displayCount(s, 25), liftedB = drag && drag.side === s && drag.from === 25 ? 1 : 0;
    for (let k = 0; k < bc - liftedB; k++) { const [x, y] = barXY(s, k, Math.max(bc, game.pos[s][25])); drawChecker(s, x, y); }
    // tray
    const oc = displayCount(s, 0);
    for (let k = 0; k < oc; k++) { const [x, y] = trayXY(s, k); drawSlice(s, x, y); }
  }
  // highlights for the human mover
  const hum = game.phase === 'move' && isHuman(game.side) && !busy;
  if (hum && S.set.hints && !sel && !drag) {
    const froms = new Set(allowed.map(a => a.from));
    froms.forEach(f => { const c = displayCount(game.side, f); const [x, y] = stackXY(game.side, f, c - 1, game.pos[game.side][f]); glowRing(x, y, G.cd * .5 + 1, '#ffd283', .35 + .45 * pulse); });
  }
  if (hum && (sel != null || drag) && dests) {
    const from = drag ? drag.from : selFrom;
    if (!drag) { const c = displayCount(game.side, from); const [x, y] = stackXY(game.side, from, c - 1, game.pos[game.side][from]); glowRing(x, y, G.cd * .5 + 2, '#fff2cf', 1); }
    dests.forEach((p, to) => destMarker(game.side, to, .65 + .35 * pulse));
  }
  if (hintPath && hum) drawHint(hintPath, pulse);
  // dice
  drawDice(now);
  // flying checkers
  for (let i = flyers.length - 1; i >= 0; i--) {
    const f = flyers[i], t = clamp((now - f.t0) / f.dur, 0, 1), e = easeIO(t);
    const x = lerp(f.a[0], f.b[0], e), y = lerp(f.a[1], f.b[1], e) - Math.sin(Math.PI * e) * f.arc, sc = 1 + Math.sin(Math.PI * e) * .12;
    if (f.slice && t > .85) drawSlice(f.side, x, y); else drawChecker(f.side, x, y, sc);
    if (t >= 1) { flyers.splice(i, 1); f.res(); }
  }
  if (drag) drawChecker(drag.side, drag.x, drag.y, 1.12);
}
function uprightText(t, x, y) { if (!ROT) { ctx.fillText(t, x, y); return; } ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 2); ctx.fillText(t, 0, 0); ctx.restore(); }
function drawHint(path, pulse) {
  let p = E.clone(game.pos); const s = game.side;
  ctx.save(); ctx.lineWidth = Math.max(3, G.U * .12); ctx.lineCap = 'round'; ctx.strokeStyle = `rgba(120,230,170,${.55 + .4 * pulse})`; ctx.fillStyle = ctx.strokeStyle;
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4;
  for (const st of path) {
    const c = p[s][st.from]; const a = stackXY(s, st.from, c - 1, c);
    E.apply(p, s, st.from, st.to);
    const tc = p[s][st.to]; const b = st.to === 0 ? trayXY(s, tc - 1) : stackXY(s, st.to, tc - 1, tc);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.min(G.U * 1.4, Math.hypot(b[0] - a[0], b[1] - a[1]) * .25);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mx, my, b[0], b[1]); ctx.stroke();
    const ang = Math.atan2(b[1] - my, b[0] - mx), h = G.U * .38;
    ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - h * Math.cos(ang - .45), b[1] - h * Math.sin(ang - .45)); ctx.lineTo(b[0] - h * Math.cos(ang + .45), b[1] - h * Math.sin(ang + .45)); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(a[0], a[1], G.U * .12, 0, 7); ctx.fill();
  }
  ctx.restore();
}
function diceSpots(side, n) {
  const U = G.U, base = side === 0 ? G.xR + 3 * U : G.xL + 3 * U, sp = n > 2 ? U * 1.32 : U * 1.55;
  return Array.from({ length: n }, (_, i) => [base + (i - (n - 1) / 2) * sp, G.midY]);
}
const restAng = [-.12, .1, -.05, .14];
function drawDice(now) {
  const U = G.U;
  if (diceAnim) {
    const A = diceAnim, t = clamp((now - A.t0) / A.dur, 0, 1), e = ease(t);
    A.dice.forEach((d, i) => {
      const x = lerp(d.fx, d.tx, e), bounce = Math.abs(Math.sin(e * Math.PI * 2.6)) * (1 - e) * U * 1.1, y = lerp(d.fy, d.ty, e) - bounce;
      const ang = lerp(d.rot0, restAng[i], e);
      if (t < .85) d.face = 1 + ((now / 70 + i * 3) | 0) % 6;
      drawDie(x, y, U * 1.12 * (1 + (1 - e) * .15), t < .85 ? d.face : d.v, ang);
    });
    if (t >= 1) { const r = A.res; diceAnim = null; r(); }
    return;
  }
  if (game.phase === 'opening' && game.opening) {
    drawDie(G.xR + 3 * U, G.midY, U * 1.12, game.opening[0], restAng[0]); drawDie(G.xL + 3 * U, G.midY, U * 1.12, game.opening[1], restAng[1]);
  }
  if (!game.dl.length) return;
  const n = game.dl.length, spots = diceSpots(game.side, n), size = n > 2 ? U * .98 : U * 1.12;
  game.dl.forEach((d, i) => drawDie(spots[i][0], spots[i][1], size, d.v, restAng[i], d.used ? .55 : 1, d.used));
}

// ---------------- fx ----------------
const fx = $('#fx'), fctx = fx.getContext('2d'); let parts = [];
function confetti(cols) {
  fx.width = innerWidth * DPR; fx.height = innerHeight * DPR;
  for (let i = 0; i < 160; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .4, vx: (Math.random() - .5) * 14, vy: -Math.random() * 15 - 4, r: 4 + Math.random() * 5, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[i % cols.length], life: 1 });
}
function stepFx() {
  if (!parts.length) return;
  fctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
  parts.forEach(p => { p.vy += .38; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life -= .006;
    fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.a); fctx.globalAlpha = Math.min(1, p.life * 2); fctx.fillStyle = p.c; fctx.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); fctx.restore(); });
  if (!parts.length) fctx.clearRect(0, 0, innerWidth, innerHeight);
}
function loop() { draw(); stepFx(); requestAnimationFrame(loop); }

// ---------------- input ----------------
function regionAt(px, py) {
  if (!G) return null;
  if (px >= G.xBar && px <= G.xBar + G.barW && py >= G.fy && py <= G.fy + G.fh) return { bar: true };
  if (px >= G.xT - G.F * .5 && px <= G.xT + G.tW + G.F && py >= G.fy - G.F && py <= G.fy + G.fh + G.F) return { off: true };
  let n = 0; const top = py < G.midY;
  if (px >= G.xL && px < G.xL + 6 * G.U) { const c = Math.floor((px - G.xL) / G.U); n = top ? 13 + c : 12 - c; }
  else if (px >= G.xR && px < G.xR + 6 * G.U) { const c = Math.floor((px - G.xR) / G.U); n = top ? 19 + c : 6 - c; }
  else return null;
  if (py < G.fy - G.F || py > G.fy + G.fh + G.F) return null;
  return { n };
}
// map a region to side s's own index (25 bar, 0 off)
function regionIdx(r, s) { if (!r) return null; if (r.bar) return 25; if (r.off) return 0; return s === 0 ? r.n : 25 - r.n; }
function canInteract() { return game && game.phase === 'move' && isHuman(game.side) && !busy; }
function select(from) {
  if (from == null || !allowed.some(a => a.from === from)) { sel = null; dests = null; return; }
  sel = from; dests = destsFor(from); Snd.tick();
}
function tryMove(to, startXY) {
  if (sel == null || !dests || !dests.has(to)) return false;
  const path = dests.get(to); doPath(path, false, startXY); return true;
}
let down = null;
cv.addEventListener('pointerdown', e => {
  if (!canInteract()) return;
  Snd.ensure(); report();
  const r = cv.getBoundingClientRect(), [px, py] = toBoard(e.clientX - r.left, e.clientY - r.top);
  const reg = regionAt(px, py), s = game.side, idx = regionIdx(reg, s);
  hintPath = null;
  if (sel != null && idx != null && dests && dests.has(idx)) { tryMove(idx); return; }
  if (idx != null && idx !== 0 && allowed.some(a => a.from === idx)) {
    if (sel === idx) { sel = null; dests = null; down = null; return; }
    select(idx);
    down = { x: px, y: py, from: idx, id: e.pointerId, moved: false };
    cv.setPointerCapture(e.pointerId);
    return;
  }
  sel = null; dests = null;
});
cv.addEventListener('pointermove', e => {
  if (!down || e.pointerId !== down.id) return;
  const r = cv.getBoundingClientRect(), [px, py] = toBoard(e.clientX - r.left, e.clientY - r.top);
  if (!down.moved && Math.hypot(px - down.x, py - down.y) > G.cd * .3) { down.moved = true; drag = { side: game.side, from: down.from, x: px, y: py }; adj[game.side][down.from]--; }
  if (drag) { drag.x = px; drag.y = py; }
});
function endDrag(e, cancel) {
  if (!down || (e && e.pointerId !== down.id)) return;
  const d = down; down = null;
  if (!drag) return;
  adj[drag.side][drag.from]++;
  const r = cv.getBoundingClientRect(), [px, py] = toBoard(e.clientX - r.left, e.clientY - r.top);
  drag = null;
  if (cancel) return;
  let idx = regionIdx(regionAt(px, py), game.side);
  if (idx != null && dests && dests.has(idx)) { tryMove(idx, [px, py]); return; }
  if (idx === d.from) return; // dropped back: keep selection
  Snd.tick();
}
cv.addEventListener('pointerup', e => endDrag(e));
cv.addEventListener('pointercancel', e => endDrag(e, true));
cv.addEventListener('pointermove', e => {
  if (down) return;
  const r = cv.getBoundingClientRect();
  const idx = canInteract() ? regionIdx(regionAt(...toBoard(e.clientX - r.left, e.clientY - r.top)), game.side) : null;
  const can = idx != null && ((sel != null && dests && dests.has(idx)) || (idx !== 0 && allowed.some(a => a.from === idx)));
  cv.style.cursor = can ? 'pointer' : 'default';
});

$('#rollBtn').onclick = rollPressed;
$('#undo').onclick = undo;
$('#done').onclick = () => { if (game && game.phase === 'confirm') { Snd.tick(); endTurn(); } };
$('#hint').onclick = () => { if (!canInteract()) return; Snd.tick(); sel = null; dests = null; hintPath = computeHint(); if (hintPath && game.mode === 'bot') GS.hint(); };
$('#menuBtn').onclick = () => { Snd.tick(); showTitle(); };
$('#soundBtn').onclick = () => { S.set.sound = !S.set.sound; persist(); soundIcon(); if (S.set.sound) Snd.tick(); };
addEventListener('keydown', e => {
  if ($('#modal').classList.contains('on')) { if (e.key === 'Escape' && game) closeModal(); return; }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (game && (game.phase === 'roll' || game.phase === 'opening')) rollPressed(); else if (game && game.phase === 'confirm') endTurn(); }
  else if ((e.key === 'z' && (e.ctrlKey || e.metaKey)) || e.key === 'Backspace' || e.key === 'u') undo();
  else if (e.key === 'h') $('#hint').click();
  else if (e.key === 'm') $('#soundBtn').click();
  else if (e.key === 'Escape') { if (sel != null) { sel = null; dests = null; } else showTitle(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && Snd.ac && S.set.sound) Snd.ac.resume(); });

// ---------------- HUD ----------------
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1700 * SPEED); }
function soundIcon() {
  $('#soundBtn').innerHTML = S.set.sound
    ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10z" fill="currentColor"/><path d="m17 9 5 6M22 9l-5 6"/></svg>';
}
function placeRoll() {
  if (!G) return; const b = $('#rollBtn');
  const side = game && game.phase === 'roll' ? game.side : 0;
  let x = side === 1 ? G.xL + 3 * G.U : G.xR + 3 * G.U;
  if (game && game.phase === 'opening') x = G.xBar + G.barW / 2;
  const [sx, sy] = toScreen(x, G.midY);
  b.style.left = sx + 'px'; b.style.top = sy + 'px';
}
function refresh() {
  if (!game) return;
  const pvp = game.mode === 'pvp';
  $('#nTop').textContent = pvp ? 'Ebony' : LNAME[game.level] + ' bot';
  $('#sTop').textContent = pvp ? 'Player 2' : (game.level === 'adaptive' ? 'Level ' + lv10(S.skill) + ' of 10' : 'Ebony');
  $('#nBot').textContent = pvp ? 'Ivory' : 'You';
  $('#sBot').textContent = pvp ? 'Player 1' : 'Ivory';
  $('#pipTop').textContent = E.pips(game.pos[1]); $('#pipBot').textContent = E.pips(game.pos[0]);
  $('#scTop').textContent = game.score[1]; $('#scBot').textContent = game.score[0];
  $('#scLblTop').textContent = 'Score';
  document.querySelectorAll('.stat small').forEach(el => { if (el.textContent.startsWith('Score')) el.textContent = game.matchTo > 1 ? 'Score/' + game.matchTo : 'Score'; });
  const onTurn = game.phase === 'opening' ? -1 : game.side;
  $('#pTop').classList.toggle('turn', onTurn === 1 && game.phase !== 'over' && game.phase !== 'matchover');
  $('#pBot').classList.toggle('turn', onTurn === 0 && game.phase !== 'over' && game.phase !== 'matchover');
  const hum = isHuman(game.side) && !busy;
  const rb = $('#rollBtn');
  const showRoll = !busy && (game.phase === 'opening' || (game.phase === 'roll' && isHuman(game.side)));
  rb.classList.toggle('on', showRoll);
  rb.querySelector('span').textContent = game.phase === 'opening' ? 'Roll to start' : (pvp ? (game.side === 0 ? 'Ivory: Roll' : 'Ebony: Roll') : 'Roll');
  placeRoll();
  $('#undo').disabled = !(hum && (game.phase === 'move' || game.phase === 'confirm') && game.hist.length);
  $('#hint').disabled = !(hum && game.phase === 'move');
  const dn = $('#done'); dn.disabled = !(hum && game.phase === 'confirm'); dn.classList.toggle('pulse', !dn.disabled);
}

// ---------------- screens ----------------
const modal = $('#modal');
function openModal(html) { modal.innerHTML = `<div class="sheet">${html}</div>`; modal.classList.add('on'); }
function closeModal() { modal.classList.remove('on'); modal.innerHTML = ''; }
function lvlIcon(l) {
  const col = LCOL[l], pips = { easy: [[0, 0]], medium: [[-1, -1], [1, 1]], hard: [[-1, -1], [0, 0], [1, 1]], elite: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[l];
  let inner = '';
  if (pips) inner = pips.map(([a, b]) => `<circle cx="${32 + a * 11}" cy="${32 + b * 11}" r="4.6" fill="#fff"/>`).join('');
  else inner = '<path d="M17 36c5-10 10-10 15 0s10 10 15 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="47" cy="22" r="4" fill="#ffd283"/>';
  return `<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="48" rx="13" fill="${col}"/><rect x="8" y="8" width="48" height="24" rx="13" fill="rgba(255,255,255,.14)"/>${inner}</svg>`;
}
function rec(l) { const r = S.st[l] || [0, 0]; return r[0] + r[1] ? `${r[0]}–${r[1]}` : 'New'; }
let pick = null;
function showTitle() {
  pick = pick || { mode: S.mode, level: S.level, matchTo: S.matchTo };
  const canCont = game && game.phase !== 'matchover' && (game.gameNo > 1 || game.phase !== 'opening' || game.score[0] + game.score[1] > 0);
  const desc = pick.level === 'adaptive'
    ? (S.ag ? `Learns from your moves and results, then plays just above your level. Now at level ${lv10(S.skill)} of 10 after ${S.ag} game${S.ag > 1 ? 's' : ''}.` : 'Watches how well you play and stays just ahead of you. It starts gentle and grows with you.')
    : LDESC[pick.level];
  openModal(`
    <div class="logo"><div class="dicepair">${dieSvg(5, -10)}${dieSvg(3, 8)}</div><h1>Oak <span>&amp;</span> Ivory</h1><p>Backgammon</p></div>
    <div class="seg" role="tablist"><button data-mode="bot" class="${pick.mode === 'bot' ? 'on' : ''}">Play a bot</button><button data-mode="pvp" class="${pick.mode === 'pvp' ? 'on' : ''}">Two players</button></div>
    ${pick.mode === 'bot' ? `<div class="lbl">Bot level</div><div class="lvls">${LVLS.map(l => `<button class="lvl ${pick.level === l ? 'on' : ''}" data-lvl="${l}">${lvlIcon(l)}<b>${LNAME[l]}</b><small>${rec(l)}</small></button>`).join('')}</div><p class="desc">${desc}</p>${pick.level === 'adaptive' && S.ag ? `<div class="lvlbar"><i style="width:${S.skill * 100}%"></i></div>` : ''}` : `<p class="desc">Pass the device between turns. Ivory plays from the bottom, Ebony from the top. Matches won: Ivory ${S.st.pvp[0]}, Ebony ${S.st.pvp[1]}.</p>`}
    <div class="lbl">Match length</div>
    <div class="seg">${[1, 3, 5, 7].map(m => `<button data-m="${m}" class="${pick.matchTo === m ? 'on' : ''}">${m} point${m > 1 ? 's' : ''}</button>`).join('')}</div>
    <div class="row">${canCont && game ? '<button class="btn" id="cont">Continue</button>' : ''}<button class="btn gold" id="play">${canCont && game ? 'New match' : 'Play'}</button></div>
    <div class="links"><button id="rulesBtn">How to play</button><button id="setBtn">Settings</button></div>`);
  modal.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { pick.mode = b.dataset.mode; Snd.tick(); showTitle(); });
  modal.querySelectorAll('[data-lvl]').forEach(b => b.onclick = () => { pick.level = b.dataset.lvl; Snd.tick(); showTitle(); });
  modal.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { pick.matchTo = +b.dataset.m; Snd.tick(); showTitle(); });
  const c = $('#cont'); if (c) c.onclick = () => { Snd.ensure(); Snd.tick(); closeModal(); if (restored) { restored = false; resume(); } else refresh(); };
  $('#play').onclick = () => { Snd.ensure(); Snd.tick(); closeModal(); clearBoardState(); restored = false; newMatch(pick.mode, pick.level, pick.matchTo); };
  $('#rulesBtn').onclick = showRules; $('#setBtn').onclick = showSettings;
}
function clearBoardState() { GEN++; busy = false; flyers.forEach(f => f.res && f.res()); flyers = []; diceAnim = null; adj = [new Array(26).fill(0), new Array(26).fill(0)]; drag = null; down = null; }
function resume() {
  // continue the saved game from its last stable point
  if (!game) return;
  if (game.phase === 'over') { showOver(); return; }
  if (['move', 'confirm', 'bot', 'botdone', 'nomove'].includes(game.phase) && game.dice) {
    const d = game.dice; game.pos = game.start ? E.clone(game.start) : game.pos; startTurn(game.side, d); return;
  }
  refresh();
  if (game.phase === 'roll' && !isHuman(game.side)) setTimeout(botRoll, 400);
}
function dieSvg(v, rot) {
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
  return `<svg width="52" height="52" viewBox="0 0 64 64" style="transform:rotate(${rot}deg);filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))"><rect x="6" y="6" width="52" height="52" rx="12" fill="#f6f1e8"/><rect x="6" y="6" width="52" height="26" rx="12" fill="#fff" opacity=".7"/>${P.map(([a, b]) => `<circle cx="${32 + a * 14}" cy="${32 + b * 14}" r="5.2" fill="#111"/>`).join('')}</svg>`;
}
function showSettings() {
  const row = (k, t, s) => `<div class="opt"><div>${t}<small>${s}</small></div><button class="tg ${S.set[k] ? 'on' : ''}" data-k="${k}" aria-label="${t}" aria-pressed="${S.set[k]}"></button></div>`;
  openModal(`<div class="rules"><h2>Settings</h2></div><div class="opts">
    ${row('sound', 'Sound', 'Dice rattles, wooden clacks and chimes')}
    ${row('hints', 'Show movable checkers', 'Glow on checkers you can move this turn')}
    ${row('auto', 'Auto-finish turn', 'End your turn as soon as the dice are used')}
    ${row('nums', 'Point numbers', 'Numbers 1 to 24 on the frame')}
    </div><div class="row"><button class="btn gold" id="back">Back</button></div>`);
  modal.querySelectorAll('.tg').forEach(b => b.onclick = () => { const k = b.dataset.k; S.set[k] = !S.set[k]; persist(); soundIcon(); if (k === 'nums') layout(); Snd.tick(); showSettings(); });
  $('#back').onclick = () => { Snd.tick(); showTitle(); };
}
function showRules() {
  openModal(`<div class="rules"><h2>How to play</h2>
    <p>Move all 15 of your checkers into your home board, then bear them off. The first to bear off every checker wins.</p>
    <ul>
      <li>Ivory moves counter-clockwise toward the bottom right, from point 24 down to 1. Ebony moves the other way.</li>
      <li>Each die is a separate move. Doubles are played four times.</li>
      <li>You can land on an empty point, your own point, or a single enemy checker (a blot). Hitting a blot sends it to the bar.</li>
      <li>A point with two or more enemy checkers is blocked.</li>
      <li>Checkers on the bar must come back in through the enemy home board before anything else moves.</li>
      <li>You must use both dice if you can. If only one can be played, you must play the larger when possible.</li>
      <li>Once all your checkers are home you may bear off. A higher die can bear off from a lower point when no checker sits higher.</li>
      <li>Win before the loser bears off any checker for a gammon (2 points). If the loser still has a checker on the bar or in your home board, it is a backgammon (3 points).</li>
    </ul>
    <p>Tap a glowing checker, then tap where it should go, or drag it there. Tap a far point to use both dice at once. Undo takes back a step until you press Done.</p></div>
    <div class="row"><button class="btn gold" id="back">Back</button></div>`);
  $('#back').onclick = () => { Snd.tick(); showTitle(); };
}
function showOver() {
  const res = game.result, pvp = game.mode === 'pvp', mo = game.phase === 'matchover';
  const kind = ['', 'a single game', 'a gammon', 'a backgammon'][res.points];
  const youWon = res.winner === 0;
  const head = pvp ? `${res.winner === 0 ? 'Ivory' : 'Ebony'} wins${mo ? ' the match' : ''}!` : (youWon ? (mo ? 'You won the match!' : 'You win!') : (mo ? 'The bot takes the match' : 'The bot wins'));
  const sub = `${pvp ? (res.winner === 0 ? 'Ivory' : 'Ebony') : (youWon ? 'You' : 'The bot')} won ${kind}, worth ${res.points} point${res.points > 1 ? 's' : ''}.`;
  const dots = n => { let h = ''; for (let i = 0; i < game.matchTo; i++) h += `<i class="${i < game.score[n] ? (n === 0 ? 'me' : 'op') : ''}"></i>`; return h; };
  openModal(`<div class="over"><div class="logo"><div class="dicepair">${dieSvg(6, -8)}${dieSvg(6, 10)}</div></div>
    <div class="big">${head}</div><p class="sub">${sub}</p>
    ${game.matchTo > 1 ? `<div class="scoreline"><div><b>${game.score[0]}</b><small>${pvp ? 'Ivory' : 'You'}</small></div><div><small>to ${game.matchTo}</small></div><div><b>${game.score[1]}</b><small>${pvp ? 'Ebony' : 'Bot'}</small></div></div>
    <div class="dots">${dots(0)}</div><div class="dots">${dots(1)}</div>` : ''}
    ${game.skillMsg ? `<p class="desc" style="min-height:0;margin-top:10px">${game.skillMsg}</p><div class="lvlbar"><i style="width:${S.skill * 100}%"></i></div>` : ''}
    <div class="row"><button class="btn" id="toMenu">Menu</button><button class="btn gold" id="next">${mo ? 'New match' : 'Next game'}</button></div></div>`);
  $('#toMenu').onclick = () => { Snd.tick(); showTitle(); };
  $('#next').onclick = () => { Snd.ensure(); Snd.tick(); closeModal(); clearBoardState(); restored = false; if (mo) newMatch(game.mode, game.level, game.matchTo); else newGame(); };
}

// ---------------- boot ----------------
soundIcon();
let restored = false;
if (S.game && S.game.pos) { game = S.game; if (!game.dl) game.dl = []; restored = true; }
new ResizeObserver(() => layout()).observe(wrap);
addEventListener('resize', () => layout());
layout();
if (!game) { newMatch(S.mode, S.level, S.matchTo); }
refresh();
showTitle();
requestAnimationFrame(loop);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layout());

// test hooks
window.__oi = { get game() { return game; }, get G() { return G; }, get allowed() { return allowed; }, get busy() { return busy; }, get dests() { return dests; },
  setSpeed(v) { SPEED = v; }, toScreen, toBoard, get ROT() { return ROT; }, colX, slotXY, stackXY, regionAt, bn, E, newMatch, closeModal, rollPressed, endTurn, S };
}
