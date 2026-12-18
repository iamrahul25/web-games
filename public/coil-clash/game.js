/* Coil Clash: an endless snake arena. Steer a cartoon snake around a huge round garden lawn, swallow pellets to grow,
   boost to cut others off, and turn every snake that crashes into you into a feast. The arena is shared with bots
   that have six different brains, from sleepy Noodles that bump into things to Apex predators that predict your
   path, cut you off and coil around you. Canvas 2D with pre-rendered sprites, path-following bodies, a spatial grid
   for collisions and bot vision, synthesised sound effects and generative music. */
(() => {
  'use strict';
  const GS = window.GS || { level() {}, win() {}, fail() {} };
  const $ = (id) => document.getElementById(id);
  const KEY = 'coil-clash-v1';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const ri = (n) => (Math.random() * n) | 0;
  const pick = (a) => a[ri(a.length)];
  const damp = (k, dt) => 1 - Math.exp(-k * dt);
  const wrapA = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const fmt = (n) => Math.max(0, Math.floor(n)).toLocaleString('en-US');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const easeOutBack = (x) => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- saved progress ---------- */
  const prog = {
    name: '', skin: 0, mode: 1, best: 0, bestKills: 0, topLevel: 1, games: 0, totalKills: 0,
    sound: true, music: true, names: true, played: false, theme: 0,
  };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };

  /* ---------- tuning ---------- */
  const WR = 3600; // arena radius
  const STEP = 4; // spacing of the head's recorded trail
  const SPEED = 205;
  const BOOST = 440;
  const MIN_BOOST = 14; // mass needed to boost
  const START = 12;
  const NAT_FOOD = 3300; // natural pellets kept on the map
  // size has no ceiling: past ~19k mass the girth keeps creeping up on a log curve, and past 25k the body keeps
  // lengthening with the square root of mass, so a snake never stops visibly growing
  const radiusFor = (sc) => { const r = 8 + 0.9 * Math.pow(sc, 0.38); return r <= 46 ? r : 46 + 12 * Math.log(r / 46); };
  const segsFor = (sc) => 6 + 2.6 * Math.sqrt(sc) + Math.min(sc, 25000) * 0.012;
  // a pellet is worth more to a bigger mouth, so growth keeps pace with size instead of stalling in the late game
  const appetite = (sc) => 1 + Math.sqrt(Math.max(0, sc - 2000)) / 40;
  // boosting burns mass in proportion to size, but only up to 6k: past that it climbs slowly
  const boostBurn = (sc) => 4.5 + Math.min(sc, 6000) * 0.0062 + Math.max(0, sc - 6000) * 0.0012;
  const spacingFor = (r) => r * 0.46;
  const turnRate = (r) => 5.4 / (1 + (r - 10) * 0.045);
  const foodR = (v) => Math.min(17, 3.3 + Math.sqrt(v) * 2.5);

  /* ---------- bot brains ---------- */
  // look: how far ahead it sees danger; rays/cone: how many directions it weighs and how wide; react: seconds
  // between decisions; noise: wobble in its aim; dw: how much it fears danger; blind: chance a decision ignores
  // other snakes; hunt: appetite for cutting others off; circle: will it coil around smaller snakes; prey: < 1 means
  // it prefers hunting you.
  const TIERS = [
    { lv: 1, name: 'Noodle', horizon: 0, col: '#b6c2d9', look: 70, rays: 5, cone: 1.1, react: 0.5, noise: 0.6, dw: 1.3, blind: 0.32, boost: 0, hunt: 0, circle: 0, sense: 240, cluster: false, escape: false, prey: 1,
      desc: 'Barely looks where it goes. Bumps into things and leaves free snacks.' },
    { lv: 2, name: 'Wiggler', horizon: 0, col: '#5fe08a', look: 110, rays: 7, cone: 1.6, react: 0.34, noise: 0.35, dw: 2, blind: 0.14, boost: 0.1, hunt: 0, circle: 0, sense: 320, cluster: false, escape: false, prey: 1,
      desc: 'Chases the nearest pellet and dodges, most of the time.' },
    { lv: 3, name: 'Slider', horizon: 0.22, col: '#4cc3ff', look: 160, rays: 10, cone: 2.3, react: 0.22, noise: 0.18, dw: 2.8, blind: 0.05, boost: 0.35, hunt: 0.15, circle: 0, sense: 420, cluster: true, escape: false, prey: 1,
      desc: 'A solid all-rounder. Sniffs out feasts and boosts to grab them.' },
    { lv: 4, name: 'Hunter', horizon: 0.4, col: '#b38cff', look: 220, rays: 14, cone: Math.PI, react: 0.15, noise: 0.1, dw: 3.4, blind: 0.015, boost: 0.6, hunt: 0.45, circle: 0, sense: 520, cluster: true, escape: false, prey: 0.85,
      desc: 'Reads where heads are going and boosts to cut them off.' },
    { lv: 5, name: 'Elite', horizon: 0.55, col: '#ffad3b', look: 280, rays: 18, cone: Math.PI, react: 0.1, noise: 0.05, dw: 4, blind: 0, boost: 0.8, hunt: 0.85, circle: 0.7, sense: 620, cluster: true, escape: true, prey: 0.7,
      desc: 'Boosts out of trouble and wraps around smaller snakes.' },
    { lv: 6, name: 'Apex', horizon: 0.7, col: '#ff4d6d', look: 340, rays: 22, cone: Math.PI, react: 0.07, noise: 0.02, dw: 4.6, blind: 0, boost: 1, hunt: 1, circle: 1, sense: 720, cluster: true, escape: true, prey: 0.5,
      desc: 'Ruthless. Hunts you first, cuts you off and coils for the kill.' },
  ];
  const MODES = [
    { name: 'Chill', bots: 20, w: [34, 30, 22, 9, 4, 1], start: 0.6, desc: 'Mostly sleepy Noodles and Wigglers. A relaxed buffet to grow on.' },
    { name: 'Classic', bots: 26, w: [16, 20, 24, 18, 13, 9], start: 1, desc: 'Every brain in the mix, from Noodle to Apex. The real arena.' },
    { name: 'Brutal', bots: 32, w: [4, 8, 16, 24, 26, 22], start: 1.4, desc: 'Hunters, Elites and Apex predators everywhere. Stay sharp.' },
  ];

  /* ---------- looks ---------- */
  const SKINS = [
    { n: 'Mint', c: ['#3dffb0', '#19c98a'], st: 3 },
    { n: 'Candy', c: ['#ff5c8a', '#ffd1dc'], st: 3 },
    { n: 'Sunset', c: ['#ff7a3d', '#ffc93d', '#ff3b6b'], st: 3 },
    { n: 'Ocean', c: ['#3dd8ff', '#3d7bff'], st: 4 },
    { n: 'Grape', c: ['#9b5cff', '#d7b8ff'], st: 2 },
    { n: 'Lime', c: ['#c6ff3d', '#4fae2a'], st: 3 },
    { n: 'Tiger', c: ['#ff9d2e', '#ff9d2e', '#2b1a10'], st: 2 },
    { n: 'Bee', c: ['#ffd23d', '#2b2420'], st: 3 },
    { n: 'Frost', c: ['#f2fbff', '#9ed8ff'], st: 3 },
    { n: 'Coral', c: ['#ff6f61', '#ffb199'], st: 4 },
    { n: 'Rainbow', c: ['#ff3b6b', '#ff7a3d', '#ffc93d', '#5dff6b', '#3dd8ff', '#7a5cff'], st: 2, req: { best: 1000 } },
    { n: 'Magma', c: ['#ff4d1a', '#ffb03d', '#7a1a0a'], st: 2, req: { best: 2500 } },
    { n: 'Galaxy', c: ['#33227a', '#7a5cff', '#ff5ce1', '#ffffff'], st: 2, req: { best: 5000 } },
    { n: 'Royal Gold', c: ['#ffe27a', '#ffb800'], st: 3, req: { best: 10000 } },
    { n: 'Venom', c: ['#39ff14', '#123d12'], st: 2, req: { kills: 25 } },
    { n: 'Phantom', c: ['#3a3f5c', '#8a90b8'], st: 3, req: { kills: 100 } },
  ];
  const unlocked = (sk) => !sk.req || (sk.req.best && prog.best >= sk.req.best) || (sk.req.kills && prog.totalKills >= sk.req.kills);
  const reqText = (sk) => (sk.req.best ? `Reach length ${fmt(sk.req.best)}` : `Take down ${sk.req.kills} snakes in total`);
  const BOT_COLS = ['#ff3b6b', '#ff7a3d', '#ffc93d', '#c6ff3d', '#3dffb0', '#3dd8ff', '#3d7bff', '#9b5cff', '#ff5ce1', '#ff9ec4', '#f2fbff', '#ffb199', '#7dffcf', '#ffe27a'];
  const FOOD_COLS = ['#ff3b6b', '#ff7a3d', '#ffc93d', '#d4ff3d', '#5dff6b', '#3dffc2', '#3dd8ff', '#3d8bff', '#7a5cff', '#c45cff', '#ff5ce1', '#ff9ec4', '#9ef0ff', '#ffffff'];
  const NAMES = ['Zed', 'Momo', 'Kiko', 'Nova', 'Pip', 'Rex', 'Luna', 'Toby', 'Echo', 'Juno', 'Bolt', 'Mika', 'Rumi', 'Taco', 'Nyx', 'Ozzy',
    'Fern', 'Gizmo', 'Hex', 'Iggy', 'Jinx', 'Koda', 'Lux', 'Milo', 'Nori', 'Odin', 'Pixel', 'Quill', 'Rook', 'Sage', 'Tofu', 'Uma', 'Vex',
    'Wren', 'Xeno', 'Yuki', 'Ziggy', 'Ash', 'Blip', 'Coco', 'Dash', 'Ember', 'Fizz', 'Gus', 'Haze', 'Indy', 'Jet', 'Kai', 'Loki', 'Mango',
    'Neo', 'Orbit', 'Pepper', 'Quark', 'Rio', 'Sly', 'Tango', 'Vapor', 'Wisp', 'Yoyo', 'Zara', 'Nacho', 'Bean', 'Sprout', 'Biscuit',
    'Waffles', 'Pretzel', 'Comet', 'Drift', 'Flux', 'Glitch', 'Inky', 'Jelly', 'Kraken', 'Lumen', 'Moss', 'Nimbus', 'Onyx', 'Pogo',
    'Riptide', 'Slinky', 'Turbo', 'Umbra', 'Whisk', 'Zest', 'Noodle Jr', 'Sir Hiss', 'Lil Coil', 'Big Tony', 'Spaghetti', 'Ramen'];
  const RANKS = ['Hatchling', 'Squirmer', 'Slinker', 'Glider', 'Coiler', 'Striker', 'Viper', 'Cobra', 'Mamba', 'Python', 'Constrictor',
    'Basilisk', 'Titan', 'Leviathan', 'Colossus', 'Mythic', 'Eternal'];
  const roman = (n) => { const m = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]; let s = ''; for (const [v, r] of m) while (n >= v) { s += r; n -= v; } return s; };
  const lvlAt = (L) => Math.round(30 * Math.pow(L - 1, 1.75));
  const levelOf = (sc) => { let L = 1; while (lvlAt(L + 1) <= sc) L++; return L; };
  const rankName = (L) => (L <= RANKS.length ? RANKS[L - 1] : `Eternal ${roman(Math.min(39, L - RANKS.length + 1))}`);

  /* ---------- themes ---------- */
  // Garden (the default) is a sunny mown lawn by a pond; Abyss is a dark sea floor under drifting light, with
  // glowing pearls and bioluminescent snakes; Neon is a dark grid arena of glowing tubes and gems. A theme repaints
  // the floor, border, food, snake trim and overlays here, and the HUD through data-theme in the CSS.
  const THEMES = [
    { id: 'garden', meta: '#8fcc5f', clear: '#58b9df', dark: false, foodK: 1.5, foodAdd: 2.5 },
    { id: 'abyss', meta: '#06202c', clear: '#020b12', dark: true, foodK: 1.35, foodAdd: 2 },
    { id: 'neon', meta: '#05070f', clear: '#05070f', dark: true, foodK: 1.7, foodAdd: 3 },
  ];
  if (!(prog.theme >= 0 && prog.theme < THEMES.length)) prog.theme = 0;
  let TH = THEMES[prog.theme];

  /* ---------- colours and sprites ---------- */
  const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const shade = (h, t) => {
    const f = (c) => Math.round(t >= 0 ? c + (255 - c) * t : c * (1 + t));
    const [r, g, b] = hexRgb(h); return `rgb(${f(r)},${f(g)},${f(b)})`;
  };
  const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
  const mk = (size, draw) => { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); return c; };
  const SPR = new Map();
  // a round berry with a cream outline, a dark rim, a shine, a little leaf and a drop shadow, so it pops off the lawn
  const berrySpr = (col) => mk(72, (g, n) => {
    const h = n / 2, R = n * 0.33, cy = h + n * 0.03;
    g.fillStyle = 'rgba(20,50,15,0.32)'; g.beginPath(); g.ellipse(h + n * 0.03, cy + n * 0.07, R + n * 0.07, (R + n * 0.07) * 0.9, 0, 0, TAU); g.fill();
    g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(h, cy, R + n * 0.065, 0, TAU); g.fill();
    g.fillStyle = shade(col, -0.5); g.beginPath(); g.arc(h, cy, R, 0, TAU); g.fill();
    const gr = g.createRadialGradient(h - R * 0.35, cy - R * 0.4, 1, h, cy, R);
    gr.addColorStop(0, shade(col, 0.55)); gr.addColorStop(0.45, col); gr.addColorStop(1, shade(col, -0.12));
    g.fillStyle = gr; g.beginPath(); g.arc(h, cy, R - n * 0.04, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.ellipse(h - R * 0.36, cy - R * 0.38, R * 0.24, R * 0.15, -0.6, 0, TAU); g.fill();
    g.fillStyle = '#4caf3f'; g.strokeStyle = '#1f5a20'; g.lineWidth = n * 0.03;
    g.beginPath(); g.ellipse(h + R * 0.35, cy - R * 1.02, R * 0.42, R * 0.18, -0.5, 0, TAU); g.fill(); g.stroke();
  });
  // a pearl of light: a soft halo, a pale core and a bright pinpoint, like plankton glowing in deep water
  const pearlSpr = (col) => mk(64, (g, n) => {
    const h = n / 2;
    let gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, rgba(col, 0.5)); gr.addColorStop(0.5, rgba(col, 0.16)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
    const R = n * 0.27;
    gr = g.createRadialGradient(h - R * 0.35, h - R * 0.35, 0, h, h, R);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, shade(col, 0.55)); gr.addColorStop(1, shade(col, 0.1));
    g.fillStyle = gr; g.beginPath(); g.arc(h, h, R, 0, TAU); g.fill();
  });
  // a glowing gem: a coloured halo around a pale diamond with a white edge
  const gemSpr = (col) => mk(64, (g, n) => {
    const h = n / 2;
    const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, rgba(col, 0.75)); gr.addColorStop(0.4, rgba(col, 0.25)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
    const R = n * 0.27;
    g.beginPath(); g.moveTo(h, h - R); g.lineTo(h + R * 0.78, h); g.lineTo(h, h + R); g.lineTo(h - R * 0.78, h); g.closePath();
    g.fillStyle = shade(col, 0.4); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = n * 0.035; g.lineJoin = 'round'; g.stroke();
  });
  // a flat chip with a pale rim (daylight confetti) or a soft glowing spark (dark themes)
  const chipSpr = (col) => mk(32, (g, n) => {
    const h = n / 2;
    g.fillStyle = col; g.beginPath(); g.arc(h, h, h - 2, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2.5; g.stroke();
  });
  const sparkSpr = (col) => mk(32, (g, n) => {
    const h = n / 2; const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, col); gr.addColorStop(0.6, rgba(col, 0.35)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const FOOD_SPR = { garden: berrySpr, abyss: pearlSpr, neon: gemSpr };
  function sprites(col) {
    const key = TH.id + col;
    let s = SPR.get(key);
    if (s) return s;
    s = { food: FOOD_SPR[TH.id](col), dot: (TH.dark ? sparkSpr : chipSpr)(col) };
    SPR.set(key, s);
    return s;
  }
  const SHADOW = mk(64, (g, n) => {
    const h = n / 2; const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, 'rgba(20,50,15,0.5)'); gr.addColorStop(0.6, 'rgba(20,50,15,0.25)'); gr.addColorStop(1, 'rgba(20,50,15,0)');
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  // a soft blot of shade: three of these make a passing cloud's shadow on the lawn
  // a pool of pale light that drifts over the sea floor (Abyss)
  const SHINE = mk(128, (g, n) => {
    const h = n / 2; const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, 'rgba(120,225,255,0.09)'); gr.addColorStop(0.6, 'rgba(120,225,255,0.04)'); gr.addColorStop(1, 'rgba(120,225,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });
  const CLOUD = mk(128, (g, n) => {
    const h = n / 2; const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, 'rgba(18,48,12,0.11)'); gr.addColorStop(0.55, 'rgba(18,48,12,0.07)'); gr.addColorStop(1, 'rgba(18,48,12,0)');
    g.fillStyle = gr; g.fillRect(0, 0, n, n);
  });

  /* ---------- canvas ---------- */
  const cv = $('view');
  const ctx = cv.getContext('2d', { alpha: false, desynchronized: true });
  let W = 1, H = 1, DPR = 1, minDim = 1;
  // 2 full, 1 no shadows, 0 lean. Small, low-core devices start one notch down; every device steps down
  // automatically if it can't keep up.
  let quality = (navigator.hardwareConcurrency || 8) <= 4 && Math.min(screen.width, screen.height) < 700 ? 1 : 2;
  let groundPat = null;
  function resize() {
    W = Math.max(1, cv.clientWidth); H = Math.max(1, cv.clientHeight);
    DPR = Math.min(window.devicePixelRatio || 1, quality === 2 ? 2 : quality === 1 ? 1.5 : 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    minDim = Math.min(W, H);
    buildGround();
    sizeMini();
  }
  function buildGround() {
    // each theme paints one seamless tile; every detail is drawn again one tile over when it crosses an edge
    const T = 480, k = 1.5;
    const c = document.createElement('canvas'); c.width = c.height = Math.round(T * k);
    const g = c.getContext('2d'); g.scale(k, k);
    let seed = 11;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wrap = (x, y, m, fn) => {
      for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
        const X = x + dx, Y = y + dy;
        if (X > -m && X < T + m && Y > -m && Y < T + m) fn(X, Y);
      }
    };
    const blob = (x, y, r, col) => wrap(x, y, r, (X, Y) => {
      const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2);
    });
    if (TH.id === 'garden') groundGarden(g, T, rnd, wrap);
    else if (TH.id === 'abyss') groundAbyss(g, T, rnd, wrap, blob);
    else groundNeon(g, T, rnd, wrap, blob);
    groundPat = ctx.createPattern(c, 'repeat');
    if (groundPat.setTransform) groundPat.setTransform(new DOMMatrix().scale(1 / k));
  }
  function groundAbyss(g, T, rnd, wrap, blob) {
    // a dark sea floor: deep teal sand, rippled by the current, with pebbles, sea grass and the odd starfish
    g.fillStyle = '#0b2a37'; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 16; i++) blob(rnd() * T, rnd() * T, 50 + rnd() * 90, rnd() < 0.5 ? 'rgba(40,140,150,0.10)' : 'rgba(0,10,18,0.22)');
    g.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const y0 = rnd() * T, amp = 4 + rnd() * 6, m = 2 + ((rnd() * 3) | 0), ph = rnd() * TAU;
      g.strokeStyle = i % 2 ? 'rgba(130,210,220,0.07)' : 'rgba(0,0,0,0.16)'; g.lineWidth = 2;
      for (const dy of [-T, 0, T]) {
        g.beginPath();
        for (let x = 0; x <= T; x += 8) { const y = y0 + dy + Math.sin((x / T) * TAU * m + ph) * amp; if (x) g.lineTo(x, y); else g.moveTo(x, y); }
        g.stroke();
      }
    }
    for (let i = 0; i < 40; i++) {
      const x = rnd() * T, y = rnd() * T, r = 2 + rnd() * 5, a = rnd() * TAU;
      wrap(x, y, 10, (X, Y) => {
        g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(X + 1, Y + 1.5, r, r * 0.7, a, 0, TAU); g.fill();
        g.fillStyle = '#28505d'; g.beginPath(); g.ellipse(X, Y, r, r * 0.7, a, 0, TAU); g.fill();
        g.fillStyle = 'rgba(160,220,230,0.18)'; g.beginPath(); g.ellipse(X - r * 0.25, Y - r * 0.25, r * 0.4, r * 0.25, a, 0, TAU); g.fill();
      });
    }
    for (let i = 0; i < 12; i++) {
      const x = rnd() * T, y = rnd() * T, blades = 3 + ((rnd() * 3) | 0);
      g.strokeStyle = 'rgba(40,150,120,0.38)'; g.lineWidth = 2.4;
      wrap(x, y, 30, (X, Y) => {
        g.beginPath();
        for (let b = 0; b < blades; b++) { const s = (b - blades / 2) * 3, h = 14 + b * 4; g.moveTo(X + s, Y); g.bezierCurveTo(X + s + 6, Y - h * 0.4, X + s - 6, Y - h * 0.7, X + s + 2, Y - h); }
        g.stroke();
      });
    }
    for (let i = 0; i < 4; i++) {
      const x = rnd() * T, y = rnd() * T, rot = rnd() * TAU;
      wrap(x, y, 12, (X, Y) => {
        g.fillStyle = 'rgba(255,120,95,0.55)'; g.beginPath();
        for (let p = 0; p < 10; p++) { const a = rot + (p * Math.PI) / 5, r = p % 2 ? 2.4 : 7; const px = X + Math.cos(a) * r, py = Y + Math.sin(a) * r; if (p) g.lineTo(px, py); else g.moveTo(px, py); }
        g.closePath(); g.fill();
      });
    }
  }
  function groundNeon(g, T, rnd, wrap, blob) {
    // a dark arena floor ruled in faint blue squares, brighter every fourth line, with soft violet haze
    g.fillStyle = '#070a18'; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 10; i++) blob(rnd() * T, rnd() * T, 70 + rnd() * 110, rnd() < 0.5 ? 'rgba(110,60,255,0.07)' : 'rgba(40,180,255,0.05)');
    const S = 60;
    for (let i = 0; i < T / S; i++) {
      const p = i * S, major = i % 4 === 0;
      g.strokeStyle = major ? 'rgba(120,140,255,0.17)' : 'rgba(90,110,255,0.09)'; g.lineWidth = major ? 1.6 : 1;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, T); g.moveTo(0, p); g.lineTo(T, p); g.stroke();
    }
    g.fillStyle = 'rgba(170,190,255,0.35)';
    for (let i = 0; i < T / S; i++) for (let j = 0; j < T / S; j++) { g.beginPath(); g.arc(i * S, j * S, 1.4, 0, TAU); g.fill(); }
    for (let i = 0; i < 40; i++) {
      const x = rnd() * T, y = rnd() * T, r = 0.5 + rnd() * 1.1;
      g.fillStyle = `rgba(200,210,255,${0.15 + rnd() * 0.3})`;
      wrap(x, y, 3, (X, Y) => { g.beginPath(); g.arc(X, Y, r, 0, TAU); g.fill(); });
    }
  }
  function groundGarden(g, T, rnd, wrap) {
    // a seamless tile of mown lawn: two stripe shades, soft patches, grass tufts, clover and the odd flower
    g.fillStyle = '#8fcc5f'; g.fillRect(0, 0, T, T);
    g.fillStyle = '#84c255'; g.fillRect(0, 0, T / 2, T);
    for (let i = 0; i < 14; i++) {
      const x = rnd() * T, y = rnd() * T, r = 40 + rnd() * 70, light = rnd() < 0.5;
      wrap(x, y, r, (X, Y) => {
        const gr = g.createRadialGradient(X, Y, 0, X, Y, r);
        gr.addColorStop(0, light ? 'rgba(255,255,190,0.09)' : 'rgba(40,95,20,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2);
      });
    }
    g.lineCap = 'round';
    for (let i = 0; i < 170; i++) {
      const x = rnd() * T, y = rnd() * T, h = 5 + rnd() * 7, dark = rnd() < 0.6;
      g.strokeStyle = dark ? 'rgba(62,128,38,0.55)' : 'rgba(190,235,140,0.5)'; g.lineWidth = 1.5;
      wrap(x, y, 14, (X, Y) => {
        g.beginPath();
        for (const b of [-1, 0, 1]) { g.moveTo(X + b * 2, Y); g.quadraticCurveTo(X + b * 2.5, Y - h * 0.6, X + b * 4.5, Y - h * (b ? 0.8 : 1)); }
        g.stroke();
      });
    }
    for (let i = 0; i < 26; i++) {
      const x = rnd() * T, y = rnd() * T;
      g.fillStyle = 'rgba(70,140,45,0.5)';
      wrap(x, y, 8, (X, Y) => { g.beginPath(); for (let p = 0; p < 3; p++) { const a = p * 2.094 - 1.57; g.moveTo(X, Y); g.arc(X + Math.cos(a) * 2.6, Y + Math.sin(a) * 2.6, 2.6, 0, TAU); } g.fill(); });
    }
    const PETALS = ['#ffffff', '#fff3a6', '#ffc4d6', '#d9ccff'];
    for (let i = 0; i < 9; i++) {
      const x = rnd() * T, y = rnd() * T, pc = PETALS[(rnd() * PETALS.length) | 0], rot = rnd() * TAU;
      wrap(x, y, 10, (X, Y) => {
        g.fillStyle = pc;
        for (let p = 0; p < 5; p++) { const a = rot + (p * TAU) / 5; g.beginPath(); g.arc(X + Math.cos(a) * 3, Y + Math.sin(a) * 3, 2.4, 0, TAU); g.fill(); }
        g.fillStyle = '#ffc23d'; g.beginPath(); g.arc(X, Y, 1.9, 0, TAU); g.fill();
      });
    }
  }

  /* ---------- audio ---------- */
  const AU = (() => {
    let ac = null, sfx, mus, delay, noise, boostG, boostF, musNext = 0, bar = 0, musTimer = 0;
    let lastEat = 0, lastPop = 0;
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    function init() {
      if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 4;
      const master = ac.createGain(); master.gain.value = 0.85;
      master.connect(comp); comp.connect(ac.destination);
      sfx = ac.createGain(); sfx.gain.value = prog.sound ? 1 : 0; sfx.connect(master);
      mus = ac.createGain(); mus.gain.value = 0; mus.connect(master);
      delay = ac.createDelay(1); delay.delayTime.value = 0.27;
      const fb = ac.createGain(); fb.gain.value = 0.34;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
      const wet = ac.createGain(); wet.gain.value = 0.26;
      delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(wet); wet.connect(master);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // the boost whoosh is one looping noise through a band-pass, faded in and out
      const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
      boostF = ac.createBiquadFilter(); boostF.type = 'bandpass'; boostF.frequency.value = 600; boostF.Q.value = 0.8;
      boostG = ac.createGain(); boostG.gain.value = 0;
      src.connect(boostF); boostF.connect(boostG); boostG.connect(sfx); src.start();
      setMusic(prog.music);
    }
    const live = () => ac && ac.state === 'running' && prog.sound;
    function tone(type, f, t, dur, vol, o = {}) {
      const os = ac.createOscillator(); os.type = type; os.frequency.setValueAtTime(f, t);
      if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + (o.glide || dur));
      if (o.det) os.detune.value = o.det;
      const g = ac.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + (o.a || 0.004));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      let node = os;
      if (o.lp) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; if (o.q) fl.Q.value = o.q; os.connect(fl); node = fl; }
      node.connect(g); g.connect(o.dest || sfx); if (o.send) g.connect(delay);
      os.start(t); os.stop(t + dur + 0.05);
    }
    function hiss(t, dur, vol, f, f2, type = 'lowpass') {
      const s = ac.createBufferSource(); s.buffer = noise;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
      const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl); fl.connect(g); g.connect(sfx); s.start(t, Math.random()); s.stop(t + dur + 0.05);
    }
    const PENTA = [0, 2, 4, 7, 9];
    // music: a slow A-minor loop (Am, F, C, G) of warm pads, a soft bass and a sparkling arpeggio through the delay
    const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];
    const BAR = 2.6;
    function playBar(t, b) {
      const ch = CHORDS[b % 4];
      for (const m of ch) for (const det of [-7, 7]) tone('sawtooth', mtof(m), t, BAR * 1.05, 0.014, { a: 0.7, lp: 720, det, dest: mus });
      tone('sine', mtof(ch[0] - 24), t, BAR * 0.95, 0.07, { a: 0.05, dest: mus });
      tone('sine', mtof(ch[0] - 12), t + BAR / 2, BAR * 0.45, 0.035, { a: 0.03, dest: mus });
      for (let i = 0; i < 8; i++) {
        if (Math.random() < 0.42) continue;
        const m = ch[ri(3)] + (Math.random() < 0.4 ? 24 : 12);
        tone('triangle', mtof(m), t + (i * BAR) / 8, 0.32, 0.018, { send: true, dest: mus });
      }
    }
    function schedule() {
      if (!ac || !prog.music) return;
      if (musNext < ac.currentTime) musNext = ac.currentTime + 0.1;
      while (musNext < ac.currentTime + 0.6) { playBar(musNext, bar++); musNext += BAR; }
    }
    function setMusic(on) {
      if (!ac) return;
      mus.gain.setTargetAtTime(on ? 0.85 : 0, ac.currentTime, 0.4);
      clearInterval(musTimer);
      if (on) { schedule(); musTimer = setInterval(schedule, 200); }
    }
    return {
      init,
      setSound(on) { if (ac) sfx.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, 0.05); },
      setMusic,
      suspend(on) { if (!ac) return; if (on) ac.suspend(); else ac.resume(); },
      eat(chain, big) {
        if (!live()) return;
        const t = ac.currentTime; if (t - lastEat < 0.038) return; lastEat = t;
        const st = Math.min(chain, 14);
        const semi = PENTA[st % 5] + 12 * Math.floor(st / 5);
        const f = 523.25 * Math.pow(2, semi / 12);
        tone('sine', f, t, 0.13, 0.07, { send: true });
        tone('triangle', f * 2, t, 0.05, 0.018);
        if (big) tone('sine', 240, t, 0.16, 0.12, { f2: 95 });
      },
      boost(on) {
        if (!ac) return;
        const t = ac.currentTime;
        boostG.gain.setTargetAtTime(on && prog.sound ? 0.085 : 0, t, on ? 0.03 : 0.09);
        boostF.frequency.setTargetAtTime(on ? 1100 : 500, t, 0.12);
      },
      kill() {
        if (!live()) return;
        const t = ac.currentTime;
        tone('sine', 190, t, 0.35, 0.22, { f2: 45 });
        hiss(t, 0.3, 0.16, 3200, 300);
        [0, 4, 7, 12, 16].forEach((s, i) => tone('triangle', 659 * Math.pow(2, s / 12), t + 0.05 + i * 0.05, 0.18, 0.05, { send: true }));
      },
      pop(vol) {
        if (!live()) return;
        const t = ac.currentTime; if (t - lastPop < 0.08) return; lastPop = t;
        tone('sine', 300, t, 0.18, 0.09 * vol, { f2: 70 });
        hiss(t, 0.12, 0.06 * vol, 1800, 200);
      },
      death() {
        if (!live()) return;
        const t = ac.currentTime;
        tone('sawtooth', 320, t, 0.9, 0.12, { f2: 45, lp: 1200 });
        tone('square', 160, t + 0.05, 0.6, 0.05, { f2: 40, lp: 700 });
        hiss(t, 0.6, 0.2, 2400, 120);
      },
      level() {
        if (!live()) return;
        const t = ac.currentTime;
        [0, 4, 7, 12].forEach((s, i) => { tone('square', 523 * Math.pow(2, s / 12), t + i * 0.075, 0.2, 0.035, { lp: 3000, send: true }); tone('sine', 1046 * Math.pow(2, s / 12), t + i * 0.075, 0.25, 0.04); });
        tone('sine', 2093, t + 0.32, 0.5, 0.03, { send: true });
      },
      power() {
        if (!live()) return;
        const t = ac.currentTime;
        tone('sine', 420, t, 0.35, 0.09, { f2: 1400, glide: 0.25 });
        tone('triangle', 1760, t + 0.2, 0.35, 0.04, { send: true });
        tone('triangle', 2637, t + 0.28, 0.4, 0.03, { send: true });
      },
      click() { if (!live()) return; const t = ac.currentTime; tone('sine', 900, t, 0.05, 0.05, { f2: 1300 }); },
      spawn() {
        if (!live()) return;
        const t = ac.currentTime;
        tone('sine', 220, t, 0.5, 0.08, { f2: 880, glide: 0.4 });
        tone('triangle', 1320, t + 0.3, 0.35, 0.03, { send: true });
      },
    };
  })();

  /* ---------- world ---------- */
  let snakes = [];
  let foods = [];
  let pows = [];
  const parts = [], rings = [], texts = [];
  let player = null;
  let worldMode = MODES[prog.mode] || MODES[1];
  let time = 0;
  let respawnQ = [];
  let natCount = 0;
  let sid = 0;

  // spatial grid for body segments (collisions, bot vision) and pellets (eating, bot appetite)
  const CELL = 160, GOFF = WR + 320, GN = Math.ceil((GOFF * 2) / CELL);
  const gi = (v) => { const g = ((v + GOFF) / CELL) | 0; return g < 0 ? 0 : g >= GN ? GN - 1 : g; };
  // Both grids are rebuilt every step as a counting sort into flat typed arrays: cell c holds entries
  // xIdx[xStart[c] .. xStart[c + 1]), so a rebuild allocates nothing and leaves no garbage behind.
  const NC = GN * GN;
  const MAXS = 120000;
  const SX = new Float32Array(MAXS), SY = new Float32Array(MAXS), SR = new Float32Array(MAXS), SO = new Int32Array(MAXS), SI = new Int32Array(MAXS);
  const sCellOf = new Int32Array(MAXS), sIdx = new Int32Array(MAXS), sStart = new Int32Array(NC + 1), sCur = new Int32Array(NC);
  let SN = 0;
  let MAXF = 8192;
  let fCellOf = new Int32Array(MAXF), fIdx = new Int32Array(MAXF);
  const fStart = new Int32Array(NC + 1), fCur = new Int32Array(NC), fSum = new Float32Array(NC);
  const fRef = [];
  let FN = 0;
  function countSort(cellOf, n, start, cur, idx) {
    cur.fill(0);
    for (let j = 0; j < n; j++) cur[cellOf[j]]++;
    let acc = 0;
    for (let c = 0; c < NC; c++) { start[c] = acc; acc += cur[c]; cur[c] = start[c]; }
    start[NC] = acc;
    for (let j = 0; j < n; j++) idx[cur[cellOf[j]]++] = j;
  }
  function buildGrids() {
    SN = 0;
    for (let si = 0; si < snakes.length; si++) {
      const s = snakes[si]; s.idx = si;
      if (!s.alive || s.spawn < 0.5) continue;
      const sx = s.sx, sy = s.sy, sr = s.sr;
      for (let i = 0; i < s.n && SN < MAXS; i++) {
        sCellOf[SN] = gi(sy[i]) * GN + gi(sx[i]);
        SX[SN] = sx[i]; SY[SN] = sy[i]; SR[SN] = sr[i]; SO[SN] = si; SI[SN] = i; SN++;
      }
    }
    countSort(sCellOf, SN, sStart, sCur, sIdx);
    if (foods.length > MAXF) { MAXF = foods.length * 2; fCellOf = new Int32Array(MAXF); fIdx = new Int32Array(MAXF); }
    FN = 0; fSum.fill(0);
    for (let i = 0; i < foods.length; i++) {
      const f = foods[i];
      if (f.gone || f.eat) continue;
      const c = gi(f.y) * GN + gi(f.x);
      fRef[FN] = f; fCellOf[FN] = c; fSum[c] += f.v; FN++;
    }
    fRef.length = FN;
    countSort(fCellOf, FN, fStart, fCur, fIdx);
  }

  /* ---------- snakes ---------- */
  function newSnake(o) {
    const r = radiusFor(o.score);
    const s = {
      id: ++sid, idx: -1, name: o.name, player: !!o.player, tier: o.tier || null, skin: o.skin, spr: o.skin.c.map(sprites),
      x: o.x, y: o.y, ang: o.ang, want: o.ang, boost: false, spd: SPEED,
      score: o.score, peak: o.score, r, len: segsFor(o.score),
      cap: 0, tx: null, ty: null, th: 0, tn: 0,
      sx: new Float32Array(64), sy: new Float32Array(64), sr: new Float32Array(64), n: 0,
      alive: true, dead: 0, deadDur: 0.5, pop: 0, pel: 0, pv: 0, spawn: 0, kills: 0, born: time,
      bulges: [], drop: 0, gulp: 0, fx: 0, blink: rand(1, 5), blinkT: 0, tongue: rand(2, 9), tongueT: 0,
      ai: o.tier ? { next: time + rand(0, 0.3), want: o.ang, food: null, foodVal: 0, foodD: 0, target: null, huntT: 0, mode: 'feed', boostT: 0, wander: o.ang, wanderT: 0, csign: 1 } : null,
    };
    // the body starts laid out along a lazy S-curve behind the head
    const bodyLen = Math.ceil(s.len) * spacingFor(r) + 280;
    const pts = Math.ceil(bodyLen / STEP) + 2;
    allocTrail(s, pts + 128);
    const xs = new Float32Array(pts), ys = new Float32Array(pts);
    let x = s.x, y = s.y, a = s.ang + Math.PI;
    const wob = rand(0.01, 0.025), ph = rand(0, TAU), amp = rand(0.02, 0.04);
    for (let k = 0; k < pts; k++) { xs[k] = x; ys[k] = y; a += Math.sin(k * wob + ph) * amp; x += Math.cos(a) * STEP; y += Math.sin(a) * STEP; }
    for (let k = pts - 1; k >= 0; k--) pushTrail(s, xs[k], ys[k]);
    layout(s);
    return s;
  }
  function allocTrail(s, cap) {
    const nx = new Float32Array(cap), ny = new Float32Array(cap);
    const n = Math.min(s.tn, cap);
    for (let k = n - 1, j = 0; k >= 0; k--, j++) { let i = s.th - k; if (i < 0) i += s.cap; nx[j] = s.tx[i]; ny[j] = s.ty[i]; }
    s.tx = nx; s.ty = ny; s.cap = cap; s.tn = n; s.th = n ? n - 1 : cap - 1;
  }
  function pushTrail(s, x, y) {
    s.th++; if (s.th >= s.cap) s.th = 0;
    s.tx[s.th] = x; s.ty[s.th] = y;
    if (s.tn < s.cap) s.tn++;
  }
  // place every body segment at a fixed distance along the head's trail, so the body follows the exact path
  function layout(s) {
    const n = Math.max(2, Math.ceil(s.len));
    const sp = spacingFor(s.r);
    if (s.sx.length < n) { const m = n + 64; s.sx = new Float32Array(m); s.sy = new Float32Array(m); s.sr = new Float32Array(m); }
    const keep = Math.ceil((n * sp + 320) / STEP) + 2;
    if (keep + 8 > s.cap) allocTrail(s, Math.max(256, (keep * 1.6) | 0));
    if (s.tn > keep) s.tn = keep;
    const cap = s.cap, th = s.th, tx = s.tx, ty = s.ty, tn = s.tn;
    const ax = tx[th], ay = ty[th];
    const L0 = Math.hypot(s.x - ax, s.y - ay);
    let lastI = th - (tn - 1); if (lastI < 0) lastI += cap;
    for (let i = 0; i < n; i++) {
      const d = i * sp;
      if (d <= L0) {
        const t = L0 > 0 ? d / L0 : 0;
        s.sx[i] = s.x + (ax - s.x) * t; s.sy[i] = s.y + (ay - s.y) * t;
      } else {
        const kf = (d - L0) / STEP; const k = kf | 0;
        if (k >= tn - 1) { s.sx[i] = tx[lastI]; s.sy[i] = ty[lastI]; } else {
          const f = kf - k;
          let j0 = th - k; if (j0 < 0) j0 += cap;
          let j1 = j0 - 1; if (j1 < 0) j1 += cap;
          s.sx[i] = tx[j0] + (tx[j1] - tx[j0]) * f; s.sy[i] = ty[j0] + (ty[j1] - ty[j0]) * f;
        }
      }
    }
    s.n = n;
    // radii: a tapered tail, a fatter head while it gulps, and swallowed bulges that travel down the body
    const tp = Math.min(16, n * 0.45);
    const bl = s.bulges;
    for (let i = 0; i < n; i++) {
      let r = s.r; const tl = n - 1 - i;
      if (tl < tp) r *= 0.42 + 0.58 * (tl / tp);
      for (let b = 0; b < bl.length; b++) { const d = i - bl[b].p; if (d > -5 && d < 5) r *= 1 + bl[b].a * Math.exp(-d * d * 0.3); }
      s.sr[i] = r;
    }
  }

  function moveSnake(s, dt) {
    const tr = turnRate(s.r) * (s.boost ? 0.85 : 1);
    const d = wrapA(s.want - s.ang), mx = tr * dt;
    s.ang = wrapA(s.ang + clamp(d, -mx, mx));
    const turbo = s.player && pw.turbo > 0;
    s.spd += ((s.boost ? BOOST * (turbo ? 1.12 : 1) : SPEED) - s.spd) * damp(s.boost ? 9 : 5, dt);
    const dist = s.spd * dt;
    s.x += Math.cos(s.ang) * dist; s.y += Math.sin(s.ang) * dist;
    let lx = s.tx[s.th], ly = s.ty[s.th];
    let dx = s.x - lx, dy = s.y - ly, dd = Math.hypot(dx, dy);
    while (dd >= STEP) { const f = STEP / dd; lx += dx * f; ly += dy * f; pushTrail(s, lx, ly); dx = s.x - lx; dy = s.y - ly; dd -= STEP; }
    // boosting burns mass and leaves a glittering trail of pellets
    if (s.boost) {
      if (!turbo) {
        const loss = boostBurn(s.score) * dt;
        s.score -= loss; s.drop += loss;
        const unit = 1.4 + s.score * 0.0014;
        if (s.drop >= unit && s.n > 2) {
          const i = s.n - 1;
          spawnFood(s.sx[i] + rand(-4, 4), s.sy[i] + rand(-4, 4), s.drop * 0.72, s.skin.c[ri(s.skin.c.length)], rand(30, 50), rand(-20, 20), rand(-20, 20), false);
          s.drop = 0;
        }
      }
      if (s.score < MIN_BOOST && !turbo) s.boost = false;
    }
    s.r += (radiusFor(s.score) - s.r) * damp(3, dt);
    s.len += (segsFor(s.score) - s.len) * damp(4, dt);
    if (s.score > s.peak) s.peak = s.score;
    if (s.spawn < 1) s.spawn = Math.min(1, s.spawn + dt * 1.7);
    for (let i = s.bulges.length - 1; i >= 0; i--) { const b = s.bulges[i]; b.p += dt * 34; b.a *= Math.exp(-dt * 0.5); if (b.p > s.n + 5) s.bulges.splice(i, 1); }
    s.gulp *= Math.exp(-dt * 7); s.fx *= Math.exp(-dt * 3);
    s.blink -= dt; if (s.blinkT > 0) s.blinkT -= dt;
    if (s.blink < 0) { s.blinkT = 0.14; s.blink = rand(2.5, 6.5); }
    s.tongue -= dt; if (s.tongueT > 0) s.tongueT -= dt;
    if (s.tongue < 0) { s.tongueT = 0.35; s.tongue = rand(3, 9); }
    layout(s);
  }

  function addBulge(s, a) {
    const last = s.bulges[s.bulges.length - 1];
    if (last && last.p < 2.5) { last.a = Math.min(0.6, last.a + a * 0.5); return; }
    if (s.bulges.length < 8) s.bulges.push({ p: 0, a });
  }

  function killSnake(s, killer, cause) {
    if (!s.alive) return;
    s.alive = false; s.dead = 0.0001; s.pop = 0; s.boost = false; s.cause = cause; s.killer = killer;
    s.deadDur = clamp(0.3 + s.n * 0.0016, 0.32, 1);
    s.pel = clamp(Math.round(s.n * 0.55), 4, 240);
    s.pv = (s.score * (s.player ? 0.85 : 0.8)) / s.pel;
    const see = inView(s.x, s.y, 300);
    if (see) {
      ring(s.x, s.y, s.r * 1.2, s.r * 7, s.skin.c[0], 0.55);
      for (let i = 0; i < 14; i++) spark(s.x, s.y, s.skin.c[i % s.skin.c.length], rand(80, 320), rand(3, 7), rand(0.4, 0.8));
    }
    if (killer && killer.alive) {
      killer.kills++; killer.fx = 1;
      if (killer.player) playerKilled(s);
    }
    if (s.player) { if (cause !== 'quit') playerDied(killer, cause); } else {
      respawnQ.push(time + rand(1.2, 4.5));
      if (see && player) { const d = Math.hypot(s.x - player.x, s.y - player.y); AU.pop(clamp(1 - d / 1600, 0.15, 1)); }
      if (state === 'play' && !(killer && killer.player)) {
        if (s.score > 700 && killer) feed(`<b${killer.player ? ' class="you"' : ` style="color:${killer.tier.col}"`}>${esc(killer.name)}</b> took down <b style="color:${s.tier.col}">${esc(s.name)}</b> <i>${fmt(s.score)}</i>`);
        else if (s.score > 1500) feed(`<b style="color:${s.tier.col}">${esc(s.name)}</b> crashed. Feast at large!`);
      }
    }
    if (attract === s) attractNext = killer && killer.alive ? killer : null;
  }

  function dyingSnake(s, dt) {
    s.dead += dt;
    const n = s.n;
    const target = Math.min(n, Math.ceil((s.dead / s.deadDur) * n));
    const see = inView(s.x, s.y, 2000);
    while (s.pop < target) {
      const i = s.pop++;
      const want = Math.floor(((i + 1) * s.pel) / n) - Math.floor((i * s.pel) / n);
      const col = s.skin.c[((i / (s.skin.st || 3)) | 0) % s.skin.c.length];
      for (let k = 0; k < want; k++) {
        const a = rand(0, TAU), d = rand(0, s.r * 0.8), v = rand(30, 120);
        spawnFood(s.sx[i] + Math.cos(a) * d, s.sy[i] + Math.sin(a) * d, s.pv * rand(0.8, 1.2), col, rand(45, 75), Math.cos(a) * v, Math.sin(a) * v, false);
      }
      if (see && i % 3 === 0 && quality > 0) spark(s.sx[i], s.sy[i], col, rand(40, 160), rand(2.5, 5), rand(0.3, 0.6));
    }
  }

  /* ---------- pellets ---------- */
  function spawnFood(x, y, v, col, life, vx, vy, nat) {
    const d = Math.hypot(x, y);
    if (d > WR - 25) { const k = (WR - 25) / d; x *= k; y *= k; }
    const f = { x, y, v, r: foodR(v), col, spr: sprites(col), ph: rand(0, TAU), life, age: 0, vx: vx || 0, vy: vy || 0, eat: null, et: 0, ex: 0, ey: 0, nat, gone: false, grow: 0 };
    foods.push(f);
    if (nat) natCount++;
    return f;
  }
  function spawnNat() {
    const a = rand(0, TAU), rr = Math.sqrt(Math.random()) * (WR - 40);
    const roll = Math.random();
    const v = roll < 0.7 ? 1 : roll < 0.92 ? 2 : roll < 0.99 ? 4 : 9;
    spawnFood(Math.cos(a) * rr, Math.sin(a) * rr, v, pick(FOOD_COLS), Infinity, 0, 0, true);
  }

  // food near a mouth gets sucked in, faster the closer it is, then swallowed in a quick little flight
  function eatPass(dt) {
    for (const s of snakes) {
      if (!s.alive || s.spawn < 0.6) continue;
      const mag = s.player && pw.magnet > 0;
      const suck = s.r * 2.6 + 28 + (mag ? 170 : 0);
      const ca = Math.cos(s.ang), sa = Math.sin(s.ang);
      const mx = s.x + ca * s.r * 0.6, my = s.y + sa * s.r * 0.6;
      const x0 = gi(mx - suck), x1 = gi(mx + suck), y0 = gi(my - suck), y1 = gi(my + suck);
      const s2 = suck * suck;
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const c = gy * GN + gx;
        for (let k = fStart[c], ke = fStart[c + 1]; k < ke; k++) {
          const f = fRef[fIdx[k]];
          if (f.eat || f.gone || f.grow < 0.4) continue;
          const dx = mx - f.x, dy = my - f.y, d2 = dx * dx + dy * dy;
          if (d2 > s2) continue;
          const d = Math.sqrt(d2);
          if (d < s.r * 0.8 + f.r * 0.6) { f.eat = s; f.et = 0; f.ex = f.x; f.ey = f.y; continue; }
          const pull = 1 - d / suck;
          const sp = (110 + 700 * pull * pull) * dt * (mag ? 1.4 : 1);
          const m = Math.min(d, sp) / d;
          f.x += dx * m; f.y += dy * m;
        }
      }
    }
  }

  function updateFood(dt) {
    let removed = 0;
    natCount = 0;
    for (const f of foods) {
      if (f.gone) { removed++; continue; }
      f.age += dt;
      if (f.grow < 1) f.grow = Math.min(1, f.grow + dt * 3.2);
      if (f.vx || f.vy) {
        f.x += f.vx * dt; f.y += f.vy * dt;
        const k = Math.exp(-dt * 3.4); f.vx *= k; f.vy *= k;
        if (Math.abs(f.vx) + Math.abs(f.vy) < 2) f.vx = f.vy = 0;
      }
      if (f.eat) {
        const s = f.eat;
        if (!s.alive) { f.eat = null; } else {
          f.et += dt * 9;
          const t = Math.min(1, f.et), e = t * t;
          const mx = s.x + Math.cos(s.ang) * s.r * 0.35, my = s.y + Math.sin(s.ang) * s.r * 0.35;
          f.x = f.ex + (mx - f.ex) * e; f.y = f.ey + (my - f.ey) * e;
          if (f.et >= 1) { f.gone = true; removed++; credit(s, f); continue; }
        }
      } else if (f.age > f.life) { f.gone = true; removed++; continue; }
      if (f.nat) natCount++;
    }
    if (removed) {
      // compact in place rather than allocating a new array every frame
      let w = 0;
      for (let i = 0; i < foods.length; i++) { const f = foods[i]; if (!f.gone) foods[w++] = f; }
      foods.length = w;
    }
    const need = NAT_FOOD - natCount;
    for (let i = 0; i < Math.min(need, 25); i++) spawnNat();
  }

  function credit(s, f) {
    let v = f.v;
    if (s.player && pw.double > 0) v *= 2;
    // only map pellets get the big-mouth bonus: boost trails and carcasses must not turn into free mass
    const gain = f.nat ? v * appetite(s.score) : v;
    s.score += gain;
    s.gulp = Math.min(1, s.gulp + 0.22 + v * 0.04);
    if (v >= 2 || (s.player && Math.random() < 0.3)) addBulge(s, Math.min(0.55, 0.12 + v * 0.03));
    if (s.player) playerAte(v, f, gain);
  }

  /* ---------- power-ups (for you only) ---------- */
  const POW = {
    magnet: { name: 'Magnet', col: '#4cc3ff', dur: 12 },
    turbo: { name: 'Turbo', col: '#ffad3b', dur: 8 },
    double: { name: 'Double', col: '#ff5ce1', dur: 12 },
  };
  const pw = { magnet: 0, turbo: 0, double: 0 };
  let powSpawnT = 8;
  function updatePows(dt) {
    if (state === 'play' && player && player.alive) {
      for (const k in pw) if (pw[k] > 0) pw[k] = Math.max(0, pw[k] - dt);
      powSpawnT -= dt;
      if (powSpawnT <= 0) {
        powSpawnT = rand(10, 18);
        if (pows.length < 4) {
          for (let t = 0; t < 10; t++) {
            const a = rand(0, TAU), d = rand(500, 1200);
            const x = player.x + Math.cos(a) * d, y = player.y + Math.sin(a) * d;
            if (Math.hypot(x, y) > WR - 150) continue;
            pows.push({ x, y, type: pick(Object.keys(POW)), age: 0, ph: rand(0, TAU) });
            break;
          }
        }
      }
      for (const p of pows) {
        p.age += dt;
        const d = Math.hypot(p.x - player.x, p.y - player.y);
        if (d < player.r * 3 + 60) { const k = Math.min(1, dt * 6); p.x += (player.x - p.x) * k * 0.5; p.y += (player.y - p.y) * k * 0.5; }
        if (d < player.r + 26) {
          p.taken = true;
          const P = POW[p.type];
          pw[p.type] = P.dur;
          AU.power(); vibe(18);
          ring(p.x, p.y, 10, 140, P.col, 0.5);
          for (let i = 0; i < 16; i++) spark(p.x, p.y, P.col, rand(80, 260), rand(3, 6), rand(0.4, 0.8));
          toast(`<span class="ti" style="--c:${P.col}">${powIcon(p.type)}</span><span><b>${P.name}</b> ${p.type === 'magnet' ? 'pulls pellets in from afar' : p.type === 'turbo' ? 'free, faster boosting' : 'every bite counts twice'}</span>`, 'pw');
        }
      }
    } else for (const p of pows) p.age += dt;
    pows = pows.filter((p) => !p.taken && p.age < 40);
  }
  const powIcon = (t) => (t === 'magnet'
    ? '<svg viewBox="0 0 24 24"><path d="M6 4v8a6 6 0 0 0 12 0V4"/><path d="M6 8h4M14 8h4"/></svg>'
    : t === 'turbo' ? '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M5 7l6 10M11 7l-6 10M15 9.5a2.5 2.5 0 1 1 4 2L15 17h5"/></svg>');

  /* ---------- particles, rings, floating text ---------- */
  function spark(x, y, col, spd, size, life) {
    if (parts.length > 800) return;
    const a = rand(0, TAU);
    parts.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life, max: life, sz: size, spr: sprites(col).dot });
  }
  function ring(x, y, r0, r1, col, life) { rings.push({ x, y, r0, r1, col, life, max: life }); }
  function wtext(x, y, txt, col, size) { texts.push({ x, y, txt, col, sz: size || 18, life: 1.1, max: 1.1 }); }
  function updateFx(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= dt;
      if (p.life <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      const k = Math.exp(-dt * 3); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].life -= dt; if (rings[i].life <= 0) rings.splice(i, 1); }
    for (let i = texts.length - 1; i >= 0; i--) { const t = texts[i]; t.life -= dt; t.y -= dt * 40; if (t.life <= 0) texts.splice(i, 1); }
  }

  /* ---------- bot brains ---------- */
  const LMAX = 1600;
  const LX = new Float32Array(LMAX), LY = new Float32Array(LMAX), LR = new Float32Array(LMAX);
  let LN = 0;
  // collect the body segments (of other snakes) around a bot into a small local list
  function gather(b, rad) {
    LN = 0;
    const x0 = gi(b.x - rad), x1 = gi(b.x + rad), y0 = gi(b.y - rad), y1 = gi(b.y + rad);
    const r2 = rad * rad, me = b.idx;
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      const c = gy * GN + gx;
      for (let k = sStart[c], ke = sStart[c + 1]; k < ke; k++) {
        const j = sIdx[k];
        if (SO[j] === me) continue;
        const dx = SX[j] - b.x, dy = SY[j] - b.y;
        if (dx * dx + dy * dy > r2) continue;
        LX[LN] = SX[j]; LY[LN] = SY[j]; LR[LN] = SR[j];
        if (++LN >= LMAX) return;
      }
    }
  }
  // clever brains also treat the space in front of other heads as solid
  // marks where each nearby head will be over the next `horizon` seconds if it keeps going
  function predictHeads(b, look, horizon) {
    const lim = (look * 1.6) ** 2;
    for (const o of snakes) {
      if (o === b || !o.alive || o.spawn < 0.5) continue;
      const dx = o.x - b.x, dy = o.y - b.y;
      if (dx * dx + dy * dy > lim) continue;
      const ca = Math.cos(o.ang), sa = Math.sin(o.ang);
      const st = Math.max(o.r * 1.2, o.spd * 0.08), n = Math.ceil((o.spd * horizon) / st);
      for (let k = 1; k <= n && LN < LMAX; k++) { LX[LN] = o.x + ca * st * k; LY[LN] = o.y + sa * st * k; LR[LN] = o.r; LN++; }
    }
  }
  // the local list is rasterised into a small occupancy grid around the bot (cells a head must not enter)
  const OG = 64, OCC = new Uint16Array(OG * OG), OCH = new Uint16Array(OG * OG);
  let ogen = 0, oX0 = 0, oY0 = 0, oCS = 1, pathSoft = 0;
  // two zones per segment: a hard one (an actual crash, plus a small margin) and a wider comfort zone
  function buildOcc(b, R) {
    ogen = (ogen + 1) & 0xffff;
    if (ogen === 0) { OCC.fill(0); OCH.fill(0); ogen = 1; }
    oCS = (2 * R) / OG; oX0 = b.x - R; oY0 = b.y - R;
    const soft = b.r + 16, hard = b.r * 0.56 + 10;
    for (let i = 0; i < LN; i++) {
      const cx = (LX[i] - oX0) / oCS, cy = (LY[i] - oY0) / oCS;
      const rr = (LR[i] + soft) / oCS, r2 = rr * rr, h = (LR[i] * 0.9 + hard) / oCS, h2 = h * h;
      const x0 = Math.max(0, Math.floor(cx - rr)), x1 = Math.min(OG - 1, Math.floor(cx + rr));
      const y0 = Math.max(0, Math.floor(cy - rr)), y1 = Math.min(OG - 1, Math.floor(cy + rr));
      for (let y = y0; y <= y1; y++) {
        const dy = y + 0.5 - cy;
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - cx, d2 = dx * dx + dy * dy;
          if (d2 <= r2) { const c = y * OG + x; OCC[c] = ogen; if (d2 <= h2) OCH[c] = ogen; }
        }
      }
    }
  }
  // how far a bot gets toward heading a, turning along a real arc at its own turn rate, before it would crash into
  // something or the arena edge; pathSoft counts the steps spent uncomfortably close to bodies
  function pathClear(b, a, look, solid, fast) {
    const stepL = Math.max(5, oCS * 0.8), K = Math.ceil(look / stepL);
    const maxT = (turnRate(b.r) * (fast ? 0.85 : 1) * stepL) / (fast ? BOOST : SPEED);
    const lim2 = (WR - b.r - 60) ** 2;
    let h = b.ang, x = b.x, y = b.y;
    pathSoft = 0;
    for (let k = 1; k <= K; k++) {
      const d = wrapA(a - h);
      h += d > maxT ? maxT : d < -maxT ? -maxT : d;
      x += Math.cos(h) * stepL; y += Math.sin(h) * stepL;
      if (x * x + y * y > lim2) return (k - 1) * stepL;
      if (solid) {
        const gx = ((x - oX0) / oCS) | 0, gy = ((y - oY0) / oCS) | 0;
        if (gx >= 0 && gy >= 0 && gx < OG && gy < OG) {
          const c = gy * OG + gx;
          if (OCH[c] === ogen) return (k - 1) * stepL;
          if (OCC[c] === ogen) pathSoft += 1 / K;
        }
      }
    }
    return look;
  }
  // a squeeze with no comfortable way out: test short arcs against the real crash distances and take the one that
  // keeps the most room
  function escapeDir(b) {
    const spd = b.boost ? BOOST : SPEED, stepL = 9, maxT = (turnRate(b.r) * stepL) / spd, lim = WR - b.r * 0.4;
    let bestA = b.ang, bestM = -1e9;
    for (let i = 0; i < 24; i++) {
      const a = b.ang + (i / 24) * TAU - Math.PI;
      let h = b.ang, x = b.x, y = b.y, m = 1e9;
      for (let k = 1; k <= 7; k++) {
        const d = wrapA(a - h);
        h += d > maxT ? maxT : d < -maxT ? -maxT : d;
        x += Math.cos(h) * stepL; y += Math.sin(h) * stepL;
        const w = (lim - Math.hypot(x, y)) * 0.5; if (w < m) m = w;
        for (let j = 0; j < LN; j++) {
          const dx = LX[j] - x, dy = LY[j] - y, dd = Math.sqrt(dx * dx + dy * dy) - (LR[j] * 0.9 + b.r * 0.56);
          if (dd < m) m = dd;
        }
        if (m < bestM) break;
      }
      if (m > bestM) { bestM = m; bestA = a; }
    }
    return bestA;
  }
  function pickFood(b, T) {
    const ai = b.ai, sense = T.sense + b.r * 4, s2 = sense * sense;
    const x0 = gi(b.x - sense), x1 = gi(b.x + sense), y0 = gi(b.y - sense), y1 = gi(b.y + sense);
    let best = null, bs = 0, bv = 0, bd = 0;
    for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
      const c = gy * GN + gx, ks = fStart[c], ke = fStart[c + 1];
      if (ks === ke) continue;
      const sum = T.cluster ? fSum[c] : 0;
      for (let k = ks; k < ke; k++) {
        const f = fRef[fIdx[k]];
        const dx = f.x - b.x, dy = f.y - b.y, d2 = dx * dx + dy * dy;
        if (d2 > s2) continue;
        const d = Math.sqrt(d2);
        const da = Math.abs(wrapA(Math.atan2(dy, dx) - b.ang));
        if (!T.cluster && da > T.cone + 0.35) continue;
        const val = f.v + sum * 0.3;
        let sc = (val / (d + 60)) * (1.2 - (da / Math.PI) * 0.75);
        if (f === ai.food) sc *= 1.3;
        if (sc > bs) { bs = sc; best = f; bv = val; bd = d; }
      }
    }
    ai.food = best; ai.foodVal = bv; ai.foodD = bd;
    return best;
  }
  function think(b) {
    const T = b.tier, ai = b.ai;
    ai.next = time + T.react * rand(0.75, 1.3);
    const look = T.look + b.r * 2.2;
    gather(b, look + 70);
    if (T.horizon) predictHeads(b, look, T.horizon);
    buildOcc(b, look + 70);
    let goal = null, gw = 1, wantBoost = false, mode = 'roam';

    // 1. hunting: cut a smaller snake off, or coil around it when big enough
    if (T.hunt > 0 && b.score > 40 && b.spawn >= 1) {
      let tg = ai.target;
      if (tg && (!tg.alive || time > ai.huntT || (tg.x - b.x) ** 2 + (tg.y - b.y) ** 2 > (look * 3.2) ** 2)) { tg = ai.target = null; ai.cool = time + rand(3, 8) / T.hunt; }
      if (!tg && time > (ai.cool || 0) && Math.random() < T.hunt * 0.3) {
        let bw = Infinity;
        for (const o of snakes) {
          if (o === b || !o.alive || o.spawn < 1) continue;
          const d = Math.hypot(o.x - b.x, o.y - b.y);
          if (d > look * 2.2) continue;
          if (o.score > b.score * (T.lv >= 5 ? 1.6 : 1.05)) continue;
          const w = o.player ? d * T.prey : d;
          if (w < bw) { bw = w; tg = o; }
        }
        if (tg) { ai.target = tg; ai.huntT = time + rand(4, 9); }
      }
      if (tg) {
        const dx = tg.x - b.x, dy = tg.y - b.y, d = Math.hypot(dx, dy);
        const bodyLen = b.n * spacingFor(b.r);
        const rho = Math.max(tg.r * 4 + 40, 110);
        if (T.circle > 0 && b.score > tg.score * 2 && bodyLen > TAU * rho * 1.15 && d < 520) {
          const th = Math.atan2(b.y - tg.y, b.x - tg.x);
          if (ai.mode !== 'coil') ai.csign = Math.cos(th) * Math.sin(b.ang) - Math.sin(th) * Math.cos(b.ang) >= 0 ? 1 : -1;
          const c = clamp((d - rho) / 140, -0.9, 0.9);
          goal = th + ai.csign * (Math.PI / 2 + c); gw = 2.4; mode = 'coil';
          if (d > rho * 2 && Math.random() < T.boost * 0.5) wantBoost = true;
        } else {
          const ca = Math.cos(tg.ang), sa = Math.sin(tg.ang);
          const along = -dx * ca - dy * sa; // how far ahead of its head we are
          const side = dx * sa - dy * ca; // which side of its path we are on
          if (d < (b.r + tg.r) * 3 && Math.abs(wrapA(Math.atan2(dy, dx) - b.ang)) < 1) {
            // nose to nose: peel away rather than trade heads
            goal = Math.atan2(-dy, -dx); gw = 1.6; mode = 'evade';
          } else if (along > b.r * 3 + 30) {
            // ahead of it: swing across its path so it runs into our body
            const k = along + 40 + tg.r * 2;
            goal = Math.atan2(tg.y + sa * k - b.y, tg.x + ca * k - b.x); gw = 1.8; mode = 'hunt';
            if (d < 420 && Math.abs(wrapA(goal - b.ang)) < 0.6 && Math.random() < T.boost) wantBoost = true;
          } else {
            // behind or level: race up a parallel lane to get ahead of it
            const lane = (side >= 0 ? 1 : -1) * Math.max(tg.r * 3 + b.r * 2, 70), fw = 180 + b.r * 2;
            goal = Math.atan2(tg.y + sa * fw + ca * lane - b.y, tg.x + ca * fw - sa * lane - b.x); gw = 1.5; mode = 'hunt';
            if (d < 520 && Math.abs(wrapA(tg.ang - b.ang)) < 0.6 && Math.random() < T.boost) wantBoost = true;
          }
        }
      }
    }
    // 2. appetite
    if (goal === null) {
      const f = pickFood(b, T);
      if (f) {
        goal = Math.atan2(f.y - b.y, f.x - b.x); gw = 1.1; mode = 'feed';
        if (T.boost > 0 && ai.foodVal > 20 && ai.foodD > 160 && b.score > 50 && Math.random() < T.boost * 0.45) wantBoost = true;
      }
    }
    // 3. roam
    if (goal === null) {
      if (time > ai.wanderT) { ai.wander = b.ang + rand(-1.2, 1.2); ai.wanderT = time + rand(0.8, 2.6); }
      goal = ai.wander; gw = 0.5;
    }
    if (b.x * b.x + b.y * b.y > (WR * 0.84) ** 2 && mode !== 'coil') { goal = Math.atan2(-b.y, -b.x) + rand(-0.6, 0.6); gw = Math.max(gw, 1.2); }
    ai.mode = mode;

    // weigh candidate directions: toward the goal is good, toward something solid is bad, turning costs a bit
    const solid = Math.random() >= T.blind; // a careless moment: the dimmest brains sometimes ignore other snakes
    const N = T.rays, full = T.cone >= 3;
    const fast = b.boost || wantBoost;
    const dw = T.dw * (mode === 'hunt' || mode === 'coil' ? 1.5 : 1); // hunters play it safer around their prey
    let best = -1e9, bestA = b.ang, bestD = 1, trapped = 0, tried = 0;
    for (let i = 0; i <= N; i++) {
      const a = i === N ? goal : full ? b.ang + (i / N) * TAU - Math.PI : b.ang + (i / (N - 1) - 0.5) * 2 * T.cone;
      const turn = Math.abs(wrapA(a - b.ang));
      if (!full && turn > T.cone + 0.01) continue;
      const danger = 1 - pathClear(b, a, look, solid, fast) / look;
      tried++; if (danger > 0.75) trapped++;
      const sc = Math.cos(wrapA(a - goal)) * gw - danger * danger * dw * 2.4 - danger * 0.6 - pathSoft * dw * 0.8 - turn * 0.08;
      if (sc > best) { best = sc; bestA = a; bestD = danger; }
    }
    ai.want = bestA + rand(-1, 1) * T.noise * 0.3;
    if (bestD > 0.9 && solid && T.lv >= 2) { ai.want = escapeDir(b); ai.boostT = 0; }
    // nearly boxed in with one way out: smart brains boost through the gap before it closes
    if (T.escape && trapped > tried * 0.6 && bestD < 0.35 && b.score > 30) ai.boostT = time + 0.4;
    else if (wantBoost && bestD < 0.2) ai.boostT = time + rand(0.35, 0.8);
    else if (bestD > 0.35) ai.boostT = 0;
    // tight spots and speed call for quicker reflexes
    if (bestD > 0.3 || b.boost) ai.next = time + T.react * rand(0.4, 0.6);
  }

  /* ---------- spawning ---------- */
  function threat() { return player && player.alive ? clamp(player.score / 3000, 0, 1.5) : 0; }
  function pickTier() {
    const w = worldMode.w.map((v, i) => v * (1 + threat() * i * 0.15));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return TIERS[i]; }
    return TIERS[0];
  }
  function botName() {
    const used = new Set(snakes.filter((s) => s.alive).map((s) => s.name));
    for (let t = 0; t < 20; t++) { const n = pick(NAMES); if (!used.has(n)) return n; }
    return pick(NAMES) + ri(99);
  }
  function botSkin() {
    if (Math.random() < 0.4) return SKINS[ri(10)];
    const a = pick(BOT_COLS); let b = pick(BOT_COLS);
    while (b === a) b = pick(BOT_COLS);
    const c = Math.random() < 0.25 ? [a, b, pick(BOT_COLS)] : [a, b];
    return { c, st: 2 + ri(3) };
  }
  // a spot with nothing solid nearby, optionally out of the player's view
  function safeSpot(avoidPlayer, clearance = 520) {
    let best = { x: 0, y: 0 }, bd = -1;
    for (let tries = 0; tries < 36; tries++) {
      const a = rand(0, TAU), rr = Math.sqrt(Math.random()) * WR * 0.78;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
      if (avoidPlayer && player && player.alive && Math.hypot(x - player.x, y - player.y) < 1300) continue;
      let md = clearance;
      const x0 = gi(x - clearance), x1 = gi(x + clearance), y0 = gi(y - clearance), y1 = gi(y + clearance);
      for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
        const c = gy * GN + gx;
        for (let k = sStart[c], ke = sStart[c + 1]; k < ke; k++) { const j = sIdx[k]; const d = Math.hypot(SX[j] - x, SY[j] - y); if (d < md) md = d; }
      }
      for (const s of snakes) if (s.alive) { const d = Math.hypot(s.x - x, s.y - y) - 200; if (d < md) md = Math.max(0, d); }
      if (md > bd) { bd = md; best = { x, y }; }
      if (md >= clearance) break;
    }
    return best;
  }
  function spawnBot(init) {
    const T = pickTier();
    let score = START + Math.pow(Math.random(), 2.4) * (120 + T.lv * 110) * worldMode.start;
    if (init && Math.random() < 0.35) score = rand(200, 2600) * worldMode.start;
    else if (!init && Math.random() < 0.07) score = rand(400, 1800) * worldMode.start;
    const p = safeSpot(!init);
    const s = newSnake({ x: p.x, y: p.y, ang: Math.atan2(-p.y, -p.x) + rand(-1.5, 1.5), score, tier: T, name: botName(), skin: botSkin() });
    if (init) s.spawn = 1;
    snakes.push(s);
    return s;
  }
  function resetWorld() {
    snakes = []; foods = []; pows = []; parts.length = 0; rings.length = 0; texts.length = 0; respawnQ = [];
    natCount = 0; player = null; time = 0;
    worldMode = MODES[prog.mode] || MODES[1];
    for (let i = 0; i < NAT_FOOD; i++) spawnNat();
    for (let i = 0; i < worldMode.bots; i++) spawnBot(true);
    buildGrids();
    // let the world live for a few seconds so it looks busy from the very first frame
    for (let i = 0; i < 100; i++) step(1 / 30);
    attract = null;
  }

  /* ---------- the player ---------- */
  let state = 'menu'; // menu | play | dead | paused
  let eatChain = 0, lastEatT = -9, gainAcc = 0, gainT = 0;
  let killStreak = 0, lastKillT = -99, curLevel = 1, bestRank = 99, startT = 0, deathX = 0, deathY = 0, deathT = 0, overShown = false;
  let slowK = 1, slowT = 0, ts = 1;

  function spawnPlayer() {
    const p = safeSpot(false, 700);
    const sk = unlocked(SKINS[prog.skin] || SKINS[0]) ? SKINS[prog.skin] : SKINS[0];
    player = newSnake({ x: p.x, y: p.y, ang: Math.atan2(-p.y, -p.x), score: START, name: prog.name || 'You', skin: sk, player: true });
    snakes.push(player);
    for (const k in pw) pw[k] = 0;
    powSpawnT = 6; eatChain = 0; gainAcc = 0; killStreak = 0; curLevel = 1; bestRank = 99; startT = time; overShown = false;
    ring(p.x, p.y, 10, 160, sk.c[0], 0.8);
    for (let i = 0; i < 20; i++) spark(p.x, p.y, sk.c[i % sk.c.length], rand(60, 240), rand(3, 6), rand(0.5, 0.9));
  }

  function playerAte(v, f, gain) {
    eatChain = time - lastEatT < 0.55 ? eatChain + 1 : 0;
    lastEatT = time;
    AU.eat(eatChain, v >= 4);
    gainAcc += gain; gainT = 0.5;
    const n = quality === 0 ? 1 : v >= 4 ? 5 : 2;
    for (let i = 0; i < n; i++) spark(player.x, player.y, f.col, rand(40, 150), rand(2, 4.5), 0.45);
  }

  function playerKilled(v) {
    killStreak = time - lastKillT < 8 ? killStreak + 1 : 1;
    lastKillT = time;
    AU.kill(); vibe([20, 30, 40]);
    shake(Math.min(16, 6 + v.r * 0.25));
    slowK = 0.3; slowT = 0.22;
    const col = v.tier ? v.tier.col : '#fff';
    toast(`<span class="ti kill"><svg viewBox="0 0 24 24"><path d="M12 3c-4.4 0-8 3.1-8 7.4 0 2.4 1.2 4 3 5.1V19h2.5v-2h1.5v2h2v-2h1.5v2H17v-3.5c1.8-1.1 3-2.7 3-5.1C20 6.1 16.4 3 12 3z"/><circle cx="9" cy="10.5" r="1.6"/><circle cx="15" cy="10.5" r="1.6"/></svg></span><span>You took down <b style="color:${col}">${esc(v.name)}</b>${v.tier ? ` <em style="color:${col}">${v.tier.name}</em>` : ''}</span>`, 'kill');
    const words = ['', '', 'Double kill!', 'Triple kill!', 'Rampage!', 'Unstoppable!', 'Legendary!'];
    if (killStreak >= 2) banner('Kill streak', words[Math.min(killStreak, 6)], `${killStreak} in a row`, 'streak');
    wtext(v.x, v.y - v.r * 2, `+${fmt(v.score * 0.8)}`, col, 26);
    flash('white');
  }

  function playerDied(killer, cause) {
    state = 'dead';
    deathX = player.x; deathY = player.y; deathT = 0;
    AU.death(); AU.boost(false); vibe([60, 40, 120]);
    shake(18); flash('red');
    slowK = 0.22; slowT = 1.1;
    const who = killer ? `${killer.name}${killer.tier ? ` (${killer.tier.name})` : ''}` : '';
    player.causeTxt = cause === 'border' ? 'You hit the edge of the arena' : cause === 'head' ? `Lost a head-on bump with bigger ${who}` : killer ? `Crashed into ${who}` : 'You crashed';
    player.causeCol = killer && killer.tier ? killer.tier.col : '#ff6b8a';
    GS.fail(cause === 'border' ? 'border' : 'crash');
    $('hud').classList.add('gone');
  }

  /* ---------- input ---------- */
  const input = { mx: 0, my: 0, moved: false, down: false, keyL: false, keyR: false, keyBoost: false, keys: false, touch: false, joyId: null, joyX: 0, joyY: 0, joyA: null, two: false, btn: false };
  const joy = $('joy'), joyK = $('joyK'), bBoost = $('bBoost');
  function steerPlayer() {
    const p = player;
    if (input.keyL || input.keyR) p.want = p.ang + ((input.keyR ? 1 : 0) - (input.keyL ? 1 : 0)) * 1.4;
    else if (input.touch) { if (input.joyA !== null) p.want = input.joyA; }
    else if (input.moved) {
      const hx = (p.x - cam.x) * cam.s + W / 2, hy = (p.y - cam.y) * cam.s + H / 2;
      const dx = input.mx - hx, dy = input.my - hy;
      if (dx * dx + dy * dy > 16) p.want = Math.atan2(dy, dx);
    }
    const want = input.down || input.keyBoost || input.btn || input.two;
    const can = p.score > MIN_BOOST + 1 || pw.turbo > 0;
    const was = p.boost;
    p.boost = want && can;
    if (p.boost !== was) AU.boost(p.boost);
  }
  cv.addEventListener('pointerdown', (e) => {
    AU.init();
    if (e.pointerType === 'mouse') {
      input.touch = false; input.mx = e.clientX; input.my = e.clientY; input.moved = true;
      if (e.button === 0 && state === 'play') input.down = true;
      return;
    }
    if (!input.touch) { input.touch = true; showTouchUI(); }
    if (input.joyId === null) {
      input.joyId = e.pointerId; input.joyX = e.clientX; input.joyY = e.clientY;
      joy.style.left = `${e.clientX}px`; joy.style.top = `${e.clientY}px`; joyK.style.transform = 'translate(-50%,-50%)';
      if (state === 'play') joy.hidden = false;
    } else input.two = true;
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { input.mx = e.clientX; input.my = e.clientY; input.moved = true; input.keys = false; return; }
    if (e.pointerId !== input.joyId) return;
    let dx = e.clientX - input.joyX, dy = e.clientY - input.joyY;
    const d = Math.hypot(dx, dy), max = 56;
    if (d > max) { input.joyX += (dx / d) * (d - max); input.joyY += (dy / d) * (d - max); dx = e.clientX - input.joyX; dy = e.clientY - input.joyY; joy.style.left = `${input.joyX}px`; joy.style.top = `${input.joyY}px`; }
    if (d > 8) input.joyA = Math.atan2(dy, dx);
    joyK.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  });
  const endPointer = (e) => {
    if (e.pointerType === 'mouse') { input.down = false; return; }
    if (e.pointerId === input.joyId) { input.joyId = null; joy.hidden = true; } else input.two = false;
  };
  addEventListener('pointerup', endPointer);
  addEventListener('pointercancel', endPointer);
  addEventListener('blur', () => { input.down = input.keyL = input.keyR = input.keyBoost = input.btn = input.two = false; });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  bBoost.addEventListener('pointerdown', (e) => { e.stopPropagation(); input.btn = true; bBoost.classList.add('on'); });
  const boostUp = () => { input.btn = false; bBoost.classList.remove('on'); };
  bBoost.addEventListener('pointerup', boostUp); bBoost.addEventListener('pointercancel', boostUp); bBoost.addEventListener('pointerleave', boostUp);
  function showTouchUI() { bBoost.hidden = false; document.body.classList.add('touch'); $('keysTxt').textContent = 'Drag anywhere to steer · Hold the bolt to boost'; }
  addEventListener('keydown', (e) => {
    if (e.target && e.target.tagName === 'INPUT') { if (e.key === 'Enter') { e.target.blur(); play(); } return; }
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') { input.keyL = true; input.keys = true; }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { input.keyR = true; input.keys = true; }
    else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Shift') { input.keyBoost = true; e.preventDefault(); }
    else if (k === 'p' || k === 'P' || k === 'Escape') { if (state === 'play') pause(); else if (state === 'paused') resume(); }
    else if (k === 'Enter' && state === 'menu') play();
    else if (k === 'Enter' && state === 'dead' && overShown) play();
  });
  addEventListener('keyup', (e) => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'a' || k === 'A') input.keyL = false;
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') input.keyR = false;
    else if (k === ' ' || k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'Shift') input.keyBoost = false;
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });

  const vibe = (p) => { if (prog.sound && navigator.vibrate && input.touch) try { navigator.vibrate(p); } catch (e) { /* ignore */ } };

  /* ---------- camera ---------- */
  const cam = { x: 0, y: 0, s: 0.8, shake: 0, sx: 0, sy: 0 };
  let attract = null, attractNext = null, attractT = 0;
  const shake = (v) => { if (!reduceMotion) cam.shake = Math.max(cam.shake, v); };
  const span = (r) => (minDim < 520 ? 540 : 800) + (r - 10) * 17;
  function updateCam(rdt) {
    let tx = cam.x, ty = cam.y, s = cam.s;
    if ((state === 'play' || state === 'paused') && player) {
      const lead = player.boost ? 60 : 30;
      tx = player.x + Math.cos(player.ang) * lead; ty = player.y + Math.sin(player.ang) * lead;
      s = (minDim / span(player.r)) * (player.boost ? 0.93 : 1);
    } else if (state === 'dead') {
      tx = deathX; ty = deathY;
      s = (minDim / span(player ? player.r : 12)) * 1.12;
    } else {
      attractT -= rdt;
      if (!attract || (!attract.alive && attract.dead > 1.2) || attractT < 0) {
        attract = attractNext && attractNext.alive ? attractNext : null;
        attractNext = null;
        if (!attract) {
          const cands = snakes.filter((o) => o.alive && o.tier && o.tier.lv >= 3).sort((a, b) => b.score - a.score).slice(0, 5);
          attract = cands.length ? pick(cands) : snakes.find((o) => o.alive) || null;
        }
        attractT = rand(18, 30);
      }
      if (attract) { tx = attract.alive ? attract.x : attract.sx[0]; ty = attract.alive ? attract.y : attract.sy[0]; s = (minDim / span(attract.r)) * 0.82; }
    }
    const k = state === 'menu' ? damp(2.2, rdt) : damp(9, rdt);
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    cam.s += (s - cam.s) * damp(2.4, rdt);
    cam.shake *= Math.exp(-rdt * 7);
    cam.sx = (Math.random() - 0.5) * cam.shake; cam.sy = (Math.random() - 0.5) * cam.shake;
  }
  function inView(x, y, pad) {
    const hw = W / 2 / cam.s + pad, hh = H / 2 / cam.s + pad;
    return x > cam.x - hw && x < cam.x + hw && y > cam.y - hh && y < cam.y + hh;
  }

  /* ---------- simulation step ---------- */
  function step(dt) {
    time += dt;
    if (state === 'play' && player && player.alive) steerPlayer();
    for (const s of snakes) {
      if (!s.alive || !s.ai) continue;
      if (time >= s.ai.next) think(s);
      s.want = s.ai.want;
      s.boost = time < s.ai.boostT && s.score > MIN_BOOST + 4;
    }
    let gone = false;
    for (const s of snakes) {
      if (s.alive) moveSnake(s, dt);
      else { dyingSnake(s, dt); if (s.dead >= s.deadDur) gone = true; }
    }
    if (gone) snakes = snakes.filter((s) => s.alive || s.dead < s.deadDur);
    buildGrids();
    collideAll();
    eatPass(dt);
    updateFood(dt);
    updatePows(dt);
    // the arena never empties: fallen bots come back as new ones
    let bots = 0, aliveBots = 0;
    for (let i = 0; i < snakes.length; i++) { const s = snakes[i]; if (!s.player) { bots++; if (s.alive) aliveBots++; } }
    if (respawnQ.length) {
      if (respawnQ.length > 1) respawnQ.sort((a, b) => a - b);
      while (respawnQ.length && respawnQ[0] <= time) { respawnQ.shift(); if (aliveBots < worldMode.bots) { spawnBot(false); aliveBots++; bots++; } }
    }
    if (bots < worldMode.bots - respawnQ.length) respawnQ.push(time + rand(1, 3));
  }
  function collideAll() {
    for (const s of snakes) {
      if (!s.alive || s.spawn < 0.6) continue;
      const hx = s.x, hy = s.y, hr = s.r;
      if (hx * hx + hy * hy > (WR - hr * 0.4) ** 2) { killSnake(s, null, 'border'); continue; }
      const gx = gi(hx), gy = gi(hy);
      const kh = s.player ? 0.5 : 0.56, ks = s.player ? 0.84 : 0.9;
      let hit = -1, head = false;
      for (let y = gy - 1; y <= gy + 1 && hit < 0; y++) {
        if (y < 0 || y >= GN) continue;
        for (let x = gx - 1; x <= gx + 1 && hit < 0; x++) {
          if (x < 0 || x >= GN) continue;
          const c = y * GN + x;
          for (let k = sStart[c], ke = sStart[c + 1]; k < ke; k++) {
            const j = sIdx[k];
            if (SO[j] === s.idx) continue;
            const o = snakes[SO[j]];
            if (!o || !o.alive) continue;
            const dx = SX[j] - hx, dy = SY[j] - hy, lim = hr * kh + SR[j] * ks;
            if (dx * dx + dy * dy < lim * lim) { hit = SO[j]; head = SI[j] <= 2; break; }
          }
        }
      }
      if (hit < 0) continue;
      const o = snakes[hit];
      // a head-on bump: the bigger snake wins
      if (head && o.score < s.score) killSnake(o, s, 'head');
      else killSnake(s, o, head ? 'head' : 'snake');
    }
  }

  /* ---------- rendering ---------- */
  // cloud shadows drift across the lawn in world space, so they slide over snakes and grass alike
  const clouds = Array.from({ length: 6 }, () => ({ x: rand(0, 3600), y: rand(0, 3600), s: rand(380, 760) }));
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = TH.clear; ctx.fillRect(0, 0, W, H);
    const s = cam.s;
    const ox = W / 2 - cam.x * s + cam.sx, oy = H / 2 - cam.y * s + cam.sy;
    ctx.setTransform(DPR * s, 0, 0, DPR * s, DPR * ox, DPR * oy);
    const vb = { x0: -ox / s, y0: -oy / s, x1: (W - ox) / s, y1: (H - oy) / s };

    ctx.fillStyle = groundPat; ctx.fillRect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
    drawBorder(vb);
    drawFood(vb);
    drawPows(vb);
    for (const o of snakes) if (o !== player) drawSnake(o, vb);
    if (player && snakes.includes(player)) drawSnake(player, vb);
    drawClouds();
    drawNames(vb);
    drawFx(vb);
    drawMotes();
  }
  // screen space: bubbles rise through the Abyss, and faint motes twinkle over the Neon arena
  const motes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: rand(0.15, 0.6), r: rand(0.6, 2), a: rand(0.15, 0.5), ph: rand(0, TAU) }));
  function drawMotes() {
    if (quality < 1 || !TH.dark) return;
    const s = cam.s;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const wx = W + 40, hy = H + 40, abyss = TH.id === 'abyss';
    if (abyss) { ctx.strokeStyle = 'rgba(190,240,255,0.5)'; ctx.lineWidth = 1; } else { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#9fb4ff'; }
    for (const m of motes) {
      let x = (m.x * wx - cam.x * m.z * s * 0.35 + (abyss ? Math.sin(time * 0.7 + m.ph) * 8 : 0)) % wx; if (x < 0) x += wx;
      let y = (m.y * hy - cam.y * m.z * s * 0.35 - (abyss ? time * (14 + m.z * 40) : 0)) % hy; if (y < 0) y += hy;
      ctx.globalAlpha = m.a * (0.6 + 0.4 * Math.sin(time * 0.8 + m.ph));
      ctx.beginPath(); ctx.arc(x - 20, y - 20, abyss ? m.r * 1.8 : m.r, 0, TAU);
      if (abyss) ctx.stroke(); else ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  const PUFF = [0, 0, 1, 0.5, 0.1, 0.72, -0.45, 0.16, 0.66];
  function drawClouds() {
    if (quality < 1 || TH.id === 'neon') return;
    const spr = TH.id === 'abyss' ? SHINE : CLOUD;
    if (TH.id === 'abyss') ctx.globalCompositeOperation = 'lighter';
    const P = 3600;
    ctx.globalAlpha = 1;
    for (const k of clouds) {
      const x = (((k.x + time * 14 - cam.x) % P) + P) % P - P / 2 + cam.x;
      const y = (((k.y + time * 5 - cam.y) % P) + P) % P - P / 2 + cam.y;
      for (let p = 0; p < 9; p += 3) {
        const R = k.s * PUFF[p + 2]; ctx.drawImage(spr, x + PUFF[p] * k.s - R, y + PUFF[p + 1] * k.s - R, R * 2, R * 2);
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function drawBorder(vb) {
    const vr = Math.hypot(vb.x1 - vb.x0, vb.y1 - vb.y0) / 2;
    if (Math.hypot(cam.x, cam.y) + vr < WR - 40) return;
    if (TH.id !== 'garden') { drawGlowBorder(vb); return; }
    // the lawn ends at a sandy shore, and past it lies the pond
    ctx.beginPath();
    ctx.rect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
    ctx.arc(0, 0, WR + 26, 0, TAU, true);
    ctx.fillStyle = '#58b9df'; ctx.fill('evenodd');
    ctx.lineCap = 'round';
    ctx.setLineDash([30, 46]);
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = `rgba(255,255,255,${0.32 - k * 0.06})`; ctx.lineWidth = 5 - k;
      ctx.lineDashOffset = time * (20 + k * 8) * (k % 2 ? -1 : 1);
      ctx.beginPath(); ctx.arc(0, 0, WR + 80 + k * 75, 0, TAU); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.strokeStyle = '#f2d898'; ctx.lineWidth = 36;
    ctx.beginPath(); ctx.arc(0, 0, WR + 10, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, WR + 29 + Math.sin(time * 1.6) * 3, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#5c9b3a'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, WR - 6, 0, TAU); ctx.stroke();
    const pulse = 0.5 + 0.5 * Math.sin(time * 3);
    ctx.strokeStyle = `rgba(255,96,80,${0.18 + 0.2 * pulse})`; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, 0, WR - 14, 0, TAU); ctx.stroke();
  }
  // dark themes: the floor drops away past a glowing rim (cyan over the Abyss trench, magenta around the Neon arena)
  function drawGlowBorder(vb) {
    const abyss = TH.id === 'abyss';
    ctx.beginPath();
    ctx.rect(vb.x0, vb.y0, vb.x1 - vb.x0, vb.y1 - vb.y0);
    ctx.arc(0, 0, WR, 0, TAU, true);
    ctx.fillStyle = abyss ? 'rgba(1,6,12,0.82)' : 'rgba(70,0,22,0.62)';
    ctx.fill('evenodd');
    const pulse = 0.6 + 0.4 * Math.sin(time * 3);
    const [r, g, b] = abyss ? [70, 215, 255] : [255, 50, 110];
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.12 * pulse})`; ctx.lineWidth = 60;
    ctx.beginPath(); ctx.arc(0, 0, WR + 10, 0, TAU); ctx.stroke();
    ctx.strokeStyle = `rgba(${r},${g},${b},${0.25 + 0.2 * pulse})`; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(0, 0, WR, 0, TAU); ctx.stroke();
    if (abyss) {
      ctx.setLineDash([18, 30]); ctx.lineDashOffset = -time * 30;
      ctx.strokeStyle = 'rgba(160,240,255,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, WR + 34, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.strokeStyle = abyss ? 'rgba(200,245,255,0.85)' : 'rgba(255,190,210,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, WR, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }
  function drawFood(vb) {
    const t = time;
    const x0 = vb.x0 - 40, x1 = vb.x1 + 40, y0 = vb.y0 - 40, y1 = vb.y1 + 40;
    ctx.globalAlpha = 1;
    for (const f of foods) {
      let x = f.x, y = f.y;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      let k = f.grow < 1 ? easeOutBack(f.grow) : 1;
      if (f.eat) k *= 1 - Math.min(1, f.et) * 0.65;
      if (f.life !== Infinity) { const left = f.life - f.age; if (left < 1.5) k *= Math.max(0, left / 1.5); }
      if (f.nat && !f.eat) { x += Math.cos(t * 0.9 + f.ph) * 1.6; y += Math.sin(t * 1.1 + f.ph) * 1.6; }
      const r = (f.r * TH.foodK + TH.foodAdd) * k * (1 + 0.08 * Math.sin(t * 3.4 + f.ph));
      if (r < 0.4) continue;
      ctx.drawImage(f.spr.food, x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5);
    }
  }
  function drawPows(vb) {
    for (const p of pows) {
      if (p.x < vb.x0 - 80 || p.x > vb.x1 + 80 || p.y < vb.y0 - 80 || p.y > vb.y1 + 80) continue;
      const P = POW[p.type];
      const k = Math.min(1, p.age * 2.5) * (p.age > 36 ? (Math.sin(p.age * 18) > 0 ? 1 : 0.35) : 1);
      const bob = Math.sin(time * 3 + p.ph), y = p.y + bob * 5 - 6, r = 22 * easeOutBack(Math.min(1, p.age * 2.5));
      // a shadow on the lawn that shrinks as the badge bobs up
      ctx.globalAlpha = k * (0.55 - bob * 0.12);
      ctx.drawImage(SHADOW, p.x - r * 1.1, p.y + r * 0.55, r * 2.2, r * 0.8);
      ctx.globalAlpha = k;
      ctx.save(); ctx.translate(p.x, y);
      ctx.strokeStyle = P.col; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.setLineDash([5, 8]); ctx.lineDashOffset = -time * 24;
      ctx.beginPath(); ctx.arc(0, 0, r + 9, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.rotate(Math.sin(time * 1.5 + p.ph) * 0.25);
      ctx.fillStyle = shade(P.col, -0.45); ctx.beginPath(); ctx.arc(0, 2, r + 3.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fffaee'; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, TAU); ctx.fill();
      ctx.fillStyle = P.col; ctx.beginPath(); ctx.arc(0, 0, r - 1.5, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.4, r * 0.4, r * 0.22, -0.5, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 2.8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const u = r / 22;
      ctx.scale(u, u);
      if (p.type === 'magnet') {
        ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-8, 1); ctx.arc(0, 1, 8, Math.PI, 0, true); ctx.lineTo(8, -9); ctx.stroke();
        ctx.strokeStyle = shade(P.col, -0.5); ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-8, -4); ctx.moveTo(8, -9); ctx.lineTo(8, -4); ctx.stroke();
      } else if (p.type === 'turbo') {
        ctx.beginPath(); ctx.moveTo(2, -11); ctx.lineTo(-7, 2); ctx.lineTo(0, 2); ctx.lineTo(-2, 11); ctx.lineTo(7, -2); ctx.lineTo(0, -2); ctx.closePath(); ctx.fill();
      } else {
        ctx.font = '700 16px Fredoka, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('×2', 0, 1);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // Snakes are drawn flat, like a cartoon: a soft shadow, a dark rim, the base colour, crisp bands of the other skin
  // colours and a sheen along the back, with an oval head on top. One stroked path covers the even part of the body;
  // the tapering tail and swallowed bulges are circles, so even a very long snake costs only a few draw calls.
  function bodyPass(c, sx, sy, sr, from, T, n, r, pad, col, circles) {
    c.strokeStyle = col; c.fillStyle = col;
    if (T > from) {
      c.lineWidth = (r + pad) * 2;
      c.beginPath(); c.moveTo(sx[from], sy[from]);
      for (let i = from + 1; i <= T; i++) c.lineTo(sx[i], sy[i]);
      c.stroke();
    }
    if (!circles) return;
    c.beginPath();
    for (let i = from; i < n; i++) {
      const q = sr[i];
      if (i < T && q <= r + 0.3) continue;
      c.moveTo(sx[i] + q + pad, sy[i]); c.arc(sx[i], sy[i], q + pad, 0, TAU);
    }
    c.fill();
  }
  // Bands of the same colour along the even part of the body go into one path, so a long snake costs one stroke
  // per skin colour; only the few bands on the tapering tail are stroked one by one at their own width.
  function stripePass(c, sx, sy, sr, from, n, T, r, cols, st) {
    const cl = cols.length;
    if (cl < 2) return;
    c.lineCap = 'butt';
    const i0 = Math.max(from, 1);
    for (let b = 1; b < cl; b++) {
      c.strokeStyle = cols[b];
      c.lineWidth = r * 1.86;
      c.beginPath();
      let any = false;
      // first index of a band of colour b at or after i0
      let i = i0 - (i0 % st);
      while (((i / st) | 0) % cl !== b) i += st;
      for (; i < n - 1; i += st * cl) {
        const s0 = Math.max(i, i0), e = Math.min(i + st, n - 1);
        if (e <= s0) continue;
        let thin = false;
        for (let k = s0; k <= e; k++) if (sr[k] < r - 0.05) { thin = true; break; }
        if (thin) {
          let w = Infinity;
          for (let k = s0; k <= e; k++) if (sr[k] < w) w = sr[k];
          if (any) { c.stroke(); any = false; }
          c.lineWidth = w * 1.86; c.beginPath(); c.moveTo(sx[s0], sy[s0]);
          for (let k = s0 + 1; k <= e; k++) c.lineTo(sx[k], sy[k]);
          c.stroke(); c.lineWidth = r * 1.86; c.beginPath();
          continue;
        }
        c.moveTo(sx[s0], sy[s0]);
        for (let k = s0 + 1; k <= e; k++) c.lineTo(sx[k], sy[k]);
        any = true;
      }
      if (any) c.stroke();
    }
    c.lineCap = 'round';
  }
  function headPath(c, h, pad) {
    c.beginPath();
    c.ellipse(h.x + Math.cos(h.ang) * h.r * 0.14, h.y + Math.sin(h.ang) * h.r * 0.14, h.r * 1.2 + pad, h.r * 1.04 + pad, h.ang, 0, TAU);
  }
  let SPOTS = new Float32Array(1024);
  function drawBody(c, sx, sy, sr, n, from, r, sk, o) {
    const cols = sk.c, st = sk.st || 3, rk = 'rim' + TH.id;
    const rim = sk[rk] || (sk[rk] = shade(cols[0], TH.id === 'abyss' ? -0.62 : TH.id === 'neon' ? -0.55 : -0.5));
    const neon = TH.id === 'neon', abyss = TH.id === 'abyss';
    let T = n - 1;
    while (T > from && sr[T] < r - 0.05) T--;
    const h = o.head, ow = Math.max(1.4, r * 0.15);
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.globalAlpha = o.a;
    if (o.shadow && !neon) {
      const dx = r * 0.2 + 3, dy = r * 0.42 + 5;
      c.translate(dx, dy);
      bodyPass(c, sx, sy, sr, from, T, n, r, 0, abyss ? 'rgba(0,0,0,0.4)' : 'rgba(28,66,22,0.22)', false);
      c.translate(-dx, -dy);
    }
    if (neon) {
      // a neon tube: a wide soft aura of its own colour, brighter while boosting
      c.globalCompositeOperation = 'lighter';
      const k = o.boost ? 0.32 + 0.12 * Math.sin(time * 16) : 0.16;
      bodyPass(c, sx, sy, sr, from, T, n, r, r * 0.9, rgba(cols[0], k * 0.6), false);
      bodyPass(c, sx, sy, sr, from, T, n, r, r * 0.4, rgba(cols[0], k), false);
      c.globalCompositeOperation = 'source-over';
    }
    let pad = ow, rc = rim;
    if (o.boost) { pad = ow * (1.8 + 0.6 * Math.sin(time * 16)); rc = abyss ? '#9ff3ff' : neon ? '#ffffff' : '#fff3b8'; }
    bodyPass(c, sx, sy, sr, from, T, n, r, pad, rc, true);
    if (o.boost) bodyPass(c, sx, sy, sr, from, T, n, r, ow * 0.7, rim, true);
    bodyPass(c, sx, sy, sr, from, T, n, r, 0, cols[0], true);
    stripePass(c, sx, sy, sr, from, n, T, r, cols, st);
    if (T > from + 1) {
      const dx = -r * 0.16, dy = -r * 0.3;
      c.translate(dx, dy);
      c.strokeStyle = neon ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.24)'; c.lineWidth = r * 0.5;
      c.beginPath(); c.moveTo(sx[from + 1], sy[from + 1]);
      for (let i = from + 2; i <= T; i++) c.lineTo(sx[i], sy[i]);
      c.stroke();
      c.translate(-dx, -dy);
    }
    if (abyss && n - from > 6) {
      // bioluminescent spots run down both flanks
      let m = 0;
      if (SPOTS.length < n) SPOTS = new Float32Array(n * 2);
      for (let i = from + 3; i < n - 2; i += 3) {
        const dx = sx[i + 1] - sx[i - 1], dy = sy[i + 1] - sy[i - 1], L = Math.hypot(dx, dy) || 1, q = sr[i];
        const sd = ((i / 3) | 0) % 2 ? 1 : -1;
        SPOTS[m++] = sx[i] - (dy / L) * q * 0.52 * sd; SPOTS[m++] = sy[i] + (dx / L) * q * 0.52 * sd; SPOTS[m++] = q;
      }
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = 'rgba(110,230,255,0.28)'; c.beginPath();
      for (let i = 0; i < m; i += 3) { const q = SPOTS[i + 2] * 0.24; c.moveTo(SPOTS[i] + q, SPOTS[i + 1]); c.arc(SPOTS[i], SPOTS[i + 1], q, 0, TAU); }
      c.fill();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#e4fdff'; c.beginPath();
      for (let i = 0; i < m; i += 3) { const q = SPOTS[i + 2] * 0.1; c.moveTo(SPOTS[i] + q, SPOTS[i + 1]); c.arc(SPOTS[i], SPOTS[i + 1], q, 0, TAU); }
      c.fill();
    }
    if (h) {
      const ca = Math.cos(h.ang), sa = Math.sin(h.ang), hr = h.r;
      if (h.tongue > 0) {
        const L = hr * (0.5 + 0.9 * h.tongue), bx = h.x + ca * hr * 0.9, by = h.y + sa * hr * 0.9, ex = bx + ca * L, ey = by + sa * L;
        c.strokeStyle = '#e8304f'; c.lineWidth = Math.max(1, hr * 0.13); c.lineCap = 'round';
        c.beginPath(); c.moveTo(bx, by); c.lineTo(ex, ey);
        c.lineTo(ex + Math.cos(h.ang + 0.6) * hr * 0.32, ey + Math.sin(h.ang + 0.6) * hr * 0.32);
        c.moveTo(ex, ey); c.lineTo(ex + Math.cos(h.ang - 0.6) * hr * 0.32, ey + Math.sin(h.ang - 0.6) * hr * 0.32);
        c.stroke();
      }
      if (neon) { c.globalCompositeOperation = 'lighter'; headPath(c, h, hr * 0.6); c.fillStyle = rgba(cols[0], o.boost ? 0.3 : 0.16); c.fill(); c.globalCompositeOperation = 'source-over'; }
      headPath(c, h, o.boost ? pad : ow); c.fillStyle = rc; c.fill();
      if (o.boost) { headPath(c, h, ow * 0.7); c.fillStyle = rim; c.fill(); }
      headPath(c, h, 0); c.fillStyle = cols[0]; c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath(); c.ellipse(h.x - ca * hr * 0.15 - hr * 0.12, h.y - sa * hr * 0.15 - hr * 0.22, hr * 0.62, hr * 0.42, h.ang, 0, TAU); c.fill();
      if (h.fx > 0.05) { const a = c.globalAlpha; c.globalAlpha = a * h.fx * 0.45; headPath(c, h, 0); c.fillStyle = '#fff'; c.fill(); c.globalAlpha = a; }
      drawEyes(c, h.x, h.y, hr, h.ang, h.look, h.open);
    }
    c.globalAlpha = 1;
  }
  function drawSnake(s, vb) {
    const n = s.n;
    if (n < 2) return;
    // find the stretch of the body that is near the screen; a long snake that only crosses the edge of the view
    // is drawn just there instead of along its whole length
    const pad = s.r * 3 + 8;
    const X0 = vb.x0 - pad, X1 = vb.x1 + pad, Y0 = vb.y0 - pad, Y1 = vb.y1 + pad, sxs = s.sx, sys = s.sy;
    let lo = -1, hi = -1;
    for (let i = 0; i < n; i += 2) {
      const x = sxs[i], y = sys[i];
      if (x > X0 && x < X1 && y > Y0 && y < Y1) { if (lo < 0) lo = i; hi = i; }
    }
    if (lo < 0) return;
    const from = Math.max(s.alive ? 0 : s.pop, lo - 3);
    const end = Math.min(n, hi + 4);
    if (from >= end) return;
    const a0 = s.alive ? Math.min(1, s.spawn * 1.25) : Math.max(0, 1 - (s.dead / s.deadDur) * 0.7);
    let head = null;
    if (s.alive && from === 0) {
      head = {
        x: s.sx[0], y: s.sy[0], r: s.sr[0] * (1.07 + s.gulp * 0.1), ang: s.ang,
        look: s.player ? s.want : s.ai ? s.ai.want : s.ang, open: s.blinkT > 0 ? 0.12 : 1,
        tongue: s.tongueT > 0 ? Math.sin((1 - s.tongueT / 0.35) * Math.PI) : 0, fx: s.fx,
      };
    }
    drawBody(ctx, s.sx, s.sy, s.sr, end, from, s.r, s.skin, { a: a0, boost: s.alive && s.boost, shadow: quality > 1, head });
  }
  function drawEyes(c, x, y, r, a, look, open) {
    const ca = Math.cos(a), sa = Math.sin(a);
    // rosy cheeks, big round eyes set wide on top of the head, and two nostrils at the snout
    c.fillStyle = 'rgba(255,105,130,0.4)';
    for (let sd = -1; sd <= 1; sd += 2) {
      const cx = x + ca * r * 0.05 - sa * r * 0.7 * sd, cy = y + sa * r * 0.05 + ca * r * 0.7 * sd;
      c.beginPath(); c.ellipse(cx, cy, r * 0.2, r * 0.13, a, 0, TAU); c.fill();
    }
    c.fillStyle = 'rgba(30,45,30,0.45)';
    for (let sd = -1; sd <= 1; sd += 2) {
      c.beginPath(); c.arc(x + ca * r * 1.06 - sa * r * 0.2 * sd, y + sa * r * 1.06 + ca * r * 0.2 * sd, r * 0.065, 0, TAU); c.fill();
    }
    const er = r * 0.33, fwd = r * 0.34, side = r * 0.42;
    for (let sd = -1; sd <= 1; sd += 2) {
      const ex = x + ca * fwd - sa * side * sd, ey = y + sa * fwd + ca * side * sd;
      c.fillStyle = '#1e2b1f';
      c.beginPath(); c.ellipse(ex, ey, (er + r * 0.07) * Math.max(open, 0.3), er + r * 0.07, a, 0, TAU); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.ellipse(ex, ey, er * open, er, a, 0, TAU); c.fill();
      if (open > 0.5) {
        const px = ex + Math.cos(look) * er * 0.36, py = ey + Math.sin(look) * er * 0.36;
        c.fillStyle = '#1e2b1f'; c.beginPath(); c.arc(px, py, er * 0.58, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(px - er * 0.2, py - er * 0.22, er * 0.2, 0, TAU); c.fill();
      }
    }
  }
  // Name tags are rendered once into small bitmaps (name, outline and brain dots) and then just blitted: drawing
  // outlined text for every snake on every frame was one of the costliest things on the canvas.
  const LBL = new Map();
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => LBL.clear());
  function nameTag(o) {
    const key = `${TH.id}|${DPR}|${o.player ? 1 : 0}|${o.tier ? o.tier.lv : 0}|${o.name}`;
    let t = LBL.get(key);
    if (t) return t;
    if (LBL.size > 300) LBL.clear();
    const FS = 13.5, PAD = 4, font = `700 ${FS}px Fredoka, system-ui, sans-serif`;
    const c = document.createElement('canvas'), g = c.getContext('2d');
    g.font = font;
    const w = Math.ceil(Math.max(g.measureText(o.name).width, 36)) + PAD * 2, h = Math.ceil(FS * 1.3 + (o.tier ? 9 : 0)) + PAD * 2;
    c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR);
    g.scale(DPR, DPR);
    g.font = font; g.textAlign = 'center'; g.textBaseline = 'top'; g.lineJoin = 'round';
    g.lineWidth = 4.5; g.strokeStyle = TH.dark ? 'rgba(0,4,12,0.8)' : 'rgba(22,44,20,0.85)'; g.strokeText(o.name, w / 2, PAD);
    g.fillStyle = o.player ? '#ffffff' : o.tier.col; g.fillText(o.name, w / 2, PAD);
    if (o.tier) {
      const py = PAD + FS * 1.4;
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i < o.tier.lv ? o.tier.col : TH.dark ? 'rgba(255,255,255,0.2)' : 'rgba(22,44,20,0.3)';
        g.beginPath(); g.arc(w / 2 + (i - 2.5) * 5.5, py, 2, 0, TAU); g.fill();
      }
    }
    t = { c, w, h, pad: PAD };
    LBL.set(key, t);
    return t;
  }
  function drawNames(vb) {
    if (!prog.names) return;
    const s = cam.s;
    for (const o of snakes) {
      if (!o.alive || o.spawn < 0.4) continue;
      if (o.x < vb.x0 - 100 || o.x > vb.x1 + 100 || o.y < vb.y0 - 100 || o.y > vb.y1 + 100) continue;
      const t = nameTag(o);
      ctx.globalAlpha = Math.min(1, o.spawn);
      ctx.drawImage(t.c, o.x - t.w / 2 / s, o.y + o.r * 1.4 + (6 - t.pad) / s, t.w / s, t.h / s);
    }
    ctx.globalAlpha = 1;
  }
  function drawFx() {
    if (TH.dark) ctx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      const k = p.life / p.max; ctx.globalAlpha = Math.min(1, k * 1.6);
      const r = p.sz * (0.45 + 0.6 * k);
      ctx.drawImage(p.spr, p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const g of rings) {
      const k = 1 - g.life / g.max, e = 1 - Math.pow(1 - k, 3);
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.strokeStyle = TH.dark ? 'rgba(255,255,255,0.5)' : '#fffaee'; ctx.lineWidth = 3 + 9 * (1 - k);
      ctx.beginPath(); ctx.arc(g.x, g.y, g.r0 + (g.r1 - g.r0) * e, 0, TAU); ctx.stroke();
      ctx.strokeStyle = g.col; ctx.lineWidth = 1.5 + 5 * (1 - k);
      ctx.stroke();
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    for (const t of texts) {
      const k = t.life / t.max, pop = k > 0.85 ? easeOutBack((1 - k) / 0.15) : 1;
      ctx.globalAlpha = Math.min(1, k * 2);
      ctx.font = `700 ${(t.sz * pop) / cam.s}px Fredoka, system-ui, sans-serif`;
      ctx.lineWidth = 5 / cam.s; ctx.strokeStyle = TH.dark ? 'rgba(0,4,12,0.9)' : 'rgba(22,44,20,0.9)'; ctx.strokeText(t.txt, t.x, t.y);
      ctx.fillStyle = t.col; ctx.fillText(t.txt, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- minimap ---------- */
  const mini = $('mini'), mctx = mini.getContext('2d');
  let miniS = 120;
  function sizeMini() {
    miniS = mini.clientWidth || 120;
    const d = Math.min(2, window.devicePixelRatio || 1);
    mini.width = Math.round(miniS * d); mini.height = Math.round(miniS * d);
    mctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function drawMini() {
    const S = miniS, c = S / 2, k = (c - 9) / WR;
    mctx.clearRect(0, 0, S, S);
    // a little park map: pond, shore, lawn, with the arena's centre lines pencilled in
    const MC = { garden: ['#8fd0ea', '#9fd477', '#f2d898', 'rgba(30,70,20,0.16)'], abyss: ['#020b12', '#0e3343', '#46d7ff', 'rgba(150,230,255,0.12)'], neon: ['#05070f', '#0d1230', '#ff3d7f', 'rgba(255,255,255,0.08)'] }[TH.id];
    mctx.fillStyle = MC[0]; mctx.fillRect(0, 0, S, S);
    mctx.fillStyle = MC[1]; mctx.beginPath(); mctx.arc(c, c, c - 9, 0, TAU); mctx.fill();
    mctx.strokeStyle = MC[2]; mctx.lineWidth = 3; mctx.stroke();
    mctx.strokeStyle = MC[3]; mctx.lineWidth = 1;
    mctx.beginPath(); mctx.moveTo(c, 10); mctx.lineTo(c, S - 10); mctx.moveTo(10, c); mctx.lineTo(S - 10, c); mctx.stroke();
    mctx.beginPath(); mctx.arc(c, c, (c - 9) * 0.5, 0, TAU); mctx.stroke();
    // the biggest snakes are visible from anywhere
    const big = snakes.filter((o) => o.alive && !o.player).sort((a, b) => b.score - a.score).slice(0, 6);
    mctx.lineCap = 'round'; mctx.lineJoin = 'round';
    for (const o of big) {
      mctx.strokeStyle = TH.dark ? o.tier.col : shade(o.tier.col, -0.35); mctx.lineWidth = 2 + o.r * 0.05;
      mctx.beginPath();
      for (let i = 0; i < o.n; i += 8) { const x = c + o.sx[i] * k, y = c + o.sy[i] * k; if (i) mctx.lineTo(x, y); else mctx.moveTo(x, y); }
      mctx.stroke();
    }
    if (player && player.alive) {
      mctx.strokeStyle = TH.dark ? '#ffffff' : '#1e2b1f'; mctx.lineWidth = 2.4;
      mctx.beginPath();
      for (let i = 0; i < player.n; i += 6) { const x = c + player.sx[i] * k, y = c + player.sy[i] * k; if (i) mctx.lineTo(x, y); else mctx.moveTo(x, y); }
      mctx.stroke();
      const px = c + player.x * k, py = c + player.y * k;
      mctx.fillStyle = 'rgba(255,255,255,0.55)'; mctx.beginPath(); mctx.arc(px, py, 6 + 2 * Math.sin(time * 5), 0, TAU); mctx.fill();
      mctx.fillStyle = player.skin.c[0]; mctx.strokeStyle = '#1e2b1f'; mctx.lineWidth = 1.6;
      mctx.beginPath(); mctx.arc(px, py, 3.6, 0, TAU); mctx.fill(); mctx.stroke();
    }
  }

  /* ---------- HUD ---------- */
  const lenN = $('lenN'), lvChip = $('lvChip'), rankN = $('rankN'), xpBar = $('xpBar'), killN = $('killN');
  const lbList = $('lbList'), lbMe = $('lbMe'), pwsEl = $('pws'), edge = $('edge'), toasts = $('toasts'), feedEl = $('feed');
  const lbRows = [];
  for (let i = 0; i < 10; i++) {
    const li = document.createElement('li');
    li.innerHTML = '<span class="rk"></span><span class="pip"></span><span class="nm"></span><b class="sc"></b>';
    lbList.appendChild(li);
    lbRows.push({ li, rk: li.children[0], pip: li.children[1], nm: li.children[2], sc: li.children[3], key: '' });
  }
  let lbT = 0, miniT = 0, lastLen = -1, lastKills = -1;
  const pwEls = {};
  let hudLv = -1, hudXp = -1, hudEdge = '', hudDim = null;
  function hud(rdt) {
    lbT -= rdt; miniT -= rdt;
    if (miniT <= 0) { miniT = 0.12; drawMini(); }
    if (lbT <= 0) { lbT = 0.3; updateLB(); }
    if (!player) return;
    const L = Math.floor(player.score);
    if (L !== lastLen) { lastLen = L; lenN.textContent = fmt(L); }
    if (player.kills !== lastKills) { lastKills = player.kills; killN.textContent = player.kills; killN.parentElement.classList.remove('bump'); void killN.offsetWidth; killN.parentElement.classList.add('bump'); }
    const lv = levelOf(player.peak);
    if (lv > curLevel && state === 'play') {
      curLevel = lv;
      banner('Level up', `Level ${lv}`, rankName(lv), 'lvl');
      AU.level(); vibe(25);
      ring(player.x, player.y, player.r, player.r * 9, player.skin.c[0], 0.7);
      for (let i = 0; i < 24; i++) spark(player.x, player.y, player.skin.c[i % player.skin.c.length], rand(100, 320), rand(3, 6), rand(0.5, 0.9));
    }
    if (curLevel !== hudLv) { hudLv = curLevel; lvChip.textContent = `Lv ${curLevel}`; rankN.textContent = rankName(curLevel); }
    const a = lvlAt(curLevel), b = lvlAt(curLevel + 1);
    const xp = Math.round(clamp((player.peak - a) / (b - a), 0, 1) * 200) / 200;
    if (xp !== hudXp) { hudXp = xp; xpBar.style.transform = `scaleX(${xp})`; }
    // floating "+N" after a feeding run
    if (gainT > 0) { gainT -= rdt; if (gainT <= 0) { if (gainAcc >= 8 && player.alive) wtext(player.x, player.y - player.r * 2.4, `+${fmt(gainAcc)}`, '#fff', 17); gainAcc = 0; } }
    for (const k in POW) {
      let el = pwEls[k];
      if (pw[k] > 0 && state !== 'menu') {
        if (!el) {
          el = document.createElement('div'); el.className = 'pwc'; el.style.setProperty('--c', POW[k].col);
          el.innerHTML = `${powIcon(k)}<span>${POW[k].name}</span><i><em></em></i>`;
          pwsEl.appendChild(el); pwEls[k] = el;
        }
        el.querySelector('em').style.transform = `scaleX(${pw[k] / POW[k].dur})`;
        el.classList.toggle('low', pw[k] < 2.5);
      } else if (el) { el.remove(); delete pwEls[k]; }
    }
    const eo = player.alive ? clamp((Math.hypot(player.x, player.y) - (WR - 650)) / 500, 0, 1).toFixed(2) : '0.00';
    if (eo !== hudEdge) { hudEdge = eo; edge.style.opacity = eo; }
    const dim = player.score <= MIN_BOOST + 1 && pw.turbo <= 0;
    if (dim !== hudDim) { hudDim = dim; bBoost.classList.toggle('dim', dim); }
  }
  function updateLB() {
    const list = snakes.filter((s) => s.alive).sort((a, b) => b.score - a.score);
    for (let i = 0; i < lbRows.length; i++) {
      const row = lbRows[i], s = list[i];
      if (!s) { row.li.hidden = true; continue; }
      row.li.hidden = false;
      const key = `${s.id}|${Math.floor(s.score)}`;
      if (row.key === key) continue;
      row.key = key;
      row.rk.textContent = i + 1;
      row.pip.style.background = s.player ? s.skin.c[0] : s.tier.col;
      row.pip.textContent = s.player ? '' : s.tier.lv;
      row.nm.textContent = s.name;
      row.sc.textContent = fmt(s.score);
      row.li.classList.toggle('me', s.player);
    }
    if (player && player.alive) {
      const r = list.indexOf(player) + 1;
      if (r > 0 && r < bestRank) bestRank = r;
      lbMe.innerHTML = `Your rank <b>${r}</b> of ${list.length}`;
      lbMe.hidden = false;
    } else lbMe.hidden = true;
  }
  function toast(html, cls = '', ms = 2300) {
    const d = document.createElement('div');
    d.className = `toast ${cls}`; d.innerHTML = html;
    toasts.prepend(d);
    setTimeout(() => d.classList.add('out'), ms);
    setTimeout(() => d.remove(), ms + 450);
    while (toasts.children.length > 3) toasts.lastChild.remove();
  }
  function feed(html) {
    const d = document.createElement('div');
    d.className = 'fl'; d.innerHTML = html;
    feedEl.prepend(d);
    setTimeout(() => d.classList.add('out'), 4200);
    setTimeout(() => d.remove(), 4700);
    while (feedEl.children.length > 3) feedEl.lastChild.remove();
  }
  let banTimer = 0;
  function banner(kick, name, sub, cls) {
    const b = $('banner');
    $('banK').textContent = kick; $('banN').textContent = name; $('banR').textContent = sub;
    b.className = `banner ${cls}`; b.hidden = false;
    void b.offsetWidth; b.classList.add('show');
    clearTimeout(banTimer);
    banTimer = setTimeout(() => { b.classList.remove('show'); setTimeout(() => { if (!b.classList.contains('show')) b.hidden = true; }, 400); }, 1700);
  }
  function flash(kind) { const f = $('flash'); f.className = 'flash'; void f.offsetWidth; f.className = `flash ${kind}`; }

  /* ---------- menus ---------- */
  const menu = $('menu'), hudEl = $('hud'), pauseSheet = $('pauseSheet'), overSheet = $('overSheet');
  const nick = $('nick');
  nick.value = prog.name;
  nick.addEventListener('input', () => { prog.name = nick.value.trim().slice(0, 14); save(); });
  let viewSkin = prog.skin;
  function showSkin() {
    const sk = SKINS[viewSkin];
    $('sName').textContent = sk.n;
    $('sIdx').textContent = `${viewSkin + 1} / ${SKINS.length}`;
    const ok = unlocked(sk);
    $('sLock').hidden = ok;
    if (!ok) $('sReq').textContent = reqText(sk);
    if (ok && prog.skin !== viewSkin) { prog.skin = viewSkin; save(); }
  }
  $('sPrev').addEventListener('click', () => { viewSkin = (viewSkin + SKINS.length - 1) % SKINS.length; showSkin(); AU.init(); AU.click(); });
  $('sNext').addEventListener('click', () => { viewSkin = (viewSkin + 1) % SKINS.length; showSkin(); AU.init(); AU.click(); });
  const skinCv = $('skinCv'), sctx = skinCv.getContext('2d');
  const PV = { x: new Float32Array(28), y: new Float32Array(28), r: new Float32Array(28) };
  function drawSkinPreview() {
    const w = skinCv.clientWidth, h = skinCv.clientHeight;
    if (!w) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (skinCv.width !== Math.round(w * d)) { skinCv.width = Math.round(w * d); skinCv.height = Math.round(h * d); }
    sctx.setTransform(d, 0, 0, d, 0, 0);
    sctx.clearRect(0, 0, w, h);
    const sk = SKINS[viewSkin];
    const t = performance.now() / 1000, n = 28, r = Math.min(14, h * 0.18), sp = Math.min(r * 0.6, (w - r * 4) / n);
    const xs = PV.x, ys = PV.y, rs = PV.r;
    for (let i = 0; i < n; i++) {
      xs[i] = w * 0.5 + (n / 2 - i) * sp;
      ys[i] = h / 2 - 3 + Math.sin(t * 3.2 - i * 0.32) * h * 0.13 * (0.3 + i / n);
      const tl = n - 1 - i; rs[i] = r * (tl < 10 ? 0.45 + 0.55 * (tl / 10) : 1);
    }
    const a = Math.atan2(ys[0] - ys[1], xs[0] - xs[1]);
    drawBody(sctx, xs, ys, rs, n, 0, r, sk, {
      a: unlocked(sk) ? 1 : 0.35, boost: false, shadow: true,
      head: { x: xs[0], y: ys[0], r: r * 1.08, ang: a, look: a, open: (t % 4) < 0.14 ? 0.12 : 1, tongue: 0, fx: 0 },
    });
  }
  const modeBtns = [...document.querySelectorAll('#modes button')];
  function showMode() {
    modeBtns.forEach((b, i) => { b.classList.toggle('on', i === prog.mode); b.setAttribute('aria-checked', i === prog.mode); });
    $('mDesc').textContent = MODES[prog.mode].desc;
    const w = MODES[prog.mode].w, tot = w.reduce((a, b) => a + b, 0);
    $('mix').innerHTML = w.map((v, i) => `<i style="flex:${v};background:${TIERS[i].col}" title="${TIERS[i].name} ${Math.round((v / tot) * 100)}%"></i>`).join('');
  }
  modeBtns.forEach((b, i) => b.addEventListener('click', () => { prog.mode = i; save(); showMode(); AU.init(); AU.click(); }));
  // meet the bots
  const tiersEl = $('tiers');
  tiersEl.innerHTML = TIERS.map((t, i) => `<button type="button" class="tier" data-i="${i}" style="--c:${t.col}"><b>${t.lv}</b><span>${t.name}</span><i>${'<u></u>'.repeat(t.lv)}${'<s></s>'.repeat(6 - t.lv)}</i></button>`).join('');
  const tDesc = $('tDesc');
  const showTier = (i) => { const t = TIERS[i]; tDesc.innerHTML = `<b style="color:${t.col}">${t.name}</b> ${t.desc}`; tiersEl.querySelectorAll('.tier').forEach((el, j) => el.classList.toggle('on', j === i)); };
  tiersEl.querySelectorAll('.tier').forEach((el) => {
    const i = +el.dataset.i;
    el.addEventListener('mouseenter', () => showTier(i));
    el.addEventListener('focus', () => showTier(i));
    el.addEventListener('click', () => { showTier(i); AU.init(); AU.click(); });
  });
  function showStats() {
    $('stBest').textContent = fmt(prog.best);
    $('stKills').textContent = prog.bestKills;
    $('stLvl').textContent = prog.topLevel;
  }
  // settings toggles (menu and pause share them)
  const themeBtns = [...document.querySelectorAll('.themes button')];
  function syncThemes() {
    themeBtns.forEach((b) => { const on = +b.dataset.theme === prog.theme; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  }
  function setTheme(i) {
    prog.theme = i; save(); TH = THEMES[i];
    document.documentElement.dataset.theme = TH.id;
    const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', TH.meta);
    buildGround();
    for (const f of foods) f.spr = sprites(f.col);
    syncThemes();
  }
  themeBtns.forEach((b) => b.addEventListener('click', () => { setTheme(+b.dataset.theme); AU.init(); AU.click(); }));
  function syncToggles() { document.querySelectorAll('.tg').forEach((b) => b.setAttribute('aria-pressed', !!prog[b.dataset.set])); }
  document.querySelectorAll('.tg').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.set; prog[k] = !prog[k]; save(); syncToggles(); AU.init();
    if (k === 'sound') AU.setSound(prog.sound);
    if (k === 'music') AU.setMusic(prog.music);
    AU.click();
  }));

  function play() {
    if (state === 'play') return;
    AU.init(); AU.spawn();
    if ((MODES[prog.mode] || MODES[1]) !== worldMode) resetWorld();
    if (player && snakes.includes(player) && !player.alive) { /* the old body keeps bursting */ }
    menu.classList.add('out'); overSheet.hidden = true; pauseSheet.hidden = true;
    setTimeout(() => { if (state === 'play') menu.hidden = true; }, 450);
    hudEl.hidden = false; hudEl.classList.remove('gone');
    spawnPlayer();
    cam.x = state === 'menu' ? cam.x : player.x; cam.y = state === 'menu' ? cam.y : player.y;
    state = 'play';
    lastLen = -1; lastKills = -1;
    input.down = false;
    GS.level(1);
    if (!prog.played) {
      const h = $('hint'); h.hidden = false;
      $('hintA').textContent = input.touch ? 'Drag anywhere to steer' : 'Move your mouse to steer';
      $('hintB').textContent = input.touch ? 'Hold the bolt button to boost' : 'Hold click or Space to boost';
      setTimeout(() => h.classList.add('out'), 4200);
      setTimeout(() => { h.hidden = true; h.classList.remove('out'); }, 4800);
      prog.played = true; save();
    }
  }
  function pause() {
    if (state !== 'play') return;
    state = 'paused'; AU.boost(false); input.down = false;
    $('pStats').innerHTML = `<div><small>Length</small><b>${fmt(player.score)}</b></div><div><small>Kills</small><b>${player.kills}</b></div><div><small>Level</small><b>${curLevel}</b></div>`;
    pauseSheet.hidden = false;
  }
  function resume() { if (state !== 'paused') return; pauseSheet.hidden = true; state = 'play'; last = performance.now(); }
  function showOver() {
    overShown = true;
    const p = player;
    const alive = time - startT;
    const finalLen = Math.floor(p.score);
    const isBest = p.peak > prog.best;
    GS.score(Math.floor(p.peak));
    const before = SKINS.filter(unlocked).length;
    prog.games++;
    prog.totalKills += p.kills;
    if (isBest) prog.best = Math.floor(p.peak);
    if (p.kills > prog.bestKills) prog.bestKills = p.kills;
    if (curLevel > prog.topLevel) prog.topLevel = curLevel;
    save();
    const newSkins = SKINS.filter(unlocked).length - before;
    $('oCause').textContent = p.causeTxt;
    // the killer's colour fills the pill and the text stays dark, which reads in every theme (all tier colours are light)
    const oc = $('oCause'); oc.style.background = p.causeCol; oc.style.color = '#10180f'; oc.style.boxShadow = `0 2px 0 ${shade(p.causeCol, -0.35)}`;
    $('oTitle').textContent = isBest ? 'New record!' : pick(['Eaten!', 'Splat!', 'So close!', 'Game over']);
    $('oLen').textContent = fmt(finalLen);
    $('oNew').hidden = !isBest;
    const m = Math.floor(alive / 60), s = Math.floor(alive % 60);
    $('oKills').textContent = p.kills;
    $('oRank').textContent = bestRank < 99 ? `#${bestRank}` : '–';
    $('oTime').textContent = `${m}:${String(s).padStart(2, '0')}`;
    $('oLvl').textContent = curLevel;
    $('oPeak').textContent = `Peak length ${fmt(p.peak)} · ${rankName(curLevel)}`;
    const un = $('oUnlock');
    if (newSkins > 0) { un.hidden = false; un.innerHTML = `New skin${newSkins > 1 ? 's' : ''} unlocked! Pick ${newSkins > 1 ? 'them' : 'it'} in the menu.`; } else un.hidden = true;
    overSheet.hidden = false;
    showStats();
  }
  function toMenu() {
    state = 'menu';
    overSheet.hidden = true; pauseSheet.hidden = true;
    hudEl.hidden = true;
    menu.hidden = false; void menu.offsetWidth; menu.classList.remove('out');
    if (player && player.alive) killSnake(player, null, 'quit');
    state = 'menu';
    AU.boost(false);
    attract = null; attractT = 0;
    showStats();
  }
  $('bPlay').addEventListener('click', play);
  $('bAgain').addEventListener('click', play);
  $('bMenu').addEventListener('click', () => { AU.click(); toMenu(); });
  $('bPause').addEventListener('click', () => { AU.click(); pause(); });
  $('bResume').addEventListener('click', () => { AU.click(); resume(); });
  $('bLeave').addEventListener('click', () => { AU.click(); toMenu(); });

  /* ---------- main loop ---------- */
  let last = performance.now();
  const ft = []; let qCheck = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let rdt = (now - last) / 1000; last = now;
    if (rdt > 0.1) rdt = 0.1;
    if (rdt <= 0) return;
    // drop quality on devices that can't keep up
    ft.push(rdt); if (ft.length > 90) ft.shift();
    qCheck += rdt;
    if (qCheck > 3 && ft.length >= 90 && quality > 0) {
      const avg = ft.reduce((a, b) => a + b, 0) / ft.length;
      if (avg > 0.026) { quality--; resize(); ft.length = 0; }
      qCheck = 0;
    }
    if (slowT > 0) slowT -= rdt;
    ts += ((slowT > 0 ? slowK : 1) - ts) * damp(slowT > 0 ? 14 : 3.5, rdt);
    if (state !== 'paused') {
      const dt = Math.min(rdt, 1 / 30) * ts;
      if (dt > 1 / 50) { step(dt / 2); step(dt / 2); } else step(dt);
      updateFx(dt);
    }
    if (state === 'dead') {
      deathT += rdt;
      if (deathT > 1.6 && !overShown) showOver();
    }
    updateCam(rdt);
    render();
    hud(rdt);
    if (state === 'menu') drawSkinPreview();
  }

  addEventListener('resize', resize);
  resize();
  resetWorld();
  setTheme(prog.theme); showSkin(); showMode(); showStats(); syncToggles(); showTier(2);
  if (matchMedia('(pointer: coarse)').matches) { $('keysTxt').textContent = 'Drag anywhere to steer · Hold the bolt to boost'; }
  // the first touch or click anywhere wakes the audio
  addEventListener('pointerdown', () => AU.init(), { once: true });
  requestAnimationFrame((t) => { last = t; frame(t); });
})();
