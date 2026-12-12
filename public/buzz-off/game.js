/* Buzz Off: draw one line to shield the hamster, let go, and keep the bees off until the clock runs out. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const E = window.BuzzEngine, LEVELS = window.BUZZ_LEVELS, TOTAL = LEVELS.length;
  const { W, H, DT, LINE_R, PET_R, BEE_R, HIVE_R } = E;
  const PK = PET_R / 19, BK = BEE_R / 4.5, HK = HIVE_R / 22; // art is drawn at the original sizes, then scaled
  const KEY = 'buzz-off-v1';
  const FONT = '"Fredoka", "Geist", system-ui, sans-serif';

  let prog = { unlocked: 1, stars: {}, best: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  let soundOn = prog.sound !== false;

  // ======================= sound =======================
  let ac = null, master = null, noiseBuf = null, buzz = null, lastHit = 0, lastScratch = 0;
  function A() {
    if (!soundOn) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.85; master.connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, ftype, freq, vol, q = 1, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.03);
  }
  function startBuzz() {
    const a = A(); if (!a || buzz) return;
    const g = a.createGain(); g.gain.value = 0.0001;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.4;
    const o1 = a.createOscillator(), o2 = a.createOscillator(), lfo = a.createOscillator(), lg = a.createGain();
    o1.type = 'sawtooth'; o1.frequency.value = 196; o2.type = 'sawtooth'; o2.frequency.value = 203;
    lfo.frequency.value = 23; lg.gain.value = 14; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
    o1.connect(f); o2.connect(f); f.connect(g).connect(master);
    o1.start(); o2.start(); lfo.start();
    buzz = { g, o: [o1, o2, lfo], f };
  }
  function setBuzz(level, pitch) {
    if (!buzz || !ac) return;
    buzz.g.gain.setTargetAtTime(Math.max(0.0001, level * 0.05), ac.currentTime, 0.1);
    buzz.f.frequency.setTargetAtTime(480 + pitch * 260, ac.currentTime, 0.2);
  }
  function stopBuzz() {
    if (!buzz) return;
    const b = buzz; buzz = null;
    try { b.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); setTimeout(() => b.o.forEach((o) => { try { o.stop(); } catch (e) { /* stopped */ } }), 500); } catch (e) { /* closed */ }
  }
  const sfx = {
    scratch: () => { const n = performance.now(); if (n - lastScratch < 45) return; lastScratch = n; noise(0.05, 'bandpass', 2600 + Math.random() * 1400, 0.035, 2.5); },
    release: () => { tone(260, 0.12, 'triangle', 0.09, 0, 520); noise(0.08, 'lowpass', 900, 0.05); },
    hit: (k) => { const n = performance.now(); if (n - lastHit < 40) return; lastHit = n; tone(700 + Math.random() * 500, 0.035, 'square', Math.min(0.03, 0.008 + k / 12000)); },
    thud: (k) => tone(140, 0.16, 'sine', Math.min(0.16, k / 2200), 0, 60),
    no: () => tone(180, 0.12, 'square', 0.04, 0, 120),
    sting: () => { tone(900, 0.28, 'sawtooth', 0.06, 0, 200); tone(520, 0.4, 'triangle', 0.08, 0.1, 160); },
    splash: () => { noise(0.5, 'lowpass', 1800, 0.18, 0.8, 0, 300); tone(300, 0.25, 'sine', 0.08, 0, 90); },
    sizzle: () => { noise(0.7, 'highpass', 2500, 0.12, 0.7); tone(220, 0.4, 'sawtooth', 0.04, 0, 70); },
    bonk: () => { tone(220, 0.18, 'square', 0.08, 0, 110); tone(1400, 0.08, 'triangle', 0.05, 0.02); },
    tick: (last) => tone(last ? 1320 : 990, 0.07, 'triangle', 0.06),
    win: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.32, 'triangle', 0.07, i * 0.085)); tone(1568, 0.6, 'sine', 0.05, 0.45); },
    lose: () => [440, 370, 311, 262].forEach((f, i) => tone(f, 0.32, 'triangle', 0.06, 0.15 + i * 0.13)),
    tap: () => tone(660, 0.05, 'sine', 0.05),
    out: () => tone(330, 0.18, 'triangle', 0.06, 0, 200),
  };

  // ======================= theme =======================
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : mq.matches; };
  let dark = isDark();
  const onTheme = () => { const d = isDark(); if (d !== dark) { dark = d; buildLayers(); } };
  new MutationObserver(onTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  mq.addEventListener?.('change', onTheme);

  // ======================= state =======================
  const view = $('view'), ctx = view.getContext('2d');
  let g = ctx; // current drawing context (the end card reuses the drawing code)
  let L = null, levelId = 1, sim = null, seed = 1;
  let stroke = [], inkUsed = 0, drawing = false, blocked = null, outWarned = false, pen = null;
  let showHint = false, tutorial = false, acc = 0, endTimer = 0, endShown = false, lastSec = 99;
  let parts = [], texts = [], shake = 0, flash = 0, flashCol = "#fff", clouds = [];
  let vw = 360, vh = 600, scale = 1, ox = 0, oy = 0, dpr = 1, skyLayer = null, terrLayer = null;
  let deco = []; // idle bees round the hive while you draw

  function rnd(a) { return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; }; }

  // ======================= layout =======================
  function fit() {
    const r = $('stage').getBoundingClientRect();
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    vw = Math.max(50, Math.floor(r.width)); vh = Math.max(50, Math.floor(r.height));
    scale = Math.min(vw / W, vh / H);
    ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2;
    view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
    buildLayers();
  }
  window.addEventListener('resize', fit);
  GS.onResize(fit);

  // ======================= static art =======================
  function newLayer() {
    const c = document.createElement('canvas'), k = scale * dpr;
    c.width = Math.max(1, Math.ceil(W * k)); c.height = Math.max(1, Math.ceil(H * k));
    const x = c.getContext('2d'); x.setTransform(k, 0, 0, k, 0, 0);
    return [c, x];
  }
  function buildLayers() {
    if (!L) return;
    let x;
    [skyLayer, x] = newLayer();
    drawSky(x);
    [terrLayer, x] = newLayer();
    drawTerrain(x);
  }

  // Sun or moon: the spot furthest from every hive.
  function skySpot() {
    let best = [300, 120], bd = -1;
    for (const p of [[300, 120], [70, 120], [180, 150], [300, 210], [70, 210]]) {
      const d = Math.min(...(L.hives || []).map((h) => Math.hypot(h.x - p[0], h.y - p[1])), 999);
      if (d > bd) { bd = d; best = p; }
    }
    return best;
  }
  function drawSky(c) {
    const sk = c.createLinearGradient(0, 0, 0, H);
    if (dark) { sk.addColorStop(0, '#0e1433'); sk.addColorStop(0.6, '#26306a'); sk.addColorStop(1, '#3b3f7d'); }
    else { sk.addColorStop(0, '#6cc4ff'); sk.addColorStop(0.55, '#b8e6ff'); sk.addColorStop(1, '#e8f8ff'); }
    c.fillStyle = sk; c.fillRect(0, 0, W, H);
    const R = rnd(levelId * 97 + 3);
    if (dark) {
      for (let i = 0; i < 46; i++) { c.globalAlpha = 0.3 + R() * 0.6; c.fillStyle = '#fff'; c.beginPath(); c.arc(R() * W, R() * H * 0.6, 0.5 + R() * 1.1, 0, 7); c.fill(); }
      c.globalAlpha = 1;
      const [mx, my] = skySpot();
      const gl = c.createRadialGradient(mx, my, 10, mx, my, 70); gl.addColorStop(0, 'rgba(255,248,214,.35)'); gl.addColorStop(1, 'rgba(255,248,214,0)');
      c.fillStyle = gl; c.fillRect(mx - 70, my - 70, 140, 140);
      c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(mx, my, 18, 0, 7); c.fill();
      c.fillStyle = 'rgba(214,200,150,.5)'; [[-6, -4, 4], [5, 6, 3], [7, -7, 2]].forEach(([a, b, r]) => { c.beginPath(); c.arc(mx + a, my + b, r, 0, 7); c.fill(); });
    } else {
      const [sx, sy] = skySpot();
      const gl = c.createRadialGradient(sx, sy, 8, sx, sy, 90); gl.addColorStop(0, 'rgba(255,244,190,.9)'); gl.addColorStop(1, 'rgba(255,244,190,0)');
      c.fillStyle = gl; c.fillRect(sx - 90, sy - 90, 180, 180);
      c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(sx, sy, 20, 0, 7); c.fill();
    }
    // two rows of soft hills
    const hills = dark ? ['#233a5a', '#1d3248'] : ['#bfe6b4', '#9fd69a'];
    [[350, 38, 0.011, 1.3], [400, 30, 0.017, 4.1]].forEach(([y, a, f, ph], i) => {
      c.fillStyle = hills[i]; c.beginPath(); c.moveTo(0, H);
      for (let px = 0; px <= W; px += 6) c.lineTo(px, y - a * (0.6 + 0.4 * Math.sin(px * f + ph + levelId)) - 10 * Math.sin(px * f * 2.7 + ph));
      c.lineTo(W, H); c.closePath(); c.fill();
    });
  }

  const KIND = {
    grass: { top: '#b0703f', bot: '#7d4a28', line: '#4a2a14' },
    dirt: { top: '#a8693a', bot: '#74431f', line: '#4a2a14' },
    stone: { top: '#b4bcc6', bot: '#7f8995', line: '#3c434d' },
    wood: { top: '#dca464', bot: '#b37a3d', line: '#5b3a1c' },
    ice: { top: '#e5f7ff', bot: '#9fd6f2', line: '#3f8fbf' },
    spike: { top: '#9aa3ad', bot: '#6f7882', line: '#373d45' },
  };
  function blockPts(b) { return b.pts || [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]]; }
  function bounds(pts) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1 }; }
  function polyPath(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }

  function drawTerrain(c) {
    const blocks = L.blocks || [];
    // shadows first so blocks overlap them
    c.save(); c.fillStyle = 'rgba(30,20,40,.16)';
    for (const b of blocks) { const p = blockPts(b).map(([x, y]) => [x + 3, y + 4]); polyPath(c, p); c.fill(); }
    c.restore();
    blocks.forEach((b, i) => drawBlock(c, b, i));
    for (const h of L.hives || []) if (h.hang) drawBranch(c, h);
    if (dark) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(16,22,60,.32)'; c.fillRect(0, 0, W, H); c.restore(); }
  }

  function drawBlock(c, b, idx) {
    const pts = blockPts(b), bb = bounds(pts), K = KIND[b.kind] || KIND.stone, R = rnd(idx * 131 + levelId * 17 + 5);
    c.save();
    polyPath(c, pts);
    const gr = c.createLinearGradient(0, bb.y0, 0, Math.min(bb.y1, bb.y0 + 160)); gr.addColorStop(0, K.top); gr.addColorStop(1, K.bot);
    c.fillStyle = gr; c.fill();
    c.save(); polyPath(c, pts); c.clip();
    const area = (bb.x1 - bb.x0) * (bb.y1 - bb.y0);
    if (b.kind === 'grass' || b.kind === 'dirt') {
      for (let i = 0; i < area / 260; i++) {
        const x = bb.x0 + R() * (bb.x1 - bb.x0), y = bb.y0 + 12 + R() * (bb.y1 - bb.y0);
        c.fillStyle = R() < 0.5 ? 'rgba(255,220,170,.18)' : 'rgba(60,30,10,.22)';
        c.beginPath(); c.ellipse(x, y, 2 + R() * 3.5, 1.4 + R() * 2.2, R() * 3, 0, 7); c.fill();
      }
      c.strokeStyle = 'rgba(60,30,10,.18)'; c.lineWidth = 2;
      for (let y = bb.y0 + 34; y < bb.y1; y += 30) { c.beginPath(); for (let x = bb.x0; x <= bb.x1; x += 8) c.lineTo(x, y + Math.sin(x * 0.05 + y) * 3); c.stroke(); }
    } else if (b.kind === 'stone' || b.kind === 'spike') {
      // bricks
      c.strokeStyle = 'rgba(40,46,56,.28)'; c.lineWidth = 1.4;
      const bh = 16;
      for (let y = bb.y0, row = 0; y < bb.y1; y += bh, row++) {
        c.beginPath(); c.moveTo(bb.x0, y); c.lineTo(bb.x1, y); c.stroke();
        for (let x = bb.x0 + (row % 2 ? 14 : 0); x < bb.x1; x += 28) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + bh); c.stroke(); }
      }
      c.fillStyle = 'rgba(255,255,255,.12)';
      for (let i = 0; i < area / 500; i++) { c.beginPath(); c.arc(bb.x0 + R() * (bb.x1 - bb.x0), bb.y0 + R() * (bb.y1 - bb.y0), 1 + R() * 2, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, 3);
    } else if (b.kind === 'wood') {
      c.strokeStyle = 'rgba(80,45,15,.35)'; c.lineWidth = 1.3;
      for (let y = bb.y0 + 7; y < bb.y1; y += 7) { c.beginPath(); c.moveTo(bb.x0, y); c.lineTo(bb.x1, y); c.stroke(); }
      for (let x = bb.x0 + 30; x < bb.x1; x += 46) { c.beginPath(); c.moveTo(x, bb.y0); c.lineTo(x, bb.y1); c.stroke(); c.fillStyle = '#6b4520'; c.beginPath(); c.arc(x - 4, bb.y0 + 4, 1.2, 0, 7); c.arc(x - 4, bb.y1 - 4, 1.2, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,240,200,.35)'; c.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, 2.5);
    } else if (b.kind === 'ice') {
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3; c.lineCap = 'round';
      for (let x = bb.x0 - 40; x < bb.x1; x += 38 + R() * 20) { c.beginPath(); c.moveTo(x, bb.y0 + 22); c.lineTo(x + 16, bb.y0 + 6); c.stroke(); c.beginPath(); c.moveTo(x + 8, bb.y0 + 30); c.lineTo(x + 18, bb.y0 + 20); c.stroke(); }
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, 3);
    }
    c.restore();
    // outline
    polyPath(c, pts); c.lineJoin = 'round'; c.lineWidth = 2.2; c.strokeStyle = K.line; c.stroke();
    // grass on upward-facing edges
    if (b.kind === 'grass') for (let i = 0; i < pts.length; i++) {
      const a = pts[i], z = pts[(i + 1) % pts.length];
      const ex = z[0] - a[0], ey = z[1] - a[1], len = Math.hypot(ex, ey);
      if (len < 4) continue;
      let nx = ey / len, ny = -ex / len;
      const mx = (a[0] + z[0]) / 2, my = (a[1] + z[1]) / 2, cx = (bb.x0 + bb.x1) / 2, cy = (bb.y0 + bb.y1) / 2;
      if (nx * (mx - cx) + ny * (my - cy) < 0) { nx = -nx; ny = -ny; }
      if (ny > -0.55) continue;
      drawGrass(c, a, z, R);
    }
    if (b.kind === 'spike') drawSpikes(c, bb);
    c.restore();
  }

  function drawGrass(c, a, z, R) {
    const len = Math.hypot(z[0] - a[0], z[1] - a[1]), ux = (z[0] - a[0]) / len, uy = (z[1] - a[1]) / len;
    const n = Math.max(2, Math.round(len / 7));
    const at = (t, off) => [a[0] + ux * t - uy * 0 + 0, a[1] + uy * t + off];
    c.save();
    c.beginPath();
    for (let i = 0; i <= n; i++) { const [x, y] = at((len * i) / n, -2.5); i ? c.lineTo(x, y) : c.moveTo(x, y); }
    for (let i = n; i >= 0; i--) { const [x, y] = at((len * i) / n, 8 + (i % 2 ? 3.5 : 0)); c.quadraticCurveTo(x + 2, y + 2, x, y); }
    c.closePath();
    c.fillStyle = dark ? '#4d9a3a' : '#6fc94a'; c.fill();
    c.lineWidth = 2; c.strokeStyle = '#2f6b1f'; c.stroke();
    c.strokeStyle = dark ? '#7fc35f' : '#a8ec74'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath(); { const [x, y] = at(3, -1); c.moveTo(x, y); const [x2, y2] = at(len - 3, -1); c.lineTo(x2, y2); } c.stroke();
    // tufts and the odd flower
    for (let t = 6; t < len - 4; t += 13 + R() * 16) {
      const [x, y] = at(t, -2);
      c.strokeStyle = '#3f8a2c'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(x - 3, y); c.quadraticCurveTo(x - 4, y - 4, x - 6, y - 7); c.moveTo(x, y); c.quadraticCurveTo(x, y - 5, x + 1, y - 9); c.moveTo(x + 3, y); c.quadraticCurveTo(x + 5, y - 4, x + 7, y - 6); c.stroke();
      if (R() < 0.22) { const fc = ['#ff6b8b', '#ffd23f', '#ffffff', '#b68cff'][(R() * 4) | 0]; c.fillStyle = fc; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 9 + Math.cos(k * 1.256) * 2.2, y - 9 + Math.sin(k * 1.256) * 2.2, 1.7, 0, 7); c.fill(); } c.fillStyle = '#ffb020'; c.beginPath(); c.arc(x + 9, y - 9, 1.3, 0, 7); c.fill(); c.strokeStyle = '#3f8a2c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 9, y - 7); c.lineTo(x + 8, y); c.stroke(); }
    }
    c.restore();
  }

  function drawSpikes(c, bb) {
    const w = bb.x1 - bb.x0, n = Math.max(1, Math.round(w / 11)), sw = w / n, base = bb.y1 - 5;
    c.save();
    // cover the stone face with the spike strip
    c.fillStyle = dark ? '#7c858f' : '#98a1ab'; c.fillRect(bb.x0, base, w, 5);
    for (let i = 0; i < n; i++) {
      const x = bb.x0 + i * sw;
      const gr = c.createLinearGradient(x, 0, x + sw, 0); gr.addColorStop(0, '#f4f6f8'); gr.addColorStop(0.5, '#c3cad2'); gr.addColorStop(1, '#7f8994');
      c.fillStyle = gr; c.beginPath(); c.moveTo(x + 0.5, base); c.lineTo(x + sw / 2, bb.y0); c.lineTo(x + sw - 0.5, base); c.closePath(); c.fill();
      c.strokeStyle = '#373d45'; c.lineWidth = 1.3; c.lineJoin = 'round'; c.stroke();
      c.fillStyle = '#e74c3c'; c.beginPath(); c.arc(x + sw / 2, bb.y0 + 1.5, 1.3, 0, 7); c.fill();
    }
    c.strokeStyle = '#373d45'; c.lineWidth = 2; c.strokeRect(bb.x0, base, w, 5);
    c.restore();
  }

  function drawBranch(c, h) {
    const side = h.x < W / 2 ? -1 : 1, edge = side < 0 ? 0 : W, by = h.y - 48;
    const tipX = h.x - side * 34;
    c.save(); c.lineCap = 'round';
    c.strokeStyle = '#4a2a14'; c.lineWidth = 11; c.beginPath(); c.moveTo(edge, by - 6); c.quadraticCurveTo((edge + tipX) / 2, by + 6, tipX, by); c.stroke();
    c.strokeStyle = '#8a5a30'; c.lineWidth = 7.5; c.stroke();
    c.strokeStyle = 'rgba(255,220,170,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(edge, by - 8); c.quadraticCurveTo((edge + tipX) / 2, by + 3, tipX, by - 2); c.stroke();
    // twig to the hive
    c.strokeStyle = '#4a2a14'; c.lineWidth = 5; c.beginPath(); c.moveTo(h.x, by); c.lineTo(h.x, h.y - 26); c.stroke();
    c.strokeStyle = '#8a5a30'; c.lineWidth = 2.6; c.stroke();
    // leaves
    const leaf = (x, y, a, s) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = dark ? '#3f8a3a' : '#5cbf4a'; c.strokeStyle = '#2b6a22'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8, -7, 18, 0); c.quadraticCurveTo(8, 7, 0, 0); c.fill(); c.stroke(); c.beginPath(); c.moveTo(1, 0); c.lineTo(15, 0); c.stroke(); c.restore(); };
    const lx = (edge + tipX) / 2;
    leaf(lx, by - 2, -0.9, 1); leaf(lx + side * 18, by + 1, 0.7, 0.85); leaf(tipX, by, side < 0 ? 0.2 : Math.PI - 0.2, 0.9); leaf(edge - side * 14, by - 4, -2.2, 0.8);
    c.restore();
  }

  // ======================= dynamic art =======================
  function drawHive(h, t) {
    const sh = h.shake || 0, jx = Math.sin(t * 50) * sh * 1.8, rot = Math.sin(t * 38) * sh * 0.06 + (h.hang ? Math.sin(t * 1.4 + h.x) * 0.02 : 0);
    g.save(); g.translate(h.x + jx, h.y - (h.hang ? 24 : 0)); g.rotate(rot); g.translate(0, h.hang ? 24 : 0); g.scale(HK, HK);
    if (!h.hang) { g.fillStyle = 'rgba(30,20,10,.22)'; g.beginPath(); g.ellipse(0, 22, 26, 4, 0, 0, 7); g.fill(); }
    const bands = [[15, 18], [6, 23], [-3, 22], [-12, 18], [-20, 11]];
    for (const [y, hw] of bands) {
      const gr = g.createLinearGradient(-hw, 0, hw, 0); gr.addColorStop(0, '#d98a14'); gr.addColorStop(0.35, '#ffd25a'); gr.addColorStop(0.7, '#f5b62e'); gr.addColorStop(1, '#c97a10');
      g.fillStyle = gr; g.strokeStyle = '#7a4a0c'; g.lineWidth = 1.8;
      g.beginPath(); g.ellipse(0, y, hw, 6.6, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,245,200,.55)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(-hw * 0.25, y - 2.5, hw * 0.45, 2, 0, Math.PI * 1.1, Math.PI * 1.75); g.stroke();
    }
    g.fillStyle = '#ffd25a'; g.strokeStyle = '#7a4a0c'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, -25, 5, 3.4, 0, 0, 7); g.fill(); g.stroke();
    // entrance
    const ex = (h.mx - h.x) / HK, ey = (h.my - h.y) / HK;
    g.fillStyle = '#3a1f06'; g.beginPath(); g.ellipse(ex, ey, 6, 4.4, 0, 0, 7); g.fill();
    g.strokeStyle = '#7a4a0c'; g.lineWidth = 1.5; g.stroke();
    // honey drip
    const dy = 3 + Math.sin(t * 1.3 + h.x) * 1.5;
    g.fillStyle = '#ffb21a'; g.strokeStyle = '#a8620a'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(13, 7); g.quadraticCurveTo(16, 10 + dy, 15, 14 + dy); g.arc(15, 14 + dy, 2.6, 0, Math.PI * 1.1); g.quadraticCurveTo(11, 10, 11, 7); g.fill(); g.stroke();
    g.restore();
  }

  function drawBee(x, y, vx, vy, t, s = 1, angry = 1) {
    const f = vx < 0 ? -1 : 1;
    s *= BK;
    g.save(); g.translate(x, y); g.rotate(Math.max(-0.5, Math.min(0.5, (vy / 400) * f))); g.scale(f * s, s);
    const flap = Math.sin(t * 70 + x);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.strokeStyle = 'rgba(70,110,150,.7)'; g.lineWidth = 0.8;
    g.beginPath(); g.ellipse(-1.5, -5, 3.4, 2.2 + 1.4 * flap, -0.5, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(1.2, -5.4, 2.8, 1.8 + 1.2 * flap, 0.4, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#241708'; g.beginPath(); g.moveTo(-6, -1); g.lineTo(-9.5, 0.6); g.lineTo(-6, 1.8); g.fill();
    g.fillStyle = '#ffcd2e'; g.strokeStyle = '#241708'; g.lineWidth = 1.2;
    g.beginPath(); g.ellipse(0, 0.5, 6.4, 4.8, 0, 0, 7); g.fill();
    g.save(); g.clip(); g.fillStyle = '#241708'; g.fillRect(-3.6, -6, 2.1, 12); g.fillRect(0, -6, 2.1, 12); g.restore();
    g.stroke();
    g.fillStyle = '#241708'; g.beginPath(); g.arc(5.4, 0, 3.4, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(6.4, -0.7, 1.3, 0, 7); g.fill();
    g.fillStyle = '#c0392b'; g.beginPath(); g.arc(6.7, -0.6, 0.7, 0, 7); g.fill();
    if (angry) { g.strokeStyle = '#fff'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(4.8, -2.8); g.lineTo(7.6, -1.9); g.stroke(); }
    g.strokeStyle = '#241708'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(4.5, -3); g.quadraticCurveTo(5, -6.5, 7, -7); g.stroke();
    g.restore();
  }

  /** The hamster. m: { look:[x,y], worry, happy, hurt, stung, blink, t } */
  function drawHamster(x, y, m) {
    const t = m.t;
    g.save(); g.translate(x, y);
    let sy = 1 + Math.sin(t * 3.2) * 0.025, sx = 1 / sy, bob = 0;
    if (m.happy) { bob = -Math.abs(Math.sin(t * 7)) * 7 * m.happy; sy *= 1 + 0.06 * Math.sin(t * 14) * m.happy; }
    if (m.worry) g.translate(Math.sin(t * 55) * 0.7 * m.worry, 0);
    if (m.hurt === 'sting') { const p = Math.min(1, m.ht * 3); sx *= 1 + 0.1 * p; sy *= 1 + 0.08 * p; }
    g.translate(0, bob); g.rotate(m.tilt || 0); g.scale(sx * PK, sy * PK);
    const fur = m.hurt === 'lava' ? '#e2603a' : '#f6a356', furD = '#d9782f', line = '#5e3213';
    // ears
    for (const s of [-1, 1]) {
      g.fillStyle = furD; g.strokeStyle = line; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(s * 11, -15, 6.2, 6, s * 0.3, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ff9fb1'; g.beginPath(); g.ellipse(s * 11, -14.5, 3.5, 3.4, s * 0.3, 0, 7); g.fill();
    }
    // feet
    g.fillStyle = '#ffc9a8'; g.strokeStyle = line; g.lineWidth = 1.3;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 8, 17.5, 5, 3, 0, 0, 7); g.fill(); g.stroke(); }
    // body
    const gr = g.createRadialGradient(-6, -8, 3, 0, 0, 21); gr.addColorStop(0, '#ffc483'); gr.addColorStop(0.6, fur); gr.addColorStop(1, furD);
    g.fillStyle = gr; g.strokeStyle = line; g.lineWidth = 1.9;
    g.beginPath(); g.ellipse(0, 0, 19.5, 19, 0, 0, 7); g.fill(); g.stroke();
    // white face and belly
    g.fillStyle = '#fff4e3';
    g.beginPath(); g.ellipse(0, 6, 14, 12, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-5, -14); g.quadraticCurveTo(0, -4, 5, -14); g.quadraticCurveTo(0, -17, -5, -14); g.fill();
    // cheeks
    g.fillStyle = m.hurt === 'sting' ? 'rgba(255,70,90,.75)' : 'rgba(255,120,140,.55)';
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 11.5, 4, 4.6, 3.4, 0, 0, 7); g.fill(); }
    // eyes
    const lx = (m.look?.[0] || 0) * 1.4, ly = (m.look?.[1] || 0) * 1.2;
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (m.happy > 0.3) {
      g.strokeStyle = '#2a1608'; g.lineWidth = 2;
      for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 7, -1, 3.2, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    } else if (m.hurt === 'sting' || m.hurt === 'bonk' || m.hurt === 'spikes') {
      g.strokeStyle = '#2a1608'; g.lineWidth = 1.9;
      for (const s of [-1, 1]) { const cx = s * 7, cy = -1.5; g.beginPath(); g.moveTo(cx - 2.6, cy - 2.6); g.lineTo(cx + 2.6, cy + 2.6); g.moveTo(cx + 2.6, cy - 2.6); g.lineTo(cx - 2.6, cy + 2.6); g.stroke(); }
      // tears
      g.fillStyle = 'rgba(90,180,255,.85)'; const tt = (t * 1.6) % 1;
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 9, 3 + tt * 10, 1.5, 2.2, 0, 0, 7); g.fill(); }
    } else if (m.blink) {
      g.strokeStyle = '#2a1608'; g.lineWidth = 1.9;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 7 - 3, -1); g.lineTo(s * 7 + 3, -1); g.stroke(); }
    } else {
      const big = 3.7 + (m.worry || 0) * 0.8 + (m.hurt ? 0.8 : 0);
      for (const s of [-1, 1]) {
        g.fillStyle = '#2a1608'; g.beginPath(); g.ellipse(s * 7 + lx * 0.4, -1.5 + ly * 0.4, big * 0.9, big, 0, 0, 7); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 7 + lx - 1.1, -2.8 + ly, 1.5, 0, 7); g.fill();
        g.beginPath(); g.arc(s * 7 + lx + 1, -0.2 + ly, 0.7, 0, 7); g.fill();
      }
      if (m.worry > 0.2) { // worried brows
        g.strokeStyle = '#5e3213'; g.lineWidth = 1.5;
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 4, -7.5); g.lineTo(s * 10, -9.5 + 2 * m.worry); g.stroke(); }
      }
    }
    // nose and mouth
    g.fillStyle = '#ff7f98'; g.strokeStyle = line; g.lineWidth = 1;
    g.beginPath(); g.moveTo(-2.2, 3); g.lineTo(2.2, 3); g.lineTo(0, 5.2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#5e3213'; g.lineWidth = 1.4;
    if (m.happy > 0.3) { g.fillStyle = '#c2413b'; g.beginPath(); g.moveTo(-4.5, 6.5); g.quadraticCurveTo(0, 13, 4.5, 6.5); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff8fa3'; g.beginPath(); g.ellipse(0, 9.6, 2.2, 1.3, 0, 0, 7); g.fill(); }
    else if (m.hurt || m.worry > 0.55) { g.fillStyle = '#7a2a20'; g.beginPath(); g.ellipse(0, 9, 2.6, 3 + (m.hurt ? 0.8 : 0), 0, 0, 7); g.fill(); }
    else { g.beginPath(); g.moveTo(-3.6, 6.4); g.quadraticCurveTo(-1.8, 8.4, 0, 5.4); g.quadraticCurveTo(1.8, 8.4, 3.6, 6.4); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-1.3, 5.6, 2.6, 2.4); }
    // whiskers
    g.strokeStyle = 'rgba(94,50,19,.55)'; g.lineWidth = 0.8;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 5, 4.5); g.lineTo(s * 13, 2.5); g.moveTo(s * 5, 5.5); g.lineTo(s * 13, 6.5); g.stroke(); }
    // little paws on the belly
    g.fillStyle = '#ffd7bf'; g.strokeStyle = line; g.lineWidth = 1.1;
    const pr = m.worry > 0.5 || m.hurt ? -6 : 0;
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 5, 12 + pr * 0.4, 3, 2.4, s * 0.4, 0, 7); g.fill(); g.stroke(); }
    // sting bumps
    if (m.hurt === 'sting') {
      const n = Math.min(6, 2 + m.stung);
      g.fillStyle = '#ff5a6e'; g.strokeStyle = '#a3263a'; g.lineWidth = 1;
      const spots = [[-12, -8], [9, -11], [13, 9], [-14, 6], [2, -15], [-5, 14]];
      for (let i = 0; i < n; i++) { const [a, b] = spots[i]; const r = 2.6 * Math.min(1, m.ht * 4 - i * 0.3); if (r > 0) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); g.stroke(); } }
    }
    // sweat drop
    if (m.worry > 0.45 && !m.hurt) {
      const k = (t * 1.2) % 1;
      g.fillStyle = 'rgba(120,200,255,.9)'; g.strokeStyle = '#2c7fb8'; g.lineWidth = 0.9;
      g.beginPath(); g.moveTo(17, -15 + k * 4); g.quadraticCurveTo(21, -9 + k * 4, 17, -7 + k * 4); g.quadraticCurveTo(13, -9 + k * 4, 17, -15 + k * 4); g.fill(); g.stroke();
    }
    g.restore();
  }

  function linePoints() {
    if (sim && sim.line) {
      const b = sim.line, c = Math.cos(b.a), s = Math.sin(b.a);
      return b.local.map(([x, y]) => [b.x + x * c - y * s, b.y + x * s + y * c]);
    }
    return stroke;
  }
  function tracePath(pts) {
    g.beginPath();
    if (pts.length === 1) { g.moveTo(pts[0][0], pts[0][1]); g.lineTo(pts[0][0] + 0.01, pts[0][1]); return; }
    g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    g.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }
  function drawShield(pts, live) {
    if (!pts.length) return;
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
    tracePath(pts);
    if (dark) {
      g.shadowColor = 'rgba(190,160,255,.8)'; g.shadowBlur = 10 * scale * dpr;
      g.strokeStyle = '#e9e1ff'; g.lineWidth = LINE_R * 2 + 1; g.stroke(); g.shadowBlur = 0;
      g.strokeStyle = '#b9a6ff'; g.lineWidth = LINE_R * 0.9; g.stroke();
    } else {
      g.strokeStyle = '#1f1d33'; g.lineWidth = LINE_R * 2 + 1; g.stroke();
      g.strokeStyle = '#47437a'; g.lineWidth = LINE_R * 1.1; g.stroke();
      g.save(); g.translate(-0.8, -1.6); tracePath(pts); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.6; g.stroke(); g.restore();
    }
    if (live && pts.length) {
      const [x, y] = pts[pts.length - 1];
      g.fillStyle = dark ? '#fff' : '#1f1d33'; g.beginPath(); g.arc(x, y, LINE_R + 1.5, 0, 7); g.fill();
    }
    g.restore();
  }

  function drawWater(hz, t, lava) {
    g.save();
    const top = hz.y;
    g.beginPath(); g.moveTo(hz.x, H);
    for (let x = hz.x; x <= hz.x + hz.w + 0.1; x += 4) g.lineTo(x, top + Math.sin(x * 0.07 + t * (lava ? 1.6 : 2.4)) * 2.2 + Math.sin(x * 0.03 - t * 1.3) * 1.5);
    g.lineTo(hz.x + hz.w, H); g.closePath();
    const gr = g.createLinearGradient(0, top, 0, H);
    if (lava) { gr.addColorStop(0, '#ffd04a'); gr.addColorStop(0.18, '#ff7b1c'); gr.addColorStop(1, '#b8260f'); }
    else { gr.addColorStop(0, dark ? 'rgba(70,140,230,.82)' : 'rgba(90,185,255,.78)'); gr.addColorStop(1, dark ? 'rgba(20,50,130,.92)' : 'rgba(30,110,210,.88)'); }
    if (lava) { g.shadowColor = 'rgba(255,120,30,.8)'; g.shadowBlur = 18 * scale * dpr; }
    g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
    g.strokeStyle = lava ? '#fff1a8' : 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath();
    for (let x = hz.x; x <= hz.x + hz.w + 0.1; x += 4) { const y = top + Math.sin(x * 0.07 + t * (lava ? 1.6 : 2.4)) * 2.2 + Math.sin(x * 0.03 - t * 1.3) * 1.5; x === hz.x ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
    // bubbles
    const R = rnd(Math.floor(hz.x) + 9);
    for (let i = 0; i < hz.w / 22; i++) {
      const bx = hz.x + R() * hz.w, sp = 0.3 + R() * 0.5, ph = (t * sp + R()) % 1, by = H - ph * (H - top);
      if (by < top + 4) continue;
      if (lava) { g.fillStyle = `rgba(255,220,120,${0.7 * (1 - ph)})`; g.beginPath(); g.arc(bx, top + 6 + (1 - ph) * 10, 2 + ph * 3, 0, 7); g.fill(); }
      else { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(bx + Math.sin(t * 3 + i) * 2, by, 1.5 + R() * 2, 0, 7); g.stroke(); }
    }
    g.restore();
  }

  function drawMover(P) {
    const v = P.v, bb = { x0: P.x0, y0: P.y0, x1: P.x1, y1: P.y1 };
    g.save();
    if (P.m.dy) { // elevator cables
      g.strokeStyle = dark ? '#9aa6c4' : '#5a6270'; g.lineWidth = 1.6; g.setLineDash([3, 3]);
      for (const x of [bb.x0 + 10, bb.x1 - 10]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, bb.y0); g.stroke(); }
      g.setLineDash([]);
    }
    g.beginPath(); v.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.closePath();
    const gr = g.createLinearGradient(0, bb.y0, 0, bb.y1); gr.addColorStop(0, '#e2aa6a'); gr.addColorStop(1, '#a86d33');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip(); g.strokeStyle = 'rgba(80,45,15,.4)'; g.lineWidth = 1.2;
    for (let x = bb.x0 + 16; x < bb.x1; x += 16) { g.beginPath(); g.moveTo(x, bb.y0); g.lineTo(x, bb.y1); g.stroke(); }
    g.fillStyle = 'rgba(255,240,200,.4)'; g.fillRect(bb.x0, bb.y0, bb.x1 - bb.x0, 2.5); g.restore();
    g.strokeStyle = '#5b3a1c'; g.lineWidth = 2; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = '#5b3a1c';
    for (const x of [bb.x0 + 6, bb.x1 - 6]) { g.beginPath(); g.arc(x, (bb.y0 + bb.y1) / 2, 1.6, 0, 7); g.fill(); }
    g.restore();
  }

  function drawRock(b) {
    const r = b.parts[0].r;
    g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    const gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); gr.addColorStop(0, '#c9ced6'); gr.addColorStop(1, '#6d7581');
    g.fillStyle = gr; g.strokeStyle = '#353b44'; g.lineWidth = 2;
    g.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, rr = r * (0.94 + 0.06 * Math.sin(i * 2.3)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(40,45,55,.45)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-r * 0.2, -r * 0.5); g.lineTo(r * 0.1, -r * 0.1); g.lineTo(r * 0.45, -r * 0.05); g.moveTo(-r * 0.5, r * 0.3); g.lineTo(-r * 0.15, r * 0.45); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.45, r * 0.25, r * 0.13, -0.6, 0, 7); g.fill();
    g.restore();
  }

  function drawNoDraw(z, t) {
    g.save();
    g.beginPath(); g.roundRect(z.x, z.y, z.w, z.h, 10);
    g.fillStyle = 'rgba(239,68,68,.12)'; g.fill();
    g.clip();
    g.strokeStyle = 'rgba(239,68,68,.28)'; g.lineWidth = 4;
    for (let k = -z.h; k < z.w + z.h; k += 14) { g.beginPath(); g.moveTo(z.x + k + ((t * 10) % 14), z.y); g.lineTo(z.x + k - z.h + ((t * 10) % 14), z.y + z.h); g.stroke(); }
    g.restore();
    g.save(); g.setLineDash([7, 5]); g.strokeStyle = 'rgba(220,38,38,.75)'; g.lineWidth = 2; g.beginPath(); g.roundRect(z.x, z.y, z.w, z.h, 10); g.stroke(); g.restore();
    // crossed pencil badge
    g.save(); g.translate(z.x + z.w - 16, z.y + 16);
    g.fillStyle = '#dc2626'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-4, 4); g.lineTo(4, -4); g.moveTo(-5, -5); g.lineTo(5, 5); g.stroke();
    g.restore();
  }

  // ======================= effects =======================
  function burst(x, y, n, o) {
    for (let i = 0; i < n; i++) {
      const a = o.a !== undefined ? o.a + (Math.random() - 0.5) * (o.spread || 6.3) : Math.random() * Math.PI * 2, v = (o.v || 80) * (0.4 + Math.random() * 0.8);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), t: 0, life: (o.life || 0.5) * (0.6 + Math.random() * 0.6), s: (o.s || 2.5) * (0.6 + Math.random() * 0.8), c: Array.isArray(o.c) ? o.c[(Math.random() * o.c.length) | 0] : o.c, k: o.k || 'dot', g: o.g ?? 300, rot: Math.random() * 6 });
    }
    if (parts.length > 700) parts.splice(0, parts.length - 700);
  }
  function float(s, x, y, c, size = 22) { texts.push({ s, x, y, t: 0, c, size }); }

  function handleEvents() {
    for (const e of sim.ev) {
      switch (e.t) {
        case 'hit': if (Math.random() < 0.5) burst(e.x, e.y, 2, { v: 60, c: dark ? '#fff' : '#ffe680', life: 0.25, s: 1.8, g: 0 }); sfx.hit(e.k); break;
        case 'thud': if (e.k > 260) burst(e.x, e.y, 6, { v: 50, c: dark ? 'rgba(200,200,230,.7)' : 'rgba(170,140,110,.65)', life: 0.45, s: 4, k: 'puff', g: -20, a: -Math.PI / 2, spread: 2.5 }); sfx.thud(e.k); break;
        case 'bee': break;
        case 'sting': burst(e.x, e.y, 10, { v: 120, c: ['#ff4d6d', '#ffd23f', '#fff'], life: 0.5, s: 2.5, k: 'spark', g: 0 }); break;
        case 'splash': burst(e.x, e.y, 26, { v: 220, c: ['#8fd3ff', '#ffffff', '#4aa8ff'], life: 0.8, s: 3, a: -Math.PI / 2, spread: 2.2, g: 700 }); sfx.splash(); break;
        case 'sizzle': burst(e.x, e.y, 22, { v: 180, c: ['#ffd04a', '#ff7b1c', '#ffffff'], life: 0.9, s: 2.6, a: -Math.PI / 2, spread: 2, g: 200, k: 'spark' }); burst(e.x, e.y, 8, { v: 40, c: 'rgba(90,90,90,.5)', life: 1.2, s: 7, k: 'puff', g: -80 }); sfx.sizzle(); break;
        case 'lose': onLose(e); break;
        case 'win': onWin(); break;
        default: break;
      }
    }
    sim.ev.length = 0;
  }

  function onLose(e) {
    shake = 9; flash = 0.6; flashCol = '#ff4d6d';
    const msg = { sting: 'OUCH!', water: 'SPLASH!', lava: 'TOO HOT!', spikes: 'OUCH!', bonk: 'BONK!', fall: 'WHOOPS!' }[e.why] || 'OH NO!';
    float(msg, e.x, e.y - 34, '#ff4d6d', 30);
    if (e.why === 'sting' || e.why === 'spikes') sfx.sting(); else if (e.why === 'bonk') sfx.bonk();
    setTimeout(() => sfx.lose(), 250);
    endTimer = 1.9;
  }
  function onWin() {
    stopBuzz(); sfx.win(); flash = 0.5; flashCol = '#fff6c8';
    for (const p of sim.pets) {
      float('SAVED!', p.x, p.y - 40, '#16a34a', 30);
      burst(p.x, p.y - 10, 10, { v: 70, c: '#ff5c8a', life: 1.4, s: 5, k: 'heart', g: -60, a: -Math.PI / 2, spread: 2 });
    }
    for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * 140, vx: (Math.random() - 0.5) * 70, vy: 90 + Math.random() * 160, t: 0, life: 3.2, s: 4 + Math.random() * 4, c: ['#ffd23f', '#ff6b8b', '#5ab8ff', '#5bd06a', '#b68cff'][i % 5], k: 'conf', g: 30, rot: Math.random() * 6 });
    endTimer = 2.2;
  }

  // ======================= level flow =======================
  function load(id, withHint = false) {
    GS.level(id);
    levelId = id; L = LEVELS[id - 1];
    seed = (Math.random() * 1e9) | 0;
    sim = E.create(L, seed);
    stroke = []; inkUsed = 0; drawing = false; blocked = null; outWarned = false; pen = null;
    parts = []; texts = []; shake = 0; flash = 0; acc = 0; endTimer = 0; endShown = false; lastSec = 99;
    showHint = withHint; tutorial = id <= 2 && !(prog.stars[id] > 0);
    $('bHint').classList.toggle('on', showHint);
    stopBuzz();
    $('endSheet').hidden = true; $('banner').hidden = true;
    clouds = Array.from({ length: 4 }, (_, i) => ({ x: Math.random() * W, y: 30 + i * 46 + Math.random() * 20, s: 0.7 + Math.random() * 0.6, v: 4 + Math.random() * 6 }));
    deco = sim.hives.flatMap((h, i) => [0, 1, 2].map((k) => ({ h, a: k * 2.1 + i, r: 16 + k * 5, sp: 1.6 + k * 0.5 })));
    const fresh = [];
    if (L.hazards?.some((h) => h.t === 'water')) fresh.push('water');
    GS.head({ eyebrow: `Level ${id} of ${TOTAL}`, title: L.name, tag: GS.diff(id - 1, TOTAL), tip: L.tip || (L.pets.length > 1 ? 'Protect every hamster until the clock runs out.' : 'Draw a shield, then let go. Survive the swarm!') });
    $('beeCount').textContent = L.bees;
    prog.last = id; save();
    fit(); hud(true);
  }

  function release() {
    if (!sim || sim.state !== 'draw') return;
    tutorial = false; showHint = false; $('bHint').classList.remove('on');
    sim.release(stroke.length > 1 ? stroke : null);
    sfx.release(); startBuzz();
    const pts = linePoints();
    for (let i = 0; i < pts.length; i += 3) burst(pts[i][0], pts[i][1], 1, { v: 30, c: dark ? '#e9e1ff' : '#47437a', life: 0.35, s: 2, g: 0 });
    $('view').classList.add('busy');
  }

  function stars() {
    const left = 1 - inkUsed / L.ink;
    return left >= 0.5 ? 3 : left >= 0.25 ? 2 : 1;
  }

  const STAR = (on) => `<svg viewBox="0 0 24 24" class="${on ? 'got' : ''}"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/></svg>`;
  function showEnd() {
    endShown = true;
    const won = sim.state === 'won';
    if (!won) GS.fail('swarm');
    const card = $('endSheet').querySelector('.card');
    card.classList.toggle('fail', !won);
    $('endKicker').textContent = `Level ${levelId} · ${L.name}`;
    let s = 0;
    if (won) {
      s = stars();
      prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, s);
      GS.win(s);
      prog.best[levelId] = Math.min(prog.best[levelId] ?? 999, Math.round((inkUsed / L.ink) * 100));
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
      save();
      $('endTitle').textContent = levelId === TOTAL ? 'Every hamster is safe!' : s === 3 ? 'Perfect shield!' : s === 2 ? 'Safe and sound!' : 'Phew, that was close!';
      const pct = Math.round((inkUsed / L.ink) * 100);
      $('endNote').textContent = `You used ${pct}% of your ink.` + (s < 3 ? ' Use half or less for 3 stars.' : ' Brilliant, no ink wasted.');
      $('endStars').innerHTML = [0, 1, 2].map((k) => STAR(k < s).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.16}s" `)).join('');
      $('bNext').textContent = levelId === TOTAL ? 'All levels' : 'Next level';
      $('bAgain').textContent = 'Replay';
    } else {
      const T = { sting: ['Ouch! Stung!', 'The bees found a way in. Close every gap: they will search all round your shield.'], water: ['Splash!', 'Your hamster ended up in the water. Keep your shield from shoving it in.'],
        lava: ['Too hot!', 'Your hamster slid into the lava. Draw so the shield lands gently.'], spikes: ['Ouch, spikes!', 'Your hamster got pushed onto the spikes. Brace the shield on the other side.'],
        bonk: ['Bonk!', 'A falling rock hit the hamster. Your shield has to take the hit.'], fall: ['Whoops!', 'Your hamster fell off. Draw so the shield does not knock it over the edge.'] }[sim.why] || ['Oh no!', 'Try a different shape.'];
      $('endTitle').textContent = T[0]; $('endNote').textContent = T[1];
      $('endStars').innerHTML = '';
      $('bNext').textContent = 'Try again';
      $('bAgain').textContent = 'Show hint';
    }
    drawEndArt(won);
    $('bNext').onclick = () => { sfx.tap(); if (!won) load(levelId); else if (levelId < TOTAL) load(levelId + 1); else { $('endSheet').hidden = true; openLevels(); } };
    $('bAgain').onclick = () => { sfx.tap(); load(levelId, !won); };
    $('endSheet').hidden = false;
  }

  function drawEndArt(won) {
    const c = $('endArt'), x = c.getContext('2d'), k = c.width / 240;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height);
    x.setTransform(k * 2.2, 0, 0, k * 2.2, c.width / 2, c.height * 0.56);
    g = x;
    if (won) {
      x.fillStyle = 'rgba(255,210,63,.28)'; x.beginPath(); x.arc(0, 0, 27, 0, 7); x.fill();
      drawHamster(0, 0, { t: 0, happy: 1, look: [0, 0] });
      drawHeart(x, 24, -18, 5, '#ff5c8a'); drawHeart(x, -26, -12, 4, '#ff8fab');
    } else {
      drawHamster(0, 0, { t: 0.4, hurt: sim.why === 'water' || sim.why === 'lava' || sim.why === 'fall' ? 'scared' : 'sting', ht: 1, stung: 4, look: [0, 0] });
      drawBee(-30, -16, 1, 0, 0.1, 1.2); drawBee(30, -10, -1, 0, 0.3, 1.2); drawBee(26, 16, -1, 0, 0.5, 1);
    }
    g = ctx;
  }
  function drawHeart(c, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s / 10, s / 10); c.fillStyle = col;
    c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(-10, -3, -6, -12, 0, -6); c.bezierCurveTo(6, -12, 10, -3, 0, 4); c.fill(); c.restore();
  }

  // ======================= HUD =======================
  let lastInkPct = -1, lastStars = 3;
  function hud(force) {
    const left = Math.max(0, 1 - inkUsed / L.ink), pct = Math.round(left * 100);
    if (pct !== lastInkPct || force) {
      lastInkPct = pct;
      $('inkFill').style.width = left * 100 + '%';
      $('inkFill').classList.toggle('low', left < 0.25);
      $('inkText').textContent = pct + '%';
      const s = stars();
      $('st3').classList.toggle('off', s < 3); $('st2').classList.toggle('off', s < 2);
      if (s < lastStars && !force) { const el = s < 3 && lastStars === 3 ? $('st3') : $('st2'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
      lastStars = s;
    }
    const T = sim.time, rem = sim.state === 'draw' ? T : sim.state === 'won' ? 0 : sim.left;
    const shown = sim.state === 'won' ? '✓' : String(Math.ceil(rem - 1e-6));
    if ($('time').textContent !== shown) { $('time').textContent = shown; if (sim.state === 'run') GS.bump($('time').parentElement); }
    $('timeArc').style.strokeDashoffset = String(100.5 * (1 - rem / T));
    const tb = $('time').parentElement;
    tb.classList.toggle('low', sim.state === 'run' && rem <= 3);
    tb.classList.toggle('done', sim.state === 'won');
  }

  let bannerT = 0;
  function banner(msg, ms = 1500) {
    const b = $('banner'); b.textContent = msg; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(bannerT); bannerT = setTimeout(() => { b.hidden = true; }, ms);
  }

  // ======================= input =======================
  function toWorld(e) { const r = view.getBoundingClientRect(); return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale]; }
  view.addEventListener('pointerdown', (e) => {
    A();
    if (!sim || sim.state !== 'draw') return;
    const [x, y] = toWorld(e);
    pen = [x, y];
    if (!sim.canDraw(x, y)) { blocked = { x, y, t: 0 }; sfx.no(); banner(x < 0 || x > W || y < 0 || y > H ? 'Draw inside the picture' : 'You can\'t draw there'); return; }
    tutorial = false;
    drawing = true; stroke = [[x, y]]; inkUsed = 0; outWarned = false;
    try { view.setPointerCapture(e.pointerId); } catch (err) { /* ok */ }
    hud(true);
  });
  view.addEventListener('pointermove', (e) => {
    const [x, y] = toWorld(e);
    pen = [x, y];
    if (!drawing) return;
    extend(x, y);
  });
  const up = () => {
    if (!drawing) return;
    drawing = false;
    if (inkUsed >= 8) release();
    else { stroke = []; inkUsed = 0; hud(true); }
  };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('pointerleave', () => { if (!drawing) pen = null; });

  function extend(x, y) {
    let [lx, ly] = stroke[stroke.length - 1];
    const d = Math.hypot(x - lx, y - ly);
    if (d < 2.5) return;
    const n = Math.ceil(d / 5);
    blocked = null;
    for (let i = 1; i <= n; i++) {
      let px = lx + ((x - lx) * i) / n, py = ly + ((y - ly) * i) / n;
      const [ax, ay] = stroke[stroke.length - 1];
      let seg = Math.hypot(px - ax, py - ay);
      const room = L.ink - inkUsed;
      if (room <= 0.5) { if (!outWarned) { outWarned = true; sfx.out(); banner('Out of ink! Let go to drop your shield.', 1800); } return; }
      if (seg > room) { px = ax + ((px - ax) * room) / seg; py = ay + ((py - ay) * room) / seg; seg = room; }
      if (!sim.segClear(ax, ay, px, py)) { blocked = { x: px, y: py, t: 0 }; return; }
      stroke.push([px, py]); inkUsed += seg;
    }
    sfx.scratch();
    hud();
  }

  $('bRetry').onclick = () => { sfx.tap(); load(levelId); };
  $('bHint').onclick = () => {
    sfx.tap();
    if (!sim || sim.state !== 'draw') { load(levelId, true); return; }
    showHint = !showHint; $('bHint').classList.toggle('on', showHint);
    if (showHint) banner('Trace the dotted line', 1400);
  };
  window.addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') load(levelId);
    if (e.key === 'h' || e.key === 'H') $('bHint').click();
  });

  // ======================= loop =======================
  let last = 0;
  function frame(nowMs) {
    const now = nowMs / 1000, dt = Math.min(0.05, now - (last || now)); last = now;
    if (sim && L) {
      if (sim.state !== 'draw') {
        acc += dt; let n = 0;
        while (acc >= DT && n < 12) { sim.step(); n++; acc -= DT; }
        if (n === 12) acc = 0;
        handleEvents();
        if (sim.state === 'run') {
          const sec = Math.ceil(sim.left);
          if (sec <= 3 && sec < lastSec && sec > 0) { sfx.tick(sec === 1); texts.push({ s: String(sec), x: W / 2, y: 120, t: 0, c: '#ff8a3d', size: 64, big: true }); }
          lastSec = sec;
          // buzz louder when the bees are close
          let close = 0;
          for (const b of sim.bees) { if (b.gone) continue; for (const p of sim.pets) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 90) close += 1 - d / 90; } }
          setBuzz(Math.min(1, sim.bees.length / 10) * 0.6 + Math.min(1, close / 6) * 0.4, Math.min(1, close / 6));
        }
        if (endTimer > 0) { endTimer -= dt; if (endTimer <= 0 && !endShown) { stopBuzz(); showEnd(); } }
      }
      draw(now, dt);
      hud();
    }
    requestAnimationFrame(frame);
  }

  function draw(t, dt) {
    const k = scale * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, view.width, view.height);
    let sx = 0, sy = 0;
    if (shake > 0) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake = Math.max(0, shake - dt * 28); }
    ctx.setTransform(k, 0, 0, k, ox * dpr, oy * dpr);
    // card shadow and clip
    ctx.save();
    ctx.shadowColor = dark ? 'rgba(0,0,0,.55)' : 'rgba(30,40,80,.22)'; ctx.shadowBlur = 24 * dpr; ctx.shadowOffsetY = 8 * dpr;
    ctx.fillStyle = dark ? '#1b2250' : '#bde7ff'; ctx.beginPath(); ctx.roundRect(0, 0, W, H, 18); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, W, H, 18); ctx.clip();
    ctx.translate(sx, sy);
    if (skyLayer) ctx.drawImage(skyLayer, 0, 0, W, H);
    // clouds
    for (const c of clouds) {
      c.x += c.v * dt; if (c.x > W + 60) c.x = -60;
      ctx.save(); ctx.translate(c.x, c.y); ctx.scale(c.s, c.s); ctx.fillStyle = dark ? 'rgba(120,135,200,.28)' : 'rgba(255,255,255,.88)';
      ctx.beginPath(); ctx.arc(-22, 4, 14, 0, 7); ctx.arc(0, -4, 20, 0, 7); ctx.arc(24, 3, 15, 0, 7); ctx.arc(4, 8, 16, 0, 7); ctx.fill(); ctx.restore();
    }
    for (const z of sim.nodraw) drawNoDraw(z, t);
    if (terrLayer) ctx.drawImage(terrLayer, 0, 0, W, H);
    for (const m of sim.movers) drawMover(m);
    for (const h of sim.hives) drawHive(h, t);
    // waiting bees round the hive
    if (sim.state === 'draw') for (const d of deco) {
      d.a += d.sp * dt;
      drawBee(d.h.mx + Math.cos(d.a) * d.r, d.h.my + 6 + Math.sin(d.a * 1.3) * d.r * 0.45, -Math.sin(d.a), Math.cos(d.a * 1.3), t, 0.85, 0);
    }
    for (const r of sim.rocks) if (!r.out) drawRock(r);
    // hint ghost
    if ((showHint || tutorial) && sim.state === 'draw' && !drawing) drawGhost(L.sol, t);
    drawShield(linePoints(), drawing);
    if (drawing && blocked) { ctx.save(); ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.setLineDash([4, 4]); const [ax, ay] = stroke[stroke.length - 1]; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(pen[0], pen[1]); ctx.stroke(); ctx.restore(); }
    if (blocked && !drawing) { blocked.t += dt; if (blocked.t < 0.5) { ctx.save(); ctx.globalAlpha = 1 - blocked.t * 2; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(blocked.x, blocked.y, 8 + blocked.t * 20, 0, 7); ctx.stroke(); ctx.restore(); } }
    // hamsters
    sim.pets.forEach((p) => {
      if (p.out) return;
      let nb = 1e9, lx = 0, ly = 0;
      for (const b of sim.bees) { if (b.gone) continue; const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < nb) { nb = d; lx = (b.x - p.x) / d; ly = (b.y - p.y) / d; } }
      if (sim.state === 'draw' && pen) { const d = Math.hypot(pen[0] - p.x, pen[1] - p.y) || 1; lx = (pen[0] - p.x) / d; ly = (pen[1] - p.y) / d; }
      p.mood += ((sim.state === 'won' ? 1 : 0) - p.mood) * Math.min(1, dt * 4);
      const worry = sim.state === 'run' ? Math.max(0, Math.min(1, (140 - nb) / 100)) : 0;
      p.worry = (p.worry || 0) + (worry - (p.worry || 0)) * Math.min(1, dt * 6);
      if (p.hurt) p.ht = (p.ht || 0) + dt;
      const blink = !p.hurt && (t + p.x * 0.01) % 3.4 < 0.12;
      const hurt = p.hurt === 'water' || p.hurt === 'lava' || p.hurt === 'fall' ? 'scared' : p.hurt;
      drawHamster(p.x, p.y, { t, look: [lx, ly], worry: p.worry, happy: p.mood, hurt, ht: p.ht || 0, stung: p.stung, blink, tilt: Math.max(-0.25, Math.min(0.25, p.vx / 900)) });
    });
    for (const hz of sim.hazards) drawWater(hz, t, hz.t === 'lava');
    // bees
    for (const b of sim.bees) if (!b.gone) drawBee(b.x, b.y, b.vx, b.vy, t, 1, sim.state !== 'won');
    // particles
    parts = parts.filter((p) => (p.t += dt) < p.life);
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = Math.min(1, a * 1.6);
      if (p.k === 'conf') { p.x += Math.sin(p.t * 4 + p.rot) * 20 * dt; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 5); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
      else if (p.k === 'heart') drawHeart(ctx, p.x, p.y, p.s * (0.8 + 0.2 * Math.sin(p.t * 10)), p.c);
      else if (p.k === 'puff') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 + p.t * 2), 0, 7); ctx.fill(); }
      else if (p.k === 'spark') { ctx.strokeStyle = p.c; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); }
      else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    // floating words
    texts = texts.filter((q) => (q.t += dt) < (q.big ? 0.9 : 1.5));
    for (const q of texts) {
      const life = q.big ? 0.9 : 1.5, s = q.big ? 1 + q.t * 0.6 : Math.min(1, q.t * 7) * (1 + 0.15 * Math.max(0, 0.3 - q.t));
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, (life - q.t) * 2.5)) * (q.big ? 0.85 : 1);
      ctx.translate(Math.max(60, Math.min(W - 60, q.x)), q.y - (q.big ? 0 : q.t * 24)); ctx.scale(s, s);
      ctx.font = `700 ${q.size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = q.size / 4.5; ctx.strokeStyle = dark ? '#151a3a' : '#ffffff'; ctx.strokeText(q.s, 0, 0);
      ctx.fillStyle = q.c; ctx.fillText(q.s, 0, 0); ctx.restore();
    }
    // prompt before the first stroke
    if (sim.state === 'draw' && !drawing && !stroke.length) {
      const a = 0.75 + 0.25 * Math.sin(t * 3);
      ctx.save(); ctx.globalAlpha = a; ctx.font = `600 17px ${FONT}`; ctx.textAlign = 'center';
      const msg = 'Draw to protect!'; const w = ctx.measureText(msg).width + 28;
      ctx.fillStyle = dark ? 'rgba(15,18,40,.72)' : 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, H - 46, w, 32, 16); ctx.fill();
      ctx.fillStyle = dark ? '#fff' : '#1f1d33'; ctx.fillText(msg, W / 2, H - 24); ctx.restore();
    }
    if (flash > 0) { ctx.globalAlpha = flash * 0.35; ctx.fillStyle = flashCol; ctx.fillRect(-10, -10, W + 20, H + 20); ctx.globalAlpha = 1; flash = Math.max(0, flash - dt * 2.5); }
    ctx.restore();
  }

  function drawGhost(sol, t) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    g = ctx; tracePath(sol);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,.35)' : 'rgba(31,29,51,.25)'; ctx.lineWidth = LINE_R * 2; ctx.stroke();
    ctx.setLineDash([2, 9]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = dark ? '#fff' : '#1f1d33'; ctx.lineWidth = 3; ctx.stroke();
    ctx.setLineDash([]);
    // a finger tracing the path
    const total = E.strokeLength(sol), cyc = 2.4, ph = (t % cyc) / cyc, d = Math.min(1, ph * 1.25) * total;
    let acc2 = 0, px = sol[0][0], py = sol[0][1];
    for (let i = 1; i < sol.length; i++) { const s = Math.hypot(sol[i][0] - sol[i - 1][0], sol[i][1] - sol[i - 1][1]); if (acc2 + s >= d) { const f = (d - acc2) / s; px = sol[i - 1][0] + (sol[i][0] - sol[i - 1][0]) * f; py = sol[i - 1][1] + (sol[i][1] - sol[i - 1][1]) * f; break; } acc2 += s; px = sol[i][0]; py = sol[i][1]; }
    ctx.globalAlpha = ph > 0.85 ? (1 - ph) / 0.15 : 1;
    drawFinger(px, py);
    ctx.restore();
  }
  function drawFinger(x, y) {
    ctx.save(); ctx.translate(x + 4, y + 4); ctx.rotate(-0.35);
    ctx.fillStyle = '#ffe1c9'; ctx.strokeStyle = '#5e3213'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.roundRect(-4, 0, 8, 20, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-6, 14, 18, 18, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(0, 3, 2, 3, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  // ======================= menus =======================
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); if (!soundOn) stopBuzz(); else if (sim && sim.state === 'run') startBuzz(); };
  syncSound();
  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    const grid = $('levelGrid'); grid.innerHTML = '';
    let got = 0;
    LEVELS.forEach((l, i) => {
      const id = i + 1, st = prog.stars[id] || 0; got += st;
      const b = document.createElement('button');
      b.type = 'button'; b.className = id === levelId ? 'cur' : '';
      b.disabled = id > prog.unlocked && !unlockAll();
      b.innerHTML = b.disabled ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>` : `${id}<small><b>${'★'.repeat(st)}</b>${'★'.repeat(3 - st)}</small>`;
      b.setAttribute('aria-label', `Level ${id}, ${l.name}${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; load(id); };
      grid.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => { if (e.target === $('levelSheet')) $('levelSheet').hidden = true; });

  // test hook
  window.__buzz = { sim: () => sim, level: () => levelId, load, draw: (pts) => { stroke = pts.map((p) => [p[0], p[1]]); inkUsed = E.strokeLength(stroke); release(); }, sol: () => L.sol };

  load(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
  requestAnimationFrame(frame);
}
