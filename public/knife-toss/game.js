/* Knife Toss: tap to throw a knife into the spinning target; never hit another knife. Rendering (canvas 2D), knife
   flight and collisions, synthesised sound and ambient music, menus, shop and saved progress. Levels and spin maths
   come from gen.js (window.KT). */
(() => {
  'use strict';
  const KT = window.KT;
  const GS = window.GS || { level() {}, win() {}, fail() {} };
  const $ = (id) => document.getElementById(id);
  const KEY = 'knife-toss-v1';
  const TAU = Math.PI * 2;
  const N = KT.LEVELS;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const easeOut = (x) => 1 - Math.pow(1 - x, 3);
  const easeOutBack = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  // knife geometry, world units (a normal target has radius 100). The tip is at y = 0, the handle runs down to KL.
  const KL = 92, EMBED = 18, HW = KT.KNIFE_HW;
  const FLY = 2700; // thrown knife speed, units per second
  const REVIVES = [10, 20];

  /* ---------- knives ---------- */
  const KNIVES = [
    { id: 'birch', name: 'Birch Classic', price: 0, shape: 'classic', blade: ['#f6f8fc', '#9aa3b5'], handle: ['#d29a60', '#8a5a32'], guard: '#5b5f6e', pommel: '#5b5f6e' },
    { id: 'steel', name: 'Steel Dagger', price: 40, shape: 'dagger', blade: ['#ffffff', '#8e98ae'], handle: ['#4a4f63', '#272a38'], guard: '#c9ced9', pommel: '#c9ced9', wrap: '#6b7089' },
    { id: 'kunai', name: 'Night Kunai', price: 60, shape: 'kunai', blade: ['#6a6f84', '#24273a'], handle: ['#2a2d3e', '#16182a'], guard: '#3a3d52', pommel: 'ring', wrap: '#e0475f', edge: '#c7cbe0' },
    { id: 'mint', name: 'Mint Leaf', price: 80, shape: 'leaf', blade: ['#e2fff5', '#4fc9a4'], handle: ['#f5efe4', '#cfc4b0'], guard: '#2f9e7f', pommel: '#2f9e7f' },
    { id: 'rose', name: 'Rose Gold', price: 100, shape: 'dagger', blade: ['#ffe8e0', '#e59a8c'], handle: ['#fff4ee', '#e3c5bb'], guard: '#d98070', pommel: '#d98070' },
    { id: 'ink', name: 'Ink Tanto', price: 120, shape: 'tanto', blade: ['#eef0f7', '#7e8598'], handle: ['#1f2233', '#0e0f18'], guard: '#c9a256', pommel: '#c9a256', wrap: '#46507a' },
    { id: 'needle', name: 'Silver Needle', price: 140, shape: 'needle', blade: ['#ffffff', '#b8c0d2'], handle: ['#9aa3bb', '#5f6780'], guard: '#e8ebf3', pommel: '#e8ebf3' },
    { id: 'candy', name: 'Candy Cane', price: 160, shape: 'classic', blade: ['#fff7fb', '#f2a7c8'], handle: ['#ffffff', '#f3e6ee'], guard: '#ff5d8f', pommel: '#ff5d8f', wrap: '#ff5d8f' },
    { id: 'petal', name: 'Petal', price: 200, shape: 'leaf', blade: ['#ffeaf3', '#ff8fb8'], handle: ['#6d4a5c', '#3e2735'], guard: '#ffd1e3', pommel: '#ffd1e3', glow: '#ff9cc4' },
    { id: 'obsidian', name: 'Obsidian', price: 240, shape: 'crystal', blade: ['#9b88e0', '#2a1f4f'], handle: ['#2a2340', '#120e20'], guard: '#b4a6ff', pommel: '#b4a6ff', glow: '#8f7bff' },
    { id: 'aurora', name: 'Aurora', price: 320, shape: 'dagger', rainbow: true, blade: ['#fff', '#ccc'], handle: ['#2b3a5c', '#151d33'], guard: '#c9f7ff', pommel: '#c9f7ff', glow: '#9ff3ff' },
    { id: 'royal', name: 'Royal Gold', price: 420, shape: 'dagger', blade: ['#fff5cc', '#e2a92c'], handle: ['#8a2444', '#4a0f22'], guard: '#f2c14e', pommel: '#f2c14e', jewel: '#ff4f7a', glow: '#ffd36b' },
    // boss trophies, in boss order
    { id: 'sun', name: 'Sunblade', boss: 0, shape: 'flame', blade: ['#fff6c0', '#f7a933'], handle: ['#8a5a2a', '#5c3a18'], guard: '#ffcf4a', pommel: '#ffcf4a', glow: '#ffc94a' },
    { id: 'comb', name: 'Honey Kunai', boss: 1, shape: 'kunai', blade: ['#ffe79a', '#d9860e'], handle: ['#5a3a12', '#2e1d08'], guard: '#b8730c', pommel: 'ring', wrap: '#ffd24a' },
    { id: 'frost', name: 'Icicle', boss: 2, shape: 'crystal', blade: ['#ffffff', '#8fd3ff'], handle: ['#d6eeff', '#7fb4dc'], guard: '#ffffff', pommel: '#ffffff', glow: '#a8e4ff' },
    { id: 'gear', name: 'Copper Tanto', boss: 3, shape: 'tanto', blade: ['#ffd8ba', '#c46a36'], handle: ['#3a2a22', '#1d1410'], guard: '#e08a4e', pommel: '#e08a4e', wrap: '#b8653a' },
    { id: 'moon', name: 'Moonlight', boss: 4, shape: 'needle', blade: ['#ffffff', '#b9c6ff'], handle: ['#3b4170', '#1f2346'], guard: '#dfe5ff', pommel: '#dfe5ff', glow: '#c7d0ff' },
    { id: 'coral', name: 'Coral Leaf', boss: 5, shape: 'leaf', blade: ['#ffe4e7', '#ff7d8e'], handle: ['#fff0e6', '#e8c9b8'], guard: '#ff9e7a', pommel: '#ff9e7a' },
    { id: 'jade', name: 'Jade Dagger', boss: 6, shape: 'dagger', blade: ['#d2ffea', '#2fae7a'], handle: ['#1d3b30', '#0d1f19'], guard: '#e6c26a', pommel: '#e6c26a', jewel: '#7fffc8' },
    { id: 'ember', name: 'Ember Fang', boss: 7, shape: 'flame', blade: ['#ffd98a', '#ff4a2a'], handle: ['#2a1414', '#120808'], guard: '#ff8a3d', pommel: '#ff8a3d', glow: '#ff7a3a' },
    { id: 'clock', name: 'Brass Hand', boss: 8, shape: 'needle', blade: ['#fff3cc', '#c9973c'], handle: ['#4a3420', '#2a1d10'], guard: '#e3b85a', pommel: 'ring', wrap: '#e3b85a' },
    { id: 'eclipse', name: 'Eclipse', boss: 9, shape: 'crystal', blade: ['#4a4270', '#0c0a16'], handle: ['#141020', '#07050c'], guard: '#ffd27a', pommel: '#ffd27a', glow: '#ffcf6a', edge: '#ffd27a' },
  ];
  const OLD = { id: 'old', shape: 'classic', blade: ['#cfd2da', '#7b808c'], handle: ['#6a5442', '#3a2c22'], guard: '#4a4d57', pommel: '#4a4d57' };
  const knifeById = (id) => KNIVES.find((k) => k.id === id) || (id === 'old' ? OLD : KNIVES[0]);

  /* ---------- looks ---------- */
  const THEMES = [
    { bg: ['#262150', '#6c4785', '#ec9a82'], hill: ['#56386f', '#30204a'], halo: '255,214,170', bokeh: ['#ffd9a8', '#ffb3c1', '#fff3dc'], stars: 0.45 },
    { bg: ['#0b2134', '#195466', '#5fb7a5'], hill: ['#155160', '#0a2b36'], halo: '190,255,235', bokeh: ['#a8fff0', '#d4f7ff', '#8fd8ff'], stars: 0.6 },
    { bg: ['#1a1030', '#55265f', '#d66d8a'], hill: ['#4f2253', '#2a1233'], halo: '255,190,220', bokeh: ['#ffc2dd', '#ffd9b0', '#e0b8ff'], stars: 0.7 },
    { bg: ['#060819', '#181b44', '#3e3878'], hill: ['#22214d', '#0e0e26'], halo: '200,195,255', bokeh: ['#c9c2ff', '#a9e4ff', '#ffe2b3'], stars: 1 },
  ];
  const WOODS = [
    { bark: ['#74492a', '#3f2716'], wood: ['#f4c98c', '#cf9558'], ring: '#a8693a', crack: '#5a3418' },
    { bark: ['#f5f0e8', '#d6cdbf'], wood: ['#f7e5bd', '#e0bd86'], ring: '#c39a5c', crack: '#7a5a34', birch: true },
    { bark: ['#62332f', '#341a1a'], wood: ['#f2a888', '#cd7158'], ring: '#a84f3c', crack: '#5c2318' },
    { bark: ['#43334a', '#1f1724'], wood: ['#b88a72', '#8a5a48'], ring: '#5e3a2e', crack: '#2e1a14' },
  ];
  const BOSS_HALO = { sun: '255,222,140', comb: '255,205,110', frost: '200,240,255', gear: '255,180,130', moon: '210,220,255', coral: '255,190,200', jade: '170,255,210', ember: '255,130,70', clock: '255,230,170', eclipse: '255,210,122' };
  const MAT = { log: 'wood', sun: 'stone', comb: 'wood', frost: 'ice', gear: 'metal', moon: 'stone', coral: 'stone', jade: 'stone', ember: 'stone', clock: 'metal', eclipse: 'metal' };
  const CHIP = { log: null, sun: ['#e8d3a8', '#b58a4a'], comb: ['#ffd45e', '#c27510'], frost: ['#ffffff', '#a8dcff'], gear: ['#f0a070', '#a85a30'], moon: ['#e3e7f2', '#97a1bd'], coral: ['#ffd0d4', '#f0808f'], jade: ['#9ef0c6', '#2c9c6e'], ember: ['#ffb35a', '#ff5a2a'], clock: ['#fdf6e3', '#e0b85a'], eclipse: ['#ffd27a', '#2a2340'] };
  const TIER_NOTES = [
    'Gentle spins, gems and the first old knives. A boss every tenth level.',
    'Steel plates, jumpy logs that turn back on every hit, and rushing spins.',
    'Orbiting pebbles, wild spins and smaller targets.',
    'Everything at once, twin pebbles and the fastest spins. Good luck.',
  ];

  /* ---------- saved progress ---------- */
  let prog = {
    unlocked: 1, stars: {}, gems: 0, knife: 'birch', owned: ['birch'], bosses: [],
    sound: true, music: true, vibe: true, endless: 0, daily: { key: 0, best: 0, done: false }, seen: [],
  };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  // Endless used to count knives over many targets; those records cannot be compared with knives on one wheel
  if (prog.endlessV !== 2) { prog.endless = 0; prog.endlessV = 2; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const unlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const isOpen = (n) => n <= prog.unlocked || unlockAll();
  const todayKey = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  const owns = (k) => prog.owned.includes(k.id) || (k.boss !== undefined && prog.bosses.includes(k.boss));

  /* ---------- sound (all synthesised) ---------- */
  let ac = null, sfxBus = null, musicBus = null, verb = null, noiseBuf = null;
  const quietSfx = () => !prog.sound || (run && run.kind === 'demo');
  function audio() {
    if (!prog.sound && !prog.music) return null;
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -14; comp.ratio.value = 3;
        comp.connect(ac.destination);
        // a soft room: generated impulse response
        verb = ac.createConvolver();
        const len = Math.floor(ac.sampleRate * 2.6), ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
        verb.buffer = ir;
        const verbOut = ac.createGain(); verbOut.gain.value = 0.55; verb.connect(verbOut); verbOut.connect(comp);
        sfxBus = ac.createGain(); sfxBus.gain.value = 0.5; sfxBus.connect(comp);
        const send = ac.createGain(); send.gain.value = 0.16; sfxBus.connect(send); send.connect(verb);
        musicBus = ac.createGain(); musicBus.gain.value = 0; musicBus.connect(comp);
        const msend = ac.createGain(); msend.gain.value = 0.9; musicBus.connect(msend); msend.connect(verb);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended' && !document.hidden) ac.resume();
    return ac;
  }
  function tone(f, d, type = 'sine', v = 0.15, f2 = 0, delay = 0) {
    if (quietSfx()) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, t + d);
    o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(d, v = 0.15, freq = 1500, delay = 0, type = 'lowpass', q = 1, f2 = 0) {
    if (quietSfx()) return;
    const a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d);
    s.connect(f); f.connect(g); g.connect(sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.03);
  }
  const PENTA = [0, 2, 4, 7, 9];
  const ladder = (i) => { i = clamp(i, 0, 12); return 587.33 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12); };
  const sfx = {
    tap: () => tone(700, 0.06, 'triangle', 0.05),
    throw: () => noise(0.13, 0.09, 700, 0, 'bandpass', 1.6, 2600),
    hit: (kind) => {
      const p = rand(0.94, 1.06), m = MAT[kind] || 'wood';
      if (m === 'wood') { tone(170 * p, 0.14, 'sine', 0.34, 68); noise(0.07, 0.32, 1200); tone(1250 * p, 0.025, 'triangle', 0.05); }
      else if (m === 'stone') { tone(125 * p, 0.17, 'sine', 0.32, 58); noise(0.1, 0.3, 2100, 0, 'bandpass', 1.1); }
      else if (m === 'ice') { tone(150 * p, 0.1, 'sine', 0.22, 80); tone(2350 * p, 0.2, 'sine', 0.05, 3100); noise(0.07, 0.18, 4200, 0, 'highpass'); }
      else { tone(140 * p, 0.12, 'sine', 0.26, 70); tone(1820 * p, 0.3, 'sine', 0.035); tone(2570 * p, 0.22, 'sine', 0.025); noise(0.05, 0.18, 3200, 0, 'highpass'); }
    },
    gem: (i, gold) => {
      const f = ladder(i + (gold ? 3 : 0));
      tone(f, 0.5, 'triangle', 0.11); tone(f * 2, 0.32, 'sine', 0.05, 0, 0.02); tone(f * 1.5, 0.4, 'sine', 0.04, 0, 0.07);
      if (gold) [0, 4, 7].forEach((s, j) => tone(f * Math.pow(2, s / 12) * 2, 0.25, 'sine', 0.04, 0, 0.1 + j * 0.05));
    },
    clang: () => {
      [1180, 1663, 2349, 3120].forEach((f, i) => tone(f * rand(0.98, 1.02), 0.45 - i * 0.07, i % 2 ? 'square' : 'sine', 0.06 - i * 0.01));
      noise(0.16, 0.2, 3000, 0, 'highpass');
      tone(330, 0.5, 'triangle', 0.07, 0, 0.32); tone(262, 0.7, 'triangle', 0.07, 0, 0.5);
    },
    pebble: () => { tone(260, 0.15, 'sine', 0.25, 120); noise(0.12, 0.3, 1800, 0, 'bandpass', 1.4); tone(330, 0.5, 'triangle', 0.07, 0, 0.3); tone(262, 0.7, 'triangle', 0.07, 0, 0.48); },
    break: (kind) => {
      const m = MAT[kind] || 'wood';
      noise(0.42, 0.42, m === 'wood' ? 1300 : 2600, 0, 'lowpass', 0.8, 300);
      tone(95, 0.45, 'sine', 0.36, 40);
      if (m === 'ice') for (let i = 0; i < 6; i++) tone(rand(2400, 4200), 0.2, 'sine', 0.03, 0, i * 0.04);
      if (m === 'metal') tone(980, 0.8, 'sine', 0.05, 0, 0.02);
      [0, 4, 7, 12].forEach((s, i) => tone(523.25 * Math.pow(2, s / 12), 0.5, 'triangle', 0.07, 0, 0.12 + i * 0.07));
    },
    boss: () => { tone(62, 0.9, 'sine', 0.42, 38); noise(0.5, 0.2, 260); [196, 283, 409, 551].forEach((f, i) => tone(f, 2.6 - i * 0.4, 'sine', 0.05 - i * 0.008, 0, 0.05)); },
    win: () => [0, 4, 7, 11, 14, 19].forEach((s, i) => { tone(392 * Math.pow(2, s / 12), 0.9, 'triangle', 0.07, 0, i * 0.11); tone(784 * Math.pow(2, s / 12), 0.5, 'sine', 0.025, 0, i * 0.11 + 0.02); }),
    buy: () => [0, 7, 12, 16].forEach((s, i) => tone(659 * Math.pow(2, s / 12), 0.3, 'triangle', 0.08, 0, i * 0.06)),
    nope: () => { tone(220, 0.14, 'square', 0.04, 180); tone(180, 0.18, 'square', 0.04, 140, 0.1); },
    revive: () => [0, 5, 9, 12, 17].forEach((s, i) => tone(440 * Math.pow(2, s / 12), 0.35, 'sine', 0.08, 0, i * 0.05)),
  };

  /* ambient music: slow pad chords with soft bells, through the room */
  const CHORDS = [
    [87.31, 174.61, 220.0, 261.63, 329.63], // Fmaj7
    [65.41, 130.81, 196.0, 246.94, 329.63], // Cmaj7
    [110.0, 220.0, 261.63, 329.63, 392.0], // Am7
    [98.0, 196.0, 246.94, 293.66, 440.0], // G6/9
  ];
  const BELLS = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
  let nextChord = 0, chordI = 0, musicLive = false;
  const wantMusic = () => prog.music && !document.hidden;
  function chord(t, notes) {
    const a = ac, dur = 9.6;
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 950; lp.Q.value = 0.4;
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(1, t + 3); g.gain.setValueAtTime(1, t + dur - 3.6); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    lp.connect(g); g.connect(musicBus);
    notes.forEach((f, i) => {
      for (const [type, det, v] of [['sine', 1, 0.022], ['triangle', 1.004, 0.012]]) {
        const o = a.createOscillator(), og = a.createGain();
        o.type = type; o.frequency.value = f * det; og.gain.value = i === 0 ? v * 1.4 : v;
        o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 0.1);
      }
    });
    // a few soft bells drifting over the pad
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const bt = t + 1.2 + i * 2 + Math.random() * 0.8, f = BELLS[Math.floor(Math.random() * BELLS.length)];
      const o = a.createOscillator(), bg = a.createGain();
      o.type = 'sine'; o.frequency.value = f;
      bg.gain.setValueAtTime(0.0001, bt); bg.gain.exponentialRampToValueAtTime(0.022, bt + 0.02); bg.gain.exponentialRampToValueAtTime(0.0003, bt + 2.8);
      o.connect(bg); bg.connect(musicBus); o.start(bt); o.stop(bt + 3);
    }
  }
  function musicTick() {
    if (!ac || !musicBus) return;
    const on = wantMusic();
    if (on !== musicLive) {
      musicLive = on;
      const t = ac.currentTime;
      musicBus.gain.cancelScheduledValues(t);
      musicBus.gain.setValueAtTime(musicBus.gain.value, t);
      musicBus.gain.linearRampToValueAtTime(on ? 0.8 : 0, t + (on ? 2.5 : 0.6));
      if (on && nextChord < t) nextChord = t + 0.05;
    }
    if (!on) return;
    while (nextChord < ac.currentTime + 1.5) { chord(nextChord, CHORDS[chordI++ % CHORDS.length]); nextChord += 7.6; }
  }
  setInterval(musicTick, 500);

  const canBuzz = () => !!navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive);
  const buzz = (p) => { if (prog.vibe && run && run.kind !== 'demo' && canBuzz()) try { navigator.vibrate(p); } catch (e) { /* not allowed */ } };

  /* ---------- canvas helpers ---------- */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function seeded(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  /* ---------- knife art ---------- */
  function bladePts(shape) {
    switch (shape) {
      case 'dagger': return [[0, 0], [3.2, 8], [5.4, 22], [5.6, 40], [4.4, 50], [-4.4, 50], [-5.6, 40], [-5.4, 22], [-3.2, 8]];
      case 'kunai': return [[0, 0], [4, 10], [7, 28], [3, 44], [2.6, 50], [-2.6, 50], [-3, 44], [-7, 28], [-4, 10]];
      case 'leaf': return [[0, 0], [4.5, 8], [7.6, 22], [6.6, 36], [3.4, 47], [3, 50], [-3, 50], [-3.4, 47], [-6.6, 36], [-7.6, 22], [-4.5, 8]];
      case 'tanto': return [[1.2, 0], [5, 8], [5, 50], [-5, 50], [-5, 13], [-2.6, 7]];
      case 'needle': return [[0, 0], [2, 8], [3.4, 24], [3.4, 50], [-3.4, 50], [-3.4, 24], [-2, 8]];
      case 'crystal': return [[0, 0], [5.5, 14], [3.8, 24], [6.4, 36], [4.2, 50], [-4.2, 50], [-6.4, 36], [-3.8, 24], [-5.5, 14]];
      case 'flame': {
        const R = [], L = [];
        for (let y = 0; y <= 50; y += 2) { const w = Math.min(1, y / 9) * (4.3 + 1.5 * Math.sin(y * 0.45)); R.push([w, y]); L.unshift([-w, y]); }
        return R.concat(L);
      }
      default: return [[0, 0], [2.6, 6], [4.8, 14], [4.8, 50], [-5.4, 50], [-5.4, 28], [-3.6, 12]];
    }
  }
  /** Draw a knife with its tip at (0, 0), pointing up; res is device pixels per unit (for glows). */
  function drawKnife(c, k, res) {
    // handle
    const hg = c.createLinearGradient(-4, 0, 4, 0); hg.addColorStop(0, k.handle[0]); hg.addColorStop(1, k.handle[1]);
    c.fillStyle = hg; rr(c, -3.8, 53, 7.6, 33, 2.8); c.fill();
    if (k.wrap) {
      c.save(); rr(c, -3.8, 53, 7.6, 33, 2.8); c.clip();
      c.strokeStyle = k.wrap; c.lineWidth = 1.9;
      for (let y = 52; y < 90; y += 4.6) { c.beginPath(); c.moveTo(-5, y); c.lineTo(5, y + 3.4); c.stroke(); }
      c.restore();
    }
    c.fillStyle = 'rgba(255,255,255,0.24)'; c.fillRect(-2.7, 56, 1.3, 27);
    if (k.pommel === 'ring') { c.strokeStyle = k.guard; c.lineWidth = 2; c.beginPath(); c.arc(0, 89.2, 3.2, 0, TAU); c.stroke(); }
    else {
      c.fillStyle = k.pommel; c.beginPath(); c.ellipse(0, 87.6, 4.6, 3.4, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(-1.4, 86.7, 1.6, 1, 0, 0, TAU); c.fill();
    }
    // blade
    const pts = bladePts(k.shape);
    const path = () => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    let bg;
    if (k.rainbow) {
      bg = c.createLinearGradient(0, 0, 0, 50);
      ['#ff9ad5', '#ffd27a', '#9dffb0', '#8fe3ff', '#b79bff'].forEach((col, i) => bg.addColorStop(i / 4, col));
    } else { bg = c.createLinearGradient(-7, 0, 7, 0); bg.addColorStop(0, k.blade[0]); bg.addColorStop(1, k.blade[1]); }
    c.save();
    if (k.glow) { c.shadowColor = k.glow; c.shadowBlur = 9 * res; }
    path(); c.fillStyle = bg; c.fill();
    c.restore();
    c.save(); path(); c.clip();
    c.fillStyle = 'rgba(10,10,30,0.13)'; c.fillRect(0.4, 0, 10, 50); // the bevel
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-7, 0, 2.2, 50); // the bright edge
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 0.7;
    c.beginPath(); c.moveTo(0.4, 7); c.lineTo(0.4, 46); c.stroke();
    path(); c.strokeStyle = k.edge || 'rgba(30,30,50,0.35)'; c.lineWidth = 0.6; c.stroke();
    // guard
    const gw = k.shape === 'kunai' || k.shape === 'needle' ? 5 : k.shape === 'tanto' ? 6.4 : 8.4;
    c.fillStyle = k.guard; rr(c, -gw, 49.4, gw * 2, 5.4, 2.4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-gw + 1.5, 49.9, gw * 2 - 3, 1.1);
    if (k.jewel) { c.fillStyle = k.jewel; c.beginPath(); c.arc(0, 52.1, 1.9, 0, TAU); c.fill(); }
  }
  const PAD = 10; // sprite padding (units) for the glow and the shadow
  const spriteCache = new Map();
  /** A knife picture at the current resolution: { cv, ox, oy, w, h } in world units. */
  function knifeSprite(id) {
    const key = id + '@' + RES.toFixed(2);
    if (spriteCache.has(key)) return spriteCache.get(key);
    const k = knifeById(id), w = 24 + PAD * 2, h = KL + 2 + PAD * 2;
    const tmp = mk(w * RES, h * RES), tc = tmp.getContext('2d');
    tc.scale(RES, RES); tc.translate(PAD + 12, PAD + 1);
    drawKnife(tc, k, RES);
    const out = mk(w * RES, h * RES), oc = out.getContext('2d');
    oc.shadowColor = 'rgba(10,6,30,0.35)'; oc.shadowBlur = 3 * RES; oc.shadowOffsetX = 1.4 * RES; oc.shadowOffsetY = 2.4 * RES;
    oc.drawImage(tmp, 0, 0);
    const s = { cv: out, ox: PAD + 12, oy: PAD + 1, w, h };
    spriteCache.set(key, s);
    return s;
  }
  function thumb(canvas, k) {
    const c = canvas.getContext('2d'), s = canvas.height / (KL + 10);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save(); c.translate(canvas.width / 2, 4 * s); c.scale(s, s); drawKnife(c, k, s); c.restore();
  }
  function quiverIcon(id) {
    const s = 3, cv = mk((KL + 4) * s, 24 * s), c = cv.getContext('2d');
    c.translate((KL + 2) * s, 12 * s); c.rotate(Math.PI / 2); c.scale(s, s); drawKnife(c, knifeById(id), s);
    return cv.toDataURL();
  }

  /* ---------- target art ---------- */
  function disc(c, r, cols) {
    const g = c.createRadialGradient(-r * 0.2, -r * 0.2, r * 0.05, 0, 0, r);
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  }
  function annulus(c, r0, r1, cols) {
    const g = c.createRadialGradient(0, 0, r0, 0, 0, r1);
    g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r1, 0, TAU); c.arc(0, 0, r0, 0, TAU, true); c.fill();
  }
  function ring(c, rad, w, col) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.stroke(); }
  const PAINT = {
    log(c, r, R, wd) {
      disc(c, r, wd.wood);
      for (let i = 1; i <= 11; i++) {
        const rad = r * 0.86 * Math.pow(i / 11, 0.92), p1 = R() * TAU, p2 = R() * TAU;
        c.beginPath();
        for (let a = 0; a <= TAU + 0.01; a += 0.06) {
          const q = rad * (1 + 0.022 * Math.sin(a * 3 + p1) + 0.012 * Math.sin(a * 7 + p2));
          a ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q);
        }
        c.globalAlpha = 0.22 + R() * 0.35; c.strokeStyle = wd.ring; c.lineWidth = 0.7 + R() * 1.5; c.stroke();
      }
      c.globalAlpha = 0.12; c.fillStyle = wd.crack;
      for (let i = 0; i < 160; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r * 0.85; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.2, 1.2); }
      c.globalAlpha = 0.4; c.strokeStyle = wd.crack; c.lineWidth = 1.3; c.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        let a = R() * TAU, d = r * (0.05 + R() * 0.1);
        c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d);
        const end = r * (0.35 + R() * 0.4);
        while (d < end) { d += 4; a += (R() - 0.5) * 0.08; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
        c.stroke();
      }
      c.globalAlpha = 0.6; c.fillStyle = wd.crack; c.beginPath(); c.ellipse(0, 0, r * 0.045, r * 0.035, R() * 3, 0, TAU); c.fill();
      c.globalAlpha = 1;
      annulus(c, r * 0.87, r, wd.bark);
      // bark texture
      for (let i = 0; i < 120; i++) {
        const a = R() * TAU, d0 = r * (0.88 + R() * 0.08);
        if (wd.birch) {
          c.strokeStyle = 'rgba(40,32,30,' + (0.25 + R() * 0.5) + ')'; c.lineWidth = 1 + R() * 1.6;
          c.beginPath(); c.arc(0, 0, d0, a, a + 0.04 + R() * 0.1); c.stroke();
        } else {
          c.strokeStyle = R() < 0.6 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.1)'; c.lineWidth = 0.8 + R();
          c.beginPath(); c.moveTo(Math.cos(a) * d0, Math.sin(a) * d0); c.lineTo(Math.cos(a) * (d0 + r * 0.05), Math.sin(a) * (d0 + r * 0.05)); c.stroke();
        }
      }
      ring(c, r * 0.87, 1.6, 'rgba(255,240,210,0.45)');
      ring(c, r - 0.6, 1.2, 'rgba(0,0,0,0.3)');
    },
    sun(c, r) {
      disc(c, r, ['#f8e7bb', '#d8b273']);
      c.fillStyle = 'rgba(150,100,40,0.3)';
      for (let i = 0; i < 16; i++) {
        const a = (i * TAU) / 16, w = i % 2 ? 0.07 : 0.1, out = i % 2 ? 0.72 : 0.84;
        c.beginPath(); c.moveTo(Math.cos(a - w) * r * 0.45, Math.sin(a - w) * r * 0.45); c.lineTo(Math.cos(a) * r * out, Math.sin(a) * r * out); c.lineTo(Math.cos(a + w) * r * 0.45, Math.sin(a + w) * r * 0.45); c.fill();
      }
      const g = c.createRadialGradient(-6, -6, 2, 0, 0, r * 0.38); g.addColorStop(0, '#fff1bf'); g.addColorStop(1, '#f0b84a');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.38, 0, TAU); c.fill();
      ring(c, r * 0.4, 2.5, 'rgba(150,100,40,0.5)');
      c.strokeStyle = 'rgba(160,100,30,0.45)'; c.lineWidth = 2; c.beginPath();
      for (let a = 0; a < TAU * 2.2; a += 0.1) { const d = 2 + a * 4.2; a ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(d, 0); }
      c.stroke();
      annulus(c, r * 0.86, r, ['#b58a4a', '#7d5a2c']);
      c.fillStyle = 'rgba(60,40,15,0.45)';
      for (let i = 0; i < 28; i++) { const a = (i * TAU) / 28; c.beginPath(); c.arc(Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93, 1.8, 0, TAU); c.fill(); }
    },
    comb(c, r, R) {
      disc(c, r, ['#ffd968', '#e3920f']);
      c.save(); c.beginPath(); c.arc(0, 0, r * 0.88, 0, TAU); c.clip();
      const s = 10.5, hh = s * Math.sqrt(3);
      for (let row = -8; row <= 8; row++) for (let col = -8; col <= 8; col++) {
        const x = col * s * 1.5, y = row * hh + (col % 2 ? hh / 2 : 0);
        c.beginPath();
        for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6; c.lineTo(x + Math.cos(a) * s * 0.92, y + Math.sin(a) * s * 0.92); }
        c.closePath();
        c.fillStyle = `rgba(255,${200 + Math.floor(R() * 50)},${80 + Math.floor(R() * 80)},${0.25 + R() * 0.4})`; c.fill();
        c.strokeStyle = 'rgba(170,95,8,0.7)'; c.lineWidth = 1.6; c.stroke();
      }
      c.restore();
      annulus(c, r * 0.87, r, ['#c27510', '#8a4f08']);
      ring(c, r * 0.87, 1.5, 'rgba(255,230,160,0.6)');
    },
    frost(c, r, R) {
      disc(c, r, ['#f4fcff', '#86c8ef']);
      c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 1;
      for (let i = 0; i < 16; i++) {
        const a = R() * TAU, d = R() * r * 0.8;
        c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a + 0.8) * r * 0.85, Math.sin(a + 0.8) * r * 0.85); c.stroke();
      }
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2.6; c.lineCap = 'round';
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6, ca = Math.cos(a), sa = Math.sin(a);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(ca * r * 0.5, sa * r * 0.5); c.stroke();
        for (const d of [0.22, 0.36]) {
          for (const s of [-1, 1]) {
            const b = a + s * 0.6;
            c.beginPath(); c.moveTo(ca * r * d, sa * r * d); c.lineTo(ca * r * d + Math.cos(b) * r * 0.1, sa * r * d + Math.sin(b) * r * 0.1); c.stroke();
          }
        }
      }
      annulus(c, r * 0.87, r, ['#cdeeff', '#5b9fd4']);
      c.fillStyle = '#fff';
      for (let i = 0; i < 24; i++) { const a = R() * TAU, d = r * (0.89 + R() * 0.09); c.globalAlpha = 0.4 + R() * 0.6; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.6, 1.6); }
      c.globalAlpha = 1;
    },
    gear(c, r) {
      disc(c, r, ['#f0ad7c', '#a85a30']);
      disc(c, r * 0.58, ['#a85a30', '#7a3c1c']);
      for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 + 0.3; c.fillStyle = '#3e1d0e'; c.beginPath(); c.arc(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, r * 0.1, 0, TAU); c.fill(); }
      disc(c, r * 0.17, ['#ffd0aa', '#d08050']);
      annulus(c, r * 0.8, r, ['#d27c44', '#8e4a24']);
      c.fillStyle = 'rgba(60,25,8,0.55)';
      for (let i = 0; i < 24; i++) { c.save(); c.rotate((i * TAU) / 24); c.fillRect(r * 0.9, -2.4, r * 0.1, 4.8); c.restore(); }
      for (let i = 0; i < 6; i++) {
        const a = (i * TAU) / 6; const x = Math.cos(a) * r * 0.7, y = Math.sin(a) * r * 0.7;
        c.fillStyle = '#f6c79a'; c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(80,35,10,0.6)'; c.fillRect(x - 2.2, y - 0.6, 4.4, 1.2);
      }
    },
    moon(c, r, R) {
      disc(c, r, ['#eef0f8', '#97a1bd']);
      for (let i = 0; i < 13; i++) {
        const a = R() * TAU, d = Math.sqrt(R()) * r * 0.72, cr = 5 + R() * 12, x = Math.cos(a) * d, y = Math.sin(a) * d;
        c.fillStyle = 'rgba(80,90,130,0.22)'; c.beginPath(); c.arc(x, y, cr, 0, TAU); c.fill();
        c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, cr, 0.3, 2.2); c.stroke();
      }
      annulus(c, r * 0.9, r, ['#9aa3c0', '#5f6785']);
    },
    coral(c, r) {
      disc(c, r, ['#ffd9dc', '#f0808f']);
      c.strokeStyle = 'rgba(200,70,95,0.4)'; c.lineWidth = 2.2;
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        for (let a = 0; a < TAU * 1.3; a += 0.08) { const d = 4 * Math.exp(0.36 * a); if (d > r * 0.86) break; const b = a + (k * TAU) / 6; a ? c.lineTo(Math.cos(b) * d, Math.sin(b) * d) : c.moveTo(Math.cos(b) * d, Math.sin(b) * d); }
        c.stroke();
      }
      annulus(c, r * 0.86, r, ['#f7a7ae', '#c95a6c']);
      c.fillStyle = 'rgba(255,235,238,0.55)';
      for (let i = 0; i < 22; i++) { const a = (i * TAU) / 22; c.beginPath(); c.arc(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, 4.2, 0, TAU); c.fill(); }
    },
    jade(c, r) {
      disc(c, r, ['#a8f4cd', '#2c9c6e']);
      ring(c, r * 0.62, 3, 'rgba(20,100,70,0.55)');
      ring(c, r * 0.5, 1.2, 'rgba(20,100,70,0.4)');
      for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8 + 0.39; c.fillStyle = 'rgba(230,194,106,0.85)'; c.beginPath(); c.arc(Math.cos(a) * r * 0.74, Math.sin(a) * r * 0.74, 3, 0, TAU); c.fill(); }
      c.fillStyle = '#123326'; rr(c, -r * 0.17, -r * 0.17, r * 0.34, r * 0.34, 3); c.fill();
      c.strokeStyle = 'rgba(230,194,106,0.9)'; c.lineWidth = 1.6; rr(c, -r * 0.22, -r * 0.22, r * 0.44, r * 0.44, 4); c.stroke();
      annulus(c, r * 0.86, r, ['#2a8a60', '#16583c']);
      ring(c, r * 0.86, 1.6, '#e6c26a');
    },
    ember(c, r, R, res) {
      disc(c, r, ['#4a2420', '#1c0d10']);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.45); g.addColorStop(0, 'rgba(255,180,90,0.85)'); g.addColorStop(1, 'rgba(255,90,40,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 0.45, 0, TAU); c.fill();
      c.save(); c.shadowColor = '#ff6a2a'; c.shadowBlur = 6 * res; c.strokeStyle = '#ff9a4a'; c.lineWidth = 1.8; c.lineJoin = 'round';
      for (let i = 0; i < 10; i++) {
        let a = (i * TAU) / 10 + R() * 0.3, d = r * 0.12;
        c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d);
        const end = r * (0.5 + R() * 0.3);
        while (d < end) { d += 6; a += (R() - 0.5) * 0.3; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
        c.stroke();
      }
      c.restore();
      annulus(c, r * 0.87, r, ['#2a1414', '#120808']);
      c.fillStyle = '#ff8a3d';
      for (let i = 0; i < 40; i++) { const a = R() * TAU, d = r * (0.88 + R() * 0.1); c.globalAlpha = 0.3 + R() * 0.6; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.4, 1.4); }
      c.globalAlpha = 1;
    },
    clock(c, r) {
      disc(c, r, ['#fffaea', '#e9d6ad']);
      for (let i = 0; i < 60; i++) {
        c.save(); c.rotate((i * TAU) / 60);
        c.fillStyle = '#5a4a30';
        if (i % 5) c.fillRect(r * 0.74, -0.5, r * 0.04, 1); else c.fillRect(r * 0.68, -1.4, r * 0.1, 2.8);
        c.restore();
      }
      ring(c, r * 0.8, 1, 'rgba(90,74,48,0.4)');
      c.lineCap = 'round'; c.strokeStyle = '#3a2e20';
      c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(r * 0.3, -r * 0.3); c.stroke();
      c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.12, r * 0.62); c.stroke();
      disc(c, 5, ['#ffe9a8', '#b8893a']);
      annulus(c, r * 0.86, r, ['#e8c06a', '#9a7228']);
      ring(c, r * 0.86, 1.4, 'rgba(255,245,210,0.7)');
    },
    eclipse(c, r, R, res) {
      disc(c, r, ['#241d3a', '#0a0812']);
      for (let i = 1; i <= 6; i++) ring(c, r * 0.13 * i, 1, 'rgba(255,210,122,0.08)');
      c.save(); c.shadowColor = '#ffd27a'; c.shadowBlur = 8 * res; c.strokeStyle = '#ffd27a'; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.arc(0, 0, r * 0.8, -2.4, 0.3); c.stroke(); c.restore();
      c.fillStyle = 'rgba(255,220,150,0.8)';
      for (let i = 0; i < 30; i++) { const a = R() * TAU, d = R() * r * 0.75; c.globalAlpha = R() * 0.6; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1, 1); }
      c.globalAlpha = 1;
      annulus(c, r * 0.88, r, ['#2a2340', '#120e1e']);
      ring(c, r * 0.88, 1.2, 'rgba(255,210,122,0.5)');
    },
  };
  function drawPlate(c, r, p) {
    const a0 = p.a - p.w, a1 = p.a + p.w;
    const g = c.createRadialGradient(0, 0, r - 7, 0, 0, r + 6);
    g.addColorStop(0, '#5d6476'); g.addColorStop(0.55, '#dfe4ee'); g.addColorStop(1, '#8a90a0');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r + 6, a0, a1); c.arc(0, 0, r - 7, a1, a0, true); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,44,58,0.8)'; c.lineWidth = 1; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r + 3.4, a0 + 0.04, a1 - 0.04); c.stroke();
    for (const a of [a0 + 0.07, p.a, a1 - 0.07]) {
      const x = Math.cos(a) * (r - 1), y = Math.sin(a) * (r - 1);
      c.fillStyle = '#41465a'; c.beginPath(); c.arc(x, y, 2.3, 0, TAU); c.fill();
      c.fillStyle = '#f2f5fa'; c.beginPath(); c.arc(x - 0.5, y - 0.5, 1.3, 0, TAU); c.fill();
    }
  }
  function targetTexture(t) {
    const m = 12, half = t.r + m, cv = mk(half * 2 * RES, half * 2 * RES), c = cv.getContext('2d');
    c.scale(RES, RES); c.translate(half, half);
    const R = seeded(Math.floor((t.seed || 1) * 1e6));
    // the log painter takes the wood palette, boss painters take the resolution (for their glows)
    (PAINT[t.kind] || PAINT.log)(c, t.r, R, t.kind === 'log' || !PAINT[t.kind] ? WOODS[t.wood] : RES);
    for (const p of t.plates) drawPlate(c, t.r, p);
    return { cv, half };
  }

  /* ---------- small sprites ---------- */
  let gemSpr = {}, pebbleSpr = null, lightCache = new Map(), shadowCache = new Map(), haloCache = new Map();
  function gemSprite(gold) {
    const pad = 8, w = 20 + pad * 2, h = 26 + pad * 2, cv = mk(w * RES, h * RES), c = cv.getContext('2d');
    c.scale(RES, RES); c.translate(w / 2, h / 2);
    const col = gold ? ['#fffbe0', '#ffd86a', '#e8a524', '#a8700c'] : ['#eafff9', '#7ff2d0', '#1fae8c', '#0c7a63'];
    c.shadowColor = gold ? 'rgba(255,200,80,0.9)' : 'rgba(110,240,200,0.9)'; c.shadowBlur = 8 * RES;
    c.fillStyle = col[2]; c.beginPath(); c.moveTo(0, -12); c.lineTo(8.5, -2); c.lineTo(0, 11); c.lineTo(-8.5, -2); c.closePath(); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = col[1]; c.beginPath(); c.moveTo(0, -12); c.lineTo(8.5, -2); c.lineTo(0, -2); c.closePath(); c.fill();
    c.fillStyle = col[0]; c.beginPath(); c.moveTo(0, -12); c.lineTo(-8.5, -2); c.lineTo(0, -2); c.closePath(); c.fill();
    c.fillStyle = col[3]; c.globalAlpha = 0.7; c.beginPath(); c.moveTo(0, -2); c.lineTo(8.5, -2); c.lineTo(0, 11); c.closePath(); c.fill();
    c.globalAlpha = 1; c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 0.7;
    c.beginPath(); c.moveTo(0, -12); c.lineTo(8.5, -2); c.lineTo(0, 11); c.lineTo(-8.5, -2); c.closePath(); c.stroke();
    return { cv, w, h };
  }
  function makePebble() {
    const pad = 10, s = (KT.PEBBLE_R + pad) * 2, cv = mk(s * RES, s * RES), c = cv.getContext('2d');
    c.scale(RES, RES); c.translate(s / 2, s / 2);
    const r = KT.PEBBLE_R;
    c.shadowColor = 'rgba(255,110,150,0.85)'; c.shadowBlur = 9 * RES;
    const g = c.createRadialGradient(-r * 0.35, -r * 0.4, 1, 0, 0, r);
    g.addColorStop(0, '#f6f1ff'); g.addColorStop(0.55, '#a59cc4'); g.addColorStop(1, '#5c5578');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, r, r * 0.92, 0.4, 0, TAU); c.fill();
    c.shadowBlur = 0; c.fillStyle = 'rgba(60,50,90,0.35)';
    for (const [x, y, q] of [[3, 2, 1.6], [-2, 4, 1.1], [4, -3, 0.9]]) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(255,140,170,0.9)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(0, 0, r, r * 0.92, 0.4, 0, TAU); c.stroke();
    return { cv, s };
  }
  function lightFor(r) {
    const key = r + '@' + RES; if (lightCache.has(key)) return lightCache.get(key);
    const cv = mk(2 * r * RES, 2 * r * RES), c = cv.getContext('2d');
    c.scale(RES, RES); c.translate(r, r);
    let g = c.createRadialGradient(-r * 0.4, -r * 0.45, 0, -r * 0.2, -r * 0.25, r * 1.05);
    g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.5, 'rgba(255,255,255,0.04)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    g = c.createRadialGradient(-r * 0.25, -r * 0.3, r * 0.6, 0, 0, r);
    g.addColorStop(0, 'rgba(10,5,30,0)'); g.addColorStop(1, 'rgba(10,5,30,0.32)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    lightCache.set(key, cv); return cv;
  }
  function shadowFor(r) {
    const key = r + '@' + RES; if (shadowCache.has(key)) return shadowCache.get(key);
    const pad = 26, s = (r + pad) * 2, cv = mk(s * RES, s * RES), c = cv.getContext('2d');
    c.scale(RES, RES); c.translate(s / 2, s / 2);
    c.shadowColor = 'rgba(8,4,26,0.55)'; c.shadowBlur = 16 * RES;
    c.fillStyle = 'rgba(8,4,26,0.4)'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    const o = { cv, s }; shadowCache.set(key, o); return o;
  }
  function haloFor(col) {
    if (haloCache.has(col)) return haloCache.get(col);
    const s = 256, cv = mk(s, s), c = cv.getContext('2d'), g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, `rgba(${col},0.42)`); g.addColorStop(0.35, `rgba(${col},0.16)`); g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g; c.fillRect(0, 0, s, s);
    haloCache.set(col, cv); return cv;
  }

  /* ---------- stage, background and ambience ---------- */
  const stage = $('stage'), cv = $('view'), ctx = cv.getContext('2d');
  let W = 1, H = 1, dpr = 1, RES = 2;
  const LAY = { sc: 0, cy: 0, playSc: 1, playCy: 0, menuSc: 0.8, menuCy: 0, init: false };
  let theme = 0, bgCv = mk(1, 1), bgPrev = null, bgFade = 0, bokehSpr = [];
  const amb = { stars: [], bokeh: [] };
  let clock = 0;

  function paintBg(fade) {
    if (fade && bgCv.width > 1) { bgPrev = bgCv; bgFade = 1; }
    const T = THEMES[theme];
    bgCv = mk(W * dpr, H * dpr);
    const c = bgCv.getContext('2d'); c.scale(dpr, dpr);
    let g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, T.bg[0]); g.addColorStop(0.55, T.bg[1]); g.addColorStop(1, T.bg[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // soft hills
    const hill = (base, amp, col, ph) => {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, base + Math.sin(x / W * 5.2 + ph) * amp + Math.sin(x / W * 13 + ph * 2) * amp * 0.35);
      c.lineTo(W, H); c.closePath(); c.fill();
    };
    c.globalAlpha = 0.55; hill(H * 0.8, H * 0.025, T.hill[0], 0.6);
    c.globalAlpha = 0.9; hill(H * 0.89, H * 0.02, T.hill[1], 2.1);
    c.globalAlpha = 1;
    g = c.createLinearGradient(0, H * 0.75, 0, H);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.06)');
    c.fillStyle = g; c.fillRect(0, H * 0.75, W, H * 0.25);
    g = c.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.25, W / 2, H * 0.42, Math.max(W, H) * 0.85);
    g.addColorStop(0, 'rgba(8,6,24,0)'); g.addColorStop(1, 'rgba(8,6,24,0.5)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    document.documentElement.style.setProperty('--bg1', T.bg[0]);
    document.documentElement.style.setProperty('--bg2', T.bg[2]);
    bokehSpr = T.bokeh.map((col) => {
      const s = 64, b = mk(s, s), bc = b.getContext('2d'), gr = bc.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, col); gr.addColorStop(0.6, col + '66'); gr.addColorStop(1, col + '00');
      bc.fillStyle = gr; bc.fillRect(0, 0, s, s); return b;
    });
  }
  function seedAmbient() {
    amb.stars = Array.from({ length: 80 }, () => ({ x: Math.random(), y: Math.random() * 0.7, s: rand(0.6, 1.8), p: rand(0, TAU), w: rand(0.6, 2) }));
    amb.bokeh = Array.from({ length: 22 }, (_, i) => ({
      x: Math.random(), y: Math.random(), r: i < 14 ? rand(0.008, 0.02) : rand(0.03, 0.07), vy: rand(0.006, 0.02), ph: rand(0, TAU), a: i < 14 ? rand(0.35, 0.8) : rand(0.06, 0.14), c: i % 3,
    }));
  }
  function setTheme(i) { if (i === theme && bgCv.width > 1) return; theme = i; paintBg(true); }

  function resize() {
    W = Math.max(1, stage.clientWidth); H = Math.max(1, stage.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    LAY.playSc = clamp(Math.min(W / 430, H / 800), 0.5, 1.6);
    LAY.playCy = Math.max(H * 0.4, 80 + 178 * LAY.playSc);
    measureMenu();
    const res = Math.max(1, dpr * LAY.playSc);
    if (Math.abs(res - RES) > 0.01 || !pebbleSpr) {
      RES = res; spriteCache.clear(); lightCache.clear(); shadowCache.clear();
      gemSpr = { teal: gemSprite(false), gold: gemSprite(true) }; pebbleSpr = makePebble();
      if (tg) tg.tex = targetTexture(tg); // pieces already flying keep their old picture
    }
    paintBg(false); bgPrev = null; bgFade = 0;
    if (!LAY.init) { LAY.init = true; LAY.sc = state === 'menu' ? LAY.menuSc : LAY.playSc; LAY.cy = state === 'menu' ? LAY.menuCy : LAY.playCy; }
  }
  function measureMenu() {
    const sp = document.querySelector('.menu-spacer');
    if (!sp || $('menu').hidden) return;
    const r = sp.getBoundingClientRect(), s = stage.getBoundingClientRect();
    if (r.height > 60) {
      LAY.menuCy = r.top - s.top + r.height / 2;
      LAY.menuSc = clamp(Math.min(LAY.playSc, r.height / 2 / 150, W / 2 / 172), 0.32, 1.6);
    } else { LAY.menuCy = H * 0.28; LAY.menuSc = 0.0001; }
  }

  /* ---------- game state ---------- */
  let state = 'menu'; // menu · play · clear · fail · won · paused
  let pausedFrom = null;
  let run = null; // { kind: level | endless | daily | demo, ... }
  let tg = null; // the live target
  let fk = null; // the knife in flight
  let ready = 1, buffered = 0, slow = 0, shake = 0, demoT = 0;
  const parts = [], chunks = [], flyers = [], timers = [];
  const later = (s, fn) => timers.push({ s, fn });

  function spawnTarget(spec, wood) {
    tg = Object.assign({}, spec, {
      wood: wood || 0, seed: Math.random(), rot: rand(0, TAU), t: 0, dir: 1, dirS: 1, kick: 0, flash: 0, born: spec.boss ? -0.9 : 0,
      left: spec.knives, total: spec.knives, breaking: false,
      knives: spec.stuck.map((a) => ({ a, id: 'old', wob: 0 })),
      gems: spec.gems.map((g) => ({ a: g.a, gold: g.gold, alive: true })),
      orbit: spec.orbit.map((o) => Object.assign({}, o, { a: o.ph })),
    });
    tg.tex = targetTexture(tg);
    ready = 0;
    if (run && run.kind !== 'demo') { updateQuiver(); updateHud(); }
  }

  const readyTip = () => (run && run.kind === 'demo' ? tg.r + 175 : (H - LAY.cy) / LAY.sc - 30 - KL);

  function throwKnife(user) {
    if (!tg || tg.breaking || (state !== 'play' && !(run && run.kind === 'demo'))) return;
    if (fk || tg.born < 0.25 || ready < 0.55 || tg.left <= 0) { if (user) buffered = 0.2; return; }
    fk = { y: readyTip() };
    tg.left--; ready = 0;
    sfx.throw();
    if (run.kind !== 'demo') { updateQuiver(); hideHint(); }
  }

  /** Distance between segments p1-p2 and p3-p4. */
  function segDist(x1, y1, x2, y2, x3, y3, x4, y4) {
    const dx1 = x2 - x1, dy1 = y2 - y1, dx2 = x4 - x3, dy2 = y4 - y3, rx = x1 - x3, ry = y1 - y3;
    const a = dx1 * dx1 + dy1 * dy1, e = dx2 * dx2 + dy2 * dy2, f = dx2 * rx + dy2 * ry;
    let s, t;
    const c = dx1 * rx + dy1 * ry, b = dx1 * dx2 + dy1 * dy2, den = a * e - b * b;
    s = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0;
    t = (b * s + f) / e;
    if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
    const px = x1 + dx1 * s - (x3 + dx2 * t), py = y1 + dy1 * s - (y3 + dy2 * t);
    return Math.hypot(px, py);
  }
  const pointSeg = (px, py, y0, y1) => (py < y0 ? Math.hypot(px, py - y0) : py > y1 ? Math.hypot(px, py - y1) : Math.abs(px));

  function updateKnife(dt) {
    let dist = FLY * dt;
    const r = tg.r;
    while (dist > 0 && fk) {
      const d = Math.min(6, dist); dist -= d; fk.y -= d;
      const y0 = fk.y, y1 = fk.y + KL;
      for (const o of tg.orbit) {
        const px = Math.cos(o.a) * o.rr, py = Math.sin(o.a) * o.rr;
        if (pointSeg(px, py, y0, y1) < KT.PEBBLE_R + HW - 1) return clang('pebble', px, py);
      }
      for (const g of tg.gems) {
        if (!g.alive) continue;
        const A = g.a + tg.rot, gx = Math.cos(A) * (r + KT.GEM_OUT), gy = Math.sin(A) * (r + KT.GEM_OUT);
        if (pointSeg(gx, gy, y0, y1) < KT.GEM_R + 2) collectGem(g, gx, gy);
      }
      for (const k of tg.knives) {
        const A = k.a + tg.rot, ca = Math.cos(A), sa = Math.sin(A);
        if (sa < 0.3) continue;
        if (segDist(0, y0, 0, y1, ca * r, sa * r, ca * (r + KL - EMBED), sa * (r + KL - EMBED)) < HW * 2 - 0.6) { k.wob = 1; return clang('knife', ca * (r + 8), sa * (r + 8)); }
      }
      if (y0 <= r + 6 && tg.plates.length) {
        const local = KT.norm(Math.PI / 2 - tg.rot);
        for (const p of tg.plates) if (KT.adist(local, p.a) < p.w + HW / r) return clang('plate', 0, r + 6);
      }
      if (y0 <= r - EMBED) return land();
    }
  }

  function land() {
    const r = tg.r;
    tg.knives.push({ a: KT.norm(Math.PI / 2 - tg.rot), id: prog.knife, wob: 0 });
    fk = null;
    tg.kick = 1; tg.flash = 1;
    const cols = CHIP[tg.kind] || [WOODS[tg.wood].wood[0], WOODS[tg.wood].bark[0]];
    for (let i = 0; i < 9; i++) {
      const a = Math.PI / 2 + rand(-1.1, 1.1), sp = rand(120, 360);
      parts.push({ t: 'chip', x: rand(-4, 4), y: r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 + 60, life: rand(0.4, 0.75), max: 0.75, s: rand(1.6, 3.4), c: cols[i % 2], rot: rand(0, TAU), vr: rand(-14, 14) });
    }
    parts.push({ t: 'ring', x: 0, y: r, life: 0.35, max: 0.35, s: 6 });
    if (tg.flip) tg.dir *= -1;
    sfx.hit(tg.kind);
    if (run.kind !== 'demo') {
      run.score++; run.landed++;
      bump($('scoreN')); $('scoreN').textContent = run.score;
      buzz(8);
    }
    if (run.kind === 'endless') endlessLanded();
    else if (tg.left <= 0) breakTarget();
  }

  /** Endless: count the room left, and pay gems for every tenth knife. */
  function endlessLanded() {
    const n = run.landed;
    run.room = KT.room(tg.knives.map((k) => k.a), tg.r);
    if (n % 10 === 0) {
      prog.gems += 5; run.gemsEarned += 5; save();
      popWorld(0, -10, `${n} knives<small>+5 <i class="gem"></i></small>`, 'rgba(255,230,180,0.8)', true);
      bump($('gemN'));
    }
    if (run.room === 0) {
      // no gap left that a knife could go into: the run is complete, not failed
      state = 'fail'; run.failReason = 'full';
      sfx.win(); flash('white'); buzz(40);
      later(1.2, showFail);
    }
    updateHud();
  }
  function recordEndless() {
    if (!run || run.kind !== 'endless') return false;
    GS.score(run.score);
    if (run.score <= prog.endless) return false;
    prog.endless = run.score; save();
    return true;
  }

  function collectGem(g, x, y) {
    g.alive = false;
    const v = g.gold ? 5 : 1;
    for (let i = 0; i < 12; i++) {
      const a = rand(0, TAU), sp = rand(80, 260);
      parts.push({ t: 'shard', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: rand(0.45, 0.8), max: 0.8, s: rand(2, 4), c: g.gold ? (i % 2 ? '#ffd86a' : '#fffbe0') : i % 2 ? '#7ff2d0' : '#eafff9', rot: rand(0, TAU), vr: rand(-10, 10) });
    }
    parts.push({ t: 'ring', x, y, life: 0.45, max: 0.45, s: 14, c: g.gold ? '255,216,106' : '127,242,208' });
    if (run.kind === 'demo') return;
    run.gemHit++; run.gemsEarned += v;
    prog.gems += v; save();
    sfx.gem(run.gemHit, g.gold);
    buzz(12);
    popWorld(x, y - 20, `+${v} <i class="gem"></i>`, g.gold ? 'rgba(255,210,90,0.9)' : 'rgba(110,240,200,0.9)');
    $('gemN').textContent = prog.gems; bump($('gemN'));
  }

  function clang(reason, x, y) {
    const dir = Math.random() < 0.5 ? -1 : 1;
    flyers.push({ id: prog.knife, x: 0, y: fk.y, vx: dir * rand(160, 280), vy: rand(380, 520), ang: 0, va: dir * rand(9, 14), life: 2.2 });
    fk = null;
    for (let i = 0; i < 14; i++) {
      const a = rand(0, TAU), sp = rand(150, 420);
      parts.push({ t: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: rand(0.2, 0.45), max: 0.45, s: rand(4, 9), c: reason === 'pebble' ? '#ffb3c9' : '#fff2b0' });
    }
    parts.push({ t: 'ring', x, y, life: 0.4, max: 0.4, s: 10, c: '255,230,170' });
    shake = 14;
    if (run.kind === 'demo') return;
    reason === 'pebble' ? sfx.pebble() : sfx.clang();
    flash('red'); buzz([30, 40, 70]);
    state = 'fail';
    run.failReason = reason;
    GS.fail(reason);
    later(1.0, showFail);
  }

  function breakTarget() {
    const t = tg, r = t.r;
    t.breaking = true;
    const n = 6 + Math.floor(Math.random() * 3), base = rand(0, TAU);
    for (let i = 0; i < n; i++) {
      const a0 = base + (i * TAU) / n + rand(-0.12, 0.12), a1 = base + ((i + 1) * TAU) / n + rand(-0.12, 0.12), mid = (a0 + a1) / 2 + t.rot, sp = rand(240, 460);
      chunks.push({ tex: t.tex, a0, a1, r, x: Math.cos(mid) * 6, y: Math.sin(mid) * 6, vx: Math.cos(mid) * sp, vy: Math.sin(mid) * sp - 260, rot: t.rot, va: rand(-4, 4), life: 1.5 });
    }
    for (const k of t.knives) {
      const A = k.a + t.rot, sp = rand(320, 560);
      flyers.push({ id: k.id, x: Math.cos(A) * (r - EMBED), y: Math.sin(A) * (r - EMBED), vx: Math.cos(A) * sp, vy: Math.sin(A) * sp - 220, ang: A - Math.PI / 2, va: rand(-9, 9), life: 2 });
    }
    for (const g of t.gems) if (g.alive) {
      const A = g.a + t.rot;
      for (let i = 0; i < 6; i++) parts.push({ t: 'shard', x: Math.cos(A) * (r + 13), y: Math.sin(A) * (r + 13), vx: rand(-160, 160), vy: rand(-260, 40), life: 0.6, max: 0.6, s: 2.5, c: g.gold ? '#ffd86a' : '#7ff2d0', rot: 0, vr: rand(-8, 8) });
    }
    const cols = CHIP[t.kind] || [WOODS[t.wood].wood[0], WOODS[t.wood].bark[0]];
    for (let i = 0; i < 34; i++) {
      const a = rand(0, TAU), sp = rand(120, 520);
      parts.push({ t: 'chip', x: Math.cos(a) * r * 0.6, y: Math.sin(a) * r * 0.6, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120, life: rand(0.6, 1.1), max: 1.1, s: rand(2, 5), c: cols[i % 2], rot: rand(0, TAU), vr: rand(-14, 14) });
    }
    parts.push({ t: 'ring', x: 0, y: 0, life: 0.6, max: 0.6, s: r * 0.9, c: '255,240,210' });
    tg = null;
    sfx.break(t.kind);
    shake = 9; slow = 0.55;
    if (run.kind === 'demo') { later(1.4, spawnDemo); return; }
    buzz(30);
    flash('white');
    state = 'clear';
    run.cleared++;
    popWorld(0, -10, t.boss ? `${t.boss}<small>defeated!</small>` : pick(['Nice!', 'Clean!', 'Lovely!', 'Smooth!', 'Sweet!']), t.boss ? 'rgba(255,140,170,0.9)' : 'rgba(255,230,180,0.8)', true);
    updateHud();
    later(0.95, nextTarget);
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function nextTarget() {
    if (!run || run.kind === 'demo') return;
    run.ti++;
    if (run.ti >= run.targets.length) return winRun();
    spawnTarget(run.targets[run.ti], run.wood);
    state = 'play';
    if (tg.boss) bossIntro();
    updateHud();
  }

  function bossIntro() {
    $('bannerKick').textContent = 'Boss';
    $('bannerName').textContent = tg.boss;
    const b = $('banner'); b.hidden = true; void b.offsetWidth; b.hidden = false;
    clearTimeout(bossIntro.t); bossIntro.t = setTimeout(() => { b.hidden = true; }, 2000);
    sfx.boss(); buzz(40);
  }

  /* ---------- runs ---------- */
  function newRun(kind, extra) {
    clearFx();
    run = Object.assign({ kind, ti: 0, score: 0, landed: 0, cleared: 0, gemHit: 0, gemsEarned: 0, gemTotal: 0, revives: 0, started: performance.now() }, extra);
    hideSheets(); $('menu').hidden = true; $('hud').hidden = false;
    state = 'play';
  }
  function startLevel(n) {
    const L = KT.level(n);
    newRun('level', { n, L, targets: L.targets, wood: L.tierIndex });
    run.gemTotal = L.targets.reduce((s, t) => s + t.gems.length, 0);
    setTheme(L.tierIndex);
    GS.level(n);
    spawnTarget(L.targets[0], run.wood);
    if (tg.boss) bossIntro();
    updateHud();
    if (n === 1 && !prog.seen.includes('hint')) $('hint').hidden = false;
    if (L.intro && !prog.seen.includes(L.intro.k)) {
      showToast(featureIcon(L.intro.k), L.intro.title, L.intro.text);
      prog.seen.push(L.intro.k); save();
    }
  }
  function startEndless() {
    newRun('endless', { room: KT.room([], KT.R) });
    setTheme(0);
    spawnTarget(KT.endlessWheel(Math.floor(Math.random() * 1e9)), 0);
    updateHud();
  }
  function startDaily() {
    const key = todayKey(), D = KT.daily(key);
    if (prog.daily.key !== key) prog.daily = { key, best: 0, done: false };
    newRun('daily', { targets: D.targets, wood: 2, dayKey: key });
    run.gemTotal = D.targets.reduce((s, t) => s + t.gems.length, 0);
    setTheme(2);
    spawnTarget(D.targets[0], 2);
    updateHud();
  }
  function restart() {
    if (!run) return;
    recordEndless();
    if (run.kind === 'level') startLevel(run.n);
    else if (run.kind === 'endless') startEndless();
    else if (run.kind === 'daily') startDaily();
  }
  function startDemo() {
    clearFx();
    run = { kind: 'demo' };
    state = 'menu';
    setTheme(KT.TIERS.indexOf(KT.tierOf(Math.min(prog.unlocked, N))));
    spawnDemo();
  }
  function spawnDemo() {
    if (!run || run.kind !== 'demo') return;
    const stuck = [];
    const base = rand(0, TAU);
    for (let i = 0; i < 5; i++) stuck.push(KT.norm(base + i * 1.25 + rand(-0.2, 0.2)));
    spawnTarget({ kind: 'log', boss: null, r: 100, knives: 99, stuck, gems: [{ a: KT.norm(base + 0.6), gold: false }, { a: KT.norm(base + 3.1), gold: true }], plates: [], spin: { type: 'swing', s: 0.85, p: 9, b: 0.55 }, flip: false, orbit: [] }, theme);
    tg.knives.forEach((k) => (k.id = prog.knife));
    demoT = 1.2;
  }
  function demoTick(dt) {
    if (!tg || tg.breaking || fk) return;
    demoT -= dt;
    if (demoT > 0) return;
    if (tg.knives.length >= 13) { breakTarget(); return; }
    const local = KT.norm(Math.PI / 2 - tg.rot - KT.omega(tg.spin, tg.t) * 0.08);
    const safe = tg.knives.every((k) => KT.adist(k.a, local) > KT.sepAt(tg.r) * 2.6);
    if (safe) { throwKnife(false); demoT = rand(1.1, 1.9); }
  }

  function clearFx() {
    parts.length = 0; chunks.length = 0; flyers.length = 0; timers.length = 0;
    fk = null; tg = null; buffered = 0; slow = 0; shake = 0;
    $('banner').hidden = true; $('pops').innerHTML = ''; hideHint();
  }

  function winRun() {
    state = 'won';
    const ms = Math.round(performance.now() - run.started);
    const allGems = run.gemHit >= run.gemTotal;
    sfx.win();
    if (run.kind === 'level') {
      const n = run.n, L = run.L;
      const stars = 1 + (run.revives === 0 ? 1 : 0) + (allGems ? 1 : 0);
      const prev = prog.stars[n] || 0, first = prev === 0;
      let reward = first ? 4 + L.tierIndex * 2 : 1;
      reward += Math.max(0, stars - prev) * 2;
      let trophy = null;
      if (L.boss) {
        const bi = n / 10 - 1;
        if (!prog.bosses.includes(bi)) { prog.bosses.push(bi); reward += 10; trophy = KNIVES.find((k) => k.boss === bi); }
      }
      prog.stars[n] = Math.max(prev, stars);
      prog.unlocked = Math.max(prog.unlocked, Math.min(N, n + 1));
      if (!prog.seen.includes('hint')) prog.seen.push('hint');
      prog.gems += reward; run.gemsEarned += reward;
      save();
      GS.win(stars, { ms });
      later(0.55, () => showWin({ kick: L.tier + (L.boss ? ' · Boss' : ''), title: n === N ? 'You beat Knife Toss!' : `Level ${n} complete!`, stars, ms, trophy, reward, next: n < N ? n + 1 : 0 }));
    } else if (run.kind === 'daily') {
      const firstToday = !prog.daily.done;
      const reward = firstToday ? 20 : 2;
      prog.daily.done = true; prog.daily.best = Math.max(prog.daily.best, run.score);
      prog.gems += reward; run.gemsEarned += reward; save();
      later(0.55, () => showWin({ kick: 'Daily challenge', title: 'Daily done!', stars: 1 + (run.revives === 0 ? 1 : 0) + (allGems ? 1 : 0), ms, reward, next: 0, daily: true }));
    }
  }

  /* ---------- update ---------- */
  function update(dt) {
    clock += dt;
    for (let i = timers.length - 1; i >= 0; i--) { if (state === 'paused') break; timers[i].s -= dt; if (timers[i].s <= 0) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
    // ambience keeps drifting even while paused
    for (const b of amb.bokeh) { b.y -= b.vy * dt; if (b.y < -0.1) { b.y = 1.1; b.x = Math.random(); } }
    if (bgFade > 0) bgFade = Math.max(0, bgFade - dt * 1.2);
    const toMenu = state === 'menu' || (state === 'paused' && pausedFrom === 'menu');
    const k = 1 - Math.exp(-dt * 5);
    LAY.sc = lerp(LAY.sc, toMenu ? LAY.menuSc : LAY.playSc, k);
    LAY.cy = lerp(LAY.cy, toMenu ? LAY.menuCy : LAY.playCy, k);
    if (state === 'paused') return;
    slow = Math.max(0, slow - dt);
    const gdt = dt * (slow > 0 ? lerp(1, 0.32, slow / 0.55) : 1);
    if (tg) {
      tg.born += gdt; tg.t += gdt;
      tg.dirS = lerp(tg.dirS, tg.dir, 1 - Math.exp(-gdt * 11));
      if (run.kind === 'endless') KT.wander(tg.spin, gdt, run.landed, Math.random);
      tg.rot += KT.omega(tg.spin, tg.t) * tg.dirS * gdt;
      tg.kick *= Math.exp(-gdt * 16); tg.flash *= Math.exp(-gdt * 9);
      for (const o of tg.orbit) o.a = o.ph + o.w * tg.t;
      for (const kn of tg.knives) kn.wob *= Math.exp(-gdt * 4);
      if (fk) updateKnife(gdt);
    }
    if (run && run.kind === 'demo') demoTick(dt);
    ready = Math.min(1, ready + dt / 0.11);
    if (buffered > 0) { buffered -= dt; if (!fk && ready >= 0.55 && tg && tg.born >= 0.25 && state === 'play') { buffered = 0; throwKnife(false); } }
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life -= gdt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      if (p.t !== 'ring') { p.x += p.vx * gdt; p.y += p.vy * gdt; p.vy += (p.t === 'spark' ? 300 : 900) * gdt; p.vx *= 1 - gdt * 1.5; if (p.rot !== undefined) p.rot += p.vr * gdt; }
    }
    for (let i = chunks.length - 1; i >= 0; i--) {
      const c = chunks[i]; c.life -= gdt;
      if (c.life <= 0) { chunks.splice(i, 1); continue; }
      c.x += c.vx * gdt; c.y += c.vy * gdt; c.vy += 1300 * gdt; c.rot += c.va * gdt;
    }
    for (let i = flyers.length - 1; i >= 0; i--) {
      const f = flyers[i]; f.life -= gdt;
      if (f.life <= 0) { flyers.splice(i, 1); continue; }
      f.x += f.vx * gdt; f.y += f.vy * gdt; f.vy += 1500 * gdt; f.ang += f.va * gdt;
    }
    shake = Math.max(0, shake - dt * 40);
  }

  /* ---------- draw ---------- */
  function putKnife(id, x, y, ang, alpha = 1) {
    const s = knifeSprite(id);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.drawImage(s.cv, -s.ox, -s.oy, s.w, s.h);
    ctx.restore();
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(bgCv, 0, 0, cv.width, cv.height);
    if (bgPrev && bgFade > 0) { ctx.globalAlpha = bgFade; ctx.drawImage(bgPrev, 0, 0, cv.width, cv.height); ctx.globalAlpha = 1; }
    // stars and drifting lights
    const T = THEMES[theme];
    ctx.fillStyle = '#fff';
    for (const s of amb.stars) {
      ctx.globalAlpha = T.stars * (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(clock * s.w + s.p)));
      ctx.fillRect(s.x * cv.width, s.y * cv.height, s.s * dpr, s.s * dpr);
    }
    ctx.globalCompositeOperation = 'lighter';
    const m = Math.min(cv.width, cv.height);
    for (const b of amb.bokeh) {
      const spr = bokehSpr[b.c]; if (!spr) continue;
      const rad = b.r * m, x = (b.x + Math.sin(clock * 0.3 + b.ph) * 0.02) * cv.width, y = b.y * cv.height;
      ctx.globalAlpha = b.a * (b.r < 0.025 ? 0.5 + 0.5 * Math.sin(clock * 1.7 + b.ph) : 1);
      ctx.drawImage(spr, x - rad, y - rad, rad * 2, rad * 2);
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    if (LAY.sc < 0.01) return;
    const sx = shake ? rand(-1, 1) * shake * 0.5 : 0, sy = shake ? rand(-1, 1) * shake * 0.5 : 0;
    const S = LAY.sc * dpr;
    ctx.setTransform(S, 0, 0, S, (W / 2 + sx) * dpr, (LAY.cy + sy) * dpr);
    if (tg) drawTarget();
    for (const c of chunks) {
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.globalAlpha = clamp(c.life * 1.5, 0, 1);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, c.r + 12, c.a0, c.a1); ctx.closePath(); ctx.clip();
      ctx.drawImage(c.tex.cv, -c.tex.half, -c.tex.half, c.tex.half * 2, c.tex.half * 2);
      ctx.restore();
    }
    for (const f of flyers) putKnife(f.id, f.x, f.y, f.ang, clamp(f.life * 2, 0, 1));
    // the knife in flight, with a soft trail
    if (fk) {
      for (let i = 3; i >= 1; i--) putKnife(prog.knife, 0, fk.y + i * 15, 0, 0.12 / i);
      putKnife(prog.knife, 0, fk.y, 0);
    }
    // the knife waiting at the bottom
    if (run && run.kind !== 'demo' && tg && !tg.breaking && tg.left > 0 && (state === 'play' || state === 'paused')) {
      const e = easeOut(ready);
      putKnife(prog.knife, 0, readyTip() + (1 - e) * 46 + Math.sin(clock * 2.2) * 1.2, 0, e);
    }
    drawParts();
  }
  function drawTarget() {
    const t = tg, r = t.r;
    const b = clamp(t.born / 0.45, 0, 1), s = t.born <= 0 ? 0.001 : easeOutBack(b);
    ctx.save();
    ctx.translate(0, -t.kick * 7);
    ctx.globalAlpha = clamp(b * 2.5, 0, 1);
    // halo, breathing slowly
    const hc = BOSS_HALO[t.kind] || THEMES[theme].halo, hs = (r * 2.5) * (1 + 0.035 * Math.sin(clock * 1.2));
    ctx.drawImage(haloFor(hc), -hs, -hs, hs * 2, hs * 2);
    ctx.scale(s, s);
    for (const o of t.orbit) {
      ctx.strokeStyle = 'rgba(255,255,255,0.09)'; ctx.lineWidth = 1.4; ctx.setLineDash([2, 8]);
      ctx.beginPath(); ctx.arc(0, 0, o.rr, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const k of t.knives) {
      const A = k.a + t.rot + (k.wob > 0.01 ? Math.sin(clock * 45) * 0.06 * k.wob : 0);
      putKnife(k.id, Math.cos(A) * (r - EMBED), Math.sin(A) * (r - EMBED), A - Math.PI / 2);
    }
    const sh = shadowFor(r);
    ctx.drawImage(sh.cv, -sh.s / 2, -sh.s / 2 + 7, sh.s, sh.s);
    ctx.save(); ctx.rotate(t.rot);
    ctx.drawImage(t.tex.cv, -t.tex.half, -t.tex.half, t.tex.half * 2, t.tex.half * 2);
    ctx.fillStyle = 'rgba(25,12,4,0.55)';
    for (const k of t.knives) { ctx.save(); ctx.rotate(k.a); ctx.fillRect(r - 7, -1.5, 7, 3); ctx.restore(); }
    ctx.restore();
    ctx.drawImage(lightFor(r), -r, -r, r * 2, r * 2);
    if (t.flash > 0.02) { ctx.fillStyle = `rgba(255,250,235,${t.flash * 0.22})`; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); }
    for (const g of t.gems) {
      if (!g.alive) continue;
      const A = g.a + t.rot, d = r + KT.GEM_OUT + Math.sin(clock * 3 + g.a * 5) * 1.2, spr = g.gold ? gemSpr.gold : gemSpr.teal;
      ctx.save(); ctx.translate(Math.cos(A) * d, Math.sin(A) * d); ctx.rotate(A + Math.PI / 2);
      ctx.drawImage(spr.cv, -spr.w / 2, -spr.h / 2, spr.w, spr.h);
      const tw = Math.max(0, Math.sin(clock * 2.3 + g.a * 7));
      if (tw > 0.85) { ctx.globalAlpha *= (tw - 0.85) * 6; ctx.fillStyle = '#fff'; ctx.fillRect(-3.5, -9.3, 7, 0.9); ctx.fillRect(-0.45, -12.8, 0.9, 7); }
      ctx.restore();
    }
    for (const o of t.orbit) {
      const x = Math.cos(o.a) * o.rr, y = Math.sin(o.a) * o.rr;
      ctx.drawImage(pebbleSpr.cv, x - pebbleSpr.s / 2, y - pebbleSpr.s / 2, pebbleSpr.s, pebbleSpr.s);
    }
    ctx.restore();
  }
  function drawParts() {
    for (const p of parts) {
      const a = clamp(p.life / p.max, 0, 1);
      if (p.t === 'ring') {
        const q = 1 - a;
        ctx.strokeStyle = `rgba(${p.c || '255,245,225'},${a * 0.7})`; ctx.lineWidth = 3 * a + 0.5;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s + q * (p.s * 1.6 + 26), 0, TAU); ctx.stroke();
      } else if (p.t === 'spark') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = p.c; ctx.globalAlpha = a; ctx.lineWidth = 1.6;
        const l = p.s / Math.max(1, Math.hypot(p.vx, p.vy));
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * l, p.y - p.vy * l); ctx.stroke();
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
      } else {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.min(1, a * 1.6); ctx.fillStyle = p.c;
        if (p.t === 'shard') { ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(p.s * 0.6, 0); ctx.lineTo(0, p.s); ctx.lineTo(-p.s * 0.6, 0); ctx.fill(); }
        else ctx.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9);
        ctx.restore();
      }
    }
  }

  let lastT = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)); lastT = now;
    update(dt); draw();
    requestAnimationFrame(frame);
  }

  /* ---------- HUD ---------- */
  function bump(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  function flash(kind) { const f = $('flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + kind; }
  function popWorld(x, y, html, color, big) {
    const el = document.createElement('b');
    el.innerHTML = html; if (big) el.className = 'big';
    el.style.left = W / 2 + x * LAY.sc + 'px'; el.style.top = LAY.cy + y * LAY.sc + 'px';
    if (color) el.style.setProperty('--c', color);
    $('pops').appendChild(el);
    setTimeout(() => el.remove(), 1050);
  }
  let toastT = 0;
  function showToast(icon, title, text) {
    const t = $('toast');
    t.className = 'toast';
    t.innerHTML = '';
    const d = document.createElement('div'), i = document.createElement('span'), body = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span');
    i.className = 'ti'; i.textContent = icon; b.textContent = title; s.textContent = text;
    body.append(b, s); d.append(i, body); t.append(d);
    clearTimeout(toastT);
    toastT = setTimeout(() => { t.className = 'toast out'; toastT = setTimeout(() => { t.innerHTML = ''; }, 380); }, 4200);
  }
  const featureIcon = (k) => ({ gem: '◆', stuck: '🗡', swing: '↺', boss: '♛', pulse: '⏸', gold: '★', plate: '⛨', flip: '⇄', ramp: '»', orbit: '●', chaos: '✺', small: '◦', twin: '⁘' }[k] || '✦');
  function hideHint() {
    if ($('hint').hidden) return;
    $('hint').hidden = true;
    if (!prog.seen.includes('hint')) { prog.seen.push('hint'); save(); }
  }
  let quiverFor = '';
  let quiverUrl = '';
  function updateQuiver() {
    const q = $('quiver');
    if (!tg || !run || run.kind === 'demo') { q.innerHTML = ''; return; }
    if (quiverFor !== prog.knife) { quiverFor = prog.knife; quiverUrl = quiverIcon(prog.knife); }
    if (run.kind === 'endless') {
      q.innerHTML = '<i class="next"></i><b>∞</b>';
      q.firstChild.style.backgroundImage = `url(${quiverUrl})`;
      q.setAttribute('aria-label', 'Unlimited knives');
      return;
    }
    if (q.childElementCount !== tg.total) {
      q.innerHTML = '';
      for (let i = 0; i < tg.total; i++) { const el = document.createElement('i'); el.style.backgroundImage = `url(${quiverUrl})`; q.appendChild(el); }
    }
    const used = tg.total - tg.left;
    [...q.children].forEach((el, i) => {
      el.style.backgroundImage = `url(${quiverUrl})`;
      el.classList.toggle('used', i >= tg.total - used);
      el.classList.toggle('next', i === tg.total - used - 1);
    });
    q.setAttribute('aria-label', `${tg.left} knives left`);
  }
  function updateHud() {
    if (!run || run.kind === 'demo') return;
    $('scoreN').textContent = run.score;
    $('gemN').textContent = prog.gems;
    const dots = $('dots'); dots.innerHTML = '';
    $('scoreLbl').textContent = run.kind === 'endless' ? 'knives' : 'score';
    let count = 0, cur, bossAt;
    if (run.kind === 'endless') $('hudKick').textContent = 'Endless';
    else {
      $('hudKick').textContent = run.kind === 'daily' ? 'Daily challenge' : `Level ${run.n} · ${run.L.tier}`;
      count = run.targets.length; cur = run.ti; bossAt = run.targets[count - 1].boss ? count - 1 : -1;
    }
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      if (i === bossAt) el.classList.add('boss');
      if (i < cur || (i === cur && state === 'clear')) el.classList.add('done');
      else if (i === cur) el.classList.add('cur');
      dots.appendChild(el);
    }
    const chips = $('chips'); chips.innerHTML = '';
    if (tg && !tg.breaking) {
      const add = (txt, cls) => { const s = document.createElement('span'); s.textContent = txt; if (cls) s.className = cls; chips.appendChild(s); };
      if (run.kind === 'endless') { add(run.room ? `Room for ${run.room} more` : 'Log full', 'still'); if (prog.endless) add(`Best ${prog.endless}`, 'still'); }
      if (tg.boss) add('♛ ' + tg.boss, 'boss');
      if (tg.flip) add('⇄ Jumpy', 'flip');
      if (tg.plates.length) add('⛨ Steel');
      if (tg.orbit.length) add(tg.orbit.length > 1 ? '● Twin pebbles' : '● Pebble');
    }
    updateQuiver();
  }

  /* ---------- sheets ---------- */
  const SHEETS = ['levelSheet', 'shopSheet', 'pauseSheet', 'failSheet', 'winSheet'];
  function hideSheets() { SHEETS.forEach((id) => ($(id).hidden = true)); }
  function openSheet(id) { hideSheets(); $(id).hidden = false; }

  function showFail() {
    if (state !== 'fail') return;
    const kick = run.kind === 'level' ? `Level ${run.n} · ${run.L.tier}` : run.kind === 'daily' ? 'Daily challenge' : 'Endless';
    $('failKick').textContent = kick;
    $('failTitle').textContent = run.failReason === 'full' ? 'Log full!' : run.failReason === 'plate' ? 'Bounced off steel' : run.failReason === 'pebble' ? 'Hit the pebble' : pick(['Clang!', 'Knife on knife!', 'So close!']);
    let num, of, frac, note = '';
    if (run.kind === 'endless') {
      num = run.score; of = 'knives in'; frac = clamp(run.score / Math.max(1, prog.endless || 1), 0, 1);
      const best = recordEndless();
      if (best) frac = 1;
      note = (best ? 'A new best! ' : `Best: ${prog.endless}. `) + (run.room ? `There was room for ${run.room} more.` : 'Not one more knife would fit.');
    } else {
      num = run.cleared; of = `of ${run.targets.length} targets`; frac = run.cleared / run.targets.length;
      note = tg ? `${tg.total - tg.left - 1} of ${tg.total} knives were in.` : '';
      if (run.kind === 'daily') { prog.daily.best = Math.max(prog.daily.best, run.score); save(); }
    }
    $('failNum').textContent = num; $('failOf').textContent = of; $('failNote').textContent = note;
    $('failArc').style.strokeDashoffset = 314.16;
    requestAnimationFrame(() => requestAnimationFrame(() => ($('failArc').style.strokeDashoffset = 314.16 * (1 - frac))));
    const cost = REVIVES[run.revives];
    const rb = $('bRevive');
    rb.hidden = cost === undefined || run.failReason === 'full';
    if (cost !== undefined) { $('reviveCost').innerHTML = `${cost} <i class="gem"></i> · you have ${prog.gems}`; rb.disabled = prog.gems < cost; }
    openSheet('failSheet');
  }
  function revive() {
    const cost = REVIVES[run.revives];
    if (cost === undefined || prog.gems < cost || state !== 'fail') return sfx.nope();
    prog.gems -= cost; run.revives++; save();
    hideSheets();
    tg.left++; ready = 0;
    state = 'play';
    sfx.revive();
    parts.push({ t: 'ring', x: 0, y: 0, life: 0.6, max: 0.6, s: tg.r, c: '255,215,120' });
    updateHud();
  }

  function showWin(o) {
    $('winKick').textContent = o.kick;
    $('winTitle').textContent = o.title;
    const st = $('winStars'); st.innerHTML = '';
    for (let i = 0; i < 3; i++) { const s = document.createElement('i'); if (i < o.stars) s.className = 'on'; st.appendChild(s); }
    const sec = Math.round(o.ms / 1000);
    $('winStats').innerHTML = '';
    for (const [v, l] of [[run.landed, 'knives'], ['+' + run.gemsEarned, 'gems'], [`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 'time']]) {
      const d = document.createElement('div'), b = document.createElement('b'), sm = document.createElement('small');
      b.textContent = v; sm.textContent = l; d.append(b, sm); $('winStats').appendChild(d);
    }
    const tips = [];
    if (o.stars < 3) {
      if (run.revives) tips.push('Clear it without a second chance for a star.');
      if (run.gemHit < run.gemTotal) tips.push(`Hit every gem for a star (${run.gemHit} of ${run.gemTotal}).`);
    }
    $('winNote').textContent = tips.join(' ');
    const rw = $('winReward');
    rw.hidden = !o.trophy;
    if (o.trophy) {
      thumb($('rewardCv'), o.trophy); $('rewardName').textContent = o.trophy.name;
      $('bEquipReward').textContent = 'Equip'; $('bEquipReward').disabled = false;
      $('bEquipReward').onclick = () => { prog.knife = o.trophy.id; save(); sfx.buy(); $('bEquipReward').textContent = 'Equipped'; $('bEquipReward').disabled = true; };
    }
    $('bNext').hidden = !o.next;
    $('bNext').textContent = 'Next level';
    $('bWinAgain').textContent = o.daily ? 'Play again' : 'Replay';
    openSheet('winSheet');
  }

  function pause() {
    if (state !== 'play' && state !== 'clear') return;
    pausedFrom = state; state = 'paused';
    $('pauseKick').textContent = $('hudKick').textContent;
    const st = $('pauseStats'); st.innerHTML = '';
    for (const [v, l] of [[run.score, run.kind === 'endless' ? 'knives in' : 'score'], run.kind === 'endless' ? [run.room, 'room left'] : [tg ? tg.left : 0, 'knives left'], [prog.gems, 'gems']]) {
      const d = document.createElement('div'), b = document.createElement('b'), sm = document.createElement('small');
      b.textContent = v; sm.textContent = l; d.append(b, sm); st.appendChild(d);
    }
    syncToggles();
    openSheet('pauseSheet');
  }
  function resume() { if (state !== 'paused') return; state = pausedFrom || 'play'; pausedFrom = null; hideSheets(); lastT = performance.now(); }

  function toMenu() {
    recordEndless();
    hideSheets(); $('hud').hidden = true; $('menu').hidden = false;
    $('toast').innerHTML = '';
    refreshMenu();
    requestAnimationFrame(measureMenu);
    startDemo();
  }
  function refreshMenu() {
    const n = Math.min(prog.unlocked, N);
    const cleared = Object.keys(prog.stars).length;
    $('playLbl').textContent = cleared ? 'Play' : 'Start';
    $('playSub').textContent = `Level ${n} · ${KT.tierOf(n).name}`;
    $('endlessSub').textContent = `Best: ${prog.endless}`;
    const today = prog.daily.key === todayKey();
    $('dailySub').textContent = today && prog.daily.done ? `Done ✓ · best ${prog.daily.best}` : 'New today';
    $('levelsSub').textContent = `${cleared} / ${N}`;
    $('shopSub').textContent = `${KNIVES.filter(owns).length} / ${KNIVES.length}`;
    $('menuGems').textContent = prog.gems;
    syncToggles();
  }
  function syncToggles() {
    for (const [a, b, on] of [['bSound', 'pSound', prog.sound], ['bMusic', 'pMusic', prog.music], ['bBuzz', 'pBuzz', prog.vibe]]) {
      $(a).setAttribute('aria-pressed', String(on)); $(b).setAttribute('aria-pressed', String(on));
    }
  }

  /* levels */
  let tierTab = 0;
  function openLevels() {
    tierTab = KT.TIERS.indexOf(KT.tierOf(Math.min(prog.unlocked, N)));
    renderLevels(); openSheet('levelSheet');
  }
  function renderLevels() {
    const tabs = $('tierTabs'); tabs.innerHTML = '';
    KT.TIERS.forEach((t, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = t.name;
      b.setAttribute('aria-selected', String(i === tierTab));
      b.onclick = () => { sfx.tap(); tierTab = i; renderLevels(); };
      tabs.appendChild(b);
    });
    const stars = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('levelSum').textContent = `★ ${stars} / ${N * 3}`;
    $('tierNote').textContent = TIER_NOTES[tierTab];
    const g = $('levelGrid'); g.innerHTML = '';
    const T = KT.TIERS[tierTab];
    for (let n = T.from; n <= T.to; n++) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = `lvb t${tierTab}` + (n % 10 === 0 ? ' boss' : '') + (n === prog.unlocked ? ' cur' : '');
      b.textContent = n;
      const s = prog.stars[n];
      if (s) { const sm = document.createElement('small'); sm.textContent = '★'.repeat(s); b.appendChild(sm); }
      b.disabled = !isOpen(n);
      b.setAttribute('aria-label', `Level ${n}` + (s ? `, ${s} stars` : '') + (b.disabled ? ', locked' : ''));
      b.onclick = () => { sfx.tap(); startLevel(n); };
      g.appendChild(b);
    }
  }

  /* shop */
  let shopTab = 'shop';
  function openShop() { renderShop(); openSheet('shopSheet'); }
  function renderShop() {
    $('shopGems').textContent = prog.gems;
    [...$('shopTabs').children].forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === shopTab)));
    const grid = $('shopGrid'); grid.innerHTML = '';
    for (const k of KNIVES.filter((x) => (shopTab === 'boss' ? x.boss !== undefined : x.boss === undefined))) {
      const b = document.createElement('button'); b.type = 'button';
      const have = owns(k), on = prog.knife === k.id;
      b.className = 'sk' + (on ? ' on' : '') + (!have ? (k.boss !== undefined ? ' secret' : ' locked') : '') + (!have && k.price > prog.gems ? ' poor' : '');
      const c = mk(96, 240); thumb(c, k);
      const name = document.createElement('span'); name.textContent = k.name;
      const sm = document.createElement('small');
      if (on) sm.textContent = 'Equipped';
      else if (have) sm.textContent = 'Tap to equip';
      else if (k.boss !== undefined) sm.textContent = `Level ${(k.boss + 1) * 10} boss`;
      else sm.innerHTML = `<i class="gem"></i>${k.price}`;
      b.append(c, name, sm);
      b.onclick = () => {
        if (have) { prog.knife = k.id; save(); sfx.tap(); }
        else if (k.boss === undefined && prog.gems >= k.price) { prog.gems -= k.price; prog.owned.push(k.id); prog.knife = k.id; save(); sfx.buy(); }
        else { sfx.nope(); return; }
        if (run && run.kind === 'demo' && tg) tg.knives.forEach((kn) => (kn.id = prog.knife));
        renderShop(); refreshMenu();
      };
      grid.appendChild(b);
    }
    $('shopNote').textContent = shopTab === 'boss'
      ? `Beat a boss (every tenth level) to win its knife. ${prog.bosses.length} of ${KT.BOSSES.length} won.`
      : 'Earn gems by hitting gems on the rim, clearing levels and earning stars.';
  }

  /* ---------- input ---------- */
  let unlocked = false;
  function firstGesture() {
    if (unlocked) return;
    unlocked = true;
    if (audio()) musicTick();
  }
  window.addEventListener('pointerdown', firstGesture, { capture: true });
  window.addEventListener('keydown', firstGesture, { capture: true });

  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (e.button !== undefined && e.button > 0) return;
    if (state === 'play') { e.preventDefault(); throwKnife(true); }
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key;
    if (k === ' ' || k === 'Enter' || k === 'ArrowUp') {
      if (state === 'play') { e.preventDefault(); throwKnife(true); }
    } else if (k === 'p' || k === 'P' || k === 'Escape') {
      if (state === 'play' || state === 'clear') { e.preventDefault(); pause(); }
      else if (state === 'paused') { e.preventDefault(); resume(); }
      else if (k === 'Escape') { const open = SHEETS.find((id) => !$(id).hidden && (id === 'levelSheet' || id === 'shopSheet')); if (open) $(open).hidden = true; }
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { pause(); if (ac) ac.suspend(); }
    else { if (ac && (prog.sound || prog.music)) ac.resume(); lastT = performance.now(); }
    musicTick();
  });

  const on = (id, fn) => $(id).addEventListener('click', (e) => { fn(e); });
  on('bPlay', () => { sfx.tap(); startLevel(Math.min(prog.unlocked, N)); });
  on('bEndless', () => { sfx.tap(); startEndless(); });
  on('bDaily', () => { sfx.tap(); startDaily(); });
  on('bLevels', () => { sfx.tap(); openLevels(); });
  on('bShop', () => { sfx.tap(); openShop(); });
  on('bPause', () => { sfx.tap(); pause(); });
  on('bResume', () => { sfx.tap(); resume(); });
  on('bRestart', () => { sfx.tap(); restart(); });
  on('bQuit', () => { sfx.tap(); toMenu(); });
  on('bRevive', () => revive());
  on('bRetry', () => { sfx.tap(); restart(); });
  on('bFailMenu', () => { sfx.tap(); toMenu(); });
  on('bWinMenu', () => { sfx.tap(); toMenu(); });
  on('bWinAgain', () => { sfx.tap(); restart(); });
  on('bNext', () => { sfx.tap(); startLevel(Math.min(run.n + 1, N)); });
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => { sfx.tap(); b.closest('.sheet').hidden = true; refreshMenu(); }));
  [...$('shopTabs').children].forEach((b) => b.addEventListener('click', () => { sfx.tap(); shopTab = b.dataset.tab; renderShop(); }));
  ['levelSheet', 'shopSheet'].forEach((id) => $(id).addEventListener('click', (e) => { if (e.target === $(id)) { $(id).hidden = true; refreshMenu(); } }));

  function toggleSound() { prog.sound = !prog.sound; save(); syncToggles(); if (prog.sound) { audio(); sfx.tap(); } }
  function toggleMusic() { prog.music = !prog.music; save(); syncToggles(); if (prog.music) audio(); musicTick(); }
  function toggleBuzz() { prog.vibe = !prog.vibe; save(); syncToggles(); if (prog.vibe && canBuzz()) try { navigator.vibrate(30); } catch (e) { /* no */ } }
  on('bSound', toggleSound); on('pSound', toggleSound);
  on('bMusic', toggleMusic); on('pMusic', toggleMusic);
  on('bBuzz', toggleBuzz); on('pBuzz', toggleBuzz);

  /* ---------- boot ---------- */
  if (prog.daily.key !== todayKey()) prog.daily = { key: todayKey(), best: 0, done: false };
  seedAmbient();
  resize();
  new ResizeObserver(() => resize()).observe(stage);
  refreshMenu();
  startDemo();
  requestAnimationFrame(() => { measureMenu(); LAY.sc = LAY.menuSc; LAY.cy = LAY.menuCy; });
  requestAnimationFrame(frame);
  // a handle for testing in the browser console
  window.__kt = { get state() { return state; }, get tg() { return tg; }, get run() { return run; }, startLevel, prog: () => prog, throwKnife: () => throwKnife(true),
    skip: () => { if (run && run.targets && state === 'play') { fk = null; tg = null; nextTarget(); } } };
})();
