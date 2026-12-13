/* Snake Fill: steer a growing snake around a board and try to cover every tile. Five endless worlds (Garden, Dunes,
   Frost, Neon, Inferno), each with its own look, music and rules. Levels come from score and never end: the snake
   speeds up and, in the harder worlds, new walls drop in. Canvas 2D rendering with smooth interpolated movement,
   synthesised sound and music, combos, power-ups, fill medals, missions, a daily gift and skins. */
(() => {
  'use strict';
  const GS = window.GS || { level() {}, win() {}, fail() {} };
  const $ = (id) => document.getElementById(id);
  const KEY = 'snake-fill-v1';
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const ri = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[ri(a.length)];
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeOutBack = (x) => { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  /* ---------- the five worlds ---------- */
  const MAZES = [
    ['.............', '.............', '..###...###..', '..#.......#..', '..#.......#..', '.............', '......#......',
      '....#####....', '......#......', '.............', '##.........##', '.............', '...##...##...', '...#.....#...',
      '.............', '.............', '.............', '.............', '.............'],
    ['.............', '.#.#.#.#.#.#.', '.............', '.#.#.#.#.#.#.', '.............', '....#####....', '.............',
      '###.......###', '.............', '....#####....', '.............', '.#.#.....#.#.', '.............', '.#.#.....#.#.',
      '.............', '.............', '.............', '.............', '.............'],
    ['.............', '.....#.#.....', '.###.#.#.###.', '.#.........#.', '.#.........#.', '.....###.....', '.............',
      '#.#.......#.#', '#.#.......#.#', '.....###.....', '.............', '.#.........#.', '.#.........#.', '.###.....###.',
      '.............', '.............', '.............', '.............', '.............'],
  ];
  const MODES = [
    {
      id: 'garden', name: 'Garden', diff: 'Easy', pips: 1, cols: 10, rows: 14, wrap: true, speed: 3.6, accel: 0.22, max: 7,
      bricks: 0, add: 0, cap: 0, mult: 1, slack: 2.0, gold: 0.08, fruit: 'apple', walls: null,
      rule: 'No walls to fear: slip off one edge and pop out of the other. A sunny warm-up.',
      th: {
        bg: ['#1d5a36', '#0b2215'], a: '#b3e374', b: '#a4d866', rim: '#6aa83f', rimD: '#3f7326', rimL: '#a6e07a', rad: 0.42,
        acc: '#9be86e', acc2: '#3fb35a', deco: 'grass', amb: 'pollen', music: { wave: 'triangle', prog: 0, bell: false },
      },
    },
    {
      id: 'dunes', name: 'Dunes', diff: 'Normal', pips: 2, cols: 11, rows: 16, wrap: false, speed: 4.4, accel: 0.26, max: 8.5,
      bricks: 0, add: 0, cap: 0, mult: 1.5, slack: 1.7, gold: 0.09, fruit: 'cherry', walls: null,
      rule: 'Solid walls on every side. The desert wind picks up every level.',
      th: {
        bg: ['#43204a', '#e0794c'], a: '#f7dcaa', b: '#efcd92', rim: '#d39457', rimD: '#8f5a2c', rimL: '#f6c58c', rad: 0.3,
        acc: '#ffb35c', acc2: '#e8742f', deco: 'sand', amb: 'dust', music: { wave: 'triangle', prog: 1, bell: false },
      },
    },
    {
      id: 'frost', name: 'Frost', diff: 'Hard', pips: 3, cols: 12, rows: 17, wrap: false, speed: 5.2, accel: 0.3, max: 10,
      bricks: 4, add: 2, cap: 0.17, mult: 2, slack: 1.5, gold: 0.1, fruit: 'berry', walls: 'ice',
      rule: 'Ice blocks crash down every level and the board keeps getting tighter.',
      th: {
        bg: ['#16234d', '#060b1f'], a: '#e6f2fc', b: '#d6e8f7', rim: '#9cbfe6', rimD: '#5a7cab', rimL: '#ffffff', rad: 0.34,
        acc: '#9cd3ff', acc2: '#4f8fe6', deco: 'frost', amb: 'snow', music: { wave: 'sine', prog: 2, bell: true },
      },
    },
    {
      id: 'neon', name: 'Neon', diff: 'Expert', pips: 4, cols: 13, rows: 19, wrap: false, speed: 5.8, accel: 0.3, max: 11,
      bricks: 0, add: 1, cap: 0.25, mult: 2.5, slack: 1.3, gold: 0.11, fruit: 'orb', walls: 'neon', maze: true,
      rule: 'A glowing maze to weave through, and it grows a new wall every level.',
      th: {
        bg: ['#1a0b3d', '#05020f'], a: '#160d33', b: '#1b1040', rim: '#ff4fd8', rimD: '#5a1a6e', rimL: '#ffc2f4', rad: 0.2,
        acc: '#ff6ee0', acc2: '#7a5cff', deco: 'grid', amb: 'stars', dark: true, glow: true, music: { wave: 'square', prog: 3, bell: false },
      },
    },
    {
      id: 'inferno', name: 'Inferno', diff: 'Insane', pips: 5, cols: 14, rows: 20, wrap: false, speed: 6.8, accel: 0.34, max: 12.5,
      bricks: 6, add: 2, cap: 0.15, mult: 3, slack: 1.1, gold: 0.14, fruit: 'fire', walls: 'lava',
      rule: 'Blazing speed and lava rocks raining down. Only for the brave.',
      th: {
        bg: ['#4a120c', '#120404'], a: '#3b1f1b', b: '#341a17', rim: '#ff6a2a', rimD: '#6e1a0c', rimL: '#ffc07a', rad: 0.26,
        acc: '#ff8a3d', acc2: '#e8452a', deco: 'basalt', amb: 'embers', dark: true, glow: true, music: { wave: 'sawtooth', prog: 4, bell: false },
      },
    },
  ];

  /* ---------- skins ---------- */
  const SKINS = [
    { id: 'mint', name: 'Mint', price: 0, body: '#5fd17a', dark: '#2a8048', light: '#d4ffde', pat: 'none' },
    { id: 'ocean', name: 'Ocean', price: 150, body: '#4aa8ff', dark: '#1d5aa8', light: '#dcefff', pat: 'stripes', pc: '#2c7ad6' },
    { id: 'coral', name: 'Coral', price: 200, body: '#ff7f8e', dark: '#b93a55', light: '#ffe4e8', pat: 'spots', pc: '#ffd3d9' },
    { id: 'banana', name: 'Banana', price: 250, body: '#ffd54a', dark: '#b98612', light: '#fff8d6', pat: 'spots', pc: '#9c6a16' },
    { id: 'grape', name: 'Grape', price: 300, body: '#a77bff', dark: '#5b3bb8', light: '#efe6ff', pat: 'diamonds', pc: '#7c55e6' },
    { id: 'tiger', name: 'Tiger', price: 400, body: '#ff9f3a', dark: '#a8551a', light: '#ffe8c8', pat: 'stripes', pc: '#3a2218' },
    { id: 'candy', name: 'Candy', price: 500, body: '#ff8cc6', dark: '#b8457e', light: '#ffffff', pat: 'bands', pc: '#fff2f8' },
    { id: 'midnight', name: 'Midnight', price: 650, body: '#3d4380', dark: '#171a3d', light: '#a3acff', pat: 'stars', pc: '#ffe68a' },
    { id: 'phantom', name: 'Phantom', price: 800, body: '#eef1ff', dark: '#8790c2', light: '#ffffff', pat: 'spots', pc: '#cdd3f5' },
    { id: 'magma', name: 'Magma', price: 1000, body: '#ff5a2a', dark: '#6e1408', light: '#ffd27a', pat: 'stripes', pc: '#ffce3a', glow: '#ff6a2a' },
    { id: 'rainbow', name: 'Rainbow', price: 1400, rainbow: true, body: '#ff5a5a', dark: '#33264a', light: '#ffffff', pat: 'none' },
    { id: 'gold', name: 'Royal Gold', price: 2000, body: '#ffcf4a', dark: '#9a6512', light: '#fff6cc', pat: 'diamonds', pc: '#fff0a8', glow: '#ffd34a' },
  ];
  const skinById = (id) => SKINS.find((s) => s.id === id) || SKINS[0];

  /* ---------- missions ---------- */
  const MTYPES = [
    { t: 'fruit', ic: '🍎', tiers: [10, 18, 28, 40, 55, 75], label: (n) => `Eat ${n} fruit in one run` },
    { t: 'combo', ic: '🔥', tiers: [3, 4, 5, 6, 7, 9], label: (n) => `Hit a ×${n} combo` },
    { t: 'len', ic: '📏', tiers: [15, 22, 32, 45, 60, 80], label: (n) => `Grow to length ${n}` },
    { t: 'score', ic: '⭐', tiers: [300, 700, 1500, 3000, 5000, 9000], label: (n) => `Score ${fmt(n)} in one run` },
    { t: 'lvl', ic: '🚀', tiers: [3, 4, 5, 7, 9, 12], label: (n) => `Reach level ${n}` },
    { t: 'fill', ic: '🧩', tiers: [15, 22, 30, 40, 55, 70], label: (n) => `Fill ${n}% of a board` },
    { t: 'gold', ic: '✨', tiers: [1, 2, 2, 3, 4, 5], label: (n) => `Eat ${n} golden fruit in one run` },
    { t: 'coins', ic: '🪙', tiers: [1, 2, 3, 3, 4, 5], label: (n) => `Pick up ${n} coin${n > 1 ? 's' : ''} in one run` },
    { t: 'runs', ic: '🎮', tiers: [2, 3, 4, 5, 6, 8], total: true, label: (n) => `Play ${n} runs` },
    { t: 'power', ic: '⚡', tiers: [1, 2, 3, 5, 7, 9], total: true, label: (n) => `Grab ${n} power-up${n > 1 ? 's' : ''}` },
  ];
  const GIFTS = [20, 30, 40, 60, 80, 100, 160];
  const REVIVE_COST = [40, 90];
  const MEDALS = [25, 50, 75];
  const MEDAL_COINS = [10, 25, 50];
  const POWER = { slow: 6, ghost: 5, x2: 8 };
  const AUTO = location.hash === '#autoplay'; // a test aid: the demo AI steers real runs

  /* ---------- saved progress ---------- */
  let prog = {
    coins: 0, skin: 'mint', owned: ['mint'], mode: 0, sound: true, music: true, vibe: true,
    best: {}, missions: [], mDone: 0, daily: { last: '', streak: 0 }, totals: { runs: 0, fruit: 0 }, tut: false,
  };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const bestOf = (id) => (prog.best[id] = Object.assign({ score: 0, fill: 0, lvl: 0, len: 0, runs: 0 }, prog.best[id] || {}));
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayNum = (s) => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };

  /* ---------- sound (all synthesised) ---------- */
  let ac = null, sfxBus = null, musicBus = null, noiseBuf = null;
  function audio() {
    if (!prog.sound && !prog.music) return null;
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -12; comp.ratio.value = 3;
        comp.connect(ac.destination);
        const verb = ac.createConvolver();
        const len = Math.floor(ac.sampleRate * 1.6), ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
        verb.buffer = ir;
        const vo = ac.createGain(); vo.gain.value = 0.4; verb.connect(vo); vo.connect(comp);
        sfxBus = ac.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(comp);
        const send = ac.createGain(); send.gain.value = 0.18; sfxBus.connect(send); send.connect(verb);
        musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(comp);
        const ms = ac.createGain(); ms.gain.value = 0.5; musicBus.connect(ms); ms.connect(verb);
        noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
        const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended' && !document.hidden) ac.resume();
    return ac;
  }
  const quiet = () => !prog.sound || !run || run.demo;
  function tone(f, d, type = 'sine', v = 0.15, f2 = 0, delay = 0, bus) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(d, v = 0.1, freq = 1200, delay = 0, bus, q = 0.8) {
    const a = audio(); if (!a || !noiseBuf) return;
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + d);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus); s.start(t); s.stop(t + d + 0.02);
  }
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  const SFX = {
    ui() { if (prog.sound) tone(700, 0.06, 'sine', 0.07); },
    turn() { if (!quiet()) tone(1100, 0.03, 'sine', 0.025); },
    eat(combo) {
      if (quiet()) return;
      const f = SCALE[Math.min(SCALE.length - 1, combo - 1)];
      tone(f, 0.16, 'triangle', 0.17); tone(f * 2, 0.1, 'sine', 0.05, 0, 0.02);
      tone(240, 0.09, 'sine', 0.13, 110); noise(0.05, 0.05, 2400);
    },
    gold() { if (quiet()) return; [0, 4, 7, 12, 16].forEach((s, i) => tone(784 * Math.pow(2, s / 12), 0.22, 'triangle', 0.1, 0, i * 0.05)); },
    coin() { if (quiet()) return; tone(988, 0.08, 'square', 0.05); tone(1319, 0.22, 'square', 0.05, 0, 0.07); },
    power() { if (quiet()) return; tone(260, 0.35, 'sawtooth', 0.05, 1100); tone(520, 0.3, 'triangle', 0.08, 1500, 0.05); },
    level() { if (quiet()) return; [0, 4, 7, 12].forEach((s, i) => tone(523.25 * Math.pow(2, s / 12), 0.3, 'triangle', 0.13, 0, i * 0.08)); tone(2093, 0.5, 'sine', 0.04, 0, 0.32); },
    drop() { if (quiet()) return; tone(140, 0.18, 'sine', 0.16, 60); noise(0.12, 0.08, 500); },
    crash() { if (quiet()) return; noise(0.3, 0.3, 380, 0, null, 0.5); tone(180, 0.45, 'square', 0.1, 45); tone(90, 0.5, 'sine', 0.2, 40); },
    pop(i) { if (quiet()) return; tone(900 - Math.min(600, i * 9), 0.06, 'sine', 0.06, 300); },
    medal() { if (quiet()) return; [0, 4, 7, 11, 14].forEach((s, i) => tone(659 * Math.pow(2, s / 12), 0.35, 'sine', 0.1, 0, i * 0.07)); },
    best() { if (quiet()) return; [0, 7, 12].forEach((s, i) => tone(880 * Math.pow(2, s / 12), 0.25, 'square', 0.04, 0, i * 0.06)); },
    win() {
      if (!prog.sound) return;
      [0, 4, 7, 12, 7, 12, 16, 19, 24].forEach((s, i) => tone(523.25 * Math.pow(2, s / 12), 0.4, 'triangle', 0.12, 0, i * 0.11));
      noise(1.2, 0.04, 6000, 0.9);
    },
  };
  const buzz = (p) => { if (prog.vibe && navigator.vibrate && run && !run.demo) try { navigator.vibrate(p); } catch (e) { /* ignore */ } };

  /* ---------- music: a small per-world sequencer ---------- */
  const PROGS = [
    [[48, 60, 64, 67], [45, 57, 60, 64], [41, 57, 60, 65], [43, 55, 59, 62]], // garden: C Am F G
    [[50, 62, 65, 69], [46, 58, 62, 65], [48, 60, 64, 67], [45, 57, 61, 64]], // dunes: Dm Bb C A
    [[45, 64, 67, 72], [41, 65, 69, 72], [48, 64, 67, 71], [43, 62, 67, 71]], // frost: Am F C G (high)
    [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [40, 52, 55, 59]], // neon: Am F G Em
    [[40, 52, 55, 59], [36, 48, 52, 55], [38, 50, 53, 57], [35, 47, 50, 54]], // inferno: Em C D Bm
  ];
  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const mus = { on: false, step: 0, next: 0, timer: 0 };
  function musicTarget() {
    if (!prog.music || !ac || !musicBus) return 0;
    if (state === 'play' || state === 'ready') return 0.2;
    if (state === 'menu') return 0.14;
    return 0.05;
  }
  function musicTick() {
    if (!ac || !musicBus) return;
    const tgt = musicTarget();
    musicBus.gain.setTargetAtTime(tgt, ac.currentTime, 0.3);
    if (tgt === 0 && musicBus.gain.value < 0.005) { mus.next = ac.currentTime; return; }
    const M = run ? run.M : MODES[prog.mode];
    const mm = M.th.music;
    const lvl = run && !run.demo ? run.level : 1;
    const bpm = 98 + Math.min(34, (lvl - 1) * 3) + M.pips * 3;
    const sd = 60 / bpm / 4;
    if (mus.next < ac.currentTime) mus.next = ac.currentTime + 0.05;
    while (mus.next < ac.currentTime + 0.12) {
      const t0 = mus.next - ac.currentTime, s = mus.step % 16, bar = Math.floor(mus.step / 16) % 4;
      const ch = PROGS[mm.prog][bar];
      if (s === 0 || s === 8 || (s === 14 && M.pips >= 3)) tone(midi(ch[0] - 12), sd * 7, 'triangle', 0.16, 0, t0, musicBus);
      if (s % 2 === 0) {
        const n = ch[1 + ((s / 2) % 3)] + (s >= 8 && mm.bell ? 12 : 0);
        tone(midi(n), sd * (mm.bell ? 5 : 2.2), mm.wave, mm.wave === 'square' || mm.wave === 'sawtooth' ? 0.022 : 0.05, 0, t0, musicBus);
      }
      if (s % 4 === 2) noise(0.04, 0.03, 7000, t0, musicBus, 1);
      if (s === 4 || s === 12) noise(0.08, 0.05, 1800, t0, musicBus, 0.7);
      mus.next += sd; mus.step++;
    }
  }
  setInterval(musicTick, 40);

  /* ---------- canvas ---------- */
  const stage = $('stage'), cv = $('view'), ctx = cv.getContext('2d');
  const layer = document.createElement('canvas'), lctx = layer.getContext('2d');
  let W = 0, H = 0, DPR = 1, C = 20, bx = 0, by = 0, bw = 0, bh = 0;
  let bgCache = null, boardCache = null, cacheKey = '';

  /* ---------- game state ---------- */
  let state = 'menu';
  let run = null;
  let now = 0, last = 0;
  let shake = 0, shakeX = 0, shakeY = 0;
  const parts = [], floats = [], amb = [];
  let shownScore = 0, scoreTarget = 0;

  const levelBase = (M, L) => 80 * M.mult * (L - 1) * L / 2; // score needed to reach level L
  function levelFor(M, score) { let L = 1; while (score >= levelBase(M, L + 1)) L++; return L; }
  const speedOf = (R) => {
    let s = Math.min(R.M.max, R.M.speed + R.M.accel * (R.level - 1));
    if (R.demo) s = R.M.speed + 1.4;
    if (R.pw.slow > R.time) s *= 0.62;
    return s;
  };

  function newRun(mi, demo) {
    const M = MODES[mi], cols = M.cols, rows = M.rows, N = cols * rows;
    const R = {
      M, mi, demo, cols, rows, wall: new Uint8Array(N), born: new Float32Array(N), occ: new Uint8Array(N), uniq: 0, free: 0,
      body: [], dir: { x: 0, y: -1 }, mdir: { x: 0, y: -1 }, pdir: { x: 0, y: -1 }, removed: null, grow: 0, q: [], items: [],
      score: 0, fruit: 0, level: 1, combo: 0, comboEnd: 0, comboWin: 1, comboMax: 0, gold: 0, coinsPicked: 0, coinsRun: 0,
      pw: { slow: 0, ghost: 0, x2: 0 }, acc: 0, time: 0, bulges: [], medals: 0, revives: 0, bestBeat: false, dead: null,
      burst: null, won: null, blink: 2, blinkT: 0, tongue: 3, chomp: 0, lenMax: 3, eatT: -9, landed: new Set(),
    };
    R.born.fill(-10);
    if (M.maze) {
      const L = pick(MAZES);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if ((L[y] || '')[x] === '#') R.wall[y * cols + x] = 1;
    }
    const sx = Math.floor(cols / 2), sy = rows - 4;
    for (let y = sy - 5; y < rows; y++) for (let x = sx - 1; x <= sx + 1; x++) if (y >= 0) R.wall[y * cols + x] = 0;
    sealPockets(R, sx, sy);
    R.body = [{ x: sx, y: sy }, { x: sx, y: sy + 1 }, { x: sx, y: sy + 2 }];
    for (const c of R.body) occAdd(R, c.x, c.y);
    R.free = countFree(R);
    if (M.bricks) addWalls(R, M.bricks, true);
    spawnFruit(R);
    return R;
  }
  const idx = (R, x, y) => y * R.cols + x;
  function occAdd(R, x, y) { const i = idx(R, x, y); if (R.occ[i]++ === 0 && !R.wall[i]) R.uniq++; }
  function occDel(R, x, y) { const i = idx(R, x, y); if (--R.occ[i] === 0 && !R.wall[i]) R.uniq--; }
  function countFree(R) { let n = 0; for (let i = 0; i < R.wall.length; i++) if (!R.wall[i]) n++; return n; }
  function nbrs(R, x, y, wrap) {
    const out = [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= R.cols || ny >= R.rows) { if (!wrap) continue; nx = (nx + R.cols) % R.cols; ny = (ny + R.rows) % R.rows; }
      out.push([nx, ny]);
    }
    return out;
  }
  // walls can leave little rooms the snake can never reach: fill them in so "every tile" means every reachable tile
  function sealPockets(R, sx, sy) {
    const seen = new Uint8Array(R.wall.length), st = [[sx, sy]];
    seen[idx(R, sx, sy)] = 1;
    while (st.length) { const [x, y] = st.pop(); for (const [nx, ny] of nbrs(R, x, y, R.M.wrap)) { const i = idx(R, nx, ny); if (!seen[i] && !R.wall[i]) { seen[i] = 1; st.push([nx, ny]); } } }
    for (let i = 0; i < R.wall.length; i++) if (!R.wall[i] && !seen[i]) R.wall[i] = 1;
  }
  function connectedFree(R) {
    let start = -1, total = 0;
    for (let i = 0; i < R.wall.length; i++) if (!R.wall[i]) { total++; if (start < 0) start = i; }
    if (start < 0) return true;
    const seen = new Uint8Array(R.wall.length), st = [start]; seen[start] = 1; let n = 1;
    while (st.length) {
      const i = st.pop(), x = i % R.cols, y = (i / R.cols) | 0;
      for (const [nx, ny] of nbrs(R, x, y, R.M.wrap)) { const j = idx(R, nx, ny); if (!seen[j] && !R.wall[j]) { seen[j] = 1; n++; st.push(j); } }
    }
    return n === total;
  }
  const freeNbrs = (R, x, y) => nbrs(R, x, y, R.M.wrap).filter(([nx, ny]) => !R.wall[idx(R, nx, ny)]).length;
  function wrapDist(R, a, b) {
    let dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
    if (R.M.wrap) { dx = Math.min(dx, R.cols - dx); dy = Math.min(dy, R.rows - dy); }
    return dx + dy;
  }
  const itemAt = (R, x, y) => R.items.find((it) => it.x === x && it.y === y);
  // drop new walls where they will not trap the snake: away from the head and its path, never sealing off a room,
  // and never leaving a dead-end tile behind
  function addWalls(R, n, quietly) {
    let added = 0, tries = 0;
    const h = R.body[0], cap = Math.floor(R.cols * R.rows * R.M.cap);
    let wallsNow = R.cols * R.rows - R.free;
    while (added < n && tries < 400 && wallsNow < cap) {
      tries++;
      const x = ri(R.cols), y = ri(R.rows), i = idx(R, x, y);
      if (R.wall[i] || R.occ[i] || itemAt(R, x, y)) continue;
      if (wrapDist(R, h, { x, y }) < 4) continue;
      let ahead = false;
      for (let s = 1; s <= 6; s++) { const ax = h.x + R.dir.x * s, ay = h.y + R.dir.y * s; if (ax === x && ay === y) ahead = true; }
      if (ahead) continue;
      R.wall[i] = 1;
      let ok = connectedFree(R);
      if (ok) for (const [nx, ny] of nbrs(R, x, y, R.M.wrap)) if (!R.wall[idx(R, nx, ny)] && freeNbrs(R, nx, ny) < 2) { ok = false; break; }
      if (!ok) { R.wall[i] = 0; continue; }
      R.born[i] = quietly ? -10 : R.time + added * 0.09;
      added++; wallsNow++; R.free--;
    }
    return added;
  }
  function emptyCell(R, minD = 2) {
    const cands = [];
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const i = idx(R, x, y);
      if (R.wall[i] || R.occ[i] || itemAt(R, x, y)) continue;
      cands.push({ x, y });
    }
    if (!cands.length) return null;
    const far = cands.filter((c) => wrapDist(R, c, R.body[0]) >= minD);
    return pick(far.length ? far : cands);
  }
  function spawnFruit(R) {
    const c = emptyCell(R, 3);
    if (!c) return false;
    R.items.push({ kind: 'fruit', x: c.x, y: c.y, born: R.time, life: 0 });
    const d = wrapDist(R, c, R.body[0]);
    R.comboWin = d / Math.max(4, speedOf(R)) + R.M.slack;
    R.comboEnd = R.time + R.comboWin;
    return true;
  }
  function spawnExtra(R, kind, life) {
    const c = emptyCell(R, 3);
    if (c) R.items.push({ kind, x: c.x, y: c.y, born: R.time, life: R.time + life });
  }

  /* ---------- one step of the snake ---------- */
  function stepDir(a, b) {
    let dx = b.x - a.x, dy = b.y - a.y;
    if (dx > 1) dx = -1; else if (dx < -1) dx = 1;
    if (dy > 1) dy = -1; else if (dy < -1) dy = 1;
    return { x: dx, y: dy };
  }
  const jump = (a, b) => Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1;
  const blocked = (R, x, y, ghost) => {
    if (x < 0 || y < 0 || x >= R.cols || y >= R.rows) { if (R.M.wrap || ghost) { x = (x + R.cols) % R.cols; y = (y + R.rows) % R.rows; } else return true; }
    if (ghost) return false;
    const i = idx(R, x, y), tail = R.body[R.body.length - 1];
    if (R.wall[i]) return true;
    if (R.occ[i] && !(R.grow === 0 && tail.x === x && tail.y === y && R.occ[i] === 1)) return true;
    return false;
  };

  function tick(R) {
    if (R.demo || AUTO) aiSteer(R);
    let turned = false;
    while (R.q.length) {
      const d = R.q.shift();
      if ((d.x === -R.mdir.x && d.y === -R.mdir.y) || (d.x === R.mdir.x && d.y === R.mdir.y)) continue;
      R.dir = d; turned = true; break;
    }
    const ghost = R.pw.ghost > R.time;
    const h = R.body[0];
    let nx = h.x + R.dir.x, ny = h.y + R.dir.y;
    if (nx < 0 || ny < 0 || nx >= R.cols || ny >= R.rows) {
      if (R.M.wrap || ghost) { nx = (nx + R.cols) % R.cols; ny = (ny + R.rows) % R.rows; } else return crash(R, 'wall');
    }
    if (!ghost && blocked(R, nx, ny, false)) return crash(R, R.wall[idx(R, nx, ny)] ? 'rock' : 'self');
    if (turned) SFX.turn();
    if (R.grow > 0) { R.grow--; R.removed = null; } else { const t = R.body.pop(); occDel(R, t.x, t.y); R.removed = t; }
    R.body.unshift({ x: nx, y: ny });
    occAdd(R, nx, ny);
    R.pdir = R.mdir; R.mdir = { x: R.dir.x, y: R.dir.y };
    const it = itemAt(R, nx, ny);
    if (it) eat(R, it);
    if (!R.won && !R.dead && (R.free - R.uniq <= 0 || R.body.length + R.grow >= R.free)) win(R);
  }

  function eat(R, it) {
    R.items.splice(R.items.indexOf(it), 1);
    const p = cellPx(it.x, it.y);
    if (it.kind === 'fruit' || it.kind === 'gold') {
      const gold = it.kind === 'gold';
      R.grow++;
      if (!gold) R.fruit++; else R.gold++;
      R.combo = R.time <= R.comboEnd || gold && R.combo > 0 ? R.combo + 1 : 1;
      R.comboMax = Math.max(R.comboMax, R.combo);
      const cm = 1 + 0.5 * (Math.min(R.combo, 9) - 1);
      const base = (10 + 5 * (R.level - 1)) * R.M.mult;
      const pts = Math.round(base * cm * (R.pw.x2 > R.time ? 2 : 1) * (gold ? 5 : 1));
      R.score += pts;
      R.bulges.push(R.time);
      R.chomp = 1; R.eatT = R.time;
      if (!R.demo) {
        SFX.eat(R.combo); if (gold) SFX.gold();
        buzz(gold ? [12, 30, 12] : 8);
        burst(p.x, p.y, gold ? ['#fff3b0', '#ffd34d', '#ffb52a'] : fruitColors(R.M.fruit), gold ? 26 : 14, C * (gold ? 0.16 : 0.12));
        ring(p.x, p.y, gold ? '#ffd34d' : '#ffffff');
        floatText(p.x, p.y - C * 0.4, '+' + fmt(pts), R.combo >= 3 ? '#ffd34d' : '#ffffff', R.combo >= 3 ? 1.25 : 1);
        if (R.combo >= 2) floatText(p.x, p.y - C * 1.05, '×' + R.combo + ' combo', '#ff7aa8', 0.7, 0.1);
        shake = Math.max(shake, gold ? 0.35 : 0.12 + Math.min(0.2, R.combo * 0.03));
        if (gold) { flash('gold'); addCoins(3); }
        GS.bump && $('scoreN') && GS.bump('scoreN');
        if (R.combo >= 2) GS.bump && GS.bump('combo');
        if (!R.bestBeat && bestOf(R.M.id).score > 0 && R.score > bestOf(R.M.id).score) {
          R.bestBeat = true; SFX.best(); toast('New best!', 'gold');
          confetti(W / 2, by + bh * 0.3, 40);
        }
      }
      if (!gold) {
        spawnFruit(R);
        const has = (k) => R.items.some((x) => x.kind === k);
        if (!has('gold') && Math.random() < R.M.gold && R.fruit > 2) spawnExtra(R, 'gold', 7);
        if (!R.demo && !has('coin') && Math.random() < 0.12) spawnExtra(R, 'coin', 8);
        if (!R.demo && R.level >= 2 && !R.items.some((x) => POWER[x.kind]) && Math.random() < 0.1) spawnExtra(R, pick(['slow', 'ghost', 'x2']), 9);
      }
      const L = levelFor(R.M, R.score);
      if (L > R.level) { R.level = L; levelUp(R); }
      R.lenMax = Math.max(R.lenMax, R.body.length + R.grow);
      if (!R.demo) { checkMedals(R); missionLive(R); }
    } else if (it.kind === 'coin') {
      R.coinsPicked++; addCoins(5); SFX.coin(); buzz(6);
      burst(p.x, p.y, ['#fff3b0', '#ffd34d', '#e8a11c'], 12, C * 0.1);
      floatText(p.x, p.y - C * 0.4, '+5', '#ffd34d', 0.9);
      missionLive(R);
    } else if (POWER[it.kind]) {
      R.pw[it.kind] = R.time + POWER[it.kind];
      SFX.power(); buzz([10, 20, 10]);
      ring(p.x, p.y, it.kind === 'slow' ? '#3fa9ff' : it.kind === 'ghost' ? '#b49bff' : '#ff9a2a');
      burst(p.x, p.y, [it.kind === 'slow' ? '#9fd8ff' : it.kind === 'ghost' ? '#d8ccff' : '#ffd08a', '#ffffff'], 16, C * 0.1);
      toast(it.kind === 'slow' ? 'Slow-mo!' : it.kind === 'ghost' ? 'Ghost mode!' : 'Double points!');
      if (!R.demo) { mission('power', 1, true); }
    }
  }

  function levelUp(R) {
    if (R.demo) return;
    let n = 0;
    if (R.M.add) n = addWalls(R, R.M.add, false);
    const fast = R.M.speed + R.M.accel * (R.level - 1) <= R.M.max;
    $('bannerKick').textContent = n ? (R.M.walls === 'ice' ? 'Ice incoming!' : R.M.walls === 'lava' ? 'Lava rocks!' : 'New walls!') : fast ? 'Speed up!' : 'Keep going!';
    $('bannerName').textContent = 'Level ' + R.level;
    const b = $('banner'); b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    SFX.level(); if (n) setTimeout(SFX.drop, 380);
    buzz([15, 40, 15]);
    flash('white');
    confetti(W / 2, by + bh * 0.4, 30);
    GS.bump && GS.bump('lvlChip');
  }

  function checkMedals(R) {
    const f = (R.uniq / R.free) * 100;
    while (R.medals < 3 && f >= MEDALS[R.medals]) {
      const m = R.medals++;
      addCoins(MEDAL_COINS[m]);
      toast(`<i class="med" style="background:${['#cd7f32', '#c4ccd8', '#f0b51e'][m]}"></i>${['Bronze', 'Silver', 'Gold'][m]} fill · ${MEDALS[m]}% <i class="coin sm"></i>+${MEDAL_COINS[m]}`, 'medal');
      SFX.medal(); confetti(W / 2, by + bh * 0.25, 50);
    }
  }

  function crash(R, cause) {
    if (R.demo) { R.dead = { cause, t: now }; R.burst = { t0: now + 0.3, gap: 0.02 }; return; }
    R.dead = { cause, t: now };
    state = 'dying';
    SFX.crash(); buzz([40, 30, 80]);
    shake = 0.9; flash('red');
    const h = R.body[0], p = cellPx(h.x + R.dir.x * 0.5, h.y + R.dir.y * 0.5);
    burst(p.x, p.y, ['#ffffff', '#ffd1d1', '#ff7a7a'], 18, C * 0.1);
    hideHud(false);
    GS.fail(cause);
  }

  function win(R) {
    R.won = { t: now };
    if (R.demo) { R.burst = { t0: now + 1.2, gap: 0.015 }; return; }
    state = 'won';
    R.score += Math.round(2000 * R.M.mult);
    SFX.win(); buzz([30, 50, 30, 50, 80]);
    flash('white');
    for (let i = 0; i < 4; i++) setTimeout(() => confetti(rand(W * 0.2, W * 0.8), by + bh * rand(0.2, 0.5), 70), i * 280);
    GS.win(3);
    setTimeout(() => endRun(true), 2300);
  }

  /* ---------- demo snake for the menu ---------- */
  function aiSteer(R) {
    const h = R.body[0], fruit = R.items.find((i) => i.kind === 'fruit');
    const N = R.cols * R.rows, prev = new Int32Array(N).fill(-1), start = idx(R, h.x, h.y);
    const dirs = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
    const ok = (x, y) => !blocked(R, x, y, false);
    const wrapC = (x, y) => (x < 0 || y < 0 || x >= R.cols || y >= R.rows) ? (R.M.wrap ? [(x + R.cols) % R.cols, (y + R.rows) % R.rows] : null) : [x, y];
    if (fruit) {
      const qu = [start]; prev[start] = start; let found = -1;
      while (qu.length) {
        const i = qu.shift(), x = i % R.cols, y = (i / R.cols) | 0;
        if (x === fruit.x && y === fruit.y) { found = i; break; }
        for (const d of dirs) {
          const c = wrapC(x + d.x, y + d.y); if (!c) continue;
          const j = idx(R, c[0], c[1]);
          if (prev[j] >= 0 || (i === start && d.x === -R.mdir.x && d.y === -R.mdir.y) || !ok(c[0], c[1])) continue;
          prev[j] = i; qu.push(j);
        }
      }
      if (found >= 0) {
        let j = found; while (prev[j] !== start) j = prev[j];
        const jx = j % R.cols, jy = (j / R.cols) | 0;
        const d = stepDir(h, { x: jx, y: jy });
        if (space(R, jx, jy) > R.body.length * 0.6) { R.q = [d]; return; }
      }
    }
    let best = null, bs = -1;
    for (const d of dirs) {
      if (d.x === -R.mdir.x && d.y === -R.mdir.y) continue;
      const c = wrapC(h.x + d.x, h.y + d.y); if (!c || !ok(c[0], c[1])) continue;
      const s = space(R, c[0], c[1]); if (s > bs) { bs = s; best = d; }
    }
    if (best) R.q = [best];
  }
  function space(R, x, y) {
    const seen = new Uint8Array(R.cols * R.rows), st = [[x, y]]; seen[idx(R, x, y)] = 1; let n = 0;
    while (st.length && n < 200) {
      const [cx, cy] = st.pop(); n++;
      for (const [nx, ny] of nbrs(R, cx, cy, R.M.wrap)) { const i = idx(R, nx, ny); if (!seen[i] && !R.wall[i] && !R.occ[i]) { seen[i] = 1; st.push([nx, ny]); } }
    }
    return n;
  }

  /* ---------- effects ---------- */
  const cellPx = (x, y) => ({ x: bx + (x + 0.5) * C, y: by + (y + 0.5) * C });
  function burst(x, y, cols, n, r) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), s = rand(60, 260);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, g: 380, life: rand(0.35, 0.7), max: 0.7, r: rand(r * 0.5, r * 1.3), c: pick(cols), kind: Math.random() < 0.3 ? 'star' : 'dot' });
    }
  }
  function ring(x, y, c) { parts.push({ x, y, vx: 0, vy: 0, g: 0, life: 0.45, max: 0.45, r: C * 0.3, c, kind: 'ring' }); }
  function confetti(x, y, n) {
    const cols = ['#ff5d73', '#ffd34d', '#5fe08a', '#4aa8ff', '#b47bff', '#ff9a3a', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = rand(-Math.PI * 0.95, -Math.PI * 0.05), s = rand(180, 520);
      parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 600, life: rand(1, 1.8), max: 1.8, r: rand(3, 6), c: pick(cols), kind: 'conf', rot: rand(0, TAU), vr: rand(-12, 12) });
    }
  }
  function floatText(x, y, text, c, size = 1, delay = 0) { floats.push({ x, y, text, c, size, life: 1.0 + delay, max: 1.0, delay }); }
  function flash(cls) { const f = $('flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + cls; }
  function toast(html, cls = '') {
    const el = document.createElement('div');
    el.className = 'toast ' + cls; el.innerHTML = html;
    $('pops').append(el);
    setTimeout(() => el.remove(), 2300);
  }
  const fruitColors = (k) => ({ apple: ['#ff4d5e', '#ff8a8a', '#7be36a'], cherry: ['#e0284a', '#ff6b80', '#ffd0d6'], berry: ['#5b6cff', '#9aa6ff', '#e6ecff'], orb: ['#ff6ee0', '#7af2ff', '#ffffff'], fire: ['#ffb02a', '#ff5a2a', '#ffe27a'] })[k];

  /* ---------- layout and caches ---------- */
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    for (const c of [cv, layer]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); lctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const M = run ? run.M : MODES[prog.mode];
    let top, bottom;
    if (state === 'menu') {
      const lg = document.querySelector('.logo').getBoundingClientRect(), mb = document.querySelector('.mbottom').getBoundingClientRect();
      top = lg.bottom + 10; bottom = H - mb.top + 10;
      if (H - top - bottom < 160) { top = 60; bottom = 40; }
    } else {
      const hud = $('hud'); const wasHidden = hud.hidden; hud.hidden = false;
      top = document.querySelector('.fxrow').getBoundingClientRect().bottom + 4; hud.hidden = wasHidden;
      bottom = 14;
    }
    const aw = W - 28, ah = Math.max(100, H - top - bottom);
    C = Math.max(8, Math.floor(Math.min(aw / M.cols, ah / M.rows)));
    bw = C * M.cols; bh = C * M.rows;
    bx = Math.round((W - bw) / 2); by = Math.round(top + (ah - bh) * (state === 'menu' ? 0.5 : 0.3));
    cacheKey = '';
    amb.length = 0;
    for (let i = 0; i < 34; i++) amb.push(newAmb(M, true));
  }

  function setWorld(M) {
    const r = document.documentElement.style;
    r.setProperty('--bg1', M.th.bg[0]); r.setProperty('--bg2', M.th.bg[1]);
    r.setProperty('--acc', M.th.acc); r.setProperty('--acc2', M.th.acc2);
    document.querySelector('meta[name=theme-color]').setAttribute('content', M.th.bg[0]);
  }
  function newAmb(M, anywhere) {
    const k = M.th.amb;
    const p = { x: rand(0, W), y: anywhere ? rand(0, H) : 0, r: rand(1, 3), a: rand(0.2, 0.7), ph: rand(0, TAU), vx: 0, vy: 0 };
    if (k === 'snow') { p.vy = rand(18, 45); p.vx = rand(-10, 10); p.y = anywhere ? p.y : -5; p.r = rand(1.2, 3.2); }
    else if (k === 'embers') { p.vy = -rand(25, 70); p.vx = rand(-12, 12); p.y = anywhere ? p.y : H + 5; p.r = rand(1, 2.6); }
    else if (k === 'dust') { p.vx = rand(14, 40); p.vy = rand(-4, 4); p.x = anywhere ? p.x : -5; p.r = rand(0.8, 2); }
    else if (k === 'pollen') { p.vy = -rand(4, 14); p.vx = rand(-8, 8); p.y = anywhere ? p.y : H + 5; p.r = rand(1.2, 2.6); }
    else { p.r = rand(0.6, 1.8); }
    return p;
  }

  function rrect(g, x, y, w, h, r) {
    if (g.roundRect) { g.beginPath(); g.roundRect(x, y, w, h, r); return; }
    const R = Array.isArray(r) ? r : [r, r, r, r];
    g.beginPath(); g.moveTo(x + R[0], y); g.lineTo(x + w - R[1], y); g.quadraticCurveTo(x + w, y, x + w, y + R[1]);
    g.lineTo(x + w, y + h - R[2]); g.quadraticCurveTo(x + w, y + h, x + w - R[2], y + h); g.lineTo(x + R[3], y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - R[3]); g.lineTo(x, y + R[0]); g.quadraticCurveTo(x, y, x + R[0], y); g.closePath();
  }
  function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w * DPR); c.height = Math.ceil(h * DPR); const g = c.getContext('2d'); g.setTransform(DPR, 0, 0, DPR, 0, 0); return [c, g]; }

  function buildCaches(M) {
    const th = M.th;
    // page background
    const [bc, bg] = mkCanvas(W, H);
    const gr = bg.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, th.bg[0]); gr.addColorStop(1, th.bg[1]);
    bg.fillStyle = gr; bg.fillRect(0, 0, W, H);
    const blob = (x, y, r, c, a) => { const g2 = bg.createRadialGradient(x, y, 0, x, y, r); g2.addColorStop(0, c.replace('A', a)); g2.addColorStop(1, c.replace('A', 0)); bg.fillStyle = g2; bg.fillRect(x - r, y - r, r * 2, r * 2); };
    if (M.id === 'garden') { blob(W * 0.2, H * 0.1, W * 0.7, 'rgba(255,250,200,A)', 0.18); blob(W * 0.9, H * 0.9, W * 0.6, 'rgba(120,220,120,A)', 0.12); }
    if (M.id === 'dunes') { blob(W * 0.5, H * 1.0, W * 0.9, 'rgba(255,210,120,A)', 0.35); blob(W * 0.8, H * 0.15, W * 0.12, 'rgba(255,240,200,A)', 0.6); }
    if (M.id === 'frost') { blob(W * 0.8, H * 0.1, W * 0.5, 'rgba(160,200,255,A)', 0.25); blob(W * 0.1, H * 0.7, W * 0.6, 'rgba(120,255,230,A)', 0.07); }
    if (M.id === 'neon') {
      blob(W * 0.5, H * 0.85, W * 0.8, 'rgba(255,80,220,A)', 0.22);
      bg.strokeStyle = 'rgba(255,110,224,0.16)'; bg.lineWidth = 1;
      for (let i = 0; i < 14; i++) { const y = H * 0.72 + Math.pow(i / 14, 2) * H * 0.3; bg.beginPath(); bg.moveTo(0, y); bg.lineTo(W, y); bg.stroke(); }
      for (let i = -12; i <= 12; i++) { bg.beginPath(); bg.moveTo(W / 2 + i * 12, H * 0.72); bg.lineTo(W / 2 + i * 90, H); bg.stroke(); }
    }
    if (M.id === 'inferno') { blob(W * 0.5, H * 1.05, W, 'rgba(255,110,40,A)', 0.4); blob(W * 0.1, H * 0.2, W * 0.4, 'rgba(255,60,30,A)', 0.1); }
    bgCache = bc;

    // the board, its rim and its decoration
    const pad = Math.ceil(C * 0.9);
    const [kc, kg] = mkCanvas(bw + pad * 2, bh + pad * 2);
    const ox = pad, oy = pad, rim = C * 0.3, rad = C * th.rad + rim;
    kg.save();
    kg.shadowColor = 'rgba(0,0,0,0.45)'; kg.shadowBlur = C * 0.9; kg.shadowOffsetY = C * 0.3;
    kg.fillStyle = th.rimD; rrect(kg, ox - rim, oy - rim + C * 0.16, bw + rim * 2, bh + rim * 2, rad); kg.fill();
    kg.restore();
    kg.fillStyle = th.rimD; rrect(kg, ox - rim, oy - rim + C * 0.16, bw + rim * 2, bh + rim * 2, rad); kg.fill();
    const rg = kg.createLinearGradient(0, oy - rim, 0, oy + bh + rim);
    rg.addColorStop(0, th.rimL); rg.addColorStop(0.08, th.rim); rg.addColorStop(1, th.rim);
    kg.fillStyle = rg; rrect(kg, ox - rim, oy - rim, bw + rim * 2, bh + rim * 2, rad); kg.fill();
    if (M.id === 'neon') {
      kg.fillStyle = '#0b0620'; rrect(kg, ox - rim, oy - rim, bw + rim * 2, bh + rim * 2, rad); kg.fill();
      for (const [w, a] of [[C * 0.5, 0.15], [C * 0.25, 0.3], [2.5, 1]]) { kg.strokeStyle = th.rim; kg.globalAlpha = a; kg.lineWidth = w; rrect(kg, ox - rim * 0.5, oy - rim * 0.5, bw + rim, bh + rim, rad - rim * 0.5); kg.stroke(); }
      kg.globalAlpha = 1;
    }
    kg.save();
    rrect(kg, ox, oy, bw, bh, Math.max(2, rad - rim)); kg.clip();
    for (let y = 0; y < M.rows; y++) for (let x = 0; x < M.cols; x++) { kg.fillStyle = (x + y) % 2 ? th.b : th.a; kg.fillRect(ox + x * C, oy + y * C, C + 0.5, C + 0.5); }
    decorate(kg, M, ox, oy);
    const ig = kg.createLinearGradient(0, oy, 0, oy + C * 0.7);
    ig.addColorStop(0, 'rgba(0,0,0,0.18)'); ig.addColorStop(1, 'rgba(0,0,0,0)');
    kg.fillStyle = ig; kg.fillRect(ox, oy, bw, C * 0.7);
    kg.restore();
    if (M.id === 'frost') { // snow piled on the top rim
      kg.fillStyle = '#ffffff';
      for (let x = ox - rim * 0.6; x < ox + bw + rim * 0.6; x += C * 0.45) { kg.beginPath(); kg.arc(x, oy - rim * 0.75, rand(C * 0.16, C * 0.28), 0, TAU); kg.fill(); }
      kg.fillRect(ox - rim * 0.5, oy - rim * 0.8, bw + rim, rim * 0.5);
    }
    if (M.id === 'garden') { // little flowers on the hedge rim
      for (let i = 0; i < 16; i++) {
        const side = ri(4), u = Math.random();
        const x = side < 2 ? ox - rim + u * (bw + rim * 2) : side === 2 ? ox - rim * 0.5 : ox + bw + rim * 0.5;
        const y = side === 0 ? oy - rim * 0.5 : side === 1 ? oy + bh + rim * 0.5 : oy - rim + u * (bh + rim * 2);
        kg.fillStyle = pick(['#ffffff', '#ffd6e8', '#fff2a6']);
        for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; kg.beginPath(); kg.arc(x + Math.cos(a) * C * 0.07, y + Math.sin(a) * C * 0.07, C * 0.06, 0, TAU); kg.fill(); }
        kg.fillStyle = '#ffc93a'; kg.beginPath(); kg.arc(x, y, C * 0.045, 0, TAU); kg.fill();
      }
    }
    boardCache = { c: kc, pad };
    cacheKey = M.id + W + 'x' + H + ':' + C;
  }

  function decorate(g, M, ox, oy) {
    const cells = M.cols * M.rows;
    if (M.th.deco === 'grass') {
      g.strokeStyle = 'rgba(60,130,40,0.35)'; g.lineWidth = Math.max(1, C * 0.05); g.lineCap = 'round';
      for (let i = 0; i < cells * 0.35; i++) {
        const x = ox + rand(0, M.cols * C), y = oy + rand(0, M.rows * C), s = C * rand(0.08, 0.14);
        g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x, y + s * 0.4); g.lineTo(x + s * 0.2, y - s * 1.3); g.moveTo(x, y + s * 0.4); g.lineTo(x + s, y - s * 0.8); g.stroke();
      }
      for (let i = 0; i < cells * 0.05; i++) { g.fillStyle = pick(['rgba(255,255,255,0.55)', 'rgba(255,230,120,0.6)']); g.beginPath(); g.arc(ox + rand(0, M.cols * C), oy + rand(0, M.rows * C), C * 0.05, 0, TAU); g.fill(); }
    } else if (M.th.deco === 'sand') {
      g.strokeStyle = 'rgba(180,120,60,0.16)'; g.lineWidth = Math.max(1, C * 0.05); g.lineCap = 'round';
      for (let i = 0; i < cells * 0.12; i++) { const x = ox + rand(0, M.cols * C), y = oy + rand(0, M.rows * C), w = C * rand(0.3, 0.7); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - C * 0.12, x + w, y); g.stroke(); }
      for (let i = 0; i < cells * 0.2; i++) { g.fillStyle = 'rgba(150,100,50,0.18)'; g.beginPath(); g.arc(ox + rand(0, M.cols * C), oy + rand(0, M.rows * C), C * rand(0.02, 0.05), 0, TAU); g.fill(); }
    } else if (M.th.deco === 'frost') {
      g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1;
      for (let i = 0; i < cells * 0.08; i++) {
        const x = ox + rand(0, M.cols * C), y = oy + rand(0, M.rows * C), s = C * rand(0.06, 0.12);
        g.beginPath(); for (let a = 0; a < 3; a++) { const an = a / 3 * Math.PI; g.moveTo(x - Math.cos(an) * s, y - Math.sin(an) * s); g.lineTo(x + Math.cos(an) * s, y + Math.sin(an) * s); } g.stroke();
      }
      g.strokeStyle = 'rgba(140,180,220,0.18)';
      for (let i = 0; i < 6; i++) { g.beginPath(); let x = ox + rand(0, M.cols * C), y = oy + rand(0, M.rows * C); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += rand(-C, C); y += rand(-C, C); g.lineTo(x, y); } g.stroke(); }
    } else if (M.th.deco === 'grid') {
      g.strokeStyle = 'rgba(120,230,255,0.13)'; g.lineWidth = 1;
      for (let x = 0; x <= M.cols; x++) { g.beginPath(); g.moveTo(ox + x * C, oy); g.lineTo(ox + x * C, oy + M.rows * C); g.stroke(); }
      for (let y = 0; y <= M.rows; y++) { g.beginPath(); g.moveTo(ox, oy + y * C); g.lineTo(ox + M.cols * C, oy + y * C); g.stroke(); }
      g.fillStyle = 'rgba(255,110,224,0.35)';
      for (let x = 0; x <= M.cols; x++) for (let y = 0; y <= M.rows; y++) if ((x + y) % 3 === 0) { g.beginPath(); g.arc(ox + x * C, oy + y * C, 1.1, 0, TAU); g.fill(); }
    } else if (M.th.deco === 'basalt') {
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = Math.max(1, C * 0.04);
      for (let i = 0; i < cells * 0.06; i++) { g.beginPath(); let x = ox + rand(0, M.cols * C), y = oy + rand(0, M.rows * C); g.moveTo(x, y); for (let s = 0; s < 3; s++) { x += rand(-C * 0.5, C * 0.5); y += rand(-C * 0.5, C * 0.5); g.lineTo(x, y); } g.stroke(); }
      for (let i = 0; i < cells * 0.05; i++) { g.fillStyle = 'rgba(255,120,40,0.25)'; g.beginPath(); g.arc(ox + rand(0, M.cols * C), oy + rand(0, M.rows * C), C * rand(0.03, 0.07), 0, TAU); g.fill(); }
    }
  }

  /* ---------- drawing: walls, items ---------- */
  function drawWalls(g, R) {
    const style = R.M.walls || 'ice';
    const t = now;
    const landed = (i) => R.wall[i] && R.time - R.born[i] >= 0.45;
    for (let y = 0; y < R.rows; y++) for (let x = 0; x < R.cols; x++) {
      const i = idx(R, x, y);
      if (!R.wall[i]) continue;
      const p = clamp((R.time - R.born[i]) / 0.45, 0, 1);
      if (p <= 0) continue;
      const solo = p < 1;
      const wl = !solo && x > 0 && landed(i - 1), wr = !solo && x < R.cols - 1 && landed(i + 1);
      const wu = !solo && y > 0 && landed(i - R.cols), wd = !solo && y < R.rows - 1 && landed(i + R.cols);
      const ins = C * 0.06, X = bx + x * C, Y = by + y * C;
      const l = X + (wl ? 0 : ins), r = X + C - (wr ? 0 : ins), tp = Y + (wu ? 0 : ins), bt = Y + C - (wd ? 0 : ins);
      const rr = C * 0.18, rad = [!wu && !wl ? rr : 0, !wu && !wr ? rr : 0, !wd && !wr ? rr : 0, !wd && !wl ? rr : 0];
      g.save();
      if (solo) {
        const s = lerp(1.9, 1, easeOutBack(p)), cx = X + C / 2, cy = Y + C / 2 - (1 - easeOut(p)) * C * 1.2;
        g.globalAlpha = Math.min(1, p * 2);
        g.translate(cx, cy); g.scale(s, s); g.translate(-X - C / 2, -Y - C / 2);
        if (p > 0.9 && !R.landed.has(i)) { R.landed.add(i); const q = cellPx(x, y); burst(q.x, q.y + C * 0.3, style === 'lava' ? ['#ff8a3d', '#5a2a1a'] : style === 'neon' ? ['#7af2ff', '#ff6ee0'] : ['#ffffff', '#cfe3f5'], 6, C * 0.08); }
      }
      if (style === 'ice') {
        g.fillStyle = '#3e5687'; rrect(g, l, tp + C * 0.08, r - l, bt - tp, rad); g.fill();
        const gg = g.createLinearGradient(0, tp, 0, bt); gg.addColorStop(0, '#9fb6e8'); gg.addColorStop(1, '#6a82bd');
        g.fillStyle = gg; rrect(g, l, tp, r - l, bt - tp - C * 0.04, rad); g.fill();
        if (!wu) { g.fillStyle = '#ffffff'; rrect(g, l + C * 0.04, tp, r - l - C * 0.08, C * 0.2, [rr, rr, C * 0.1, C * 0.1]); g.fill(); }
        g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = Math.max(1, C * 0.05); g.lineCap = 'round';
        g.beginPath(); g.moveTo(X + C * 0.3, Y + C * 0.45); g.lineTo(X + C * 0.42, Y + C * 0.33); g.stroke();
      } else if (style === 'lava') {
        g.fillStyle = '#0d0505'; rrect(g, l, tp + C * 0.08, r - l, bt - tp, rad); g.fill();
        const gg = g.createLinearGradient(0, tp, 0, bt); gg.addColorStop(0, '#6a3a30'); gg.addColorStop(1, '#3a1c18');
        g.fillStyle = gg; rrect(g, l, tp, r - l, bt - tp - C * 0.04, rad); g.fill();
        g.strokeStyle = 'rgba(255,120,50,0.55)'; g.lineWidth = Math.max(1, C * 0.05); rrect(g, l, tp, r - l, bt - tp - C * 0.04, rad); g.stroke();
        const pulse = 0.55 + 0.45 * Math.sin(t * 3 + x * 1.7 + y);
        g.strokeStyle = `rgba(255,${120 + pulse * 60 | 0},40,${0.5 + pulse * 0.5})`; g.lineWidth = Math.max(1.2, C * 0.07); g.lineCap = 'round';
        g.beginPath(); const s = (x * 7 + y * 13) % 3;
        if (s === 0) { g.moveTo(X + C * 0.2, Y + C * 0.3); g.lineTo(X + C * 0.45, Y + C * 0.5); g.lineTo(X + C * 0.4, Y + C * 0.75); }
        else if (s === 1) { g.moveTo(X + C * 0.7, Y + C * 0.2); g.lineTo(X + C * 0.55, Y + C * 0.45); g.lineTo(X + C * 0.75, Y + C * 0.7); }
        else { g.moveTo(X + C * 0.25, Y + C * 0.65); g.lineTo(X + C * 0.5, Y + C * 0.5); g.lineTo(X + C * 0.78, Y + C * 0.55); }
        g.stroke();
      } else { // neon
        g.fillStyle = '#2a1660'; rrect(g, l, tp, r - l, bt - tp, rad); g.fill();
        g.fillStyle = 'rgba(122,242,255,0.08)'; rrect(g, l, tp, r - l, (bt - tp) * 0.5, rad); g.fill();
        const glow = 0.7 + 0.3 * Math.sin(t * 2.4 + x * 0.6 + y * 0.4);
        g.lineCap = 'round';
        const edge = (x1, y1, x2, y2) => {
          for (const [w, a] of [[C * 0.32, 0.12], [C * 0.14, 0.35], [Math.max(1.4, C * 0.06), 1]]) {
            g.strokeStyle = `rgba(122,242,255,${a * glow})`; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
          }
        };
        if (!wu) edge(l + rad[0] * 0.5, tp, r - rad[1] * 0.5, tp);
        if (!wd) edge(l + rad[3] * 0.5, bt, r - rad[2] * 0.5, bt);
        if (!wl) edge(l, tp + rad[0] * 0.5, l, bt - rad[3] * 0.5);
        if (!wr) edge(r, tp + rad[1] * 0.5, r, bt - rad[2] * 0.5);
      }
      g.restore();
    }
  }

  function drawFruit(g, kind, x, y, r, t) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x + r * 0.08, y + r * 0.92, r * 0.7, r * 0.2, 0, 0, TAU); g.fill();
    const bob = Math.sin(t * 3.2) * r * 0.08; y += bob - r * 0.05;
    const shine = (sx, sy, s) => { g.fillStyle = 'rgba(255,255,255,0.75)'; g.beginPath(); g.ellipse(sx, sy, s, s * 0.6, -0.6, 0, TAU); g.fill(); };
    if (kind === 'apple' || kind === 'gold') {
      const gold = kind === 'gold';
      if (gold) { g.shadowColor = '#ffd34d'; g.shadowBlur = r * 1.2; }
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      gr.addColorStop(0, gold ? '#fff3b0' : '#ff7b86'); gr.addColorStop(1, gold ? '#e8a11c' : '#d8243e');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(x, y - r * 0.62);
      g.bezierCurveTo(x + r * 0.5, y - r * 1.05, x + r * 1.15, y - r * 0.45, x + r * 0.92, y + r * 0.25);
      g.bezierCurveTo(x + r * 0.75, y + r * 0.9, x + r * 0.25, y + r * 1.0, x, y + r * 0.82);
      g.bezierCurveTo(x - r * 0.25, y + r * 1.0, x - r * 0.75, y + r * 0.9, x - r * 0.92, y + r * 0.25);
      g.bezierCurveTo(x - r * 1.15, y - r * 0.45, x - r * 0.5, y - r * 1.05, x, y - r * 0.62);
      g.fill(); g.shadowBlur = 0;
      g.strokeStyle = '#6b3f1e'; g.lineWidth = r * 0.14; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y - r * 0.55); g.quadraticCurveTo(x + r * 0.05, y - r * 0.95, x + r * 0.22, y - r * 1.1); g.stroke();
      g.fillStyle = gold ? '#9be86e' : '#5cc94a';
      g.beginPath(); g.ellipse(x + r * 0.45, y - r * 0.92, r * 0.34, r * 0.16, -0.5, 0, TAU); g.fill();
      shine(x - r * 0.42, y - r * 0.2, r * 0.2);
      if (gold) { const s = r * (0.3 + 0.15 * Math.sin(t * 6)); star(g, x + r * 0.7, y - r * 0.7, s, '#ffffff', t * 2); star(g, x - r * 0.8, y + r * 0.4, s * 0.6, '#fff6c2', -t * 2); }
    } else if (kind === 'cherry') {
      g.strokeStyle = '#4f7a2a'; g.lineWidth = r * 0.12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x - r * 0.42, y + r * 0.1); g.quadraticCurveTo(x - r * 0.2, y - r * 0.7, x + r * 0.15, y - r * 0.95);
      g.moveTo(x + r * 0.42, y + r * 0.2); g.quadraticCurveTo(x + r * 0.3, y - r * 0.5, x + r * 0.15, y - r * 0.95); g.stroke();
      g.fillStyle = '#6cc35a'; g.beginPath(); g.ellipse(x + r * 0.42, y - r * 0.95, r * 0.3, r * 0.13, 0.4, 0, TAU); g.fill();
      for (const [cx, cy] of [[x - r * 0.42, y + r * 0.35], [x + r * 0.42, y + r * 0.45]]) {
        const gr = g.createRadialGradient(cx - r * 0.15, cy - r * 0.15, r * 0.05, cx, cy, r * 0.52);
        gr.addColorStop(0, '#ff6b80'); gr.addColorStop(1, '#b8102e');
        g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r * 0.5, 0, TAU); g.fill();
        shine(cx - r * 0.17, cy - r * 0.15, r * 0.12);
      }
    } else if (kind === 'berry') {
      const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      gr.addColorStop(0, '#9fb0ff'); gr.addColorStop(1, '#3a3fc2');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 0.88, 0, TAU); g.fill();
      g.fillStyle = '#26286e';
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; g.beginPath(); g.moveTo(x, y - r * 0.55); g.lineTo(x + Math.cos(a) * r * 0.28, y - r * 0.55 + Math.sin(a) * r * 0.2); g.lineTo(x + Math.cos(a + 0.6) * r * 0.1, y - r * 0.55 + Math.sin(a + 0.6) * r * 0.08); g.fill(); }
      g.fillStyle = 'rgba(230,240,255,0.35)'; g.beginPath(); g.arc(x + r * 0.2, y + r * 0.25, r * 0.38, 0, TAU); g.fill();
      shine(x - r * 0.38, y - r * 0.15, r * 0.18);
    } else if (kind === 'orb') {
      const pulse = 1 + 0.08 * Math.sin(t * 5);
      g.shadowColor = '#ff6ee0'; g.shadowBlur = r * 1.4;
      const gr = g.createRadialGradient(x - r * 0.25, y - r * 0.25, r * 0.05, x, y, r * 0.9 * pulse);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, '#ff9cf0'); gr.addColorStop(1, '#b02bd8');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 0.8 * pulse, 0, TAU); g.fill(); g.shadowBlur = 0;
      g.strokeStyle = 'rgba(122,242,255,0.85)'; g.lineWidth = Math.max(1, r * 0.08);
      g.beginPath(); g.ellipse(x, y, r * 1.1, r * 0.35, t * 1.5, 0, TAU); g.stroke();
    } else if (kind === 'fire') {
      g.shadowColor = '#ff7a2a'; g.shadowBlur = r * 1.3;
      const fl = Math.sin(t * 12) * r * 0.08;
      g.fillStyle = '#ff5a2a';
      g.beginPath(); g.moveTo(x, y - r * 1.15 - fl); g.quadraticCurveTo(x + r * 0.95, y - r * 0.2, x + r * 0.7, y + r * 0.45);
      g.quadraticCurveTo(x, y + r * 1.1, x - r * 0.7, y + r * 0.45); g.quadraticCurveTo(x - r * 0.95, y - r * 0.2, x, y - r * 1.15 - fl); g.fill();
      g.shadowBlur = 0;
      g.fillStyle = '#ffb02a';
      g.beginPath(); g.moveTo(x, y - r * 0.6 + fl); g.quadraticCurveTo(x + r * 0.55, y + r * 0.05, x + r * 0.4, y + r * 0.45);
      g.quadraticCurveTo(x, y + r * 0.8, x - r * 0.4, y + r * 0.45); g.quadraticCurveTo(x - r * 0.55, y + r * 0.05, x, y - r * 0.6 + fl); g.fill();
      g.fillStyle = '#fff2a0'; g.beginPath(); g.ellipse(x, y + r * 0.35, r * 0.2, r * 0.26, 0, 0, TAU); g.fill();
    }
    g.restore();
  }
  function star(g, x, y, s, c, rot = 0) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, rr = i % 2 ? s * 0.32 : s; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill(); g.restore();
  }
  function drawCoin(g, x, y, r, t) {
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x, y + r * 0.9, r * 0.6, r * 0.18, 0, 0, TAU); g.fill();
    y += Math.sin(t * 3.5) * r * 0.1 - r * 0.05;
    const sx = Math.max(0.15, Math.abs(Math.cos(t * 2.6)));
    g.translate(x, y); g.scale(sx, 1);
    g.fillStyle = '#c98411'; g.beginPath(); g.arc(0, 0, r * 0.78, 0, TAU); g.fill();
    const gr = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r * 0.7);
    gr.addColorStop(0, '#fff6c2'); gr.addColorStop(0.5, '#ffd34d'); gr.addColorStop(1, '#eea21c');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.68, 0, TAU); g.fill();
    star(g, 0, 0, r * 0.38, '#e8961a', 0);
    g.restore();
  }
  function drawPower(g, kind, x, y, r, t) {
    const col = { slow: ['#6cc3ff', '#2a86e0'], ghost: ['#c6b6ff', '#7b5cf0'], x2: ['#ffc46a', '#f07a1a'] }[kind];
    g.save();
    y += Math.sin(t * 3) * r * 0.08;
    g.shadowColor = col[0]; g.shadowBlur = r * 0.9;
    const gr = g.createLinearGradient(0, y - r, 0, y + r); gr.addColorStop(0, col[0]); gr.addColorStop(1, col[1]);
    g.fillStyle = gr; rrect(g, x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64, r * 0.45); g.fill(); g.shadowBlur = 0;
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(1, r * 0.08); rrect(g, x - r * 0.82, y - r * 0.82, r * 1.64, r * 1.64, r * 0.45); g.stroke();
    g.fillStyle = '#fff'; g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.2, r * 0.13); g.lineCap = 'round';
    if (kind === 'slow') { g.beginPath(); g.arc(x, y, r * 0.45, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - r * 0.3); g.moveTo(x, y); g.lineTo(x + r * 0.22, y + r * 0.1); g.stroke(); }
    else if (kind === 'ghost') {
      g.beginPath(); g.moveTo(x - r * 0.4, y + r * 0.45); g.lineTo(x - r * 0.4, y - r * 0.05); g.arc(x, y - r * 0.05, r * 0.4, Math.PI, 0); g.lineTo(x + r * 0.4, y + r * 0.45);
      for (let i = 0; i < 3; i++) g.lineTo(x + r * 0.4 - (i + 0.5) * r * 0.267, y + r * (i % 2 ? 0.45 : 0.28));
      g.closePath(); g.fill();
      g.fillStyle = col[1]; g.beginPath(); g.arc(x - r * 0.14, y - r * 0.05, r * 0.08, 0, TAU); g.arc(x + r * 0.14, y - r * 0.05, r * 0.08, 0, TAU); g.fill();
    } else { g.font = `700 ${r * 0.85}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('×2', x, y + r * 0.04); }
    g.restore();
  }

  /* ---------- drawing: the snake ---------- */
  function hsl(h, s, l) { return `hsl(${h},${s}%,${l}%)`; }
  function colorAt(skin, k, t) {
    if (skin.rainbow) { const h = ((k * 16 - t * 120) % 360 + 360) % 360; return [hsl(h, 88, 62), hsl(h, 60, 32), hsl(h, 100, 88)]; }
    if (skin.pat === 'bands') return [Math.floor(k + 0.5) % 2 ? skin.pc : skin.body, skin.dark, skin.light];
    return [skin.body, skin.dark, skin.light];
  }
  /* segs: [{ax, ay, bx, by, k}], pats: [{x, y, dx, dy, k}], heads: [{x, y, ang}] (all in px) */
  function drawSnake(g, segs, pats, heads, Cs, skin, o) {
    const Wd = Cs * 0.76, L = o.len;
    const taper = (k) => { const r = L - k; return r < 4 ? 0.5 + 0.5 * clamp(r / 4, 0, 1) : 1; };
    const bul = (k) => { let a = 0; for (const b of o.bulges || []) a += 0.32 * Math.exp(-((k - b) * (k - b)) / 1.1); return a; };
    const wf = (k) => Wd * taper(k) * (1 + bul(k)) * (o.wave ? 1 + 0.12 * Math.sin(k * 0.9 - o.t * 10) : 1);
    const run = (pass) => {
      let cw = -1, cc = null, open = false;
      for (let i = segs.length - 1; i >= 0; i--) {
        const s = segs[i];
        const cols = colorAt(skin, s.k, o.t);
        let w = wf(s.k), c, ox = 0, oy = 0;
        if (pass === 0) { c = 'rgba(0,0,0,0.2)'; ox = Cs * 0.05; oy = Cs * 0.13; }
        else if (pass === 1) { c = cols[1]; w += Cs * 0.13; }
        else if (pass === 2) { c = cols[0]; }
        else if (pass === 3) { c = cols[2]; w *= 0.28; ox = -Wd * 0.13; oy = -Wd * 0.17; }
        else { c = o.glowC || cols[0]; w = w * 1.9 + Cs * 0.2; }
        w = Math.round(w * 4) / 4;
        if (w !== cw || c !== cc) { if (open) g.stroke(); g.beginPath(); g.lineWidth = w; g.strokeStyle = c; cw = w; cc = c; open = true; }
        g.moveTo(s.ax + ox, s.ay + oy); g.lineTo(s.bx + ox, s.by + oy);
      }
      if (open) g.stroke();
    };
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (o.glow) { g.globalAlpha = 0.16; run(4); g.globalAlpha = 1; }
    run(0); run(1); run(2);
    g.globalAlpha = 0.6; run(3); g.globalAlpha = 1;
    // pattern
    if (skin.pat !== 'none' && skin.pat !== 'bands') {
      for (const p of pats) {
        const w = wf(p.k), nx = -p.dy, ny = p.dx;
        g.fillStyle = skin.pc; g.strokeStyle = skin.pc;
        if (skin.pat === 'stripes') {
          if (Math.round(p.k) % 2) continue;
          g.lineWidth = Cs * 0.12; g.beginPath(); g.moveTo(p.x + nx * w * 0.34, p.y + ny * w * 0.34); g.lineTo(p.x - nx * w * 0.34, p.y - ny * w * 0.34); g.stroke();
        } else if (skin.pat === 'spots') {
          const sd = Math.round(p.k) % 2 ? 1 : -1;
          g.beginPath(); g.arc(p.x + nx * w * 0.18 * sd, p.y + ny * w * 0.18 * sd, w * 0.13, 0, TAU); g.fill();
        } else if (skin.pat === 'diamonds') {
          const s = w * 0.17; g.beginPath(); g.moveTo(p.x + p.dx * s * 1.3, p.y + p.dy * s * 1.3); g.lineTo(p.x + nx * s, p.y + ny * s); g.lineTo(p.x - p.dx * s * 1.3, p.y - p.dy * s * 1.3); g.lineTo(p.x - nx * s, p.y - ny * s); g.fill();
        } else if (skin.pat === 'stars') {
          if (Math.round(p.k) % 3) continue;
          star(g, p.x, p.y, w * 0.22 * (0.8 + 0.2 * Math.sin(o.t * 4 + p.k)), skin.pc, o.t);
        }
      }
    }
    if (skin.shine) {
      const sp = ((o.t * 14) % (L + 12)) - 6;
      g.globalAlpha = 0.7; g.strokeStyle = '#ffffff'; g.lineWidth = Wd * 0.35;
      g.beginPath();
      for (const s of segs) if (Math.abs(s.k - sp) < 1.2) { g.moveTo(s.ax, s.ay); g.lineTo(s.bx, s.by); }
      g.stroke(); g.globalAlpha = 1;
    }
    for (const h of heads) drawHead(g, h.x, h.y, h.ang, Cs, skin, o);
    g.restore();
  }

  function drawHead(g, x, y, ang, Cs, skin, o) {
    const cols = colorAt(skin, 0, o.t);
    const R = Cs * 0.46 * (1 + (o.chomp || 0) * 0.14);
    g.save();
    g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(x + Cs * 0.05, y + Cs * 0.13, R * 1.08, R, ang, 0, TAU); g.fill();
    g.translate(x, y); g.rotate(ang);
    g.fillStyle = cols[1]; g.beginPath(); g.ellipse(0, 0, R * 1.1 + Cs * 0.065, R + Cs * 0.065, 0, 0, TAU); g.fill();
    g.fillStyle = cols[0]; g.beginPath(); g.ellipse(0, 0, R * 1.1, R, 0, 0, TAU); g.fill();
    // a soft screen-space shine
    const sa = -ang, hx = Math.cos(sa) * -R * 0.3 - Math.sin(sa) * -R * 0.38, hy = Math.sin(sa) * -R * 0.3 + Math.cos(sa) * -R * 0.38;
    g.globalAlpha = 0.5; g.fillStyle = cols[2]; g.beginPath(); g.ellipse(hx, hy, R * 0.42, R * 0.22, sa - 0.6, 0, TAU); g.fill(); g.globalAlpha = 1;
    // mouth
    const m = o.mouth || 0;
    if (m > 0.05) {
      g.fillStyle = '#4a1022'; g.beginPath(); g.ellipse(R * 0.78, 0, R * 0.22 * m + R * 0.05, R * 0.42 * m, 0, 0, TAU); g.fill();
      g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(R * 0.82, 0, R * 0.1 * m, R * 0.2 * m, 0, 0, TAU); g.fill();
    }
    // tongue
    if (o.tongue > 0 && m < 0.2) {
      const tl = R * (0.5 + 0.5 * Math.sin(o.tongue * Math.PI));
      g.strokeStyle = '#ff3d6a'; g.lineWidth = Math.max(1.2, Cs * 0.06); g.lineCap = 'round';
      g.beginPath(); g.moveTo(R * 0.9, 0); g.lineTo(R * 0.9 + tl, 0); g.lineTo(R * 0.9 + tl + R * 0.2, -R * 0.14); g.moveTo(R * 0.9 + tl, 0); g.lineTo(R * 0.9 + tl + R * 0.2, R * 0.14); g.stroke();
    }
    // cheeks
    g.fillStyle = 'rgba(255,110,140,0.35)';
    g.beginPath(); g.ellipse(R * 0.2, -R * 0.68, R * 0.18, R * 0.12, 0, 0, TAU); g.ellipse(R * 0.2, R * 0.68, R * 0.18, R * 0.12, 0, 0, TAU); g.fill();
    // eyes
    const er = R * 0.34 * (o.scared ? 1.2 : 1), blink = o.blink ? 0.12 : 1;
    const lx = o.look ? o.look.x : 1, ly = o.look ? o.look.y : 0;
    const ll = Math.hypot(lx, ly) || 1, cl = Math.cos(-ang), sl = Math.sin(-ang);
    const px = ((lx * cl - ly * sl) / ll) * er * 0.38, py = ((lx * sl + ly * cl) / ll) * er * 0.38;
    for (const sd of [-1, 1]) {
      const ex = R * 0.32, ey = sd * R * 0.42;
      g.save(); g.translate(ex, ey); g.scale(blink, 1);
      g.fillStyle = cols[1]; g.beginPath(); g.arc(0, 0, er + Cs * 0.04, 0, TAU); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, er, 0, TAU); g.fill();
      if (blink === 1) {
        g.fillStyle = '#1b1d2b'; g.beginPath(); g.arc(px, py, er * (o.scared ? 0.38 : 0.55), 0, TAU); g.fill();
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px - er * 0.18, py - er * 0.2, er * 0.18, 0, TAU); g.fill();
      }
      g.restore();
    }
    g.restore();
  }

  // the run's snake as segments, pattern points and heads, with wrap-around copies
  function snakeGeometry(R, t, push) {
    const b = R.body, n = b.length, segs = [], pats = [], heads = [];
    const P = (c) => ({ x: bx + (c.x + 0.5) * C, y: by + (c.y + 0.5) * C });
    const seg = (a, b2, k) => segs.push({ ax: a.x, ay: a.y, bx: b2.x, by: b2.y, k });
    const kOf = (i) => t + i - 1;
    // head
    const d0 = stepDir(b[1], b[0]);
    let hc = { x: b[1].x + d0.x * t, y: b[1].y + d0.y * t };
    if (push) hc = { x: b[0].x + R.dir.x * push, y: b[0].y + R.dir.y * push };
    const hAng = push ? Math.atan2(R.dir.y, R.dir.x) : (() => {
      const a1 = Math.atan2(R.pdir.y, R.pdir.x), a2 = Math.atan2(d0.y, d0.x);
      let d = a2 - a1; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      return a1 + d * easeOut(clamp(t * 1.6, 0, 1));
    })();
    seg(P(hc), P(b[1]), t / 2);
    heads.push({ x: P(hc).x, y: P(hc).y, ang: hAng });
    if (jump(b[1], b[0]) && !push) {
      const off = { x: b[0].x - (b[1].x + d0.x), y: b[0].y - (b[1].y + d0.y) };
      const h2 = { x: hc.x + off.x, y: hc.y + off.y }, n2 = { x: b[1].x + off.x, y: b[1].y + off.y };
      seg(P(h2), P(n2), t / 2);
      heads.push({ x: P(h2).x, y: P(h2).y, ang: hAng });
    }
    for (let i = 2; i < n; i++) {
      const a = b[i - 1], c = b[i], k = kOf(i) - 0.5;
      if (jump(a, c)) {
        const d = stepDir(a, c);
        seg(P(a), P({ x: a.x + d.x, y: a.y + d.y }), k);
        seg(P({ x: c.x - d.x, y: c.y - d.y }), P(c), k);
      } else seg(P(a), P(c), k);
    }
    for (let i = 1; i < n; i++) {
      const c = b[i], nb = b[i - 1], d = stepDir(c, nb), p = P(c);
      pats.push({ x: p.x, y: p.y, dx: d.x, dy: d.y, k: kOf(i) });
    }
    let len = kOf(n - 1);
    if (R.removed && t < 1) {
      const tl = b[n - 1], d = stepDir(tl, R.removed), u = 1 - t;
      const tp = { x: tl.x + d.x * u, y: tl.y + d.y * u };
      seg(P(tl), P(tp), len + u / 2);
      if (jump(tl, R.removed)) {
        const off = { x: R.removed.x - (tl.x + d.x), y: R.removed.y - (tl.y + d.y) };
        seg(P({ x: tl.x + off.x, y: tl.y + off.y }), P({ x: tp.x + off.x, y: tp.y + off.y }), len + u / 2);
      }
      len += u;
    }
    return { segs, pats, heads, len };
  }

  /* ---------- render ---------- */
  function render(dt) {
    const R = run;
    if (!R) return;
    const M = R.M;
    if (!cacheKey || cacheKey !== M.id + W + 'x' + H + ':' + C) buildCaches(M);
    const g = ctx;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    g.drawImage(bgCache, 0, 0, W, H);
    drawAmbient(g, M, dt);

    shake = Math.max(0, shake - dt * 2.2);
    const sm = shake * shake * C * 0.5;
    shakeX = rand(-sm, sm); shakeY = rand(-sm, sm);
    g.save(); g.translate(shakeX, shakeY);
    g.drawImage(boardCache.c, bx - boardCache.pad, by - boardCache.pad, bw + boardCache.pad * 2, bh + boardCache.pad * 2);
    drawWalls(g, R);

    // items
    for (const it of R.items) {
      const p = cellPx(it.x, it.y);
      const age = R.time - it.born, sc = easeOutBack(clamp(age / 0.35, 0, 1));
      if (sc <= 0) continue;
      if (it.life && it.life - R.time < 2 && Math.sin(now * 22) > 0.3) continue;
      g.save(); g.translate(p.x, p.y); g.scale(sc, sc); g.translate(-p.x, -p.y);
      const r = C * 0.4;
      if (it.kind === 'fruit') {
        if (!R.demo && R.combo >= 1 && R.time < R.comboEnd) {
          const f = clamp((R.comboEnd - R.time) / R.comboWin, 0, 1);
          g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = Math.max(2, C * 0.08);
          g.beginPath(); g.arc(p.x, p.y, C * 0.56, 0, TAU); g.stroke();
          g.strokeStyle = f > 0.3 ? (M.th.dark ? '#7af2ff' : '#ffffff') : '#ff5d73'; g.lineCap = 'round';
          g.beginPath(); g.arc(p.x, p.y, C * 0.56, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke();
        }
        drawFruit(g, M.fruit, p.x, p.y, r, now + it.x);
      } else if (it.kind === 'gold') drawFruit(g, 'gold', p.x, p.y, r * 1.05, now);
      else if (it.kind === 'coin') drawCoin(g, p.x, p.y, r, now);
      else drawPower(g, it.kind, p.x, p.y, r, now);
      g.restore();
    }

    // snake
    const playing = state === 'play' || (state === 'menu' && !R.dead && !R.won);
    let t = playing ? clamp(R.acc / (1 / speedOf(R)), 0, 1) : 1;
    if (R.body.length >= 2) {
      let push = 0;
      if (R.dead) { const p = clamp((now - R.dead.t) / 0.35, 0, 1); push = Math.sin(p * Math.PI) * 0.32; t = 1; }
      const geo = snakeGeometry(R, t, push);
      const skin = R.demo ? SKINS[(R.mi * 3 + 1) % SKINS.length] : skinById(prog.skin);
      const h = R.body[0], fr = R.items.find((i) => i.kind === 'fruit');
      const ahead = { x: h.x + R.dir.x, y: h.y + R.dir.y };
      let mouth = 0;
      if (fr) {
        for (let s = 1; s <= 2; s++) if (fr.x === h.x + R.mdir.x * s && fr.y === h.y + R.mdir.y * s) mouth = s === 1 ? 1 : 0.55;
      }
      R.mouth = lerp(R.mouth || 0, mouth, Math.min(1, dt * 14));
      R.chomp = Math.max(0, R.chomp - dt * 5);
      R.blinkT -= dt; if (R.blinkT < -0.12) { R.blinkT = rand(2, 4.5); }
      R.tongue -= dt * 3; if (R.tongue < -rand(3, 8)) R.tongue = 1;
      const ghost = R.pw.ghost > R.time;
      const o = {
        len: geo.len, t: now, bulges: R.bulges.map((b0) => (R.time - b0) * speedOf(R)).filter((k) => k < geo.len + 2),
        glow: M.th.glow || !!skin.glow, glowC: skin.glow || null, chomp: R.chomp, mouth: R.mouth, tongue: Math.max(0, R.tongue),
        blink: R.blinkT < 0, scared: !ghost && !R.dead && state !== 'ready' && blocked(R, ahead.x, ahead.y, false) && !R.demo,
        look: fr ? { x: fr.x - h.x, y: fr.y - h.y } : null, wave: !!R.won,
      };
      R.bulges = R.bulges.filter((b0) => (R.time - b0) * speedOf(R) < geo.len + 2);
      let segs = geo.segs, pats = geo.pats, heads = geo.heads;
      if (R.burst) {
        const popped = (now - R.burst.t0) / R.burst.gap;
        if (popped > 0) {
          segs = segs.filter((s) => s.k > popped); pats = pats.filter((p) => p.k > popped);
          if (popped > 0.1) heads = [];
          const pi = Math.floor(popped);
          if (pi > (R.burst.last ?? -1)) {
            for (let k = (R.burst.last ?? -1) + 1; k <= pi && k <= geo.len + 1; k++) {
              const p = geo.pats.find((q) => Math.round(q.k) === k) || (k === 0 ? geo.heads[0] : null);
              if (p) { burst(p.x, p.y, colorAt(skin, k, now).slice(0, 3), 5, C * 0.13); if (k % 2 === 0) SFX.pop(k); }
            }
            R.burst.last = pi;
          }
        }
      }
      const clip = M.wrap || ghost;
      const target = ghost ? lctx : g;
      if (ghost) { lctx.setTransform(DPR, 0, 0, DPR, 0, 0); lctx.clearRect(0, 0, W, H); lctx.translate(shakeX, shakeY); }
      target.save();
      if (clip) { target.beginPath(); target.rect(bx - 1, by - 1, bw + 2, bh + 2); target.clip(); }
      drawSnake(target, segs, pats, heads, C, skin, o);
      target.restore();
      if (ghost) {
        const left = R.pw.ghost - R.time;
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = left < 1.2 && Math.sin(now * 20) > 0 ? 0.85 : 0.5;
        g.drawImage(layer, 0, 0); g.restore();
      }
    }

    // particles
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.5;
      const a = clamp(p.life / (p.max * 0.6), 0, 1);
      g.globalAlpha = a;
      if (p.kind === 'ring') { const q = 1 - p.life / p.max; g.strokeStyle = p.c; g.lineWidth = Math.max(1, C * 0.1 * (1 - q)); g.beginPath(); g.arc(p.x, p.y, p.r + q * C * 0.9, 0, TAU); g.stroke(); }
      else if (p.kind === 'star') star(g, p.x, p.y, p.r * 1.4, p.c, p.life * 5);
      else if (p.kind === 'conf') { p.rot += p.vr * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); g.restore(); }
      else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    }
    g.globalAlpha = 1;
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.life -= dt; if (f.life <= 0) { floats.splice(i, 1); continue; }
      if (f.life > f.max) continue;
      const q = 1 - f.life / f.max, s = f.size * (q < 0.15 ? easeOutBack(q / 0.15) : 1);
      g.globalAlpha = clamp(f.life / 0.35, 0, 1);
      g.font = `700 ${Math.max(12, C * 0.62) * s}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.lineWidth = Math.max(3, C * 0.16); g.strokeStyle = 'rgba(20,16,40,0.75)'; g.lineJoin = 'round';
      const y = f.y - easeOut(q) * C * 1.1;
      g.strokeText(f.text, f.x, y); g.fillStyle = f.c; g.fillText(f.text, f.x, y);
    }
    g.globalAlpha = 1;
    g.restore();
  }

  function drawAmbient(g, M, dt) {
    const k = M.th.amb;
    for (let i = 0; i < amb.length; i++) {
      const p = amb[i];
      p.ph += dt; p.x += (p.vx + (k === 'snow' || k === 'pollen' ? Math.sin(p.ph * 1.3) * 10 : 0)) * dt; p.y += p.vy * dt;
      if (p.y > H + 10 || p.y < -10 || p.x > W + 10 || p.x < -10) { amb[i] = newAmb(M, false); continue; }
      let a = p.a;
      if (k === 'stars') a *= 0.5 + 0.5 * Math.sin(p.ph * 2.5);
      if (k === 'embers') a *= 0.6 + 0.4 * Math.sin(p.ph * 6);
      g.globalAlpha = a;
      g.fillStyle = k === 'embers' ? '#ffb05a' : k === 'pollen' ? '#fff6b0' : k === 'dust' ? '#ffe0b0' : k === 'stars' ? (i % 3 ? '#ffffff' : '#ff9cf0') : '#ffffff';
      g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
  }

  /* ---------- loop ---------- */
  function frame(ts) {
    const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
    last = ts; now += dt;
    update(dt);
    render(dt);
    requestAnimationFrame(frame);
  }
  function update(dt) {
    const R = run;
    if (!R) return;
    const sim = state === 'play' || (state === 'menu' && !R.dead && !R.won);
    if (sim) {
      R.time += dt;
      R.items = R.items.filter((it) => !it.life || it.life > R.time);
      R.acc += dt;
      let guard = 0;
      while (R.acc >= 1 / speedOf(R) && guard++ < 4) {
        R.acc -= 1 / speedOf(R);
        tick(R);
        if (R.dead || R.won || (state !== 'play' && state !== 'menu')) break;
      }
      if (!R.items.some((i) => i.kind === 'fruit') && !R.won) spawnFruit(R);
    } else if (state === 'ready') {
      // the board stays still while it waits for a swipe
    }
    if (state === 'menu' && (R.dead || R.won)) {
      if (!R.burst) R.burst = { t0: now + 0.4, gap: 0.02 };
      if (now - R.burst.t0 > (R.body.length + 4) * R.burst.gap + 0.4) startDemo();
      if (R.body.length > R.free * 0.45 && !R.burst) startDemo();
    }
    if (state === 'menu' && !R.dead && !R.won && R.body.length > R.free * 0.45) { R.won = { t: now }; }
    if (state === 'dying' && R.dead) {
      const e = now - R.dead.t;
      if (!R.burst && e > 0.55) {
        if (canRevive(R)) { state = 'cont'; showCont(); }
        else R.burst = { t0: now, gap: clamp(1.1 / R.body.length, 0.012, 0.045) };
      }
      if (R.burst && now - R.burst.t0 > R.body.length * R.burst.gap + 0.5) endRun(false);
    }
    if (state === 'play') hudFrame(R, dt);
  }

  /* ---------- HUD ---------- */
  let hudLevel = -1, hudFill = -1, hudPw = '';
  function hideHud(h) { $('hud').hidden = h; }
  function hudReset(R) {
    hudLevel = -1; hudFill = -1; hudPw = '';
    shownScore = 0;
    $('modeLbl').textContent = R.M.name;
    $('bestN').textContent = fmt(bestOf(R.M.id).score);
    $('scoreN').textContent = '0';
    if (!$('lvlBar')) $('segs').innerHTML = '<i id="lvlBar"></i>';
    $('combo').hidden = true; $('powers').innerHTML = '';
    for (const u of document.querySelectorAll('.fbar u')) u.classList.remove('on');
    hudFrame(R, 0);
  }
  function hudFrame(R, dt) {
    if (shownScore !== R.score) {
      shownScore += (R.score - shownScore) * Math.min(1, dt * 12 + 0.02);
      if (Math.abs(R.score - shownScore) < 1) shownScore = R.score;
      $('scoreN').textContent = fmt(shownScore);
      if (R.bestBeat) $('bestN').textContent = fmt(Math.max(R.score, bestOf(R.M.id).score));
    }
    if (hudLevel !== R.level || dt === 0 || R.score !== R.hudScore) {
      R.hudScore = R.score;
      hudLevel = R.level;
      const a = levelBase(R.M, R.level), b = levelBase(R.M, R.level + 1);
      $('lvlChip').textContent = 'Lv ' + R.level;
      $('lvlBar').style.width = (clamp((R.score - a) / (b - a), 0, 1) * 100).toFixed(1) + '%';
      $('lvlTo').textContent = fmt(b - R.score) + ' to Lv ' + (R.level + 1);
    }
    const f = Math.floor((R.uniq / R.free) * 100);
    if (f !== hudFill) {
      hudFill = f;
      $('fillBar').style.width = Math.min(100, (R.uniq / R.free) * 100) + '%';
      $('fillN').textContent = f + '%';
      document.querySelectorAll('.fbar u').forEach((u, i) => u.classList.toggle('on', R.medals > i));
    }
    const cb = $('combo');
    if (R.combo >= 2 && R.time < R.comboEnd) {
      cb.hidden = false;
      $('comboN').textContent = '×' + R.combo;
      cb.classList.toggle('hot', R.combo >= 5);
      $('comboBar').style.width = (clamp((R.comboEnd - R.time) / R.comboWin, 0, 1) * 100) + '%';
    } else cb.hidden = true;
    const pws = Object.keys(POWER).filter((k) => R.pw[k] > R.time);
    const key = pws.map((k) => k + Math.ceil(R.pw[k] - R.time)).join();
    if (key !== hudPw) {
      hudPw = key;
      $('powers').innerHTML = pws.map((k) => {
        const left = Math.ceil(R.pw[k] - R.time);
        return `<div class="pw ${k}${left <= 1 ? ' end' : ''}"><i>${k === 'slow' ? '◷' : k === 'ghost' ? '👻' : '×2'}</i>${left}s</div>`;
      }).join('');
    }
  }

  /* ---------- flow ---------- */
  const sheets = ['pauseSheet', 'contSheet', 'overSheet', 'winSheet', 'skinSheet', 'missionSheet', 'giftSheet', 'setSheet'];
  const hideSheets = () => sheets.forEach((s) => { $(s).hidden = true; });

  function startDemo() {
    run = newRun(prog.mode, true);
    run.time = 1;
  }
  function toMenu() {
    state = 'menu';
    hideSheets(); hideHud(true);
    $('hint').hidden = true; $('banner').hidden = true;
    $('menu').hidden = false;
    setWorld(MODES[prog.mode]);
    startDemo();
    refreshMenu();
    layout();
  }
  function startRun() {
    hideSheets();
    $('menu').hidden = true;
    const M = MODES[prog.mode];
    setWorld(M);
    run = newRun(prog.mode, false);
    state = 'ready';
    hideHud(false);
    hudReset(run);
    parts.length = 0; floats.length = 0;
    layout();
    showHint(prog.tut ? 'Swipe to start' : 'Swipe to steer', prog.tut ? 'or use the arrow keys' : 'Eat fruit, grow, fill the board');
    GS.level(prog.mode + 1);
    mission('runs', 1, true);
  }
  function showHint(a, b) { $('hintText').textContent = a; $('hintSub').textContent = b; $('hint').hidden = false; }
  function go(d) {
    const R = run;
    if (!R || R.demo) return;
    if (state === 'ready') {
      if (d && d.x === -R.mdir.x && d.y === -R.mdir.y) return;
      $('hint').hidden = true;
      prog.tut = true;
      state = 'play';
      R.dir = d || R.mdir; R.q = [];
      R.acc = 0;
      audio();
      tick(R);
      return;
    }
    if (state !== 'play') return;
    const lastD = R.q.length ? R.q[R.q.length - 1] : R.mdir;
    if ((d.x === lastD.x && d.y === lastD.y) || (d.x === -lastD.x && d.y === -lastD.y)) return;
    if (R.q.length < 3) R.q.push(d);
  }
  function pause() {
    if (state !== 'play' && state !== 'ready') return;
    state = 'pause';
    const R = run;
    $('pauseKick').textContent = `${R.M.name} · Level ${R.level}`;
    $('pauseStats').innerHTML = statHTML([['Score', fmt(R.score)], ['Length', R.body.length + R.grow], ['Fill', Math.floor(R.uniq / R.free * 100) + '%'], ['Best combo', '×' + Math.max(1, R.comboMax)]]);
    $('pauseSheet').hidden = false;
    syncToggles();
  }
  function resume() {
    $('pauseSheet').hidden = true;
    state = 'ready';
    showHint('Swipe to go', 'or tap to keep heading the same way');
  }
  const statHTML = (rows) => rows.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('');
  const canRevive = (R) => R.revives < REVIVE_COST.length && prog.coins >= REVIVE_COST[R.revives];
  let contTimer = 0;
  function showCont() {
    const R = run, cost = REVIVE_COST[R.revives];
    $('contCost').textContent = cost;
    $('contTitle').textContent = R.score > bestOf(R.M.id).score * 0.8 && bestOf(R.M.id).score ? 'So near your best!' : 'Keep going?';
    $('contSheet').hidden = false;
    let left = 5; const arc = $('contArc');
    arc.style.transition = 'none'; arc.style.strokeDashoffset = '0'; void arc.offsetWidth;
    arc.style.transition = 'stroke-dashoffset 5s linear'; arc.style.strokeDashoffset = '314';
    $('contNum').textContent = left;
    clearInterval(contTimer);
    contTimer = setInterval(() => {
      left--; $('contNum').textContent = Math.max(0, left);
      if (left > 0 && prog.sound) tone(520, 0.08, 'sine', 0.06);
      if (left <= 0) { clearInterval(contTimer); declineCont(); }
    }, 1000);
  }
  function acceptCont() {
    const R = run; if (state !== 'cont') return;
    clearInterval(contTimer);
    addCoins(-REVIVE_COST[R.revives]); R.revives++;
    $('contSheet').hidden = true;
    R.dead = null; R.q = [];
    R.pw.ghost = R.time + 3;
    state = 'ready';
    hideHud(false);
    SFX.power();
    showHint('Swipe to keep going', 'Ghost for 3 seconds');
  }
  function declineCont() {
    const R = run; if (state !== 'cont') return;
    clearInterval(contTimer);
    $('contSheet').hidden = true;
    state = 'dying';
    R.burst = { t0: now, gap: clamp(1.1 / R.body.length, 0.012, 0.045) };
  }

  function endRun(won) {
    const R = run;
    if (state === 'over' || (state === 'menu')) return;
    const M = R.M, B = bestOf(M.id);
    const fill = won ? 100 : Math.floor((R.uniq / R.free) * 100);
    const newBest = R.score > B.score;
    GS.score(R.score);
    const earned = Math.floor(R.score / 40);
    addCoins(earned);
    const before = B.score;
    B.score = Math.max(B.score, R.score); B.fill = Math.max(B.fill, fill); B.lvl = Math.max(B.lvl, R.level);
    B.len = Math.max(B.len, R.lenMax); B.runs++;
    prog.totals.runs++; prog.totals.fruit += R.fruit;
    missionLive(R, true);
    save();
    state = won ? 'won' : 'over';
    hideHud(true);
    const total = earned + R.coinsPicked * 5 + MEDAL_COINS.slice(0, R.medals).reduce((a, b) => a + b, 0) + R.gold * 3;
    const stats = [['Length', R.lenMax], ['Level', R.level], ['Fill', fill + '%'], ['Best combo', '×' + Math.max(1, R.comboMax)]];
    if (won) {
      $('winKick').textContent = M.name + ' · ' + M.diff;
      countUp($('winScore'), R.score); $('winBest').textContent = fmt(B.score);
      $('winStats').innerHTML = statHTML(stats);
      countUp($('winCoins'), total, '+');
      $('winSheet').hidden = false;
    } else {
      $('overTitle').textContent = { wall: pick(['Bonk!', 'Ouch!', 'Wall hug!']), self: pick(['Tangled!', 'Knotted!', 'Oops!']), rock: pick(['Crunch!', 'Thunk!', 'Ouch!']) }[R.dead ? R.dead.cause : 'wall'];
      $('newBest').hidden = !(newBest && R.score > 0);
      countUp($('overScore'), R.score); $('overBest').textContent = fmt(B.score);
      $('overStats').innerHTML = statHTML(stats);
      countUp($('overCoins'), total, '+');
      $('overMissions').innerHTML = prog.missions.map((m) => {
        const T = MTYPES.find((x) => x.t === m.t);
        return `<div class="mp${m.p >= m.n ? ' done' : ''}"><span>${T.ic} ${T.label(m.n)}</span><div class="bar"><i style="width:${Math.min(100, m.p / m.n * 100)}%"></i></div></div>`;
      }).join('');
      $('overSheet').hidden = false;
      if (newBest && before > 0) setTimeout(() => confetti(W / 2, H * 0.3, 60), 200);
    }
  }
  function countUp(el, to, prefix = '') {
    const t0 = performance.now(), d = 700;
    const stepF = () => {
      const q = Math.min(1, (performance.now() - t0) / d);
      el.textContent = prefix + fmt(to * easeOut(q));
      if (q < 1) requestAnimationFrame(stepF);
    };
    stepF();
  }

  /* ---------- coins, missions, gift ---------- */
  function addCoins(n) {
    prog.coins = Math.max(0, prog.coins + n); save();
    $('menuCoins').textContent = fmt(prog.coins);
    $('skinCoins').textContent = fmt(prog.coins);
  }
  function newMission() {
    const have = prog.missions.map((m) => m.t);
    const T = pick(MTYPES.filter((x) => !have.includes(x.t)));
    const tier = Math.min(5, Math.floor(prog.mDone / 3) + ri(2));
    return { t: T.t, n: T.tiers[tier], p: 0, reward: 25 + tier * 15 };
  }
  function ensureMissions() { while (prog.missions.length < 3) prog.missions.push(newMission()); save(); }
  function runVal(R, t) {
    return {
      fruit: R.fruit, combo: R.comboMax, len: R.lenMax, score: R.score, lvl: R.level,
      fill: Math.floor(R.uniq / R.free * 100), gold: R.gold, coins: R.coinsPicked,
    }[t];
  }
  function missionLive(R, final) {
    let changed = false;
    for (const m of prog.missions) {
      const T = MTYPES.find((x) => x.t === m.t);
      if (T.total || m.p >= m.n) continue;
      const v = runVal(R, m.t);
      if (v > m.p) { m.p = Math.min(m.n, v); changed = true; if (m.p >= m.n) missionDone(T, m); }
    }
    if (changed || final) save();
  }
  function mission(t, inc) {
    for (const m of prog.missions) {
      if (m.t !== t || m.p >= m.n) continue;
      m.p = Math.min(m.n, m.p + inc);
      if (m.p >= m.n) missionDone(MTYPES.find((x) => x.t === t), m);
    }
    save();
  }
  function missionDone(T, m) {
    if (run && run.demo) return;
    setTimeout(() => { toast(`${T.ic} Mission complete! <i class="coin sm"></i>+${m.reward}`, 'mission'); SFX.medal(); }, 400);
  }
  function renderMissions() {
    ensureMissions();
    $('mDone').textContent = prog.mDone + ' done';
    $('missionList').innerHTML = '';
    prog.missions.forEach((m, i) => {
      const T = MTYPES.find((x) => x.t === m.t), done = m.p >= m.n;
      const el = document.createElement('div');
      el.className = 'mi' + (done ? ' done' : '');
      el.innerHTML = `<div class="ic">${T.ic}</div><div class="tx"><b>${T.label(m.n)}</b><div class="bar"><i style="width:${Math.min(100, m.p / m.n * 100)}%"></i></div><small>${fmt(m.p)} / ${fmt(m.n)}</small></div>`;
      if (done) {
        const b = document.createElement('button');
        b.className = 'btn primary sm'; b.type = 'button'; b.innerHTML = `Claim <small><i class="coin sm"></i>${m.reward}</small>`;
        b.onclick = () => {
          addCoins(m.reward); prog.mDone++; prog.missions[i] = newMission(); save();
          SFX.coin(); tone(1568, 0.3, 'sine', 0.08, 0, 0.12);
          renderMissions(); refreshMenu();
        };
        el.append(b);
      } else el.insertAdjacentHTML('beforeend', `<div class="rw"><i class="coin sm"></i>${m.reward}</div>`);
      $('missionList').append(el);
    });
  }
  function giftState() {
    const today = dayStr(), d = prog.daily;
    const available = d.last !== today;
    let streak = d.streak;
    if (available) streak = d.last && dayNum(today) - dayNum(d.last) === 1 ? d.streak + 1 : 1;
    return { available, streak };
  }
  function renderGift() {
    const g = giftState();
    const shown = g.available ? g.streak : prog.daily.streak;
    const pos = (shown - 1) % 7;
    $('giftStreak').textContent = `${shown || 0}-day streak`;
    $('giftDays').innerHTML = GIFTS.map((c, i) => {
      const cls = i < pos || (!g.available && i === pos) ? 'got' : i === pos && g.available ? 'today' : '';
      return `<div class="day ${cls}">Day ${i + 1}<b>${c}</b><i class="coin sm"></i></div>`;
    }).join('');
    $('bClaimGift').disabled = !g.available;
    $('bClaimGift').textContent = g.available ? `Claim ${GIFTS[pos]} coins` : 'Come back tomorrow';
    $('giftNote').textContent = g.available ? 'Your gift is ready!' : 'Come back every day: the gift grows with your streak.';
  }

  /* ---------- skins sheet ---------- */
  function renderSkins() {
    $('skinCoins').textContent = fmt(prog.coins);
    const grid = $('skinGrid'); grid.innerHTML = '';
    for (const s of SKINS) {
      const owned = prog.owned.includes(s.id), on = prog.skin === s.id;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'skin' + (on ? ' on' : '') + (owned ? '' : ' locked') + (!owned && prog.coins < s.price ? ' cant' : '');
      const c = document.createElement('canvas'); c.width = 180; c.height = 180;
      b.append(c);
      b.insertAdjacentHTML('beforeend', `<b>${s.name}</b><small>${on ? 'Equipped' : owned ? 'Tap to use' : `<i class="coin sm"></i>${fmt(s.price)}`}</small>`);
      b.onclick = () => {
        if (owned) { prog.skin = s.id; save(); SFX.ui(); renderSkins(); return; }
        if (prog.coins < s.price) { b.classList.remove('buy'); void b.offsetWidth; b.classList.add('buy'); if (prog.sound) tone(220, 0.15, 'square', 0.05, 160); return; }
        addCoins(-s.price); prog.owned.push(s.id); prog.skin = s.id; save();
        if (prog.sound) [0, 4, 7, 12].forEach((k, i) => tone(659 * Math.pow(2, k / 12), 0.25, 'triangle', 0.1, 0, i * 0.06));
        renderSkins();
      };
      grid.append(b);
      paintSkin(c, s);
    }
  }
  function paintSkin(c, s) {
    const g = c.getContext('2d'), Cs = 30;
    const path = [[4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4], [4, 3]].map(([x, y]) => ({ x: (x + 0.5) * Cs + 15, y: (y + 0.5) * Cs + 0 }));
    const segs = [], pats = [];
    for (let i = 0; i < path.length - 1; i++) segs.push({ ax: path[i].x, ay: path[i].y, bx: path[i + 1].x, by: path[i + 1].y, k: i + 0.5 });
    for (let i = 1; i < path.length; i++) { const d = { x: Math.sign(path[i - 1].x - path[i].x), y: Math.sign(path[i - 1].y - path[i].y) }; pats.push({ x: path[i].x, y: path[i].y, dx: d.x, dy: d.y, k: i }); }
    const draw = () => {
      if (!c.isConnected || $('skinSheet').hidden) return;
      g.clearRect(0, 0, 180, 180);
      drawSnake(g, segs, pats, [{ x: path[0].x, y: path[0].y, ang: Math.PI }], Cs, s, { len: path.length - 1, t: performance.now() / 1000, glow: !!s.glow, glowC: s.glow, tongue: 0, look: { x: -1, y: 0.3 } });
      if (s.rainbow || s.shine || s.pat === 'stars') requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- menu ---------- */
  function refreshMenu() {
    const M = MODES[prog.mode], B = bestOf(M.id);
    $('mName').textContent = M.name; $('mDiff').textContent = M.diff;
    $('mPips').innerHTML = [1, 2, 3, 4, 5].map((i) => `<i class="${i <= M.pips ? 'on' : ''}"></i>`).join('');
    $('mRule').textContent = M.rule;
    $('mBest').textContent = fmt(B.score); $('mFill').textContent = B.fill + '%'; $('mLvl').textContent = B.lvl || '–';
    $('mMedals').innerHTML = [['b', 25, 'Bronze'], ['s', 50, 'Silver'], ['g', 75, 'Gold'], ['c', 100, 'Crown']].map(([c, f, n]) => `<span class="medal ${c}${B.fill >= f ? ' on' : ''}" title="${n}: fill ${f}%"><i></i>${f}%</span>`).join('');
    $('mDots').innerHTML = MODES.map((m, i) => `<button type="button" aria-label="${m.name}" class="${i === prog.mode ? 'on' : ''}" data-i="${i}"></button>`).join('');
    $('playSub').textContent = `${M.name} · ${M.diff}`;
    $('menuCoins').textContent = fmt(prog.coins);
    ensureMissions();
    const ready = prog.missions.filter((m) => m.p >= m.n).length;
    $('mBadge').hidden = !ready; $('mBadge').textContent = ready;
    $('giftDot').hidden = !giftState().available;
  }
  function chooseMode(i, dir) {
    prog.mode = (i + MODES.length) % MODES.length; save();
    SFX.ui();
    const card = $('mcard'); card.classList.remove('swap', 'swapL'); void card.offsetWidth; card.classList.add(dir < 0 ? 'swapL' : 'swap');
    setWorld(MODES[prog.mode]);
    startDemo(); refreshMenu(); layout();
  }

  /* ---------- input ---------- */
  const DIRS = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  addEventListener('keydown', (e) => {
    audio();
    const d = DIRS[e.code];
    if (state === 'menu') {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { if (!anySheet()) chooseMode(prog.mode - 1, -1); e.preventDefault(); return; }
      if (e.code === 'ArrowRight' || e.code === 'KeyD') { if (!anySheet()) chooseMode(prog.mode + 1, 1); e.preventDefault(); return; }
      if ((e.code === 'Enter' || e.code === 'Space') && !anySheet()) { startRun(); e.preventDefault(); }
      if (e.code === 'Escape') hideSheets();
      return;
    }
    if (d) { go({ x: d[0], y: d[1] }); e.preventDefault(); return; }
    if (e.code === 'Space' || e.code === 'Enter') {
      if (state === 'ready') go(null);
      else if (state === 'pause') resume();
      else if (state === 'cont') acceptCont();
      else if (state === 'over' || state === 'won') startRun();
      e.preventDefault(); return;
    }
    if (e.code === 'KeyP' || e.code === 'Escape') { if (state === 'play' || state === 'ready') pause(); else if (state === 'pause') resume(); }
  });
  const anySheet = () => sheets.some((s) => !$(s).hidden);
  let sw = null;
  stage.addEventListener('pointerdown', (e) => {
    audio();
    if (state !== 'play' && state !== 'ready') return;
    if (e.target.closest('button')) return;
    sw = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
  });
  addEventListener('pointermove', (e) => {
    if (!sw || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, th = Math.max(14, Math.min(26, C * 0.7));
    if (Math.hypot(dx, dy) < th) return;
    const d = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
    go(d);
    sw.x = e.clientX; sw.y = e.clientY; sw.moved = true;
  });
  const swEnd = (e) => {
    if (!sw || e.pointerId !== sw.id) return;
    if (!sw.moved && state === 'ready') go(null);
    sw = null;
  };
  addEventListener('pointerup', swEnd);
  addEventListener('pointercancel', swEnd);
  // menu card swipes
  let cs = null;
  $('mcard').addEventListener('pointerdown', (e) => { cs = { x: e.clientX, y: e.clientY }; });
  $('mcard').addEventListener('pointerup', (e) => {
    if (!cs) return;
    const dx = e.clientX - cs.x; cs = null;
    if (Math.abs(dx) > 40) chooseMode(prog.mode + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });

  /* ---------- buttons ---------- */
  const on = (id, fn) => $(id).addEventListener('click', (e) => { e.stopPropagation(); audio(); fn(e); });
  on('bPlay', () => { SFX.ui(); startRun(); });
  on('mPrev', () => chooseMode(prog.mode - 1, -1));
  on('mNext', () => chooseMode(prog.mode + 1, 1));
  $('mDots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) chooseMode(+b.dataset.i, +b.dataset.i < prog.mode ? -1 : 1); });
  on('bPause', pause);
  on('bResume', resume);
  on('bRestart', () => startRun());
  on('bQuit', () => toMenu());
  on('bCont', acceptCont);
  on('bNoCont', declineCont);
  on('bAgain', () => startRun());
  on('bOverMenu', () => toMenu());
  on('bOverSkins', () => { toMenu(); openSheet('skinSheet'); });
  on('bWinAgain', () => startRun());
  on('bWinMenu', () => toMenu());
  on('bSkins', () => openSheet('skinSheet'));
  on('bCoinPill', () => openSheet('skinSheet'));
  on('bMissions', () => openSheet('missionSheet'));
  on('bGift', () => openSheet('giftSheet'));
  on('bSettings', () => openSheet('setSheet'));
  on('bClaimGift', () => {
    const g = giftState(); if (!g.available) return;
    const c = GIFTS[(g.streak - 1) % 7];
    prog.daily = { last: dayStr(), streak: g.streak }; addCoins(c); save();
    SFX.medal(); confetti(W / 2, H * 0.45, 60);
    renderGift(); refreshMenu();
    const p = $('menuCoins').parentElement; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump');
  });
  function openSheet(id) {
    SFX.ui();
    $(id).hidden = false;
    if (id === 'skinSheet') renderSkins();
    if (id === 'missionSheet') renderMissions();
    if (id === 'giftSheet') renderGift();
    if (id === 'setSheet') syncToggles();
    $(id).hidden = false;
  }
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { b.closest('.sheet').hidden = true; refreshMenu(); SFX.ui(); }));
  for (const id of ['skinSheet', 'missionSheet', 'giftSheet', 'setSheet']) $(id).addEventListener('click', (e) => { if (e.target.id === id) { $(id).hidden = true; refreshMenu(); } });
  document.querySelectorAll('.tg').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.set; prog[k] = !prog[k]; save(); syncToggles();
    if (k === 'vibe' && prog.vibe && navigator.vibrate) navigator.vibrate(20);
    audio(); SFX.ui();
  }));
  function syncToggles() { document.querySelectorAll('.tg').forEach((b) => b.setAttribute('aria-pressed', String(!!prog[b.dataset.set]))); }

  /* ---------- go ---------- */
  ensureMissions();
  bestOf(MODES[0].id);
  new ResizeObserver(() => layout()).observe(stage);
  toMenu();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { cacheKey = ''; layout(); });
  requestAnimationFrame(frame);
})();
