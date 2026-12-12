/* Rink Rush: fast air hockey on ice against bots in five tiers, from Rookie to Legend. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const KEY = 'rink-rush-v1';

  // ---------- world ----------
  // The table is W x H world units, the player defends the left goal and the bot the right one.
  const W = 1000, H = 560, GOAL = 196, PR = 23, MR = 40, CORNER = 66, RAIL = 30, PAD = 14, E = RAIL + PAD;
  const GY0 = H / 2 - GOAL / 2, GY1 = H / 2 + GOAL / 2;
  const MAXP = 2900;          // puck speed cap, units/s
  const MALLET_MAX = 6200;    // how fast the player's mallet can chase the pointer
  const E_WALL = 0.9, E_MAL = 0.9;
  const STEP = 1 / 360;
  const KMH = 0.06;           // units/s -> km/h on the speed readout
  const YOU = '#ff7a1a', YOU_RING = '#8a3500';

  const TIERS = [
    { name: 'Rookie', diff: 'Easy', col: '#20c997', ring: '#08664c' },
    { name: 'Pro', diff: 'Medium', col: '#3b9cff', ring: '#14498a' },
    { name: 'Ace', diff: 'Hard', col: '#a07cff', ring: '#4b2aa8' },
    { name: 'Elite', diff: 'Very hard', col: '#ff4f8b', ring: '#8a0f3c' },
    { name: 'Legend', diff: 'Insane', col: '#ffd43b', ring: '#141414', dark: true },
  ];
  const NAMES = [
    ['Pip', 'Wobbles', 'Sunny', 'Biscuit', 'Coach Moss'],
    ['Dash', 'Kiko', 'Ripple', 'Frost', 'Captain Blue'],
    ['Vex', 'Nova', 'Blitz', 'Orbit', 'Phantom'],
    ['Razor', 'Viper', 'Comet', 'Jinx', 'Duchess'],
    ['Titan', 'Glacier', 'Zenith', 'Eclipse', 'The Wall'],
  ];
  const TARGETS = [3, 4, 5, 6, 7];
  const LEVELS = [];
  for (let t = 0; t < 5; t++) for (let k = 0; k < 5; k++) {
    LEVELS.push({ id: t * 5 + k + 1, tier: t, stage: k, name: NAMES[t][k], target: TARGETS[k], skill: Math.min(0.99, (t + k * 0.22) / 4.9 + 0.02) });
  }
  const TOTAL = LEVELS.length;
  const QUICK_TARGETS = [3, 5, 7, 10];

  // ---------- save ----------
  let prog = { unlocked: 1, stars: {}, last: 1, sound: true, shot: 0, wins: 0, played: 0, quick: { d: 1, t: 1 }, upright: false };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const unlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const isOpen = (id) => unlockAll() || id <= prog.unlocked;
  let soundOn = prog.sound !== false;

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const coarse = matchMedia('(pointer: coarse)').matches;

  // ---------- sound (all synthesised) ----------
  let ac = null, master = null, noiseBuf = null, hum = null, lastHit = 0, lastWall = 0;
  function A() {
    if (!soundOn) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.85;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
        noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function hiss(dur, { type = 'bandpass', f = 2000, q = 1, vol = 0.1, delay = 0, attack = 0.003, f2 = 0 } = {}) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; s.playbackRate.value = rnd(0.8, 1.2);
    fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur); fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl).connect(g).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  function humOn(on) {
    const a = on ? A() : ac;
    if (!a) return;
    if (on && !hum) {
      const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain();
      s.buffer = noiseBuf; s.loop = true; fl.type = 'lowpass'; fl.frequency.value = 380; g.gain.value = 0.0001;
      s.connect(fl).connect(g).connect(master); s.start();
      g.gain.exponentialRampToValueAtTime(0.03, a.currentTime + 0.6);
      hum = { s, g };
    } else if (!on && hum) {
      const h = hum; hum = null;
      try { h.g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.25); h.s.stop(a.currentTime + 0.3); } catch (e) { /* already stopped */ }
    }
  }
  const sfx = {
    hit(v) {
      const now = performance.now(); if (now - lastHit < 28) return; lastHit = now;
      const k = clamp(v / 2400, 0, 1);
      hiss(0.05 + k * 0.03, { f: 2600 + k * 2200, q: 1.6, vol: 0.1 + k * 0.32 });
      tone(170 + k * 140, 0.08, 'sine', 0.12 + k * 0.22, 0, 80);
      if (k > 0.7) tone(900, 0.06, 'square', 0.03 * k);
    },
    wall(v) {
      const now = performance.now(); if (now - lastWall < 40) return; lastWall = now;
      const k = clamp(v / 2400, 0, 1); if (k < 0.04) return;
      hiss(0.07, { type: 'lowpass', f: 700 + k * 900, vol: 0.06 + k * 0.2 });
      tone(110 + k * 50, 0.1, 'triangle', 0.05 + k * 0.12, 0, 70);
    },
    post() { tone(1480, 0.35, 'sine', 0.12, 0, 1400); tone(2210, 0.25, 'sine', 0.05); },
    horn() {
      [220, 277.2, 329.6, 440].forEach((f) => { tone(f, 1.25, 'sawtooth', 0.045, 0, f * 0.985); });
      hiss(1.9, { f: 1100, q: 0.6, vol: 0.2, attack: 0.25, f2: 700 });
      hiss(0.25, { type: 'lowpass', f: 300, vol: 0.4 });
    },
    concede() {
      tone(392, 0.22, 'triangle', 0.1, 0, 300); tone(262, 0.5, 'triangle', 0.1, 0.16, 140);
      hiss(0.35, { type: 'lowpass', f: 260, vol: 0.35 });
    },
    beep(hi) { tone(hi ? 1046 : 660, hi ? 0.4 : 0.14, 'square', 0.05); tone(hi ? 1568 : 990, hi ? 0.35 : 0.1, 'sine', 0.04); },
    win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.07, i * 0.09)); hiss(2.2, { f: 1200, q: 0.5, vol: 0.18, attack: 0.3 }); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.38, 'sine', 0.08, i * 0.15)); },
    tap() { tone(740, 0.05, 'sine', 0.05); },
    whoosh() { hiss(0.5, { f: 600, f2: 3000, q: 0.8, vol: 0.12, attack: 0.15 }); },
    fire() { hiss(0.6, { f: 500, f2: 2400, q: 0.6, vol: 0.2, attack: 0.05 }); tone(196, 0.5, 'sawtooth', 0.05, 0, 392); },
  };
  const buzz = (ms) => { if (coarse && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) { /* ignore */ } };

  // ---------- state ----------
  const stage = $('stage'), view = $('view'), ctx = view.getContext('2d');
  const puck = { x: W / 2, y: H / 2, vx: 0, vy: 0, last: 0, trail: [], spin: 0, rot: 0, gone: false, crossed: false };
  const you = { x: 140, y: H / 2, vx: 0, vy: 0, side: -1, col: YOU, ring: YOU_RING, pulse: 0 };
  const opp = { x: W - 140, y: H / 2, vx: 0, vy: 0, side: 1, col: TIERS[0].col, ring: TIERS[0].ring, pulse: 0, dark: false };
  const aim = { x: 140, y: H / 2, px: 140, py: H / 2, active: false, keys: { x: 0, y: 0 } };
  let mode = 'menu';          // menu | intro | count | play | goal | over | paused
  let match = null;           // { level, tier, name, target, skill, quick, s:[you, opp], ... }
  let bots = [];              // bot brains driving mallets (two in the menu demo, one in a match)
  let autoYou = false;
  let gameT = 0, phaseT = 0, timeScale = 1, slowT = 0, shake = 0, streak = 0, fireOn = false;
  let parts = [], rings = [], floats = [], railFx = [], goalFx = null;
  const hist = [];            // recent puck states, for the bot's reaction delay

  // ---------- layout ----------
  let vw = 0, vh = 0, dpr = 1, sc = 1, ox = 0, oy = 0, upright = false, layer = null, topPad = 0;
  function fit() {
    const r = stage.getBoundingClientRect();
    vw = Math.max(1, r.width); vh = Math.max(1, r.height);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
    const portrait = vh > vw * 1.05;
    upright = portrait && (!coarse || prog.upright);
    // short landscape screens (phones): the scoreboard sits over the top rail so the table can be bigger
    topPad = upright ? 52 : vh < 430 ? (vw / vh > 1.9 ? 0 : 30) : 52;
    const tw = upright ? H + 2 * E : W + 2 * E, th = upright ? W + 2 * E : H + 2 * E;
    const sidePad = upright ? 6 : 8;
    sc = Math.min((vw - sidePad * 2) / tw, (vh - topPad - 6) / th);
    const pw = upright ? H * sc : W * sc, ph = upright ? W * sc : H * sc;
    ox = (vw - pw) / 2; oy = topPad + (vh - topPad - ph) / 2;
    if (!upright) oy = Math.max(oy, topPad + E * sc - (topPad ? 6 : 2));
    paintLayer();
    checkRotate();
  }
  // world -> screen (CSS px)
  const sx = (x, y) => (upright ? ox + y * sc : ox + x * sc);
  const sy = (x, y) => (upright ? oy + (W - x) * sc : oy + y * sc);
  function worldTransform(c, k, extra = 0) {
    const ex = (Math.random() * 2 - 1) * extra, ey = (Math.random() * 2 - 1) * extra;
    if (upright) c.setTransform(0, -sc * k, sc * k, 0, (ox + ex) * k, (oy + W * sc + ey) * k);
    else c.setTransform(sc * k, 0, 0, sc * k, (ox + ex) * k, (oy + ey) * k);
  }
  function toWorld(cx, cy) {
    const r = stage.getBoundingClientRect(), px = cx - r.left, py = cy - r.top;
    if (upright) return { x: W - (py - oy) / sc, y: (px - ox) / sc };
    return { x: (px - ox) / sc, y: (py - oy) / sc };
  }

  // ---------- the table, painted once per size ----------
  function rrect(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function seeded(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function paintLayer() {
    const k = sc * dpr;
    layer = document.createElement('canvas');
    layer.width = Math.ceil((W + 2 * E) * k); layer.height = Math.ceil((H + 2 * E) * k);
    const c = layer.getContext('2d');
    c.setTransform(k, 0, 0, k, E * k, E * k);
    const R = seeded(7);

    // under-table shadow
    c.save(); c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 30 * k; c.shadowOffsetY = 10 * k;
    rrect(c, -RAIL, -RAIL, W + RAIL * 2, H + RAIL * 2, CORNER + RAIL); c.fillStyle = '#0b1120'; c.fill(); c.restore();

    // rails: dark glossy boards
    const rg = c.createLinearGradient(0, -RAIL, 0, H + RAIL);
    rg.addColorStop(0, '#34435f'); rg.addColorStop(0.5, '#1a2338'); rg.addColorStop(1, '#2a3550');
    rrect(c, -RAIL, -RAIL, W + RAIL * 2, H + RAIL * 2, CORNER + RAIL); c.fillStyle = rg; c.fill();
    rrect(c, -RAIL + 2, -RAIL + 2, W + RAIL * 2 - 4, H + RAIL * 2 - 4, CORNER + RAIL - 2);
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 2; c.stroke();
    // LED strips on the rails: your colour on the left half, the bot's on the right
    const led = c.createLinearGradient(0, 0, W, 0);
    led.addColorStop(0, 'rgba(255,122,26,0.55)'); led.addColorStop(0.48, 'rgba(255,122,26,0.12)');
    led.addColorStop(0.52, 'rgba(255,255,255,0.08)'); led.addColorStop(1, hexA(opp.col, 0.55));
    rrect(c, -RAIL / 2, -RAIL / 2, W + RAIL, H + RAIL, CORNER + RAIL / 2); c.strokeStyle = led; c.lineWidth = 3; c.stroke();

    // goal pockets cut into the end rails
    for (const s of [-1, 1]) {
      const gx = s < 0 ? -RAIL - 4 : W;
      c.fillStyle = '#05070d'; c.fillRect(gx, GY0, RAIL + 4, GOAL);
      c.save(); c.beginPath(); c.rect(gx, GY0, RAIL + 4, GOAL); c.clip();
      c.strokeStyle = 'rgba(200,215,240,0.16)'; c.lineWidth = 1;
      for (let i = -GOAL; i < GOAL + RAIL; i += 9) { c.beginPath(); c.moveTo(gx + i, GY0); c.lineTo(gx + i + GOAL, GY1); c.moveTo(gx + i + GOAL, GY0); c.lineTo(gx + i, GY1); c.stroke(); }
      c.restore();
    }

    // the ice
    c.save();
    rrect(c, 0, 0, W, H, CORNER); c.clip();
    const ice = c.createLinearGradient(0, 0, W * 0.3, H);
    ice.addColorStop(0, '#f4fbff'); ice.addColorStop(0.55, '#e2f1fb'); ice.addColorStop(1, '#cfe5f5');
    c.fillStyle = ice; c.fillRect(0, 0, W, H);
    // frost speckles
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.7)' : 'rgba(150,190,225,0.18)';
      c.fillRect(R() * W, R() * H, R() * 2.4 + 0.4, R() * 2.4 + 0.4);
    }
    // skate scratches
    c.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      const x = R() * W, y = R() * H, a = R() * Math.PI, l = 40 + R() * 220, bend = (R() - 0.5) * 60;
      c.strokeStyle = `rgba(${R() < 0.5 ? '255,255,255' : '140,180,215'},${0.12 + R() * 0.2})`; c.lineWidth = 0.6 + R() * 1.2;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l / 2 - Math.sin(a) * bend, y + Math.sin(a) * l / 2 + Math.cos(a) * bend, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    // air holes grid, very faint
    c.fillStyle = 'rgba(80,120,160,0.12)';
    for (let x = 22; x < W; x += 28) for (let y = 22; y < H; y += 28) { c.beginPath(); c.arc(x, y, 1.1, 0, 7); c.fill(); }

    // markings, set into the ice
    c.globalAlpha = 0.78;
    const RED = '#e03141', BLUE = '#2f6fd6';
    c.fillStyle = RED; c.fillRect(W / 2 - 4, 0, 8, H);
    c.fillStyle = 'rgba(255,255,255,0.6)'; for (let y = 6; y < H; y += 22) c.fillRect(W / 2 - 1, y, 2, 10);
    c.fillStyle = BLUE; c.fillRect(W * 0.31 - 5, 0, 10, H); c.fillRect(W * 0.69 - 5, 0, 10, H);
    c.strokeStyle = BLUE; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, H / 2, 86, 0, 7); c.stroke();
    c.fillStyle = BLUE; c.beginPath(); c.arc(W / 2, H / 2, 9, 0, 7); c.fill();
    // face-off circles
    c.strokeStyle = RED; c.fillStyle = RED;
    for (const fx of [W * 0.155, W * 0.845]) for (const fy of [H * 0.26, H * 0.74]) {
      c.lineWidth = 3; c.beginPath(); c.arc(fx, fy, 56, 0, 7); c.stroke();
      c.beginPath(); c.arc(fx, fy, 8, 0, 7); c.fill();
      for (const a of [-1, 1]) for (const b of [-1, 1]) { c.fillRect(fx + a * 14 - (a < 0 ? 16 : 0), fy + b * 7 - 1.5, 16, 3); }
    }
    // goal creases
    for (const s of [-1, 1]) {
      const gx = s < 0 ? 0 : W;
      c.beginPath(); c.arc(gx, H / 2, 104, s < 0 ? -Math.PI / 2 : Math.PI / 2, s < 0 ? Math.PI / 2 : Math.PI * 1.5);
      c.fillStyle = 'rgba(110,180,240,0.35)'; c.fill(); c.strokeStyle = RED; c.lineWidth = 3; c.stroke();
      c.fillStyle = RED; c.fillRect(s < 0 ? 0 : W - 4, GY0 - 6, 4, GOAL + 12);
    }
    c.globalAlpha = 1;

    // gloss over the ice
    const gl = c.createLinearGradient(0, 0, W * 0.6, H * 0.8);
    gl.addColorStop(0, 'rgba(255,255,255,0.45)'); gl.addColorStop(0.35, 'rgba(255,255,255,0.05)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = gl; c.fillRect(0, 0, W, H);
    // inner edge shade
    rrect(c, 0, 0, W, H, CORNER); c.strokeStyle = 'rgba(30,60,100,0.25)'; c.lineWidth = 10; c.stroke();
    c.restore();

    // white dasher lip and goal posts
    rrect(c, -2, -2, W + 4, H + 4, CORNER + 2); c.strokeStyle = '#f5f8ff'; c.lineWidth = 4; c.stroke();
    for (const gx of [0, W]) for (const gy of [GY0, GY1]) {
      c.fillStyle = '#d8dde8'; c.beginPath(); c.arc(gx, gy, 6, 0, 7); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(gx - 1.5, gy - 1.5, 2.5, 0, 7); c.fill();
    }
    // the cleared goal mouths in the lip
    c.fillStyle = '#05070d';
    c.fillRect(-RAIL - 4, GY0 + 6, RAIL + 5, GOAL - 12);
    c.fillRect(W - 1, GY0 + 6, RAIL + 5, GOAL - 12);
    for (const s of [-1, 1]) {
      c.fillStyle = hexA(s < 0 ? YOU : opp.col, 0.9);
      c.fillRect(s < 0 ? -RAIL - 4 : W + RAIL - 2, GY0 - 4, 6, GOAL + 8);
    }
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }
  const glowCache = {};
  function glow(col) {
    if (glowCache[col]) return glowCache[col];
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, hexA(col, 1)); g.addColorStop(0.25, hexA(col, 0.55)); g.addColorStop(1, hexA(col, 0));
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return (glowCache[col] = c);
  }

  // ---------- physics ----------
  function clampMallet(m) {
    const minX = m.side < 0 ? MR : W / 2 + MR * 0.15, maxX = m.side < 0 ? W / 2 - MR * 0.15 : W - MR;
    let cx = clamp(m.x, minX, maxX), cy = clamp(m.y, MR, H - MR);
    // keep out of the rounded corners
    const ccx = cx < CORNER ? CORNER : cx > W - CORNER ? W - CORNER : cx, ccy = cy < CORNER ? CORNER : cy > H - CORNER ? H - CORNER : cy;
    if (ccx !== cx && ccy !== cy) {
      const dx = cx - ccx, dy = cy - ccy, d = Math.hypot(dx, dy), lim = CORNER - MR;
      if (d > lim) { cx = ccx + (dx / d) * lim; cy = ccy + (dy / d) * lim; }
    }
    if (cx !== m.x) m.vx = 0;
    if (cy !== m.y) m.vy = 0;
    m.x = cx; m.y = cy;
  }

  function wallHit(nx, ny, speed, x, y) {
    if (speed < 140) return;
    sfx.wall(speed);
    const k = clamp(speed / 2400, 0, 1);
    railFx.push({ x, y, t: 0, life: 0.35 + k * 0.3, k, col: puck.last > 0 ? opp.col : puck.last < 0 ? YOU : '#bfe3ff' });
    burst(x, y, nx, ny, 4 + k * 12, '#ffffff', 'ice', 160 + k * 500);
    if (k > 0.55) shake = Math.max(shake, 3 * k);
  }

  function puckWalls() {
    const p = puck;
    const inMouth = p.y > GY0 && p.y < GY1;
    // goal pocket: once past the goal line the puck is in the channel
    if (p.x < PR || p.x > W - PR) {
      if (inMouth && (p.x < PR && p.x >= -RAIL - PR || p.x > W - PR && p.x <= W + RAIL + PR)) {
        // posts
        for (const gx of [0, W]) for (const gy of [GY0, GY1]) {
          const dx = p.x - gx, dy = p.y - gy, d = Math.hypot(dx, dy);
          if (d < PR && d > 0) {
            const nx = dx / d, ny = dy / d; p.x = gx + nx * PR; p.y = gy + ny * PR;
            const vn = p.vx * nx + p.vy * ny;
            if (vn < 0) { p.vx -= (1 + E_WALL) * vn * nx; p.vy -= (1 + E_WALL) * vn * ny; if (-vn > 300) { sfx.post(); burst(p.x, p.y, nx, ny, 10, '#ffffff', 'spark', 600); } }
          }
        }
        // channel side walls past the goal line
        if (p.x < 0 || p.x > W) {
          if (p.y < GY0 + PR) { p.y = GY0 + PR; if (p.vy < 0) p.vy = -p.vy * 0.5; }
          if (p.y > GY1 - PR) { p.y = GY1 - PR; if (p.vy > 0) p.vy = -p.vy * 0.5; }
        }
        return;
      }
    }
    let hit = null;
    if (p.y < PR) { p.y = PR; if (p.vy < 0) { hit = [0, 1, -p.vy]; p.vy = -p.vy * E_WALL; } }
    else if (p.y > H - PR) { p.y = H - PR; if (p.vy > 0) { hit = [0, -1, p.vy]; p.vy = -p.vy * E_WALL; } }
    if (!inMouth || (p.x > PR && p.x < W - PR)) {
      if (p.x < PR) { p.x = PR; if (p.vx < 0) { hit = [1, 0, -p.vx]; p.vx = -p.vx * E_WALL; } }
      else if (p.x > W - PR) { p.x = W - PR; if (p.vx > 0) { hit = [-1, 0, p.vx]; p.vx = -p.vx * E_WALL; } }
    }
    // rounded corners
    const ccx = p.x < CORNER ? CORNER : p.x > W - CORNER ? W - CORNER : p.x, ccy = p.y < CORNER ? CORNER : p.y > H - CORNER ? H - CORNER : p.y;
    if (ccx !== p.x && ccy !== p.y) {
      const dx = p.x - ccx, dy = p.y - ccy, d = Math.hypot(dx, dy), lim = CORNER - PR;
      if (d > lim) {
        const nx = dx / d, ny = dy / d; p.x = ccx + nx * lim; p.y = ccy + ny * lim;
        const vn = p.vx * nx + p.vy * ny;
        if (vn > 0) { p.vx -= (1 + E_WALL) * vn * nx; p.vy -= (1 + E_WALL) * vn * ny; hit = [-nx, -ny, vn]; }
      }
    }
    if (hit) wallHit(hit[0], hit[1], hit[2], p.x - hit[0] * PR, p.y - hit[1] * PR);
  }

  function malletHit(m) {
    const p = puck, dx = p.x - m.x, dy = p.y - m.y, min = PR + MR, d2 = dx * dx + dy * dy;
    if (d2 >= min * min) return;
    const d = Math.sqrt(d2) || 0.001, nx = dx / d, ny = dy / d;
    p.x = m.x + nx * min; p.y = m.y + ny * min;
    const rel = (p.vx - m.vx) * nx + (p.vy - m.vy) * ny;
    if (rel >= 0) return;
    const before = { x: p.x, y: p.y, vx: p.vx, vy: p.vy };
    p.vx -= (1 + E_MAL) * rel * nx; p.vy -= (1 + E_MAL) * rel * ny;
    const sp = Math.hypot(p.vx, p.vy);
    if (sp > MAXP) { p.vx *= MAXP / sp; p.vy *= MAXP / sp; }
    p.spin += (m.vx * ny - m.vy * nx) * 0.002;
    onStrike(m, -rel, Math.min(sp, MAXP), before, m.x + nx * MR, m.y + ny * MR, nx, ny);
  }

  function onStrike(m, impact, out, pre, hx, hy, nx, ny) {
    puck.last = m.side;
    m.pulse = 1;
    const k = clamp(impact / 2600, 0, 1);
    sfx.hit(impact);
    const col = m.side < 0 && fireOn ? '#ff9a2e' : m.col;
    burst(hx, hy, nx, ny, 6 + k * 22, col, 'spark', 250 + k * 1100);
    if (k > 0.25) rings.push({ x: hx, y: hy, t: 0, life: 0.35, r: 10 + k * 70, col });
    if (k > 0.5) shake = Math.max(shake, 7 * k);
    if (m === you) {
      buzz(6 + k * 22);
      if (match) {
        const kmh = Math.round(out * KMH);
        // a save: the puck was flying at our goal
        if (pre.vx < -450) { const yg = pre.y + pre.vy * (-pre.x / pre.vx); if (yg > GY0 - PR && yg < GY1 + PR) match.saves++; }
        if (kmh > match.best) match.best = kmh;
        if (out > 1300) showSpeed(hx, hy, kmh, fireOn ? '#ffb347' : '#ffffff', out > 2300);
      }
    } else if (match && out > 2000) {
      showSpeed(hx, hy, Math.round(out * KMH), m.col, false);
    }
  }

  // one speed readout on screen at a time: a swing that touches the puck several times in a row
  // only raises the number on the readout it already made
  function showSpeed(x, y, kmh, col, big) {
    const f = floats[0];
    if (f && f.t < 0.4) {
      if (kmh > f.kmh) { f.kmh = kmh; f.text = `${kmh} km/h`; f.col = col; f.big = f.big || big; }
      return;
    }
    floats = [{ x, y, t: 0, kmh, text: `${kmh} km/h`, col, big }];
  }

  function separate(m) {
    // a puck squeezed between a mallet and a rail pushes the mallet back instead
    const dx = puck.x - m.x, dy = puck.y - m.y, min = PR + MR, d = Math.hypot(dx, dy);
    if (d < min - 0.5 && d > 0) { m.x = puck.x - (dx / d) * min; m.y = puck.y - (dy / d) * min; clampMallet(m); }
  }

  function step(dt, frac) {
    // the player's mallet chases the pointer, interpolated through the frame so slow drags stay slow
    if (mode !== 'menu' && !autoYou) {
      const tx = lerp(aim.px, aim.x, frac), ty = lerp(aim.py, aim.y, frac);
      const dx = tx - you.x, dy = ty - you.y, d = Math.hypot(dx, dy), mx = MALLET_MAX * dt;
      const ox0 = you.x, oy0 = you.y;
      if (d > mx) { you.x += (dx / d) * mx; you.y += (dy / d) * mx; } else { you.x = tx; you.y = ty; }
      clampMallet(you);
      const ivx = (you.x - ox0) / dt, ivy = (you.y - oy0) / dt;
      you.vx = you.vx * 0.35 + ivx * 0.65; you.vy = you.vy * 0.35 + ivy * 0.65;
    }
    for (const b of bots) botMove(b, dt);

    const live = mode === 'play' || mode === 'menu' || mode === 'goal';
    if (!live || puck.gone) return;
    const p = puck;
    // air-table glide: tiny drag
    const drag = Math.exp(-0.32 * dt);
    p.vx *= drag; p.vy *= drag;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.spin *= Math.exp(-1.2 * dt); p.rot += p.spin * dt * 6;
    if (mode !== 'goal') { malletHit(you); malletHit(opp); }
    puckWalls();
    separate(you); separate(opp);

    // slow motion for a match-winning goal
    if (match && mode === 'play' && !p.crossed && (p.x < 4 || p.x > W - 4) && p.y > GY0 && p.y < GY1) {
      p.crossed = true;
      const scorer = p.x < W / 2 ? 1 : 0;
      if (match.s[scorer] + 1 >= match.target) { slowT = 0.75; }
    }
    if (p.x < -PR * 1.1) goalScored(1);
    else if (p.x > W + PR * 1.1) goalScored(0);
  }

  // ---------- bots ----------
  function botParams(s) {
    const L = (a, b) => a + (b - a) * s;
    return {
      s,
      speed: L(820, 3500),
      accel: L(4200, 40000),
      react: L(0.3, 0.025),
      bounces: s < 0.18 ? 0 : s < 0.45 ? 1 : 4,
      err: L(85, 4),
      strike: L(0.62, 1.02),
      bank: s < 0.42 ? 0 : L(-0.25, 0.42),
      corner: L(0.1, 0.92),
      homeX: L(70, 150),
      lapse: L(0.3, 0),
      cut: s > 0.35,
    };
  }
  function makeBot(m, s) {
    return { m, p: botParams(s), aim: null, striking: 0, idle: 0, hes: 0, nx: 0, ny: 0, nT: 0, lastSide: 0, cool: 0 };
  }
  function perceived(delay) {
    const want = gameT - delay;
    for (let i = hist.length - 1; i >= 0; i--) if (hist[i].t <= want) return hist[i];
    return hist[0] || { x: puck.x, y: puck.y, vx: puck.vx, vy: puck.vy };
  }
  // where a puck crosses the line x = xl (local coordinates), following wall bounces
  function predict(px, py, vx, vy, xl, maxB) {
    if (vx <= 1) return null;
    const t = (xl - px) / vx; if (t < 0) return null;
    const lo = PR, span = H - 2 * PR, r = py + vy * t - lo;
    const bounces = Math.abs(Math.floor(r / span));
    if (bounces > maxB) return { y: clamp(py + vy * t, lo, H - PR), t, b: bounces };
    const m = ((r % (2 * span)) + 2 * span) % (2 * span);
    return { y: lo + (m <= span ? m : 2 * span - m), t, b: bounces };
  }
  function pickAim(b) {
    const P = b.p;
    let y = H / 2;
    const reach = GOAL / 2 - PR - 6;
    if (Math.random() < P.corner) y += (Math.random() < 0.5 ? -1 : 1) * reach * rnd(0.6, 1);
    else y += rnd(-reach, reach) * 0.5;
    y += rnd(-1, 1) * P.err * 0.6;
    if (Math.random() < P.bank) {
      // bank shot: aim at the goal's mirror image in the top or bottom rail
      y = Math.random() < 0.5 ? 2 * PR - y : 2 * (H - PR) - y;
    }
    b.aim = { x: -PR * 2, y };
  }
  // b drives a mallet that defends local x = W; for the left mallet everything is mirrored
  function botMove(b, dt) {
    const m = b.m, P = b.p, side = m.side;
    const L = (x) => (side > 0 ? x : W - x);
    const q = perceived(P.react);
    let px = L(q.x), py = q.y, vx = q.vx * side, vy = q.vy;
    // skilled bots make up for their own delay
    px += vx * P.react * P.s; py += vy * P.react * P.s;
    py = clamp(py, PR, H - PR);
    const mx = L(m.x), my = m.y, R = PR + MR;
    const homeX = W - P.homeX;
    b.nT -= dt;
    if (b.nT <= 0) { b.nT = rnd(0.3, 0.7); b.nx = rnd(-1, 1) * P.err; b.ny = rnd(-1, 1) * P.err; }
    let tx = homeX, ty = H / 2, cap = P.speed * 0.6;
    const live = mode === 'play' || mode === 'menu';

    if (!live || puck.gone) {
      tx = homeX; ty = H / 2; cap = P.speed * 0.4; b.aim = null; b.striking = 0;
    } else if (b.hes > 0) {
      b.hes -= dt; tx = mx; ty = my;
    } else if (px < W / 2 - PR * 0.5) {
      // puck on the other half: guard the goal
      b.aim = null; b.striking = 0; b.idle = 0;
      let gy = H / 2 + (py - H / 2) * 0.45;
      if (vx > 0 && P.bounces > 0) { const pr = predict(px, py, vx, vy, homeX, P.bounces); if (pr) gy = H / 2 + (pr.y - H / 2) * 0.85; }
      tx = homeX + b.nx * 0.2; ty = gy + b.ny * 0.5; cap = P.speed * 0.75;
    } else {
      const speed = Math.hypot(vx, vy);
      if (b.lastSide !== 1) { b.lastSide = 1; if (Math.random() < P.lapse) b.hes = rnd(0.15, 0.45); }
      const incoming = vx > 380 && speed > 500;
      const behindPuck = px > mx + 4;            // the puck already got past the mallet
      if (behindPuck && px > W - R * 1.4 && !incoming) {
        // stuck behind us near our own rail: come round the side and dig it out
        const sgn = py < H / 2 ? 1 : -1;
        tx = px - 4; ty = py + sgn * (R + 4); cap = P.speed * 0.55;
        if (Math.abs(my - ty) < 14) { tx = px + 10; ty = py; }
      } else if (behindPuck && px > mx + 30) {
        // recover: get back between the puck and the goal without knocking it in
        const sgn = my < py ? -1 : 1;
        tx = Math.min(W - MR, px + R * 0.9); ty = py + sgn * R * 1.05; cap = P.speed;
      } else if (incoming && !(P.cut && speed < lerp(600, 1700, P.s) && px < W * 0.78)) {
        // block: meet the puck on the defending line
        const line = Math.max(W / 2 + MR, Math.min(homeX, mx));
        const pr = predict(px, py, vx, vy, line, P.bounces);
        tx = homeX; ty = (pr ? pr.y : py) + b.ny * 0.35;
        // skilled bots punch it back when it is lined up
        if (pr && P.s > 0.55 && pr.t < 0.2 && Math.abs(my - pr.y) < R * 0.6) { tx = homeX - 70; }
        cap = P.speed; b.aim = null; b.striking = 0;
      } else {
        // attack
        if (!b.aim) pickAim(b);
        b.idle = speed < 90 ? b.idle + dt : 0;
        const ax = b.aim.x, ay = b.aim.y;
        const dx = ax - px, dy = ay - py, dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
        const rx = mx - px, ry = my - py, along = rx * ux + ry * uy, lat = -rx * uy + ry * ux;
        if (b.striking > 0) {
          b.striking -= dt;
          tx = px + ux * 150; ty = py + uy * 150; cap = P.speed * P.strike * (b.idle > 1.6 ? 1.1 : 1);
          if (b.striking <= 0 || along > R * 0.4) { b.striking = 0; b.aim = null; b.cool = 0.25; }
        } else if (along < -R * 0.85 && Math.abs(lat) < R * 0.42 && b.cool <= 0) {
          b.striking = 0.3;
          tx = px; ty = py; cap = P.speed * P.strike;
        } else {
          b.cool -= dt;
          const back = R + 30 + (1 - P.s) * 30;
          let bx = px - ux * back, by = py - uy * back;
          if (along > -R * 0.55 && Math.abs(lat) < R * 1.15) {
            // on the wrong side of the puck: swing round it
            const sgn = lat >= 0 ? 1 : -1;
            bx = px + (-uy * sgn) * (R + 14) - ux * 10; by = py + (ux * sgn) * (R + 14) - uy * 10;
          }
          if (bx > W - MR - 2 || b.idle > 2.2) { bx = px; by = py; }
          tx = bx + b.nx * 0.12; ty = by + b.ny * 0.12; cap = P.speed;
        }
      }
    }
    if (px < W / 2 - PR * 0.5) b.lastSide = 0;
    // steer the mallet toward the target with limited speed and acceleration
    tx = L(clamp(tx, W / 2 + MR * 0.15, W - MR));
    ty = clamp(ty, MR, H - MR);
    const dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy);
    let dvx = 0, dvy = 0;
    if (d > 0.5) { const sp = Math.min(cap, d * 16); dvx = (dx / d) * sp; dvy = (dy / d) * sp; }
    let ax = dvx - m.vx, ay = dvy - m.vy;
    const al = Math.hypot(ax, ay), lim = P.accel * dt;
    if (al > lim) { ax *= lim / al; ay *= lim / al; }
    m.vx += ax; m.vy += ay;
    m.x += m.vx * dt; m.y += m.vy * dt;
    clampMallet(m);
  }

  // ---------- effects ----------
  function burst(x, y, nx, ny, n, col, kind, sp) {
    for (let i = 0; i < n; i++) {
      const a = Math.atan2(ny, nx) + rnd(-1.25, 1.25), v = sp * rnd(0.3, 1);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(0.25, 0.6), col, kind, s: rnd(1.5, 3.5) });
    }
    if (parts.length > 500) parts.splice(0, parts.length - 500);
  }
  function confetti(x, y, dir, n) {
    const cols = ['#ff7a1a', '#ffd43b', '#ffffff', '#3b9cff', '#ff4f8b', '#20c997'];
    for (let i = 0; i < n; i++) {
      const a = (dir > 0 ? 0 : Math.PI) + rnd(-1.1, 1.1), v = rnd(250, 900);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rnd(1.1, 2), col: cols[i % cols.length], kind: 'conf', s: rnd(5, 9), r: rnd(0, 6), vr: rnd(-12, 12) });
    }
  }
  function updateFx(dt) {
    for (const p of parts) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const f = p.kind === 'conf' ? Math.exp(-2.2 * dt) : Math.exp(-5 * dt);
      p.vx *= f; p.vy *= f; if (p.kind === 'conf') p.r += p.vr * dt;
    }
    parts = parts.filter((p) => p.t < p.life);
    for (const r of rings) r.t += dt; rings = rings.filter((r) => r.t < r.life);
    for (const f of floats) f.t += dt; floats = floats.filter((f) => f.t < 1);
    for (const r of railFx) r.t += dt; railFx = railFx.filter((r) => r.t < r.life);
    if (goalFx) { goalFx.t += dt; if (goalFx.t > 2.2) goalFx = null; }
    shake = Math.max(0, shake - dt * 30);
    you.pulse = Math.max(0, you.pulse - dt * 5); opp.pulse = Math.max(0, opp.pulse - dt * 5);
  }

  // ---------- drawing ----------
  function draw() {
    const k = dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, view.width, view.height);
    worldTransform(ctx, k, shake);
    ctx.drawImage(layer, -E, -E, W + 2 * E, H + 2 * E);

    ctx.globalCompositeOperation = 'lighter';
    // rail lights where the puck hit
    for (const r of railFx) {
      const a = 1 - r.t / r.life, s = 60 + r.k * 120;
      ctx.globalAlpha = a * (0.5 + r.k * 0.5);
      ctx.drawImage(glow(r.col), r.x - s / 2, r.y - s / 2, s, s);
    }
    // goal lamp
    if (goalFx) {
      const a = Math.max(0, 1 - goalFx.t / 2.2) * (0.65 + 0.35 * Math.sin(goalFx.t * 22));
      const gx = goalFx.side > 0 ? W : 0;
      ctx.globalAlpha = a;
      ctx.drawImage(glow(goalFx.col), gx - 200, H / 2 - 200, 400, 400);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // shadows
    ctx.fillStyle = 'rgba(20,50,90,0.22)';
    for (const m of [you, opp]) { ctx.beginPath(); ctx.ellipse(m.x + 6, m.y + 9, MR * 1.02, MR * 0.98, 0, 0, 7); ctx.fill(); }
    if (!puck.gone) { ctx.beginPath(); ctx.ellipse(puck.x + 4, puck.y + 6, PR, PR * 0.95, 0, 0, 7); ctx.fill(); }

    drawTrail();
    if (!puck.gone) drawPuck();
    drawMallet(opp);
    drawMallet(you);

    // particles
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      if (p.kind === 'spark') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = p.col; ctx.globalAlpha = a; ctx.lineWidth = p.s * 0.8;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      } else if (p.kind === 'ice') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.globalAlpha = a;
        ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      } else if (p.kind === 'flame') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = a * 0.8; const s = p.s * 6 * (0.5 + a);
        ctx.drawImage(glow(p.col), p.x - s / 2, p.y - s / 2, s, s);
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = Math.min(1, a * 2);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.col;
        ctx.fillRect(-p.s / 2, -p.s / 4, p.s, (p.s / 2) * Math.abs(Math.cos(p.r * 1.7)) + 1); ctx.restore();
      }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (const r of rings) {
      const f = r.t / r.life; ctx.globalAlpha = (1 - f) * 0.9;
      ctx.strokeStyle = r.col; ctx.lineWidth = 4 * (1 - f) + 1;
      ctx.beginPath(); ctx.arc(r.x, r.y, MR * 0.4 + r.r * f, 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    // floating speed readouts, upright in screen space
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.textAlign = 'center';
    for (const f of floats) {
      const a = f.t < 0.7 ? 1 : 1 - (f.t - 0.7) / 0.3, rise = f.t * 40;
      const x = sx(f.x, f.y), y = sy(f.x, f.y) - 30 - rise;
      const size = (f.big ? 26 : 18) * (f.t < 0.12 ? 0.6 + f.t * 3.4 : 1);
      ctx.globalAlpha = a; ctx.font = `800 italic ${size}px "Saira Condensed", sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,14,28,0.75)'; ctx.strokeText(f.text, x, y);
      ctx.fillStyle = f.col; ctx.fillText(f.text, x, y);
    }
    ctx.globalAlpha = 1;
  }
  function drawTrail() {
    const t = puck.trail; if (t.length < 2) return;
    const hot = puck.last < 0 && fireOn;
    const col = hot ? '#ff8a1f' : puck.last > 0 ? opp.col : puck.last < 0 ? YOU : '#9fd0ff';
    ctx.lineCap = 'round';
    for (let i = 1; i < t.length; i++) {
      const f = i / t.length, a = t[i], b = t[i - 1];
      ctx.globalAlpha = f * f * (hot ? 0.9 : 0.55) * a.k;
      ctx.strokeStyle = i > t.length - 3 ? '#ffffff' : col;
      ctx.lineWidth = PR * 2 * f * (0.45 + 0.55 * a.k);
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(a.x, a.y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  function drawPuck() {
    const p = puck, sp = Math.hypot(p.vx, p.vy), heat = clamp((sp - 900) / 1600, 0, 1);
    if (heat > 0 || (fireOn && p.last < 0)) {
      const col = p.last < 0 ? (fireOn ? '#ff7a1a' : YOU) : p.last > 0 ? opp.col : '#9fd0ff';
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(heat, fireOn && p.last < 0 ? 0.7 : 0) * 0.85;
      const s = PR * 5.5; ctx.drawImage(glow(col), p.x - s / 2, p.y - s / 2, s, s);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }
    const g = ctx.createRadialGradient(p.x - PR * 0.35, p.y - PR * 0.4, PR * 0.1, p.x, p.y, PR);
    g.addColorStop(0, '#59606d'); g.addColorStop(0.55, '#22262d'); g.addColorStop(1, '#0a0c10');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, PR, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, PR - 1, 0, 7); ctx.stroke();
    // spinning logo ring
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, PR * 0.55, 0.3, 2.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, PR * 0.55, 3.4, 5.7); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, PR * 0.78, 3.6, 4.6); ctx.stroke();
  }
  function drawMallet(m) {
    const r = MR * (1 + m.pulse * 0.06), x = m.x, y = m.y;
    const dark = m === opp && opp.dark;
    // ring of light under the mallet
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + m.pulse * 0.5;
    const s = r * 3.4; ctx.drawImage(glow(m.col), x - s / 2, y - s / 2, s, s);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    // base disc
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    if (dark) { g.addColorStop(0, '#4b4f58'); g.addColorStop(0.6, '#1d1f24'); g.addColorStop(1, '#0b0c0f'); }
    else { g.addColorStop(0, shade(m.col, 0.45)); g.addColorStop(0.55, m.col); g.addColorStop(1, m.ring); }
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = dark ? m.col : 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, 7); ctx.stroke();
    // groove
    ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, 7); ctx.stroke();
    ctx.strokeStyle = dark ? hexA(m.col, 0.6) : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, r * 0.68 + 2.5, 0, 7); ctx.stroke();
    // handle knob
    const kr = r * 0.46, g2 = ctx.createRadialGradient(x - kr * 0.4, y - kr * 0.45, kr * 0.1, x, y, kr);
    if (dark) { g2.addColorStop(0, shade(m.col, 0.5)); g2.addColorStop(0.6, m.col); g2.addColorStop(1, '#7a5a00'); }
    else { g2.addColorStop(0, shade(m.col, 0.7)); g2.addColorStop(0.6, shade(m.col, 0.15)); g2.addColorStop(1, shade(m.col, -0.25)); }
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(x + 2, y + 3, kr, 0, 7); ctx.fill();
    ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x, y, kr, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x - kr * 0.3, y - kr * 0.38, kr * 0.38, kr * 0.22, -0.6, 0, 7); ctx.fill();
  }

  // ---------- loop ----------
  let lastT = performance.now(), acc = 0;
  function frame(now) {
    let real = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (slowT > 0) { slowT -= real; timeScale = 0.22; } else timeScale = 1;
    const dt = mode === 'paused' ? 0 : real * timeScale;

    // keyboard steering
    if (aim.keys.x || aim.keys.y) { aim.x = clamp(aim.x + aim.keys.x * 1100 * real, 0, W / 2); aim.y = clamp(aim.y + aim.keys.y * 1100 * real, 0, H); }

    if (dt > 0) {
      gameT += dt; phaseT += real;
      hist.push({ t: gameT, x: puck.x, y: puck.y, vx: puck.vx, vy: puck.vy });
      while (hist.length > 90) hist.shift();
      acc += dt;
      const n = Math.min(40, Math.floor(acc / STEP));
      for (let i = 0; i < n; i++) step(STEP, (i + 1) / n);
      acc -= n * STEP;
      aim.px = aim.x; aim.py = aim.y;
      // trail
      const sp = Math.hypot(puck.vx, puck.vy);
      puck.trail.push({ x: puck.x, y: puck.y, k: clamp(sp / 1800, 0.15, 1) });
      const len = Math.round(clamp(sp / 140, 3, 16));
      while (puck.trail.length > len) puck.trail.shift();
      if (puck.gone) puck.trail.length = 0;
      if (fireOn && puck.last < 0 && sp > 400 && !puck.gone) {
        parts.push({ x: puck.x + rnd(-8, 8), y: puck.y + rnd(-8, 8), vx: rnd(-60, 60) - puck.vx * 0.1, vy: rnd(-60, 60) - puck.vy * 0.1, t: 0, life: rnd(0.2, 0.45), col: Math.random() < 0.5 ? '#ff7a1a' : '#ffcc33', kind: 'flame', s: rnd(3, 5) });
      }
      updateFx(dt);
      tick(real);
    }
    draw();
    requestAnimationFrame(frame);
  }

  // ---------- match flow ----------
  const banner = $('banner');
  let bannerTimer = 0;
  function showBanner(html, ms, col) {
    clearTimeout(bannerTimer);
    banner.classList.remove('out');
    banner.style.setProperty('--c', col || 'rgba(255,255,255,0.4)');
    banner.innerHTML = html;
    if (ms) bannerTimer = setTimeout(() => { banner.classList.add('out'); bannerTimer = setTimeout(() => { banner.innerHTML = ''; }, 300); }, ms);
  }
  let toastTimer = 0;
  function toast(text, cls = '') {
    const t = $('toast'); t.textContent = text; t.className = 'toast show ' + cls;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = 'toast ' + cls; }, 1900);
  }

  function placePuck(sideToServe) {
    puck.x = sideToServe < 0 ? W / 2 - 170 : W / 2 + 170; puck.y = H / 2 + rnd(-40, 40);
    puck.vx = puck.vy = 0; puck.spin = 0; puck.gone = false; puck.crossed = false; puck.trail.length = 0; puck.last = 0;
    hist.length = 0;
  }

  function setOpponentLook(tier) {
    const T = TIERS[tier];
    opp.col = T.col; opp.ring = T.ring; opp.dark = !!T.dark;
    document.documentElement.style.setProperty('--opp', T.col);
    paintLayer();
  }

  function startMatch(cfg) {
    hideSheets();
    // on phones, a match fills the screen (and turns it to landscape where the browser allows)
    if (coarse && fsOk && !fsActive() && !upright) goFull();
    match = Object.assign({ s: [0, 0], best: 0, saves: 0, t0: 0, quick: false }, cfg);
    if (!match.quick) GS.level(match.level);
    if (!match.quick) { prog.last = match.level; save(); }
    setOpponentLook(match.tier);
    bots = [makeBot(opp, match.skill)]; autoYou = false;
    streak = 0; fireOn = false;
    you.x = 140; you.y = H / 2; you.vx = you.vy = 0; aim.x = aim.px = 140; aim.y = aim.py = H / 2;
    opp.x = W - 140; opp.y = H / 2; opp.vx = opp.vy = 0;
    placePuck(-1);
    parts = []; rings = []; floats = []; goalFx = null;
    $('menu').classList.add('gone');
    $('hud').hidden = false;
    stage.classList.add('playing');
    $('oppName').textContent = match.name;
    $('sTarget').textContent = `First to ${match.target}`;
    renderScore();
    mode = 'intro'; phaseT = 0;
    const T = TIERS[match.tier];
    showBanner(`<div class="vs"><div class="who"><div class="av you">You</div><b>You</b><small>Player</small></div><i>VS</i><div class="who"><div class="av${T.dark ? ' dark' : ''}" style="--c:${T.col}">${initials(match.name)}</div><b>${esc(match.name)}</b><small>${T.name} · ${T.diff}</small></div></div><span class="small">First to ${match.target}</span>`, 1500, T.col);
    sfx.whoosh();
    humOn(true);
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const initials = (n) => n.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();

  let countN = 0;
  function tick() {
    if (mode === 'intro' && phaseT > 1.8) { mode = 'count'; phaseT = 0; countN = 3; showBanner('<span class="big count">3</span>', 0); sfx.beep(false); }
    else if (mode === 'count') {
      const n = 3 - Math.floor(phaseT / 0.55);
      if (n !== countN) {
        countN = n;
        if (n > 0) { showBanner(`<span class="big count">${n}</span>`, 0); sfx.beep(false); }
        else { showBanner('<span class="big count" style="color:var(--you)">Go!</span>', 500, YOU); sfx.beep(true); mode = 'play'; match.t0 = performance.now(); }
      }
    } else if (mode === 'goal' && phaseT > 1.5) {
      if (match.s[0] >= match.target || match.s[1] >= match.target) endMatch();
      else { placePuck(goalFx && goalFx.side > 0 ? 1 : -1); mode = 'play'; }
    } else if (mode === 'menu') {
      // demo: reset quietly after a goal
      if (puck.gone && phaseT > 1.2) placePuck(Math.random() < 0.5 ? -1 : 1);
    }
  }

  function goalScored(scorer) {
    // scorer 0 = you, 1 = bot (in the demo: 0 = left bot)
    puck.gone = true;
    const side = scorer === 0 ? 1 : -1;  // which goal it went into
    const col = scorer === 0 ? YOU : opp.col;
    goalFx = { side, t: 0, col };
    const gx = side > 0 ? W : 0;
    burst(gx, puck.y, -side, 0, 40, col, 'spark', 1400);
    shake = 18;
    phaseT = 0;
    if (mode === 'menu') return;
    mode = 'goal';
    match.s[scorer]++;
    renderScore(scorer);
    if (scorer === 0) {
      confetti(gx, H / 2, -side, 70);
      sfx.horn(); buzz(60);
      streak = Math.max(0, streak) + 1;
      const final = match.s[0] >= match.target;
      showBanner(`<span class="big">${final ? 'Winner!' : 'Goal!'}</span><span class="small">${final ? 'Match won' : streak >= 3 ? `${streak} in a row` : 'You score'}</span>`, 1300, YOU);
      if (streak >= 2 && !fireOn) { fireOn = true; setTimeout(() => { toast('On fire! Your shots burn', 'fire'); sfx.fire(); }, 500); }
    } else {
      sfx.concede(); buzz(30);
      if (fireOn) toast('Fire put out');
      streak = Math.min(0, streak) - 1; fireOn = false;
      const final = match.s[1] >= match.target;
      showBanner(`<span class="big" style="color:${opp.col}">${final ? 'Game over' : 'Goal'}</span><span class="small">${esc(match.name)} scores</span>`, 1300, opp.col);
    }
  }

  function renderScore(pop) {
    if (!match) return;
    $('sYou').textContent = match.s[0]; $('sOpp').textContent = match.s[1];
    if (pop !== undefined) { const el = $(pop === 0 ? 'sYou' : 'sOpp'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
    for (const [id, v] of [['pYou', match.s[0]], ['pOpp', match.s[1]]]) {
      const box = $(id); box.innerHTML = '';
      const n = Math.min(match.target, 10);
      for (let i = 0; i < n; i++) { const e = document.createElement('i'); if (i < v) e.className = 'on'; box.append(e); }
    }
  }

  function starsFor(conceded, target) {
    if (conceded <= Math.floor(target / 4)) return 3;
    if (conceded <= Math.floor(target / 2)) return 2;
    return 1;
  }

  function endMatch() {
    mode = 'over';
    humOn(false);
    stage.classList.remove('playing');
    const won = match.s[0] >= match.target;
    const secs = Math.round((performance.now() - match.t0) / 1000);
    let stars = 0, newRecord = false;
    prog.played = (prog.played || 0) + 1;
    if (match.best > (prog.shot || 0)) { prog.shot = match.best; newRecord = true; }
    if (won) {
      prog.wins = (prog.wins || 0) + 1;
      if (!match.quick) {
        stars = starsFor(match.s[1], match.target);
        const prev = prog.stars[match.level] || 0;
        prog.stars[match.level] = Math.max(prev, stars);
        const before = prog.unlocked;
        prog.unlocked = Math.min(TOTAL, Math.max(prog.unlocked, match.level + 1));
        if (prog.unlocked > before && (prog.unlocked - 1) % 5 === 0 && prog.unlocked <= TOTAL && match.level < TOTAL) {
          setTimeout(() => toast(`${TIERS[(prog.unlocked - 1) / 5].name} tier unlocked`), 700);
        }
      }
      if (!match.quick) GS.win(stars, { ms: secs * 1000 });
      sfx.win();
      confetti(W / 2, H / 2, 1, 60); confetti(W / 2, H / 2, -1, 60);
    } else {
      if (!match.quick) GS.fail('lost');
      sfx.lose();
    }
    save();

    const T = TIERS[match.tier];
    const card = $('endSheet').querySelector('.card');
    card.classList.toggle('win', won); card.classList.toggle('lose', !won);
    $('endKicker').textContent = match.quick ? `Quick match · ${T.diff}` : `${T.name} · Match ${match.stage + 1} of 5`;
    $('endTitle').textContent = won ? (match.s[1] === 0 ? 'Shutout!' : 'You win!') : `${match.name} wins`;
    $('endYou').textContent = match.s[0]; $('endOpp').textContent = match.s[1];
    const st = $('endStars'); st.innerHTML = '';
    if (!match.quick) for (let i = 0; i < 3; i++) { const s = document.createElement('span'); s.textContent = '★'; if (i < stars) s.className = 'on'; st.append(s); }
    $('endStats').innerHTML =
      `<div><span>Hardest shot</span><b class="${newRecord ? 'rec' : ''}">${match.best} km/h</b></div>` +
      `<div><span>Saves</span><b>${match.saves}</b></div>` +
      `<div><span>Time</span><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b></div>`;
    let note = '';
    if (!match.quick) {
      const t3 = Math.floor(match.target / 4), t2 = Math.floor(match.target / 2);
      note = won && stars === 3 ? 'Perfect. Three stars.' : `Let in ${t3 === 0 ? 'no goals' : `${t3} or fewer`} for ★★★, ${t2} or fewer for ★★.`;
      if (!won) note = `Tip: ${TIPS[(Math.random() * TIPS.length) | 0]}`;
    } else if (newRecord) note = 'New record for your hardest shot!';
    $('endNote').textContent = note;
    const next = !match.quick && won && match.level < TOTAL;
    $('bNext').hidden = !next;
    $('bAgain').textContent = won ? 'Rematch' : 'Try again';
    $('bAgain').classList.toggle('primary', !next);
    setTimeout(() => { if (mode === 'over') openSheet('endSheet'); }, 900);
  }
  const TIPS = [
    'Hit through the centre of the puck for full power.',
    'Bank shots off the side rail are hard for bots to read.',
    'Stay between the puck and your goal when it is on their side.',
    'A still mallet in front of your goal blocks more than a wild swing.',
    'Wait for the puck to slow down on your side, then line up a shot.',
  ];

  function toMenu() {
    hideSheets();
    match = null;
    mode = 'menu'; phaseT = 0;
    humOn(false);
    $('hud').hidden = true;
    stage.classList.remove('playing');
    banner.innerHTML = '';
    $('menu').classList.remove('gone');
    // the demo: two bots play each other behind the menu
    const t = Math.min(4, Math.floor((prog.unlocked - 1) / 5));
    setOpponentLook(t);
    bots = [makeBot(opp, 0.55), makeBot(you, 0.5)];
    placePuck(Math.random() < 0.5 ? -1 : 1);
    fireOn = false;
    renderMenu();
  }

  // ---------- menus ----------
  function totalStars() { return Object.values(prog.stars).reduce((a, b) => a + b, 0); }
  function renderMenu() {
    const lv = LEVELS[Math.min(TOTAL, prog.unlocked) - 1];
    const allDone = Object.keys(prog.stars).length >= TOTAL;
    $('careerSub').textContent = allDone ? `All 25 beaten · ${totalStars()}/75 ★` : `Match ${lv.id} · ${lv.name} (${TIERS[lv.tier].name})`;
    const items = [['Stars', `${totalStars()}/75`], ['Wins', prog.wins || 0], ['Hardest shot', `${prog.shot || 0} km/h`]];
    $('menuStats').innerHTML = items.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  }

  let tierView = 0;
  function renderCareer() {
    $('careerStars').textContent = `${totalStars()} / 75 ★`;
    const tabs = $('tierTabs'); tabs.innerHTML = '';
    TIERS.forEach((T, t) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tab' + (isOpen(t * 5 + 1) ? '' : ' locked'); b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(t === tierView)); b.style.setProperty('--c', T.col);
      let st = 0; for (let k = 1; k <= 5; k++) st += prog.stars[t * 5 + k] || 0;
      b.innerHTML = `<b>${T.name}</b><small>${T.diff} · ${st}/15★</small>`;
      b.onclick = () => { sfx.tap(); tierView = t; renderCareer(); };
      tabs.append(b);
    });
    const box = $('levelCards'); box.innerHTML = '';
    const T = TIERS[tierView];
    for (let k = 0; k < 5; k++) {
      const L = LEVELS[tierView * 5 + k], open = isOpen(L.id), s = prog.stars[L.id] || 0;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lv' + (open ? '' : ' locked') + (k === 4 ? ' boss' : '') + (open && !s && L.id === prog.unlocked ? ' cur' : '');
      b.style.setProperty('--c', T.col);
      b.innerHTML = `<div class="av${T.dark ? ' dark' : ''}" style="--c:${T.col}">${open ? initials(L.name) : '🔒'}</div><b>${esc(L.name)}</b><small>First to ${L.target}</small><span class="st">${[0, 1, 2].map((i) => `<i class="${i < s ? 'on' : ''}">★</i>`).join('')}</span>`;
      b.setAttribute('aria-label', `${L.name}, ${T.name} match ${k + 1}, first to ${L.target}${open ? `, ${s} stars` : ', locked'}`);
      if (open) b.onclick = () => { sfx.tap(); startLevel(L.id); };
      box.append(b);
    }
    $('tierNote').textContent = isOpen(tierView * 5 + 1)
      ? `${T.name} bots play at ${T.diff.toLowerCase()} level. Win a match to unlock the next one. Stars come from how few goals you let in.`
      : `Beat ${TIERS[tierView - 1].name} match 5 to unlock ${T.name}.`;
  }
  function startLevel(id) {
    const L = LEVELS[id - 1];
    startMatch({ level: L.id, tier: L.tier, stage: L.stage, name: L.name, target: L.target, skill: L.skill, quick: false });
  }

  const QUICK_NAMES = ['Rookie Bot', 'Pro Bot', 'Ace Bot', 'Elite Bot', 'Legend Bot'];
  function renderQuick() {
    const q = prog.quick || { d: 1, t: 1 };
    const ds = $('diffSeg'); ds.innerHTML = '';
    TIERS.forEach((T, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', T.col);
      b.setAttribute('aria-pressed', String(q.d === i));
      b.innerHTML = `<i></i><b>${T.diff}</b><small>${T.name}</small>`;
      b.onclick = () => { sfx.tap(); prog.quick.d = i; save(); renderQuick(); };
      ds.append(b);
    });
    const ts = $('targetSeg'); ts.innerHTML = '';
    QUICK_TARGETS.forEach((n, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.style.setProperty('--c', '#ff7a1a');
      b.setAttribute('aria-pressed', String(q.t === i));
      b.innerHTML = `<b>${n}</b><small>goals</small>`;
      b.onclick = () => { sfx.tap(); prog.quick.t = i; save(); renderQuick(); };
      ts.append(b);
    });
  }

  function openSheet(id) { hideSheets(); $(id).hidden = false; }
  function hideSheets() { for (const id of ['careerSheet', 'quickSheet', 'pauseSheet', 'endSheet']) $(id).hidden = true; }

  function pause() {
    if (!match || mode === 'over' || mode === 'paused') return;
    pausedFrom = mode; mode = 'paused';
    humOn(false);
    stage.classList.remove('playing');
    $('pauseTitle').textContent = `${match.s[0]} – ${match.s[1]}`;
    openSheet('pauseSheet');
  }
  let pausedFrom = 'play';
  function resume() {
    if (mode !== 'paused') return;
    hideSheets(); mode = pausedFrom; lastT = performance.now();
    stage.classList.add('playing');
    humOn(true);
  }

  // ---------- input ----------
  let touchId = null;
  function pointTo(e) {
    const w = toWorld(e.clientX, e.clientY);
    aim.x = clamp(w.x, 0, W / 2); aim.y = clamp(w.y, 0, H);
  }
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    A();
    if (e.pointerType === 'touch') { if (touchId === null) touchId = e.pointerId; else return; }
    pointTo(e);
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' && e.pointerId !== touchId) return;
    pointTo(e);
  });
  const endTouch = (e) => { if (e.pointerId === touchId) touchId = null; };
  stage.addEventListener('pointerup', endTouch);
  stage.addEventListener('pointercancel', endTouch);
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  const held = new Set();
  const KEYMAP = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  function keyDir() {
    let x = 0, y = 0;
    for (const c of held) { const d = KEYMAP[c]; if (d) { x += d[0]; y += d[1]; } }
    if (upright) { const t = x; x = -y; y = t; }
    aim.keys.x = clamp(x, -1, 1); aim.keys.y = clamp(y, -1, 1);
  }
  addEventListener('keydown', (e) => {
    if (KEYMAP[e.code]) { held.add(e.code); keyDir(); if (match) e.preventDefault(); }
    else if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'paused') resume(); else pause(); }
  });
  addEventListener('keyup', (e) => { held.delete(e.code); keyDir(); });
  addEventListener('blur', () => { held.clear(); keyDir(); if (mode === 'play') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && (mode === 'play' || mode === 'count' || mode === 'goal')) pause(); });

  // ---------- buttons ----------
  const on = (id, fn) => $(id).addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
  on('bCareer', () => { A(); sfx.tap(); tierView = Math.min(4, Math.floor((Math.min(prog.unlocked, TOTAL) - 1) / 5)); renderCareer(); openSheet('careerSheet'); });
  on('bQuick', () => { A(); sfx.tap(); renderQuick(); openSheet('quickSheet'); });
  on('bQuickGo', () => {
    const q = prog.quick, d = q.d;
    startMatch({ level: 0, tier: d, stage: 0, name: QUICK_NAMES[d], target: QUICK_TARGETS[q.t], skill: [0.08, 0.3, 0.52, 0.74, 0.97][d], quick: true });
  });
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); hideSheets(); }));
  for (const id of ['careerSheet', 'quickSheet']) $(id).addEventListener('click', (e) => { if (e.target.id === id) hideSheets(); });
  on('bPause', () => { sfx.tap(); pause(); });
  on('bResume', () => { sfx.tap(); resume(); });
  on('bRestart', () => { sfx.tap(); const m = match; startMatch(Object.assign({}, m, { s: [0, 0], best: 0, saves: 0 })); });
  on('bQuit', () => { sfx.tap(); toMenu(); });
  on('bMenu', () => { sfx.tap(); toMenu(); });
  on('bAgain', () => { sfx.tap(); const m = match; startMatch(Object.assign({}, m, { s: [0, 0], best: 0, saves: 0 })); });
  on('bNext', () => { sfx.tap(); startLevel(match.level + 1); });

  function setSound(v) {
    soundOn = v; prog.sound = v; save();
    const b = $('bSound'); b.setAttribute('aria-pressed', String(v)); b.setAttribute('aria-label', v ? 'Sound on' : 'Sound off');
    if (!v) humOn(false); else if (match && (mode === 'play' || mode === 'count' || mode === 'goal' || mode === 'intro')) humOn(true);
  }
  on('bSound', () => { setSound(!soundOn); if (soundOn) sfx.tap(); });

  // full screen (inside the site's frame this fills the screen with just the game) + landscape lock on phones
  const fsEl = document.documentElement;
  const fsOk = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);
  const fsActive = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function goFull() {
    if (fsActive()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const p = (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl, { navigationUI: 'hide' });
    const lock = () => { try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* not supported */ } };
    if (p && p.then) p.then(lock).catch(() => {}); else lock();
  }
  $('bFull').hidden = !fsOk;
  on('bFull', () => { sfx.tap(); goFull(); });
  $('bRotFull').hidden = !fsOk;
  on('bRotFull', () => { goFull(); });
  on('bUpright', () => { prog.upright = true; save(); fit(); });
  function checkRotate() {
    const portrait = vh > vw * 1.05;
    $('rotate').hidden = !(coarse && portrait && !prog.upright);
    // turning back to landscape after choosing upright returns to the normal view next time
    if (!portrait && prog.upright) { prog.upright = false; save(); }
  }

  addEventListener('resize', fit);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);

  // ---------- test hook (only with ?rrdebug): bot-vs-bot runs without drawing ----------
  if (location.search.includes('rrdebug')) {
    window.__rr = {
      autoplay(s) { autoYou = true; bots.push(makeBot(you, s)); },
      floatCount: () => floats.length,
      duel(sLeft, sRight, seconds) {
        const g = [0, 0]; let stalls = 0, still = 0; soundOn = false;
        mode = 'menu'; bots = [makeBot(opp, sRight), makeBot(you, sLeft)];
        placePuck(-1);
        const n = Math.round(seconds / STEP), frameN = 6;
        for (let i = 0; i < n; i++) {
          if (i % frameN === 0) { gameT += STEP * frameN; hist.push({ t: gameT, x: puck.x, y: puck.y, vx: puck.vx, vy: puck.vy }); if (hist.length > 90) hist.shift(); }
          const wasGone = puck.gone;
          step(STEP, 1);
          if (!wasGone && puck.gone) { g[puck.x < W / 2 ? 1 : 0]++; placePuck(puck.x < W / 2 ? -1 : 1); }
          if (Math.hypot(puck.vx, puck.vy) < 30) { still += STEP; if (still > 6) { stalls++; still = 0; placePuck(1); } } else still = 0;
        }
        return { left: g[0], right: g[1], stalls };
      },
    };
  }

  // ---------- go ----------
  setSound(soundOn);
  fit();
  toMenu();
  requestAnimationFrame((t) => { lastT = t; frame(t); });
}
