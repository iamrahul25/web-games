(() => {
  const E = window.RingEngine, LV = window.RING_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const svg = $('svg'), cv = $('fx'), ctx = cv.getContext('2d'), bg = $('bgfx'), bctx = bg.getContext('2d'), stageEl = $('stage');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const easeBack = (t) => { t = clamp(t, 0, 1); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const ROT_MS = 300, WAVE_MS = 230;
  const UX = [0, 1, 0, -1], UY = [-1, 0, 1, 0];

  // ring colours: [main, dark, light]
  const PAL = [
    ['#ff6b81', '#c63b55', '#ffc2cc'], ['#ffa94d', '#cc6f12', '#ffdcb4'], ['#ffcf3f', '#c49300', '#fff0b0'],
    ['#5ed36a', '#2e9a3b', '#c6f2ca'], ['#2fc9b6', '#15897b', '#b4f0e8'], ['#4fa7ff', '#1f6ec4', '#c0dfff'],
    ['#8088ff', '#4b50d1', '#d2d5ff'], ['#bb7dff', '#7e45cf', '#e5d0ff'], ['#ff80c8', '#c8478c', '#ffd0ea'],
  ];
  const TWIN = [8, 4, 2]; // palette index for twin groups 0, 1, 2
  const THEMES = {
    kitten: { name: 'Kitten Nook', notes: [0, 2, 4, 7, 9] },
    garden: { name: 'Bloom Garden', notes: [0, 2, 4, 7, 9] },
    bakery: { name: 'Sweet Bakery', notes: [0, 2, 4, 7, 9] },
    ocean: { name: 'Ocean Cove', notes: [0, 2, 5, 7, 9] },
    space: { name: 'Starry Night', notes: [0, 3, 5, 7, 10] },
  };
  const CHEERS = ['Sweet!', 'Lovely!', 'Wonderful!', 'Ring-tastic!', 'Magical!'];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function seeded(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // ======================= progress =======================
  const KEY = 'ringlet-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };

  // ======================= audio =======================
  let ac = null, master = null, wet = null, noiseBuf = null, musicT = 0;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.75;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
        master.connect(lp).connect(comp).connect(ac.destination);
        // a soft echo for bells and music
        wet = ac.createGain(); wet.gain.value = 0.5;
        const dl = ac.createDelay(1), fb = ac.createGain(), dlp = ac.createBiquadFilter();
        dl.delayTime.value = 0.29; fb.gain.value = 0.36; dlp.type = 'lowpass'; dlp.frequency.value = 2400;
        wet.connect(dl); dl.connect(dlp).connect(fb).connect(dl); dlp.connect(master);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function nb(a) {
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    return noiseBuf;
  }
  function tone(f, d = 0.2, type = 'sine', g = 0.06, when = 0, slide, echo = 0) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master);
    if (echo) { const e = a.createGain(); e.gain.value = echo; v.connect(e).connect(wet); }
    o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d = 0.1, g = 0.04, freq = 3000, when = 0, q = 1, freqTo, type = 'bandpass') {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nb(a); s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  }
  // a soft bell: sine with an inharmonic partial
  function bell(f, g = 0.05, when = 0, d = 1.1) {
    tone(f, d, 'sine', g, when, null, 0.5);
    tone(f * 2.76, d * 0.4, 'sine', g * 0.22, when);
    tone(f * 5.4, d * 0.15, 'sine', g * 0.08, when);
  }
  const scaleHz = (step, base = 523.25) => {
    const sc = (THEMES[L?.theme] || THEMES.kitten).notes;
    const oct = Math.floor(step / sc.length), k = ((step % sc.length) + sc.length) % sc.length;
    return base * Math.pow(2, oct + sc[k] / 12);
  };
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  const SFX = {
    turn() { tone(330, 0.08, 'triangle', 0.06, 0, 230); noise(0.05, 0.03, 1800, 0, 1.5, 700); tone(1320, 0.04, 'sine', 0.012, 0.03); buzz(6); },
    lock() { tone(2300, 0.03, 'square', 0.009); tone(1500, 0.05, 'triangle', 0.02, 0.012); },
    stuck() { tone(140, 0.16, 'sine', 0.11, 0, 85); noise(0.08, 0.04, 400, 0, 1, null, 'lowpass'); buzz(14); },
    ice() { for (let k = 0; k < 4; k++) noise(0.05, 0.045, 5200 + k * 800, k * 0.03, 5); tone(2600, 0.14, 'sine', 0.025, 0, 3800); buzz(12); },
    free(k) { bell(scaleHz(k), 0.045); tone(scaleHz(k) / 2, 0.25, 'triangle', 0.02); },
    whoosh() { noise(0.35, 0.025, 600, 0, 0.7, 2400); },
    collect(k) { tone(1568 + k * 60, 0.08, 'sine', 0.025, 0, 2093 + k * 60); },
    win() {
      [0, 2, 4, 5, 7, 9].forEach((s, i) => bell(scaleHz(s), 0.05, i * 0.09, 1.4));
      [0, 4, 7].forEach((s) => tone(scaleHz(s) / 2, 1.6, 'triangle', 0.018, 0.55));
      for (let k = 0; k < 8; k++) tone(rnd(2600, 4200), 0.06, 'sine', 0.012, 0.6 + k * 0.07);
      buzz([20, 50, 30]);
    },
    fail() { [4, 2, 0].forEach((s, i) => tone(scaleHz(s, 392), 0.35, 'triangle', 0.045, i * 0.16)); },
    hint() { [7, 9, 11].forEach((s, i) => bell(scaleHz(s), 0.03, i * 0.07, 0.6)); },
    undo() { tone(660, 0.14, 'sine', 0.035, 0, 380); },
    star(k) { bell(scaleHz(7 + k * 2), 0.04, 0, 0.8); },
    intro() { noise(0.4, 0.02, 500, 0, 0.6, 3000); },
  };
  // quiet generative music: an occasional low bell from the theme's scale
  function music(now) {
    if (!prog.sound || !ac || ac.state !== 'running' || document.hidden || phase !== 'play') return;
    if (now < musicT) return;
    musicT = now + rnd(2600, 4200);
    const step = [0, 1, 2, 3, 4, 5, 7][Math.floor(Math.random() * 7)] - 5;
    bell(scaleHz(step, 523.25), 0.016, 0, 2.2);
    if (Math.random() < 0.4) bell(scaleHz(step + 2, 523.25), 0.011, 0.5, 1.8);
  }

  // ======================= state =======================
  let li = 0, L, G, st, hist = [], phase = 'play', hintsLeft = 3, hintPiece = -1, cursor = -1;
  let SW = 300, SH = 300, DPR = 1, S = 60, BX = 0, BY = 0, R = 18, TW = 6;
  let V = [], timers = [], itemLeft = [0, 0, 0], lastT = 0;
  let layers = {};
  const parts = [], amb = [];

  const px = (i) => BX + G.P[i].c * S + S / 2;
  const py = (i) => BY + G.P[i].r * S + S / 2;
  const later = (ms, fn) => { const t = setTimeout(() => { timers = timers.filter((x) => x !== t); fn(); }, ms); timers.push(t); return t; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  // ======================= svg =======================
  function defs() {
    const d = el('defs', null, svg);
    const f = el('filter', { id: 'sh', x: '-30%', y: '-30%', width: '160%', height: '160%' }, d);
    el('feDropShadow', { dx: 0, dy: 2.2, stdDeviation: 1.6, 'flood-color': '#5a3a28', 'flood-opacity': 0.28 }, f);
    const g = el('filter', { id: 'glow', x: '-50%', y: '-50%', width: '200%', height: '200%' }, d);
    el('feGaussianBlur', { stdDeviation: 4, result: 'b' }, g);
    const m = el('feMerge', null, g); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
    const rg = el('radialGradient', { id: 'gIce', cx: 0.35, cy: 0.3, r: 0.8 }, d);
    [[0, 'rgba(255,255,255,0.75)'], [0.5, 'rgba(186,230,253,0.55)'], [1, 'rgba(125,200,240,0.55)']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, rg));
    const bolt = el('radialGradient', { id: 'gBolt', cx: 0.35, cy: 0.3, r: 0.8 }, d);
    [[0, '#fff6c4'], [0.6, '#f4c430'], [1, '#a87708']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, bolt));
    const hub = el('radialGradient', { id: 'gHub', cx: 0.35, cy: 0.3, r: 0.8 }, d);
    [[0, '#ffffff'], [0.6, '#dfe6ee'], [1, '#9aa8b8']].forEach(([o, c]) => el('stop', { offset: o, 'stop-color': c }, hub));
  }

  const ang = (d) => (-90 + 90 * d) * Math.PI / 180;
  function arcPath(a0, a1, r) {
    const x0 = Math.cos(a0) * r, y0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, y1 = Math.sin(a1) * r;
    return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
  }
  // contiguous runs of covered sides: [[start, length]]
  function runs(m) {
    if (m === 15) return [[0, 4]];
    const out = [];
    for (let d = 0; d < 4; d++) {
      if (!(m & (1 << d)) || (m & (1 << ((d + 3) & 3)))) continue;
      let n = 0;
      while (n < 4 && (m & (1 << ((d + n) & 3)))) n++;
      out.push([d, n]);
    }
    return out;
  }
  function tube(parent, d, col, w, cls) {
    const g = el('g', { class: cls || '' }, parent);
    el('path', { d, stroke: col[1], 'stroke-width': w + Math.max(2, S * 0.035), fill: 'none', 'stroke-linecap': 'round' }, g);
    el('path', { d, stroke: col[0], 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' }, g);
    return g;
  }
  function claspEnds(i, d, rod) {
    const dl = rod ? 0 : S * 0.085, ux = UX[d], uy = UY[d], vx = -uy, vy = ux;
    const r0 = rod ? 0 : R - TW * 0.3, r1 = S - R + TW * 0.05;
    return { x0: ux * r0 + vx * dl, y0: uy * r0 + vy * dl, x1: ux * r1 + vx * dl, y1: uy * r1 + vy * dl, ux, uy, vx, vy };
  }

  function buildPiece(i) {
    const p = G.P[i], v = V[i], col = PAL[v.ci];
    const g = el('g', { class: 'pc' + (p.bolt ? ' bolted' : ''), 'data-i': i }, layers.pieces);
    const pop = el('g', { class: 'pop' }, g);
    const spin = el('g', { class: 'spin', filter: 'url(#sh)' }, pop);
    const body = el('g', { class: 'body' }, spin);
    const rod = !p.arc;
    // clasps first, so the ring sits on top of their roots
    for (let d = 0; d < 4; d++) {
      if (!(p.clasp & (1 << d))) continue;
      const e = claspEnds(i, d, rod);
      tube(body, `M${e.x0.toFixed(2)},${e.y0.toFixed(2)} L${e.x1.toFixed(2)},${e.y1.toFixed(2)}`, col, TW * 0.82);
      // sleeve near the tip
      const sx = e.x1 - e.ux * TW * 0.95, sy = e.y1 - e.uy * TW * 0.95;
      const a = Math.atan2(e.uy, e.ux) * 180 / Math.PI;
      el('rect', { x: -TW * 0.62, y: -TW * 0.78, width: TW * 1.24, height: TW * 1.56, rx: TW * 0.35, fill: col[2], stroke: col[1], 'stroke-width': Math.max(1.2, S * 0.022), transform: `translate(${sx.toFixed(2)} ${sy.toFixed(2)}) rotate(${a})` }, body);
    }
    if (!rod) {
      for (const [s0, n] of runs(p.arc)) {
        const EXT = n === 4 ? 0 : 0.27;
        const a0 = n === 4 ? -Math.PI / 2 : ang(s0) - Math.PI / 4 - EXT;
        const a1 = n === 4 ? Math.PI * 1.5 - 0.0001 : ang(s0 + n - 1) + Math.PI / 4 + EXT;
        if (n === 4) {
          tube(body, arcPath(-Math.PI / 2, Math.PI / 2, R) + ' ' + arcPath(Math.PI / 2, Math.PI * 1.5, R), col, TW);
        } else tube(body, arcPath(a0, a1, R), col, TW);
        // shine along the top of the tube
        const sh = n === 4 ? arcPath(-Math.PI * 0.95, -Math.PI * 0.35, R - TW * 0.18) : arcPath(a0 + 0.2, Math.min(a1 - 0.2, a0 + 1.4), R - TW * 0.18);
        el('path', { d: sh, stroke: '#fff', 'stroke-width': TW * 0.26, fill: 'none', 'stroke-linecap': 'round', opacity: 0.55 }, body);
      }
    } else {
      el('circle', { r: TW * 1.05, fill: col[0], stroke: col[1], 'stroke-width': Math.max(2, S * 0.035) }, body);
      el('circle', { r: TW * 0.42, fill: 'url(#gHub)' }, body);
    }
    // item (does not turn)
    let itm = null;
    if (p.item >= 0) {
      itm = el('text', { class: 'itm', 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': (S * 0.34).toFixed(1), y: S * 0.015 }, pop);
      itm.textContent = L.items[p.item];
      itm.style.animationDelay = `${-Math.random() * 2.6}s`;
    }
    // badges in the cell's top-right corner
    const bx = S * 0.36, by = -S * 0.36, br = S * 0.1;
    if (p.bolt) {
      const b = el('g', { transform: `translate(${bx} ${by})` }, pop);
      const hex = [0, 1, 2, 3, 4, 5].map((k) => `${(Math.cos(k * Math.PI / 3) * br).toFixed(2)},${(Math.sin(k * Math.PI / 3) * br).toFixed(2)}`).join(' ');
      el('polygon', { points: hex, fill: 'url(#gBolt)', stroke: '#8a5d00', 'stroke-width': 1.4 }, b);
      el('path', { d: `M${-br * 0.5},${br * 0.5} L${br * 0.5},${-br * 0.5}`, stroke: '#7a5200', 'stroke-width': Math.max(1.4, br * 0.28), 'stroke-linecap': 'round' }, b);
    }
    if (p.rev) {
      const b = el('g', { transform: `translate(${p.bolt ? -bx : bx} ${by})` }, pop);
      el('circle', { r: br * 1.05, fill: '#ff5fa8', stroke: '#fff', 'stroke-width': 1.6 }, b);
      el('path', { d: `${arcPath(-0.3, Math.PI * 1.35, br * 0.55)}`, stroke: '#fff', 'stroke-width': br * 0.26, fill: 'none', 'stroke-linecap': 'round', transform: 'scale(-1 1)' }, b);
      el('path', { d: `M${-br * 0.62},${-br * 0.5} l${-br * 0.05},${br * 0.42} l${br * 0.4},${-br * 0.08}`, stroke: '#fff', 'stroke-width': br * 0.24, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'scale(-1 1)' }, b);
    }
    if (p.twin >= 0) {
      const tc = PAL[TWIN[p.twin % 3]];
      const b = el('g', { transform: `translate(${-bx} ${-by})` }, pop);
      el('circle', { r: br * 1.1, fill: tc[1], stroke: '#fff', 'stroke-width': 1.6 }, b);
      el('circle', { cx: -br * 0.28, r: br * 0.42, fill: 'none', stroke: '#fff', 'stroke-width': br * 0.22 }, b);
      el('circle', { cx: br * 0.28, r: br * 0.42, fill: 'none', stroke: '#fff', 'stroke-width': br * 0.22 }, b);
    }
    // ice shell
    const ice = el('g', { class: 'ice' }, pop);
    el('circle', { r: R + TW * 1.0, fill: 'url(#gIce)', stroke: '#ffffff', 'stroke-width': 2, opacity: 0.95 }, ice);
    el('path', { d: `M${-R * 0.6},${-R * 0.2} L${-R * 0.15},${-R * 0.55} M${R * 0.2},${R * 0.7} L${R * 0.65},${R * 0.25} M${-R * 0.2},${R * 0.3} L${R * 0.1},${R * 0.05}`, stroke: '#fff', 'stroke-width': 2, 'stroke-linecap': 'round', opacity: 0.85 }, ice);
    el('path', { class: 'glint', d: arcPath(-2.6, -1.9, R + TW * 0.55), stroke: '#fff', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, ice);
    ice.style.opacity = st.ice[i] ? 1 : 0;
    // hit area
    el('circle', { r: S * 0.5, fill: 'transparent' }, g);
    Object.assign(v, { g, pop, spin, itm, ice });
  }

  function placePiece(i, now) {
    const v = V[i];
    if (!v.g) return;
    let x = px(i), y = py(i), sc = 1, op = 1, rot = 0;
    if (v.intro) {
      const t = (now - v.intro.t0) / 520;
      if (t < 0) sc = 0; else if (t >= 1) { v.intro = null; } else sc = easeBack(t);
    }
    if (v.shake) {
      const t = (now - v.shake) / 360;
      if (t >= 1) v.shake = 0; else x += Math.sin(t * 30) * (1 - t) * S * 0.06;
    }
    if (v.squeeze) {
      const t = (now - v.squeeze) / 260;
      if (t >= 1) v.squeeze = 0; else sc *= 1 + Math.sin(t * Math.PI) * 0.07;
    }
    if (v.fly) {
      const f = v.fly, t = (now - f.t0) / 900;
      if (t < 0) { sc *= 1; }
      else if (t < 0.18) sc *= 1 + easeOut(t / 0.18) * 0.16;
      else if (t >= 1) { v.g.style.display = 'none'; v.fly = null; return; }
      else {
        const k = (t - 0.18) / 0.82, e = k * k;
        x += f.vx * e * S; y += f.vy * e * S - Math.sin(k * Math.PI) * S * 0.35;
        sc *= 1.16 - k * 0.5; op = 1 - easeOut(k) * 0.98; rot = f.rot * e;
      }
    }
    v.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    v.pop.setAttribute('transform', (sc !== 1 ? `scale(${sc.toFixed(4)})` : '') + (rot ? ` rotate(${rot.toFixed(1)})` : ''));
    v.g.style.opacity = op < 1 ? op.toFixed(3) : '';
  }

  function spinPiece(i, now) {
    const v = V[i];
    if (!v.g) return;
    let a = v.to;
    if (v.t0 && now < v.t0 + ROT_MS) a = v.from + (v.to - v.from) * easeBack((now - v.t0) / ROT_MS);
    else v.t0 = 0;
    if (a !== v.shown) { v.spin.style.transform = `rotate(${a.toFixed(2)}deg)`; v.shown = a; }
  }

  // ======================= locks =======================
  function drawLocks(fresh) {
    const g = layers.locks;
    g.innerHTML = '';
    const set = new Set();
    for (const [a, , d] of E.locks(G, st)) {
      if (V[a].t0) continue; // still turning
      const e = claspEnds(a, (d - st.rot[a] + 4) & 3, !G.P[a].arc);
      // the clasp's tip in board space: rotate the piece-local tip by the piece's turn
      const k = st.rot[a], c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k];
      const lx = e.x1 - e.ux * TW * 0.35, ly = e.y1 - e.uy * TW * 0.35;
      const x = px(a) + lx * c - ly * s, y = py(a) + lx * s + ly * c;
      const key = a + ':' + d;
      set.add(key);
      const col = PAL[V[a].ci];
      const lk = el('g', { class: 'lock', transform: `translate(${x.toFixed(2)} ${y.toFixed(2)})` }, g);
      el('circle', { r: TW * 0.62, fill: '#fff', stroke: col[1], 'stroke-width': Math.max(1.5, S * 0.03) }, lk);
      el('circle', { r: TW * 0.24, fill: col[1] }, lk);
      if (!fresh || V.lockKeys?.has(key)) lk.style.animation = 'none';
    }
    if (fresh && V.lockKeys) {
      let made = 0;
      for (const k of set) if (!V.lockKeys.has(k)) made++;
      if (made) SFX.lock();
    }
    V.lockKeys = set;
  }

  // ======================= layout =======================
  function layout() {
    const r = stageEl.getBoundingClientRect();
    SW = Math.max(100, r.width); SH = Math.max(100, r.height);
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    for (const c of [cv, bg]) { c.width = Math.round(SW * DPR); c.height = Math.round(SH * DPR); }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    svg.setAttribute('viewBox', `0 0 ${SW} ${SH}`);
    const pad = 0.35;
    S = Math.floor(Math.min((SW - 16) / (G.W + pad), (SH - 16) / (G.H + pad), 120));
    BX = (SW - G.W * S) / 2; BY = (SH - G.H * S) / 2;
    R = S * 0.29; TW = Math.max(5, S * 0.105);
    svg.innerHTML = '';
    defs();
    layers.shadow = el('g', null, svg);
    layers.pieces = el('g', null, svg);
    layers.locks = el('g', { 'pointer-events': 'none' }, svg);
    layers.ui = el('g', { 'pointer-events': 'none' }, svg);
    // soft spots under each cell: a quiet grid
    for (let i = 0; i < G.n; i++) el('circle', { cx: px(i), cy: py(i), r: R * 0.5, fill: L.theme === 'space' ? 'rgba(255,255,255,0.05)' : 'rgba(120,80,50,0.06)' }, layers.shadow);
    for (let i = 0; i < G.n; i++) {
      V[i].g = null;
      if (!st.alive[i] && !V[i].fly) continue;
      buildPiece(i);
      V[i].shown = null;
    }
    drawLocks(false);
    drawUI();
    const now = performance.now();
    for (let i = 0; i < G.n; i++) if (V[i].g) { spinPiece(i, now); placePiece(i, now); }
    seedAmbient();
  }

  // ======================= HUD =======================
  function drawHud() {
    const left = L.limit - st.moves;
    $('moves').textContent = left;
    $('moves').classList.toggle('low', left <= 2);
    $('par').textContent = L.par;
    const total = G.n, gone = total - E.left(st);
    $('fill').style.width = `${(gone / total) * 100}%`;
    $('bUndo').disabled = !hist.length || phase !== 'play';
    $('hintN').textContent = hintsLeft; $('hintN').dataset.n = hintsLeft;
    $('bHint').disabled = hintsLeft <= 0 || phase !== 'play';
  }
  function buildItems() {
    const box = $('items'); box.innerHTML = '';
    itemLeft = [0, 0, 0];
    for (let i = 0; i < G.n; i++) if (G.P[i].item >= 0 && st.alive[i]) itemLeft[G.P[i].item]++;
    L.items.forEach((em, k) => {
      const total = G.P.filter((p) => p.item === k).length;
      if (!total) return;
      const s = document.createElement('span'); s.id = 'it' + k;
      s.innerHTML = `<i>${em}</i><b>${itemLeft[k]}</b>`;
      s.classList.toggle('done', !itemLeft[k]);
      box.append(s);
    });
  }
  function bumpItem(k) {
    itemLeft[k] = Math.max(0, itemLeft[k] - 1);
    const s = $('it' + k); if (!s) return;
    s.querySelector('b').textContent = itemLeft[k];
    s.classList.toggle('done', !itemLeft[k]);
    s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit');
  }
  function flyItem(i, delay) {
    const k = G.P[i].item; if (k < 0) return;
    const tgt = $('it' + k);
    const sr = svg.getBoundingClientRect();
    const x0 = sr.left + px(i), y0 = sr.top + py(i);
    later(delay, () => {
      if (!tgt || reduced) { bumpItem(k); return; }
      const tr = tgt.querySelector('i').getBoundingClientRect();
      const x1 = tr.left + tr.width / 2, y1 = tr.top + tr.height / 2;
      const f = document.createElement('div'); f.className = 'rl-fly'; f.textContent = L.items[k];
      f.style.fontSize = `${Math.round(S * 0.36)}px`;
      document.body.append(f);
      const hw = S * 0.18, mx = (x0 + x1) / 2 + rnd(-40, 40), my = Math.min(y0, y1) - 60;
      const a = f.animate([
        { transform: `translate(${x0 - hw}px, ${y0 - hw}px) scale(1)`, offset: 0 },
        { transform: `translate(${x0 - hw}px, ${y0 - hw - 14}px) scale(1.35)`, offset: 0.18 },
        { transform: `translate(${mx - hw}px, ${my - hw}px) scale(1.1)`, offset: 0.55 },
        { transform: `translate(${x1 - hw}px, ${y1 - hw}px) scale(0.6)`, offset: 1 },
      ], { duration: 760, easing: 'cubic-bezier(0.45, 0, 0.4, 1)' });
      a.onfinish = () => { f.remove(); bumpItem(k); SFX.collect(k); };
    });
  }

  function drawUI() {
    const g = layers.ui; g.innerHTML = '';
    if (hintPiece >= 0 && st.alive[hintPiece]) {
      const x = px(hintPiece), y = py(hintPiece);
      el('circle', { class: 'hintring', cx: x, cy: y, r: S * 0.47, fill: 'none', stroke: '#fde047', 'stroke-width': 4, filter: 'url(#glow)' }, g);
      const f = el('g', { transform: `translate(${x + S * 0.22} ${y + S * 0.22})` }, g);
      const fi = el('g', { class: 'finger' }, f);
      const k = S / 60;
      el('path', { d: `M0,0 l${-4 * k},${18 * k} l${6 * k},${-3 * k} l${4 * k},${9 * k} l${5 * k},${-2 * k} l${-4 * k},${-9 * k} l${7 * k},${-1 * k} z`, fill: '#fff', stroke: '#334155', 'stroke-width': 2, 'stroke-linejoin': 'round' }, fi);
    }
    if (cursor >= 0 && st.alive[cursor]) {
      el('rect', { class: 'cursor', x: px(cursor) - S * 0.48, y: py(cursor) - S * 0.48, width: S * 0.96, height: S * 0.96, rx: S * 0.2, fill: 'none', stroke: L.theme === 'space' ? '#f9a8d4' : '#db2777', 'stroke-width': 2.5, 'stroke-dasharray': '6 5' }, g);
    }
  }

  // ======================= particles =======================
  function P(type, x, y, vx, vy, col, size, life, extra) { return Object.assign({ type, x, y, vx, vy, col, size, life, age: 0, rot: rnd(0, 6.28), vr: rnd(-6, 6) }, extra || {}); }
  function burst(x, y, col, n = 14) {
    if (reduced) return;
    for (let k = 0; k < n; k++) {
      const a = rnd(0, 6.28), sp = rnd(60, 180) * (S / 60);
      parts.push(P(k % 3 ? 'dot' : 'star', x, y, Math.cos(a) * sp, Math.sin(a) * sp, k % 4 ? col : '#ffffff', rnd(2, 4.2) * (S / 60), rnd(0.5, 0.9)));
    }
    parts.push(P('ring', x, y, 0, 0, col, R, 0.5));
  }
  function shards(x, y) {
    if (reduced) return;
    for (let k = 0; k < 16; k++) {
      const a = rnd(0, 6.28), sp = rnd(50, 160) * (S / 60);
      parts.push(P('shard', x + Math.cos(a) * R, y + Math.sin(a) * R, Math.cos(a) * sp, Math.sin(a) * sp - 40, k % 2 ? '#e0f2fe' : '#bae6fd', rnd(3, 6) * (S / 60), rnd(0.5, 0.8), { g: 420 }));
    }
  }
  function confetti() {
    if (reduced) return;
    const cols = PAL.map((c) => c[0]);
    for (let k = 0; k < 110; k++) {
      const x = rnd(0, SW), a = rnd(-2.2, -0.9);
      parts.push(P('conf', SW / 2 + rnd(-SW * 0.3, SW * 0.3), SH + 10, Math.cos(a) * rnd(120, 330) * (x < SW / 2 ? 1 : -1) * 0.6, Math.sin(a) * rnd(380, 640), cols[k % cols.length], rnd(4, 7), rnd(1.6, 2.6), { g: 520, drag: 0.985 }));
    }
  }
  function drawParts(dt) {
    ctx.clearRect(0, 0, SW, SH);
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(k, 1); continue; }
      const t = p.age / p.life;
      if (p.g) p.vy += p.g * dt;
      const dr = p.drag || 0.93;
      p.vx *= Math.pow(dr, dt * 60); if (!p.g) p.vy *= Math.pow(dr, dt * 60);
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      ctx.save();
      ctx.globalAlpha = p.type === 'conf' ? Math.min(1, (1 - t) * 3) : 1 - t;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.col; ctx.strokeStyle = p.col;
      if (p.type === 'dot') { ctx.beginPath(); ctx.arc(0, 0, p.size * (1 - t * 0.5), 0, 6.283); ctx.fill(); }
      else if (p.type === 'star') { const s = p.size * 1.6 * (1 - t * 0.4); ctx.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? s * 0.32 : s; ctx.lineTo(Math.cos(q * Math.PI / 4) * r, Math.sin(q * Math.PI / 4) * r); } ctx.fill(); }
      else if (p.type === 'ring') { ctx.lineWidth = TW * 0.5 * (1 - t); ctx.beginPath(); ctx.arc(0, 0, p.size * (1 + t * 1.3), 0, 6.283); ctx.stroke(); }
      else if (p.type === 'shard') { ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.55, p.size * 0.6); ctx.lineTo(-p.size * 0.5, p.size * 0.4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.stroke(); }
      else if (p.type === 'conf') { ctx.scale(1, Math.cos(p.age * 9)); ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6); }
      ctx.restore();
    }
  }

  // ambient: drifting theme motes behind the board
  function seedAmbient() {
    amb.length = 0;
    const n = reduced ? 0 : Math.round((SW * SH) / 14000);
    for (let k = 0; k < n; k++) amb.push({ x: rnd(0, SW), y: rnd(0, SH), s: rnd(0.6, 1.4), ph: rnd(0, 6.28), sp: rnd(0.4, 1) });
  }
  function drawAmbient(dt, now) {
    bctx.clearRect(0, 0, SW, SH);
    const th = L.theme, tt = now / 1000;
    for (const a of amb) {
      a.ph += dt;
      if (th === 'ocean') { a.y -= 14 * a.sp * dt; a.x += Math.sin(a.ph * 1.3) * 0.25; }
      else if (th === 'garden') { a.y += 11 * a.sp * dt; a.x += Math.sin(a.ph) * 0.35; }
      else if (th === 'space') { /* twinkle in place */ }
      else { a.y -= 7 * a.sp * dt; a.x += Math.sin(a.ph * 0.8) * 0.2; }
      if (a.y < -10) a.y = SH + 10; if (a.y > SH + 10) a.y = -10;
      bctx.save(); bctx.translate(a.x, a.y);
      if (th === 'space') {
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(tt * a.sp * 1.6 + a.ph * 3));
        bctx.globalAlpha = tw * 0.85; bctx.fillStyle = '#fff';
        const s = 2.2 * a.s; bctx.beginPath(); for (let q = 0; q < 8; q++) { const r = q % 2 ? s * 0.3 : s; bctx.lineTo(Math.cos(q * Math.PI / 4) * r, Math.sin(q * Math.PI / 4) * r); } bctx.fill();
      } else if (th === 'ocean') {
        bctx.globalAlpha = 0.35; bctx.strokeStyle = '#ffffff'; bctx.lineWidth = 1.5;
        bctx.beginPath(); bctx.arc(0, 0, 4 * a.s, 0, 6.283); bctx.stroke();
        bctx.globalAlpha = 0.5; bctx.fillStyle = '#fff'; bctx.beginPath(); bctx.arc(-1.3 * a.s, -1.3 * a.s, 1 * a.s, 0, 6.283); bctx.fill();
      } else if (th === 'garden') {
        bctx.rotate(Math.sin(a.ph) * 0.8); bctx.globalAlpha = 0.45; bctx.fillStyle = a.s > 1 ? '#f9a8d4' : '#fde68a';
        bctx.beginPath(); bctx.ellipse(0, 0, 4.5 * a.s, 2.4 * a.s, 0, 0, 6.283); bctx.fill();
      } else if (th === 'bakery') {
        bctx.rotate(a.ph * 0.4); bctx.globalAlpha = 0.45; bctx.fillStyle = PAL[Math.floor(a.s * 6) % 9][0];
        bctx.fillRect(-4 * a.s, -1.2, 8 * a.s, 2.4);
      } else {
        // kitten: soft hearts
        bctx.globalAlpha = 0.25; bctx.fillStyle = '#f9a8b8'; const s = 3.2 * a.s;
        bctx.beginPath(); bctx.moveTo(0, s * 0.9); bctx.bezierCurveTo(-s * 1.6, -s * 0.2, -s * 0.6, -s * 1.4, 0, -s * 0.45); bctx.bezierCurveTo(s * 0.6, -s * 1.4, s * 1.6, -s * 0.2, 0, s * 0.9); bctx.fill();
      }
      bctx.restore();
    }
  }

  // ======================= banner =======================
  let bannerT = 0;
  function banner(text, ms = 1300) {
    const b = $('banner'); b.textContent = text; b.hidden = true; void b.offsetWidth; b.hidden = false;
    clearTimeout(bannerT); bannerT = setTimeout(() => { b.hidden = true; }, ms);
  }

  // ======================= play =======================
  function loadLevel(n) {
    clearTimers();
    li = clamp(n, 0, TOTAL - 1);
    GS.level(li + 1);
    L = LV[li]; G = E.parse(L); st = E.init(G);
    hist = []; phase = 'play'; hintsLeft = 3; hintPiece = -1; cursor = -1; parts.length = 0;
    prog.last = li + 1; save();
    stageEl.dataset.theme = L.theme;
    // colours: neighbours differ, seeded per level
    const rr = seeded(311 + li * 97);
    V = G.P.map(() => ({ ci: 0, from: 0, to: 0, t0: 0, shown: null }));
    G.P.forEach((p, i) => {
      const ban = new Set();
      for (const d of [0, 3]) { const j = G.nb[i][d]; if (j >= 0) ban.add(G.P[j].twin >= 0 ? TWIN[G.P[j].twin % 3] : V[j].ci); }
      for (const t of TWIN) ban.add(t);
      let c; let guard = 0;
      do { c = Math.floor(rr() * PAL.length); } while (ban.has(c) && guard++ < 40);
      V[i].ci = p.twin >= 0 ? TWIN[p.twin % 3] : c;
      V[i].to = V[i].from = st.rot[i] * 90;
    });
    const diff = li < 10 ? 'Medium' : li < 24 ? 'Hard' : 'Expert';
    GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL}`, title: L.name, tag: diff });
    if (L.tip) GS.note('Tip:', L.tip); else GS.note();
    ['endSheet', 'failSheet', 'levelSheet'].forEach((id) => { $(id).hidden = true; });
    $('banner').hidden = true;
    layout();
    buildItems();
    drawHud();
    // pieces pop in from the middle outward
    const now = performance.now(), mx = (G.W - 1) / 2, my = (G.H - 1) / 2;
    if (!reduced) for (let i = 0; i < G.n; i++) V[i].intro = { t0: now + 60 + Math.hypot(G.P[i].c - mx, G.P[i].r - my) * 70 };
    SFX.intro();
  }

  function snapshot() { return { st: E.clone(st), hintsLeft }; }

  function tapPiece(i) {
    if (phase !== 'play' || i < 0 || !st.alive[i]) return;
    audio();
    const p = G.P[i], now = performance.now();
    if (p.bolt) { V[i].shake = now; SFX.stuck(); return; }
    const r = E.tap(G, st, i);
    if (!r) return;
    hist.push(snapshot());
    st = r.st;
    if (hintPiece >= 0) { hintPiece = -1; }
    if (r.thawed >= 0) {
      V[i].ice.style.opacity = 0;
      shards(px(i), py(i)); SFX.ice(); V[i].squeeze = now;
    } else {
      for (const [j, dir] of r.turned) { const v = V[j]; v.from = v.shown ?? v.to; v.to += 90 * dir; v.t0 = now; }
      SFX.turn();
      if (r.turned.length > 1) for (const [j] of r.turned) if (j !== i) V[j].squeeze = now;
      drawLocks(false);
      later(ROT_MS - 40, () => drawLocks(true));
    }
    drawUI();
    drawHud();
    release(r.waves);
    const after = ROT_MS + r.waves.length * WAVE_MS + 150;
    if (!E.left(st)) later(after, win);
    else if (st.moves >= L.limit) later(after + 250, fail);
  }

  function release(waves) {
    if (!waves.length) return;
    let k = 0;
    waves.forEach((wave, w) => {
      later(ROT_MS + w * WAVE_MS, () => {
        const now = performance.now();
        for (const i of wave) {
          const v = V[i];
          if (!v.g) continue;
          const a = Math.atan2(py(i) - SH / 2, px(i) - SW / 2);
          v.fly = { t0: now, vx: Math.cos(a) * 1.1 + rnd(-0.3, 0.3), vy: -1.6 + Math.sin(a) * 0.4, rot: rnd(-160, 160) };
          v.g.style.pointerEvents = 'none';
          later(160, () => burst(px(i), py(i), PAL[v.ci][0]));
          flyItem(i, 150);
          SFX.free(Math.min(12, k));
          k++;
        }
        if (w === 0) SFX.whoosh();
        drawLocks(false);
        drawHud();
      });
    });
    const total = waves.reduce((a, w) => a + w.length, 0);
    if (total >= 3 && E.left(st)) later(ROT_MS + 120, () => banner(CHEERS[Math.min(CHEERS.length - 1, total - 3)] + (total >= 4 ? ` ${total} rings!` : '')));
  }

  function rebuild() {
    clearTimers();
    for (let i = 0; i < G.n; i++) { const v = V[i]; v.fly = null; v.intro = null; v.t0 = 0; v.to = v.from = st.rot[i] * 90 + Math.round(((v.to ?? 0) - st.rot[i] * 90) / 360) * 360; }
    layout();
    buildItems();
    drawHud();
  }

  function undo() {
    if (!hist.length || (phase !== 'play' && phase !== 'fail')) return;
    const h = hist.pop();
    st = h.st; hintsLeft = h.hintsLeft; hintPiece = -1; phase = 'play';
    $('failSheet').hidden = true;
    SFX.undo();
    rebuild();
  }

  function askHint() {
    if (phase !== 'play' || hintsLeft <= 0) return;
    audio();
    const r = E.solve(G, st, { width: 500, maxDepth: L.limit - st.moves });
    if (!r || !r.path.length || r.moves > L.limit - st.moves) {
      banner(hist.length ? 'No way out from here. Try Undo or Restart.' : 'Hmm, try turning a ring first.', 2200);
      return;
    }
    GS.hint(); hintsLeft--;
    hintPiece = r.path[0];
    SFX.hint();
    drawUI(); drawHud();
  }

  function win() {
    if (phase !== 'play') return;
    phase = 'won';
    const n = li + 1, moves = st.moves;
    const stars = moves <= L.par ? 3 : moves <= L.par + 1 ? 2 : 1;
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    GS.win(stars, { moves });
    prog.best[n] = Math.min(prog.best[n] || 999, moves);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    save();
    SFX.win(); confetti();
    drawHud();
    later(1150, () => {
      $('endKicker').textContent = `Level ${n} complete`;
      $('endTitle').textContent = n === TOTAL ? 'Ring master!' : stars === 3 ? 'All free!' : stars === 2 ? 'Nicely untangled!' : 'Rings released!';
      const sEl = $('endStars'); sEl.innerHTML = '';
      for (let k = 0; k < 3; k++) {
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/>';
        if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.15 + k * 0.18}s`; later(150 + k * 180, () => SFX.star(k)); }
        sEl.append(s);
      }
      let note = `${moves} move${moves === 1 ? '' : 's'} · par ${L.par}.`;
      if (stars < 3) note += ` Free them all in ${L.par} for 3 stars.`;
      else if (moves < L.par) note += ' Better than par!';
      if (n === TOTAL) note += ' Every ring in the land is free!';
      $('endNote').textContent = note;
      $('bNext').textContent = n === TOTAL ? 'Back to level 1' : 'Next level';
      $('endSheet').hidden = false;
    });
  }

  function fail() {
    if (phase !== 'play' || !E.left(st)) return;
    phase = 'fail';
    GS.fail('out_of_moves');
    SFX.fail();
    for (let i = 0; i < G.n; i++) if (st.alive[i]) V[i].shake = performance.now() + i * 15;
    later(650, () => {
      $('failKicker').textContent = `Level ${li + 1}`;
      $('failNote').textContent = `${E.left(st)} piece${E.left(st) === 1 ? ' is' : 's are'} still clasped. Undo a move, or start fresh. Every level can be cleared in ${L.par} moves.`;
      $('failSheet').hidden = false;
    });
  }

  // ======================= frame =======================
  function frame(now, noLoop) {
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000);
    lastT = now;
    if (G) {
      for (let i = 0; i < G.n; i++) { if (V[i].g) { spinPiece(i, now); placePiece(i, now); } }
      drawParts(dt);
      drawAmbient(dt, now);
      music(now);
    }
    if (!noLoop) requestAnimationFrame(frame);
  }

  // ======================= input =======================
  function pieceAt(e) {
    const r = svg.getBoundingClientRect();
    const x = (e.clientX - r.left) * (SW / r.width), y = (e.clientY - r.top) * (SH / r.height);
    let best = -1, bd = S * 0.55;
    for (let i = 0; i < G.n; i++) {
      if (!st.alive[i]) continue;
      const d = Math.hypot(px(i) - x, py(i) - y);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  svg.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const i = pieceAt(e);
    if (i >= 0) { cursor = -1; tapPiece(i); }
  });
  addEventListener('keydown', (e) => {
    if (!$('endSheet').hidden || !$('levelSheet').hidden || !$('failSheet').hidden) {
      if (e.key === 'Escape') $('levelSheet').hidden = true;
      return;
    }
    const dirs = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };
    if (e.key in dirs) {
      e.preventDefault();
      const d = dirs[e.key];
      if (cursor < 0 || !st.alive[cursor]) { cursor = st.alive.findIndex((a) => a); drawUI(); return; }
      const p = G.P[cursor];
      let best = -1, bs = 1e9;
      for (let i = 0; i < G.n; i++) {
        if (!st.alive[i] || i === cursor) continue;
        const dr = G.P[i].r - p.r, dc = G.P[i].c - p.c;
        const along = dr * UY[d] + dc * UX[d], side = Math.abs(dr * UX[d] - dc * UY[d]);
        if (along <= 0) continue;
        const sc = along + side * 2.2;
        if (sc < bs) { bs = sc; best = i; }
      }
      if (best >= 0) cursor = best;
      drawUI();
    } else if ((e.key === ' ' || e.key === 'Enter') && cursor >= 0) { e.preventDefault(); tapPiece(cursor); }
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
    if (prog.sound) SFX.free(4);
  };
  $('bUndo').onclick = undo;
  $('bRetry').onclick = () => { SFX.undo(); loadLevel(li); };
  $('bHint').onclick = askHint;
  $('bAgain').onclick = () => loadLevel(li);
  $('bNext').onclick = () => loadLevel(li + 1 >= TOTAL ? 0 : li + 1);
  $('bFailUndo').onclick = undo;
  $('bFailRetry').onclick = () => loadLevel(li);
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

  GS.onResize(() => { if (G) layout(); });

  syncSound();
  let start = clamp((prog.last || 1) - 1, 0, TOTAL - 1);
  if (!devAll() && start + 1 > prog.unlocked) start = prog.unlocked - 1;
  loadLevel(start);
  requestAnimationFrame(frame);

  // test hooks
  window.__rl = {
    advance(sec) { for (let k = 0; k < sec * 60; k++) frame(lastT + 1000 / 60, true); },
    tap: tapPiece, undo, loadLevel, hint: askHint,
    get st() { return st; }, get phase() { return phase; }, get L() { return L; }, get G() { return G; },
    /** taps that clear the board from here */
    solution() { const r = E.solve(G, st, { width: 1500 }); return r ? r.path : null; },
  };
})();
