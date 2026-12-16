/*
 * Skyfin: drawing, sound, screens and input. The flying itself (no DOM) lives in engine.js.
 */
(function () {
'use strict';
var GS = window.GS;
var E = Skyfin, H = E.H, GROUND = E.GROUND, OW = E.OW, CAP = E.CAP, INSET = E.INSET;
var $ = function (s) { return document.querySelector(s); };
var clamp = E.clamp, lerp = E.lerp;
var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- save
var KEY = 'skyfin-v1';
var save = { best: 0, runs: 0, skin: 'lagoon', muted: false, total: 0 };
try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv && typeof sv.best === 'number') save = Object.assign(save, sv); } catch (e) {}
// The site's shared mute switch.
try { if (localStorage.getItem('oolo.sound.muted') === '1') save.muted = true; } catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

var MEDALS = [
  { need: 10, name: 'Bronze' }, { need: 25, name: 'Silver' }, { need: 50, name: 'Gold' }, { need: 100, name: 'Crystal' }
];
function tierFor(s) { var t = 0; for (var i = 0; i < MEDALS.length; i++) if (s >= MEDALS[i].need) t = i + 1; return t; }

var SKINS = [
  { id: 'lagoon', name: 'Lagoon', need: 0, body: [58, 208, 196], dark: [22, 122, 152], belly: [228, 255, 246], fin: [255, 211, 106], finDk: [242, 150, 56], cheek: [255, 130, 160] },
  { id: 'coral', name: 'Coral', need: 10, body: [255, 128, 110], dark: [206, 62, 98], belly: [255, 240, 226], fin: [255, 226, 140], finDk: [255, 166, 72], cheek: [255, 92, 122], stripes: true },
  { id: 'sunny', name: 'Sunny', need: 25, body: [255, 208, 64], dark: [236, 132, 26], belly: [255, 249, 218], fin: [255, 128, 82], finDk: [226, 84, 58], cheek: [255, 140, 110] },
  { id: 'nebula', name: 'Nebula', need: 50, body: [142, 108, 255], dark: [60, 40, 166], belly: [238, 232, 255], fin: [94, 230, 255], finDk: [40, 168, 224], cheek: [255, 140, 216], dots: true },
  { id: 'prism', name: 'Prism', need: 100, prism: true, body: [255, 255, 255], dark: [120, 120, 200], belly: [255, 255, 255], fin: [255, 255, 255], finDk: [200, 200, 255], cheek: [255, 140, 190] }
];
function skinById(id) { for (var i = 0; i < SKINS.length; i++) if (SKINS[i].id === id) return SKINS[i]; return SKINS[0]; }
if (skinById(save.skin).need > save.best) save.skin = 'lagoon';

// ---------------------------------------------------------------- audio
var Sfx = (function () {
  var ac = null, master = null, nbuf = null, muted = !!save.muted;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = muted ? 0 : 0.6;
      var comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ac.destination);
      nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  function env(g, t0, vol, dur, att) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + (att || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }
  function tone(f0, f1, dur, type, vol, delay) {
    if (!ac || muted) return;
    var t0 = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur * 0.9);
    env(g, t0, vol, dur); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, vol, ftype, f0, f1, delay, q) {
    if (!ac || muted) return;
    var t0 = ac.currentTime + (delay || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = nbuf; f.type = ftype || 'lowpass'; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t0); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    env(g, t0, vol, dur, 0.004); s.connect(f); f.connect(g); g.connect(master);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  }
  function arp(notes, gap, dur, type, vol) { for (var i = 0; i < notes.length; i++) tone(notes[i], notes[i], dur, type, vol, i * gap); }
  return {
    init: init,
    get muted() { return muted; },
    setMuted: function (m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.6, ac.currentTime, 0.02); },
    flap: function () { var p = 0.92 + Math.random() * 0.16; noise(0.11, 0.22, 'bandpass', 900 * p, 2600 * p, 0, 1.4); tone(380 * p, 620 * p, 0.09, 'sine', 0.13); },
    score: function (n) {
      var up = Math.min(6, Math.floor(n / 10)) * 0.06 + 1;
      if (n % 10 === 0) { arp([784 * up, 988 * up, 1175 * up, 1568 * up], 0.055, 0.16, 'triangle', 0.15); return; }
      tone(880 * up, 880 * up, 0.1, 'triangle', 0.17); tone(1320 * up, 1320 * up, 0.16, 'triangle', 0.15, 0.07); tone(2640 * up, 2640 * up, 0.08, 'sine', 0.04, 0.07);
    },
    hit: function () { tone(190, 52, 0.34, 'sine', 0.55); noise(0.2, 0.45, 'lowpass', 1600, 180); tone(120, 70, 0.12, 'square', 0.08); },
    fall: function () { tone(900, 200, 0.55, 'sine', 0.12, 0.12); },
    splash: function () { noise(0.55, 0.4, 'lowpass', 2600, 260); tone(130, 48, 0.3, 'sine', 0.32); noise(0.25, 0.12, 'highpass', 3000, 6000, 0.05); },
    medal: function () { arp([523, 659, 784, 1047], 0.09, 0.3, 'triangle', 0.17); tone(2093, 2093, 0.5, 'sine', 0.05, 0.36); },
    best: function () { arp([659, 784, 988, 1319, 1568], 0.08, 0.32, 'triangle', 0.16); tone(3136, 3136, 0.4, 'sine', 0.04, 0.42); },
    click: function () { tone(660, 880, 0.06, 'sine', 0.09); },
    deny: function () { tone(220, 180, 0.12, 'square', 0.06); }
  };
})();

// ---------------------------------------------------------------- colour helpers
function mixc(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function css(a, al) { return al == null ? 'rgb(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ')' : 'rgba(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ',' + al + ')'; }
function hsl2rgb(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360; var r, g, b;
  var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  function f(t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; }
  r = f(h + 1 / 3); g = f(h); b = f(h - 1 / 3); return [r * 255, g * 255, b * 255];
}
function hash(i, s) { var x = Math.sin(i * 127.1 + (s || 0) * 311.7) * 43758.5453; return x - Math.floor(x); }
function smooth(t) { return t * t * (3 - 2 * t); }
function rrect(c, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// ---------------------------------------------------------------- sky palettes (day, dusk, night, dawn)
var PAL = [
  { top: [52, 142, 228], mid: [118, 192, 244], bot: [210, 238, 255], far: [146, 182, 226], cloud: [255, 255, 255], cloudSh: [204, 222, 244], sea: [250, 252, 255], seaSh: [196, 214, 240], light: 1, night: 0, sunY: 104, sun: [255, 246, 206] },
  { top: [50, 36, 104], mid: [196, 86, 140], bot: [255, 170, 108], far: [128, 78, 134], cloud: [255, 214, 200], cloudSh: [194, 120, 154], sea: [255, 222, 208], seaSh: [198, 128, 162], light: 0.82, night: 0.3, sunY: 360, sun: [255, 178, 104] },
  { top: [5, 9, 30], mid: [20, 30, 78], bot: [50, 56, 116], far: [30, 37, 82], cloud: [76, 88, 150], cloudSh: [42, 50, 104], sea: [94, 106, 172], seaSh: [50, 60, 120], light: 0.56, night: 1, sunY: 110, sun: [232, 238, 255] },
  { top: [70, 88, 170], mid: [238, 152, 176], bot: [255, 216, 170], far: [166, 132, 176], cloud: [255, 240, 232], cloudSh: [212, 170, 198], sea: [255, 242, 234], seaSh: [214, 174, 200], light: 0.88, night: 0.25, sunY: 350, sun: [255, 204, 150] }
];
function palAt(p) {
  var fl = Math.floor(p), i = ((fl % 4) + 4) % 4, j = (i + 1) % 4, f = smooth(p - fl), A = PAL[i], B = PAL[j], o = {};
  for (var k in A) o[k] = typeof A[k] === 'number' ? lerp(A[k], B[k], f) : mixc(A[k], B[k], f);
  return o;
}
var ROCKS = [
  { lt: [204, 190, 232], base: [152, 134, 190], dk: [92, 76, 134], grass: [136, 210, 112], grassDk: [70, 150, 86], gem: [110, 246, 232] },
  { lt: [236, 204, 166], base: [200, 152, 112], dk: [128, 88, 70], grass: [156, 212, 98], grassDk: [92, 156, 76], gem: [255, 214, 106] },
  { lt: [168, 214, 222], base: [104, 158, 180], dk: [54, 96, 124], grass: [118, 216, 150], grassDk: [56, 156, 110], gem: [255, 150, 214] }
];

// ---------------------------------------------------------------- canvas & view
var cv = $('#cv'), ctx = cv.getContext('2d', { alpha: false });
var DPR = 1, CW = 1, CH = 1, SC = 1, VW = 400, VTOP = 0, VBOT = H;
var stars = [];
(function () { var r = E.mulberry32(7); for (var i = 0; i < 170; i++) stars.push({ x: r() * 2400, y: r(), s: 0.5 + r() * 1.5, tw: r() * 6.28, sp: 1 + r() * 2.5 }); })();
function resize() {
  CW = Math.max(1, window.innerWidth); CH = Math.max(1, window.innerHeight);
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
  SC = Math.min(CH / H, CW / 320);
  VW = CW / SC;
  var extra = CH / SC - H;
  VTOP = -extra * 0.55; VBOT = H + extra * 0.45;
  game.setWidth(VW); demo.setWidth(VW);
}

// ---------------------------------------------------------------- particles
var parts = [];
function emit(p) { if (parts.length < 420) parts.push(p); return p; }
function burst(x, y, n, o) {
  for (var i = 0; i < n; i++) {
    var a = (o.a0 == null ? 0 : o.a0) + Math.random() * (o.spread == null ? 6.283 : o.spread), sp = o.sp0 + Math.random() * (o.sp1 - o.sp0);
    emit({ k: o.k, x: x, y: y, vx: Math.cos(a) * sp + (o.vx || 0), vy: Math.sin(a) * sp + (o.vy || 0), g: o.g || 0, drag: o.drag || 0,
      life: 0, max: o.life0 + Math.random() * (o.life1 - o.life0), s: o.s0 + Math.random() * (o.s1 - o.s0), c: o.c, c2: o.c2,
      r: Math.random() * 6.28, vr: (Math.random() - 0.5) * (o.spin || 0) });
  }
}
function updParts(dt) {
  for (var i = parts.length - 1; i >= 0; i--) {
    var p = parts[i]; p.life += dt;
    if (p.life >= p.max) { parts.splice(i, 1); continue; }
    var dr = Math.pow(1 - Math.min(0.95, p.drag), dt * 60);
    p.vx *= dr; p.vy = p.vy * dr + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
  }
}
function star4(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
  c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
}
function drawParts(c, dR) {
  for (var i = 0; i < parts.length; i++) {
    var p = parts[i], t = p.life / p.max, x = p.x - dR, y = p.y, a = 1 - t;
    if (p.k === 'bub') {
      c.globalAlpha = a * 0.85; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(x, y, p.s * (0.6 + t * 0.6), 0, 6.283); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - p.s * 0.3, y - p.s * 0.3, p.s * 0.22, 0, 6.283); c.fill();
    } else if (p.k === 'spark') {
      c.globalAlpha = a; c.fillStyle = p.c; star4(c, x, y, p.s * (1 - t * 0.5));
    } else if (p.k === 'dot') {
      c.globalAlpha = a; c.fillStyle = p.c; c.beginPath(); c.arc(x, y, p.s * (1 - t * 0.6), 0, 6.283); c.fill();
    } else if (p.k === 'puff') {
      c.globalAlpha = a * 0.95; c.fillStyle = p.c; c.beginPath(); c.arc(x, y, p.s * (0.6 + t * 0.7), 0, 6.283); c.fill();
    } else if (p.k === 'conf') {
      c.globalAlpha = Math.min(1, a * 2); c.fillStyle = p.c; c.save(); c.translate(x, y); c.rotate(p.r);
      c.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9 * Math.abs(Math.cos(p.r * 2))); c.restore();
    } else if (p.k === 'ring') {
      var e = 1 - Math.pow(1 - t, 3);
      c.globalAlpha = a * 0.9; c.strokeStyle = p.c; c.lineWidth = 4 * (1 - t) + 1;
      c.beginPath(); c.ellipse(x, y, p.s * (0.3 + e * 0.9), p.s * 1.5 * (0.5 + e * 0.6), 0, 0, 6.283); c.stroke();
    } else if (p.k === 'txt') {
      var sc = t < 0.15 ? 0.6 + t / 0.15 * 0.5 : 1.1 - Math.min(0.1, (t - 0.15));
      c.globalAlpha = t < 0.7 ? 1 : (1 - t) / 0.3;
      c.save(); c.translate(x, y); c.scale(sc, sc);
      c.font = '700 24px Fredoka, Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 5; c.strokeStyle = 'rgba(20,30,72,.55)'; c.strokeText(p.c, 0, 0); c.fillStyle = p.c2 || '#fff'; c.fillText(p.c, 0, 0); c.restore();
    }
  }
  c.globalAlpha = 1;
}

// ---------------------------------------------------------------- fish
function skinCols(sk, t) {
  if (!sk.prism) return sk;
  var h = t * 70;
  return { body: hsl2rgb(h, 0.95, 0.66), dark: hsl2rgb(h + 60, 0.75, 0.42), belly: hsl2rgb(h + 30, 1, 0.93), fin: hsl2rgb(h + 150, 1, 0.7), finDk: hsl2rgb(h + 190, 0.85, 0.52), cheek: [255, 140, 190], dots: true };
}
// Draws the fish centred at 0,0 facing right. fin: wing-fin angle, tail: wiggle, blink 0..1, dead bool.
function drawFish(c, sk0, t, fin, tail, blink, dead, glow) {
  var sk = skinCols(sk0, t);
  if (glow > 0.01) {
    var gg = c.createRadialGradient(0, 0, 4, 0, 0, 46);
    gg.addColorStop(0, css(mixc(sk.body, [255, 255, 255], 0.4), 0.42 * glow)); gg.addColorStop(1, css(sk.body, 0));
    c.fillStyle = gg; c.beginPath(); c.arc(0, 0, 46, 0, 6.283); c.fill();
  }
  var ol = 'rgba(16,24,64,.42)';
  // tail
  c.save(); c.translate(-15, 0); c.rotate(tail);
  var tg = c.createLinearGradient(0, 0, -18, 0); tg.addColorStop(0, css(sk.finDk)); tg.addColorStop(1, css(sk.fin));
  c.fillStyle = tg; c.beginPath(); c.moveTo(3, 0);
  c.bezierCurveTo(-4, -10, -12, -17, -19, -15); c.quadraticCurveTo(-13, -2, -17, 0); c.quadraticCurveTo(-13, 2, -19, 15);
  c.bezierCurveTo(-12, 17, -4, 10, 3, 0); c.fill(); c.strokeStyle = ol; c.lineWidth = 1.2; c.stroke();
  c.strokeStyle = css(sk.finDk, 0.6); c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -2); c.lineTo(-13, -9); c.moveTo(-3, 2); c.lineTo(-13, 9); c.stroke();
  c.restore();
  // dorsal fin
  c.fillStyle = css(sk.finDk); c.beginPath(); c.moveTo(-10, -11); c.bezierCurveTo(-8, -22, 2, -25, 9, -13); c.closePath(); c.fill();
  c.strokeStyle = ol; c.lineWidth = 1.2; c.stroke();
  // body
  var bg = c.createRadialGradient(-6, -8, 2, 0, 0, 22);
  bg.addColorStop(0, css(mixc(sk.body, [255, 255, 255], 0.45))); bg.addColorStop(0.45, css(sk.body)); bg.addColorStop(1, css(sk.dark));
  c.fillStyle = bg; c.beginPath(); c.ellipse(0, 0, 19.5, 15.5, 0, 0, 6.283); c.fill();
  c.save(); c.beginPath(); c.ellipse(0, 0, 19.5, 15.5, 0, 0, 6.283); c.clip();
  c.fillStyle = css(sk.belly, 0.92); c.beginPath(); c.ellipse(3, 9, 15, 8, -0.05, 0, 6.283); c.fill();
  if (sk.stripes) { c.fillStyle = 'rgba(255,240,230,.6)'; c.fillRect(-9, -16, 4.5, 32); c.fillRect(-1, -16, 3.5, 32); }
  if (sk.dots) { c.fillStyle = 'rgba(255,255,255,.85)'; var dd = [[-10, -6, 1.3], [-4, -10, 1], [-13, 2, 0.9], [-6, -3, 0.8], [2, -11, 0.9]]; for (var i = 0; i < dd.length; i++) { c.beginPath(); c.arc(dd[i][0], dd[i][1], dd[i][2], 0, 6.283); c.fill(); } }
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-5, -9, 8, 3.2, -0.35, 0, 6.283); c.fill();
  c.restore();
  c.strokeStyle = ol; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 19.5, 15.5, 0, 0, 6.283); c.stroke();
  // cheek
  c.fillStyle = css(sk.cheek, 0.5); c.beginPath(); c.ellipse(9, 5.5, 4.2, 2.6, 0, 0, 6.283); c.fill();
  // eye
  if (dead) {
    c.strokeStyle = '#1a2348'; c.lineWidth = 2.4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(5, -8); c.lineTo(12, -1); c.moveTo(12, -8); c.lineTo(5, -1); c.stroke();
  } else if (blink > 0.5) {
    c.strokeStyle = '#1a2348'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(8.5, -5, 4.5, 0.2, 2.9); c.stroke();
  } else {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(8.5, -4.5, 6.3, 0, 6.283); c.fill(); c.strokeStyle = ol; c.lineWidth = 1; c.stroke();
    c.fillStyle = '#1a2348'; c.beginPath(); c.arc(10.2, -4, 3.7, 0, 6.283); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(9, -6, 1.5, 0, 6.283); c.fill(); c.beginPath(); c.arc(11.6, -2.6, 0.7, 0, 6.283); c.fill();
  }
  // mouth
  c.strokeStyle = 'rgba(26,35,72,.75)'; c.lineWidth = 1.5; c.lineCap = 'round';
  c.beginPath(); if (dead) { c.moveTo(15, 4.5); c.lineTo(18, 3.5); } else c.arc(15.5, 2.2, 2.6, 0.3, 1.9); c.stroke();
  // wing fin (the flapping one)
  c.save(); c.translate(-2, 4); c.rotate(fin);
  var fg = c.createLinearGradient(0, 0, -14, 0); fg.addColorStop(0, css(sk.fin)); fg.addColorStop(1, css(mixc(sk.fin, [255, 255, 255], 0.35)));
  c.fillStyle = fg; c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(-2, -8, -14, -9, -16, -2); c.bezierCurveTo(-13, 4, -4, 6, 2, 0); c.fill();
  c.strokeStyle = ol; c.lineWidth = 1.2; c.stroke();
  c.strokeStyle = css(sk.finDk, 0.7); c.lineWidth = 1; c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -3); c.stroke();
  c.restore();
}
function fishIcon(cvs, sk, t) {
  var c = cvs.getContext('2d'), w = cvs.width, h = cvs.height, s = Math.min(w / 52, h / 40);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  c.setTransform(s, 0, 0, s, w / 2 + 3 * s, h / 2); c.rotate(-0.08);
  drawFish(c, sk, t || 0, 0.3, 0.1, 0, false, 0);
}

// ---------------------------------------------------------------- world drawing
function drawSky(c, P, dR, now) {
  var g = c.createLinearGradient(0, VTOP, 0, GROUND);
  g.addColorStop(0, css(P.top)); g.addColorStop(0.55, css(P.mid)); g.addColorStop(1, css(P.bot));
  c.fillStyle = g; c.fillRect(-2, VTOP - 2, VW + 4, VBOT - VTOP + 4);
  var n = P.night;
  // stars
  var sa = Math.pow(Math.max(0, n - 0.15) / 0.85, 1.4);
  if (sa > 0.01) {
    var off = dR * 0.015, span = 2400;
    c.fillStyle = '#fff';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], x = ((s.x - off) % span + span) % span;
      if (x > VW + 4) continue;
      var y = VTOP + s.y * (420 - VTOP);
      c.globalAlpha = sa * (0.55 + 0.45 * Math.sin(now * s.sp + s.tw));
      if (s.s > 1.6) star4(c, x, y, s.s * 1.6); else { c.beginPath(); c.arc(x, y, s.s * 0.7, 0, 6.283); c.fill(); }
    }
    c.globalAlpha = 1;
  }
  // aurora
  var aa = Math.max(0, n - 0.55) / 0.45;
  if (aa > 0.01) {
    c.save(); c.globalCompositeOperation = 'lighter';
    for (var b = 0; b < 2; b++) {
      var base = 120 + b * 60, amp = 26 + b * 10, k = 0.006 - b * 0.0015, ph = now * (0.25 + b * 0.1) + b * 2 - dR * 0.0004;
      var ag = c.createLinearGradient(0, base - 70, 0, base + 60);
      ag.addColorStop(0, 'rgba(120,90,255,0)'); ag.addColorStop(0.45, b ? 'rgba(170,110,255,' + 0.16 * aa + ')' : 'rgba(90,255,190,' + 0.2 * aa + ')');
      ag.addColorStop(1, 'rgba(60,200,255,0)');
      c.fillStyle = ag; c.beginPath(); c.moveTo(-10, base + 60);
      for (var x2 = -10; x2 <= VW + 20; x2 += 20) c.lineTo(x2, base + Math.sin(x2 * k + ph) * amp - 60 + Math.sin(x2 * k * 2.7 + ph * 1.3) * 10);
      for (x2 = VW + 20; x2 >= -10; x2 -= 20) c.lineTo(x2, base + Math.sin(x2 * k + ph) * amp + 40);
      c.closePath(); c.fill();
    }
    c.restore();
  }
  // sun / moon
  var cx = VW * 0.74, sy = P.sunY, sunA = 1 - n, moonA = clamp((n - 0.4) / 0.6, 0, 1);
  if (sunA > 0.02) {
    var sg = c.createRadialGradient(cx, sy, 6, cx, sy, 150);
    sg.addColorStop(0, css(P.sun, 0.55 * sunA)); sg.addColorStop(1, css(P.sun, 0));
    c.fillStyle = sg; c.beginPath(); c.arc(cx, sy, 150, 0, 6.283); c.fill();
    c.fillStyle = css(mixc(P.sun, [255, 255, 255], 0.4), sunA); c.beginPath(); c.arc(cx, sy, 34, 0, 6.283); c.fill();
  }
  if (moonA > 0.02) {
    var mx = VW * 0.24, my = 96;
    var mg = c.createRadialGradient(mx, my, 4, mx, my, 110);
    mg.addColorStop(0, 'rgba(200,215,255,' + 0.3 * moonA + ')'); mg.addColorStop(1, 'rgba(200,215,255,0)');
    c.fillStyle = mg; c.beginPath(); c.arc(mx, my, 110, 0, 6.283); c.fill();
    c.fillStyle = 'rgba(240,244,255,' + moonA + ')'; c.beginPath(); c.arc(mx, my, 24, 0, 6.283); c.fill();
    c.fillStyle = css(P.top, moonA * 0.95); c.beginPath(); c.arc(mx + 10, my - 6, 21, 0, 6.283); c.fill();
  }
}
function drawIsland(c, x, y, w, sd, col, top, waterfall, now) {
  var h = w * (0.55 + hash(sd, 3) * 0.3);
  c.fillStyle = col; c.beginPath(); c.moveTo(x - w / 2, y);
  var n = 6;
  for (var i = 0; i <= n; i++) {
    var px = x - w / 2 + (w * i) / n, py = y + (Math.sin((i / n) * Math.PI)) * h * (0.6 + hash(sd + i, 5) * 0.5);
    c.lineTo(px, py);
  }
  c.closePath(); c.fill();
  c.fillStyle = top; c.beginPath(); c.ellipse(x, y, w / 2 + 2, 7 + w * 0.03, 0, 0, 6.283); c.fill();
  var trees = 1 + Math.floor(hash(sd, 9) * 3);
  for (var t = 0; t < trees; t++) {
    var tx = x - w * 0.3 + hash(sd + t, 11) * w * 0.6, ts = 6 + hash(sd + t, 13) * 8;
    c.beginPath(); c.arc(tx, y - ts * 0.9, ts, 0, 6.283); c.arc(tx + ts * 0.7, y - ts * 0.6, ts * 0.7, 0, 6.283); c.fill();
  }
  if (waterfall) {
    var wx = x + w * 0.22;
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(wx, y, 3, h * 1.6);
    c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(wx - 2, y + h * 1.2 + Math.sin(now * 3) * 2, 7, h * 0.6);
  }
}
function drawCloud(c, x, y, s, col, sh, sd) {
  var n = 4 + Math.floor(hash(sd, 1) * 3), i, cx2, r;
  c.fillStyle = sh; c.beginPath();
  for (i = 0; i < n; i++) { cx2 = x + (i - (n - 1) / 2) * s * 0.55; r = s * (0.35 + hash(sd + i, 2) * 0.3) * (1 - Math.abs(i - (n - 1) / 2) / n * 0.6); c.moveTo(cx2 + r, y + 4); c.arc(cx2, y + 4, r, 0, 6.283); }
  c.fill();
  c.fillStyle = col; c.beginPath();
  for (i = 0; i < n; i++) { cx2 = x + (i - (n - 1) / 2) * s * 0.55; r = s * (0.35 + hash(sd + i, 2) * 0.3) * (1 - Math.abs(i - (n - 1) / 2) / n * 0.6); c.moveTo(cx2 + r, y - 2); c.arc(cx2, y - 2, r, 0, 6.283); }
  c.fill();
}
function layer(dR, par, spacing, fn) {
  var off = dR * par, i0 = Math.floor(off / spacing) - 1, i1 = Math.floor((off + VW) / spacing) + 1;
  for (var i = i0; i <= i1; i++) fn(i * spacing - off + (hash(i, par * 100) - 0.5) * spacing * 0.5, i);
}
function drawBack(c, P, dR, now) {
  var far = css(mixc(P.far, P.mid, 0.25)), farTop = css(mixc(P.far, [255, 255, 255], 0.12));
  layer(dR, 0.06, 260, function (x, i) {
    var y = 250 + hash(i, 21) * 130, w = 70 + hash(i, 22) * 110;
    drawIsland(c, x, y, w, i * 7 + 1, far, farTop, hash(i, 23) > 0.6, now);
  });
  var cs = css(mixc(P.cloud, P.mid, 0.35)), csh = css(mixc(P.cloudSh, P.mid, 0.35));
  layer(dR, 0.14, 230, function (x, i) { drawCloud(c, x, 70 + hash(i, 31) * 230, 40 + hash(i, 32) * 34, cs, csh, i * 13); });
  var mid = css(mixc(P.far, P.top, 0.35)), midTop = css(mixc(P.far, [120, 200, 120], 0.25));
  layer(dR, 0.3, 420, function (x, i) {
    if (hash(i, 41) < 0.45) return;
    var y = 420 + hash(i, 42) * 70, w = 50 + hash(i, 43) * 60;
    drawIsland(c, x, y, w, i * 5 + 3, mid, midTop, false, now);
  });
  var cn = css(P.cloud), cnh = css(P.cloudSh);
  layer(dR, 0.42, 340, function (x, i) { if (hash(i, 51) < 0.35) return; drawCloud(c, x, 40 + hash(i, 52) * 120, 54 + hash(i, 53) * 30, cn, cnh, i * 17 + 5); });
}
function drawSea(c, P, dR, now, front) {
  var y0 = front ? GROUND + 6 : GROUND - 16, par = front ? 1 : 0.7, sp = front ? 34 : 46, i0, i1, off = dR * par;
  var col = css(front ? P.sea : mixc(P.seaSh, P.sea, 0.35)), sh = css(front ? P.seaSh : mixc(P.seaSh, P.bot, 0.3));
  i0 = Math.floor(off / sp) - 2; i1 = Math.floor((off + VW) / sp) + 2;
  var i, x, r;
  c.fillStyle = sh; c.beginPath();
  for (i = i0; i <= i1; i++) { x = i * sp - off; r = sp * (0.62 + hash(i, front ? 61 : 62) * 0.38); var by = y0 + 4 + Math.sin(now * 1.4 + i) * 1.5; c.moveTo(x + r, by); c.arc(x, by, r, 0, 6.283); }
  c.rect(-4, y0 + 4, VW + 8, VBOT - y0);
  c.fill();
  c.fillStyle = col; c.beginPath();
  for (i = i0; i <= i1; i++) { x = i * sp - off; r = sp * (0.55 + hash(i, front ? 61 : 62) * 0.35); var by2 = y0 + 8 + Math.sin(now * 1.4 + i) * 1.5; c.moveTo(x + r, by2); c.arc(x, by2, r, 0, 6.283); }
  c.rect(-4, y0 + 14, VW + 8, VBOT - y0);
  c.fill();
  if (front) {
    var off2 = dR * 1.25, sp2 = 52, y2 = GROUND + 40;
    c.fillStyle = css(mixc(P.sea, P.seaSh, 0.25)); c.beginPath();
    for (i = Math.floor(off2 / sp2) - 2; i <= Math.floor((off2 + VW) / sp2) + 2; i++) {
      x = i * sp2 - off2; r = sp2 * (0.5 + hash(i, 63) * 0.4); var by3 = y2 + Math.sin(now * 1.1 + i * 1.7) * 2;
      c.moveTo(x + r, by3); c.arc(x, by3, r, 0, 6.283);
    }
    c.rect(-4, y2, VW + 8, VBOT - y2 + 4); c.fill();
    c.fillStyle = css(mixc(P.sea, [255, 255, 255], 0.5), 0.5); c.beginPath();
    for (i = Math.floor(off2 / sp2) - 2; i <= Math.floor((off2 + VW) / sp2) + 2; i++) {
      r = sp2 * (0.5 + hash(i, 63) * 0.4); x = i * sp2 - off2 - r * 0.25; var by4 = y2 - r * 0.62 + Math.sin(now * 1.1 + i * 1.7) * 2;
      c.moveTo(x + r * 0.42, by4); c.ellipse(x, by4, r * 0.42, r * 0.14, 0, 0, 6.283);
    }
    c.fill();
    var mg = c.createLinearGradient(0, GROUND + 10, 0, VBOT);
    mg.addColorStop(0, css(P.seaSh, 0)); mg.addColorStop(1, css(P.seaSh, 0.55));
    c.fillStyle = mg; c.fillRect(-4, GROUND + 10, VW + 8, VBOT - GROUND);
  }
}
var rockCache = [];
function rockCols(P) {
  var tint = mixc(P.mid, P.top, 0.4), L = P.light;
  rockCache = ROCKS.map(function (R) {
    function f(a, k) { return css(mixc(mul(a, L * (k || 1)), tint, 0.16)); }
    return { lt: f(R.lt), base: f(R.base), dk: f(R.dk), dk2: f(R.dk, 0.8), band: f(R.dk, 0.92), grass: f(R.grass), grassDk: f(R.grassDk),
      gem: css(mixc(R.gem, [255, 255, 255], 0.15)), gemRaw: R.gem, glow: P.night };
  });
}
function gemShape(c, x, y, s) { c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.6, y); c.lineTo(x, y + s * 0.9); c.lineTo(x - s * 0.6, y); c.closePath(); }
function drawGems(c, o, sx, y0, y1, RC, now) {
  for (var k = 0; k < 4; k++) {
    var gy = y0 + 30 + k * 86 + hash(o.seed, k) * 30;
    if (gy > y1 - 12 || gy < y0 + 10) continue;
    var gx = sx + INSET + 12 + hash(o.seed, k + 7) * (OW - INSET * 2 - 24), gs = 5 + hash(o.seed, k + 3) * 4;
    if (RC.glow > 0.2) {
      c.save(); c.globalCompositeOperation = 'lighter';
      var gg = c.createRadialGradient(gx, gy, 1, gx, gy, gs * 4);
      gg.addColorStop(0, css(RC.gemRaw, 0.5 * RC.glow * (0.7 + 0.3 * Math.sin(now * 2 + k)))); gg.addColorStop(1, css(RC.gemRaw, 0));
      c.fillStyle = gg; c.beginPath(); c.arc(gx, gy, gs * 4, 0, 6.283); c.fill(); c.restore();
    }
    c.fillStyle = RC.gem; gemShape(c, gx, gy, gs); c.fill();
    c.fillStyle = 'rgba(255,255,255,.65)'; gemShape(c, gx - gs * 0.15, gy - gs * 0.25, gs * 0.35); c.fill();
  }
}
function drawBody(c, o, sx, y0, y1, RC, now, fromTop) {
  var bx = sx + INSET, bw = OW - INSET * 2;
  if (y1 <= y0) return;
  var g = c.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, RC.lt); g.addColorStop(0.32, RC.base); g.addColorStop(1, RC.dk);
  c.fillStyle = g; c.fillRect(bx, y0, bw, y1 - y0);
  // strata
  var ph = hash(o.seed, 2) * 30, start = fromTop ? y1 : y0, dir = fromTop ? -1 : 1;
  c.fillStyle = RC.band;
  for (var k = 0; k < 40; k++) {
    var y = start + dir * (20 + k * 32 + ph);
    if (y < y0 - 4 || y > y1 + 4) break;
    var wob = Math.sin(o.seed + k) * 3;
    c.globalAlpha = 0.5; c.fillRect(bx, y + wob, bw, 3); c.globalAlpha = 0.25; c.fillRect(bx, y + wob + 5, bw, 2);
  }
  c.globalAlpha = 1;
  // edge highlight and moss
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(bx + 3, y0, 3, y1 - y0);
  c.fillStyle = RC.grassDk;
  for (var m = 0; m < 3; m++) {
    var my = fromTop ? y1 - 40 - m * 110 - hash(o.seed, m + 20) * 40 : y0 + 50 + m * 110 + hash(o.seed, m + 20) * 40;
    if (my < y0 + 6 || my > y1 - 6) continue;
    var left = hash(o.seed, m + 30) > 0.5, mx = left ? bx : bx + bw;
    c.beginPath(); c.ellipse(mx, my, 6, 12 + hash(o.seed, m) * 10, 0, 0, 6.283); c.fill();
  }
  drawGems(c, o, sx, y0, y1, RC, now);
}
function drawObstacle(c, o, sx, top, bot, now) {
  var RC = rockCache[o.seed % 3], i;
  // bottom spire
  drawBody(c, o, sx, bot + CAP - 6, VBOT + 2, RC, now, false);
  c.fillStyle = 'rgba(10,14,40,.22)'; c.fillRect(sx + INSET, bot + CAP - 6, OW - INSET * 2, 12);
  var cg = c.createLinearGradient(0, bot, 0, bot + CAP);
  cg.addColorStop(0, RC.lt); cg.addColorStop(0.55, RC.base); cg.addColorStop(1, RC.dk);
  c.fillStyle = cg; rrect(c, sx, bot, OW, CAP, 10); c.fill();
  c.fillStyle = RC.grassDk; rrect(c, sx, bot, OW, 11, 8); c.fill();
  c.fillStyle = RC.grass; rrect(c, sx + 1, bot - 1, OW - 2, 8, 7); c.fill();
  c.beginPath();
  for (i = 0; i < 7; i++) { var gx = sx + 6 + i * ((OW - 12) / 6), gh = 3 + hash(o.seed, i + 40) * 4; c.moveTo(gx - 3, bot + 1); c.lineTo(gx, bot - gh); c.lineTo(gx + 3, bot + 1); }
  c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; rrect(c, sx + 5, bot + 1, OW * 0.5, 2.5, 2); c.fill();
  // little flower or gem on the lip
  var fx = sx + 14 + hash(o.seed, 50) * (OW - 28);
  c.fillStyle = RC.gem; gemShape(c, fx, bot + 17, 4.5); c.fill();
  // top spire
  drawBody(c, o, sx, VTOP - 2, top - CAP + 6, RC, now, true);
  c.fillStyle = 'rgba(10,14,40,.18)'; c.fillRect(sx + INSET, top - CAP - 4, OW - INSET * 2, 10);
  var tg = c.createLinearGradient(0, top - CAP, 0, top);
  tg.addColorStop(0, RC.base); tg.addColorStop(0.6, RC.dk); tg.addColorStop(1, RC.dk2);
  c.fillStyle = tg; rrect(c, sx, top - CAP, OW, CAP, 10); c.fill();
  c.fillStyle = 'rgba(255,255,255,.22)'; rrect(c, sx + 4, top - CAP + 3, OW - 8, 3, 2); c.fill();
  // hanging moss & crystal teeth inside the cap
  c.fillStyle = RC.grassDk;
  for (i = 0; i < 5; i++) { var mx = sx + 10 + i * ((OW - 20) / 4), mh = 4 + hash(o.seed, i + 60) * 5; c.beginPath(); c.ellipse(mx, top - 3, 5, mh * 0.6, 0, 0, 6.283); c.fill(); }
  c.fillStyle = RC.gem;
  for (i = 0; i < 3; i++) { var tx = sx + 18 + i * 22 + hash(o.seed, i + 70) * 8; c.beginPath(); c.moveTo(tx - 4, top - 10); c.lineTo(tx, top - 3); c.lineTo(tx + 4, top - 10); c.closePath(); c.fill(); }
}
function drawGate(c, o, sx, cy, gap, now, alpha) {
  var x = sx + OW / 2, f = o.flash;
  c.save();
  c.globalAlpha = (o.scored ? 0.08 : 0.2) * alpha + f * 0.7;
  c.strokeStyle = '#fff'; c.lineWidth = 2 + f * 3; c.setLineDash([3, 9]); c.lineDashOffset = -now * 30;
  c.beginPath(); c.ellipse(x, cy, 9 + f * 30, gap * 0.4 + f * 20, 0, 0, 6.283); c.stroke();
  c.restore();
  if (!o.scored) {
    c.fillStyle = 'rgba(255,255,255,.55)';
    for (var k = 0; k < 3; k++) {
      var t = (now * 0.6 + k / 3) % 1, yy = cy - gap * 0.35 + t * gap * 0.7;
      c.globalAlpha = Math.sin(t * Math.PI) * 0.6 * alpha; c.beginPath(); c.arc(x + Math.sin(now * 2 + k * 2) * 6, yy, 1.8, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;
  }
}

// ---------------------------------------------------------------- game state & UI
var game = new E.Game(null, 400), demo = new E.Game(null, 400);
var mode = 'title', paused = false, countdown = 0, overAt = 0, lockUntil = 0, lastHitKind = '';
var fishVis = { rot: 0, finT: 9, blinkT: 2, blink: 0, sq: 0 };
var shake = 0, flash = 0, flashCol = '255,255,255', phase = 0, phaseBase = 0, prevD = 0, prevY = 0, prevT = 0, trailT = 0, deadSpin = 0;
var bestAtStart = 0, toastedBest = false, runId = 0;
var scoreEl = $('#score'), toastEl = $('#toast');

function setScreen(id) {
  ['title', 'ready', 'over', 'paused'].forEach(function (s) { $('#' + s).classList.toggle('show', s === id); });
}
function medalSVG(tier, uid) {
  var C = [null, ['#ffcfa0', '#e0823f', '#9a4a1e'], ['#ffffff', '#c9d4e6', '#7f8eaa'], ['#fff6b0', '#ffc933', '#c27a10'], ['#e8fbff', '#9ce6ff', '#8a6cff']][tier];
  if (!C) return '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.35)" stroke-width="2.5" stroke-dasharray="5 5"/><path d="M24 32a8 6 0 1 0 16 0a8 6 0 1 0-16 0M24 32l-6-5v10z" fill="rgba(255,255,255,.25)"/></svg>';
  var id = 'mg' + tier + (uid || '');
  return '<svg viewBox="0 0 64 64"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + C[0] + '"/><stop offset=".55" stop-color="' + C[1] + '"/><stop offset="1" stop-color="' + C[2] + '"/></linearGradient>' +
    (tier === 4 ? '<linearGradient id="' + id + 'b" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff9ad8"/><stop offset=".5" stop-color="#7ef0ff"/><stop offset="1" stop-color="#ffe17a"/></linearGradient>' : '') +
    '</defs><circle cx="32" cy="34" r="27" fill="rgba(10,16,44,.35)"/><circle cx="32" cy="32" r="27" fill="url(#' + id + ')"/>' +
    '<circle cx="32" cy="32" r="21" fill="none" stroke="' + (tier === 4 ? 'url(#' + id + 'b)' : 'rgba(255,255,255,.55)') + '" stroke-width="3"/>' +
    '<g fill="' + C[2] + '" opacity=".85"><ellipse cx="34" cy="32" rx="10" ry="7.5"/><path d="M25 32l-8-6.5v13z"/></g><circle cx="38" cy="30" r="2" fill="#fff"/>' +
    '<path d="M14 22a20 20 0 0 1 14-10" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/></svg>';
}
function buildTitle() {
  $('#tBest').textContent = save.best; $('#tRuns').textContent = save.runs;
  var t = tierFor(save.best); $('#tMedals').textContent = t + '/4';
  var sk = $('#skins'); sk.innerHTML = '';
  SKINS.forEach(function (s) {
    var b = document.createElement('button'), locked = save.best < s.need;
    b.className = 'skin' + (save.skin === s.id ? ' sel' : '') + (locked ? ' lock' : '');
    b.setAttribute('aria-label', locked ? s.name + ' fish, locked, reach a best of ' + s.need : s.name + ' fish');
    var cvs = document.createElement('canvas'); cvs.width = 104; cvs.height = 80; cvs.dataset.skin = s.id; b.appendChild(cvs);
    var sp = document.createElement('span'); sp.textContent = locked ? 'Best ' + s.need : s.name; b.appendChild(sp);
    if (locked) { var lk = document.createElement('div'); lk.className = 'lk'; lk.innerHTML = '<svg viewBox="0 0 12 12"><rect x="2.5" y="5.5" width="7" height="5" rx="1.2"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>'; b.appendChild(lk); }
    b.addEventListener('click', function () {
      Sfx.init();
      if (locked) { Sfx.deny(); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
      Sfx.click(); save.skin = s.id; persist(); buildTitle();
    });
    sk.appendChild(b); fishIcon(cvs, s, 0);
  });
  var md = $('#medals'); md.innerHTML = '';
  MEDALS.forEach(function (m, i) {
    var d = document.createElement('div'); d.className = 'medal' + (t > i ? '' : ' off');
    d.innerHTML = medalSVG(i + 1, 't') + '<span>' + m.name + ' · ' + m.need + '</span>'; md.appendChild(d);
  });
}
function toTitle() {
  mode = 'title'; paused = false; countdown = 0; runId++;
  setScreen('title'); scoreEl.classList.remove('on'); $('#pauseBtn').classList.add('hide');
  demo.reset(); demo.start(); prevD = demo.d; prevY = demo.y;
  phaseBase = Math.ceil(phase / 4 - 1e-6) * 4; titleT = 0;
  buildTitle();
}
var titleT = 0;
function toReady() {
  mode = 'ready'; paused = false; runId++;
  game.reset(); prevD = game.d; prevY = game.y; prevT = 0;
  parts.length = 0; fishVis.rot = 0; deadSpin = 0;
  phaseBase = Math.ceil(phase / 4 - 0.25) * 4;
  setScreen('ready'); scoreEl.textContent = '0'; scoreEl.classList.remove('on');
  $('#pauseBtn').classList.add('hide');
  bestAtStart = save.best; toastedBest = false;
}
function startPlay() {
  mode = 'play'; setScreen(null); GS.level(1);
  scoreEl.classList.add('on'); $('#pauseBtn').classList.remove('hide');
  game.flap();
}
function doFlap() {
  if (mode !== 'play' || paused || countdown > 0 || game.state !== 'play') return;
  game.flap();
}
function setPaused(p) {
  if (mode !== 'play' || game.state !== 'play') return;
  if (p && !paused) { paused = true; countdown = 0; $('#pScore').textContent = 'Score ' + game.score; setScreen('paused'); }
  else if (!p && paused) { paused = false; setScreen(null); game.vy = Math.min(game.vy, 0); countdown = 3; tickCount(); }
}
function tickCount() {
  var el = $('#count');
  if (countdown <= 0 || mode !== 'play' || paused) { el.classList.remove('on'); return; }
  el.textContent = countdown; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); Sfx.click();
  setTimeout(function () { if (paused) return; countdown--; tickCount(); }, 560);
}
function showToast(html) {
  toastEl.innerHTML = html; toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on');
  clearTimeout(showToast.t); showToast.t = setTimeout(function () { toastEl.classList.remove('on'); }, 1700);
}
function toOver() {
  mode = 'over'; overAt = performance.now(); lockUntil = overAt + 650;
  $('#pauseBtn').classList.add('hide'); scoreEl.classList.remove('on');
  var s = game.score, prevBest = save.best, newBest = s > prevBest;
  var unlocked = SKINS.filter(function (k) { return k.need > prevBest && k.need <= s; });
  save.runs++; save.total += s; if (newBest) save.best = s; persist(); GS.score(s);
  var t = tierFor(s);
  $('#overTitle').textContent = s >= 50 ? 'What a swim!' : lastHitKind === 'ground' ? 'Splashdown!' : 'Bonk!';
  var mw = $('#overMedal'); mw.innerHTML = medalSVG(t, 'o'); mw.classList.remove('in');
  $('#medalName').textContent = t ? MEDALS[t - 1].name + ' medal' : 'No medal yet';
  $('#ovScore').textContent = '0'; $('#ovBest').textContent = save.best;
  $('#newBest').classList.toggle('on', newBest && s > 0);
  var nx = MEDALS[t], bar = $('#nextBar');
  if (nx) {
    var lo = t ? MEDALS[t - 1].need : 0;
    $('#nextLab').textContent = (nx.need - s) + ' more for ' + nx.name; $('#nextNum').textContent = s + ' / ' + nx.need;
    bar.style.transition = 'none'; bar.style.width = '0'; void bar.offsetWidth; bar.style.transition = '';
    setTimeout(function () { bar.style.width = Math.max(3, s / nx.need * 100) + '%'; }, 450);
  } else { $('#nextLab').textContent = 'Every medal won. Legendary!'; $('#nextNum').textContent = ''; bar.style.width = '100%'; }
  var un = $('#unlock');
  if (unlocked.length) {
    var k = unlocked[unlocked.length - 1]; un.classList.add('on'); fishIcon($('#unlockFish'), k, 0);
    $('#unlockTxt').textContent = 'New fish unlocked: ' + k.name + '!';
  } else un.classList.remove('on');
  setScreen('over');
  // count up
  var t0 = performance.now(), dur = Math.min(900, 200 + s * 25);
  (function up() {
    var k2 = Math.min(1, (performance.now() - t0) / dur);
    $('#ovScore').textContent = Math.round(s * (1 - Math.pow(1 - k2, 3)));
    if (k2 < 1 && mode === 'over') requestAnimationFrame(up);
    else {
      if (t) { mw.classList.add('in'); }
      if (newBest && s > 0 && prevBest > 0) { Sfx.best(); confetti(); } else if (newBest && s > 0 && !t) Sfx.medal(); else if (t) Sfx.medal();
    }
  })();
}
function confetti() {
  var cols = ['#ffe06a', '#ff7aa8', '#5ee6ff', '#3ad0c4', '#ffffff', '#ff9d3a'];
  for (var i = 0; i < 70; i++) emit({ k: 'conf', x: game.d + Math.random() * VW, y: VTOP - 10 - Math.random() * 60, vx: (Math.random() - 0.5) * 80, vy: 80 + Math.random() * 140, g: 60, drag: 0.01,
    life: 0, max: 2.5 + Math.random() * 1.5, s: 3 + Math.random() * 3, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
}

// ---------------------------------------------------------------- events from the sim
function handleEvents(g) {
  var fx = g.fishX() + g.d;
  for (var i = 0; i < g.events.length; i++) {
    var e = g.events[i];
    if (e.type === 'flap') {
      Sfx.flap(); fishVis.finT = 0; fishVis.sq = 1;
      burst(fx - 14, g.y + 8, 3, { k: 'bub', sp0: 30, sp1: 90, a0: 1.6, spread: 1.6, vy: 40, g: -60, drag: 0.04, life0: 0.4, life1: 0.8, s0: 2, s1: 4.5 });
      burst(fx - 10, g.y + 10, 4, { k: 'dot', sp0: 40, sp1: 120, a0: 1.8, spread: 1.4, g: 200, drag: 0.05, life0: 0.25, life1: 0.45, s0: 1.2, s1: 2.4, c: 'rgba(255,255,255,.9)' });
    } else if (e.type === 'score') {
      var o = e.obs, c = E.center(o, g.t);
      Sfx.score(e.score);
      emit({ k: 'ring', x: o.x + OW / 2, y: c, vx: 0, vy: 0, g: 0, drag: 0, life: 0, max: 0.55, s: o.gap * 0.32, c: 'rgba(255,255,255,.95)', r: 0, vr: 0 });
      burst(o.x + OW / 2, c, 10, { k: 'spark', sp0: 60, sp1: 190, drag: 0.06, life0: 0.4, life1: 0.7, s0: 3, s1: 6, c: e.score % 10 === 0 ? '#ffe06a' : '#ffffff' });
      emit({ k: 'txt', x: fx + 24, y: g.y - 34, vx: 0, vy: -46, g: 0, drag: 0.02, life: 0, max: 0.9, s: 1, c: '+1', c2: e.score % 10 === 0 ? '#ffe06a' : '#fff', r: 0, vr: 0 });
      scoreEl.textContent = e.score; scoreEl.classList.remove('pop'); void scoreEl.offsetWidth; scoreEl.classList.add('pop');
      for (var m = 0; m < MEDALS.length; m++) if (e.score === MEDALS[m].need) {
        showToast(medalSVG(m + 1, 'x') + MEDALS[m].name + ' medal!'); Sfx.medal();
        burst(fx, g.y, 26, { k: 'spark', sp0: 80, sp1: 260, drag: 0.05, life0: 0.5, life1: 0.9, s0: 3, s1: 6, c: '#ffe06a' });
      }
      if (!toastedBest && bestAtStart > 0 && e.score === bestAtStart + 1) { toastedBest = true; if (e.score % 10 && MEDALS.every(function (M) { return M.need !== e.score; })) showToast('<span style="font-size:22px;padding-left:6px">★</span>New best!'); }
    } else if (e.type === 'hit') {
      lastHitKind = 'hit'; Sfx.hit(); setTimeout(function () { if (game.state === 'dead') Sfx.fall(); }, 60);
      shake = reduceMotion ? 4 : 13; flash = 0.75; flashCol = '255,255,255';
      var sk = skinCols(skinById(save.skin), performance.now() / 1000);
      burst(fx + 10, g.y, 16, { k: 'spark', sp0: 90, sp1: 280, drag: 0.06, life0: 0.35, life1: 0.7, s0: 3, s1: 7, c: '#fff6c8' });
      burst(fx, g.y, 10, { k: 'dot', sp0: 60, sp1: 200, g: 500, drag: 0.02, life0: 0.5, life1: 0.9, s0: 2, s1: 3.5, c: css(sk.fin) });
      if (navigator.vibrate) try { navigator.vibrate(40); } catch (er) {}
    } else if (e.type === 'ground' || e.type === 'land') {
      if (e.type === 'ground') { lastHitKind = 'ground'; Sfx.hit(); flash = 0.5; }
      Sfx.splash(); shake = Math.max(shake, reduceMotion ? 3 : 8);
      var P = palAt(phase);
      burst(fx, GROUND + 4, 18, { k: 'puff', sp0: 60, sp1: 220, a0: -Math.PI * 0.95, spread: Math.PI * 0.9, g: 260, drag: 0.04, life0: 0.5, life1: 1, s0: 6, s1: 13, c: css(mixc(P.sea, [255, 255, 255], 0.3)) });
      burst(fx, GROUND, 8, { k: 'bub', sp0: 40, sp1: 140, a0: -Math.PI * 0.9, spread: Math.PI * 0.8, g: -40, drag: 0.04, life0: 0.6, life1: 1.1, s0: 2, s1: 5 });
      if (navigator.vibrate && e.type === 'ground') try { navigator.vibrate(50); } catch (er) {}
      (function (id) { setTimeout(function () { if (id === runId && mode === 'play') toOver(); }, e.type === 'ground' ? 650 : 450); })(runId);
    }
  }
  g.events.length = 0;
}

// ---------------------------------------------------------------- loop
var STEP = 1 / 120, acc = 0, last = performance.now(), clock = 0;
var failed = false;
function tick(dt) {
  if (mode === 'title') {
    prevD = demo.d; prevY = demo.y; prevT = demo.t;
    if (E.autopilot(demo, 14)) demo.flap();
    demo.step(dt); demo.events.length = 0;
    if (demo.state !== 'play') { demo.reset(); demo.start(); prevD = demo.d; prevY = demo.y; parts.length = 0; }
    titleT += dt;
    return;
  }
  prevD = game.d; prevY = game.y; prevT = game.t;
  if (mode === 'play' && (paused || countdown > 0)) return;
  game.step(dt);
  if (game.events.length) handleEvents(game);
}
function render(dt, alpha) {
  var g = mode === 'title' ? demo : game;
  var dR = lerp(prevD, g.d, alpha), yR = lerp(prevY, g.y, alpha), tR = lerp(prevT, g.t, alpha);
  if (Math.abs(g.d - prevD) > 200) dR = g.d;
  var now = clock;
  // phase of day
  var target = mode === 'title' ? phaseBase + titleT / 11 : phaseBase + Math.floor(game.score / 15);
  var diff = target - phase;
  phase += diff > 0 ? Math.min(diff, dt * (diff > 1.2 ? 1.4 : 0.35)) : diff * Math.min(1, dt * 2);
  var P = palAt(phase); rockCols(P);
  // shake
  var sx = 0, sy = 0;
  if (shake > 0.1) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= Math.pow(0.004, dt); } else shake = 0;
  var k = DPR * SC;
  ctx.setTransform(k, 0, 0, k, sx * k, (sy - VTOP) * k);
  drawSky(ctx, P, dR, now);
  drawBack(ctx, P, dR, now);
  drawSea(ctx, P, dR, now, false);
  // obstacles
  var obs = g.obs;
  for (var i = 0; i < obs.length; i++) {
    var o = obs[i], ox = o.x - dR;
    if (ox > VW + 10 || ox + OW < -10) continue;
    var c = E.center(o, tR), top = c - o.gap / 2, bot = c + o.gap / 2;
    if (o.flash > 0) o.flash = Math.max(0, o.flash - dt * 2.2);
    drawGate(ctx, o, ox, c, o.gap, now, mode === 'title' ? 0.5 : 1);
    drawObstacle(ctx, o, ox, top, bot, now);
  }
  // trail bubbles
  var fxs = g.fishX(), sk = skinById(mode === 'title' ? save.skin : save.skin);
  if ((g.state === 'play' || g.state === 'ready') && !paused) {
    trailT += dt;
    if (trailT > 0.11) { trailT = 0; emit({ k: 'bub', x: dR + fxs - 22, y: yR + (Math.random() - 0.5) * 8, vx: -20, vy: -12 - Math.random() * 20, g: -10, drag: 0.02, life: 0, max: 0.7 + Math.random() * 0.4, s: 1.4 + Math.random() * 2, r: 0, vr: 0 }); }
  }
  if (!paused) updParts(dt);
  drawParts(ctx, dR);
  // fish
  var st = g.state;
  if (st === 'play' || st === 'ready') {
    var tgt = st === 'ready' ? g.vy / 900 : clamp(g.vy / 700, -0.5, 1.2);
    if (g.vy < 0) fishVis.rot += (tgt - fishVis.rot) * Math.min(1, dt * 18); else fishVis.rot += (tgt - fishVis.rot) * Math.min(1, dt * 6);
    deadSpin = 0;
  } else if (st === 'dead') { deadSpin += dt * 9; fishVis.rot = Math.min(fishVis.rot + dt * 6, 1.4) + 0 * deadSpin; }
  else if (st === 'over') fishVis.rot += (1.35 - fishVis.rot) * Math.min(1, dt * 8);
  if (!paused) { fishVis.finT += dt; fishVis.blinkT -= dt; fishVis.sq = Math.max(0, fishVis.sq - dt * 6); }
  if (fishVis.blinkT < 0) { fishVis.blink = 1; if (fishVis.blinkT < -0.12) { fishVis.blinkT = 2 + Math.random() * 3; fishVis.blink = 0; } }
  var ft = fishVis.finT, fin = ft < 0.22 ? lerp(-1.25, 0.75, smooth(ft / 0.22)) : 0.35 + Math.sin(now * 7) * 0.22;
  var dead = st === 'dead' || st === 'over';
  var tail = dead ? 0 : Math.sin(now * (st === 'play' ? 15 : 9)) * 0.22 + (ft < 0.3 ? Math.sin(ft * 30) * 0.25 : 0);
  var sq = fishVis.sq, yy = st === 'over' ? GROUND - 6 + Math.sin(now * 2) * 2 : yR;
  ctx.save(); ctx.translate(fxs, yy); ctx.rotate(fishVis.rot); ctx.scale(1 - sq * 0.08, 1 + sq * 0.1);
  drawFish(ctx, sk, now, fin, tail, fishVis.blink, dead, P.night);
  ctx.restore();
  // cloud sea in front
  drawSea(ctx, P, dR, now, true);
  // flash + vignette
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (flash > 0.01) { ctx.fillStyle = 'rgba(' + flashCol + ',' + flash + ')'; ctx.fillRect(0, 0, CW, CH); flash *= Math.pow(0.002, dt); }
  var vg = ctx.createRadialGradient(CW / 2, CH * 0.45, Math.min(CW, CH) * 0.35, CW / 2, CH * 0.5, Math.max(CW, CH) * 0.8);
  vg.addColorStop(0, 'rgba(8,10,40,0)'); vg.addColorStop(1, 'rgba(8,10,40,' + (0.16 + P.night * 0.18) + ')');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, CW, CH);
}
function frame(t) {
  var dt = (t - last) / 1000; last = t;
  if (!(dt > 0)) dt = 0; if (dt > 0.1) dt = 0.1;
  clock += dt;
  try {
    if (!(mode === 'play' && paused)) { acc += dt; var n = 0; while (acc >= STEP && n < 20) { tick(STEP); acc -= STEP; n++; } if (n >= 20) acc = 0; }
    render(dt, paused ? 1 : acc / STEP);
  } catch (err) { if (!failed) { failed = true; console.error(err); } }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- input
function primary() {
  Sfx.init();
  if (mode === 'ready') startPlay();
  else if (mode === 'play') doFlap();
}
$('#stage').addEventListener('pointerdown', function (e) {
  if (e.target.closest('button') || e.target.closest('.card')) return;
  if (e.button != null && e.button > 0) return;
  e.preventDefault(); primary();
}, { passive: false });
document.addEventListener('keydown', function (e) {
  var k = e.key;
  if (k === ' ' || k === 'Spacebar' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Enter') {
    if (e.target && e.target.tagName === 'BUTTON' && k === 'Enter') return;
    e.preventDefault(); if (e.repeat) return;
    Sfx.init();
    if (mode === 'title') { Sfx.click(); toReady(); }
    else if (mode === 'over') { if (performance.now() > lockUntil) { Sfx.click(); toReady(); } }
    else if (mode === 'play' && paused) setPaused(false);
    else primary();
  } else if (k === 'Escape' || k === 'p' || k === 'P') { if (mode === 'play') setPaused(!paused); }
  else if (k === 'm' || k === 'M') toggleMute();
});
function bindBtn(id, fn) { $(id).addEventListener('click', function (e) { e.stopPropagation(); Sfx.init(); Sfx.click(); fn(); }); }
bindBtn('#playBtn', toReady);
bindBtn('#againBtn', function () { if (performance.now() > lockUntil) toReady(); });
bindBtn('#homeBtn', toTitle);
bindBtn('#pauseBtn', function () { setPaused(true); });
bindBtn('#resumeBtn', function () { setPaused(false); });
bindBtn('#quitBtn', function () { paused = false; toTitle(); });
$('#muteBtn').addEventListener('click', function (e) { e.stopPropagation(); toggleMute(); });
function muteIcon() {
  $('#muteIcon').innerHTML = Sfx.muted
    ? '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'
    : '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>';
  $('#muteBtn').setAttribute('aria-label', Sfx.muted ? 'Turn sound on' : 'Mute sound');
  $('#muteBtn').classList.toggle('off', Sfx.muted);
}
function toggleMute() { Sfx.init(); Sfx.setMuted(!Sfx.muted); save.muted = Sfx.muted; persist(); try { localStorage.setItem('oolo.sound.muted', save.muted ? '1' : '0'); } catch (e) {} muteIcon(); if (!Sfx.muted) Sfx.click(); }
document.addEventListener('visibilitychange', function () { if (document.hidden) setPaused(true); });
window.addEventListener('blur', function () { setPaused(true); });
window.addEventListener('resize', resize);
document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

// logo fish
var logoC = $('#logoFish');
(function logoLoop() {
  if (mode === 'title') {
    var c = logoC.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, logoC.width, logoC.height);
    var ft = (clock % 1.4), fin = ft < 0.22 ? lerp(-1.25, 0.75, smooth(ft / 0.22)) : 0.35 + Math.sin(clock * 7) * 0.2;
    c.setTransform(2.6, 0, 0, 2.6, 92, 70); c.rotate(-0.18 + Math.sin(clock * 2) * 0.06);
    drawFish(c, skinById(save.skin), clock, fin, Math.sin(clock * 10) * 0.25, 0, false, 0);
  }
  requestAnimationFrame(logoLoop);
})();

resize(); muteIcon(); toTitle();
requestAnimationFrame(function (t) { last = t; frame(t); });
})();
