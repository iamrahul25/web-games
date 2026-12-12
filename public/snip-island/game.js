/* Snip Island: swipe across the sea to cut the island and keep predators away from their prey. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.SNIP_LEVELS, TOTAL = LEVELS.length;
  const KEY = 'snip-island-v1';
  const BW = 400, BH = 640, CELL = 4, GW = BW / CELL, GH = BH / CELL, HALF = 6;
  const TAU = Math.PI * 2;
  const EATS = { w: 'lb', f: 'cb' };
  const NAMES = { w: 'wolf', f: 'fox', l: 'lamb', b: 'bunny', c: 'chick' };

  let prog = { unlocked: 1, stars: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null, noise = null;
  function A() {
    if (!soundOn) return null;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function hiss(dur, freq, vol, delay = 0, q = 1) {
    const a = A(); if (!a) return;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + delay;
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + dur);
  }
  const sfx = {
    snip: (n) => { for (let i = 0; i < n; i++) { hiss(0.06, 4200, 0.18, i * 0.09, 3); tone(2200, 0.04, 'square', 0.02, i * 0.09); } },
    split: () => { hiss(0.5, 700, 0.12, 0, 0.7); tone(180, 0.3, 'sine', 0.08, 0, 90); },
    bad: () => { tone(220, 0.18, 'square', 0.04, 0, 160); tone(180, 0.2, 'square', 0.03, 0.08, 120); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.07, i * 0.09)),
    growl: () => { tone(110, 0.5, 'sawtooth', 0.05, 0, 80); hiss(0.4, 300, 0.08); },
    chomp: () => { hiss(0.12, 900, 0.25); tone(140, 0.12, 'square', 0.06, 0.02, 60); },
    lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'sine', 0.07, 0.3 + i * 0.14)),
    bleat: () => { tone(620, 0.35, 'triangle', 0.04, 0, 560); },
    hint: () => [1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.05, i * 0.06)),
    tap: () => tone(660, 0.05, 'sine', 0.05),
  };

  // ---------- geometry ----------
  function rngOf(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function blobPoly(b) {
    const pts = [];
    for (let i = 0; i < 180; i++) { const a = (i / 180) * TAU; let r = 1; for (const [k, amp, ph] of b.h) r += amp * Math.sin(k * a + ph); pts.push([b.x + Math.cos(a) * b.r * r * b.sx, b.y + Math.sin(a) * b.r * r]); }
    return pts;
  }
  function pip(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function segDist(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); }
  const cellOf = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i < 0 || j < 0 || i >= GW || j >= GH ? -1 : j * GW + i; };
  function label(m) {
    const lab = new Int32Array(GW * GH).fill(-1), sizes = [];
    for (let s = 0; s < m.length; s++) {
      if (!m[s] || lab[s] >= 0) continue;
      const id = sizes.length, st = [s]; lab[s] = id; let n = 0;
      while (st.length) { const k = st.pop(); n++; const i = k % GW, j = (k / GW) | 0; if (i + 1 < GW && m[k + 1] && lab[k + 1] < 0) { lab[k + 1] = id; st.push(k + 1); } if (i > 0 && m[k - 1] && lab[k - 1] < 0) { lab[k - 1] = id; st.push(k - 1); } if (j + 1 < GH && m[k + GW] && lab[k + GW] < 0) { lab[k + GW] = id; st.push(k + GW); } if (j > 0 && m[k - GW] && lab[k - GW] < 0) { lab[k - GW] = id; st.push(k - GW); } }
      sizes.push(n);
    }
    return { lab, sizes };
  }
  function carve(m, x1, y1, x2, y2) {
    const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - HALF - 4) / CELL)), i1 = Math.min(GW - 1, Math.ceil((Math.max(x1, x2) + HALF + 4) / CELL));
    const j0 = Math.max(0, Math.floor((Math.min(y1, y2) - HALF - 4) / CELL)), j1 = Math.min(GH - 1, Math.ceil((Math.max(y1, y2) + HALF + 4) / CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * GW + i; if (m[k] && segDist(i * CELL + 2, j * CELL + 2, x1, y1, x2, y2) <= HALF) m[k] = 0; }
  }
  /** Marching squares: smooth outline loops for one piece. */
  function contour(lab, id) {
    const f = (i, j) => (i >= 0 && j >= 0 && i < GW && j < GH && lab[j * GW + i] === id ? 1 : 0);
    let i0 = GW, i1 = 0, j0 = GH, j1 = 0;
    for (let k = 0; k < lab.length; k++) if (lab[k] === id) { const i = k % GW, j = (k / GW) | 0; if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; }
    const adj = new Map(), pos = new Map();
    const link = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); (adj.get(b) || adj.set(b, []).get(b)).push(a); };
    for (let j = j0 - 1; j <= j1; j++) for (let i = i0 - 1; i <= i1; i++) {
      const a = f(i, j), b = f(i + 1, j), c = f(i + 1, j + 1), d = f(i, j + 1), idx = a * 8 + b * 4 + c * 2 + d;
      if (!idx || idx === 15) continue;
      const T = `h${i},${j}`, Rr = `v${i + 1},${j}`, B = `h${i},${j + 1}`, Lf = `v${i},${j}`;
      pos.set(T, [i * CELL + 4, j * CELL + 2]); pos.set(B, [i * CELL + 4, (j + 1) * CELL + 2]); pos.set(Lf, [i * CELL + 2, j * CELL + 4]); pos.set(Rr, [(i + 1) * CELL + 2, j * CELL + 4]);
      const S = { 1: [[Lf, B]], 2: [[B, Rr]], 3: [[Lf, Rr]], 4: [[T, Rr]], 5: [[Lf, T], [B, Rr]], 6: [[T, B]], 7: [[Lf, T]], 8: [[Lf, T]], 9: [[T, B]], 10: [[T, Rr], [Lf, B]], 11: [[T, Rr]], 12: [[Lf, Rr]], 13: [[B, Rr]], 14: [[Lf, B]] }[idx];
      for (const [p, q] of S) link(p, q);
    }
    const seen = new Set(), loops = [];
    for (const start of adj.keys()) {
      if (seen.has(start)) continue;
      const loop = []; let prev = null, cur = start;
      while (cur && !seen.has(cur)) { seen.add(cur); loop.push(pos.get(cur)); const nb = adj.get(cur); const nx = nb[0] !== prev ? nb[0] : nb[1]; prev = cur; cur = nx; }
      if (loop.length > 3) loops.push(loop);
    }
    // Chaikin smoothing
    return loops.map((l) => { let p = l;
      for (let it = 0; it < 3; it++) p = p.map((q, k) => { const a = p[(k + p.length - 1) % p.length], b = p[(k + 1) % p.length]; return [(a[0] + q[0] * 2 + b[0]) / 4, (a[1] + q[1] * 2 + b[1]) / 4]; });
      for (let it = 0; it < 2; it++) { const q = []; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } p = q; } return p; });
  }

  // ---------- animal art ----------
  const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  function eyes(c, x, y, sep, r, mood, dark = '#1d1410', look = 0) {
    for (const s of [-1, 1]) {
      const ex = x + s * sep;
      c.lineCap = 'round';
      if (mood === 'happy') { c.strokeStyle = dark; c.lineWidth = 1.6; c.beginPath(); c.arc(ex, y + 1, r * 0.9, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
      else if (mood === 'scared') {
        c.fillStyle = '#fff'; disc(c, ex, y, r * 1.25); c.fill(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 0.6; c.stroke();
        c.fillStyle = dark; disc(c, ex + look, y + 0.3, r * 0.45); c.fill();
      } else if (mood === 'angry' || mood === 'smug') {
        c.fillStyle = '#fff'; disc(c, ex, y, r); c.fill();
        c.fillStyle = dark; disc(c, ex - s * 0.4 + look, y + 0.4, r * 0.6); c.fill();
        c.strokeStyle = dark; c.lineWidth = 1.7; c.beginPath(); c.moveTo(ex - s * r * 1.3, y - r * 1.6); c.lineTo(ex + s * r * 0.9, y - r * 0.8); c.stroke();
      } else if (mood === 'sad') {
        c.fillStyle = dark; disc(c, ex, y + 0.5, r * 0.6); c.fill();
        c.strokeStyle = dark; c.lineWidth = 1.4; c.beginPath(); c.moveTo(ex - s * r * 1.1, y - r * 0.9); c.lineTo(ex + s * r * 0.9, y - r * 1.6); c.stroke();
      } else if (mood === 'blink') { c.strokeStyle = dark; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex - r, y); c.lineTo(ex + r, y); c.stroke(); }
      else { c.fillStyle = dark; disc(c, ex + look * 0.5, y, r * 0.75); c.fill(); c.fillStyle = '#fff'; disc(c, ex + look * 0.5 - r * 0.25, y - r * 0.3, r * 0.28); c.fill(); }
    }
  }
  function drawAnimal(c, a, now) {
    const t = now / 1000, walking = a.moving, pred = !!EATS[a.t];
    const mood = a.mood === 'blink' && now > a.blinkUntil ? (pred ? 'angry' : 'normal') : a.mood;
    const look = a.look || 0;
    c.save();
    c.translate(a.dx, a.dy);
    // shadow
    c.fillStyle = 'rgba(20,60,20,.28)'; ell(c, 0, 0, a.t === 'c' ? 9 : 13, 4.2); c.fill();
    let bob = Math.sin(t * 2.4 + a.seed) * 0.8;
    if (walking) bob = -Math.abs(Math.sin(t * 12 + a.seed)) * 3;
    if (a.mood === 'scared') c.translate(Math.sin(t * 50 + a.seed) * 0.7, 0);
    if (a.hop) { const k = (now - a.hop) / 1000; if (k > 0) bob -= Math.abs(Math.sin(k * 7)) * 10 * Math.max(0, 1 - k / 2.4); }
    c.translate(0, bob);
    c.scale(a.face, 1);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const legPh = walking ? Math.sin(t * 12 + a.seed) * 3 : 0;
    if (a.t === 'w' || a.t === 'f') {
      const fox = a.t === 'f';
      const body = fox ? '#f2832f' : '#8b95a8', dark = fox ? '#9c4614' : '#4d566a', light = fox ? '#fff3e3' : '#d9dee8';
      // tail
      const wag = Math.sin(t * (a.mood === 'smug' ? 9 : 3) + a.seed) * 0.25;
      c.save(); c.translate(9, -10); c.rotate(-0.5 + wag);
      c.fillStyle = body; c.strokeStyle = dark; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -4, 17, -16); c.quadraticCurveTo(8, -12, 0, -5); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = fox ? '#fffaf2' : '#c9ced8'; c.beginPath(); c.moveTo(17, -16); c.quadraticCurveTo(14, -10, 11, -10.5); c.quadraticCurveTo(14, -13, 17, -16); c.fill();
      c.restore();
      // legs
      c.fillStyle = dark;
      c.beginPath(); c.roundRect(-8, -7 + legPh * 0.3, 5, 7, 2); c.fill(); c.beginPath(); c.roundRect(3, -7 - legPh * 0.3, 5, 7, 2); c.fill();
      // body
      const g = c.createLinearGradient(0, -24, 0, -4); g.addColorStop(0, body); g.addColorStop(1, fox ? '#d9691d' : '#717b8f');
      c.fillStyle = g; c.strokeStyle = dark; c.lineWidth = 1.3; ell(c, 0, -13, 11, 9); c.fill(); c.stroke();
      c.fillStyle = light; ell(c, 0, -11, 6, 6); c.fill();
      // head
      c.save(); c.translate(0, -27);
      c.fillStyle = body; c.strokeStyle = dark;
      const earDrop = a.mood === 'sad' ? 0.6 : 0;
      for (const s of [-1, 1]) { c.save(); c.translate(s * 6, -7); c.rotate(s * (0.15 + earDrop)); c.beginPath(); c.moveTo(-4, 2); c.lineTo(0, fox ? -10 : -9); c.lineTo(4, 2); c.closePath(); c.fill(); c.stroke(); c.fillStyle = fox ? '#3b2417' : '#5b6477'; c.beginPath(); c.moveTo(-2, 1); c.lineTo(0, -5); c.lineTo(2, 1); c.fill(); c.fillStyle = body; c.restore(); }
      const hg = c.createRadialGradient(-3, -4, 1, 0, 0, 12); hg.addColorStop(0, fox ? '#ffa45c' : '#a7b0c2'); hg.addColorStop(1, body);
      c.fillStyle = hg; ell(c, 0, 0, 11, 9.5); c.fill(); c.stroke();
      c.fillStyle = light; ell(c, 0, 4, 6.5, 4.5); c.fill();
      if (fox) { c.fillStyle = light; ell(c, -6, 3, 4, 3, 0.4); c.fill(); ell(c, 6, 3, 4, 3, -0.4); c.fill(); }
      c.fillStyle = '#1d1410'; ell(c, 0, 1.8, 2.2, 1.6); c.fill();
      eyes(c, 0, -2.5, 4.4, 1.8, mood === 'normal' ? 'angry' : mood, '#1d1410', look);
      c.strokeStyle = '#1d1410'; c.lineWidth = 1.1;
      if (mood === 'sad') { c.beginPath(); c.arc(0, 8, 2.4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.fillStyle = '#7fd3ff'; ell(c, -9, -6, 1.6, 2.6); c.fill(); }
      else {
        c.beginPath(); c.moveTo(-3, 5.5); c.quadraticCurveTo(0, 7.5, 3.5, 5); c.stroke();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(1.8, 5.8); c.lineTo(2.4, 7.8); c.lineTo(3.1, 5.6); c.fill();
        if (a.mood === 'smug') { c.fillStyle = '#7fd3ff'; const dk = (t * 0.8 + a.seed) % 1; ell(c, -2, 7 + dk * 4, 0.9, 1.4 + dk); c.fill(); }
      }
      c.restore();
    } else if (a.t === 'l') {
      c.fillStyle = '#3e3d4a'; c.beginPath(); c.roundRect(-7, -6 + legPh * 0.3, 4, 6, 2); c.fill(); c.beginPath(); c.roundRect(3, -6 - legPh * 0.3, 4, 6, 2); c.fill();
      c.fillStyle = '#ffffff'; c.strokeStyle = '#b9b9c6'; c.lineWidth = 1;
      for (const [x, y, r] of [[-7, -12, 6], [0, -15, 7], [7, -12, 6], [-4, -8, 6], [4, -8, 6], [0, -20, 6]]) { disc(c, x, y, r); c.fill(); c.stroke(); }
      c.fillStyle = '#fff'; ell(c, 0, -13, 9, 7); c.fill();
      c.save(); c.translate(0, -24);
      c.fillStyle = '#4a4957'; for (const s of [-1, 1]) { ell(c, s * 8, -1, 4.5, 2.2, s * 0.4 + (a.mood === 'sad' || a.mood === 'scared' ? s * 0.4 : 0)); c.fill(); }
      c.fillStyle = '#fff'; for (const [x, y, r] of [[-4, -7, 4], [0, -9, 4], [4, -7, 4]]) { disc(c, x, y, r); c.fill(); }
      c.fillStyle = '#4a4957'; ell(c, 0, 0, 7, 7.5); c.fill();
      eyes(c, 0, -1, 3.2, 1.5, mood, '#ffffff', look);
      c.fillStyle = '#f6a3b5'; ell(c, 0, 4, 1.6, 1.1); c.fill();
      c.restore();
    } else if (a.t === 'b') {
      c.fillStyle = '#ffffff'; c.strokeStyle = '#c9bfc4'; c.lineWidth = 1.1;
      ell(c, -5, -2, 4, 2.6); c.fill(); c.stroke(); ell(c, 5, -2, 4, 2.6); c.fill(); c.stroke();
      ell(c, 0, -11, 9, 9); c.fill(); c.stroke();
      c.fillStyle = '#fbe7ee'; ell(c, 0, -9, 5, 5.5); c.fill();
      c.save(); c.translate(0, -25);
      const droop = a.mood === 'scared' || a.mood === 'sad' ? 0.55 : 0;
      for (const s of [-1, 1]) {
        c.save(); c.translate(s * 3.5, -6); c.rotate(s * (0.15 + droop + Math.max(0, Math.sin(t * 1.3 + a.seed * 3) - 0.9) * 2));
        c.fillStyle = '#fff'; ell(c, 0, -8, 3.2, 9); c.fill(); c.stroke();
        c.fillStyle = '#f7b2c8'; ell(c, 0, -8, 1.6, 6.5); c.fill(); c.restore();
      }
      c.fillStyle = '#fff'; ell(c, 0, 0, 9, 8); c.fill(); c.stroke();
      eyes(c, 0, -1, 3.8, 1.6, mood, '#2a1b20', look);
      c.fillStyle = '#ff8fab'; ell(c, 0, 2.8, 1.5, 1.1 + Math.max(0, Math.sin(t * 9 + a.seed)) * 0.3); c.fill();
      c.fillStyle = '#fff'; c.strokeStyle = '#c9bfc4'; c.lineWidth = 0.6; c.beginPath(); c.rect(-1.1, 4, 2.2, 2.2); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,120,150,.35)'; ell(c, -6, 3, 2, 1.2); c.fill(); ell(c, 6, 3, 2, 1.2); c.fill();
      c.restore();
    } else if (a.t === 'c') {
      c.strokeStyle = '#f08a12'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-3, -4); c.lineTo(-3, 0 + legPh * 0.2); c.moveTo(3, -4); c.lineTo(3, 0 - legPh * 0.2); c.stroke();
      const g = c.createRadialGradient(-3, -16, 2, 0, -11, 11); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#ffcf2e');
      c.fillStyle = g; c.strokeStyle = '#d99a0c'; c.lineWidth = 1.1; ell(c, 0, -11, 9, 9.5); c.fill(); c.stroke();
      const flap = Math.sin(t * (a.mood === 'scared' ? 30 : a.mood === 'happy' ? 20 : 2)) * 0.4;
      c.fillStyle = '#ffd94a'; for (const s of [-1, 1]) { c.save(); c.translate(s * 8, -10); c.rotate(s * (0.4 + flap)); ell(c, s * 2, 0, 3.4, 2.2); c.fill(); c.stroke(); c.restore(); }
      c.strokeStyle = '#d99a0c'; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(-2, -24, 1, -25); c.moveTo(0, -20); c.quadraticCurveTo(2, -24, 4, -23); c.stroke();
      eyes(c, 0, -13, 3.4, 1.4, mood, '#2a1b10', look);
      c.fillStyle = '#ff8a1e'; c.beginPath(); c.moveTo(-2.2, -10); c.lineTo(2.2, -10); c.lineTo(0, -7.5); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,120,80,.4)'; ell(c, -5.5, -9, 1.6, 1); c.fill(); ell(c, 5.5, -9, 1.6, 1); c.fill();
    }
    // sweat drop when scared
    if (a.mood === 'scared' && !pred) { c.fillStyle = '#8fdcff'; c.strokeStyle = '#3aa7d8'; c.lineWidth = 0.8; const yy = -30 + ((t * 0.9 + a.seed) % 1) * 6; c.beginPath(); c.moveTo(10, yy - 4); c.quadraticCurveTo(13, yy + 1, 10, yy + 2); c.quadraticCurveTo(7, yy + 1, 10, yy - 4); c.fill(); c.stroke(); }
    c.restore();
  }
  function drawRock(c, x, y, r) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(20,60,20,.3)'; ell(c, 2, 3, r * 1.05, r * 0.5); c.fill();
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, '#c9c4bb'); g.addColorStop(0.6, '#9a958c'); g.addColorStop(1, '#6f6a62');
    c.fillStyle = g; c.strokeStyle = '#4e4a44'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-r, 2); c.quadraticCurveTo(-r * 1.05, -r * 0.7, -r * 0.3, -r * 0.95); c.quadraticCurveTo(r * 0.5, -r * 1.15, r * 0.95, -r * 0.3); c.quadraticCurveTo(r * 1.1, r * 0.4, r * 0.5, r * 0.55); c.quadraticCurveTo(-r * 0.5, r * 0.65, -r, 2); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.5); c.quadraticCurveTo(-r * 0.2, -r * 0.85, r * 0.3, -r * 0.8); c.stroke();
    c.strokeStyle = 'rgba(60,55,50,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(r * 0.1, -r * 0.2); c.lineTo(r * 0.35, r * 0.15); c.stroke();
    c.fillStyle = '#7fb24a'; ell(c, -r * 0.55, r * 0.35, r * 0.25, r * 0.12); c.fill();
    c.restore();
  }

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let L = null, levelId = 1, mask = null, lab = null, solLab = null, pieces = [], animals = [], rocks = [], deco = [];
  let cam = [0, 0, BW, BH], vw = 400, vh = 640, ox = 0, oy = 0, scale = 1, dpr = 1, water = null;
  let state = 'play', cutsLeft = 0, cutsUsed = 0, hints = 0, hintLine = null, draw = null, cutAnim = null, particles = [], marks = [], endTimer = 0, splitT0 = 0, lastCut = null;

  function fit() {
    const r = $('stage').getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = Math.floor(r.width); vh = Math.floor(r.height);
    // camera: frame this level's island with room to swipe around it
    const [bx0, by0, bx1, by1] = cam;
    scale = Math.min(vw / (bx1 - bx0), vh / (by1 - by0), 2.2);
    ox = vw / 2 - ((bx0 + bx1) / 2) * scale; oy = vh / 2 - ((by0 + by1) / 2) * scale;
    view.style.width = vw + 'px'; view.style.height = vh + 'px';
    view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
    water = makeWater();
    if (L) for (const p of pieces) p.sprite = pieceSprite(p);
  }
  window.addEventListener('resize', fit);
  GS.onResize(() => { if (L) fit(); });

  function makeWater() {
    const cv = document.createElement('canvas'); cv.width = view.width; cv.height = view.height;
    const c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, '#62d8ef'); g.addColorStop(1, '#25a3cc');
    c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    const rg = c.createRadialGradient(cv.width / 2, cv.height * 0.45, 10, cv.width / 2, cv.height * 0.45, cv.height * 0.7);
    rg.addColorStop(0, 'rgba(255,255,255,.12)'); rg.addColorStop(1, 'rgba(0,40,80,.12)');
    c.fillStyle = rg; c.fillRect(0, 0, cv.width, cv.height);
    const r = rngOf(7);
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let k = 0; k < 160; k++) { c.beginPath(); c.arc(r() * cv.width, r() * cv.height, (1 + r() * 3) * dpr, 0, TAU); c.fill(); }
    return cv;
  }

  function pieceSprite(p) {
    const k = scale * dpr, pad = 14;
    const [x0, y0, x1, y1] = p.bbox;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((x1 - x0 + pad * 2) * k); cv.height = Math.ceil((y1 - y0 + pad * 2 + 10) * k);
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, (pad - x0) * k, (pad - y0) * k);
    // cliff and sand edge
    c.save(); c.translate(0, 6); c.fillStyle = '#c99d5c'; c.fill(p.path, 'evenodd'); c.strokeStyle = '#7a5a2c'; c.lineWidth = 2; c.stroke(p.path); c.restore();
    c.save(); c.translate(0, 3); c.fillStyle = '#e0bd7c'; c.fill(p.path, 'evenodd'); c.restore();
    // grass top
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#a6e06a'); g.addColorStop(1, '#7cc84a');
    c.fillStyle = g; c.fill(p.path, 'evenodd');
    c.save(); c.clip(p.path, 'evenodd');
    for (const d of deco) {
      if (d.x < x0 - 30 || d.x > x1 + 30 || d.y < y0 - 30 || d.y > y1 + 30) continue;
      if (d.k === 'patch') { c.fillStyle = d.c; c.beginPath(); c.ellipse(d.x, d.y, d.r, d.r * 0.55, d.a, 0, TAU); c.fill(); }
      else if (d.k === 'tuft') { c.strokeStyle = 'rgba(60,120,30,.6)'; c.lineWidth = 1.3; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x - 3, d.y); c.quadraticCurveTo(d.x - 3, d.y - 4, d.x - 1, d.y - 5); c.moveTo(d.x, d.y); c.lineTo(d.x + 0.5, d.y - 6); c.moveTo(d.x + 3, d.y); c.quadraticCurveTo(d.x + 3, d.y - 4, d.x + 4.5, d.y - 4.5); c.stroke(); }
      else if (d.k === 'flower') { c.fillStyle = d.c; for (let q = 0; q < 5; q++) { const a = (q / 5) * TAU; c.beginPath(); c.arc(d.x + Math.cos(a) * 2, d.y + Math.sin(a) * 2, 1.6, 0, TAU); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(d.x, d.y, 1.3, 0, TAU); c.fill(); }
    }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 6; c.translate(1.5, 2.5); c.stroke(p.path);
    c.restore();
    c.save(); c.clip(p.path, 'evenodd'); c.strokeStyle = 'rgba(40,100,20,.25)'; c.lineWidth = 9; c.stroke(p.path); c.restore();
    c.strokeStyle = '#24461a'; c.lineWidth = 2.2; c.stroke(p.path);
    return { cv, x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 + 10 };
  }

  function rebuild(cutLine) {
    const res = label(mask);
    lab = res.lab;
    const old = pieces;
    pieces = res.sizes.map((n, id) => {
      const loops = contour(lab, id);
      const path = new Path2D();
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, sx = 0, sy = 0, cnt = 0;
      for (const l of loops) { l.forEach(([x, y], i) => { i ? path.lineTo(x, y) : path.moveTo(x, y); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); sx += x; sy += y; cnt++; }); path.closePath(); }
      const p = { id, n, path, bbox: [x0, y0, x1, y1], cx: sx / cnt, cy: sy / cnt, phase: Math.random() * TAU, push: [0, 0], tiny: n < 12 };
      if (cutLine) {
        const [ax, ay, bx2, by2] = cutLine, nx = -(by2 - ay), ny = bx2 - ax, len = Math.hypot(nx, ny) || 1;
        const s = Math.sign((p.cx - ax) * nx + (p.cy - ay) * ny) || 1;
        p.push = [(nx / len) * s, (ny / len) * s];
        const prev = old.find((q) => Math.hypot(q.cx - p.cx, q.cy - p.cy) < 60);
        if (prev) p.phase = prev.phase;
      }
      p.sprite = pieceSprite(p);
      return p;
    });
    for (const a of animals) a.piece = pieceAt(a.x, a.y);
    for (const r of rocks) r.piece = pieceAt(r.x, r.y);
  }
  function pieceAt(x, y) {
    const k = cellOf(x, y);
    if (k >= 0 && lab[k] >= 0) return lab[k];
    for (let d = 1; d < 4; d++) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const q = cellOf(x + a * CELL, y + b * CELL); if (q >= 0 && lab[q] >= 0) return lab[q]; }
    return -1;
  }
  function pieceOffset(id, now) {
    const p = pieces[id]; if (!p) return [0, 0];
    let x = 0, y = Math.sin(now / 900 + p.phase) * 1.6;
    if (splitT0) { const t = (now - splitT0) / 1000; const k = t < 0.14 ? t / 0.14 : Math.exp(-(t - 0.14) * 4.5) * Math.cos((t - 0.14) * 9); x += p.push[0] * 9 * k; y += p.push[1] * 9 * k; }
    if (p.tiny) y += Math.min(30, ((now - splitT0) / 1000) * 20);
    return [x, y];
  }

  function load(id) {
    levelId = id; L = LEVELS[id - 1];
    GS.level(id);
    clearTimeout(endTimer);
    const polys = L.blobs.map(blobPoly);
    mask = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i * CELL + 2, y = j * CELL + 2; if (polys.some((p) => pip(p, x, y))) mask[j * GW + i] = 1; }
    // the regions of the hidden solution keep wanderers on their own side
    const sm = mask.slice(); for (const l of L.lines) carve(sm, ...l);
    solLab = label(sm).lab;
    let bx0 = BW, by0 = BH, bx1 = 0, by1 = 0;
    for (let k = 0; k < mask.length; k++) if (mask[k]) { const x = (k % GW) * CELL, y = ((k / GW) | 0) * CELL; bx0 = Math.min(bx0, x); bx1 = Math.max(bx1, x + CELL); by0 = Math.min(by0, y); by1 = Math.max(by1, y + CELL); }
    cam = [bx0 - 30, by0 - 62, bx1 + 30, by1 + 26];
    const r = rngOf(id * 31 + 5);
    deco = [];
    for (let k = 0; k < 70; k++) deco.push({ k: 'patch', x: 20 + r() * 360, y: 80 + r() * 520, r: 8 + r() * 22, a: r() * 3, c: r() < 0.5 ? 'rgba(255,255,220,.18)' : 'rgba(40,110,20,.12)' });
    for (let k = 0; k < 110; k++) deco.push({ k: 'tuft', x: 20 + r() * 360, y: 80 + r() * 520 });
    for (let k = 0; k < 26; k++) deco.push({ k: 'flower', x: 20 + r() * 360, y: 80 + r() * 520, c: ['#ffffff', '#ff9ec4', '#c7a6ff'][k % 3] });
    animals = L.animals.map(([t, x, y, w], i) => ({ t, x, y, x0: x, y0: y, walk: !!w, home: solLab[cellOf(x, y)], seed: i * 1.7 + id, face: r() < 0.5 ? 1 : -1, mood: 'normal', blinkUntil: 0, nextBlink: 1000 + r() * 3000, dx: 0, dy: 0, wait: 1 + r() * 2, target: null, moving: false, gone: false }));
    rocks = L.rocks.map(([x, y, rr]) => ({ x, y, r: rr }));
    pieces = []; splitT0 = 0;
    fit();
    rebuild(null);
    state = 'play'; cutsLeft = L.cuts; cutsUsed = 0; hints = 0; hintLine = null; draw = null; cutAnim = null; particles = []; marks = [];
    prog.last = id; save();
    $('endSheet').hidden = true;
    GS.head({ eyebrow: `Level ${id} of ${TOTAL} · ${L.cuts} cut${L.cuts > 1 ? 's' : ''}`, title: `Level ${id}`, tag: GS.diff(id - 1, TOTAL) });
    moods();
    hud();
    showTip();
  }

  const TIPS = {
    1: ['Snip the island!', 'Swipe across the sea to cut the island in two. Keep the wolf away from the lambs and bunnies.'],
    7: ['Two cuts', 'Plan both cuts before you start. Every cut has to count.'],
    10: ['Rocks', 'Scissors can\'t cut rock. Find a line that goes around it.'],
    16: ['Watch out for foxes', 'Foxes eat chicks and bunnies. Wolves eat lambs and bunnies.'],
    18: ['Three cuts', 'Cuts can cross each other to make more pieces.'],
    22: ['Friendly neighbours', 'A fox leaves lambs alone, and a wolf ignores chicks. Not everyone needs their own island.'],
    24: ['Wanderers', 'Some animals walk around. Wait for the right moment to cut.'],
    34: ['Four cuts', 'The biggest islands yet. Good luck!'],
  };
  let tipTimer = 0;
  function showTip() {
    const t = TIPS[levelId] || (levelId === 1 ? null : [`${L.k} cut${L.k > 1 ? 's' : ''} needed`, `Keep every predator away from its prey.${L.cuts > L.k ? ' You have one spare cut.' : ''}`]);
    clearTimeout(tipTimer);
    // the tutorial goes in the header's tip line, where it never covers the animals
    $('tip').hidden = true;
    if (t) GS.note(t[0], t[1]); else GS.note();
  }
  let toastTimer = 0;
  function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 1800); }

  const SCISSOR = '<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3.2" fill="none" stroke="#2b8fd9" stroke-width="2.4"/><circle cx="6" cy="18" r="3.2" fill="none" stroke="#2b8fd9" stroke-width="2.4"/><path d="M8.6 7.8 21 16.5M8.6 16.2 21 7.5" stroke="#5b6b7a" stroke-width="2.4" stroke-linecap="round"/></svg>';
  function hud() {
    $('cuts').innerHTML = Array.from({ length: L.cuts }, (_, i) => SCISSOR.replace('<svg ', `<svg class="${i < cutsUsed ? 'used' : ''}" `)).join('');
    const types = new Set(L.animals.map((a) => a[0]));
    const chips = [];
    if (types.has('w')) chips.push('<span>🐺 eats 🐑🐰</span>');
    if (types.has('f')) chips.push('<span>🦊 eats 🐤🐰</span>');
    $('chain').innerHTML = chips.join('');
    $('bHint').disabled = state !== 'play' || !!hintLine && hints >= L.lines.length;
  }

  // ---------- rules ----------
  function eatingPairs() {
    const out = [];
    for (const p of animals) if (!p.gone && EATS[p.t]) for (const q of animals) if (!q.gone && q.piece === p.piece && EATS[p.t].includes(q.t)) out.push([p, q]);
    return out;
  }
  function moods() {
    for (const a of animals) {
      if (state === 'won') { a.mood = EATS[a.t] ? 'sad' : 'happy'; continue; }
      if (EATS[a.t]) a.mood = animals.some((q) => q.piece === a.piece && EATS[a.t].includes(q.t)) ? 'smug' : 'normal';
      else a.mood = animals.some((q) => q.piece === a.piece && EATS[q.t] && EATS[q.t].includes(a.t)) ? 'scared' : 'normal';
    }
  }

  // ---------- input ----------
  function toWorld(e) { const r = view.getBoundingClientRect(); return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale]; }
  const isLand = (x, y) => { const k = cellOf(x, y); return k >= 0 && mask[k] === 1; };
  function check(x1, y1, x2, y2) {
    const bad = [];
    for (const a of animals) if (!a.gone && segDist(a.x, a.y - 8, x1, y1, x2, y2) < 15) bad.push(a);
    for (const r of rocks) if (segDist(r.x, r.y, x1, y1, x2, y2) < r.r + HALF) bad.push(r);
    let land = 0;
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.ceil(len / 2);
    for (let k = 0; k <= n; k++) if (isLand(x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n)) land++;
    const startLand = isLand(x1, y1), endLand = isLand(x2, y2);
    return { bad, land, startLand, endLand, ok: !bad.length && land > 0 && !startLand && !endLand && len > 24 };
  }
  view.addEventListener('pointerdown', (e) => {
    if (state !== 'play' || cutAnim) return;
    A();
    $('tip').hidden = true;
    const [x, y] = toWorld(e);
    view.setPointerCapture(e.pointerId);
    draw = { id: e.pointerId, x1: x, y1: y, x2: x, y2: y };
  });
  view.addEventListener('pointermove', (e) => {
    if (!draw || e.pointerId !== draw.id) return;
    [draw.x2, draw.y2] = toWorld(e);
    draw.res = check(draw.x1, draw.y1, draw.x2, draw.y2);
  });
  function release(e) {
    if (!draw || e.pointerId !== draw.id) return;
    const d = draw; draw = null;
    const res = check(d.x1, d.y1, d.x2, d.y2), len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
    if (len < 24) return;
    if (!res.ok) {
      sfx.bad();
      marks.push({ ...d, t0: performance.now() });
      if (res.bad.length) toast(res.bad[0].t ? `Careful! Don't cut the ${NAMES[res.bad[0].t]}.` : 'Scissors can\'t cut rock!');
      else if (res.startLand || res.endLand) toast('Start and end your cut in the water.');
      else toast('That cut missed the island.');
      return;
    }
    const n = Math.max(2, Math.round(len / 60));
    cutAnim = { x1: d.x1, y1: d.y1, x2: d.x2, y2: d.y2, t0: performance.now(), dur: Math.min(700, Math.max(260, len * 1.3)) };
    sfx.snip(n);
  }
  view.addEventListener('pointerup', release);
  view.addEventListener('pointercancel', () => { draw = null; });

  function applyCut(c) {
    carve(mask, c.x1, c.y1, c.x2, c.y2);
    const before = pieces.length;
    rebuild([c.x1, c.y1, c.x2, c.y2]);
    splitT0 = performance.now();
    lastCut = c;
    cutsLeft--; cutsUsed++; hintLine = null;
    if (pieces.length > before) sfx.split();
    // splash along the cut
    const len = Math.hypot(c.x2 - c.x1, c.y2 - c.y1);
    for (let k = 0; k < len; k += 6) {
      const x = c.x1 + ((c.x2 - c.x1) * k) / len, y = c.y1 + ((c.y2 - c.y1) * k) / len;
      if (Math.random() < 0.6 && pieceAt(x, y) < 0 && segDist(x, y, c.x1, c.y1, c.x2, c.y2) < 1) {
        const a = Math.random() * TAU, v = 20 + Math.random() * 50;
        particles.push({ k: 'drop', x, y, vx: Math.cos(a) * v, vy: -40 - Math.random() * 60, life: 0.6, t: 0, r: 1.5 + Math.random() * 2 });
      }
    }
    moods();
    const mixed = eatingPairs();
    if (!mixed.length) win();
    else if (cutsLeft <= 0) lose(mixed);
    else { if (pieces.length === before) toast('Nothing came apart. Cut all the way across!'); for (const a of animals) if (a.mood === 'scared') { sfx.bleat(); break; } }
    hud();
  }

  function win() {
    state = 'won'; moods();
    const now = performance.now();
    animals.forEach((a, i) => { if (!EATS[a.t]) { a.hop = now + 200 + i * 90; setTimeout(() => hearts(a.x, a.y - 30), 300 + i * 90); } });
    setTimeout(() => { sfx.win(); confetti(); }, 350);
    let stars = 3;
    if (hints) stars = 2;
    if (cutsUsed > L.k) stars = Math.min(stars, 2);
    prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
    GS.win(stars, { moves: cutsUsed });
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
    save();
    endTimer = setTimeout(() => showEnd(true, stars), 2000);
  }
  function lose(pairs) {
    state = 'lost';
    GS.fail('lost');
    const now = performance.now(), taken = new Set();
    sfx.growl();
    let delay = 500;
    for (const [p, q] of pairs) {
      if (taken.has(p) || taken.has(q)) continue;
      taken.add(p); taken.add(q);
      p.chase = { from: [p.x, p.y], to: [q.x + (p.x < q.x ? -10 : 10), q.y + 2], t0: now + delay, dur: 550 };
      p.face = q.x >= p.x ? 1 : -1;
      setTimeout(() => { q.gone = true; sfx.chomp(); claws(q.x, q.y - 14); poof(q); }, delay + 560);
      delay += 250;
    }
    endTimer = setTimeout(() => showEnd(false, 0, pairs[0]), delay + 1600);
  }

  // ---------- effects ----------
  function hearts(x, y) { for (let k = 0; k < 3; k++) particles.push({ k: 'heart', x: x + (Math.random() - 0.5) * 14, y, vx: (Math.random() - 0.5) * 20, vy: -40 - Math.random() * 30, life: 1.5, t: -k * 0.18, r: 6 + Math.random() * 3 }); }
  function confetti() { const cols = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c77dff', '#ff9f43']; for (let k = 0; k < 150; k++) particles.push({ k: 'conf', x: (cam[0] + cam[2]) / 2 + (Math.random() - 0.5) * 80, y: cam[1] + (cam[3] - cam[1]) * 0.3, vx: (Math.random() - 0.5) * 520, vy: -260 - Math.random() * 380, life: 2.6, t: 0, r: 4 + Math.random() * 4, col: cols[k % cols.length], rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12 }); }
  function claws(x, y) { particles.push({ k: 'claw', x, y, life: 1.2, t: 0 }); for (let k = 0; k < 14; k++) { const a = Math.random() * TAU, v = 30 + Math.random() * 60; particles.push({ k: 'dust', x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: 0.8, t: 0, r: 6 + Math.random() * 7 }); } }
  function poof(a) { particles.push({ k: 'ghost', x: a.x, y: a.y - 14, vx: 0, vy: -30, life: 1.8, t: 0.2, t2: a.t }); }

  // ---------- frame ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    if (L && water) {
      const k = scale * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(water, 0, 0);
      ctx.setTransform(k, 0, 0, k, ox * dpr, oy * dpr);
      const X0 = -ox / scale, X1 = (vw - ox) / scale, Y0 = -oy / scale, Y1 = (vh - oy) / scale;
      // waves
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let w = 0; w < 22; w++) {
        const r = rngOf(w * 17 + 3);
        const x = X0 + ((r() * (X1 - X0) + now * 0.008 * (0.5 + r())) % (X1 - X0 + 60)) - 30, y = Y0 + r() * (Y1 - Y0), s = 10 + r() * 14;
        ctx.globalAlpha = 0.25 + 0.35 * Math.sin(now / 1200 + w) ** 2;
        ctx.beginPath(); ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x, y - 3, x + s, y); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // islands
      for (const p of pieces) {
        const [px, py] = pieceOffset(p.id, now);
        ctx.save(); ctx.translate(px, py + 4);
        ctx.globalAlpha = p.tiny ? Math.max(0, 1 - (now - splitT0) / 1200) : 1;
        ctx.strokeStyle = `rgba(255,255,255,${0.3 + Math.sin(now / 700 + p.phase) * 0.12})`; ctx.lineWidth = 12 + Math.sin(now / 900 + p.phase) * 3; ctx.lineJoin = 'round';
        ctx.stroke(p.path);
        ctx.strokeStyle = 'rgba(0,70,110,.18)'; ctx.lineWidth = 22; ctx.translate(0, 8); ctx.stroke(p.path);
        ctx.restore();
      }
      for (const p of pieces) {
        const [px, py] = pieceOffset(p.id, now);
        ctx.save(); ctx.globalAlpha = p.tiny ? Math.max(0, 1 - (now - splitT0) / 1200) : 1;
        ctx.drawImage(p.sprite.cv, p.sprite.x + px, p.sprite.y + py, p.sprite.w, p.sprite.h);
        ctx.restore();
      }
      // in-progress cut: a groove follows the scissors
      if (cutAnim) {
        const q = Math.min(1, (now - cutAnim.t0) / cutAnim.dur), c = cutAnim;
        const ex = c.x1 + (c.x2 - c.x1) * q, ey = c.y1 + (c.y2 - c.y1) * q;
        ctx.save(); ctx.strokeStyle = '#2f5a1f'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(c.x1, c.y1); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
        if (q >= 1) { cutAnim = null; applyCut(c); }
      }
      // animals and rocks, back to front
      const things = [...rocks.map((r) => ({ y: r.y, r })), ...animals.filter((a) => !a.gone).map((a) => ({ y: a.y, a }))].sort((p, q) => p.y - q.y);
      for (const th of things) {
        if (th.r) { const [px, py] = pieceOffset(th.r.piece, now); drawRock(ctx, th.r.x + px, th.r.y + py, th.r.r); continue; }
        const a = th.a;
        updateAnimal(a, now, dt);
        const [px, py] = pieceOffset(a.piece, now);
        ctx.save(); ctx.translate(a.x + px, a.y + py);
        if (now > a.nextBlinkAt) { a.blinkUntil = now + 140; a.nextBlinkAt = now + 2000 + Math.random() * 3000; if (a.mood === 'normal' || a.mood === 'angry') a.mood = 'blink'; }
        drawAnimal(ctx, a, now);
        ctx.restore();
        if (a.mood === 'blink' && now > a.blinkUntil) a.mood = 'normal';
      }
      // hint line
      if (hintLine) {
        ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -now / 30;
        ctx.strokeStyle = 'rgba(255,215,64,.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255,190,0,.8)'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.moveTo(hintLine[0], hintLine[1]); ctx.lineTo(hintLine[2], hintLine[3]); ctx.stroke(); ctx.restore();
      }
      // live cut preview
      if (draw) {
        const res = draw.res || check(draw.x1, draw.y1, draw.x2, draw.y2);
        const good = res.ok;
        ctx.save(); ctx.setLineDash([12, 9]); ctx.lineDashOffset = -now / 25; ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(draw.x1 + 1, draw.y1 + 2); ctx.lineTo(draw.x2 + 1, draw.y2 + 2); ctx.stroke();
        ctx.strokeStyle = good ? '#39d353' : '#ff4d4d'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(draw.x1, draw.y1); ctx.lineTo(draw.x2, draw.y2); ctx.stroke();
        ctx.restore();
        for (const b of res.bad) { ctx.save(); ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(b.x, b.y - (b.t ? 12 : 0), (b.r || 14) + 4 + Math.sin(now / 80) * 1.5, 0, TAU); ctx.stroke(); ctx.restore(); }
        scissors(draw.x1, draw.y1, Math.atan2(draw.y2 - draw.y1, draw.x2 - draw.x1) + Math.PI, 0, 0.8);
        scissors(draw.x2, draw.y2, Math.atan2(draw.y2 - draw.y1, draw.x2 - draw.x1), Math.sin(now / 60) * 0.3, 1);
      }
      if (cutAnim) {
        const c = cutAnim, q = Math.min(1, (now - c.t0) / c.dur);
        scissors(c.x1 + (c.x2 - c.x1) * q, c.y1 + (c.y2 - c.y1) * q, Math.atan2(c.y2 - c.y1, c.x2 - c.x1), Math.abs(Math.sin(now / 45)) * 0.5, 1.1);
      }
      // rejected cuts flash red
      marks = marks.filter((m) => now - m.t0 < 600);
      for (const m of marks) { const k2 = (now - m.t0) / 600; ctx.save(); ctx.globalAlpha = 1 - k2; ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(m.x1, m.y1); ctx.lineTo(m.x2, m.y2); ctx.stroke(); ctx.restore(); }
      drawParticles(now, dt);
    }
    requestAnimationFrame(frame);
  }

  function scissors(x, y, ang, open, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,40,60,.35)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    for (const sg of [-1, 1]) {
      ctx.save(); ctx.rotate(sg * (0.18 + open));
      const g = ctx.createLinearGradient(0, -3, 0, 3); g.addColorStop(0, '#f2f6fa'); g.addColorStop(1, '#9aa7b4');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(16, 0); ctx.lineTo(0, 2.2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2b8fd9'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(-9, sg * 4, 5, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#1d6fb0'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function updateAnimal(a, now, dt) {
    a.dx = 0; a.dy = 0;
    if (!a.nextBlinkAt) a.nextBlinkAt = now + a.nextBlink;
    if (a.chase) {
      const k = Math.max(0, Math.min(1, (now - a.chase.t0) / a.chase.dur));
      const e = k * k * (3 - 2 * k);
      a.x = a.chase.from[0] + (a.chase.to[0] - a.chase.from[0]) * e; a.y = a.chase.from[1] + (a.chase.to[1] - a.chase.from[1]) * e;
      a.moving = k > 0 && k < 1; a.mood = 'smug';
      return;
    }
    // look toward the nearest threat or snack
    if (EATS[a.t] || a.mood === 'scared') {
      const other = animals.find((q) => q.piece === a.piece && !q.gone && (EATS[a.t] ? EATS[a.t].includes(q.t) : EATS[q.t] && EATS[q.t].includes(a.t)));
      a.look = other ? Math.sign(other.x - a.x) * a.face * 0.8 : 0;
    }
    if (!a.walk || state !== 'play' || cutAnim || draw && draw.res && draw.res.ok === false && false) { a.moving = false; return; }
    if (!a.target) {
      a.wait -= dt; a.moving = false;
      if (a.wait <= 0) {
        for (let t = 0; t < 30; t++) {
          const ang = Math.random() * TAU, d = 20 + Math.random() * 50, x = a.x + Math.cos(ang) * d, y = a.y + Math.sin(ang) * d;
          if (!roomy(x, y, a)) continue;
          a.target = [x, y]; a.face = x >= a.x ? 1 : -1; break;
        }
        a.wait = 0.8 + Math.random() * 1.8;
      }
      return;
    }
    const [tx, ty] = a.target, dx = tx - a.x, dy = ty - a.y, d = Math.hypot(dx, dy), sp = 26 * dt;
    if (d <= sp) { a.x = tx; a.y = ty; a.target = null; a.moving = false; return; }
    const nx = a.x + (dx / d) * sp, ny = a.y + (dy / d) * sp;
    if (!roomy(nx, ny, a)) { a.target = null; return; }
    a.x = nx; a.y = ny; a.moving = true;
  }
  function roomy(x, y, a) {
    const k = cellOf(x, y);
    if (k < 0 || solLab[k] !== a.home || lab[k] !== a.piece) return false;
    for (const [ddx, ddy] of [[14, 0], [-14, 0], [0, 12], [0, -12], [10, 9], [-10, 9], [10, -9], [-10, -9]]) { const q = cellOf(x + ddx, y + ddy); if (q < 0 || !mask[q] || lab[q] !== a.piece || solLab[q] !== a.home) return false; }
    if (rocks.some((r) => Math.hypot(r.x - x, r.y - y) < r.r + 18)) return false;
    if (animals.some((o) => o !== a && !o.gone && Math.hypot(o.x - x, o.y - y) < 24)) return false;
    return true;
  }

  function drawParticles(now, dt) {
    particles = particles.filter((q) => q.t < q.life);
    for (const q of particles) {
      q.t += dt; if (q.t < 0) continue;
      const a = Math.max(0, 1 - q.t / q.life);
      ctx.save(); ctx.globalAlpha = a;
      if (q.k === 'drop') { q.vy += 300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.fillStyle = '#e8fbff'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, TAU); ctx.fill(); }
      else if (q.k === 'heart') { q.x += q.vx * dt; q.y += q.vy * dt; ctx.translate(q.x, q.y); ctx.scale(q.r / 10, q.r / 10); ctx.fillStyle = '#ff5d8f'; ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-10, -4, -5, -12, 0, -6); ctx.bezierCurveTo(5, -12, 10, -4, 0, 4); ctx.fill(); }
      else if (q.k === 'conf') { q.vy += 520 * dt; q.vx *= 0.99; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2); }
      else if (q.k === 'dust') { q.vx *= 0.9; q.vy *= 0.9; q.x += q.vx * dt; q.y += q.vy * dt; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(150,160,170,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * (1 + q.t), 0, TAU); ctx.fill(); ctx.stroke(); }
      else if (q.k === 'claw') {
        const k = Math.min(1, q.t / 0.18);
        ctx.translate(q.x, q.y); ctx.rotate(-0.5); ctx.strokeStyle = '#e02424'; ctx.lineCap = 'round';
        for (let i = -1; i <= 1; i++) { ctx.lineWidth = 3.5 - Math.abs(i) * 0.6; ctx.beginPath(); ctx.moveTo(i * 7 - 2, -16); ctx.quadraticCurveTo(i * 7 + 3, 0, i * 7 - 1, -16 + 32 * k); ctx.stroke(); }
      } else if (q.k === 'ghost') {
        q.y += q.vy * dt; ctx.translate(q.x + Math.sin(q.t * 5) * 4, q.y); ctx.globalAlpha = a * 0.75;
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, -6, 9, Math.PI, 0); ctx.lineTo(9, 6); for (let i = 0; i < 4; i++) ctx.quadraticCurveTo(9 - i * 4.5 - 2.25, 10, 9 - (i + 1) * 4.5, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#2a2a3a'; ctx.beginPath(); ctx.arc(-3, -6, 1.4, 0, TAU); ctx.arc(3, -6, 1.4, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#ffd84a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(0, -18, 6, 1.8, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // ---------- end ----------
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffc93c' : '#e8dfcc'}" stroke="${on ? '#e09400' : '#d4c7ab'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const WINS = ['Everyone\'s safe!', 'Snip snip, hooray!', 'Island saved!', 'Clean cut!', 'Safe and sound!'];
  function showEnd(ok, stars, pair) {
    $('endSheet').querySelector('.card').classList.toggle('fail', !ok);
    $('endKicker').textContent = ok ? `Level ${levelId} complete` : `Level ${levelId}`;
    $('endTitle').textContent = ok ? (levelId === TOTAL ? 'You saved every island!' : WINS[levelId % WINS.length]) : `The ${NAMES[pair[0].t]} got the ${NAMES[pair[1].t]}!`;
    $('endStars').innerHTML = ok ? [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.18}s" `)).join('') : '';
    $('endNote').textContent = ok
      ? (stars === 3 ? `Solved in ${cutsUsed} cut${cutsUsed > 1 ? 's' : ''}.` : hints ? 'Solve it without a hint for 3 stars.' : `Solve it in ${L.k} cut${L.k > 1 ? 's' : ''} for 3 stars.`)
      : `You ran out of cuts while a ${NAMES[pair[0].t]} still shared an island with a ${NAMES[pair[1].t]}. Try a different line.`;
    $('bNext').textContent = ok ? (levelId === TOTAL ? 'All levels' : 'Next level') : 'Try again';
    $('bNext').onclick = () => { $('endSheet').hidden = true; if (!ok) load(levelId); else if (levelId < TOTAL) load(levelId + 1); else openLevels(); };
    $('endSheet').hidden = false;
    hud();
  }

  $('bAgain').onclick = () => load(levelId);
  $('bReset').onclick = () => { sfx.tap(); load(levelId); };
  $('bHint').onclick = () => {
    if (state !== 'play' || cutAnim) return;
    // the first hidden cut that still has land under it
    const ln = L.lines.find((l) => { const c = check(...l); return c.land > 3 && !c.bad.length; }) || L.lines[Math.min(hints, L.lines.length - 1)];
    GS.hint(); hintLine = ln; hints++;
    sfx.hint(); hud();
    toast('Follow the golden line. (Hints cap you at 2 stars.)');
  };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); };
  syncSound();
  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    const g = $('levelGrid'); g.innerHTML = '';
    let got = 0;
    LEVELS.forEach((l, k) => {
      const id = k + 1, st = prog.stars[id] || 0; got += st;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cell' + (id === levelId ? ' cur' : '');
      b.disabled = id > prog.unlocked && !unlockAll();
      b.innerHTML = `<b>${id}</b><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
      b.setAttribute('aria-label', `Level ${id}, ${l.k} cuts${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; load(id); };
      g.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }

  // test hook
  window.__snip = {
    state: () => state, level: () => levelId,
    cut: (l) => { if (state !== 'play') return false; const r = check(...l); if (!r.ok) return r; cutAnim = { x1: l[0], y1: l[1], x2: l[2], y2: l[3], t0: performance.now(), dur: 300 }; return true; },
    cam: () => cam, lines: () => L.lines, view: () => ({ ox, oy, scale }),
  };

  load(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
  requestAnimationFrame(frame);
}
