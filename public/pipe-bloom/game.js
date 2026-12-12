(() => {
  const E = window.PipeEngine, LV = window.PIPE_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('svg'), cv = $('fx'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const easeBack = (t) => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DR = E.DR, DC = E.DC;
  const FLOW = 0.17; // seconds for water to cross one pipe
  const GEAR_COL = ['#ec4899', '#8b5cf6', '#f97316'];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function seeded(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // ======================= progress =======================
  const KEY = 'pipe-bloom-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };

  // ======================= audio =======================
  let ac = null, master = null, noiseBuf = null, stream = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function nb(a) {
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    return noiseBuf;
  }
  function tone(f, d = 0.2, type = 'sine', g = 0.08, when = 0, slide) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d = 0.12, g = 0.05, freq = 3000, when = 0, q = 0.8, freqTo, type = 'bandpass') {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nb(a); s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  // running-water bed: filtered noise whose level follows how much water is moving
  function streamOn() {
    if (stream || !prog.sound) return;
    const a = audio(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = nb(a); s.loop = true;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.9;
    const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 5.3; lg.gain.value = 380;
    lfo.connect(lg).connect(f.frequency);
    const hiss = a.createBiquadFilter(); hiss.type = 'highpass'; hiss.frequency.value = 3800;
    const v = a.createGain(), hv = a.createGain(); v.gain.value = 0; hv.gain.value = 0;
    s.connect(f).connect(v).connect(master);
    s.connect(hiss).connect(hv).connect(master);
    s.start(); lfo.start();
    stream = { v, hv, s, lfo };
  }
  function streamLevel(flow, leak) {
    if (!stream || !ac) return;
    const t = ac.currentTime;
    stream.v.gain.setTargetAtTime(prog.sound ? flow : 0, t, 0.12);
    stream.hv.gain.setTargetAtTime(prog.sound ? leak : 0, t, 0.15);
  }
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  let lastBloop = 0;
  const SFX = {
    turn() { noise(0.07, 0.05, 2200, 0, 2.2, 900); tone(520, 0.07, 'triangle', 0.045, 0, 360); tone(2600, 0.025, 'square', 0.012, 0.035); buzz(6); },
    gear() { for (let k = 0; k < 3; k++) { tone(1800 + k * 200, 0.03, 'square', 0.015, k * 0.045); noise(0.03, 0.03, 4000, k * 0.045, 4); } },
    stuck() { tone(130, 0.14, 'sine', 0.13, 0, 80); noise(0.08, 0.05, 500, 0, 1, null, 'lowpass'); tone(1900, 0.05, 'square', 0.012, 0.01); buzz(14); },
    thud() { tone(95, 0.14, 'sine', 0.12, 0, 55); noise(0.07, 0.04, 300, 0, 1, null, 'lowpass'); },
    ice() { for (let k = 0; k < 4; k++) noise(0.05, 0.05, 5000 + k * 900, k * 0.035, 5); tone(2400, 0.12, 'sine', 0.03, 0, 3600); tone(300, 0.1, 'triangle', 0.05, 0, 150); buzz(12); },
    bloop(d) {
      const now = performance.now(); if (now - lastBloop < 55) return; lastBloop = now;
      const f = 260 + Math.min(18, d) * 26;
      tone(f, 0.09, 'sine', 0.045, 0, f * 1.9);
    },
    bubble() { const f = rnd(500, 1100); tone(f, 0.05, 'sine', 0.016, 0, f * 1.7); },
    burst() { noise(0.5, 0.11, 1600, 0, 0.7, 400); noise(0.12, 0.09, 5000, 0, 3); tone(180, 0.25, 'sine', 0.08, 0, 60); buzz([20, 20, 40]); },
    valve() { tone(620, 0.18, 'triangle', 0.035, 0, 940); noise(0.6, 0.05, 700, 0.15, 0.8, 1600); },
    splash() { noise(0.45, 0.08, 1400, 0, 0.7, 350, 'lowpass'); tone(500, 0.2, 'sine', 0.04, 0.03, 160); },
    bloom(k) { const f = [784, 988, 1175, 1568][k % 4]; tone(f, 0.22, 'sine', 0.05); tone(f * 2, 0.12, 'triangle', 0.015, 0.02); },
    win() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.4, 'triangle', 0.06, i * 0.085); tone(f * 2, 0.22, 'sine', 0.02, i * 0.085); });
      [784, 988, 1175, 1568].forEach((f) => tone(f, 1.2, 'sine', 0.028, 0.5));
      // a couple of birds
      [0.7, 0.82, 1.15, 1.24].forEach((w, k) => tone(2600 + k * 180, 0.07, 'sine', 0.025, w, 3400 + k * 120));
      buzz([20, 50, 30]);
    },
    hint() { [988, 1319, 1760].forEach((f, i) => tone(f, 0.2, 'sine', 0.04, i * 0.07)); },
    undo() { tone(700, 0.14, 'sine', 0.04, 0, 350); noise(0.05, 0.02, 1800, 0, 2); },
  };

  // ======================= state =======================
  let li = 0, L, G, st, hist = [], phase = 'play', hintsLeft = 3, hintCell = -1, F = null, order = [];
  let SW = 300, SH = 300, DPR = 1, S = 40, BX = 0, BY = 0, time = 0, levelT = 0, valveOpen = false, winT = -1, cursor = -1;
  let V = [], wet = [], dist0 = 1, bestFlow = 0, burstSeen = new Set(), emit = new Map();
  let layers = {}, ends = {};
  const parts = [], butterflies = [];

  const cx = (i) => BX + (i % G.W) * S + S / 2;
  const cy = (i) => BY + Math.floor(i / G.W) * S + S / 2;

  // ======================= svg defs =======================
  function defs() {
    const d = el('defs', null, svg);
    const lin = (id, stops, x2 = 0, y2 = 1) => { const g = el('linearGradient', { id, x1: 0, y1: 0, x2, y2 }, d); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g)); };
    const rad = (id, stops, cxp = 0.4, cyp = 0.35, r = 0.75) => { const g = el('radialGradient', { id, cx: cxp, cy: cyp, r }, d); stops.forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, g)); };
    lin('gTile', [[0, '#fff1cf'], [1, '#f3d79c']]);
    lin('gTile2', [[0, '#fbe6b8'], [1, '#ebc985']]);
    lin('gSoil', [[0, '#a8743f'], [1, '#8a5a2e']]);
    lin('gTray', [[0, '#c98a4b'], [1, '#8f5a28']]);
    lin('gPlate', [[0, '#e6edf3'], [1, '#bfccd8']]);
    rad('gRock', [[0, '#d7dde3'], [0.55, '#9aa6b2'], [1, '#5f6b78']]);
    rad('gTank', [[0, '#a5f3fc'], [0.5, '#22b8f0'], [1, '#0a6fb4']], 0.35, 0.3, 0.8);
    rad('gBolt', [[0, '#fff3b0'], [0.6, '#f6c431'], [1, '#a87708']], 0.35, 0.3, 0.8);
    rad('gValve', [[0, '#ffb4b4'], [0.6, '#ef4444'], [1, '#a11d1d']], 0.35, 0.3, 0.8);
    rad('gPool', [[0, '#b9ecff'], [0.6, '#3cbcf5'], [1, '#1683c9']], 0.4, 0.35, 0.8);
    lin('gIce', [[0, 'rgba(224,247,255,0.92)'], [1, 'rgba(125,211,252,0.78)']], 1, 1);
  }

  // ======================= pipe geometry =======================
  // segments in the pipe's base orientation: through segments run end a -> end b; arms run centre -> side b
  const SEG = {
    I: [{ d: 'M0,-50 L0,50', a: 0, b: 2 }],
    O: [{ d: 'M0,50 L0,-50', a: 2, b: 0 }],
    L: [{ d: 'M0,-50 A50,50 0 0 0 50,0', a: 0, b: 1 }],
    T: [{ d: 'M0,0 L50,0', a: 'c', b: 1 }, { d: 'M0,0 L0,50', a: 'c', b: 2 }, { d: 'M0,0 L-50,0', a: 'c', b: 3 }],
    X: [0, 1, 2, 3].map((s) => ({ d: `M0,0 L${[0, 50, 0, -50][s]},${[-50, 0, 50, 0][s]}`, a: 'c', b: s })),
  };
  const PAL = {
    plain: { o: '#2c4157', b: '#b6c6d6', l: '#eef4f9', ch: '#1d2d40', fl: '#ff9f1c', flo: '#9a5300' },
    bolt: { o: '#3b4652', b: '#9aa9b8', l: '#d5dee7', ch: '#1d2d40', fl: '#f6c431', flo: '#8a6510' },
    crack: { o: '#5a3a22', b: '#c99868', l: '#efd3ad', ch: '#2b1d14', fl: '#b45309', flo: '#5a2a05' },
    one: { o: '#21573a', b: '#8fd6a6', l: '#dcf7e5', ch: '#173226', fl: '#22c55e', flo: '#14532d' },
  };

  function pipeArt(c, parent) {
    const segs = SEG[c.t];
    const p = c.crack ? PAL.crack : c.bolt ? PAL.bolt : c.t === 'O' ? PAL.one : PAL.plain;
    const fl = c.gear >= 0 ? GEAR_COL[c.gear % 3] : p.fl;
    const d = segs.map((s) => s.d).join(' ');
    const hub = c.t === 'T' || c.t === 'X';
    const layer = (w, col, r) => {
      el('path', { d, fill: 'none', stroke: col, 'stroke-width': w }, parent);
      if (hub) el('circle', { r, fill: col }, parent);
    };
    layer(44, p.o, 25);
    layer(37, p.b, 21.5);
    layer(25, p.l, 15.5);
    // coloured collars where the pipe meets the tile edge
    const m = E.BASE[c.t];
    for (let s = 0; s < 4; s++) if ((m >> s) & 1) {
      el('rect', { x: -27, y: -50, width: 54, height: 12, rx: 4, fill: fl, stroke: p.flo, 'stroke-width': 3, transform: `rotate(${s * 90})` }, parent);
      el('rect', { x: -22, y: -47.5, width: 44, height: 3.2, rx: 1.6, fill: 'rgba(255,255,255,0.6)', transform: `rotate(${s * 90})` }, parent);
    }
    layer(16, p.ch, 10);
    // water
    const wg = el('g', { class: 'water' }, parent);
    const ws = segs.map((s) => {
      const w = el('path', { d: s.d, fill: 'none', stroke: '#1593e6', 'stroke-width': 17, pathLength: 1, 'stroke-dasharray': '0 2' }, wg);
      const core = el('path', { d: s.d, fill: 'none', stroke: '#6cd6ff', 'stroke-width': 7, pathLength: 1, 'stroke-dasharray': '0 2' }, wg);
      const shim = el('path', { d: s.d, fill: 'none', stroke: '#ffffff', 'stroke-width': 3.2, 'stroke-linecap': 'round', pathLength: 1, 'stroke-dasharray': '0.07 0.18', class: 'shim' }, wg);
      return { ...s, w, core, shim, q: -1, rev: null };
    });
    const hubW = hub ? el('circle', { r: 9, fill: '#1593e6', opacity: 0 }, wg) : null;
    if (c.t === 'O') {
      const ag = el('g', { class: 'arrowmove' }, parent);
      for (const y of [-14, 18]) {
        el('path', { d: `M-10,${y + 8} L0,${y - 3} L10,${y + 8}`, fill: 'none', stroke: '#0f3d24', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
        el('path', { d: `M-10,${y + 8} L0,${y - 3} L10,${y + 8}`, fill: 'none', stroke: '#ffffff', 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
      }
    }
    if (c.crack) {
      const cg = el('g', null, parent);
      for (const [x, y, r] of [[0, 0, 0], [0, 0, 120], [0, 0, 240]]) {
        el('path', { d: 'M-3,-20 l6,7 -5,5 7,9', transform: `rotate(${r + 20}) translate(${x},${y})`, fill: 'none', stroke: '#3b1f0e', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, cg);
      }
      el('circle', { cx: 9, cy: -6, r: 3, fill: '#b45309', opacity: 0.8 }, cg);
      el('circle', { cx: -8, cy: 9, r: 2.2, fill: '#b45309', opacity: 0.8 }, cg);
    }
    return { ws, hubW };
  }

  function gearPath(r, teeth = 8) {
    let d = '';
    for (let k = 0; k < teeth * 2; k++) {
      const a = (k / (teeth * 2)) * Math.PI * 2, rr = k % 2 ? r * 0.72 : r;
      const a2 = a + Math.PI / (teeth * 2);
      d += `${k ? 'L' : 'M'}${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)} L${(Math.cos(a2) * rr).toFixed(1)},${(Math.sin(a2) * rr).toFixed(1)} `;
    }
    return d + 'Z';
  }

  // ======================= board build =======================
  function margins() {
    const m = [0.42, 0.42, 0.42, 0.42];
    m[L.in[2]] = 1.12; m[L.out[2]] = 1.12;
    return m;
  }
  function layout() {
    const s = GS.stage();
    SW = Math.max(200, s.w); SH = Math.max(200, s.h);
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(SW * DPR); cv.height = Math.round(SH * DPR);
    svg.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
    const m = margins();
    S = Math.floor(Math.min((SW - 10) / (G.W + m[1] + m[3]), (SH - 10) / (G.H + m[0] + m[2]), 88));
    BX = Math.round((SW - (G.W + m[1] + m[3]) * S) / 2 + m[3] * S);
    BY = Math.round((SH - (G.H + m[0] + m[2]) * S) / 2 + m[0] * S);
    build();
  }

  function build() {
    svg.textContent = '';
    defs();
    const R = seeded(li * 131 + 7);
    layers = {
      deco: el('g', null, svg), tray: el('g', null, svg), cells: el('g', null, svg),
      ends: el('g', null, svg), top: el('g', null, svg),
    };
    const pad = S * 0.16, bw = G.W * S, bh = G.H * S;
    // end points (edge of the board) and device centres
    const endAt = (e) => {
      const [r, c, s] = e, i = r * G.W + c;
      const x = cx(i), y = cy(i);
      return { ex: x + DC[s] * S * 0.5, ey: y + DR[s] * S * 0.5, dx: x + DC[s] * S * 1.18, dy: y + DR[s] * S * 1.18, s };
    };
    ends.in = endAt(L.in); ends.out = endAt(L.out);
    decor(R, pad);
    // tray
    el('rect', { x: BX - pad + 3, y: BY - pad + 6, width: bw + pad * 2, height: bh + pad * 2, rx: S * 0.3, fill: 'rgba(20,60,10,0.28)' }, layers.tray);
    el('rect', { x: BX - pad, y: BY - pad, width: bw + pad * 2, height: bh + pad * 2, rx: S * 0.3, fill: 'url(#gTray)', stroke: '#6b3f17', 'stroke-width': Math.max(2, S * 0.05) }, layers.tray);
    el('rect', { x: BX - pad * 0.45, y: BY - pad * 0.45, width: bw + pad * 0.9, height: bh + pad * 0.9, rx: S * 0.2, fill: '#7a4a22' }, layers.tray);
    // wood grain
    for (let k = 0; k < 5; k++) {
      const y = BY - pad * 0.75 + (k % 2 ? bh + pad * 1.2 : 0) * 1;
      el('path', { d: `M${BX + R() * bw * 0.6},${y} h${S * (0.6 + R())}`, stroke: 'rgba(255,230,190,0.35)', 'stroke-width': 1.5, 'stroke-linecap': 'round' }, layers.tray);
    }
    V = G.cells.map((c, i) => buildCell(c, i));
    buildEnds();
    // hint / cursor layer
    layers.hint = el('g', { 'pointer-events': 'none' }, layers.top);
    drawHint();
  }

  function buildCell(c, i) {
    const pipe = E.isPipe(c);
    const g = el('g', { class: 'cell' + (!pipe || c.bolt ? ' fixed' : ''), 'data-i': i }, layers.cells);
    const inner = el('g', null, g);
    const alt = ((i % G.W) + Math.floor(i / G.W)) % 2;
    const tile = el('rect', { class: 'tile', x: -47, y: -47, width: 94, height: 94, rx: 15, fill: pipe ? (c.bolt ? 'url(#gPlate)' : alt ? 'url(#gTile2)' : 'url(#gTile)') : 'url(#gSoil)' }, inner);
    el('rect', { x: -47, y: 38, width: 94, height: 9, rx: 4.5, fill: 'rgba(120,70,20,0.16)' }, inner);
    el('rect', { x: -41, y: -43, width: 82, height: 6, rx: 3, fill: 'rgba(255,255,255,0.4)' }, inner);
    if (c.gear >= 0) tile.setAttribute('stroke', GEAR_COL[c.gear % 3]), tile.setAttribute('stroke-width', 5);
    let spin = null, art = null, ice = null, badge = null;
    if (c.t === '#') {
      el('ellipse', { cx: 2, cy: 18, rx: 36, ry: 12, fill: 'rgba(40,20,0,0.3)' }, inner);
      el('path', { d: 'M-34,14 C-38,-12 -18,-34 4,-32 C28,-30 40,-8 34,14 C26,26 -26,26 -34,14Z', fill: 'url(#gRock)', stroke: '#4b5563', 'stroke-width': 3 }, inner);
      el('path', { d: 'M-20,-16 C-12,-26 4,-27 12,-22', fill: 'none', stroke: 'rgba(255,255,255,0.7)', 'stroke-width': 4, 'stroke-linecap': 'round' }, inner);
      el('path', { d: 'M-30,8 C-24,0 -12,2 -8,10 C-16,16 -26,16 -30,8Z', fill: '#65a30d', opacity: 0.85 }, inner);
      el('circle', { cx: 16, cy: 2, r: 3, fill: '#6b7280' }, inner);
    } else if (c.t === '.') {
      el('ellipse', { cx: -14, cy: 12, rx: 7, ry: 5, fill: '#c4b5a0', stroke: '#7c6a55', 'stroke-width': 2 }, inner);
      el('ellipse', { cx: 16, cy: -10, rx: 5, ry: 4, fill: '#d6c7b0', stroke: '#7c6a55', 'stroke-width': 2 }, inner);
      const sp = el('g', { class: 'sway', style: `animation-delay:${-rnd(0, 3)}s` }, inner);
      el('path', { d: 'M4,20 C4,10 4,4 6,-2', stroke: '#3f8f2a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, sp);
      el('path', { d: 'M6,-2 C14,-10 22,-6 20,0 C14,4 8,2 6,-2Z M5,4 C-4,-4 -12,0 -10,6 C-4,10 2,8 5,4Z', fill: '#65c33b', stroke: '#2f6f1f', 'stroke-width': 2 }, sp);
    } else {
      spin = el('g', null, inner);
      art = pipeArt(c, spin);
      if (c.bolt) for (const [x, y] of [[-36, -36], [36, -36], [-36, 36], [36, 36]]) {
        el('circle', { cx: x, cy: y, r: 7, fill: 'url(#gBolt)', stroke: '#7a5508', 'stroke-width': 2 }, inner);
        el('path', { d: `M${x - 4},${y - 4} L${x + 4},${y + 4}`, stroke: '#7a5508', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, inner);
      }
      if (c.gear >= 0) {
        badge = el('g', { transform: 'translate(-33,-33)' }, inner);
        const bs = el('g', null, badge);
        el('path', { d: gearPath(15), fill: GEAR_COL[c.gear % 3], stroke: '#fff', 'stroke-width': 3, 'stroke-linejoin': 'round' }, bs);
        el('circle', { r: 5, fill: '#fff' }, bs);
        badge.spinEl = bs;
      }
      if (c.frozen) {
        ice = el('g', null, inner);
        el('rect', { x: -46, y: -46, width: 92, height: 92, rx: 16, fill: 'url(#gIce)', stroke: '#f0fbff', 'stroke-width': 4 }, ice);
        el('path', { d: 'M-30,-18 L-14,-34 M-32,0 L4,-36 M18,32 L34,16', stroke: '#ffffff', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.85 }, ice);
        const fl = el('g', { transform: 'translate(26,-26)' }, ice);
        for (let a = 0; a < 3; a++) el('path', { d: 'M0,-11 L0,11', stroke: '#0ea5e9', 'stroke-width': 3, 'stroke-linecap': 'round', transform: `rotate(${a * 60})` }, fl);
        if (!st.ice[i]) ice.setAttribute('display', 'none');
      }
    }
    const v = { g, inner, spin, art, ice, badge, ang: pipe ? st.rot[i] * 90 - (reduced ? 0 : 90) : 0, av: 0, tgt: pipe ? st.rot[i] * 90 : 0, pop: 0, shake: 0, appear: reduced ? 1 : 0, delay: reduced ? 0 : 0.05 + ((i % G.W) + Math.floor(i / G.W)) * 0.035, badgeAng: 0, tf: '', gf: '' };
    // existing level: keep current angles when rebuilding after a resize
    if (levelT > 1.2) { v.appear = 1; v.ang = v.tgt; }
    placeCell(v, i);
    return v;
  }
  function placeCell(v, i) {
    const a = clamp(v.appear, 0, 1), k = S / 100;
    const sc = easeBack(a);
    const sx = v.shake ? Math.sin(time * 60) * v.shake * 6 : 0;
    const gf = `translate(${(cx(i) + sx * k).toFixed(2)} ${(cy(i) - (1 - a) * S * 0.4).toFixed(2)}) scale(${(k * sc).toFixed(4)})`;
    if (gf !== v.gf) { v.g.setAttribute('transform', gf); v.gf = gf; }
    const op = Math.min(1, a * 2.5).toFixed(2);
    if (op !== v.op) { v.g.setAttribute('opacity', op); v.op = op; }
    if (v.spin) {
      const tf = `rotate(${v.ang.toFixed(2)}) scale(${(1 + v.pop * 0.12).toFixed(3)})`;
      if (tf !== v.tf) { v.spin.setAttribute('transform', tf); v.tf = tf; }
    }
    if (v.badge) { const bt = `rotate(${v.badgeAng.toFixed(1)})`; if (bt !== v.bt) { v.badge.spinEl.setAttribute('transform', bt); v.bt = bt; } }
  }

  // stub pipe between the board edge and a tap or bed
  function stub(x1, y1, x2, y2, parent, filled) {
    const d = `M${x1},${y1} L${x2},${y2}`, k = S / 100;
    for (const [w, c] of [[44, '#2c4157'], [37, '#b6c6d6'], [25, '#eef4f9'], [16, '#1d2d40']]) el('path', { d, stroke: c, 'stroke-width': w * k, fill: 'none' }, parent);
    const w = el('path', { d, stroke: '#1593e6', 'stroke-width': 17 * k, fill: 'none', pathLength: 1, 'stroke-dasharray': filled ? '1 0' : '0 2' }, parent);
    const core = el('path', { d, stroke: '#6cd6ff', 'stroke-width': 7 * k, fill: 'none', pathLength: 1, 'stroke-dasharray': filled ? '1 0' : '0 2' }, parent);
    const shim = el('path', { d, stroke: '#fff', 'stroke-width': 3.2 * k, 'stroke-linecap': 'round', fill: 'none', pathLength: 1, 'stroke-dasharray': '0.07 0.18', class: 'shim fwd' }, parent);
    return { w, core, shim };
  }

  function buildEnds() {
    const k = S / 100;
    // ---- the tap: a water tank with a red valve wheel
    const a = ends.in;
    const tg = el('g', { class: 'tap' + (valveOpen ? ' open' : '') }, layers.ends);
    const wrapIn = el('g', { class: valveOpen ? 'wet' : '' }, tg);
    ends.inStub = stub(a.dx, a.dy, a.ex, a.ey, wrapIn, valveOpen);
    ends.inWrap = wrapIn;
    const tank = el('g', { transform: `translate(${a.dx} ${a.dy}) scale(${k})` }, tg);
    el('ellipse', { cx: 3, cy: 40, rx: 40, ry: 12, fill: 'rgba(20,60,10,0.3)' }, tank);
    el('circle', { r: 38, fill: 'url(#gTank)', stroke: '#075985', 'stroke-width': 5 }, tank);
    el('path', { d: 'M-26,6 q8,-7 16,0 t16,0 t16,0', fill: 'none', stroke: '#e0f7ff', 'stroke-width': 5, 'stroke-linecap': 'round' }, tank);
    el('path', { d: 'M-22,18 q8,-6 16,0 t16,0 t12,0', fill: 'none', stroke: 'rgba(224,247,255,0.6)', 'stroke-width': 4, 'stroke-linecap': 'round' }, tank);
    el('path', { d: 'M-22,-18 a26,26 0 0 1 22,-14', fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.8 }, tank);
    const valve = el('g', { class: 'valve' }, el('g', { transform: 'translate(0,-6)' }, tank));
    el('circle', { r: 17, fill: 'none', stroke: '#7f1d1d', 'stroke-width': 9 }, valve);
    el('circle', { r: 17, fill: 'none', stroke: 'url(#gValve)', 'stroke-width': 6 }, valve);
    for (let s = 0; s < 3; s++) el('path', { d: 'M0,0 L0,-16', stroke: '#b91c1c', 'stroke-width': 5, 'stroke-linecap': 'round', transform: `rotate(${s * 120})` }, valve);
    el('circle', { r: 6, fill: '#fde047', stroke: '#a16207', 'stroke-width': 2.5 }, valve);
    ends.tap = tg;

    // ---- the flower bed
    const b = ends.out;
    const bg = el('g', { class: 'bed' }, layers.ends);
    const wrapOut = el('g', null, bg);
    ends.outStub = stub(b.ex, b.ey, b.dx, b.dy, wrapOut, false);
    ends.outWrap = wrapOut;
    const bed = el('g', { transform: `translate(${b.dx} ${b.dy}) scale(${k})` }, bg);
    el('ellipse', { cx: 2, cy: 10, rx: 46, ry: 34, fill: 'rgba(20,60,10,0.3)' }, bed);
    el('ellipse', { rx: 44, ry: 36, fill: '#8a5a33', stroke: '#5b3417', 'stroke-width': 5 }, bed);
    el('ellipse', { rx: 34, ry: 27, fill: '#6b4120' }, bed);
    for (let n = 0; n < 6; n++) el('circle', { cx: rnd(-26, 26), cy: rnd(-18, 18), r: 2.2, fill: '#4a2b12' }, bed);
    el('ellipse', { class: 'pool', rx: 33, ry: 25, fill: 'url(#gPool)' }, bed);
    const fl = [[-18, 6, '#f43f5e', 22], [16, 10, '#facc15', -24], [0, -10, '#a855f7', 14]];
    fl.forEach(([x, y, col, droop], n) => {
      const f = el('g', { transform: `translate(${x} ${y})` }, bed);
      // wilted
      const w = el('g', { class: 'bud wilt', style: `--droop:${droop}deg` }, f);
      el('path', { d: 'M0,10 C0,0 2,-10 0,-24', stroke: '#8b7d4a', 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }, w);
      el('ellipse', { cx: 0, cy: -27, rx: 8, ry: 6, fill: '#b49a7a', stroke: '#6b5a3a', 'stroke-width': 2 }, w);
      // in bloom
      const bl = el('g', { class: 'bloom', style: `transition-delay:${0.15 + n * 0.16}s` }, f);
      el('path', { d: 'M0,10 C0,0 2,-12 0,-28', stroke: '#2f9e44', 'stroke-width': 4.5, fill: 'none', 'stroke-linecap': 'round' }, bl);
      el('path', { d: 'M1,-6 C10,-14 18,-10 16,-4 C10,0 4,-2 1,-6Z', fill: '#51cf66', stroke: '#2b8a3e', 'stroke-width': 1.5 }, bl);
      for (let p = 0; p < 5; p++) {
        const an = (p / 5) * Math.PI * 2;
        el('ellipse', { cx: Math.cos(an) * 9, cy: -30 + Math.sin(an) * 9, rx: 8, ry: 6.5, fill: col, stroke: 'rgba(0,0,0,0.25)', 'stroke-width': 1.5, transform: `rotate(${(an * 180) / Math.PI} ${Math.cos(an) * 9} ${-30 + Math.sin(an) * 9})` }, bl);
      }
      el('circle', { cx: 0, cy: -30, r: 6, fill: '#fde047', stroke: '#ca8a04', 'stroke-width': 2 }, bl);
    });
    const th = el('g', { class: 'thirst', transform: 'translate(0,-48)' }, el('g', null, bed));
    el('path', { d: 'M0,-14 C6,-6 10,0 10,4 a10,10 0 0 1 -20,0 C-10,0 -6,-6 0,-14Z', fill: '#7dd3fc', stroke: '#0369a1', 'stroke-width': 3 }, th);
    ends.bed = bg;
  }

  function decor(R, pad) {
    const g = layers.deco;
    const tx0 = BX - pad - S * 0.15, ty0 = BY - pad - S * 0.15, tx1 = BX + G.W * S + pad + S * 0.15, ty1 = BY + G.H * S + pad + S * 0.15;
    const devs = [ends.in, ends.out].map((e) => ({ x: e.dx, y: e.dy, r: S * 0.75 }));
    const free = (x, y, r) => !(x > tx0 - r && x < tx1 + r && y > ty0 - r && y < ty1 + r) && devs.every((d) => Math.hypot(d.x - x, d.y - y) > d.r + r);
    const k = Math.max(0.55, Math.min(1.25, S / 60));
    // grass tufts everywhere (under the tray too, it does not matter)
    const area = SW * SH, nT = Math.min(140, Math.round(area / 2200));
    for (let n = 0; n < nT; n++) {
      const x = R() * SW, y = R() * SH, s = (0.6 + R() * 0.7) * k;
      el('path', { d: 'M0,0 q-3,-8 -8,-12 M0,0 q0,-10 1,-16 M0,0 q3,-8 8,-11', transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`, stroke: R() < 0.5 ? '#3d9a35' : '#aee66d', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round', opacity: 0.85 }, g);
    }
    // light patches
    for (let n = 0; n < 6; n++) el('ellipse', { cx: R() * SW, cy: R() * SH, rx: 30 + R() * 60, ry: 14 + R() * 24, fill: 'rgba(255,255,200,0.12)' }, g);
    const COLS = ['#f43f5e', '#facc15', '#ffffff', '#a855f7', '#fb923c', '#38bdf8', '#f472b6'];
    let placed = 0;
    for (let t = 0; t < 500 && placed < 26; t++) {
      const x = R() * SW, y = 12 + R() * (SH - 18), r = 12 * k;
      if (!free(x, y, r)) continue;
      placed++;
      const kind = R();
      const f = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(k * (0.7 + R() * 0.5)).toFixed(2)})` }, g);
      if (kind < 0.62) {
        const sw = el('g', { class: 'sway', style: `animation-delay:${(-R() * 3).toFixed(2)}s;animation-duration:${(2.6 + R() * 1.6).toFixed(2)}s` }, f);
        const col = COLS[Math.floor(R() * COLS.length)];
        el('path', { d: 'M0,0 C1,-6 -1,-12 0,-18', stroke: '#2f8f2f', 'stroke-width': 2.6, fill: 'none', 'stroke-linecap': 'round' }, sw);
        el('path', { d: 'M0,-7 C5,-12 9,-9 8,-6 C5,-4 2,-5 0,-7Z', fill: '#4caf50' }, sw);
        for (let p = 0; p < 5; p++) { const an = (p / 5) * Math.PI * 2; el('circle', { cx: (Math.cos(an) * 5.5).toFixed(1), cy: (-20 + Math.sin(an) * 5.5).toFixed(1), r: 4.6, fill: col, stroke: 'rgba(0,0,0,0.18)', 'stroke-width': 1 }, sw); }
        el('circle', { cx: 0, cy: -20, r: 3.4, fill: col === '#facc15' ? '#f97316' : '#fde047' }, sw);
      } else if (kind < 0.82) {
        // bush
        el('ellipse', { cx: 1, cy: 3, rx: 15, ry: 5, fill: 'rgba(20,60,10,0.25)' }, f);
        for (const [bx, by, br] of [[-8, -4, 8], [8, -4, 8], [0, -10, 10]]) el('circle', { cx: bx, cy: by, r: br, fill: '#2f9e44', stroke: '#1f6f2f', 'stroke-width': 1.6 }, f);
        el('circle', { cx: -3, cy: -13, r: 3, fill: '#8ce99a' }, f);
        for (let p = 0; p < 3; p++) el('circle', { cx: -8 + p * 8, cy: -8 + (p % 2) * 5, r: 2, fill: '#ff6b6b' }, f);
      } else {
        // pebbles
        el('ellipse', { cx: 0, cy: 0, rx: 8, ry: 5.5, fill: '#cbd5e1', stroke: '#64748b', 'stroke-width': 1.6 }, f);
        el('ellipse', { cx: 9, cy: 3, rx: 5, ry: 3.5, fill: '#e2e8f0', stroke: '#64748b', 'stroke-width': 1.4 }, f);
      }
    }
  }

  // ======================= level =======================
  function loadLevel(i) {
    li = clamp(i, 0, TOTAL - 1); L = LV[li]; G = E.parse(L); st = E.init(G);
    GS.level(li + 1);
    hist = []; phase = 'play'; hintsLeft = 3; hintCell = -1; winT = -1; levelT = 0; valveOpen = false; cursor = -1;
    parts.length = 0; burstSeen = new Set(); emit = new Map(); bestFlow = 0;
    wet = G.cells.map(() => ({ from: -1, p: 0, alpha: 0, on: false, burst: false, wasP: 0 }));
    const [ir, ic] = L.in, [or, oc] = L.out;
    dist0 = Math.abs(ir - or) + Math.abs(ic - oc) + 1;
    prog.last = li + 1; save();
    const tag = GS.diff(li, TOTAL);
    GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL}`, title: L.name, tag });
    if (L.tip) GS.note(li === 0 ? 'How to play:' : 'New!', L.tip); else GS.note();
    $('endSheet').hidden = true;
    layout();
    pz.reset();
    refreshFlood(new Set());
    hud();
  }

  function refreshFlood(turned) {
    F = E.flood(G, st);
    order = [...F.fill.entries()].sort((a, b) => a[1].d - b[1].d);
    const keep = new Set();
    for (const [i, f] of order) {
      const w = wet[i];
      const ok = valveOpen && w.on && w.alpha >= 1 && w.from === f.from && !turned.has(i) && (f.parent === -1 || keep.has(f.parent));
      if (ok) keep.add(i);
      else { if (w.p > 0.3 && w.on) splash(cx(i), cy(i), 5); w.from = f.from; w.p = 0; w.alpha = 1; }
      w.on = true; w.burst = !!f.burst;
    }
    for (let i = 0; i < wet.length; i++) if (!F.fill.has(i) && wet[i].on) { wet[i].on = false; }
    // a turned pipe that lost its water spills it
    for (const i of turned) if (!F.fill.has(i) && wet[i].p > 0.2) { splash(cx(i), cy(i), 8); wet[i].p = 0; wet[i].alpha = 0; renderWater(i); }
    if (hintCell >= 0 && turned.has(hintCell)) hintCell = -1;
    drawHint();
  }

  // ======================= water rendering =======================
  function setDash(path, q, rev) {
    if (q <= 0.002) { path.setAttribute('stroke-dasharray', '0 2'); path.setAttribute('stroke-dashoffset', '0'); return; }
    if (q >= 0.998) { path.setAttribute('stroke-dasharray', '1 0'); path.setAttribute('stroke-dashoffset', '0'); return; }
    path.setAttribute('stroke-dasharray', `${q.toFixed(4)} 2`);
    path.setAttribute('stroke-dashoffset', rev ? (q - 1).toFixed(4) : '0');
  }
  function renderWater(i) {
    const v = V[i], w = wet[i];
    if (!v || !v.art) return;
    const c = G.cells[i];
    const le = w.from >= 0 ? (w.from - st.rot[i] + 4) & 3 : -1;
    const cap = w.burst ? 0.5 : 1;
    const p = Math.min(w.p, cap);
    for (const s of v.art.ws) {
      let q = 0, rev = false;
      if (le >= 0 && p > 0) {
        if (s.a === 'c') {
          if (s.b === le) { q = Math.min(1, p * 2); rev = true; } else { q = clamp((p - 0.5) * 2, 0, 1); rev = false; }
        } else if (s.a === le) { q = w.burst ? Math.min(0.5, p) : p; rev = false; }
        else if (s.b === le) { q = w.burst ? Math.min(0.5, p) : p; rev = true; }
      }
      if (Math.abs(q - s.q) > 0.001 || s.rev !== rev) {
        setDash(s.w, q, rev); setDash(s.core, q, rev);
        s.q = q;
        const dir = s.a === 'c' ? (s.b === le ? 'rev' : 'fwd') : (s.a === le ? 'fwd' : 'rev');
        if (s.rev !== dir) { s.shim.setAttribute('class', 'shim ' + dir); s.rev = dir; }
      }
    }
    if (v.art.hubW) v.art.hubW.setAttribute('opacity', p >= 0.5 ? 1 : 0);
    const full = w.on && w.p >= 1 && !w.burst;
    const wg = v.wg || (v.wg = v.spin.querySelector('.water'));
    const op = w.alpha.toFixed(2);
    if (op !== v.wop) { wg.setAttribute('opacity', op); v.wop = op; }
    if (full !== v.wfull) { wg.classList.toggle('wet', full); v.wfull = full; }
    void c;
  }

  // ======================= HUD =======================
  function hud() {
    $('taps').textContent = hist.length;
    $('par').textContent = L.par;
    $('hintN').textContent = hintsLeft; $('hintN').dataset.n = hintsLeft;
    $('bUndo').disabled = !hist.length || phase === 'won';
    $('bHint').disabled = phase !== 'play';
  }
  function flowMeter() {
    let best = 0;
    const [or, oc] = L.out;
    for (const [i] of order) {
      if (wet[i].p < 1 || wet[i].burst) continue;
      const r = Math.floor(i / G.W), c = i % G.W;
      best = Math.max(best, 1 - (Math.abs(r - or) + Math.abs(c - oc)) / dist0);
    }
    if (phase === 'won') best = 1;
    const pct = Math.round(best * 100);
    if (pct !== bestFlow) { bestFlow = pct; $('fill').style.width = pct + '%'; $('pct').textContent = pct + '%'; }
  }
  let bannerTimer = 0;
  function banner(text, ms = 2400) {
    const b = $('banner'); b.textContent = text; b.hidden = false;
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { b.hidden = true; }, ms);
  }

  // ======================= taps =======================
  function tapCell(i) {
    if (phase !== 'play' || i < 0) return;
    audio(); streamOn();
    const c = G.cells[i], v = V[i];
    if (v.appear < 0.8) return;
    if (!E.isPipe(c)) { SFX.thud(); v.shake = 0.5; dust(cx(i), cy(i)); return; }
    if (c.bolt) { SFX.stuck(); v.shake = 0.6; sparks(cx(i), cy(i)); banner('Bolted pipes do not turn.', 1600); return; }
    const res = E.tap(G, st, i);
    if (!res) return;
    hist.push(st); st = res.st;
    if (res.thawed >= 0) {
      SFX.ice(); shatter(i); if (v.ice) v.ice.setAttribute('display', 'none');
      v.pop = 0.6;
    }
    for (const j of res.turned) {
      V[j].tgt += 90; V[j].pop = 1;
      layers.cells.appendChild(V[j].g); // the turning pipe draws on top of its neighbours
    }
    if (res.turned.length) { SFX.turn(); if (c.gear >= 0) { SFX.gear(); for (const j of G.gears[c.gear]) if (V[j].badge) V[j].badgeTgt = (V[j].badgeTgt || 0) + 45; } }
    refreshFlood(new Set([...res.turned, res.thawed].filter((x) => x >= 0)));
    hud();
  }

  function undo() {
    if (!hist.length || phase === 'won') return;
    const prev = hist.pop();
    const changed = new Set();
    for (let i = 0; i < prev.rot.length; i++) {
      if (prev.rot[i] !== st.rot[i]) { changed.add(i); V[i].tgt -= ((st.rot[i] - prev.rot[i] + 4) & 3) * 90; V[i].pop = 0.6; }
      if (prev.ice[i] && !st.ice[i]) { changed.add(i); if (V[i].ice) { V[i].ice.removeAttribute('display'); V[i].pop = 0.5; } }
      if (G.cells[i].gear >= 0 && prev.rot[i] !== st.rot[i] && V[i].badge) V[i].badgeTgt = (V[i].badgeTgt || 0) - 45;
    }
    st = prev;
    hintCell = -1;
    refreshFlood(changed);
    SFX.undo(); hud();
  }

  function askHint() {
    if (phase !== 'play') return;
    if (!hintsLeft) { banner('No hints left on this level.'); return; }
    if (F.win) { banner('The water is on its way!', 1800); return; }
    setTimeout(() => {
      const h = E.hint(G, st, 300000);
      if (h.i < 0) { banner(isFinite(h.cost) ? 'The water is on its way!' : 'No route from here. Try Undo or Restart.', 2600); return; }
      GS.hint(); hintsLeft--; hintCell = h.i; SFX.hint(); hud(); drawHint();
      const left = h.cost;
      banner(`${left} more tap${left === 1 ? '' : 's'} on the best route.`, 2200);
    }, 10);
  }

  function drawHint() {
    const g = layers.hint;
    if (!g) return;
    g.textContent = '';
    const k = S / 100;
    if (cursor >= 0) {
      el('rect', { x: cx(cursor) - S * 0.5 + 2, y: cy(cursor) - S * 0.5 + 2, width: S - 4, height: S - 4, rx: S * 0.16, fill: 'none', stroke: '#fde047', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, g);
    }
    if (hintCell >= 0) {
      el('circle', { class: 'hintring', cx: cx(hintCell), cy: cy(hintCell), r: S * 0.52, fill: 'rgba(253,224,71,0.18)', stroke: '#fde047', 'stroke-width': 4 }, g);
      const f = el('g', { transform: `translate(${cx(hintCell) + S * 0.18} ${cy(hintCell) + S * 0.16}) scale(${k})` }, g);
      const fi = el('g', { class: 'finger' }, f);
      el('path', { d: 'M0,0 L0,-2 C0,-8 9,-8 9,-2 L9,10 C12,6 20,6 22,12 L26,30 C28,40 20,48 10,48 L2,48 C-6,48 -10,40 -12,34 L-20,18 C-22,12 -14,8 -10,14 L-6,20 L-6,-26 C-6,-34 6,-34 6,-26 Z', transform: 'translate(0,10) scale(0.9)', fill: '#fff', stroke: '#1f2937', 'stroke-width': 4, 'stroke-linejoin': 'round' }, fi);
    }
  }

  // ======================= particles =======================
  // top-down particles with a height (z) so drops arc up and land
  const P = (kind, x, y, vx, vy, col, sz, life, o = {}) => ({ kind, x, y, vx, vy, col, sz, life, max: life, z: o.z || 0, vz: o.vz || 0, g: o.g ?? 520, rot: rnd(0, 6), vr: rnd(-8, 8), sway: rnd(0, 6) });
  function splash(x, y, n) {
    if (reduced) return;
    for (let k = 0; k < n; k++) { const a = rnd(0, Math.PI * 2), sp = rnd(20, 70) * (S / 60); parts.push(P('drop', x, y, Math.cos(a) * sp, Math.sin(a) * sp, '#5ccfff', rnd(1.6, 3.2) * (S / 60), 1.2, { vz: rnd(60, 160), z: 2 })); }
  }
  function dust(x, y) { for (let k = 0; k < 8; k++) { const a = rnd(0, 6.28); parts.push(P('puff', x, y + S * 0.2, Math.cos(a) * 30, Math.sin(a) * 14, 'rgba(160,120,80,0.5)', rnd(3, 6) * (S / 60), 0.5, { g: 0 })); } }
  function sparks(x, y) { for (let k = 0; k < 10; k++) { const a = rnd(0, 6.28); parts.push(P('spark', x, y, Math.cos(a) * rnd(60, 160), Math.sin(a) * rnd(60, 160), k % 2 ? '#fde047' : '#fff', rnd(1.5, 2.5), 0.35, { g: 0 })); } }
  function shatter(i) {
    const x = cx(i), y = cy(i);
    for (let k = 0; k < 16; k++) { const a = rnd(0, 6.28), sp = rnd(40, 140) * (S / 60); parts.push(P('shard', x + rnd(-S * 0.3, S * 0.3), y + rnd(-S * 0.3, S * 0.3), Math.cos(a) * sp, Math.sin(a) * sp, k % 3 ? '#bae6fd' : '#ffffff', rnd(3, 7) * (S / 60), 0.9, { vz: rnd(80, 200), z: 4 })); }
    ring(x, y, '#e0f2fe');
  }
  const rings = [];
  function ring(x, y, col, r0 = 0.2, r1 = 0.9) { rings.push({ x, y, col, t: 0, r0, r1 }); }
  function petals(n) {
    if (reduced) return;
    const COLS = ['#f43f5e', '#facc15', '#a855f7', '#ffffff', '#fb923c', '#38bdf8', '#4ade80'];
    for (let k = 0; k < n; k++) parts.push(P('petal', rnd(0, SW), rnd(-SH * 0.5, -10), rnd(-30, 30), rnd(50, 130), COLS[k % COLS.length], rnd(4, 7), 4.5, { g: 0 }));
  }
  function sparkle(x, y, col = '#fff') { parts.push(P('star', x, y, rnd(-20, 20), rnd(-40, -10), col, rnd(4, 7) * (S / 60), 0.8, { g: 0 })); }

  function emitLeaks(dt) {
    let leaks = 0;
    if (!valveOpen || reduced) return 0;
    const edge = (i, s) => ({ x: cx(i) + DC[s] * S * 0.5, y: cy(i) + DR[s] * S * 0.5 });
    const spray = (x, y, s, rate, key, power = 1) => {
      leaks++;
      let acc = (emit.get(key) || 0) + dt * rate;
      while (acc >= 1) {
        acc -= 1;
        const sp = rnd(25, 75) * (S / 60) * power, side = rnd(-0.6, 0.6);
        const dx = DC[s] + (s % 2 === 0 ? side : 0), dy = DR[s] + (s % 2 === 1 ? side : 0);
        parts.push(P('drop', x, y, dx * sp, dy * sp, '#4fc6ff', rnd(1.4, 2.6) * (S / 60), 1.4, { vz: rnd(40, 120) * power, z: 3 }));
      }
      emit.set(key, acc);
    };
    if (!F.fill.size || !wet[(L.in[0] * G.W + L.in[1])].on) {
      // the first pipe refuses the water: the tap gushes onto the grass
      spray(ends.in.ex, ends.in.ey, E.opp(L.in[2]), 40, 'tap', 1.2);
    }
    const seen = new Set();
    for (const sp of F.spills) {
      const w = wet[sp.i];
      if (!w.on || w.p < 1 || w.burst) continue;
      const key = sp.i * 4 + sp.side;
      if (seen.has(key)) continue; seen.add(key);
      const e = edge(sp.i, sp.side);
      spray(e.x, e.y, sp.side, 26, key);
    }
    for (const i of F.burst) {
      const w = wet[i];
      if (!w.on || w.p < 0.5) continue;
      if (!burstSeen.has(i)) { burstSeen.add(i); SFX.burst(); V[i].shake = 0.6; ring(cx(i), cy(i), '#7dd3fc', 0.3, 1.3); }
      leaks += 2;
      let acc = (emit.get('b' + i) || 0) + dt * 60;
      while (acc >= 1) { acc -= 1; const a = rnd(0, 6.28), sp = rnd(10, 60) * (S / 60); parts.push(P('drop', cx(i), cy(i), Math.cos(a) * sp, Math.sin(a) * sp, k2(), rnd(1.6, 3.2) * (S / 60), 1.6, { vz: rnd(140, 260), z: 4 })); }
      emit.set('b' + i, acc);
    }
    return leaks;
  }
  const k2 = () => (Math.random() < 0.3 ? '#ffffff' : '#4fc6ff');

  function drawParts(dt) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, SW, SH);
    for (let n = parts.length - 1; n >= 0; n--) {
      const p = parts[n];
      p.life -= dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'drop' || p.kind === 'shard') {
        p.vz -= p.g * dt; p.z += p.vz * dt;
        if (p.z <= 0) {
          if (p.kind === 'drop' && Math.random() < 0.35) parts.push(P('puddle', p.x, p.y, 0, 0, 'rgba(120,210,255,0.5)', p.sz * 1.6, 0.5, { g: 0 }));
          parts.splice(n, 1); continue;
        }
      }
      if (p.kind === 'petal') { p.sway += dt * 3; p.x += Math.sin(p.sway) * 30 * dt; }
      if (p.life <= 0 || p.y > SH + 30) { parts.splice(n, 1); continue; }
      const a = clamp(p.life / p.max, 0, 1);
      p.rot += p.vr * dt;
      if (p.kind === 'drop') {
        ctx.globalAlpha = 0.25; ctx.fillStyle = '#0b3d1a';
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 1, p.sz, p.sz * 0.5, 0, 0, 6.283); ctx.fill();
        ctx.globalAlpha = Math.min(1, a * 2); ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.arc(p.x, p.y - p.z * 0.35, p.sz, 0, 6.283); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(p.x - p.sz * 0.3, p.y - p.z * 0.35 - p.sz * 0.3, p.sz * 0.35, 0, 6.283); ctx.fill();
      } else if (p.kind === 'puddle') {
        ctx.globalAlpha = a; ctx.fillStyle = p.col;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.sz * (1.6 - a * 0.6), p.sz * 0.6 * (1.6 - a * 0.6), 0, 0, 6.283); ctx.fill();
      } else if (p.kind === 'shard') {
        ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(p.x, p.y - p.z * 0.35); ctx.rotate(p.rot);
        ctx.fillStyle = p.col; ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(0, -p.sz); ctx.lineTo(p.sz * 0.7, p.sz * 0.6); ctx.lineTo(-p.sz * 0.6, p.sz * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      } else if (p.kind === 'puff') {
        ctx.globalAlpha = a; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * (2 - a), 0, 6.283); ctx.fill();
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = a; ctx.strokeStyle = p.col; ctx.lineWidth = p.sz; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
      } else if (p.kind === 'petal') {
        ctx.save(); ctx.globalAlpha = Math.min(1, a * 3); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.sz, p.sz * 0.55 * Math.abs(Math.cos(p.sway)) + 1, 0, 0, 6.283); ctx.fill(); ctx.restore();
      } else if (p.kind === 'star') {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot * 0.3); ctx.fillStyle = p.col;
        const r = p.sz * (0.5 + a * 0.5);
        ctx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? r * 0.35 : r, an = (k / 8) * 6.283; ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); ctx.restore();
      }
    }
    for (let n = rings.length - 1; n >= 0; n--) {
      const r = rings[n]; r.t += dt * 2.2;
      if (r.t >= 1) { rings.splice(n, 1); continue; }
      ctx.globalAlpha = (1 - r.t) * 0.9; ctx.strokeStyle = r.col; ctx.lineWidth = 3 * (1 - r.t) + 1;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, S * (r.r0 + (r.r1 - r.r0) * r.t), S * (r.r0 + (r.r1 - r.r0) * r.t) * 0.7, 0, 0, 6.283); ctx.stroke();
    }
    drawButterflies(dt);
    ctx.globalAlpha = 1;
  }

  function drawButterflies(dt) {
    if (reduced) return;
    while (butterflies.length < 2) butterflies.push({ x: rnd(0, SW), y: rnd(0, SH), a: rnd(0, 6.28), t: rnd(0, 10), col: butterflies.length ? '#f9a8d4' : '#fde047' });
    for (const b of butterflies) {
      b.t += dt; b.a += Math.sin(b.t * 0.9) * dt * 1.6;
      const sp = 26;
      b.x += Math.cos(b.a) * sp * dt; b.y += Math.sin(b.a) * sp * dt;
      if (b.x < 10 || b.x > SW - 10 || b.y < 10 || b.y > SH - 10) b.a += Math.PI * dt * 2;
      b.x = clamp(b.x, 0, SW); b.y = clamp(b.y, 0, SH);
      const flap = Math.abs(Math.sin(b.t * 14)), s = Math.max(0.7, S / 70);
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a + Math.PI / 2); ctx.scale(s, s);
      ctx.globalAlpha = 0.2; ctx.fillStyle = '#0b3d1a'; ctx.beginPath(); ctx.ellipse(4, 10, 6, 3, 0, 0, 6.283); ctx.fill();
      ctx.globalAlpha = 1; ctx.fillStyle = b.col; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(side * (3 + 4 * flap), -2, 4.5 * flap + 1, 5, side * 0.4, 0, 6.283); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(side * (2.5 + 3 * flap), 4, 3 * flap + 0.8, 3.5, -side * 0.4, 0, 6.283); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#3f2a1d'; ctx.beginPath(); ctx.ellipse(0, 0, 1.3, 6, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
  }

  // ======================= win =======================
  function win() {
    phase = 'won'; winT = 0; hintCell = -1; drawHint(); hud();
    const n = li + 1, taps = hist.length;
    const stars = taps <= L.par ? 3 : taps <= L.par + Math.max(2, Math.round(L.par * 0.25)) ? 2 : 1;
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    GS.win(stars, { moves: taps });
    prog.best[n] = Math.min(prog.best[n] || Infinity, taps);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    save();
    // water runs into the bed
    const t0 = performance.now(), o = ends.outStub;
    ends.outWrap.classList.add('wet');
    const fillStub = () => {
      const q = clamp((performance.now() - t0) / 260, 0, 1);
      setDash(o.w, q, false); setDash(o.core, q, false);
      if (q < 1) requestAnimationFrame(fillStub);
      else {
        ends.bed.classList.add('on');
        SFX.splash(); SFX.win();
        const b = ends.out;
        ring(b.dx, b.dy, '#bae6fd', 0.3, 1.2); ring(b.dx, b.dy, '#ffffff', 0.2, 0.9);
        for (let k = 0; k < 26 && !reduced; k++) { const a = rnd(0, 6.28), sp = rnd(30, 90) * (S / 60); parts.push(P('drop', b.dx, b.dy, Math.cos(a) * sp, Math.sin(a) * sp, k2(), rnd(2, 3.5) * (S / 60), 1.6, { vz: rnd(150, 300), z: 4 })); }
        [0, 1, 2].forEach((k) => setTimeout(() => { SFX.bloom(k); sparkle(b.dx + rnd(-S * 0.4, S * 0.4), b.dy - S * 0.3); }, 200 + k * 170));
        petals(90);
        // sparkles race back along the watered pipes
        order.slice().reverse().forEach(([i], k) => setTimeout(() => sparkle(cx(i) + rnd(-S * 0.2, S * 0.2), cy(i) + rnd(-S * 0.2, S * 0.2), k % 2 ? '#ffffff' : '#fde047'), k * 30));
      }
    };
    requestAnimationFrame(fillStub);
    setTimeout(() => {
      $('endKicker').textContent = `Level ${n} complete`;
      $('endTitle').textContent = n === TOTAL ? 'Master Plumber!' : stars === 3 ? 'In full bloom!' : stars === 2 ? 'Nicely watered!' : 'Flowers saved!';
      const sEl = $('endStars'); sEl.innerHTML = '';
      for (let k = 0; k < 3; k++) {
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/>';
        if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.15 + k * 0.18}s`; setTimeout(() => tone(880 + k * 220, 0.25, 'sine', 0.05), 150 + k * 180); }
        sEl.append(s);
      }
      let note = `${taps} tap${taps === 1 ? '' : 's'} · par ${L.par}.`;
      if (stars < 3) note += ` A route with ${L.par} taps earns 3 stars.`;
      else if (taps < L.par) note += ' Better than par!';
      if (n === TOTAL) note += ' Every garden is in bloom!';
      $('endNote').textContent = note;
      $('bNext').textContent = n === TOTAL ? 'Back to level 1' : 'Next level';
      $('endSheet').hidden = false;
    }, reduced ? 600 : 2100);
  }

  // ======================= frame =======================
  let lastT = performance.now(), bubbleT = 0;
  function frame(now, noLoop) {
    const dt = clamp((now - lastT) / 1000, 0, 0.05); lastT = Math.max(lastT, now); time += dt;
    if (G) {
      levelT += dt;
      // cells: intro, spring rotation, pop, shake
      for (let i = 0; i < V.length; i++) {
        const v = V[i];
        if (v.appear < 1) v.appear = clamp((levelT - v.delay) / 0.45, 0, 1);
        if (v.spin) {
          const d = v.tgt - v.ang;
          if (Math.abs(d) > 0.02 || Math.abs(v.av) > 0.02) {
            v.av += (d * 340 - v.av * 22) * dt;
            v.ang += v.av * dt;
            if (Math.abs(v.tgt - v.ang) < 0.05 && Math.abs(v.av) < 1) { v.ang = v.tgt; v.av = 0; }
          }
        }
        if (v.badge && v.badgeTgt !== undefined) v.badgeAng += (v.badgeTgt - v.badgeAng) * (1 - Math.exp(-dt * 12));
        if (v.pop > 0) v.pop = Math.max(0, v.pop - dt * 5);
        if (v.shake > 0) v.shake = Math.max(0, v.shake - dt * 2.2);
        placeCell(v, i);
      }
      // the valve opens once the board has landed
      if (!valveOpen && levelT > (reduced ? 0.1 : 0.75)) {
        valveOpen = true; ends.tap.classList.add('open');
        SFX.valve(); streamOn();
        const t0 = performance.now(), o = ends.inStub;
        ends.inWrap.classList.add('wet');
        const fillIn = () => { const q = clamp((performance.now() - t0) / 220, 0, 1); setDash(o.w, q, false); setDash(o.core, q, false); if (q < 1) requestAnimationFrame(fillIn); };
        requestAnimationFrame(fillIn);
        refreshFlood(new Set());
      }
      // water
      let filling = 0, wetCount = 0;
      const inDelay = 0.22;
      for (const [i, f] of order) {
        const w = wet[i];
        if (!w.on || !valveOpen) continue;
        const ready = f.parent === -1 ? levelT > (reduced ? 0.1 : 0.75) + inDelay : wet[f.parent].p >= 1 && !wet[f.parent].burst && wet[f.parent].on;
        if (ready && w.p < 1) {
          if (w.p === 0) SFX.bloop(f.d);
          w.p = Math.min(1, w.p + dt / FLOW);
          filling++;
          if (w.p >= 1 && !reduced && Math.random() < 0.5) sparkle(cx(i), cy(i), '#e0f7ff');
          renderWater(i);
        } else if (w.wasRender !== w.p) { renderWater(i); }
        w.wasRender = w.p;
        if (w.p >= 1) wetCount++;
      }
      for (let i = 0; i < wet.length; i++) {
        const w = wet[i];
        if (!w.on && w.alpha > 0) {
          w.alpha = Math.max(0, w.alpha - dt * 3.2);
          if (w.alpha === 0) w.p = 0;
          renderWater(i);
        }
      }
      const leaks = emitLeaks(dt);
      streamLevel(Math.min(0.06, 0.012 + filling * 0.014 + Math.min(wetCount, 20) * 0.0012) * (valveOpen ? 1 : 0), Math.min(0.035, leaks * 0.006));
      bubbleT -= dt;
      if (filling && bubbleT <= 0) { SFX.bubble(); bubbleT = rnd(0.05, 0.14); }
      flowMeter();
      if (phase === 'play' && F.win && wet[F.winCell].p >= 1 && wet[F.winCell].on) win();
    }
    drawParts(dt);
    if (!noLoop) requestAnimationFrame(frame);
  }

  // ======================= input =======================
  const board = $('board');
  const pz = GS.pinch(board, { small: () => S < 40, key: 'pipe-bloom' });
  function cellAt(e) {
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * SW, y = ((e.clientY - r.top) / r.height) * SH;
    const c = Math.floor((x - BX) / S), rr = Math.floor((y - BY) / S);
    if (c < 0 || rr < 0 || c >= G.W || rr >= G.H) return -1;
    return rr * G.W + c;
  }
  let down = null;
  svg.addEventListener('pointerdown', (e) => { audio(); down = { x: e.clientX, y: e.clientY, i: cellAt(e), id: e.pointerId }; });
  svg.addEventListener('pointerup', (e) => {
    if (!down || down.id !== e.pointerId) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const i = cellAt(e);
    if (moved < 18 && i === down.i && i >= 0) { if (cursor >= 0) { cursor = -1; drawHint(); } tapCell(i); }
    down = null;
  });
  svg.addEventListener('pointercancel', () => { down = null; });
  addEventListener('keydown', (e) => {
    if (!$('levelSheet').hidden || !$('endSheet').hidden) { if (e.key === 'Escape') $('levelSheet').hidden = true; return; }
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
    if (mv) {
      e.preventDefault();
      if (cursor < 0) cursor = Math.floor(G.H / 2) * G.W + Math.floor(G.W / 2);
      else { const r = clamp(Math.floor(cursor / G.W) + mv[0], 0, G.H - 1), c = clamp((cursor % G.W) + mv[1], 0, G.W - 1); cursor = r * G.W + c; }
      drawHint();
    } else if ((e.key === ' ' || e.key === 'Enter') && cursor >= 0) { e.preventDefault(); tapCell(cursor); }
    else if (e.key === 'z' || e.key === 'u') undo();
    else if (e.key === 'r') loadLevel(li);
    else if (e.key === 'h') askHint();
  });

  // ======================= buttons & sheets =======================
  const syncSound = () => {
    $('bSound').setAttribute('aria-pressed', String(prog.sound));
    $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
  };
  $('bSound').onclick = () => {
    prog.sound = !prog.sound; save(); syncSound();
    try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
    if (prog.sound) { streamOn(); SFX.bubble(); } else streamLevel(0, 0);
  };
  $('bUndo').onclick = undo;
  $('bRetry').onclick = () => { SFX.undo(); loadLevel(li); };
  $('bHint').onclick = askHint;
  $('bAgain').onclick = () => loadLevel(li);
  $('bNext').onclick = () => loadLevel(li + 1 >= TOTAL ? 0 : li + 1);
  function openLevels() {
    const grid = $('levelGrid'); grid.innerHTML = '';
    const all = devAll();
    let total = 0;
    for (let n = 1; n <= TOTAL; n++) {
      const b = document.createElement('button'); b.type = 'button';
      const s = prog.stars[n] || 0; total += s;
      const locked = !all && n > prog.unlocked;
      b.disabled = locked;
      if (n === li + 1) b.classList.add('cur');
      b.innerHTML = locked
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
        : `${n}<small>${'<b>★</b>'.repeat(s)}${'★'.repeat(3 - s)}</small>`;
      b.setAttribute('aria-label', locked ? `Level ${n}, locked` : `Level ${n}, ${s} stars`);
      b.onclick = () => { $('levelSheet').hidden = true; loadLevel(n - 1); };
      grid.append(b);
    }
    $('totalStars').textContent = `${total} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => { if (e.target.id === 'levelSheet') $('levelSheet').hidden = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) streamLevel(0, 0); });

  GS.onResize(() => {
    if (!G) return;
    layout();
    for (let i = 0; i < V.length; i++) { const w = wet[i]; if (w.p > 0) renderWater(i); }
    if (phase === 'won') { ends.bed.classList.add('on'); ends.outWrap.classList.add('wet'); setDash(ends.outStub.w, 1); setDash(ends.outStub.core, 1); }
  });

  syncSound();
  let start = clamp((prog.last || 1) - 1, 0, TOTAL - 1);
  if (!devAll() && start + 1 > prog.unlocked) start = prog.unlocked - 1;
  loadLevel(start);
  requestAnimationFrame(frame);

  // test hooks
  window.__pb = {
    advance(sec) { for (let k = 0; k < sec * 60; k++) frame(lastT + 1000 / 60, true); },
    tap: tapCell, undo, loadLevel,
    get st() { return st; }, get phase() { return phase; }, get L() { return L; }, get G() { return G; }, get F() { return F; },
    /** taps that solve the board from here, in order */
    solution() {
      const r = E.solve(G, st, 2000000), out = [];
      let s = st;
      for (let g = 0; g < G.gears.length; g++) for (let t = 0; t < r.gearTurns[g]; t++) { const i = G.gears[g].find((j) => !s.ice[j]); out.push(i); s = E.tap(G, s, i).st; }
      for (const p of r.plan) while (s.ice[p.i] || s.rot[p.i] !== p.rot) { out.push(p.i); s = E.tap(G, s, p.i).st; }
      return out;
    },
  };
})();
