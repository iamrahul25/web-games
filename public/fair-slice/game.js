/* Fair Slice: a knife circles the food. Tap to cut. Make every slice the same size. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const BW = 400, BH = 600, CX = 200, CY = 300, R = 145;
  const KEY = 'fair-slice-v1';
  const TAU = Math.PI * 2, D = Math.PI / 180;

  // ---------- foods ----------
  const FOODS = {
    cake: { name: 'strawberry cake', emoji: '🎂', mode: 'radial', obstacle: 'candle', doily: true },
    pizza: { name: 'pepperoni pizza', emoji: '🍕', mode: 'radial', obstacle: 'pick' },
    roti: { name: 'roti', emoji: '🫓', mode: 'radial', obstacle: 'pick' },
    pie: { name: 'cherry pie', emoji: '🥧', mode: 'radial', obstacle: 'candle' },
    cookie: { name: 'giant cookie', emoji: '🍪', mode: 'radial', obstacle: 'candle' },
    donut: { name: 'glazed donut', emoji: '🍩', mode: 'radial', obstacle: 'pick', hole: 0.33 },
    orange: { name: 'orange', emoji: '🍊', mode: 'radial', obstacle: 'pick' },
    burger: { name: 'burger', emoji: '🍔', mode: 'radial', obstacle: 'pick' },
    heart: { name: 'heart cake', emoji: '💝', mode: 'radial', obstacle: 'candle', doily: true },
    choco: { name: 'chocolate bar', emoji: '🍫', mode: 'parallel', obstacle: 'pick' },
    baguette: { name: 'baguette', emoji: '🥖', mode: 'parallel', obstacle: 'pick' },
    roll: { name: 'Swiss roll', emoji: '🍥', mode: 'parallel', obstacle: 'pick' },
    cheese: { name: 'cheese wedge', emoji: '🧀', mode: 'parallel', obstacle: 'pick' },
    sub: { name: 'sub sandwich', emoji: '🥪', mode: 'parallel', obstacle: 'pick' },
  };

  // ---------- levels: [food, slices, knife speed (deg/s or px/s), features] ----------
  const RAW = [
    ['cake', 2, 60, ''], ['pizza', 3, 70, ''], ['roti', 4, 75, ''], ['cake', 5, 80, ''], ['choco', 2, 110, ''],
    ['pie', 6, 85, ''], ['baguette', 3, 120, ''], ['pizza', 4, 95, 'rev'], ['cookie', 5, 90, 'wave'], ['roll', 4, 130, ''],
    ['cake', 5, 95, 'obs:3'], ['roti', 6, 80, 'spin'], ['donut', 6, 95, 'rev'], ['sub', 5, 130, 'wave'], ['pizza', 8, 85, ''],
    ['cheese', 2, 110, ''], ['orange', 5, 95, 'wave'], ['heart', 4, 85, ''], ['burger', 6, 100, 'rev obs:2'], ['choco', 6, 140, 'acc'],
    ['pizza', 5, 85, 'hub:0.22,0'], ['cake', 7, 90, 'blind'], ['cheese', 3, 120, ''], ['pie', 6, 95, 'spin rev'], ['sub', 4, 140, 'wave'],
    ['donut', 8, 90, 'wave'], ['roti', 5, 85, 'hub:0,0.25'], ['roll', 6, 140, 'blind'], ['cookie', 6, 95, 'spin wave'], ['cake', 9, 85, 'rev'],
    ['sub', 6, 140, 'acc obs:2'], ['heart', 5, 95, 'obs:3'], ['pizza', 6, 90, 'hub:-0.2,0.12 rev'], ['cheese', 4, 130, 'wave'], ['burger', 7, 95, 'blind spin'],
    ['orange', 7, 100, 'wave obs:3'], ['choco', 7, 150, 'blind'], ['cake', 6, 100, 'hub:0.16,-0.16 rev'], ['donut', 10, 85, 'acc'], ['baguette', 6, 150, 'blind wave'],
    ['pie', 8, 95, 'spin wave obs:4'], ['heart', 6, 100, 'wave blind'], ['cheese', 5, 140, 'blind'], ['pizza', 9, 90, 'hub:0.18,0.08 wave'], ['cake', 10, 95, 'spin rev blind wave'],
  ];
  // Difficulty knobs. tol is how far (as a fraction of a fair share) the worst slice may be off and still pass.
  // It eases from 0.40 at level 1 to 0.26 at level 45, and more slices get extra room, since every slice
  // shares two cuts' worth of timing error.
  const SPEED_K = 0.85, TOL_START = 0.4, TOL_END = 0.26, TOL_PER_SLICE = 0.05, TOL_MAX = 0.45;
  const STAR3 = 0.45, STAR2 = 0.75; // fraction of tol needed for 3 and 2 stars
  const LEVELS = RAW.map(([food, n, speed, f], k) => {
    const flags = {};
    for (const tok of f.split(' ').filter(Boolean)) { const [a, b] = tok.split(':'); flags[a] = b === undefined ? true : b; }
    const hub = flags.hub ? flags.hub.split(',').map((v) => +v * R) : [0, 0];
    const t = k / (RAW.length - 1);
    return {
      id: k + 1, food, n, speed: speed * SPEED_K, mode: FOODS[food].mode,
      rev: !!flags.rev, wave: !!flags.wave, acc: !!flags.acc, spin: !!flags.spin, blind: !!flags.blind,
      obs: flags.obs ? +flags.obs : 0, hub, offHub: !!flags.hub,
      tol: Math.min(TOL_MAX, (TOL_START - (TOL_START - TOL_END) * t) * (1 + TOL_PER_SLICE * (n - 2))),
    };
  });
  const TOTAL = LEVELS.length;

  let prog = { unlocked: 1, stars: {}, acc: {}, last: 1, sound: true };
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
      if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.07, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function hiss(dur, freq, vol, q = 1) {
    const a = A(); if (!a) return;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime;
    s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + dur);
  }
  const sfx = {
    cut: () => { hiss(0.12, 2400, 0.25, 0.8); tone(130, 0.12, 'sine', 0.12, 0.02, 70); },
    start: () => hiss(0.25, 5000, 0.06, 0.5),
    win: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.45, 'triangle', 0.07, i * 0.08)),
    ok: () => [523, 659, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.06, i * 0.08)),
    fail: () => [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'sine', 0.07, i * 0.13)),
    clank: () => { tone(1800, 0.25, 'square', 0.03); tone(2600, 0.3, 'triangle', 0.04); },
    tap: () => tone(700, 0.05, 'sine', 0.04),
    pop: (k) => tone(500 + k * 90, 0.08, 'sine', 0.05),
  };

  // ---------- geometry ----------
  function rngOf(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const norm = (a) => ((a % TAU) + TAU) % TAU;
  const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const backOut = (x) => { const c = 1.7; x = Math.min(1, Math.max(0, x)); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  const polar = (f, n = 360) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, r = f(a); return [Math.cos(a) * r, Math.sin(a) * r]; });
  function roundRect(w, h, rad) {
    const pts = [], q = 12, x0 = -w / 2, y0 = -h / 2;
    const corners = [[x0 + w - rad, y0 + rad, -90], [x0 + w - rad, y0 + h - rad, 0], [x0 + rad, y0 + h - rad, 90], [x0 + rad, y0 + rad, 180]];
    for (const [cx, cy, a0] of corners) for (let k = 0; k <= q; k++) { const a = (a0 + (k / q) * 90) * D; pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]); }
    return pts;
  }
  function shapeOf(food) {
    switch (food) {
      case 'cookie': return polar((a) => R * 0.95 * (1 + 0.05 * Math.cos(9 * a)), 540);
      case 'heart': {
        const s = 9.0, pts = [];
        for (let i = 0; i < 400; i++) {
          const t = (i / 400) * TAU;
          pts.push([s * 16 * Math.pow(Math.sin(t), 3), -s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) - 2 * s]);
        }
        return pts;
      }
      case 'choco': return roundRect(320, 150, 10);
      case 'baguette': return roundRect(344, 100, 50);
      case 'roll': return roundRect(316, 122, 40);
      case 'cheese': return [[-168, 78], [168, 78], [168, -86]];
      case 'sub': return polar((a) => 1 / Math.sqrt((Math.cos(a) / 168) ** 2 + (Math.sin(a) / 66) ** 2), 360);
      default: return polar(() => R, 360);
    }
  }
  function pathPoly(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }

  /** Everything needed to measure slices for the current level. */
  function geometry(L) {
    const shape = shapeOf(L.food);
    const g = { shape, ri: (FOODS[L.food].hole || 0) * R };
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    for (const [x, y] of shape) { minx = Math.min(minx, x); maxx = Math.max(maxx, x); miny = Math.min(miny, y); maxy = Math.max(maxy, y); }
    Object.assign(g, { minx, maxx, miny, maxy });
    if (L.mode === 'radial') {
      const NA = 1440, [hx, hy] = L.hub, rt = new Float64Array(NA + 1), cum = new Float64Array(NA + 1);
      for (let i = 0; i <= NA; i++) {
        const a = (i / NA) * TAU, dx = Math.cos(a), dy = Math.sin(a);
        let best = Infinity;
        for (let k = 0; k < shape.length; k++) {
          const [px, py] = shape[k], [qx, qy] = shape[(k + 1) % shape.length];
          const ex = qx - px, ey = qy - py, den = dx * ey - dy * ex;
          if (Math.abs(den) < 1e-9) continue;
          const t = ((px - hx) * ey - (py - hy) * ex) / den, s = ((px - hx) * dy - (py - hy) * dx) / den;
          if (t > 0 && s >= -1e-7 && s <= 1 + 1e-7) best = Math.min(best, t);
        }
        rt[i] = best;
      }
      const da = TAU / NA;
      for (let i = 0; i < NA; i++) { const r = (rt[i] + rt[i + 1]) / 2; cum[i + 1] = cum[i] + 0.5 * (r * r - g.ri * g.ri) * da; }
      g.NA = NA; g.rt = rt; g.cum = cum; g.total = cum[NA];
      g.r = (a) => { const f = (norm(a) / TAU) * NA, i = Math.floor(f); return rt[i] + (rt[Math.min(NA, i + 1)] - rt[i]) * (f - i); };
      g.F = (a) => { const turns = Math.floor(a / TAU), f = ((a - turns * TAU) / TAU) * NA, i = Math.min(NA - 1, Math.floor(f)); return turns * g.total + cum[i] + (cum[i + 1] - cum[i]) * (f - i); };
      g.Finv = (v) => {
        const turns = Math.floor(v / g.total); v -= turns * g.total;
        let lo = 0, hi = NA;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= v) lo = m; else hi = m; }
        return turns * TAU + ((lo + (v - cum[lo]) / Math.max(1e-9, cum[lo + 1] - cum[lo])) / NA) * TAU;
      };
      g.point = (a, k = 1) => { const r = g.ri + (g.r(a) - g.ri) * k; return [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; };
    } else {
      const NX = 1000, cum = new Float64Array(NX + 1), lo = new Float64Array(NX + 1), hi = new Float64Array(NX + 1);
      const span = (x) => {
        let a = Infinity, b = -Infinity;
        for (let k = 0; k < shape.length; k++) {
          const [px, py] = shape[k], [qx, qy] = shape[(k + 1) % shape.length];
          if ((px <= x && qx >= x) || (qx <= x && px >= x)) { const y = qx === px ? Math.min(py, qy) : py + ((x - px) / (qx - px)) * (qy - py); const y2 = qx === px ? Math.max(py, qy) : y; a = Math.min(a, y, y2); b = Math.max(b, y, y2); }
        }
        return a > b ? [0, 0] : [a, b];
      };
      const dx = (maxx - minx) / NX;
      for (let i = 0; i <= NX; i++) { const [a, b] = span(minx + i * dx); lo[i] = a; hi[i] = b; }
      for (let i = 0; i < NX; i++) cum[i + 1] = cum[i] + ((hi[i] - lo[i] + hi[i + 1] - lo[i + 1]) / 2) * dx;
      g.total = cum[NX];
      g.G = (x) => { const f = Math.max(0, Math.min(NX, (x - minx) / dx)), i = Math.min(NX - 1, Math.floor(f)); return cum[i] + (cum[i + 1] - cum[i]) * (f - i); };
      g.Ginv = (v) => { let a = 0, b = NX; while (b - a > 1) { const m = (a + b) >> 1; if (cum[m] <= v) a = m; else b = m; } return minx + (a + (v - cum[a]) / Math.max(1e-9, cum[a + 1] - cum[a])) * dx; };
      g.span = (x) => { const f = Math.max(0, Math.min(NX, (x - minx) / dx)), i = Math.round(f); return [lo[i], hi[i]]; };
    }
    return g;
  }

  // ---------- food art (local coords, centred on the food) ----------
  const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  function coprime(r, n, opts) { const ok = opts.filter((v) => v % n && n % v); return ok[Math.floor(r() * ok.length)] || opts[0]; }
  function inShape(pts, x, y) { let inside = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside; } return inside; }
  function scatter(r, n, test, minD) {
    const out = [];
    for (let tries = 0; out.length < n && tries < 4000; tries++) {
      const x = (r() * 2 - 1) * 200, y = (r() * 2 - 1) * 200;
      if (!test(x, y)) continue;
      if (out.some(([a, b]) => Math.hypot(a - x, b - y) < minD)) continue;
      out.push([x, y]);
    }
    return out;
  }
  function strawberry(c, x, y, s, rot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    c.shadowColor = 'rgba(80,20,10,.3)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
    const g = c.createRadialGradient(-s * 0.35, -s * 0.35, s * 0.1, 0, 0, s);
    g.addColorStop(0, '#ff6b5e'); g.addColorStop(0.6, '#e02a2a'); g.addColorStop(1, '#a3121a');
    c.fillStyle = g; disc(c, 0, 0, s); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = '#ffd86b';
    for (let k = 0; k < 10; k++) { const a = k * 2.4, d = s * (0.45 + (k % 3) * 0.15); ell(c, Math.cos(a) * d, Math.sin(a) * d, 1.2, 0.8, a); c.fill(); }
    c.fillStyle = '#2f8f2f';
    for (let k = 0; k < 5; k++) { c.save(); c.rotate((k / 5) * TAU); ell(c, 0, -s * 0.22, s * 0.12, s * 0.32); c.fill(); c.restore(); }
    c.fillStyle = '#1f6b22'; disc(c, 0, 0, s * 0.12); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -s * 0.42, -s * 0.38, s * 0.22, s * 0.12, -0.7); c.fill();
    c.restore();
  }

  function drawFood(c, L, g) {
    const r = rngOf(L.id * 7919 + 13), n = L.n, shape = g.shape;
    c.lineCap = 'round'; c.lineJoin = 'round';
    const clipShape = () => { pathPoly(c, shape); c.clip(); };
    switch (L.food) {
      case 'cake': case 'heart': {
        const heart = L.food === 'heart';
        const gr = c.createRadialGradient(-40, -50, 10, 0, 0, R * 1.05);
        if (heart) { gr.addColorStop(0, '#ef5d72'); gr.addColorStop(0.7, '#d02c48'); gr.addColorStop(1, '#951a30'); }
        else { gr.addColorStop(0, '#fffdf8'); gr.addColorStop(0.75, '#f7eedd'); gr.addColorStop(1, '#e6d4b4'); }
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        c.save(); clipShape();
        c.strokeStyle = heart ? 'rgba(255,255,255,.08)' : 'rgba(190,160,120,.14)'; c.lineWidth = 1.5;
        for (const rr of [36, 74]) { disc(c, 0, 0, rr); c.stroke(); }
        c.restore();
        // piped cream rosettes along the edge
        const ring = [];
        if (heart) { for (let i = 0; i < shape.length; i += 16) { const [x, y] = shape[i], d = Math.hypot(x, y); ring.push([x - (x / d) * 16, y - (y / d) * 16]); } }
        else { const k = 22; for (let i = 0; i < k; i++) { const a = (i / k) * TAU; ring.push([Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86]); } }
        for (const [x, y] of ring) {
          const s = heart ? 11 : 15;
          c.save(); c.translate(x, y);
          c.shadowColor = 'rgba(120,80,40,.25)'; c.shadowBlur = 5; c.shadowOffsetY = 2;
          const rg = c.createRadialGradient(-s * 0.3, -s * 0.3, 1, 0, 0, s);
          rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, '#efe2cb');
          c.fillStyle = rg; disc(c, 0, 0, s); c.fill(); c.shadowColor = 'transparent';
          c.strokeStyle = 'rgba(185,155,115,.55)'; c.lineWidth = 1.2;
          for (let k = 0; k < 5; k++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 0.7, -s * 0.15, s * 0.6, s * 0.55); c.stroke(); }
          c.restore();
        }
        const cnt = coprime(r, n, heart ? [5, 7] : [7, 8, 9, 11]);
        for (let i = 0; i < cnt; i++) {
          const a = (i / cnt) * TAU - Math.PI / 2 + 0.2, d = heart ? 62 : R * 0.57;
          strawberry(c, Math.cos(a) * d, Math.sin(a) * d + (heart ? 6 : 0), heart ? 13 : 17, r() * TAU);
        }
        break;
      }
      case 'pizza': {
        const gr = c.createRadialGradient(0, 0, R * 0.7, 0, 0, R);
        gr.addColorStop(0, '#f0c27a'); gr.addColorStop(0.6, '#dc9a4e'); gr.addColorStop(1, '#a8652a');
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        for (let k = 0; k < 40; k++) { const a = r() * TAU, d = R * (0.89 + r() * 0.08); c.fillStyle = `rgba(120,60,20,${0.15 + r() * 0.25})`; ell(c, Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 5, 1.5 + r() * 3, a); c.fill(); }
        const sg = c.createRadialGradient(-30, -30, 10, 0, 0, R * 0.86);
        sg.addColorStop(0, '#e2552f'); sg.addColorStop(1, '#a52a1a');
        c.fillStyle = sg; disc(c, 0, 0, R * 0.86); c.fill();
        c.save(); disc(c, 0, 0, R * 0.85); c.clip();
        for (let k = 0; k < 70; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.8; c.fillStyle = `rgba(255,${210 + r() * 30},${110 + r() * 50},${0.6 + r() * 0.3})`; ell(c, Math.cos(a) * d, Math.sin(a) * d, 14 + r() * 18, 10 + r() * 14, r() * 3); c.fill(); }
        for (let k = 0; k < 30; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.8; c.fillStyle = `rgba(190,110,40,${0.25 + r() * 0.25})`; ell(c, Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 4, 2 + r() * 3, 0); c.fill(); }
        c.restore();
        const cnt = coprime(r, n, [7, 9, 10, 11]);
        for (const [x, y] of scatter(r, cnt, (x, y) => Math.hypot(x, y) < R * 0.68, 44)) {
          c.save(); c.translate(x, y);
          c.shadowColor = 'rgba(60,10,0,.35)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
          const pg = c.createRadialGradient(-5, -5, 2, 0, 0, 17);
          pg.addColorStop(0, '#d0452e'); pg.addColorStop(1, '#8a1e12');
          c.fillStyle = pg; disc(c, 0, 0, 17); c.fill(); c.shadowColor = 'transparent';
          c.strokeStyle = 'rgba(90,15,5,.5)'; c.lineWidth = 1.5; disc(c, 0, 0, 15.5); c.stroke();
          c.fillStyle = 'rgba(255,190,150,.45)'; for (let k = 0; k < 6; k++) { disc(c, (r() - 0.5) * 20, (r() - 0.5) * 20, 1.2 + r()); c.fill(); }
          c.restore();
        }
        for (let k = 0; k < 4; k++) {
          const a = r() * TAU, d = r() * R * 0.6;
          c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(r() * TAU);
          const lg = c.createLinearGradient(-12, 0, 12, 0); lg.addColorStop(0, '#2e7d32'); lg.addColorStop(1, '#4caf50');
          c.fillStyle = lg; c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(0, -9, 13, 0); c.quadraticCurveTo(0, 9, -13, 0); c.fill();
          c.strokeStyle = 'rgba(200,255,200,.5)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-11, 0); c.lineTo(11, 0); c.stroke();
          c.restore();
        }
        break;
      }
      case 'roti': {
        const gr = c.createRadialGradient(-20, -30, 10, 0, 0, R);
        gr.addColorStop(0, '#f5dfae'); gr.addColorStop(0.8, '#e6c07f'); gr.addColorStop(1, '#c99a55');
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        c.save(); clipShape();
        for (let k = 0; k < 44; k++) {
          const a = r() * TAU, d = Math.sqrt(r()) * R * 0.92, x = Math.cos(a) * d, y = Math.sin(a) * d, big = 6 + r() * 12;
          for (let j = 0; j < 7; j++) { c.fillStyle = `rgba(${90 + r() * 30},${45 + r() * 20},15,${0.12 + r() * 0.35})`; ell(c, x + (r() - 0.5) * big, y + (r() - 0.5) * big, 1 + r() * big * 0.4, 1 + r() * big * 0.3, r() * 3); c.fill(); }
        }
        for (let k = 0; k < 12; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.85; c.fillStyle = 'rgba(255,245,220,.35)'; ell(c, Math.cos(a) * d, Math.sin(a) * d, 10 + r() * 14, 7 + r() * 8, r() * 3); c.fill(); }
        for (let k = 0; k < 400; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R; c.fillStyle = `rgba(120,70,20,${r() * 0.2})`; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1, 1); }
        c.restore();
        c.strokeStyle = 'rgba(150,95,40,.45)'; c.lineWidth = 3; pathPoly(c, shape); c.stroke();
        break;
      }
      case 'pie': {
        const gr = c.createRadialGradient(0, 0, R * 0.7, 0, 0, R);
        gr.addColorStop(0, '#e9b267'); gr.addColorStop(1, '#b6732f');
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        for (let k = 0; k < 28; k++) {
          const a = (k / 28) * TAU;
          const cg = c.createRadialGradient(Math.cos(a) * (R - 12) - 3, Math.sin(a) * (R - 12) - 3, 1, Math.cos(a) * (R - 12), Math.sin(a) * (R - 12), 12);
          cg.addColorStop(0, '#f6cf8c'); cg.addColorStop(1, '#c98a45');
          c.fillStyle = cg; ell(c, Math.cos(a) * (R - 12), Math.sin(a) * (R - 12), 12, 9, a + Math.PI / 2); c.fill();
        }
        const fg = c.createRadialGradient(-20, -20, 5, 0, 0, R * 0.8);
        fg.addColorStop(0, '#b52838'); fg.addColorStop(1, '#6d0f1c');
        c.fillStyle = fg; disc(c, 0, 0, R * 0.8); c.fill();
        c.save(); disc(c, 0, 0, R * 0.8); c.clip();
        for (let k = 0; k < 40; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.8; c.fillStyle = 'rgba(255,120,130,.35)'; disc(c, Math.cos(a) * d, Math.sin(a) * d, 2 + r() * 3); c.fill(); }
        const cnt = coprime(r, n, [5, 7]);
        for (const rot of [0.785, -0.785]) {
          c.save(); c.rotate(rot);
          for (let k = 0; k < cnt; k++) {
            const x = -R * 0.8 + ((k + 0.5) / cnt) * R * 1.6;
            c.shadowColor = 'rgba(60,10,0,.45)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
            const sg = c.createLinearGradient(x - 9, 0, x + 9, 0); sg.addColorStop(0, '#c98843'); sg.addColorStop(0.5, '#f1c27c'); sg.addColorStop(1, '#c4813c');
            c.fillStyle = sg; c.fillRect(x - 9, -R, 18, R * 2);
          }
          c.restore();
        }
        c.shadowColor = 'transparent';
        c.restore();
        for (let k = 0; k < 60; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.95; c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.4, 1.4); }
        break;
      }
      case 'cookie': {
        const gr = c.createRadialGradient(-30, -30, 10, 0, 0, R);
        gr.addColorStop(0, '#e9b878'); gr.addColorStop(0.7, '#d39a57'); gr.addColorStop(1, '#a96d33');
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        c.save(); clipShape();
        for (let k = 0; k < 600; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R; c.fillStyle = r() < 0.5 ? 'rgba(130,75,25,.25)' : 'rgba(255,230,180,.3)'; c.fillRect(Math.cos(a) * d, Math.sin(a) * d, 1.5, 1.5); }
        c.strokeStyle = 'rgba(140,85,35,.45)'; c.lineWidth = 1.4;
        for (let k = 0; k < 9; k++) { let x = (r() - 0.5) * R * 1.4, y = (r() - 0.5) * R * 1.4; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 30; c.lineTo(x, y); } c.stroke(); }
        c.restore();
        for (const [x, y] of scatter(r, coprime(r, n, [13, 14, 17]), (x, y) => Math.hypot(x, y) < R * 0.8, 30)) {
          c.save(); c.translate(x, y); c.rotate(r() * TAU);
          c.shadowColor = 'rgba(40,15,0,.4)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
          c.fillStyle = '#3e2114'; c.beginPath();
          const k = 6; for (let j = 0; j < k; j++) { const a = (j / k) * TAU, d = 8 + r() * 6; j ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill();
          c.shadowColor = 'transparent'; c.fillStyle = 'rgba(255,255,255,.2)'; ell(c, -3, -3, 4, 2, -0.5); c.fill();
          c.restore();
        }
        break;
      }
      case 'donut': {
        const ri = g.ri;
        const gr = c.createRadialGradient(0, 0, ri, 0, 0, R);
        gr.addColorStop(0, '#b97236'); gr.addColorStop(0.3, '#e7ad69'); gr.addColorStop(0.8, '#d9964f'); gr.addColorStop(1, '#a8652a');
        c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.arc(0, 0, ri, 0, TAU, true); c.fill();
        c.beginPath();
        for (let i = 0; i <= 120; i++) { const a = (i / 120) * TAU, d = R * (0.85 + 0.04 * Math.sin(a * 7) + 0.02 * Math.sin(a * 13)); i ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
        for (let i = 120; i >= 0; i--) { const a = (i / 120) * TAU, d = ri * 1.18 + 4 * Math.sin(a * 6); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); }
        c.closePath();
        const ig = c.createRadialGradient(-30, -40, 10, 0, 0, R);
        ig.addColorStop(0, '#ffc2d8'); ig.addColorStop(0.6, '#f487ad'); ig.addColorStop(1, '#d9578a');
        c.shadowColor = 'rgba(120,40,60,.35)'; c.shadowBlur = 6; c.shadowOffsetY = 3;
        c.fillStyle = ig; c.fill(); c.shadowColor = 'transparent';
        const cols = ['#ffffff', '#ffd54f', '#4fc3f7', '#81c784', '#ba68c8', '#ff8a65'];
        for (let k = 0; k < 90; k++) {
          const a = r() * TAU, d = ri * 1.3 + r() * (R * 0.8 - ri * 1.3);
          c.save(); c.translate(Math.cos(a) * d, Math.sin(a) * d); c.rotate(r() * TAU);
          c.fillStyle = cols[k % cols.length]; c.beginPath(); c.roundRect(-4, -1.3, 8, 2.6, 1.3); c.fill(); c.restore();
        }
        c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, -R * 0.45, -R * 0.45, 26, 10, -0.8); c.fill();
        break;
      }
      case 'orange': {
        const gr = c.createRadialGradient(-30, -30, 10, 0, 0, R);
        gr.addColorStop(0, '#ffb547'); gr.addColorStop(0.85, '#f28c13'); gr.addColorStop(1, '#c96a08');
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        c.fillStyle = '#fff3dc'; disc(c, 0, 0, R * 0.9); c.fill();
        const segs = coprime(r, n, [9, 10, 11, 12, 13]);
        for (let k = 0; k < segs; k++) {
          const a0 = (k / segs) * TAU + 0.035, a1 = ((k + 1) / segs) * TAU - 0.035;
          c.beginPath(); c.moveTo(Math.cos((a0 + a1) / 2) * R * 0.1, Math.sin((a0 + a1) / 2) * R * 0.1);
          c.arc(0, 0, R * 0.85, a0, a1); c.closePath();
          const sg = c.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 0.85);
          sg.addColorStop(0, '#ffcf6a'); sg.addColorStop(1, '#ff9a1f');
          c.fillStyle = sg; c.fill();
          c.save(); c.clip();
          c.strokeStyle = 'rgba(255,240,190,.55)'; c.lineWidth = 2.2;
          for (let j = 0; j < 14; j++) { const a = a0 + r() * (a1 - a0), d = R * (0.2 + r() * 0.6); c.beginPath(); c.moveTo(Math.cos(a) * d, Math.sin(a) * d); c.lineTo(Math.cos(a) * (d + 10), Math.sin(a) * (d + 10)); c.stroke(); }
          c.restore();
        }
        c.fillStyle = '#fff6e5'; disc(c, 0, 0, R * 0.09); c.fill();
        c.fillStyle = 'rgba(255,255,255,.3)'; ell(c, -R * 0.4, -R * 0.45, 30, 12, -0.7); c.fill();
        break;
      }
      case 'burger': {
        c.fillStyle = '#5fae3a';
        c.beginPath(); for (let i = 0; i <= 160; i++) { const a = (i / 160) * TAU, d = R * (0.97 + 0.03 * Math.sin(a * 23)); i ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill();
        c.save(); c.rotate(0.35); c.fillStyle = '#f7c531'; c.fillRect(-R * 0.69, -R * 0.69, R * 1.38, R * 1.38); c.restore();
        c.save(); c.rotate(0.35); c.fillStyle = 'rgba(255,240,170,.5)'; c.fillRect(-R * 0.69, -R * 0.69, R * 1.38, 4); c.restore();
        const bg = c.createRadialGradient(-40, -45, 10, 0, 0, R * 0.9);
        bg.addColorStop(0, '#f2b465'); bg.addColorStop(0.55, '#d98a3a'); bg.addColorStop(1, '#9c5320');
        c.shadowColor = 'rgba(80,30,5,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
        c.fillStyle = bg; disc(c, 0, 0, R * 0.9); c.fill(); c.shadowColor = 'transparent';
        for (const [x, y] of scatter(r, 50, (x, y) => Math.hypot(x, y) < R * 0.8, 16)) {
          c.save(); c.translate(x, y); c.rotate(r() * TAU);
          c.fillStyle = 'rgba(90,40,10,.35)'; ell(c, 1, 1.5, 4.2, 2.3); c.fill();
          c.fillStyle = '#fff4d8'; ell(c, 0, 0, 4.2, 2.3); c.fill(); c.restore();
        }
        c.fillStyle = 'rgba(255,255,255,.28)'; ell(c, -R * 0.35, -R * 0.42, 40, 16, -0.6); c.fill();
        break;
      }
      case 'choco': {
        pathPoly(c, shape); c.fillStyle = '#3d2012'; c.fill();
        const cols = 11, rows = 4, w = 320 / cols, h = 150 / rows;
        c.save(); clipShape();
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const x = -160 + i * w, y = -75 + j * h;
          const sg = c.createLinearGradient(x, y, x + w, y + h); sg.addColorStop(0, '#7a4528'); sg.addColorStop(1, '#4e2915');
          c.fillStyle = sg; c.beginPath(); c.roundRect(x + 2.5, y + 2.5, w - 5, h - 5, 3); c.fill();
          c.fillStyle = 'rgba(255,220,190,.16)'; c.fillRect(x + 4, y + 4, w - 8, 2.5);
          c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x + 4, y + h - 6, w - 8, 2.5);
        }
        c.restore();
        break;
      }
      case 'baguette': case 'roll': case 'sub': {
        const roll = L.food === 'roll', sub = L.food === 'sub';
        const gr = c.createLinearGradient(0, g.miny, 0, g.maxy);
        if (roll) { gr.addColorStop(0, '#e6a865'); gr.addColorStop(0.5, '#cf8a45'); gr.addColorStop(1, '#9f5f28'); }
        else { gr.addColorStop(0, '#f3c27a'); gr.addColorStop(0.45, '#dc9748'); gr.addColorStop(1, '#a8621f'); }
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        c.save(); clipShape();
        if (L.food === 'baguette') {
          for (let k = 0; k < 6; k++) {
            const x = -135 + k * 54 + (r() - 0.5) * 8;
            c.save(); c.translate(x, 0); c.rotate(-0.55);
            c.fillStyle = '#f6dfaa'; ell(c, 0, 0, 30, 8); c.fill();
            c.strokeStyle = 'rgba(140,70,20,.6)'; c.lineWidth = 2; ell(c, 0, -1, 30, 8); c.stroke();
            c.restore();
          }
          for (let k = 0; k < 200; k++) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect((r() - 0.5) * 340, (r() - 0.5) * 100, 1.2, 1.2); }
        } else if (roll) {
          c.strokeStyle = 'rgba(255,245,230,.85)'; c.lineWidth = 7;
          for (let k = 0; k < 5; k++) { const x = -200 + k * 90; c.beginPath(); c.moveTo(x, 70); c.bezierCurveTo(x + 40, 20, x + 30, -20, x + 80, -70); c.stroke(); }
          for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; c.fillRect((r() - 0.5) * 320, (r() - 0.5) * 125, 1.3, 1.3); }
          for (const [x, y] of [[-110, -8], [-30, 20], [50, -15], [118, 12]]) strawberry(c, x, y, 13, r() * TAU);
        } else {
          c.fillStyle = '#7cc04b';
          c.beginPath(); for (let x = -170; x <= 170; x += 4) c.lineTo(x, -4 + Math.sin(x * 0.25) * 6); for (let x = 170; x >= -170; x -= 4) c.lineTo(x, 12 + Math.sin(x * 0.2 + 1) * 5); c.fill();
          for (let k = 0; k < 7; k++) { const x = -135 + k * 45; c.fillStyle = '#e2412d'; c.beginPath(); c.arc(x, 4, 15, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,200,150,.5)'; disc(c, x - 5, -3, 2); c.fill(); disc(c, x + 5, -3, 2); c.fill(); }
          c.fillStyle = '#f6c63c'; for (let k = 0; k < 6; k++) { const x = -120 + k * 48; c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 16, 24); c.lineTo(x + 32, 8); c.fill(); }
          const tg = c.createLinearGradient(0, -66, 0, -6); tg.addColorStop(0, '#f6c784'); tg.addColorStop(1, '#d48b3c');
          c.fillStyle = tg; c.beginPath(); for (let x = -170; x <= 170; x += 4) c.lineTo(x, -6 + Math.sin(x * 0.25) * 3); c.lineTo(170, -80); c.lineTo(-170, -80); c.fill();
          for (let k = 0; k < 40; k++) { c.fillStyle = '#fff4d8'; ell(c, (r() - 0.5) * 300, -20 - r() * 40, 3.2, 1.8, r() * 3); c.fill(); }
        }
        c.fillStyle = 'rgba(255,255,255,.22)'; ell(c, 0, g.miny + (g.maxy - g.miny) * 0.25, (g.maxx - g.minx) * 0.38, 8); c.fill();
        c.restore();
        void sub;
        break;
      }
      case 'cheese': {
        const gr = c.createLinearGradient(-160, 80, 160, -80);
        gr.addColorStop(0, '#ffe07a'); gr.addColorStop(1, '#f2b631');
        pathPoly(c, shape); c.fillStyle = gr; c.fill();
        c.save(); clipShape();
        for (const [x, y] of scatter(r, 14, (x, y) => inShape(shape, x, y) && inShape(shape, x - 16, y + 14) && inShape(shape, x + 14, y - 14) && y < 66, 34)) {
          const s = 6 + r() * 10;
          const hg = c.createRadialGradient(x - s * 0.3, y - s * 0.3, 1, x, y, s);
          hg.addColorStop(0, '#c98a12'); hg.addColorStop(1, '#eaa823');
          c.fillStyle = hg; ell(c, x, y, s, s * 0.85, r()); c.fill();
          c.strokeStyle = 'rgba(255,250,200,.6)'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x, y, s, s * 0.85, 0, 0.2, 1.8); c.stroke();
        }
        c.restore();
        c.strokeStyle = '#e59a17'; c.lineWidth = 6; c.beginPath(); c.moveTo(-168, 78); c.lineTo(168, -86); c.stroke();
        break;
      }
    }
  }

  function drawPlate(c, L, g) {
    if (L.mode === 'radial') {
      const pr = Math.max(...g.shape.map(([x, y]) => Math.hypot(x, y))) + 20;
      c.save();
      c.shadowColor = 'rgba(90,60,30,.28)'; c.shadowBlur = 24; c.shadowOffsetY = 12;
      const pg = c.createRadialGradient(-pr * 0.3, -pr * 0.4, 10, 0, 0, pr);
      pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.8, '#f3ece1'); pg.addColorStop(1, '#ddd2c2');
      c.fillStyle = pg; disc(c, 0, 0, pr); c.fill();
      c.restore();
      c.strokeStyle = 'rgba(180,160,130,.35)'; c.lineWidth = 1.5; disc(c, 0, 0, pr - 10); c.stroke();
      if (FOODS[L.food].doily) {
        c.fillStyle = '#fffdfa';
        c.beginPath(); for (let i = 0; i <= 240; i++) { const a = (i / 240) * TAU, d = pr - 14 + 3 * Math.cos(a * 48); i ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); } c.fill();
        c.fillStyle = 'rgba(200,185,160,.25)'; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; disc(c, Math.cos(a) * (pr - 20), Math.sin(a) * (pr - 20), 1.6); c.fill(); }
      }
    } else {
      const w = g.maxx - g.minx + 44, h = g.maxy - g.miny + 70;
      c.save();
      c.shadowColor = 'rgba(90,60,30,.3)'; c.shadowBlur = 22; c.shadowOffsetY = 12;
      const wg = c.createLinearGradient(0, -h / 2, 0, h / 2); wg.addColorStop(0, '#d6a66d'); wg.addColorStop(1, '#b07a43');
      c.fillStyle = wg; c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 18); c.fill();
      c.restore();
      c.save(); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 18); c.clip();
      const r = rngOf(99);
      for (let k = 0; k < 40; k++) { const y0 = -h / 2 + r() * h; c.strokeStyle = r() < 0.5 ? 'rgba(120,70,30,.16)' : 'rgba(255,230,190,.14)'; c.lineWidth = 0.8 + r() * 2; c.beginPath(); for (let x = -w / 2; x <= w / 2; x += 8) { const y = y0 + Math.sin(x * 0.02 + k) * 4; x === -w / 2 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
      c.restore();
      c.strokeStyle = 'rgba(255,240,210,.35)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 16); c.stroke();
    }
  }

  function drawObstacle(c, o, hit) {
    c.save(); c.translate(o.x, o.y);
    if (o.kind === 'candle') {
      c.shadowColor = 'rgba(60,30,10,.35)'; c.shadowBlur = 5; c.shadowOffsetY = 3;
      const cg = c.createRadialGradient(-2, -2, 1, 0, 0, 9);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(1, o.color);
      c.fillStyle = cg; disc(c, 0, 0, 9); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = 'rgba(70,40,30,.55)'; c.lineWidth = 1.2; disc(c, 0, 0, 9); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, 5, 0.3, 2.2); c.stroke();
      const fl = c.createRadialGradient(0, 0, 0, 0, 0, 7);
      fl.addColorStop(0, 'rgba(255,230,140,.95)'); fl.addColorStop(0.5, 'rgba(255,170,40,.5)'); fl.addColorStop(1, 'rgba(255,150,0,0)');
      c.fillStyle = fl; disc(c, 0, 0, 7); c.fill();
      c.fillStyle = '#fff6c8'; disc(c, 0, 0, 2.5); c.fill();
    } else {
      c.shadowColor = 'rgba(60,30,10,.35)'; c.shadowBlur = 4; c.shadowOffsetY = 2;
      c.fillStyle = o.color; c.beginPath();
      for (let k = 0; k < 24; k++) { const a = (k / 24) * TAU, d = k % 2 ? 6 : 9; k ? c.lineTo(Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
      c.closePath(); c.fill(); c.shadowColor = 'transparent';
      c.fillStyle = '#e8cf9e'; disc(c, 0, 0, 3); c.fill();
    }
    if (hit) { c.strokeStyle = '#e0302a'; c.lineWidth = 3; disc(c, 0, 0, 15 + Math.sin(performance.now() / 80) * 2); c.stroke(); }
    c.restore();
  }

  function drawKnife(c, x, y, ang) {
    c.save(); c.translate(x, y); c.rotate(ang + Math.PI); c.scale(0.8, 0.8);
    c.shadowColor = 'rgba(60,35,15,.32)'; c.shadowBlur = 10; c.shadowOffsetX = 4; c.shadowOffsetY = 7;
    const bg = c.createLinearGradient(0, -7, 0, 9);
    bg.addColorStop(0, '#fbfcfd'); bg.addColorStop(0.45, '#cfd5db'); bg.addColorStop(0.55, '#a9b1ba'); bg.addColorStop(1, '#e9edf1');
    c.fillStyle = bg; c.beginPath(); c.moveTo(0, 0); c.lineTo(104, -7); c.lineTo(104, 9); c.quadraticCurveTo(40, 9, 0, 0); c.fill();
    const hg = c.createLinearGradient(0, -9, 0, 10);
    hg.addColorStop(0, '#9b5a2d'); hg.addColorStop(0.5, '#6e3817'); hg.addColorStop(1, '#4e250e');
    c.fillStyle = hg; c.beginPath(); c.roundRect(110, -9, 62, 19, 6); c.fill();
    c.shadowColor = 'transparent';
    c.fillStyle = '#8f98a2'; c.fillRect(103, -8, 8, 18);
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1; c.beginPath(); c.moveTo(6, 0.6); c.quadraticCurveTo(44, 7.6, 102, 7.6); c.stroke();
    c.strokeStyle = 'rgba(80,90,100,.35)'; c.beginPath(); c.moveTo(4, -0.5); c.lineTo(103, -6.5); c.stroke();
    c.fillStyle = '#efe7da'; for (const rx of [126, 156]) { disc(c, rx, 0.5, 3); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(114, -6, 54, 3);
    c.restore();
  }

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let L = null, G = null, sprite = null, plate = null;
  let state = 'ready', cuts = [], obstacles = [], rot = 0, theta = -Math.PI / 2, kx = 0, dir = 1, kt = 0;
  let plunge = -1, pieces = null, sepT0 = 0, hitObs = null, hintOn = false, scale = 1, dpr = 1, lastCut = 0, endTimer = 0, solTheta = 0;

  function fit() {
    const r = $('stage').getBoundingClientRect();
    scale = Math.min(r.width / BW, r.height / BH);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    view.style.width = Math.floor(BW * scale) + 'px'; view.style.height = Math.floor(BH * scale) + 'px';
    view.width = Math.round(BW * scale * dpr); view.height = Math.round(BH * scale * dpr);
    if (L) buildSprites();
  }
  window.addEventListener('resize', fit);
  GS.onResize(() => { if (L) fit(); });

  function buildSprites() {
    const k = scale * dpr, pad = 30;
    const mk = (draw) => {
      const ext = L.mode === 'radial' ? Math.max(...G.shape.map(([x, y]) => Math.hypot(x, y))) + 60 : 0;
      const x0 = L.mode === 'radial' ? -ext : G.minx - pad - 30, y0 = L.mode === 'radial' ? -ext : G.miny - pad - 40;
      const w = L.mode === 'radial' ? ext * 2 : G.maxx - G.minx + 2 * pad + 60, h = L.mode === 'radial' ? ext * 2 : G.maxy - G.miny + 2 * pad + 80;
      const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
      const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
      draw(c);
      return { cv, x0, y0, w, h };
    };
    sprite = mk((c) => drawFood(c, L, G));
    plate = mk((c) => drawPlate(c, L, G));
  }

  function load(id) {
    L = LEVELS[id - 1];
    GS.level(id);
    G = geometry(L);
    clearTimeout(endTimer);
    cuts = []; pieces = null; hitObs = null; plunge = -1; rot = 0; dir = 1; kt = 0; hintOn = false;
    theta = -Math.PI / 2 - 0.9; kx = G ? G.minx + 10 : 0;
    // obstacles sit in the middle of fair slices, so a fair cut always exists
    const r = rngOf(L.id * 31337);
    obstacles = [];
    const kind = FOODS[L.food].obstacle;
    const colors = kind === 'candle' ? ['#ec4899', '#3b82f6', '#f59e0b', '#10b981'] : ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];
    if (L.mode === 'radial') {
      solTheta = r() * TAU;
      const base = G.F(solTheta), idx = [...Array(L.n).keys()].sort(() => r() - 0.5).slice(0, L.obs);
      for (const j of idx) {
        const m = G.Finv(base + ((j + 0.5) / L.n) * G.total);
        const [x, y] = G.point(m, 0.62);
        obstacles.push({ x, y, r: 9, kind, color: colors[obstacles.length % 4] });
      }
    } else {
      const idx = [...Array(L.n).keys()].sort(() => r() - 0.5).slice(0, L.obs);
      for (const j of idx) {
        const x = G.Ginv(((j + 0.5) / L.n) * G.total), [a, b] = G.span(x);
        obstacles.push({ x, y: (a + b) / 2 + (r() - 0.5) * (b - a) * 0.3, r: 9, kind, color: colors[obstacles.length % 4] });
      }
    }
    state = 'ready';
    prog.last = id; save();
    fit();
    ui();
    showReady();
  }

  const cutsNeeded = () => (L.mode === 'radial' ? L.n : L.n - 1);
  const pctTol = () => (L.tol * 100) / L.n;

  const FEATURES = [
    ['rev', 'Knife reverses', 'The knife turns around after every cut.'],
    ['wave', 'Knife speeds up and slows down', 'The knife changes speed as it goes. Time your taps.'],
    ['acc', 'Knife gets faster', 'Every cut makes the knife faster.'],
    ['spin', 'Spinning plate', 'The knife stays still and the plate turns instead.'],
    ['blind', 'Cuts disappear', 'Your cut lines vanish a moment after you make them. Remember where they were.'],
    ['obs', 'Don\'t cut the toppings', 'Cutting through a candle or a pick ruins the dish.'],
    ['offHub', 'Off-centre cuts', 'All cuts meet at the silver pin, not the centre, so equal slices need unequal angles.'],
  ];
  function showReady() {
    const f = FOODS[L.food], prev = LEVELS.slice(0, L.id - 1);
    $('rKicker').textContent = `Level ${L.id} of ${TOTAL}`;
    $('rTitle').textContent = `${f.emoji} Cut the ${f.name} into ${L.n}`;
    GS.head({ eyebrow: `Level ${L.id} of ${TOTAL} · ${L.n} slices`, title: f.name.charAt(0).toUpperCase() + f.name.slice(1), tag: GS.diff(L.id - 1, TOTAL) });
    let text = L.mode === 'radial'
      ? 'The knife circles the plate. Tap to cut from the edge to the middle.'
      : 'The knife slides along the board. Tap to cut straight down.';
    if (L.food === 'cheese' && !prev.some((p) => p.food === 'cheese')) text = 'The wedge gets thicker to the right, so equal pieces are not equally wide.';
    const fresh = FEATURES.filter(([k]) => L[k] && !prev.some((p) => p[k]));
    if (fresh.length) text = fresh.map((x) => x[2]).join(' ');
    $('rText').textContent = text;
    const facts = [[`${cutsNeeded()} cut${cutsNeeded() > 1 ? 's' : ''}`, false], [`Each ${(100 / L.n).toFixed(1).replace('.0', '')}% ± ${pctTol().toFixed(1)}%`, false]];
    for (const [k, label] of FEATURES) if (L[k]) facts.push([label, fresh.some((x) => x[0] === k)]);
    $('rFacts').innerHTML = facts.map(([t, n]) => `<li class="${n ? 'new' : ''}">${n ? 'New: ' : ''}${t}</li>`).join('');
    $('ready').hidden = false;
    // phones show the rule here, so the start card can stay a slim strip under the food
    $('foot').textContent = matchMedia('(max-width: 480px)').matches ? text : 'Tap to start';
  }

  function dots() {
    const n = cutsNeeded();
    $('dots').innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < cuts.length ? 'used' : ''}"></i>`).join('');
  }
  function ui() {
    dots();
    $('lvl').textContent = L.id;
    $('slices').textContent = L.n;
    $('best').textContent = prog.acc[L.id] ? prog.acc[L.id].toFixed(1) + '%' : '–';
    $('bHint').setAttribute('aria-pressed', String(hintOn));
    $('bHint').disabled = state !== 'play' && state !== 'ready';
  }

  // ---------- knife ----------
  function knifeAngle() { return L.spin ? -Math.PI / 2 - rot : theta; }
  function speedNow() {
    let v = L.speed;
    if (L.wave) v *= 1 + 0.5 * Math.sin((kt * TAU) / 2.6);
    if (L.acc) v *= 1 + 0.12 * cuts.length;
    return v * dir;
  }
  function step(dt) {
    kt += dt;
    const v = speedNow();
    if (L.mode === 'radial') { if (L.spin) rot += v * D * dt; else theta += v * D * dt; }
    else {
      kx += v * dt;
      const lo = G.minx + 3, hi = G.maxx - 3;
      if (kx > hi) { kx = hi - (kx - hi); dir = -Math.abs(dir); } else if (kx < lo) { kx = lo + (lo - kx); dir = Math.abs(dir); }
    }
  }

  function cut(at) {
    if (state !== 'play') return;
    const now = performance.now();
    if (now - lastCut < 120) return;
    lastCut = now;
    A(); sfx.cut();
    plunge = now;
    if (L.mode === 'radial') {
      const a = norm(at === undefined ? knifeAngle() : at), [hx, hy] = L.hub, dx = Math.cos(a), dy = Math.sin(a), len = G.r(a);
      for (const o of obstacles) {
        const t = (o.x - hx) * dx + (o.y - hy) * dy, perp = Math.abs((o.x - hx) * dy - (o.y - hy) * dx);
        if (t > -o.r && t < len + o.r && perp < o.r - 1) { cuts.push({ v: a, t0: now }); return hit(o); }
      }
      cuts.push({ v: a, t0: now });
    } else {
      const x = at === undefined ? kx : at;
      for (const o of obstacles) if (Math.abs(o.x - x) < o.r - 1) { cuts.push({ v: x, t0: now }); return hit(o); }
      cuts.push({ v: x, t0: now });
    }
    if (L.rev) dir = -dir;
    dots();
    if (cuts.length >= cutsNeeded()) finish();
  }

  function hit(o) {
    state = 'hit'; hitObs = o;
    sfx.clank(); setTimeout(sfx.fail, 250);
    if (navigator.vibrate) navigator.vibrate([40, 40, 80]);
    const st = $('stage'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake');
    $('foot').textContent = o.kind === 'candle' ? 'You cut through a candle!' : 'You cut through a pick!';
    ui();
    endTimer = setTimeout(() => showEnd(false, 0, o.kind === 'candle' ? 'Ouch, the candle!' : 'Ouch, the pick!', `The ${o.kind === 'candle' ? 'candles' : 'picks'} sit in the middle of fair slices. Plan your first cut so every cut misses them.`), 1100);
  }

  function computePieces() {
    const vs = cuts.map((c) => c.v).sort((a, b) => a - b);
    const out = [];
    if (L.mode === 'radial') {
      for (let i = 0; i < vs.length; i++) {
        const a = vs[i], b = i + 1 < vs.length ? vs[i + 1] : vs[0] + TAU;
        out.push({ a, b, frac: (G.F(b) - G.F(a)) / G.total });
      }
    } else {
      const xs = [G.minx, ...vs, G.maxx];
      for (let i = 0; i + 1 < xs.length; i++) out.push({ a: xs[i], b: xs[i + 1], frac: (G.G(xs[i + 1]) - G.G(xs[i])) / G.total });
    }
    for (const p of out) p.err = Math.abs(p.frac * L.n - 1);
    return out;
  }

  function finish() {
    state = 'split';
    pieces = computePieces();
    const worst = Math.max(...pieces.map((p) => p.err));
    const ok = worst <= L.tol;
    if (!ok) GS.fail('unfair');
    const acc = Math.max(0, 100 - worst * 100);
    let stars = ok ? (worst <= L.tol * STAR3 ? 3 : worst <= L.tol * STAR2 ? 2 : 1) : 0;
    if (hintOn && stars) stars = 1;
    setTimeout(() => { sepT0 = performance.now(); pieces.forEach((_, k) => setTimeout(() => sfx.pop(k), 350 + k * 70)); }, 380);
    if (ok) {
      prog.stars[L.id] = Math.max(prog.stars[L.id] || 0, stars);
      GS.win(stars);
      prog.acc[L.id] = Math.max(prog.acc[L.id] || 0, Math.round(acc * 10) / 10);
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, L.id + 1));
      save();
    }
    const bad = pieces.reduce((m, p) => (p.err > m.err ? p : m), pieces[0]);
    const fair = 100 / L.n;
    const note = ok
      ? (stars === 3 ? `Every slice within ${(worst * fair).toFixed(1)}% of a fair share.` : hintOn ? 'Guides on: play without them for 3 stars.' : `The worst slice was off by ${(worst * fair).toFixed(1)}%. Within ${(L.tol * STAR3 * fair).toFixed(1)}% earns 3 stars.`)
      : `One slice is ${(bad.frac * 100).toFixed(1)}% but a fair share is ${fair.toFixed(1)}%. Each slice must be within ${pctTol().toFixed(1)}%.`;
    const title = !ok ? (bad.frac > 1 / L.n ? 'Someone got too much!' : 'Not quite fair') : stars === 3 ? (worst < 0.02 ? 'Perfectly fair!' : 'Great slicing!') : stars === 2 ? 'Nicely done' : 'Fair enough';
    $('foot').textContent = ok ? 'Fair shares for everyone!' : 'Uneven slices. Try again!';
    ui();
    endTimer = setTimeout(() => { ok ? (stars === 3 ? sfx.win() : sfx.ok()) : sfx.fail(); showEnd(ok, stars, title, note, acc); }, 1500);
  }

  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#f5b014' : '#eadfce'}" stroke="${on ? '#c98a00' : '#d9cbb6'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
  function showEnd(ok, stars, title, note, acc = 0) {
    state = 'result';
    $('endTitle').textContent = title;
    $('endStars').innerHTML = [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.1 + k * 0.15}s" `)).join('');
    $('endNote').textContent = note;
    $('endAcc').textContent = acc ? acc.toFixed(1) + '%' : '–';
    $('endBar').style.width = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => { $('endBar').style.width = Math.max(0, (acc - 60) * 2.5) + '%'; }));
    $('bNext').textContent = ok ? (L.id === TOTAL ? 'All levels' : 'Next level') : 'Levels';
    $('bNext').onclick = () => { $('endSheet').hidden = true; if (ok && L.id < TOTAL) load(L.id + 1); else openLevels(); };
    $('endSheet').hidden = false;
    ui();
  }

  // ---------- render ----------
  function piecePath(c, p) {
    c.beginPath();
    if (L.mode === 'radial') {
      const steps = Math.max(4, Math.ceil(((p.b - p.a) / D) * 1.5));
      if (G.ri) {
        for (let i = 0; i <= steps; i++) { const [x, y] = G.point(p.a + ((p.b - p.a) * i) / steps, 1); i ? c.lineTo(x, y) : c.moveTo(x, y); }
        for (let i = steps; i >= 0; i--) { const [x, y] = G.point(p.a + ((p.b - p.a) * i) / steps, 0); c.lineTo(x, y); }
      } else {
        c.moveTo(L.hub[0], L.hub[1]);
        for (let i = 0; i <= steps; i++) { const [x, y] = G.point(p.a + ((p.b - p.a) * i) / steps, 1); c.lineTo(x, y); }
      }
    } else c.rect(p.a, G.miny - 40, p.b - p.a, G.maxy - G.miny + 80);
    c.closePath();
  }
  function pieceOffset(p, i, k) {
    if (L.mode === 'radial') { const m = (p.a + p.b) / 2, d = 14 * k; return [Math.cos(m) * d, Math.sin(m) * d]; }
    return [(i - (pieces.length - 1) / 2) * 16 * k, 0];
  }
  function labelPos(p, i, k) {
    const [ox, oy] = pieceOffset(p, i, k);
    if (L.mode === 'radial') { const m = (p.a + p.b) / 2, [x, y] = G.point(m, G.ri ? 0.5 : 0.6); return [x + ox, y + oy]; }
    const m = (p.a + p.b) / 2, [a, b] = G.span(m);
    return [m + ox, (a + b) / 2 + oy + (pieces.length > 5 && i % 2 ? 26 : 0) - (pieces.length > 5 ? 13 : 0)];
  }
  function drawLabel(x, y, p, k) {
    if (k <= 0) return;
    const good = p.err <= L.tol;
    const txt = (p.frac * 100).toFixed(1) + '%';
    ctx.save(); ctx.translate(x, y); ctx.scale(backOut(k), backOut(k));
    const fs = L.n >= 8 ? 12 : L.n >= 6 ? 14 : 17;
    ctx.font = `600 ${fs}px Fredoka, Inter, sans-serif`;
    const w = ctx.measureText(txt).width + fs * 0.9, h = fs * 1.7;
    ctx.shadowColor = 'rgba(40,20,5,.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
    ctx.fillStyle = good ? '#3a2316' : '#fffaf3';
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    if (!good) { ctx.strokeStyle = '#e0452c'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = good ? '#fff' : '#d33a22'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(txt, 0, 1);
    ctx.restore();
  }

  function cutLine(c, v, prog, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha = alpha;
    pathPoly(c, G.shape); c.clip();
    let x0, y0, x1, y1;
    if (L.mode === 'radial') { [x0, y0] = G.point(v, 1); [x1, y1] = G.point(v, 0); }
    else { x0 = x1 = v; y0 = G.miny - 2; y1 = G.maxy + 2; }
    x1 = x0 + (x1 - x0) * prog; y1 = y0 + (y1 - y0) * prog;
    c.lineCap = 'round';
    c.strokeStyle = 'rgba(255,250,240,.75)'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = '#5b3a24'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.restore();
  }

  function guides(c) {
    let set = [];
    if (L.mode === 'radial') {
      const base = cuts.length ? cuts[0].v : obstacles.length ? solTheta : null;
      if (base !== null) for (let k = 0; k < L.n; k++) set.push(G.Finv(G.F(base) + (k / L.n) * G.total));
    } else for (let k = 1; k < L.n; k++) set.push(G.Ginv((k / L.n) * G.total));
    c.save(); pathPoly(c, G.shape); c.clip();
    c.setLineDash([6, 6]); c.lineDashOffset = -performance.now() / 50;
    c.strokeStyle = 'rgba(230,160,10,.95)'; c.lineWidth = 2.5;
    for (const v of set) {
      let x0, y0, x1, y1;
      if (L.mode === 'radial') { [x0, y0] = G.point(v, 1); [x1, y1] = G.point(v, 0); } else { x0 = x1 = v; y0 = G.miny; y1 = G.maxy; }
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    }
    c.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    if (L) {
      if (state === 'play' || state === 'ready') step(dt);
      const s = scale * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, view.width, view.height);
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.save(); ctx.translate(CX, CY);
      ctx.drawImage(plate.cv, plate.x0, plate.y0, plate.w, plate.h);
      ctx.rotate(rot);
      const sepK = pieces && sepT0 ? backOut((now - sepT0) / 450) : 0;
      if (pieces && sepT0) {
        pieces.forEach((p, i) => {
          const [ox, oy] = pieceOffset(p, i, sepK);
          ctx.save(); ctx.translate(ox, oy);
          ctx.save(); piecePath(ctx, p); ctx.clip();
          ctx.drawImage(sprite.cv, sprite.x0, sprite.y0, sprite.w, sprite.h);
          for (const o of obstacles) drawObstacle(ctx, o, false);
          ctx.restore();
          ctx.save(); pathPoly(ctx, G.shape); ctx.clip(); piecePath(ctx, p);
          ctx.strokeStyle = 'rgba(255,250,240,.9)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
          ctx.restore();
        });
      } else {
        ctx.drawImage(sprite.cv, sprite.x0, sprite.y0, sprite.w, sprite.h);
        for (const o of obstacles) drawObstacle(ctx, o, o === hitObs);
        for (const c of cuts) {
          const pr = Math.min(1, (now - c.t0) / 140);
          const al = L.blind && state === 'play' ? 1 - smooth((now - c.t0 - 900) / 500) : 1;
          cutLine(ctx, c.v, pr, al);
        }
        if (hintOn && state === 'play') guides(ctx);
      }
      if (L.offHub) {
        ctx.save(); ctx.translate(L.hub[0], L.hub[1]);
        ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 4; ctx.shadowOffsetY = 2;
        const pg = ctx.createRadialGradient(-2, -2, 1, 0, 0, 7); pg.addColorStop(0, '#ffffff'); pg.addColorStop(1, '#8d96a0');
        ctx.fillStyle = pg; disc(ctx, 0, 0, 6.5); ctx.fill(); ctx.restore();
      }
      ctx.restore();
      // knife
      if (state === 'ready' || state === 'play' || state === 'hit') {
        const pk = plunge > 0 ? Math.sin(Math.min(1, (now - plunge) / 200) * Math.PI) : 0;
        if (L.mode === 'radial') {
          const a = knifeAngle(), [px, py] = G.point(a, 1), d = 14 - pk * 34;
          const wa = a + rot, hx = L.hub[0], hy = L.hub[1];
          const lx = px + Math.cos(a) * d, ly = py + Math.sin(a) * d;
          const wx = CX + lx * Math.cos(rot) - ly * Math.sin(rot), wy = CY + lx * Math.sin(rot) + ly * Math.cos(rot);
          void hx; void hy;
          drawKnife(ctx, wx, wy, wa + Math.PI);
        } else {
          drawKnife(ctx, CX + kx, CY + G.miny - 14 + pk * 34, Math.PI / 2);
        }
      }
      // labels
      if (pieces && sepT0) {
        pieces.forEach((p, i) => {
          const k = Math.min(1, Math.max(0, (now - sepT0 - 350 - i * 70) / 300));
          let [x, y] = labelPos(p, i, sepK);
          if (L.mode === 'radial') { const c = Math.cos(rot), s2 = Math.sin(rot); [x, y] = [x * c - y * s2, x * s2 + y * c]; }
          drawLabel(CX + x, CY + y, p, k);
        });
      }
    }
    requestAnimationFrame(frame);
  }

  // ---------- input ----------
  function press() {
    if (state === 'ready') { A(); sfx.start(); $('ready').hidden = true; state = 'play'; $('foot').textContent = 'Tap anywhere to cut'; ui(); return; }
    if (state === 'play') cut();
  }
  $('stage').addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
  document.addEventListener('keydown', (e) => {
    if ((e.code === 'Space' || e.code === 'Enter') && $('endSheet').hidden && $('levelSheet').hidden) { e.preventDefault(); press(); }
    else if (e.key === 'r' && L) load(L.id);
  });
  $('bHint').onclick = () => {
    if (state !== 'play' && state !== 'ready') return;
    hintOn = !hintOn; sfx.tap(); ui();
    if (hintOn) $('foot').textContent = L.mode === 'radial' && !obstacles.length && !cuts.length ? 'Make your first cut anywhere. Guides show where the rest go. (1 star max)' : 'Follow the dashed guides. (1 star max)';
  };
  $('bAgain').onclick = () => { $('endSheet').hidden = true; load(L.id); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); };
  syncSound();

  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    const g = $('levelGrid');
    g.innerHTML = '';
    let got = 0;
    LEVELS.forEach((l) => {
      const st = prog.stars[l.id] || 0;
      got += st;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cell' + (L && l.id === L.id ? ' cur' : '');
      b.disabled = l.id > prog.unlocked && !unlockAll();
      b.innerHTML = `<b>${l.id}</b><small>${FOODS[l.food].emoji}</small><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
      b.setAttribute('aria-label', `Level ${l.id}, ${FOODS[l.food].name} into ${l.n}${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; $('endSheet').hidden = true; load(l.id); };
      g.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }

  // test hook: ideal cut positions for the current level
  window.__fairSlice = {
    level: () => L && L.id, state: () => state,
    ideal: () => {
      if (L.mode === 'parallel') return Array.from({ length: L.n - 1 }, (_, k) => G.Ginv(((k + 1) / L.n) * G.total));
      const base = obstacles.length ? solTheta : 0.3;
      return Array.from({ length: L.n }, (_, k) => G.Finv(G.F(base) + (k / L.n) * G.total));
    },
    cutAt: (v) => cut(v),
  };

  load(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
  requestAnimationFrame(frame);
}
