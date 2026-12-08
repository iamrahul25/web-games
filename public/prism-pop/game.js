(() => {
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const N = 8;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const now = () => performance.now() / 1000;

  // ---------- palette ----------
  const COLORS = ['#ff4d5e', '#ff9a2e', '#ffd23a', '#3ddc6f', '#22c9f0', '#4a6cff', '#b25cff', '#ff5cc8'];
  const GEMS = [{ name: 'diamond', color: '#22c9f0' }, { name: 'heart', color: '#ff5cc8' }, { name: 'star', color: '#ffd23a' }];
  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (c, t, k) => { const a = hx(c), b = hx(t); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const rgba = (c, a) => { const [r, g, b] = hx(c); return `rgba(${r},${g},${b},${a})`; };

  // ---------- pieces ----------
  const P = (s) => { const rows = s.split('/'); const out = []; rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === '#') out.push([y, x]); })); return out; };
  // [cells, size class 0 small / 1 medium / 2 big]
  const SHAPES = [
    [P('#'), 0], [P('##'), 0], [P('#/#'), 0], [P('###'), 0], [P('#/#/#'), 0],
    [P('##/#.'), 0], [P('##/.#'), 0], [P('#./##'), 0], [P('.#/##'), 0],
    [P('####'), 1], [P('#/#/#/#'), 1], [P('##/##'), 1],
    [P('###/#..'), 1], [P('###/..#'), 1], [P('#../###'), 1], [P('..#/###'), 1],
    [P('##/#./#.'), 1], [P('##/.#/.#'), 1], [P('#./#./##'), 1], [P('.#/.#/##'), 1],
    [P('###/.#.'), 1], [P('.#./###'), 1], [P('#./##/#.'), 1], [P('.#/##/.#'), 1],
    [P('##./.##'), 1], [P('.##/##.'), 1], [P('#./##/.#'), 1], [P('.#/##/#.'), 1],
    [P('#####'), 2], [P('#/#/#/#/#'), 2], [P('###/###'), 2], [P('##/##/##'), 2], [P('###/###/###'), 2],
    [P('###/#../#..'), 2], [P('###/..#/..#'), 2], [P('#../#../###'), 2], [P('..#/..#/###'), 2],
  ].map(([cells, k]) => { const h = Math.max(...cells.map((c) => c[0])) + 1, w = Math.max(...cells.map((c) => c[1])) + 1; return { cells, k, w, h }; });

  // ---------- storage ----------
  const KEY = 'prism-pop-v1';
  let prog = { best: 0, level: 1, done: {}, sound: true, music: true, save: null };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* ignore */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch { /* ignore */ }
  prog.done = prog.done || {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch { /* ignore */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch { return false; } };

  // ---------- audio ----------
  let ac = null, master = null, musBus = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.85;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4;
        const rev = ac.createConvolver(); rev.buffer = impulse(ac, 1.6);
        const wet = ac.createGain(); wet.gain.value = 0.18;
        master.connect(comp); master.connect(rev); rev.connect(wet).connect(comp); comp.connect(ac.destination);
        musBus = ac.createGain(); musBus.gain.value = prog.music && prog.sound ? 0.5 : 0; musBus.connect(master);
      } catch { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function impulse(a, d) { const len = a.sampleRate * d, b = a.createBuffer(2, len, a.sampleRate); for (let c = 0; c < 2; c++) { const ch = b.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); } return b; }
  function tone(f, d = 0.25, type = 'sine', g = 0.1, when = 0, slide, dest) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(dest || master); o.start(t); o.stop(t + d + 0.05);
  }
  let nb = null;
  function noise(d = 0.15, g = 0.05, freq = 3000, when = 0, type = 'bandpass', q = 0.8, dest) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    if (!nb) { nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const ch = nb.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nb; f.type = type; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(dest || master); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760];
  const SFX = {
    click: () => tone(660, 0.07, 'triangle', 0.06, 0, 880),
    pick: () => { tone(520, 0.08, 'sine', 0.08, 0, 780); noise(0.04, 0.02, 6000); },
    drop: (n) => { tone(180 - n * 6, 0.12, 'sine', 0.16, 0, 90); tone(880 + n * 30, 0.06, 'triangle', 0.04); noise(0.07, 0.06, 1800, 0, 'lowpass', 1); },
    back: () => tone(420, 0.12, 'sine', 0.05, 0, 300),
    clear: (lines, combo) => {
      const b = Math.min(combo, 6);
      for (let i = 0; i < 3 + lines; i++) tone(SCALE[Math.min(b + i * 2, SCALE.length - 1)], 0.35, 'triangle', 0.08, i * 0.05);
      tone(SCALE[Math.min(b + 8, SCALE.length - 1)] * 2, 0.6, 'sine', 0.04, 0.2);
      noise(0.5, 0.08, 7000, 0, 'highpass', 0.5); tone(90, 0.3, 'sine', 0.18, 0, 45);
    },
    gem: (i) => { tone(1568 + i * 120, 0.18, 'sine', 0.06); tone(2349 + i * 160, 0.25, 'sine', 0.03, 0.04); },
    allClear: () => { [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.5, 'triangle', 0.08, i * 0.07)); noise(1, 0.05, 9000, 0.3, 'highpass'); },
    best: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.4, 'square', 0.03, i * 0.09)); },
    over: () => { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, i * 0.18)); noise(0.6, 0.03, 400, 0, 'lowpass'); },
    gray: () => noise(0.06, 0.03, 900, 0, 'lowpass'),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, i * 0.1)); [1047, 1319, 1568].forEach((f) => tone(f, 1, 'sine', 0.05, 0.45)); noise(0.9, 0.04, 8000, 0.45, 'highpass'); },
    tray: () => { [0, 1, 2].forEach((i) => tone(700 + i * 140, 0.09, 'sine', 0.04, i * 0.06)); },
    star: (i) => tone([1047, 1319, 1568][i], 0.45, 'triangle', 0.08),
  };
  // Dreamy loop: pad chords plus a soft plucked arpeggio.
  const MUS = { step: 0, next: 0 };
  const PROG = [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [130.81, 196, 261.63, 329.63], [196, 246.94, 293.66, 392]];
  setInterval(() => {
    if (!ac || !prog.music || !prog.sound || !musBus) return;
    const spb = 60 / 88 / 2;
    if (MUS.next < ac.currentTime) MUS.next = ac.currentTime + 0.05;
    while (MUS.next < ac.currentTime + 0.3) {
      const s = MUS.step, bar = Math.floor(s / 8) % 4, beat = s % 8, ch = PROG[bar], w = MUS.next - ac.currentTime;
      if (beat === 0) ch.forEach((f) => tone(f, spb * 8.5, 'sine', 0.018, w, null, musBus));
      if (beat === 0 || beat === 5) tone(ch[0] / 2, 0.6, 'triangle', 0.07, w, null, musBus);
      const arp = [0, 1, 2, 3, 2, 3, 1, 2];
      if ((s * 7) % 11 !== 3) tone(ch[arp[beat]] * 2, 0.35, 'triangle', 0.025, w, null, musBus);
      MUS.step++; MUS.next += spb;
    }
  }, 100);
  const setMusic = () => { if (musBus) musBus.gain.setTargetAtTime(prog.music && prog.sound ? 0.5 : 0, ac.currentTime, 0.3); };
  const buzz = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch { /* ignore */ } };

  // ---------- adventure levels ----------
  const PATTERNS = [
    '........|........|..####..|.######.|.######.|..####..|........|........',
    '.##..##.|########|########|.######.|..####..|...##...|........|........',
    '#......#|.#....#.|..#..#..|...##...|...##...|..#..#..|.#....#.|#......#',
    '########|#......#|#.####.#|#.#..#.#|#.#..#.#|#.####.#|#......#|.#######',
    '...##...|..####..|.######.|########|........|.######.|..####..|...##...',
    '#.#.#.#.|.#.#.#.#|#.#.#.#.|.#.#.#.#|#.#.#.#.|.#.#.#.#|#.#.#.#.|........',
    '..####..|.#....#.|#.#..#.#|#......#|#.#..#.#|#..##..#|.#....#.|..####..',
    '........|##....##|###..###|.######.|..####..|.######.|###..###|##....##',
    '####....|####....|####....|####....|....###.|....###.|....###.|........',
    '.######.|.######.|..####..|...##...|...##...|..####..|.######.|........',
    '#..##..#|#..##..#|########|...##...|...##...|########|#..##..#|#..##...',
    '.#....#.|###..###|.#....#.|........|..####..|..#..#..|..#..#..|..####..',
  ];
  function srand(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const LEVELS = 40;
  function makeLevel(n) {
    const r = srand(n * 9973 + 17);
    const pat = PATTERNS[(n - 1) % PATTERNS.length].split('|');
    const keep = clamp(0.55 + n * 0.012, 0.55, 1);
    const grid = [...Array(N)].map(() => Array(N).fill(null));
    const base = Math.floor(r() * COLORS.length);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (pat[y][x] === '#' && r() < keep) grid[y][x] = { c: (base + ((x + y) % 3 === 0 ? 1 : 0) + (y > 3 ? 2 : 0)) % COLORS.length, gem: -1 };
    }
    // Never start with a full row or column.
    for (let i = 0; i < N; i++) {
      if (grid[i].every(Boolean)) grid[i][Math.floor(r() * N)] = null;
      if (grid.every((row) => row[i])) grid[Math.floor(r() * N)][i] = null;
    }
    const filled = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (grid[y][x]) filled.push([y, x]);
    for (let i = filled.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [filled[i], filled[j]] = [filled[j], filled[i]]; }
    const types = n < 6 ? 1 : n < 16 ? 2 : 3;
    const gemCount = clamp(Math.round(3 + n * 0.35), 3, Math.min(18, filled.length));
    const goals = Array(3).fill(0);
    for (let i = 0; i < gemCount; i++) { const [y, x] = filled[i]; const t = i % types; grid[y][x] = { c: -1, gem: t }; goals[t]++; }
    return { grid, goals, mercy: clamp(0.5 - n * 0.009, 0.14, 0.5), big: clamp(n / 40, 0, 0.9) };
  }

  // ---------- state ----------
  let mode = 'home', grid = null, tray = [null, null, null], score = 0, shownScore = 0, combo = 0, miss = 0, over = false, lvl = 1, goals = null, goalLeft = null, goalShown = null, placed = 0;
  let paused = false, newBest = false, bestAtStart = 0;
  let parts = [], dying = [], beams = [], texts = [], flyers = [], timers = [], shake = 0, flash = 0, glow = 0, grayFrom = -1;
  let drag = null;
  let tNow = now();
  const later = (d, fn) => timers.push({ at: tNow + d, fn });

  // ---------- layout ----------
  let VW = 0, VH = 0, dpr = 1, L = null, sprites = {}, boardBg = null, bgCache = null;
  function layout() {
    VW = innerWidth; VH = innerHeight; dpr = Math.min(2.5, devicePixelRatio || 1);
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    const top = 118 + (mode === 'adventure' ? 22 : 0) + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0);
    const trayH = Math.min(170, Math.max(110, VH * 0.17));
    const avail = VH - top - trayH - 34;
    const B = Math.floor(Math.min(VW - 24, avail, 500));
    const cell = B / N;
    const x0 = Math.round((VW - B) / 2), y0 = Math.round(top + Math.max(0, (avail - B) * 0.4));
    const ty = y0 + B + 18 + trayH / 2;
    const slotW = Math.min(B / 3, (VW - 20) / 3);
    const tc = Math.min(cell * 0.58, (slotW * 0.86) / 5, (trayH * 0.86) / 5);
    L = { B, cell, x0, y0, ty, slotW, tc, trayH };
    sprites = {};
    buildBoardBg(); buildBg();
  }
  addEventListener('resize', layout);
  const slotX = (i) => VW / 2 + (i - 1) * L.slotW;

  // Block sprite: glossy beveled jewel square.
  function sprite(color, size, kind) {
    const key = color + '|' + Math.round(size * dpr) + '|' + (kind || '');
    if (sprites[key]) return sprites[key];
    const px = Math.max(4, Math.round(size * dpr)), c = document.createElement('canvas');
    c.width = c.height = px;
    const g = c.getContext('2d'); g.scale(px / 100, px / 100);
    const col = kind === 'gray' ? '#5d6382' : color;
    const lt = mix(col, '#ffffff', 0.45), dk = mix(col, '#000000', 0.38), md = mix(col, '#000000', 0.12);
    const R = 16;
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    rr(3, 3, 94, 94, R); g.fillStyle = dk; g.fill();
    rr(3, 3, 94, 90, R); const gr = g.createLinearGradient(0, 3, 0, 93); gr.addColorStop(0, lt); gr.addColorStop(0.5, col); gr.addColorStop(1, md); g.fillStyle = gr; g.fill();
    // bevels
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(10, 10); g.lineTo(90, 10); g.lineTo(78, 22); g.lineTo(22, 22); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(10, 10); g.lineTo(22, 22); g.lineTo(22, 74); g.lineTo(10, 84); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.16)'; g.beginPath(); g.moveTo(90, 10); g.lineTo(90, 84); g.lineTo(78, 74); g.lineTo(78, 22); g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,.24)'; g.beginPath(); g.moveTo(10, 84); g.lineTo(90, 84); g.lineTo(78, 74); g.lineTo(22, 74); g.closePath(); g.fill();
    // face
    rr(22, 22, 56, 52, 8); const fg = g.createLinearGradient(0, 22, 0, 74); fg.addColorStop(0, mix(col, '#ffffff', 0.25)); fg.addColorStop(1, col); g.fillStyle = fg; g.fill();
    // gloss
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(32, 30, 10, 5, -0.5, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(25, 25, 2.6, 0, 7); g.fill();
    rr(3, 3, 94, 94, R); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.stroke();
    if (kind === 'diamond' || kind === 'heart' || kind === 'star') gemIcon(g, kind);
    sprites[key] = c;
    return c;
  }
  function gemIcon(g, kind) {
    g.save(); g.translate(50, 48);
    g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 6; g.shadowOffsetY = 3;
    g.lineJoin = 'round'; g.lineWidth = 3.5; g.strokeStyle = '#1b1f5e';
    if (kind === 'diamond') {
      g.beginPath(); g.moveTo(-22, -8); g.lineTo(-12, -20); g.lineTo(12, -20); g.lineTo(22, -8); g.lineTo(0, 22); g.closePath();
      g.fillStyle = '#e9fbff'; g.fill(); g.shadowColor = 'transparent'; g.stroke();
      g.fillStyle = '#9fe9ff'; g.beginPath(); g.moveTo(-22, -8); g.lineTo(22, -8); g.lineTo(0, 22); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(27,31,94,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-22, -8); g.lineTo(22, -8); g.moveTo(-12, -20); g.lineTo(-6, -8); g.lineTo(0, 22); g.lineTo(6, -8); g.lineTo(12, -20); g.stroke();
    } else if (kind === 'heart') {
      g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-28, 2, -22, -22, 0, -10); g.bezierCurveTo(22, -22, 28, 2, 0, 20); g.closePath();
      g.fillStyle = '#fff0fa'; g.fill(); g.shadowColor = 'transparent'; g.stroke();
      g.fillStyle = '#ff9ee0'; g.beginPath(); g.moveTo(0, 16); g.bezierCurveTo(-20, 4, -14, -6, 0, 0); g.bezierCurveTo(14, -6, 20, 4, 0, 16); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-9, -9, 4, 2.5, -0.6, 0, 7); g.fill();
    } else {
      g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 10 : 23; g.lineTo(Math.cos(a) * r, Math.sin(a) * r + 2); } g.closePath();
      g.fillStyle = '#fffbe0'; g.fill(); g.shadowColor = 'transparent'; g.stroke();
      g.fillStyle = '#ffe37a'; g.beginPath(); g.arc(0, 4, 8, 0, 7); g.fill();
    }
    g.restore();
  }
  const cellSprite = (cl, size) => cl.gem >= 0 ? sprite(GEMS[cl.gem].color, size, GEMS[cl.gem].name) : sprite(COLORS[cl.c], size);
  const gemURL = (t) => { const c = document.createElement('canvas'); c.width = c.height = 80; const g = c.getContext('2d'); g.scale(0.8, 0.8); gemIcon(g, GEMS[t].name); return c.toDataURL(); };

  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); const g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; }
  function buildBoardBg() {
    const { B, cell } = L, pad = 10;
    const [c, g] = mk(B + pad * 2, B + pad * 2);
    g.translate(pad, pad);
    g.beginPath(); g.roundRect(-8, -8, B + 16, B + 16, 18);
    const fr = g.createLinearGradient(0, -8, 0, B + 8); fr.addColorStop(0, '#3a43b8'); fr.addColorStop(1, '#20257a');
    g.fillStyle = fr; g.fill();
    g.strokeStyle = 'rgba(160,175,255,.5)'; g.lineWidth = 2; g.stroke();
    g.beginPath(); g.roundRect(-2, -2, B + 4, B + 4, 12); g.fillStyle = '#10133f'; g.fill();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const px = x * cell + 2, py = y * cell + 2, s = cell - 4;
      g.beginPath(); g.roundRect(px, py, s, s, s * 0.16);
      const cg = g.createLinearGradient(0, py, 0, py + s); cg.addColorStop(0, '#171b52'); cg.addColorStop(1, '#1e2363');
      g.fillStyle = cg; g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(px + s * 0.15, py + s - 3, s * 0.7, 1.5);
    }
    boardBg = { c, pad };
  }
  function buildBg() {
    const [c, g] = mk(VW, VH);
    const bg = g.createLinearGradient(0, 0, 0, VH); bg.addColorStop(0, '#1a1f6b'); bg.addColorStop(0.55, '#0f1240'); bg.addColorStop(1, '#090b26');
    g.fillStyle = bg; g.fillRect(0, 0, VW, VH);
    const blobs = [[0.15, 0.15, '#ff5cc8'], [0.9, 0.3, '#22c9f0'], [0.2, 0.85, '#4a6cff'], [0.85, 0.9, '#b25cff']];
    for (const [x, y, col] of blobs) { const r = Math.max(VW, VH) * 0.45; const rg = g.createRadialGradient(x * VW, y * VH, 0, x * VW, y * VH, r); rg.addColorStop(0, rgba(col, 0.16)); rg.addColorStop(1, rgba(col, 0)); g.fillStyle = rg; g.fillRect(0, 0, VW, VH); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${rnd(0.05, 0.35)})`; g.beginPath(); g.arc(rnd(0, VW), rnd(0, VH), rnd(0.5, 1.6), 0, 7); g.fill(); }
    bgCache = c;
  }

  // ---------- floating background cubes ----------
  const floaters = [...Array(14)].map(() => ({ x: Math.random(), y: Math.random(), s: rnd(14, 34), v: rnd(0.008, 0.025), r: rnd(0, 6), vr: rnd(-0.4, 0.4), c: COLORS[(Math.random() * 8) | 0], a: rnd(0.08, 0.2) }));

  // ---------- rules ----------
  const fits = (sh, r, c) => sh.cells.every(([y, x]) => { const yy = r + y, xx = c + x; return yy >= 0 && yy < N && xx >= 0 && xx < N && !grid[yy][xx]; });
  function anyFit(sh) { for (let r = 0; r <= N - sh.h; r++) for (let c = 0; c <= N - sh.w; c++) if (fits(sh, r, c)) return true; return false; }
  function linesIf(sh, r, c) {
    const occ = (y, x) => !!grid[y][x] || sh.cells.some(([a, b]) => a + r === y && b + c === x);
    const rows = [], cols = [];
    for (let i = 0; i < N; i++) { let fr = true, fc = true; for (let j = 0; j < N; j++) { if (!occ(i, j)) fr = false; if (!occ(j, i)) fc = false; } if (fr) rows.push(i); if (fc) cols.push(i); }
    return { rows, cols };
  }
  function difficulty() {
    if (mode === 'adventure') return { mercy: LV.mercy, big: LV.big };
    const d = clamp(score / 8000, 0, 1);
    return { mercy: 0.42 - 0.3 * d, big: d };
  }
  let LV = null;
  function randomShape(big) {
    const w = SHAPES.map((s) => (s.k === 0 ? 3 - 1.8 * big : s.k === 1 ? 3 : 0.7 + 2.3 * big));
    let t = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < SHAPES.length; i++) { t -= w[i]; if (t <= 0) return SHAPES[i]; }
    return SHAPES[0];
  }
  function helpfulShape() {
    let best = null, bl = 0;
    const order = SHAPES.map((s, i) => i).sort(() => Math.random() - 0.5);
    for (const i of order) {
      const sh = SHAPES[i];
      for (let r = 0; r <= N - sh.h; r++) for (let c = 0; c <= N - sh.w; c++) {
        if (!fits(sh, r, c)) continue;
        const l = linesIf(sh, r, c); const n = l.rows.length + l.cols.length;
        if (n > bl) { bl = n; best = sh; }
      }
    }
    return best;
  }
  function newTray() {
    const { mercy, big } = difficulty();
    let pick = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const t = [0, 1, 2].map(() => (Math.random() < mercy ? helpfulShape() : null) || randomShape(big));
      if (t.some(anyFit) || attempt === 39) { pick = t; if (t.filter(anyFit).length >= 2 || attempt > 20) break; }
    }
    const cols = [...COLORS.keys()].sort(() => Math.random() - 0.5);
    tray = pick.map((sh, i) => ({ sh, c: cols[i], x: slotX(i) + VW * 0.6, y: L.ty, s: 0.5, vx: 0, vy: 0, at: tNow + i * 0.07, home: i }));
    later(0.05, SFX.tray);
  }

  function place(pc, r, c) {
    const cells = pc.sh.cells.map(([y, x]) => [y + r, x + c]);
    for (const [y, x] of cells) grid[y][x] = { c: pc.c, gem: -1, born: tNow };
    tray[pc.home] = null;
    placed++;
    score += cells.length;
    SFX.drop(cells.length); buzz(12);
    const cx = (c + pc.sh.w / 2) * L.cell + L.x0, cy = (r + pc.sh.h / 2) * L.cell + L.y0;
    for (const [y, x] of cells) sparkle(L.x0 + (x + 0.5) * L.cell, L.y0 + (y + 0.5) * L.cell, 3, COLORS[pc.c]);
    // clears
    const rows = [], cols = [];
    for (let i = 0; i < N; i++) { if (grid[i].every(Boolean)) rows.push(i); if (grid.every((row) => row[i])) cols.push(i); }
    const lines = rows.length + cols.length;
    if (lines) {
      combo++; miss = 0;
      const set = new Map();
      for (const y of rows) for (let x = 0; x < N; x++) set.set(y * N + x, [y, x]);
      for (const x of cols) for (let y = 0; y < N; y++) set.set(y * N + x, [y, x]);
      const pr = r + pc.sh.h / 2, pcl = c + pc.sh.w / 2;
      let gemI = 0;
      for (const [y, x] of set.values()) {
        const cl = grid[y][x];
        const d = Math.hypot(y + 0.5 - pr, x + 0.5 - pcl);
        dying.push({ y, x, cl, at: tNow + 0.04 + d * 0.035 });
        if (cl.gem >= 0 && goalLeft) {
          const t = cl.gem, k = gemI++;
          if (goalLeft[t] > 0) { goalLeft[t]--; later(0.05 + d * 0.035, () => gemFly(t, L.x0 + (x + 0.5) * L.cell, L.y0 + (y + 0.5) * L.cell, k)); }
        }
        grid[y][x] = null;
      }
      for (const y of rows) beams.push({ row: y, at: tNow });
      for (const x of cols) beams.push({ col: x, at: tNow });
      const lineScore = [0, 10, 30, 60, 100, 150, 210, 280][Math.min(lines, 7)] * 8;
      const gain = Math.round(lineScore * (1 + (combo - 1) * 0.5));
      score += gain;
      const allClear = grid.every((row) => row.every((cl) => !cl));
      if (allClear) score += 300;
      SFX.clear(lines, combo); buzz(lines > 1 ? [20, 30, 30] : 25);
      shake = Math.min(14, 2 + lines * 3 + combo);
      flash = Math.min(0.45, 0.12 * lines);
      glow = 1;
      const words = ['', 'Good!', 'Great!', 'Excellent!', 'Amazing!', 'Unbelievable!', 'Prismatic!'];
      const wi = Math.min(words.length - 1, Math.max(lines, combo >= 3 ? Math.min(lines + 1, 5) : lines));
      if (lines >= 2 || combo >= 2) bigText(words[wi], combo >= 2 ? `Combo ${combo}` : '', wi);
      text(cx, cy - L.cell * 0.4, '+' + gain, '#fff', 30 + lines * 4);
      if (allClear) later(0.45, () => { bigText('All Clear!', '+300', 6); SFX.allClear(); confetti(120); rainbow(); });
    } else {
      miss++;
      if (miss >= 3) combo = 0;
      text(cx, cy - L.cell * 0.3, '+' + cells.length, 'rgba(255,255,255,.85)', 20);
    }
    if (score > prog.best && mode === 'classic') {
      if (!newBest && bestAtStart > 0) { newBest = true; later(0.6, () => { banner('New Best!', ''); SFX.best(); confetti(60); }); }
      prog.best = score; $('bestNum').textContent = score;
    }
    if (tray.every((t) => !t)) later(0.25, () => { newTray(); afterTurn(); });
    else afterTurn();
  }

  function afterTurn() {
    if (mode === 'adventure' && goalLeft.every((g) => g <= 0)) { over = true; later(1.4, winLevel); saveGame(); return; }
    const left = tray.filter(Boolean);
    if (left.length && !left.some((t) => anyFit(t.sh))) { over = true; later(0.6, gameOver); }
    saveGame();
  }

  function saveGame() {
    if (mode !== 'classic') { store(); return; }
    prog.save = over ? null : { grid: grid.map((r) => r.map((c) => (c ? c.c : -1))), tray: tray.map((t) => (t ? [SHAPES.indexOf(t.sh), t.c] : null)), score, combo, miss };
    store();
  }

  // ---------- effects ----------
  function sparkle(x, y, n, col) { for (let i = 0; i < n; i++) { const a = rnd(0, 7), v = rnd(30, 110); parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.25, 0.5), s: rnd(1.5, 3), c: col }); } }
  function shatter(x, y, col) {
    const s = L.cell;
    for (let i = 0; i < 7; i++) { const a = rnd(0, 7), v = rnd(80, 300); parts.push({ k: 'shard', x: x + rnd(-s * 0.3, s * 0.3), y: y + rnd(-s * 0.3, s * 0.3), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0, max: rnd(0.5, 0.9), s: rnd(s * 0.1, s * 0.2), c: col, r: rnd(0, 6), vr: rnd(-12, 12) }); }
    for (let i = 0; i < 3; i++) parts.push({ k: 'star', x, y, vx: rnd(-90, 90), vy: rnd(-160, -40), life: 0, max: rnd(0.5, 0.8), s: rnd(3, 6), c: '#fff', r: 0, vr: rnd(-6, 6) });
  }
  function confetti(n) { for (let i = 0; i < n; i++) parts.push({ k: 'conf', x: rnd(0, VW), y: rnd(-100, -10), vx: rnd(-40, 40), vy: rnd(140, 280), life: 0, max: rnd(2.2, 3.5), s: rnd(6, 11), c: COLORS[i % 8], r: rnd(0, 6), vr: rnd(-8, 8) }); }
  function rainbow() { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) later((x + y) * 0.03, () => parts.push({ k: 'tile', x: L.x0 + (x + 0.5) * L.cell, y: L.y0 + (y + 0.5) * L.cell, life: 0, max: 0.5, c: COLORS[(x + y) % 8] })); }
  function text(x, y, s, c, size) { texts.push({ x, y, s, c, size, at: tNow, max: 1 }); }
  let big = null;
  function bigText(s, sub, tier) { big = { s, sub, tier, at: tNow }; }
  function gemFly(t, x, y, k) {
    const el = [...document.querySelectorAll('.goal')].find((d) => +d.dataset.t === t);
    if (!el) return;
    const r = el.querySelector('img').getBoundingClientRect();
    flyers.push({ t, x0: x, y0: y, tx: r.left + r.width / 2, ty: r.top + r.height / 2, at: tNow + k * 0.05, cx: x + rnd(-80, 80), cy: Math.min(y, r.top) - 60 });
  }
  function banner(t, sub, img) {
    const b = $('banner'); $('banText').textContent = t;
    $('banSub').innerHTML = sub || '';
    if (img) $('banSub').prepend(img);
    b.classList.remove('out'); b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(banner.h); banner.h = setTimeout(() => { b.classList.add('out'); setTimeout(() => (b.hidden = true), 350); }, 1500);
  }

  // ---------- flow ----------
  function startClassic(resume) {
    mode = 'classic'; over = false; paused = false; newBest = false;
    showGame();
    grid = [...Array(N)].map(() => Array(N).fill(null));
    score = 0; combo = 0; miss = 0; placed = 0; goalLeft = null;
    const sv = prog.save;
    if (resume && sv) {
      sv.grid.forEach((row, y) => row.forEach((c, x) => { if (c >= 0) grid[y][x] = { c, gem: -1, born: tNow + (x + y) * 0.02 }; }));
      score = sv.score; combo = sv.combo; miss = sv.miss;
      tray = sv.tray.map((t, i) => (t ? { sh: SHAPES[t[0]], c: t[1], x: slotX(i), y: L.ty + 80, s: 0.5, vx: 0, vy: 0, at: tNow + 0.3 + i * 0.07, home: i } : null));
      if (tray.every((t) => !t)) newTray();
    } else newTray();
    bestAtStart = prog.best;
    shownScore = score;
    $('scoreNum').textContent = score; $('bestNum').textContent = prog.best;
    afterTurn();
  }
  function startLevel(n) {
    mode = 'adventure'; over = false; paused = false; lvl = n;
    showGame();
    LV = makeLevel(n);
    grid = LV.grid.map((row, y) => row.map((cl, x) => (cl ? { ...cl, born: tNow + 0.2 + (y * N + x) * 0.012 } : null)));
    goals = LV.goals.slice(); goalLeft = goals.slice(); goalShown = goals.slice();
    score = 0; shownScore = 0; combo = 0; miss = 0; placed = 0;
    $('scoreNum').textContent = '0'; $('lvlTag').textContent = 'Level ' + n;
    const gEl = $('goals'); gEl.innerHTML = '';
    goals.forEach((g, t) => { if (!g) return; const d = document.createElement('div'); d.className = 'goal'; d.innerHTML = `<img alt="${GEMS[t].name}" src="${gemURL(t)}"><span>${g}</span>`; gEl.appendChild(d); });
    // keep index alignment for gemFly
    [...gEl.children].forEach((d, i) => { d.dataset.t = goals.map((g, t) => (g ? t : -1)).filter((t) => t >= 0)[i]; });
    newTray();
    banner('Level ' + n, 'Collect the gems');
  }
  function showGame() {
    $('home').hidden = true; $('hud').hidden = false;
    $('hud').classList.toggle('adv', mode === 'adventure');
    $('goals').hidden = mode !== 'adventure'; $('lvlTag').hidden = mode !== 'adventure'; $('bestBox').hidden = mode === 'adventure';
    ['pauseSheet', 'endSheet', 'levelSheet'].forEach((s) => ($(s).hidden = true));
    parts = []; dying = []; beams = []; texts = []; flyers = []; timers = []; big = null; grayFrom = -1; drag = null;
    layout();
    audio();
  }
  function goHome() {
    mode = 'home'; $('hud').hidden = true; $('home').hidden = false;
    ['pauseSheet', 'endSheet', 'levelSheet'].forEach((s) => ($(s).hidden = true));
    $('homeBest').textContent = 'Best ' + prog.best;
    $('homeLevel').textContent = prog.level > LEVELS ? 'All levels done!' : 'Level ' + prog.level;
    $('resumeTag').hidden = !prog.save;
    grid = null;
  }

  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" fill="${on ? '#ffd23a' : 'rgba(255,255,255,.15)'}" stroke="${on ? '#b8740c' : 'rgba(255,255,255,.2)'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
  function gameOver() {
    SFX.over(); grayFrom = tNow;
    for (let y = 0; y < N; y++) later(y * 0.07, SFX.gray);
    later(1.4, () => {
      const card = $('endCard'); card.classList.add('lose');
      $('endStars').innerHTML = '';
      const row = $('endRow'); row.innerHTML = '';
      if (mode === 'classic') {
        prog.save = null; store();
        card.classList.toggle('lose', !newBest);
        $('endKick').textContent = 'No space left';
        $('endTitle').textContent = newBest ? 'New best score!' : 'Game over';
        $('endScore').textContent = score;
        $('endSub').innerHTML = newBest ? '<span class="nb">👑 Personal best</span>' : `Best ${prog.best}`;
        row.appendChild(mkBtn('btn', 'Home', goHome));
        row.appendChild(mkBtn('btn green', 'Play again', () => startClassic(false)));
      } else {
        $('endKick').textContent = 'Level ' + lvl;
        $('endTitle').textContent = 'Out of space';
        $('endScore').textContent = goalLeft.reduce((a, b) => a + b, 0);
        $('endSub').textContent = 'gems left to collect';
        row.appendChild(mkBtn('btn', 'Home', goHome));
        row.appendChild(mkBtn('btn green', 'Try again', () => startLevel(lvl)));
      }
      $('endSheet').hidden = false;
    });
  }
  function winLevel() {
    const stars = placed <= 12 + lvl * 0.4 ? 3 : placed <= 20 + lvl * 0.6 ? 2 : 1;
    prog.done[lvl] = Math.max(prog.done[lvl] || 0, stars);
    prog.level = Math.max(prog.level, Math.min(LEVELS + 1, lvl + 1)); store();
    SFX.win(); confetti(120);
    const card = $('endCard'); card.classList.remove('lose');
    $('endKick').textContent = 'Level ' + lvl;
    $('endTitle').textContent = 'Level complete!';
    $('endScore').textContent = score;
    $('endSub').textContent = `${placed} blocks placed`;
    $('endStars').innerHTML = [0, 1, 2].map((i) => STAR(i < stars).replace('<svg', `<svg style="animation-delay:${0.3 + i * 0.22}s"`)).join('');
    for (let i = 0; i < stars; i++) setTimeout(() => SFX.star(i), 300 + i * 220);
    const row = $('endRow'); row.innerHTML = '';
    row.appendChild(mkBtn('btn', 'Home', goHome));
    if (lvl < LEVELS) row.appendChild(mkBtn('btn green', 'Next', () => startLevel(lvl + 1)));
    $('endSheet').hidden = false;
  }
  function mkBtn(cls, label, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.onclick = () => { SFX.click(); fn(); }; return b; }

  // ---------- menus ----------
  $('bClassic').onclick = () => { audio(); SFX.click(); startClassic(!!prog.save); };
  $('bAdventure').onclick = () => { audio(); SFX.click(); startLevel(Math.min(prog.level, LEVELS)); };
  $('bLevelsHome').onclick = () => { audio(); SFX.click(); openLevels(); };
  $('bCloseLv').onclick = () => { SFX.click(); $('levelSheet').hidden = true; };
  $('bMenu').onclick = () => { audio(); SFX.click(); if (over) return; paused = true; $('pauseSheet').hidden = false; };
  $('bResume').onclick = () => { SFX.click(); paused = false; $('pauseSheet').hidden = true; };
  $('bRestart').onclick = () => { SFX.click(); if (mode === 'classic') { prog.save = null; startClassic(false); } else startLevel(lvl); };
  $('bHome').onclick = () => { SFX.click(); saveGame(); goHome(); };
  const toggles = () => { for (const id of ['bSound', 'bSoundH']) $(id).setAttribute('aria-pressed', prog.sound); for (const id of ['bMusic', 'bMusicH']) $(id).setAttribute('aria-pressed', prog.music); };
  const tSound = () => { prog.sound = !prog.sound; try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch { /* ignore */ } store(); toggles(); audio(); setMusic(); SFX.click(); };
  const tMusic = () => { prog.music = !prog.music; store(); toggles(); audio(); setMusic(); SFX.click(); };
  $('bSound').onclick = tSound; $('bSoundH').onclick = tSound; $('bMusic').onclick = tMusic; $('bMusicH').onclick = tMusic;
  toggles();
  function openLevels() {
    const g = $('levelGrid'); g.innerHTML = '';
    for (let i = 1; i <= LEVELS; i++) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'cell' + (prog.done[i] ? ' done' : '') + (i === prog.level ? ' cur' : '');
      b.disabled = i > prog.level && !devAll();
      b.textContent = b.disabled ? '🔒' : i;
      b.onclick = () => { SFX.click(); startLevel(i); };
      g.appendChild(b);
    }
    $('levelSheet').hidden = false;
  }
  // Animated logo letters.
  (() => {
    const words = ['PRISM', 'POP']; const el = $('logo'); let k = 0;
    for (const w of words) { const d = document.createElement('div'); d.className = 'w'; for (const ch of w) { const s = document.createElement('span'); s.className = 'l'; s.textContent = ch; s.style.setProperty('--c', COLORS[(k * 3) % 8]); s.style.animationDelay = `${k * 0.06}s, ${0.8 + k * 0.15}s`; d.appendChild(s); k++; } el.appendChild(d); }
  })();
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode !== 'home' && !over) { paused = true; $('pauseSheet').hidden = false; } });

  // ---------- input ----------
  function trayHit(px, py) {
    if (Math.abs(py - L.ty) > L.trayH / 2 + 10) return -1;
    for (let i = 0; i < 3; i++) if (tray[i] && Math.abs(px - slotX(i)) < L.slotW / 2) return i;
    return -1;
  }
  function snap(pc) {
    const { cell } = L;
    const ox = pc.x - (pc.sh.w * cell) / 2, oy = pc.y - (pc.sh.h * cell) / 2;
    const c = Math.round((ox - L.x0) / cell), r = Math.round((oy - L.y0) / cell);
    return fits(pc.sh, r, c) ? { r, c } : null;
  }
  cv.addEventListener('pointerdown', (e) => {
    audio();
    if (mode === 'home' || paused || over) return;
    const i = trayHit(e.clientX, e.clientY);
    if (i < 0) return;
    const pc = tray[i];
    const lift = e.pointerType === 'mouse' ? 0 : L.cell * 1.3 + (pc.sh.h * L.cell) / 2;
    drag = { pc, lift, px: e.clientX, py: e.clientY, snap: null };
    cv.setPointerCapture(e.pointerId);
    SFX.pick(); buzz(6);
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    drag.px = e.clientX; drag.py = e.clientY;
    const s = snap({ sh: drag.pc.sh, x: drag.px, y: drag.py - drag.lift });
    if (s && (!drag.snap || s.r !== drag.snap.r || s.c !== drag.snap.c)) tone(1200, 0.025, 'sine', 0.015);
    drag.snap = s;
  });
  const up = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.snap) place(d.pc, d.snap.r, d.snap.c);
    else SFX.back();
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', () => { drag = null; });

  // ---------- drawing ----------
  function drawBlock(cl, x, y, size, scale = 1, alpha = 1, kind) {
    const spr = kind === 'gray' ? sprite('#5d6382', size, 'gray') : cellSprite(cl, size);
    const s = size * scale;
    ctx.globalAlpha = alpha;
    ctx.drawImage(spr, x - s / 2, y - s / 2, s, s);
    ctx.globalAlpha = 1;
  }
  function drawBoard() {
    const { x0, y0, cell, B } = L;
    // combo glow
    glow = Math.max(0, glow - 0.02);
    const cg = Math.min(1, combo / 5) * 0.6 + glow * 0.5;
    if (cg > 0.02) {
      ctx.save(); ctx.shadowColor = combo >= 3 ? '#ff9a2e' : '#7fa0ff'; ctx.shadowBlur = 30 + 20 * Math.sin(tNow * 4);
      ctx.globalAlpha = cg; ctx.strokeStyle = combo >= 3 ? '#ffb340' : '#9ab0ff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(x0 - 8, y0 - 8, B + 16, B + 16, 18); ctx.stroke(); ctx.restore();
    }
    ctx.drawImage(boardBg.c, x0 - boardBg.pad, y0 - boardBg.pad, boardBg.c.width / dpr, boardBg.c.height / dpr);
    // preview of clearing lines
    let prev = null;
    if (drag && drag.snap) prev = linesIf(drag.pc.sh, drag.snap.r, drag.snap.c);
    const inPrev = (y, x) => prev && (prev.rows.includes(y) || prev.cols.includes(x));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const cl = grid[y][x]; if (!cl) continue;
      const cx = x0 + (x + 0.5) * cell, cy = y0 + (y + 0.5) * cell;
      const age = tNow - (cl.born || 0);
      if (age < 0) continue;
      const sc = age < 0.3 ? 1 + Math.sin(age / 0.3 * Math.PI) * 0.12 * (1 - age / 0.3) : 1;
      const pop = age < 0.12 ? 0.6 + (age / 0.12) * 0.4 : 1;
      const gray = grayFrom > 0 && tNow - grayFrom > y * 0.07;
      if (gray) { drawBlock(cl, cx, cy, cell, 1, 1, 'gray'); continue; }
      if (inPrev(y, x) && cl.gem < 0) {
        drawBlock({ c: drag.pc.c, gem: -1 }, cx, cy, cell, 1 + Math.sin(tNow * 10) * 0.03);
      } else drawBlock(cl, cx, cy, cell, sc * pop);
      if (inPrev(y, x)) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(tNow * 10); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cx - cell / 2 + 3, cy - cell / 2 + 3, cell - 6, cell - 6, cell * 0.15); ctx.fill(); ctx.globalAlpha = 1; }
      if (age < 0.18) { ctx.globalAlpha = (1 - age / 0.18) * 0.7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(cx - cell / 2 + 3, cy - cell / 2 + 3, cell - 6, cell - 6, cell * 0.15); ctx.fill(); ctx.globalAlpha = 1; }
    }
    // ghost
    if (drag && drag.snap) {
      for (const [yy, xx] of drag.pc.sh.cells) {
        const cx = x0 + (drag.snap.c + xx + 0.5) * cell, cy = y0 + (drag.snap.r + yy + 0.5) * cell;
        drawBlock({ c: drag.pc.c, gem: -1 }, cx, cy, cell, 1, 0.38);
      }
      if (prev) for (const y of prev.rows) beamGlow(x0, y0 + y * cell, B, cell);
      if (prev) for (const x of prev.cols) beamGlow(x0 + x * cell, y0, cell, B);
    }
  }
  function beamGlow(x, y, w, h) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + 0.1 * Math.sin(tNow * 10);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, 8); ctx.fill(); ctx.restore();
  }
  function drawDying() {
    const { x0, y0, cell } = L;
    for (const d of dying) {
      const t = (tNow - d.at) / 0.32;
      const cx = x0 + (d.x + 0.5) * cell, cy = y0 + (d.y + 0.5) * cell;
      if (t < 0) { drawBlock(d.cl, cx, cy, cell); continue; }
      if (!d.burst) { d.burst = true; shatter(cx, cy, d.cl.gem >= 0 ? GEMS[d.cl.gem].color : COLORS[d.cl.c]); }
      if (t >= 1) { d.dead = true; continue; }
      const sc = t < 0.3 ? 1 + t * 0.6 : (1.18) * (1 - (t - 0.3) / 0.7);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 0.8);
      drawBlock(d.cl, 0, 0, cell, sc, 1 - t * 0.3);
      ctx.globalAlpha = (1 - t) * 0.8; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-cell * sc / 2, -cell * sc / 2, cell * sc, cell * sc, cell * 0.16); ctx.fill();
      ctx.restore();
    }
    dying = dying.filter((d) => !d.dead);
    for (const b of beams) {
      const t = (tNow - b.at) / 0.5; if (t >= 1) { b.dead = true; continue; }
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const w = cell * (0.4 + 1.2 * ease(t)), a = (1 - t);
      if (b.row !== undefined) {
        const cy = y0 + (b.row + 0.5) * cell;
        const g = ctx.createLinearGradient(0, cy - w / 2, 0, cy + w / 2); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a * 0.9})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(x0 - 20, cy - w / 2, L.B + 40, w);
      } else {
        const cx = x0 + (b.col + 0.5) * cell;
        const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a * 0.9})`); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g; ctx.fillRect(cx - w / 2, y0 - 20, w, L.B + 40);
      }
      ctx.restore();
    }
    beams = beams.filter((b) => !b.dead);
  }
  function drawTray(dt) {
    const tw = Math.min(VW - 16, L.B + 16), th = L.trayH;
    ctx.save();
    ctx.beginPath(); ctx.roundRect(VW / 2 - tw / 2, L.ty - th / 2, tw, th, 22);
    const tg = ctx.createLinearGradient(0, L.ty - th / 2, 0, L.ty + th / 2); tg.addColorStop(0, 'rgba(120,140,255,.14)'); tg.addColorStop(1, 'rgba(60,70,200,.06)');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = 'rgba(160,175,255,.22)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const rg = ctx.createRadialGradient(slotX(i), L.ty, 2, slotX(i), L.ty, L.slotW * 0.45);
      rg.addColorStop(0, tray[i] ? 'rgba(140,160,255,.16)' : 'rgba(140,160,255,.04)'); rg.addColorStop(1, 'rgba(140,160,255,0)');
      ctx.fillStyle = rg; ctx.fillRect(slotX(i) - L.slotW / 2, L.ty - th / 2, L.slotW, th);
    }
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const pc = tray[i]; if (!pc) continue;
      const dragging = drag && drag.pc === pc;
      let tx = slotX(i), ty = L.ty, ts = Math.min(L.cell * 0.62, (L.slotW * 0.82) / Math.max(pc.sh.w, 3), (L.trayH * 0.8) / Math.max(pc.sh.h, 3)) / L.cell;
      if (dragging) { tx = drag.px; ty = drag.py - drag.lift; ts = 1; }
      if (tNow >= pc.at) {
        if (dragging) { pc.x = lerp(pc.x, tx, 0.5); pc.y = lerp(pc.y, ty, 0.5); }
        else { pc.vx += ((tx - pc.x) * 240 - pc.vx * 22) * dt; pc.vy += ((ty - pc.y) * 240 - pc.vy * 22) * dt; pc.x += pc.vx * dt; pc.y += pc.vy * dt; }
        pc.s = lerp(pc.s, ts, dragging ? 0.35 : 0.2);
      }
      const fit = over || anyFit(pc.sh);
      const size = L.cell * pc.s, gap = dragging ? 1 : 1.04;
      const w = pc.sh.w * size * gap, h = pc.sh.h * size * gap;
      if (dragging) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(pc.x + 6, pc.y + h / 2 + 10, w * 0.45, 8, 0, 0, 7); ctx.fill(); }
      for (const [y, x] of pc.sh.cells) {
        const cx = pc.x - w / 2 + (x + 0.5) * size * gap, cy = pc.y - h / 2 + (y + 0.5) * size * gap;
        drawBlock({ c: pc.c, gem: -1 }, cx, cy, size, 1, fit ? 1 : 0.35, fit ? null : (over ? null : 'gray'));
      }
    }
  }
  function drawParts(dt) {
    for (const p of parts) {
      p.life += dt; const t = p.life / p.max; if (t >= 1) continue;
      if (p.k === 'spark') { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; ctx.globalAlpha = 1 - t; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill(); }
      else if (p.k === 'tile') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(t * Math.PI) * 0.7; ctx.fillStyle = p.c; const s = L.cell * (0.6 + t * 0.6); ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s); ctx.restore(); }
      else {
        p.vy += (p.k === 'conf' ? 30 : 700) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += (p.vr || 0) * dt;
        if (p.k === 'conf') p.vx += Math.sin(p.life * 5 + p.r) * 30 * dt;
        ctx.globalAlpha = p.k === 'conf' ? clamp((1 - t) * 3, 0, 1) : 1 - t * t;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.k === 'star') { ctx.beginPath(); for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4, r = j % 2 ? p.s * 0.35 : p.s; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); }
        else if (p.k === 'conf') ctx.fillRect(-p.s / 2, -p.s / 4, p.s, (p.s / 2) * (0.5 + 0.5 * Math.abs(Math.sin(p.life * 8))));
        else { ctx.beginPath(); ctx.roundRect(-p.s / 2, -p.s / 2, p.s, p.s, p.s * 0.2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(-p.s / 2 + 1, -p.s / 2 + 1, p.s * 0.45, p.s * 0.25); }
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    parts = parts.filter((p) => p.life < p.max);
    if (parts.length > 1200) parts.splice(0, parts.length - 1200);
  }
  function outlined(s, x, y, size, fill, stroke = '#1b1f5e', lw = 7) {
    ctx.font = `700 ${size}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y);
    ctx.fillStyle = fill; ctx.fillText(s, x, y);
  }
  function drawTexts() {
    for (const t of texts) {
      const k = (tNow - t.at) / t.max; if (k >= 1) { t.dead = true; continue; }
      ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      const sc = k < 0.12 ? 0.5 + (k / 0.12) * 0.6 : 1;
      outlined(t.s, t.x, t.y - ease(k) * 40, t.size * sc, t.c, 'rgba(20,24,80,.9)', 6);
    }
    ctx.globalAlpha = 1;
    texts = texts.filter((t) => !t.dead);
    if (big) {
      const k = (tNow - big.at) / 1.3;
      if (k >= 1) { big = null; return; }
      const cx = L.x0 + L.B / 2, cy = L.y0 + L.B * 0.42;
      const sc = k < 0.15 ? 0.3 + ease(k / 0.15) * 0.85 : k < 0.25 ? 1.15 - (k - 0.15) : 1.05;
      ctx.save(); ctx.globalAlpha = k > 0.75 ? 1 - (k - 0.75) / 0.25 : 1;
      ctx.translate(cx, cy - k * 20); ctx.scale(sc, sc); ctx.rotate(Math.sin(k * 6) * 0.02);
      const size = Math.min(L.B * 0.16, 64);
      const g = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
      const pal = [['#fff', '#cfe0ff'], ['#fff', '#9ad8ff'], ['#fff6b0', '#ffd23a'], ['#ffe0a0', '#ff9a2e'], ['#ffd0f0', '#ff5cc8'], ['#e0d0ff', '#b25cff'], ['#fff', '#3ddc6f']][Math.min(big.tier, 6)];
      g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]);
      ctx.shadowColor = pal[1]; ctx.shadowBlur = 24;
      outlined(big.s, 0, 0, size, g, '#1b1f5e', 10);
      ctx.shadowBlur = 0;
      if (big.sub) outlined(big.sub, 0, size * 0.85, size * 0.45, '#fff', '#1b1f5e', 6);
      ctx.restore();
    }
  }
  function drawFlyers() {
    for (const f of flyers) {
      const k = (tNow - f.at) / 0.7; if (k < 0) continue;
      if (k >= 1) {
        f.dead = true;
        goalShown[f.t] = Math.max(0, goalShown[f.t] - 1);
        const el = [...document.querySelectorAll('.goal')].find((d) => +d.dataset.t === f.t);
        if (el) { el.querySelector('span').textContent = goalShown[f.t]; el.classList.toggle('done', goalShown[f.t] === 0); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
        SFX.gem(goals[f.t] - goalShown[f.t]);
        sparkle(f.tx, f.ty, 10, GEMS[f.t].color);
        continue;
      }
      const e = ease(k), u = 1 - e;
      const x = u * u * f.x0 + 2 * u * e * f.cx + e * e * f.tx, y = u * u * f.y0 + 2 * u * e * f.cy + e * e * f.ty;
      parts.push({ k: 'spark', x, y, vx: 0, vy: 0, life: 0, max: 0.3, s: 3, c: GEMS[f.t].color });
      drawBlock({ c: -1, gem: f.t }, x, y, L.cell, lerp(1.1, 0.7, e));
    }
    flyers = flyers.filter((f) => !f.dead);
  }
  function drawFloaters(dt) {
    for (const f of floaters) {
      f.y -= f.v * dt; f.r += f.vr * dt; if (f.y < -0.1) { f.y = 1.1; f.x = Math.random(); }
      ctx.save(); ctx.globalAlpha = f.a; ctx.translate(f.x * VW, f.y * VH); ctx.rotate(f.r);
      ctx.drawImage(sprite(f.c, f.s), -f.s / 2, -f.s / 2, f.s, f.s); ctx.restore();
    }
  }

  // ---------- loop ----------
  let last = now();
  function frame() {
    requestAnimationFrame(frame);
    const t = now(), dt = Math.min(0.05, t - last); last = t; tNow = t;
    if (!L) layout();
    if (paused) { for (const x of timers) x.at += dt; }
    else { const due = timers.filter((x) => x.at <= tNow); timers = timers.filter((x) => x.at > tNow); due.forEach((x) => x.fn()); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(bgCache, 0, 0, VW, VH);
    drawFloaters(dt);
    if (mode === 'home' || !grid) return;
    // score tween
    if (shownScore !== score) {
      shownScore = shownScore < score ? Math.min(score, shownScore + Math.max(1, Math.ceil((score - shownScore) * 0.12))) : score;
      $('scoreNum').textContent = shownScore;
      if (shownScore === score) { const el = $('scoreNum').parentElement; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    }
    ctx.save();
    if (shake > 0) { ctx.translate(rnd(-shake, shake), rnd(-shake, shake)); shake = Math.max(0, shake - dt * 45); }
    drawBoard();
    drawDying();
    drawParts(dt);
    drawTray(dt);
    drawFlyers();
    drawTexts();
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${flash})`; ctx.fillRect(0, 0, VW, VH); flash = Math.max(0, flash - dt * 1.6); }
  }

  // Test hook: best placement for the first tray piece that fits.
  window.__move = () => {
    let best = null, bs = -1e9;
    for (const pc of tray) {
      if (!pc) continue;
      for (let r = 0; r <= N - pc.sh.h; r++) for (let c = 0; c <= N - pc.sh.w; c++) {
        if (!fits(pc.sh, r, c)) continue;
        const l = linesIf(pc.sh, r, c);
        let gems = 0;
        for (const y of l.rows) for (let x = 0; x < N; x++) if (grid[y][x] && grid[y][x].gem >= 0) gems++;
        for (const x of l.cols) for (let y = 0; y < N; y++) if (grid[y][x] && grid[y][x].gem >= 0) gems++;
        let touch = 0;
        for (const [y, x] of pc.sh.cells) for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const yy = r + y + dy, xx = c + x + dx; if (yy < 0 || yy >= N || xx < 0 || xx >= N || grid[yy][xx]) touch++; }
        const sc = (l.rows.length + l.cols.length) * 40 + gems * 60 + touch * 2;
        if (sc > bs) { bs = sc; best = { pc, r, c }; }
      }
    }
    if (!best) return null;
    const { pc, r, c } = best, { cell } = L;
    return { ax: slotX(pc.home), ay: L.ty, bx: L.x0 + (c + pc.sh.w / 2) * cell, by: L.y0 + (r + pc.sh.h / 2) * cell };
  };

  layout();
  goHome();
  requestAnimationFrame(frame);
  const qp = new URLSearchParams(location.search);
  if (qp.get('level')) startLevel(clamp(+qp.get('level'), 1, LEVELS));
  else if (qp.has('classic')) startClassic(false);
})();
