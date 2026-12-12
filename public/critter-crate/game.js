/* Critter Crate: drag squishy critters into the cardboard crate until every square is filled. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.CRITTER_LEVELS;
  const TOTAL = LEVELS.length;
  const KEY = 'critter-crate-v1';
  const BW = 400, BH = 760, SHELF = 486;
  const TAU = Math.PI * 2;

  // ---------- critters ----------
  const ANIMALS = [
    { name: 'Fox', body: '#f58a37', dark: '#a9501b', belly: '#fff4e4', ear: 'point', earIn: '#3b2417', tail: 'bushy', muzzle: 'cheeks', nose: '#2b1a12', voice: 720 },
    { name: 'Bear', body: '#a86b40', dark: '#6b4024', belly: '#e9c79f', ear: 'round', earIn: '#e9c79f', tail: 'nub', muzzle: 'oval', nose: '#2b1a12', voice: 300 },
    { name: 'Panda', body: '#fbfaf5', dark: '#3a3a3a', belly: '#ffffff', ear: 'round', earBlack: true, earIn: '#2a2a2a', tail: 'nub', muzzle: 'none', nose: '#1d1d1d', pattern: 'panda', voice: 420 },
    { name: 'Bunny', body: '#cdbdf5', dark: '#7660b8', belly: '#fbf8ff', ear: 'long', earIn: '#f7b2cf', tail: 'cotton', muzzle: 'none', nose: '#e5729b', voice: 900 },
    { name: 'Frog', body: '#86d44f', dark: '#3d8b23', belly: '#e9f8b8', ear: 'none', tail: 'none', muzzle: 'none', nose: null, eyes: 'frog', pattern: 'spots', spot: 'rgba(40,120,20,.35)', voice: 200 },
    { name: 'Piggy', body: '#f8a9bb', dark: '#c3627a', belly: '#ffd6e0', ear: 'floppy', earIn: '#ee8ea6', tail: 'curl', muzzle: 'snout', nose: '#e27f98', voice: 520 },
    { name: 'Penguin', body: '#34466e', dark: '#1a2440', belly: '#f7f6f1', ear: 'none', tail: 'none', muzzle: 'beak', nose: '#ffae2b', pattern: 'tux', feet: '#ffae2b', voice: 640 },
    { name: 'Tiger', body: '#f9a541', dark: '#b2621a', belly: '#fff4e0', ear: 'round', earIn: '#3b2417', tail: 'striped', muzzle: 'cheeks', nose: '#ef7a8f', pattern: 'stripes', voice: 340 },
    { name: 'Cow', body: '#ffffff', dark: '#6a6a6a', belly: '#ffffff', ear: 'cow', earIn: '#f6b8c4', tail: 'tuft', muzzle: 'cowsnout', nose: '#f6b8c4', pattern: 'cow', voice: 240 },
    { name: 'Koala', body: '#aab3be', dark: '#646d7a', belly: '#eef1f4', ear: 'fluffy', earIn: '#ffffff', tail: 'nub', muzzle: 'none', nose: '#2b2b30', bigNose: true, voice: 460 },
    { name: 'Raccoon', body: '#9497a3', dark: '#545765', belly: '#e1e1e7', ear: 'point', earIn: '#3a3b44', tail: 'ringed', muzzle: 'cheeks', nose: '#1f1f25', pattern: 'mask', voice: 580 },
    { name: 'Pup', body: '#ebba5e', dark: '#a6742c', belly: '#fff2d4', ear: 'floppy', earIn: '#9c6427', tail: 'wag', muzzle: 'oval', nose: '#2b1a12', tongue: true, voice: 800 },
  ];

  // ---------- progress ----------
  let prog = { unlocked: 1, stars: {}, best: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null;
  function A() {
    if (!soundOn) return null;
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  const sfx = {
    pick: (v) => { tone(v * 0.9, 0.12, 'sine', 0.07, 0, v * 1.4); tone(v * 1.8, 0.06, 'triangle', 0.03, 0.05); },
    drop: (v) => { tone(140, 0.12, 'sine', 0.14, 0, 70); tone(v, 0.16, 'triangle', 0.06, 0.03, v * 1.25); },
    bad: () => { tone(330, 0.25, 'sine', 0.07, 0, 200); tone(260, 0.25, 'sine', 0.05, 0.08, 160); },
    spin: () => tone(500, 0.12, 'triangle', 0.05, 0, 900),
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.4, 'triangle', 0.07, i * 0.09)),
    hint: () => [1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, 'sine', 0.05, i * 0.06)),
    tap: () => tone(660, 0.05, 'sine', 0.05),
  };

  // ---------- geometry ----------
  const K = (x, y) => x + ',' + y;
  function rotCells(cells, k) {
    let c = cells.map(([x, y]) => [x, y]);
    for (let i = 0; i < k; i++) c = c.map(([x, y]) => [-y, x]);
    const mx = Math.min(...c.map((p) => p[0])), my = Math.min(...c.map((p) => p[1]));
    return c.map(([x, y]) => [x - mx, y - my]);
  }
  const dims = (cells) => [Math.max(...cells.map((c) => c[0])) + 1, Math.max(...cells.map((c) => c[1])) + 1];
  /** Outline of a set of cells as a list of corner points (one loop). */
  function outline(cells) {
    const set = new Set(cells.map(([x, y]) => K(x, y))), edges = new Map();
    const add = (a, b) => edges.set(K(a[0], a[1]), b);
    for (const [x, y] of cells) {
      if (!set.has(K(x, y - 1))) add([x, y], [x + 1, y]);
      if (!set.has(K(x + 1, y))) add([x + 1, y], [x + 1, y + 1]);
      if (!set.has(K(x, y + 1))) add([x + 1, y + 1], [x, y + 1]);
      if (!set.has(K(x - 1, y))) add([x, y + 1], [x, y]);
    }
    const start = edges.keys().next().value.split(',').map(Number), pts = [start];
    let cur = edges.get(K(start[0], start[1]));
    for (let guard = 0; guard < 400 && (cur[0] !== start[0] || cur[1] !== start[1]); guard++) { pts.push(cur); cur = edges.get(K(cur[0], cur[1])); }
    // drop collinear points
    return pts.filter((p, i) => { const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length]; return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0; });
  }
  function roundPath(c, pts, r, inset = 0) {
    const n = pts.length;
    // inset each corner along its bisector (works for rectilinear loops)
    const P = pts.map((p, i) => {
      if (!inset) return p;
      const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      const d1 = [Math.sign(p[0] - a[0]), Math.sign(p[1] - a[1])], d2 = [Math.sign(b[0] - p[0]), Math.sign(b[1] - p[1])];
      // inward normal of a clockwise loop is (-dy, dx) rotated: for screen coords (y down) it's (−d.y, d.x)
      const n1 = [-d1[1], d1[0]], n2 = [-d2[1], d2[0]];
      return [p[0] + (n1[0] + n2[0]) * inset, p[1] + (n1[1] + n2[1]) * inset];
    });
    c.beginPath();
    const m0 = [(P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2];
    c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) c.arcTo(P[i][0], P[i][1], P[(i + 1) % n][0], P[(i + 1) % n][1], r);
    c.closePath();
  }
  function rngOf(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const ell = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
  const disc = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const shade = (hex, k) => {
    const n = parseInt(hex.slice(1), 16), f = (v) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
    return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
  };

  // ---------- critter anatomy ----------
  function anatomy(cells, seed) {
    const set = new Set(cells.map(([x, y]) => K(x, y)));
    const nb = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => set.has(K(x + dx, y + dy))).length;
    const top = Math.min(...cells.map((c) => c[1]));
    const tops = cells.filter((c) => c[1] === top).sort((a, b) => nb(a) - nb(b) || (seed % 2 ? b[0] - a[0] : a[0] - b[0]));
    const head = tops[0];
    // farthest cell from the head is where the tail goes
    const dist = new Map([[K(head[0], head[1]), 0]]), q = [head];
    while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = K(x + dx, y + dy); if (set.has(k) && !dist.has(k)) { dist.set(k, dist.get(K(x, y)) + 1); q.push([x + dx, y + dy]); } } }
    const tail = cells.reduce((m, c) => (dist.get(K(c[0], c[1])) > dist.get(K(m[0], m[1])) ? c : m), head);
    let side = [1, 0];
    for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!set.has(K(tail[0] + d[0], tail[1] + d[1]))) { side = d; if (d[1] === 0) break; }
    return { set, head, tail, tailSide: side, below: set.has(K(head[0], head[1] + 1)) ? [head[0], head[1] + 1] : null };
  }

  /** The body sprite, in cell units (1 = one square). Faces are drawn live on top. */
  function drawBody(c, p) {
    const A = ANIMALS[p.a], cells = p.base, an = p.an, r = rngOf(p.seed), pts = p.outline;
    const [w, h] = dims(cells);
    c.lineJoin = 'round'; c.lineCap = 'round';
    // body
    const g = c.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, shade(A.body, 0.22)); g.addColorStop(0.55, A.body); g.addColorStop(1, shade(A.body, -0.12));
    roundPath(c, pts, 0.24, 0.03); c.fillStyle = g; c.fill();
    c.save(); roundPath(c, pts, 0.24, 0.03); c.clip();
    // markings
    if (A.pattern === 'stripes') {
      c.strokeStyle = 'rgba(55,30,12,.85)'; c.lineWidth = 0.07;
      for (const [x, y] of cells) for (let k = 0; k < 2; k++) {
        const yy = y + 0.3 + k * 0.38 + (r() - 0.5) * 0.1;
        c.beginPath(); c.moveTo(x - 0.05, yy); c.quadraticCurveTo(x + 0.25, yy + 0.12, x + 0.42, yy - 0.02); c.stroke();
        c.beginPath(); c.moveTo(x + 1.05, yy + 0.05); c.quadraticCurveTo(x + 0.8, yy + 0.16, x + 0.62, yy + 0.02); c.stroke();
      }
    } else if (A.pattern === 'cow') {
      c.fillStyle = '#2b2b2b';
      for (const [x, y] of cells) if (r() < 0.75) { c.beginPath(); const cx = x + 0.2 + r() * 0.6, cy = y + 0.2 + r() * 0.6, s = 0.18 + r() * 0.14; for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU, d = s * (0.7 + r() * 0.5); k ? c.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : c.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); } c.closePath(); c.fill(); }
    } else if (A.pattern === 'spots') {
      c.fillStyle = A.spot; for (const [x, y] of cells) for (let k = 0; k < 3; k++) { disc(c, x + 0.15 + r() * 0.7, y + 0.15 + r() * 0.7, 0.05 + r() * 0.07); c.fill(); }
    } else if (A.pattern === 'panda') {
      c.fillStyle = '#2b2b2b';
      for (const [x, y] of cells) {
        if (x === an.head[0] && y === an.head[1]) continue;
        if (!an.set.has(K(x, y + 1))) { c.beginPath(); c.roundRect(x - 0.05, y + 0.55, 1.1, 0.6, 0.2); c.fill(); }
        if (Math.abs(x - an.head[0]) + Math.abs(y - an.head[1]) === 1) { c.beginPath(); c.roundRect(x - 0.05, y - 0.05, 1.1, 0.35, 0.15); c.fill(); }
      }
    }
    // belly / chest
    if (A.pattern === 'tux') {
      c.fillStyle = A.belly; roundPath(c, pts, 0.3, 0.17); c.fill();
      c.fillStyle = A.body; c.beginPath(); c.roundRect(an.head[0] - 0.02, an.head[1] - 0.02, 1.04, 0.5, 0.2); c.fill();
      c.fillStyle = A.belly; ell(c, an.head[0] + 0.5, an.head[1] + 0.6, 0.34, 0.3); c.fill();
    } else if (an.below) {
      c.fillStyle = A.belly; c.globalAlpha = 0.9;
      ell(c, an.below[0] + 0.5, an.below[1] + 0.35, 0.3, 0.42); c.fill(); c.globalAlpha = 1;
    }
    // fur texture
    for (const [x, y] of cells) for (let k = 0; k < 5; k++) {
      const fx = x + 0.1 + r() * 0.8, fy = y + 0.1 + r() * 0.8;
      c.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.07)'; c.lineWidth = 0.025;
      c.beginPath(); c.moveTo(fx, fy); c.quadraticCurveTo(fx + 0.04, fy + 0.05, fx + 0.02, fy + 0.11); c.stroke();
    }
    // paws along the bottom
    for (const [x, y] of cells) {
      if (an.set.has(K(x, y + 1))) continue;
      if (x === an.tail[0] && y === an.tail[1] && cells.length > 2) continue;
      const pc = A.feet || (A.pattern === 'panda' ? '#3a3a3a' : shade(A.body, 0.35));
      for (const s of [-1, 1]) {
        c.fillStyle = pc; ell(c, x + 0.5 + s * 0.2, y + 0.88, 0.15, 0.1); c.fill();
        c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 0.025;
        c.beginPath(); c.moveTo(x + 0.5 + s * 0.2 - 0.05, y + 0.83); c.lineTo(x + 0.5 + s * 0.2 - 0.05, y + 0.95); c.moveTo(x + 0.5 + s * 0.2 + 0.05, y + 0.83); c.lineTo(x + 0.5 + s * 0.2 + 0.05, y + 0.95); c.stroke();
      }
    }
    // soft inner shading
    c.restore();
    c.save(); roundPath(c, pts, 0.24, 0.03); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.08; c.translate(0.03, 0.04); roundPath(c, pts, 0.24, 0.03); c.stroke();
    c.restore();
    // tail
    const [tx, ty] = an.tail, [sx, sy] = an.tailSide;
    const ox = tx + 0.5 + sx * 0.22, oy = ty + 0.5 + sy * 0.22;
    c.save(); c.translate(ox, oy); c.rotate(Math.atan2(sy, sx));
    if (A.tail === 'bushy' || A.tail === 'striped' || A.tail === 'ringed') {
      const tg = c.createLinearGradient(-0.3, 0, 0.3, 0); tg.addColorStop(0, A.body); tg.addColorStop(1, shade(A.body, 0.15));
      c.fillStyle = tg; c.beginPath(); c.moveTo(-0.25, 0.25); c.bezierCurveTo(0.05, 0.35, 0.3, 0.1, 0.22, -0.18); c.bezierCurveTo(0.15, -0.36, -0.12, -0.3, -0.05, -0.12); c.bezierCurveTo(0.05, 0.0, -0.2, 0.08, -0.3, 0.05); c.closePath(); c.fill();
      c.strokeStyle = A.dark; c.lineWidth = 0.04; c.stroke();
      c.save(); c.clip();
      if (A.tail === 'bushy') { c.fillStyle = '#fffaf2'; disc(c, 0.12, -0.25, 0.14); c.fill(); }
      else { c.strokeStyle = A.tail === 'ringed' ? '#3a3b44' : '#3b2417'; c.lineWidth = 0.07; for (const k of [-0.1, 0.06, 0.2]) { c.beginPath(); c.moveTo(k - 0.2, -0.4); c.lineTo(k + 0.15, 0.4); c.stroke(); } }
      c.restore();
    } else if (A.tail === 'cotton') {
      c.fillStyle = '#ffffff'; for (const [a, b, s] of [[0.05, 0, 0.16], [0.14, -0.08, 0.1], [0.12, 0.09, 0.1]]) { disc(c, a, b, s); c.fill(); }
    } else if (A.tail === 'curl') {
      c.strokeStyle = shade(A.body, -0.15); c.lineWidth = 0.06; c.beginPath();
      for (let k = 0; k <= 30; k++) { const a = k * 0.35, d = 0.02 + k * 0.005; k ? c.lineTo(0.15 + Math.cos(a) * d, Math.sin(a) * d) : c.moveTo(0.15 + d, 0); } c.stroke();
    } else if (A.tail === 'tuft') {
      c.strokeStyle = A.dark; c.lineWidth = 0.04; c.beginPath(); c.moveTo(-0.1, 0); c.quadraticCurveTo(0.1, 0.05, 0.18, 0.18); c.stroke();
      c.fillStyle = '#2b2b2b'; ell(c, 0.2, 0.22, 0.07, 0.1, -0.5); c.fill();
    } else if (A.tail === 'nub') {
      c.fillStyle = shade(A.body, -0.08); disc(c, 0.12, 0, 0.11); c.fill();
    } else if (A.tail === 'wag') {
      c.fillStyle = A.body; c.strokeStyle = A.dark; c.lineWidth = 0.04;
      c.beginPath(); c.moveTo(-0.05, -0.08); c.quadraticCurveTo(0.25, -0.1, 0.3, -0.32); c.quadraticCurveTo(0.32, 0.05, -0.05, 0.08); c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
    // outline
    roundPath(c, pts, 0.24, 0.03); c.strokeStyle = A.dark; c.lineWidth = 0.055; c.stroke();
  }

  /** The face is drawn every frame so it can blink, look around and react. */
  function drawFace(c, p, now, look) {
    const A = ANIMALS[p.a], [hx, hy] = p.an.head, x = hx + 0.5, y = hy + 0.5;
    const ex = p.expr, twitch = Math.max(0, Math.sin(now / 900 + p.seed) - 0.96) * 6;
    c.save(); c.translate(x, y);
    c.lineCap = 'round'; c.lineJoin = 'round';
    // ears
    const earL = (s) => {
      c.save(); c.scale(s, 1); c.rotate(s > 0 ? twitch * 0.15 : 0);
      if (A.ear === 'point') {
        c.fillStyle = A.body; c.strokeStyle = A.dark; c.lineWidth = 0.045;
        c.beginPath(); c.moveTo(0.1, -0.33); c.lineTo(0.32, -0.62); c.lineTo(0.42, -0.24); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = A.earIn; c.beginPath(); c.moveTo(0.18, -0.34); c.lineTo(0.31, -0.53); c.lineTo(0.37, -0.3); c.closePath(); c.fill();
      } else if (A.ear === 'round' || A.ear === 'fluffy') {
        const rr = A.ear === 'fluffy' ? 0.2 : 0.14;
        c.fillStyle = A.earBlack ? '#2b2b2b' : A.body; c.strokeStyle = A.dark; c.lineWidth = 0.045;
        disc(c, 0.3, -0.36, rr); c.fill(); c.stroke();
        c.fillStyle = A.earIn; disc(c, 0.3, -0.35, rr * 0.55); if (!A.earBlack) c.fill();
      } else if (A.ear === 'long') {
        c.fillStyle = A.body; c.strokeStyle = A.dark; c.lineWidth = 0.045;
        ell(c, 0.17, -0.62, 0.1, 0.3, 0.15); c.fill(); c.stroke();
        c.fillStyle = A.earIn; ell(c, 0.17, -0.6, 0.05, 0.22, 0.15); c.fill();
      } else if (A.ear === 'floppy') {
        c.fillStyle = A.earIn; c.strokeStyle = A.dark; c.lineWidth = 0.045;
        c.beginPath(); c.moveTo(0.18, -0.36); c.quadraticCurveTo(0.5, -0.42, 0.46, -0.05); c.quadraticCurveTo(0.36, 0.02, 0.28, -0.12); c.closePath(); c.fill(); c.stroke();
      } else if (A.ear === 'cow') {
        c.fillStyle = '#f2e3c4'; c.strokeStyle = '#a58c5c'; c.lineWidth = 0.035;
        c.beginPath(); c.moveTo(0.14, -0.34); c.quadraticCurveTo(0.2, -0.52, 0.32, -0.55); c.quadraticCurveTo(0.26, -0.44, 0.24, -0.32); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = A.body; c.strokeStyle = A.dark; ell(c, 0.42, -0.2, 0.13, 0.07, -0.4); c.fill(); c.stroke();
        c.fillStyle = A.earIn; ell(c, 0.42, -0.2, 0.07, 0.035, -0.4); c.fill();
      }
      c.restore();
    };
    earL(1); earL(-1);
    // masks and patches
    if (A.pattern === 'mask') { c.fillStyle = '#3a3b44'; c.beginPath(); c.ellipse(0, -0.04, 0.4, 0.14, 0, 0, TAU); c.fill(); }
    if (A.pattern === 'panda') { c.fillStyle = '#2b2b2b'; ell(c, -0.17, -0.03, 0.13, 0.16, 0.5); c.fill(); ell(c, 0.17, -0.03, 0.13, 0.16, -0.5); c.fill(); }
    // muzzle
    if (A.muzzle === 'oval') { c.fillStyle = A.belly; ell(c, 0, 0.2, 0.19, 0.14); c.fill(); }
    if (A.muzzle === 'cheeks') { c.fillStyle = A.belly; ell(c, -0.14, 0.2, 0.17, 0.13, 0.2); c.fill(); ell(c, 0.14, 0.2, 0.17, 0.13, -0.2); c.fill(); }
    // eyes
    const blink = now < p.blinkUntil;
    const mood = ex === 'happy' || ex === 'win' ? 'happy' : ex === 'sleep' ? 'sleep' : ex === 'sad' ? 'sad' : ex === 'wow' ? 'wow' : blink ? 'blink' : 'open';
    const ey = A.eyes === 'frog' ? -0.3 : -0.04, sep = A.eyes === 'frog' ? 0.22 : 0.17;
    for (const s of [-1, 1]) {
      const cx = s * sep;
      if (A.eyes === 'frog') { c.fillStyle = A.body; c.strokeStyle = A.dark; c.lineWidth = 0.045; disc(c, cx, ey, 0.16); c.fill(); c.stroke(); }
      c.strokeStyle = A.pattern === 'panda' || A.pattern === 'mask' ? '#ffffff' : '#20170f';
      c.lineWidth = 0.05;
      if (mood === 'happy') { c.beginPath(); c.arc(cx, ey + 0.04, 0.07, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      else if (mood === 'sleep' || mood === 'blink') { c.beginPath(); c.arc(cx, ey - 0.02, 0.07, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }
      else {
        const big = mood === 'wow' ? 1.25 : 1, er = (A.eyes === 'frog' ? 0.11 : 0.095) * big;
        c.fillStyle = '#ffffff'; disc(c, cx, ey, er); c.fill();
        c.strokeStyle = 'rgba(30,20,10,.5)'; c.lineWidth = 0.02; c.stroke();
        const pr = er * (mood === 'wow' ? 0.45 : 0.62);
        const lx = Math.max(-1, Math.min(1, look[0])) * (er - pr) * 0.9, ly = Math.max(-1, Math.min(1, look[1])) * (er - pr) * 0.9;
        c.fillStyle = '#17110c'; disc(c, cx + lx, ey + ly, pr); c.fill();
        c.fillStyle = '#ffffff'; disc(c, cx + lx - pr * 0.35, ey + ly - pr * 0.4, pr * 0.35); c.fill();
        if (mood === 'sad') { c.strokeStyle = '#20170f'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(cx - s * 0.1, ey - 0.15); c.lineTo(cx + s * 0.04, ey - 0.11); c.stroke(); }
      }
    }
    // cheeks
    c.fillStyle = 'rgba(255,110,130,.35)'; ell(c, -0.3, 0.14, 0.08, 0.05); c.fill(); ell(c, 0.3, 0.14, 0.08, 0.05); c.fill();
    // nose and mouth
    const my = 0.24;
    if (A.muzzle === 'snout') {
      c.fillStyle = A.nose; c.strokeStyle = A.dark; c.lineWidth = 0.03; ell(c, 0, 0.16, 0.14, 0.1); c.fill(); c.stroke();
      c.fillStyle = '#9c4057'; ell(c, -0.05, 0.16, 0.025, 0.04); c.fill(); ell(c, 0.05, 0.16, 0.025, 0.04); c.fill();
    } else if (A.muzzle === 'cowsnout') {
      c.fillStyle = A.nose; c.strokeStyle = '#c98a97'; c.lineWidth = 0.03; ell(c, 0, 0.22, 0.22, 0.13); c.fill(); c.stroke();
      c.fillStyle = '#7a3e48'; ell(c, -0.08, 0.21, 0.03, 0.04); c.fill(); ell(c, 0.08, 0.21, 0.03, 0.04); c.fill();
    } else if (A.muzzle === 'beak') {
      c.fillStyle = A.nose; c.strokeStyle = '#c47a0a'; c.lineWidth = 0.03;
      c.beginPath(); c.moveTo(-0.1, 0.1); c.quadraticCurveTo(0, 0.03, 0.1, 0.1); c.quadraticCurveTo(0, 0.26, -0.1, 0.1); c.fill(); c.stroke();
    } else if (A.nose) {
      c.fillStyle = A.nose;
      if (A.bigNose) { ell(c, 0, 0.12, 0.09, 0.12); c.fill(); }
      else { c.beginPath(); c.moveTo(-0.055, 0.1); c.quadraticCurveTo(0, 0.08, 0.055, 0.1); c.quadraticCurveTo(0, 0.18, -0.055, 0.1); c.fill(); }
    }
    c.strokeStyle = '#3b2015'; c.lineWidth = 0.035;
    const mo = A.muzzle === 'cowsnout' ? 0.1 : A.eyes === 'frog' ? -0.05 : 0;
    if (mood === 'wow') { c.fillStyle = '#5a2020'; ell(c, 0, my + mo + 0.04, 0.05, 0.065); c.fill(); }
    else if (mood === 'sad') { c.beginPath(); c.arc(0, my + mo + 0.09, 0.07, Math.PI * 1.2, Math.PI * 1.8); c.stroke(); }
    else if (A.eyes === 'frog') { c.beginPath(); c.arc(0, -0.05, 0.28, Math.PI * 0.25, Math.PI * 0.75); c.stroke(); }
    else if (mood === 'happy') {
      c.fillStyle = '#7a2a2a'; c.beginPath(); c.arc(0, my + mo, 0.08, 0, Math.PI); c.closePath(); c.fill();
      if (A.tongue) { c.fillStyle = '#ff7b93'; ell(c, 0, my + mo + 0.07, 0.045, 0.05); c.fill(); }
    } else {
      c.beginPath(); c.arc(-0.045, my + mo - 0.01, 0.045, 0.1, Math.PI - 0.1); c.arc(0.045, my + mo - 0.01, 0.045, 0.1, Math.PI - 0.1); c.stroke();
      if (A.tongue && mood !== 'sleep') { c.fillStyle = '#ff7b93'; ell(c, 0.02, my + mo + 0.06, 0.035, 0.045); c.fill(); }
    }
    if (mood === 'sleep' && Math.sin(now / 700 + p.seed) > 0.3) {
      c.fillStyle = 'rgba(255,255,255,.9)'; c.font = '800 0.22px Nunito, sans-serif';
      c.fillText('z', 0.32, -0.32 - ((now / 1400 + p.seed) % 1) * 0.15);
    }
    c.restore();
  }

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let L = null, region = null, regionList = [], regionOutline = null, cs = 40, bx = 0, by = 0, pieces = [], scene = null;
  let vw = 400, vh = 760, ox = 0, oy = 0, scale = 1, dpr = 1, drag = null, pointer = [200, 300], particles = [], won = false, t0 = 0, started = false, hints = 0, winAt = 0, levelId = 1, introAt = 0;

  function fit() {
    const r = $('stage').getBoundingClientRect();
    // The frame can be 0 high for a moment while the page around it lays out. A 0-size canvas makes
    // drawImage throw, so wait: the ResizeObserver below calls fit again once the stage has a size.
    if (r.width < 1 || r.height < 1) return;
    scale = Math.min(r.width / BW, r.height / BH);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = Math.floor(r.width); vh = Math.floor(r.height);
    ox = (vw - BW * scale) / 2; oy = (vh - BH * scale) / 2;
    view.style.width = vw + 'px'; view.style.height = vh + 'px';
    view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
    if (L) { scene = drawScene(); for (const p of pieces) p.sprite = bodySprite(p); }
  }
  window.addEventListener('resize', fit);
  // The stage can change size without a window resize (fonts loading, the frame being sized late).
  if (window.ResizeObserver) new ResizeObserver(() => { if (L) fit(); }).observe($('stage'));

  function bodySprite(p) {
    const [w, h] = dims(p.base), pad = 0.8, k = cs * scale * dpr;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil((w + pad * 2) * k); cv.height = Math.ceil((h + pad * 2) * k);
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, pad * k, pad * k);
    drawBody(c, p);
    return { cv, pad, w, h };
  }

  function drawScene() {
    const cv = document.createElement('canvas'), k = scale * dpr;
    cv.width = view.width; cv.height = view.height;
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const sy = oy + SHELF * scale;
    const wg0 = c.createLinearGradient(0, 0, 0, sy); wg0.addColorStop(0, '#8cc3b9'); wg0.addColorStop(1, '#74aba1');
    c.fillStyle = wg0; c.fillRect(0, 0, vw, sy);
    const fg0 = c.createLinearGradient(0, sy, 0, vh); fg0.addColorStop(0, '#7a5233'); fg0.addColorStop(1, '#5b3a22');
    c.fillStyle = fg0; c.fillRect(0, sy, vw, vh - sy);
    c.setTransform(k, 0, 0, k, ox * dpr, oy * dpr);
    const X0 = -ox / scale, X1 = (vw - ox) / scale, Y0 = -oy / scale, Y1 = (vh - oy) / scale;
    // wall
    const wg = c.createLinearGradient(0, 0, 0, SHELF);
    wg.addColorStop(0, '#8cc3b9'); wg.addColorStop(1, '#74aba1');
    c.fillStyle = 'rgba(255,255,255,.05)'; for (let x = Math.floor(X0 / 40) * 40; x < X1; x += 40) c.fillRect(x, Y0, 20, SHELF - Y0);
    void wg;
    const r = rngOf(levelId * 13);
    for (let k2 = 0; k2 < 26; k2++) { c.fillStyle = 'rgba(255,255,255,.06)'; disc(c, r() * BW, r() * SHELF, 2 + r() * 4); c.fill(); }
    // shelf / floor
    const fg = c.createLinearGradient(0, SHELF, 0, BH);
    fg.addColorStop(0, '#7a5233'); fg.addColorStop(1, '#5b3a22');
    void fg;
    c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = SHELF + 40; y < Y1; y += 48) c.fillRect(X0, y, X1 - X0, 2);
    for (let k2 = 0; k2 < 120; k2++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,220,170' : '30,15,5'},${r() * 0.08})`; c.fillRect(r() * BW, SHELF + r() * (BH - SHELF), 2 + r() * 6, 1.5); }
    c.fillStyle = '#4e3220'; c.fillRect(X0, SHELF, X1 - X0, 6);
    c.fillStyle = '#5f8f3c';
    for (let x = X0; x < X1; x += 3) { const h = 3 + Math.abs(Math.sin(x * 0.37) * 5) + (r() < 0.1 ? 4 : 0); c.beginPath(); c.moveTo(x, SHELF + 1); c.lineTo(x + 1.5, SHELF - h); c.lineTo(x + 3, SHELF + 1); c.fill(); }
    // crate: shadow, corrugated cardboard rim, then floor of the box
    const O = regionOutline.map(([x, y]) => [bx + x * cs, by + y * cs]);
    const path = () => { c.beginPath(); O.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
    c.save(); c.translate(-10, 14); path(); c.lineJoin = 'miter'; c.strokeStyle = 'rgba(20,50,45,.28)'; c.lineWidth = 30; c.stroke(); c.fillStyle = 'rgba(20,50,45,.28)'; c.fill(); c.restore();
    path(); c.lineJoin = 'miter'; c.strokeStyle = '#d39a5c'; c.lineWidth = 30; c.stroke();
    path(); c.strokeStyle = '#a4672f'; c.lineWidth = 17; c.setLineDash([2.5, 3.5]); c.stroke(); c.setLineDash([]);
    path(); c.strokeStyle = '#e8b679'; c.lineWidth = 8; c.stroke();
    path(); c.strokeStyle = '#7a4a22'; c.lineWidth = 3; c.stroke();
    path(); c.fillStyle = '#5a3a2e'; c.fill();
    c.save(); path(); c.clip();
    for (const [x, y] of regionList) {
      const gx = bx + x * cs, gy = by + y * cs;
      const g = c.createLinearGradient(gx, gy, gx, gy + cs); g.addColorStop(0, '#62423a'); g.addColorStop(1, '#553630');
      c.fillStyle = g; c.fillRect(gx + 1, gy + 1, cs - 2, cs - 2);
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5; c.strokeRect(gx + 0.75, gy + 0.75, cs - 1.5, cs - 1.5);
    }
    c.fillStyle = 'rgba(0,0,0,.18)'; path(); c.save(); c.translate(0, 0); c.restore();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 8; path(); c.stroke();
    c.restore();
    return cv;
  }

  function layoutTray() {
    const top = SHELF + 22, h = BH - top - 14, W = 384;
    const foot = pieces.map((p) => { const [w, hh] = dims(p.cells); if (L.rotate) { const m = Math.max(w, hh); return [m, m]; } return [w, hh]; });
    let ts = Math.min(cs * 0.75, 34);
    for (; ts > 8; ts -= 0.5) {
      const rows = []; let row = [], rw = 0;
      foot.forEach(([w], i) => { const pw = w * ts; if (rw + pw > W && row.length) { rows.push(row); row = []; rw = 0; } row.push(i); rw += pw + 14; });
      rows.push(row);
      const tot = rows.reduce((s, rr) => s + Math.max(...rr.map((i) => foot[i][1])) * ts + 14, -14);
      if (tot <= h) {
        let y = top + (h - tot) / 2;
        for (const rr of rows) {
          const rh = Math.max(...rr.map((i) => foot[i][1])) * ts, rwid = rr.reduce((s, i) => s + foot[i][0] * ts + 14, -14);
          let x = (BW - rwid) / 2;
          for (const i of rr) { pieces[i].slot = { x, y, w: foot[i][0] * ts, h: rh, ts }; x += foot[i][0] * ts + 14; }
          y += rh + 14;
        }
        return;
      }
    }
  }
  function homeOf(p) {
    const [w, h] = dims(p.cells), s = p.slot;
    return { x: s.x + (s.w - w * s.ts) / 2, y: s.y + (s.h - h * s.ts) / 2, s: s.ts };
  }

  function load(id) {
    levelId = id; L = LEVELS[id - 1];
    GS.level(id);
    regionList = []; region = new Set();
    L.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') { regionList.push([x, y]); region.add(K(x, y)); } }));
    const W = L.rows[0].length, H = L.rows.length;
    cs = Math.min(48, 340 / W, 400 / H);
    bx = (BW - W * cs) / 2; by = 34 + (420 - H * cs) / 2;
    regionOutline = outline(regionList);
    pieces = L.pieces.map((d, i) => {
      const p = { i, a: d.a, base: d.c, sol: d.s, rot: d.r, seed: id * 97 + i * 31, placed: null, expr: 'idle', exprUntil: 0, blinkUntil: 0, nextBlink: 0, squash: -1, spin: 0, wob: 0 };
      p.an = anatomy(p.base, p.seed); p.outline = outline(p.base);
      p.cells = rotCells(p.base, p.rot);
      return p;
    });
    layoutTray();
    const now = performance.now();
    pieces.forEach((p, k) => { const h = homeOf(p); p.x = h.x + (k % 2 ? 60 : -60); p.y = BH + 40 + k * 18; p.s = h.s; p.tx = h.x; p.ty = h.y; p.ts = h.s; p.delay = now + 250 + k * 90; p.nextBlink = now + 1000 + Math.random() * 3000; });
    drag = null; particles = []; won = false; started = false; t0 = 0; hints = 0; introAt = now;
    prog.last = id; save();
    $('endSheet').hidden = true;
    GS.head({ eyebrow: `Level ${id} of ${TOTAL}`, title: `Level ${id}`, tag: GS.diff(id - 1, TOTAL) });
    $('foot').textContent = L.rotate ? (id === firstRotate() ? 'New: tap a critter to turn it.' : 'Drag critters in. Tap one to turn it.') : 'Drag every critter into the crate.';
    fit(); hud();
  }
  const firstRotate = () => LEVELS.findIndex((l) => l.rotate) + 1;

  function occupied(except) {
    const occ = new Map();
    for (const p of pieces) if (p !== except && p.placed) for (const [x, y] of p.cells) occ.set(K(p.placed[0] + x, p.placed[1] + y), p);
    return occ;
  }
  function fits(p, gx, gy) {
    const occ = occupied(p);
    return p.cells.every(([x, y]) => region.has(K(gx + x, gy + y)) && !occ.has(K(gx + x, gy + y)));
  }
  function snapOf(p) {
    const gx = Math.round((p.x - bx) / cs), gy = Math.round((p.y - by) / cs);
    const near = Math.abs(p.x - (bx + gx * cs)) < cs * 0.55 && Math.abs(p.y - (by + gy * cs)) < cs * 0.55;
    if (!near) return null;
    // within reach of the board at all?
    const onBoard = p.cells.some(([x, y]) => region.has(K(gx + x, gy + y)));
    return onBoard ? { gx, gy, ok: fits(p, gx, gy) } : null;
  }

  function hud() {
    const left = pieces.filter((p) => !p.placed).length;
    $('left').textContent = left;
    const sec = started ? Math.floor(((won ? winAt : performance.now()) - t0) / 1000) : 0;
    $('time').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
    $('bHint').disabled = won;
  }
  setInterval(() => { if (L) hud(); }, 250);

  // ---------- effects ----------
  function puff(x, y, n, col) { for (let k = 0; k < n; k++) { const a = Math.random() * TAU, v = 30 + Math.random() * 70; particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.5 + Math.random() * 0.3, t: 0, r: 3 + Math.random() * 5, col, kind: 'puff' }); } }
  function hearts(x, y) { for (let k = 0; k < 3; k++) particles.push({ x: x + (Math.random() - 0.5) * 20, y, vx: (Math.random() - 0.5) * 30, vy: -60 - Math.random() * 50, life: 1.4, t: -k * 0.15, r: 7 + Math.random() * 4, kind: 'heart' }); }
  function confetti() { const cols = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff', '#ff9f43']; for (let k = 0; k < 140; k++) particles.push({ x: BW / 2 + (Math.random() - 0.5) * 60, y: 230, vx: (Math.random() - 0.5) * 520, vy: -250 - Math.random() * 380, life: 2.6, t: 0, r: 4 + Math.random() * 4, col: cols[k % cols.length], rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12, kind: 'conf' }); }
  function sparkle(x, y) { for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; particles.push({ x, y, vx: Math.cos(a) * 110, vy: Math.sin(a) * 110, life: 0.7, t: 0, r: 3, col: '#ffe066', kind: 'star' }); } }

  // ---------- input ----------
  function toWorld(e) { const r = view.getBoundingClientRect(); return [(e.clientX - r.left - ox) / scale, (e.clientY - r.top - oy) / scale]; }
  function pieceAt(x, y) {
    const order = pieces.slice().sort((a, b) => (b.z || 0) - (a.z || 0));
    for (const p of order) {
      const cx = Math.floor((x - p.x) / p.s), cy = Math.floor((y - p.y) / p.s);
      if (p.cells.some(([a, b]) => a === cx && b === cy)) return p;
    }
    // tray pieces are small: allow a little slack
    for (const p of order) { if (p.placed) continue; const [w, h] = dims(p.cells); if (x > p.x - 8 && x < p.x + w * p.s + 8 && y > p.y - 8 && y < p.y + h * p.s + 8) return p; }
    return null;
  }
  let zTop = 1;
  view.addEventListener('pointerdown', (e) => {
    if (won || drag) return;
    A();
    const [x, y] = toWorld(e); pointer = [x, y];
    const p = pieceAt(x, y);
    if (!p) return;
    view.setPointerCapture(e.pointerId);
    drag = { p, id: e.pointerId, x0: x, y0: y, u: (x - p.x) / p.s, v: (y - p.y) / p.s, moved: false, touch: e.pointerType === 'touch', from: p.placed };
    p.z = ++zTop;
  });
  view.addEventListener('pointermove', (e) => {
    const [x, y] = toWorld(e); pointer = [x, y];
    if (!drag || e.pointerId !== drag.id) return;
    const p = drag.p;
    if (!drag.moved && Math.hypot(x - drag.x0, y - drag.y0) > 7) {
      drag.moved = true;
      if (!started) { started = true; t0 = performance.now(); }
      p.placed = null; p.expr = 'wow'; p.exprUntil = performance.now() + 500;
      sfx.pick(ANIMALS[p.a].voice);
      hud();
    }
    if (drag.moved) {
      const lift = drag.touch ? cs * 0.8 : 0;
      const nx = x - drag.u * cs, ny = y - drag.v * cs - lift;
      p.wob += ((nx - p.tx) * 0.02 - p.wob) * 0.3;
      p.tx = nx; p.ty = ny; p.ts = cs;
    }
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const p = drag.p, now = performance.now();
    if (!drag.moved) {
      if (L.rotate && !p.placed) rotatePiece(p);
      else { p.expr = 'happy'; p.exprUntil = now + 600; sfx.tap(); p.squash = now; }
      drag = null; return;
    }
    // snap to the board using where the piece is heading
    const probe = { ...p, x: p.tx, y: p.ty };
    const sn = snapOf(probe);
    if (sn && sn.ok) {
      p.placed = [sn.gx, sn.gy]; p.tx = bx + sn.gx * cs; p.ty = by + sn.gy * cs; p.ts = cs;
      p.squash = now + 60; p.expr = 'happy'; p.exprUntil = now + 900;
      sfx.drop(ANIMALS[p.a].voice);
      for (const [cx, cy] of p.cells) if (!p.cells.some(([a, b]) => a === cx && b === cy + 1)) puff(p.tx + (cx + 0.5) * cs, p.ty + (cy + 1) * cs, 2, 'rgba(255,240,220,.8)');
      if (navigator.vibrate) navigator.vibrate(12);
      checkWin();
    } else {
      sendHome(p);
      if (sn || p.ty < SHELF) { sfx.bad(); p.expr = 'sad'; p.exprUntil = now + 900; }
    }
    drag = null; hud();
  }
  view.addEventListener('pointerup', endDrag);
  view.addEventListener('pointercancel', endDrag);
  function sendHome(p) { p.placed = null; const h = homeOf(p); p.tx = h.x; p.ty = h.y; p.ts = h.s; }
  function rotatePiece(p) {
    p.rot = (p.rot + 1) % 4;
    p.cells = rotCells(p.base, p.rot);
    p.spin = -Math.PI / 2;
    const h = homeOf(p); p.tx = h.x; p.ty = h.y; p.x = h.x; p.y = h.y;
    p.expr = 'wow'; p.exprUntil = performance.now() + 400;
    sfx.spin();
    if (!started) { started = true; t0 = performance.now(); }
  }

  function checkWin() {
    const covered = pieces.reduce((s, p) => s + (p.placed ? p.cells.length : 0), 0);
    if (covered !== regionList.length) return;
    won = true; winAt = performance.now();
    const secs = (winAt - t0) / 1000, par = pieces.length * 9 + (L.rotate ? pieces.length * 4 : 0);
    const stars = hints === 0 && secs <= par ? 3 : hints <= 1 ? 2 : 1;
    prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
    GS.win(stars, { ms: secs * 1000 });
    prog.best[levelId] = Math.min(prog.best[levelId] || 1e9, Math.round(secs));
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
    save();
    pieces.forEach((p, k) => { p.expr = 'win'; p.exprUntil = winAt + 1e9; p.winDelay = winAt + 250 + (p.tx - bx) * 2; setTimeout(() => { const [hx, hy] = p.an.head; hearts(p.x + (hx + 0.5) * cs, p.y + hy * cs); }, 400 + k * 80); });
    setTimeout(() => { confetti(); sfx.win(); }, 300);
    setTimeout(() => showEnd(stars, secs, par), 1900);
    hud();
  }
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffc93c' : '#e8dfcc'}" stroke="${on ? '#e09400' : '#d4c7ab'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const TITLES = ['Snug as a bug!', 'Purrfect fit!', 'Cosy crate!', 'All tucked in!', 'Box-tastic!', 'Nap time!'];
  function showEnd(stars, secs, par) {
    $('endKicker').textContent = `Level ${levelId} complete`;
    $('endTitle').textContent = levelId === TOTAL ? 'Every critter is home!' : TITLES[levelId % TITLES.length];
    $('endStars').innerHTML = [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.18}s" `)).join('');
    $('endNote').textContent = `${pieces.length} critters packed in ${Math.round(secs)} s.` + (stars < 3 ? (hints ? ' Solve it without hints for 3 stars.' : ` Finish within ${par} s for 3 stars.`) : '');
    $('bNext').textContent = levelId === TOTAL ? 'All levels' : 'Next level';
    $('endSheet').hidden = false;
  }

  $('bNext').onclick = () => { $('endSheet').hidden = true; if (levelId < TOTAL) load(levelId + 1); else openLevels(); };
  $('bAgain').onclick = () => { load(levelId); };
  $('bReset').onclick = () => { if (won) return; sfx.spin(); for (const p of pieces) { p.rot = L.pieces[p.i].r; p.cells = rotCells(p.base, p.rot); sendHome(p); } hud(); };
  $('bHint').onclick = () => {
    if (won) return;
    const p = pieces.find((q) => !(q.placed && q.rot === 0 && q.placed[0] === q.sol[0] && q.placed[1] === q.sol[1]));
    if (!p) return;
    GS.hint(); hints++;
    if (!started) { started = true; t0 = performance.now(); }
    p.rot = 0; p.cells = rotCells(p.base, 0);
    const want = new Set(p.cells.map(([x, y]) => K(p.sol[0] + x, p.sol[1] + y)));
    for (const q of pieces) if (q !== p && q.placed && q.cells.some(([x, y]) => want.has(K(q.placed[0] + x, q.placed[1] + y)))) { sendHome(q); q.expr = 'sad'; q.exprUntil = performance.now() + 800; }
    p.placed = [p.sol[0], p.sol[1]]; p.tx = bx + p.sol[0] * cs; p.ty = by + p.sol[1] * cs; p.ts = cs; p.z = ++zTop;
    p.squash = performance.now() + 250; p.expr = 'happy'; p.exprUntil = performance.now() + 1200;
    sfx.hint(); sparkle(p.tx + dims(p.cells)[0] * cs / 2, p.ty + dims(p.cells)[1] * cs / 2);
    $('foot').textContent = hints === 1 ? 'Hint used: 3 stars need a hint-free solve.' : `${hints} hints used.`;
    hud(); checkWin();
  };

  // ---------- render ----------
  function drawPiece(p, now, dt) {
    // motion
    if (now < (p.delay || 0)) return;
    const k = drag && drag.p === p && drag.moved ? 1 - Math.exp(-dt * 30) : 1 - Math.exp(-dt * 13);
    p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; p.s += (p.ts - p.s) * (1 - Math.exp(-dt * 14));
    p.spin *= Math.exp(-dt * 14); p.wob *= Math.exp(-dt * 6);
    if (now > p.nextBlink) { p.blinkUntil = now + 130; p.nextBlink = now + 1800 + Math.random() * 3500; }
    if (now > p.exprUntil && p.expr !== 'win') p.expr = p.placed && now - p.exprUntil > 2500 ? 'sleep' : 'idle';
    const [w, h] = dims(p.cells), [bw0, bh0] = dims(p.base);
    const lifted = drag && drag.p === p && drag.moved;
    let sx = 1, sy = 1, bounce = 0;
    if (p.squash > 0) { const t = (now - p.squash) / 1000; if (t > 0 && t < 0.6) { const a = Math.exp(-t * 7) * Math.sin(t * 28) * 0.12; sx = 1 + a; sy = 1 - a; } }
    if (won && now > p.winDelay) { const t = (now - p.winDelay) / 1000; bounce = Math.max(0, Math.sin(t * 9)) * Math.exp(-t * 0.9) * 0.18 * p.s; const a = Math.sin(t * 9) * Math.exp(-t * 0.9) * 0.06; sx = 1 - a; sy = 1 + a; }
    const breathe = 1 + Math.sin(now / 600 + p.seed) * 0.012;
    if (lifted) { sx *= 1.06; sy *= 1.06; }
    const cx = p.x + (w * p.s) / 2, cy = p.y + (h * p.s) / 2;
    ctx.save();
    // ground shadow
    if (lifted) { ctx.save(); ctx.globalAlpha = 0.25; ctx.translate(cx + 8, cy + 18); ctx.fillStyle = '#0f2c28'; ell(ctx, 0, 0, (w * p.s) / 2, (h * p.s) / 2.6); ctx.filter = 'blur(6px)'; ctx.fill(); ctx.restore(); }
    ctx.translate(cx, p.y + h * p.s - bounce);
    ctx.rotate(p.wob * 0.5); ctx.scale(sx, sy * breathe);
    ctx.translate(0, -(h * p.s) / 2);
    ctx.rotate(p.rot * Math.PI / 2 + p.spin);
    ctx.scale(p.s, p.s);
    ctx.translate(-bw0 / 2, -bh0 / 2);
    if (lifted) { ctx.shadowColor = 'rgba(15,45,40,.35)'; ctx.shadowBlur = 16 * scale; ctx.shadowOffsetY = 8 * scale; }
    const sp = p.sprite;
    ctx.drawImage(sp.cv, -sp.pad, -sp.pad, sp.w + sp.pad * 2, sp.h + sp.pad * 2);
    ctx.shadowColor = 'transparent';
    // eyes follow the pointer (or the dragged critter)
    const target = drag && drag.moved ? [drag.p.x + (dims(drag.p.cells)[0] * drag.p.s) / 2, drag.p.y] : pointer;
    const [hx, hy] = p.an.head;
    const wx = target[0] - cx, wy = target[1] - cy, ang = -(p.rot * Math.PI / 2);
    const lx = wx * Math.cos(ang) - wy * Math.sin(ang), ly = wx * Math.sin(ang) + wy * Math.cos(ang);
    const d = Math.hypot(lx, ly) || 1;
    drawFace(ctx, p, now, drag && drag.p === p ? [0, 0.2] : [lx / d, ly / d]);
    void hx; void hy;
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    // Schedule the next frame first, so one bad frame can never stop the loop for good.
    requestAnimationFrame(frame);
    if (L && scene && scene.width && scene.height) {
      const k = scale * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(scene, 0, 0);
      ctx.setTransform(k, 0, 0, k, ox * dpr, oy * dpr);
      // crate pop-in
      const intro = Math.min(1, (now - introAt) / 450);
      if (intro < 1) { ctx.save(); ctx.globalAlpha = 1 - intro; ctx.fillStyle = '#80b7ad'; ctx.fillRect(-ox / scale, -oy / scale, vw / scale, SHELF + oy / scale); ctx.restore(); }
      // empty slots on the shelf
      for (const p of pieces) {
        const h = homeOf(p);
        ctx.save(); ctx.translate(h.x, h.y); ctx.scale(h.s, h.s);
        ctx.fillStyle = 'rgba(30,15,6,.45)';
        roundPath(ctx, outline(p.cells), 0.18); ctx.fill();
        ctx.restore();
      }
      // drop preview
      if (drag && drag.moved) {
        const sn = snapOf({ ...drag.p, x: drag.p.tx, y: drag.p.ty });
        if (sn) {
          ctx.save();
          for (const [x, y] of drag.p.cells) {
            const gx = sn.gx + x, gy = sn.gy + y;
            if (!region.has(K(gx, gy))) continue;
            ctx.fillStyle = sn.ok ? 'rgba(255,246,214,.38)' : 'rgba(255,80,70,.35)';
            ctx.beginPath(); ctx.roundRect(bx + gx * cs + 3, by + gy * cs + 3, cs - 6, cs - 6, 6); ctx.fill();
          }
          ctx.restore();
        }
      }
      const order = pieces.slice().sort((a, b) => (a.placed ? 0 : 1) - (b.placed ? 0 : 1) || (a.z || 0) - (b.z || 0));
      if (drag) { order.splice(order.indexOf(drag.p), 1); order.push(drag.p); }
      for (const p of order) drawPiece(p, now, dt);
      // particles
      particles = particles.filter((q) => q.t < q.life);
      for (const q of particles) {
        q.t += dt; if (q.t < 0) continue;
        q.x += q.vx * dt; q.y += q.vy * dt;
        const a = 1 - q.t / q.life;
        ctx.save(); ctx.globalAlpha = Math.max(0, a);
        if (q.kind === 'puff') { q.vx *= 0.92; q.vy *= 0.92; ctx.fillStyle = q.col; disc(ctx, q.x, q.y, q.r * (1 + q.t * 2)); ctx.fill(); }
        else if (q.kind === 'heart') {
          ctx.translate(q.x, q.y); ctx.scale(q.r / 10, q.r / 10); ctx.fillStyle = '#ff5d8f';
          ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-10, -4, -5, -12, 0, -6); ctx.bezierCurveTo(5, -12, 10, -4, 0, 4); ctx.fill();
        } else if (q.kind === 'conf') {
          q.vy += 520 * dt; q.vx *= 0.99; q.rot += q.vr * dt;
          ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.fillRect(-q.r / 2, -q.r / 4, q.r, q.r / 2);
        } else { ctx.fillStyle = q.col; ctx.translate(q.x, q.y); ctx.rotate(q.t * 6); ctx.fillRect(-q.r, -q.r / 3, q.r * 2, q.r / 1.5); ctx.fillRect(-q.r / 3, -q.r, q.r / 1.5, q.r * 2); }
        ctx.restore();
      }
    }
  }

  // ---------- menus ----------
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
      b.setAttribute('aria-label', `Level ${id}, ${l.pieces.length} critters${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; load(id); };
      g.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }

  // test hook: the stored solution
  window.__critter = { dbg: () => ({ ps: pieces.map((p) => ({ x: p.x, y: p.y, s: p.s, sol: p.sol, rot: p.rot, placed: p.placed })), bx, by, cs, ox, oy, scale }), solve: (n = 99) => { for (let k = 0; k < n; k++) $('bHint').onclick(); }, won: () => won, level: () => levelId };

  load(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
  requestAnimationFrame(frame);
}
