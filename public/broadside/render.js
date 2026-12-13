/* Broadside rendering: boards are drawn on canvas each frame (moving water, ships drawn from code, markers, fire and
   smoke), and a full-window overlay carries shells between the two boards. */
(function () {
  'use strict';
  const TAU = Math.PI * 2;
  const C = {
    water: '#0a2536',
    grid: 'rgba(150, 205, 235, 0.09)',
    gridEdge: 'rgba(150, 205, 235, 0.26)',
    label: 'rgba(160, 188, 210, 0.62)',
    amber: '#ffb020',
    red: '#ff4a3d',
    green: '#38d39f',
    miss: '#dfe9f0',
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = { outBack: (t) => { const c = 1.7; return Math.max(0, 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2)); }, outCubic: (t) => 1 - Math.pow(1 - t, 3), inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) };
  const rand = (a, b) => a + Math.random() * (b - a);
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);

  // ------------------------------------------------------------------ water caustics
  function periodicNoise(size, period) {
    const g = new Float32Array(period * period).map(() => Math.random());
    const out = new Float32Array(size * size);
    const sm = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * period, y0 = Math.floor(fy), ty = sm(fy - y0), y1 = (y0 + 1) % period;
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * period, x0 = Math.floor(fx), tx = sm(fx - x0), x1 = (x0 + 1) % period;
        const a = g[y0 * period + x0], b = g[y0 * period + x1], c = g[y1 * period + x0], d = g[y1 * period + x1];
        out[y * size + x] = (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
      }
    }
    return out;
  }
  let causticTile = null;
  function caustics() {
    if (causticTile) return causticTile;
    const size = 256;
    const a = periodicNoise(size, 5), a2 = periodicNoise(size, 10), b = periodicNoise(size, 5), b2 = periodicNoise(size, 10);
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const cx = cv.getContext('2d');
    const img = cx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const n1 = a[i] * 0.7 + a2[i] * 0.3, n2 = b[i] * 0.7 + b2[i] * 0.3;
      const v = Math.pow(Math.max(0, 1 - Math.abs(n1 - n2) * 7), 3);
      img.data[i * 4] = 190; img.data[i * 4 + 1] = 235; img.data[i * 4 + 2] = 255;
      img.data[i * 4 + 3] = Math.round(v * 255);
    }
    cx.putImageData(img, 0, 0);
    causticTile = cv;
    return cv;
  }

  // ------------------------------------------------------------------ ships
  const SHAPE = {
    carrier: { inset: 0.1, bow: 0.95, stern: 0.08 },
    battleship: { inset: 0.16, bow: 1.35, stern: 0.22 },
    cruiser: { inset: 0.2, bow: 1.1, stern: 0.2 },
    destroyer: { inset: 0.25, bow: 0.85, stern: 0.16 },
    submarine: { inset: 0.28, bow: 0.7, stern: 0.5 },
  };
  function hullPath(type, L, c) {
    const s = SHAPE[type] || SHAPE.cruiser;
    const t = c * s.inset, b = c - t, m = c / 2, x0 = c * 0.08, x1 = L - c * 0.05;
    const bow = Math.min(c * s.bow, L * 0.45), sr = Math.min(c * s.stern, (b - t) / 2);
    const p = new Path2D();
    if (type === 'submarine') {
      const r = (b - t) / 2;
      p.moveTo(x0 + r, t);
      p.lineTo(x1 - bow, t);
      p.bezierCurveTo(x1 - bow * 0.3, t, x1, m - r * 0.35, x1, m);
      p.bezierCurveTo(x1, m + r * 0.35, x1 - bow * 0.3, b, x1 - bow, b);
      p.lineTo(x0 + r, b);
      p.arc(x0 + r, m, r, Math.PI / 2, Math.PI * 1.5);
      p.closePath();
      return p;
    }
    p.moveTo(x0 + sr, t);
    p.lineTo(x1 - bow, t);
    p.quadraticCurveTo(x1 - bow * 0.22, t, x1, m);
    p.quadraticCurveTo(x1 - bow * 0.22, b, x1 - bow, b);
    p.lineTo(x0 + sr, b);
    p.quadraticCurveTo(x0, b, x0, b - sr);
    p.lineTo(x0, t + sr);
    p.quadraticCurveTo(x0, t, x0 + sr, t);
    p.closePath();
    return p;
  }

  function seeded(seed) {
    let s = seed * 9301 + 49297;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }

  function turret(ctx, x, y, c, dir, twin = true) {
    const r = c * 0.15;
    ctx.strokeStyle = '#262e36';
    ctx.lineWidth = c * 0.04;
    ctx.lineCap = 'round';
    for (const off of twin ? [-0.05, 0.05] : [0]) {
      ctx.beginPath();
      ctx.moveTo(x, y + off * c);
      ctx.lineTo(x + dir * c * 0.38, y + off * c);
      ctx.stroke();
    }
    ctx.fillStyle = '#56626d';
    ctx.beginPath();
    ctx.moveTo(x - dir * r * 1.1, y - r);
    ctx.lineTo(x + dir * r * 0.5, y - r);
    ctx.arc(x + dir * r * 0.5, y, r, -Math.PI / 2 * dir, Math.PI / 2 * dir, dir < 0);
    ctx.lineTo(x - dir * r * 1.1, y + r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(x - r * 0.9, y - r * 0.85, r * 1.4, r * 0.4);
  }
  function block(ctx, x, y, w, h, col, r) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  function shipDetails(ctx, type, L, c) {
    const s = SHAPE[type] || SHAPE.cruiser, m = c / 2, x1 = L - c * 0.05, bow = Math.min(c * s.bow, L * 0.45);
    const t = c * s.inset, h = c - 2 * t;
    if (type === 'carrier') {
      ctx.fillStyle = '#434c55';
      ctx.fillRect(0, 0, L, c);
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = c * 0.025;
      ctx.setLineDash([c * 0.16, c * 0.12]);
      ctx.beginPath(); ctx.moveTo(c * 0.3, m + c * 0.05); ctx.lineTo(x1 - c * 0.55, m + c * 0.05); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = 'rgba(255,214,120,0.35)';
      ctx.beginPath(); ctx.moveTo(c * 0.25, c - t - c * 0.06); ctx.lineTo(L * 0.5, t + c * 0.14); ctx.stroke();
      // island
      block(ctx, L * 0.6, t + c * 0.02, c * 0.75, c * 0.2, '#8693a0', c * 0.04);
      block(ctx, L * 0.6 + c * 0.15, t + c * 0.05, c * 0.2, c * 0.13, '#2e363e', c * 0.03);
      // parked aircraft
      ctx.fillStyle = '#a9b5c0';
      for (const ax of [0.2, 0.3, 0.4]) {
        const px = L * ax, py = m + c * 0.22, k = c * 0.12;
        ctx.beginPath();
        ctx.moveTo(px + k, py); ctx.lineTo(px - k * 0.8, py - k * 0.25); ctx.lineTo(px - k * 0.8, py + k * 0.25); ctx.closePath(); ctx.fill();
        ctx.fillRect(px - k * 0.2, py - k * 0.85, k * 0.35, k * 1.7);
      }
      return;
    }
    if (type === 'submarine') {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, m, L, c);
      block(ctx, L * 0.36, m - c * 0.09, c * 0.62, c * 0.18, '#232b33', c * 0.09);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      for (const hx of [0.18, 0.62, 0.72]) { ctx.beginPath(); ctx.arc(L * hx, m, c * 0.035, 0, TAU); ctx.fill(); }
      return;
    }
    // deck planking
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) { const y = t + (h * k) / 4; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L, y); ctx.stroke(); }
    const sup = (x, w) => {
      block(ctx, x, m - h * 0.32, w, h * 0.64, '#8a97a3', c * 0.05);
      block(ctx, x + w * 0.15, m - h * 0.2, w * 0.45, h * 0.4, '#a4b0bb', c * 0.04);
    };
    const funnel = (x) => {
      ctx.fillStyle = '#2b3239';
      ctx.beginPath(); ctx.ellipse(x, m, c * 0.13, h * 0.22, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#11161b';
      ctx.beginPath(); ctx.ellipse(x, m, c * 0.07, h * 0.12, 0, 0, TAU); ctx.fill();
    };
    if (type === 'battleship') {
      turret(ctx, x1 - bow * 0.95, m, c, 1);
      turret(ctx, x1 - bow * 0.95 - c * 0.5, m, c, 1);
      sup(L * 0.4, c * 0.85);
      funnel(L * 0.36);
      turret(ctx, c * 0.62, m, c, -1);
    } else if (type === 'cruiser') {
      turret(ctx, x1 - bow * 0.95, m, c, 1);
      sup(L * 0.38, c * 0.7);
      funnel(L * 0.32);
      turret(ctx, c * 0.55, m, c, -1);
    } else {
      turret(ctx, x1 - bow * 1.05, m, c, 1, false);
      sup(L * 0.32, c * 0.5);
      funnel(L * 0.26);
    }
  }

  /**
   * Draw a ship with its stern on cell (px, py). o: { alpha, state: 'afloat' | 'sunk' | 'ghost' | 'hidden', hits,
   * t, seed, wake }.
   */
  function drawShip(ctx, s, px, py, c, o = {}) {
    const L = s.len * c;
    const state = o.state || 'afloat';
    ctx.save();
    ctx.translate(px, py);
    if (s.v) { ctx.translate(c, 0); ctx.rotate(Math.PI / 2); }
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    const hull = hullPath(s.type, L, c);

    if (state === 'afloat' && o.wake) {
      // bow wave and a faint wake trailing off the stern
      const m = c / 2, x1 = L - c * 0.05, k = 0.5 + 0.5 * Math.sin((o.t || 0) * 2 + (o.seed || 0));
      ctx.strokeStyle = `rgba(220,240,255,${0.18 + k * 0.1})`;
      ctx.lineWidth = Math.max(1, c * 0.025);
      ctx.beginPath();
      ctx.moveTo(x1 + c * 0.02, m);
      ctx.quadraticCurveTo(x1 - c * 0.5, m - c * 0.5, x1 - c * 1.1, m - c * 0.48);
      ctx.moveTo(x1 + c * 0.02, m);
      ctx.quadraticCurveTo(x1 - c * 0.5, m + c * 0.5, x1 - c * 1.1, m + c * 0.48);
      ctx.stroke();
    }
    if (state !== 'ghost') {
      ctx.save();
      ctx.translate(c * 0.05, c * 0.08);
      ctx.fillStyle = 'rgba(0, 6, 14, 0.5)';
      ctx.fill(hull);
      ctx.restore();
    }
    ctx.fillStyle = s.type === 'submarine' ? '#3a444e' : '#6d7a86';
    ctx.fill(hull);
    ctx.save();
    ctx.clip(hull);
    shipDetails(ctx, s.type, L, c);
    // bulwark shading along the hull edge
    ctx.lineWidth = c * 0.12;
    ctx.strokeStyle = 'rgba(20, 28, 36, 0.38)';
    ctx.stroke(hull);
    if (o.hits) {
      for (let k = 0; k < s.len; k++) {
        if (!o.hits[k]) continue;
        const r = seeded((o.seed || 1) * 31 + k * 7);
        const cx = k * c + c / 2, cy = c / 2;
        ctx.fillStyle = 'rgba(14, 10, 8, 0.78)';
        for (let j = 0; j < 6; j++) {
          ctx.beginPath();
          ctx.arc(cx + (r() - 0.5) * c * 0.5, cy + (r() - 0.5) * c * 0.35, c * (0.12 + r() * 0.16), 0, TAU);
          ctx.fill();
        }
        if (state === 'afloat') {
          const fl = 0.6 + 0.4 * Math.sin((o.t || 0) * 13 + k * 2.1);
          ctx.fillStyle = `rgba(255, 110, 40, ${0.55 * fl})`;
          ctx.beginPath(); ctx.arc(cx, cy, c * 0.11, 0, TAU); ctx.fill();
          ctx.fillStyle = `rgba(255, 220, 140, ${0.7 * fl})`;
          ctx.beginPath(); ctx.arc(cx + c * 0.03, cy - c * 0.02, c * 0.045, 0, TAU); ctx.fill();
        }
      }
    }
    if (state === 'sunk') {
      ctx.fillStyle = 'rgba(10, 12, 14, 0.62)';
      ctx.fillRect(0, 0, L, c);
    }
    ctx.restore();
    ctx.lineWidth = Math.max(1, c * 0.035);
    if (state === 'sunk') {
      ctx.strokeStyle = C.red;
      ctx.lineWidth = Math.max(1.5, c * 0.05);
    } else if (state === 'hidden') {
      ctx.strokeStyle = C.amber;
      ctx.setLineDash([c * 0.12, c * 0.1]);
    } else ctx.strokeStyle = '#1b232b';
    ctx.stroke(hull);
    ctx.restore();
  }

  /** A ship on its own small canvas (fleet tray and status lists). */
  function shipIcon(canvas, s, o = {}) {
    const ratio = dpr();
    const w = o.w || canvas.clientWidth || canvas.width, h = o.h || canvas.clientHeight || canvas.height;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const c = Math.min(h, w / s.len);
    drawShip(ctx, { ...s, v: false }, (w - c * s.len) / 2, (h - c) / 2, c, { state: o.state, hits: o.hits, seed: s.id + 1, alpha: o.alpha });
  }

  // ------------------------------------------------------------------ particles
  function stepParticles(list, dt, c) {
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.age += dt;
      if (p.age >= p.life) { list.splice(i, 1); continue; }
      p.px = p.x; p.py = p.y;
      const drag = Math.pow(p.drag || 1, dt * 60);
      p.vx *= drag; p.vy *= drag;
      p.x += (p.vx + (p.wx || 0) * c) * dt;
      p.y += (p.vy + (p.wy || 0) * c) * dt;
      if (p.spin) p.rot += p.spin * dt;
    }
  }
  function drawParticles(ctx, list, c) {
    // smoke first (normal blending), then glowing things added on top
    for (const p of list) {
      if (p.delay > 0 || (p.type !== 'smoke' && p.type !== 'debris' && p.type !== 'foam' && p.type !== 'drop' && p.type !== 'wake')) continue;
      const f = p.age / p.life;
      if (p.type === 'smoke') {
        const r = p.r0 + (p.r1 - p.r0) * ease.outCubic(f);
        const a = p.a * (f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85);
        ctx.fillStyle = `rgba(${p.col || '38,42,48'},${a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      } else if (p.type === 'debris') {
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = `rgba(30,32,36,${1 - f})`;
        ctx.fillRect(-p.r0, -p.r0 * 0.5, p.r0 * 2, p.r0);
        ctx.restore();
      } else if (p.type === 'foam' || p.type === 'wake') {
        const r = p.r0 + (p.r1 - p.r0) * ease.outCubic(f);
        ctx.fillStyle = `rgba(225,242,255,${p.a * (1 - f)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      } else if (p.type === 'drop') {
        ctx.fillStyle = `rgba(235,247,255,${0.9 * (1 - f)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r0 * (1 - f * 0.5), 0, TAU); ctx.fill();
      }
    }
    for (const p of list) {
      if (p.delay > 0 || p.type !== 'ring') continue;
      const f = p.age / p.life, r = p.r0 + (p.r1 - p.r0) * ease.outCubic(f);
      ctx.strokeStyle = `rgba(${p.col},${p.a * (1 - f)})`;
      ctx.lineWidth = Math.max(0.5, p.w * (1 - f * 0.7));
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const p of list) {
      if (p.delay > 0) continue;
      const f = p.age / p.life;
      if (p.type === 'fire') {
        const r = p.r0 * (1 - f * 0.75);
        const col = f < 0.25 ? '255,236,180' : f < 0.55 ? '255,170,60' : '240,80,30';
        ctx.fillStyle = `rgba(${col},${(p.a || 0.75) * (1 - f)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      } else if (p.type === 'flash') {
        const r = p.r0 + (p.r1 - p.r0) * ease.outCubic(f);
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        g.addColorStop(0, `rgba(${p.col || '255,240,200'},${(1 - f) * (p.a || 1)})`);
        g.addColorStop(0.4, `rgba(${p.col2 || '255,150,50'},${(1 - f) * 0.6 * (p.a || 1)})`);
        g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      } else if (p.type === 'spark') {
        ctx.strokeStyle = `rgba(255,${200 - f * 120},${110 - f * 80},${1 - f})`;
        ctx.lineWidth = Math.max(0.8, c * 0.03);
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke();
      } else if (p.type === 'glow') {
        ctx.fillStyle = `rgba(${p.col},${p.a * (1 - f)})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r0, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }
  const P = (o) => Object.assign({ age: 0, delay: 0, vx: 0, vy: 0, drag: 1, a: 1, rot: 0 }, o);

  // ------------------------------------------------------------------ board view
  class BoardView {
    constructor(canvas, opts = {}) {
      this.cv = canvas;
      this.ctx = canvas.getContext('2d');
      this.role = opts.role || 'own'; // 'own' shows every ship; 'enemy' only sunk ones
      this.labels = opts.labels !== false;
      this.wake = opts.wake !== false;
      this.size = 0;
      this.board = null;
      this.particles = [];
      this.hover = null;
      this.aim = null; // { cells, kind, ok, dir }
      this.ghost = null; // { ship, x, y, ok }
      this.lifted = -1; // ship id being moved during deployment
      this.highlight = 'none';
      this.reveal = false;
      this.runner = null;
      this.seed = Math.random() * 100;
      this.dim = 0;
    }
    setBoard(board) {
      this.board = board;
      this.n = board.n;
      this.vis = new Uint8Array(this.n * this.n);
      this.born = new Float64Array(this.n * this.n);
      this.sunkShown = new Set();
      this.sonar = [];
      this.particles = [];
      this.reveal = false;
      this.layout(this.size);
    }
    /** Show the board's state at once, without animation (a pass-and-play handover). */
    syncFrom(board) {
      const b = board || this.board;
      if (b !== this.board) this.setBoard(b);
      for (let i = 0; i < this.vis.length; i++) this.vis[i] = b.shot[i] || (b.mark[i] ? 4 : 0);
      this.born.fill(-10);
      this.sunkShown = new Set(b.ships.filter((s) => s.sunk).map((s) => s.id));
      this.sonar = b.sonar.map((r) => ({ ...r, born: -10 }));
      this.particles = [];
    }
    layout(px) {
      if (!px) return;
      const r = dpr();
      this.size = px;
      this.cv.style.width = this.cv.style.height = px + 'px';
      this.cv.width = this.cv.height = Math.round(px * r);
      this.ratio = r;
      this.m = this.labels ? Math.max(14, Math.round(px * 0.048)) : 2;
      this.cell = (px - this.m - 2) / (this.n || 10);
      this.ox = this.m;
      this.oy = this.m;
    }
    cellAt(clientX, clientY) {
      const r = this.cv.getBoundingClientRect();
      const k = this.size / (r.width || 1);
      const x = Math.floor(((clientX - r.left) * k - this.ox) / this.cell);
      const y = Math.floor(((clientY - r.top) * k - this.oy) / this.cell);
      return x >= 0 && y >= 0 && x < this.n && y < this.n ? { x, y } : null;
    }
    /** Like cellAt, but for a ship's stern: may lie off the grid so the preview can show a ship hanging off it. */
    rawCell(clientX, clientY) {
      const r = this.cv.getBoundingClientRect();
      const k = this.size / (r.width || 1);
      return { fx: ((clientX - r.left) * k - this.ox) / this.cell, fy: ((clientY - r.top) * k - this.oy) / this.cell, inside: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom };
    }
    toClient(x, y) {
      const r = this.cv.getBoundingClientRect();
      const k = (r.width || 1) / this.size;
      return { x: r.left + (this.ox + (x + 0.5) * this.cell) * k, y: r.top + (this.oy + (y + 0.5) * this.cell) * k, scale: k };
    }
    /** Centre of a square in board space: the space the water, ships and particles are drawn in, inside the labels. */
    center(x, y) { return { x: (x + 0.5) * this.cell, y: (y + 0.5) * this.cell }; }

    // ---------------- reveals (called when a shell lands)
    show(x, y, state, t) {
      const i = y * this.n + x;
      this.vis[i] = state;
      this.born[i] = t;
    }
    showSunk(ship, t) { this.sunkShown.add(ship.id); this.sunkAt = this.sunkAt || {}; this.sunkAt[ship.id] = t; }
    addSonar(r, t) { this.sonar.push({ ...r, born: t }); }

    // ---------------- effects
    explode(x, y, big) {
      const c = this.cell, { x: cx, y: cy } = this.center(x, y), ps = this.particles;
      const k = big ? 1.5 : 1;
      ps.push(P({ type: 'flash', x: cx, y: cy, r0: c * 0.3, r1: c * 1.5 * k, life: 0.26 }));
      ps.push(P({ type: 'ring', x: cx, y: cy, r0: c * 0.2, r1: c * 1.9 * k, life: 0.5, col: '255,190,120', a: 0.85, w: c * 0.09 }));
      ps.push(P({ type: 'ring', x: cx, y: cy, r0: c * 0.3, r1: c * 1.3 * k, life: 0.9, col: '210,235,255', a: 0.35, w: c * 0.04, delay: 0.08 }));
      for (let i = 0; i < 14 * k; i++) {
        const a = rand(0, TAU), sp = rand(0.6, 2.4) * c;
        ps.push(P({ type: 'fire', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.9, r0: rand(0.22, 0.42) * c * k, life: rand(0.35, 0.75) }));
      }
      for (let i = 0; i < 18 * k; i++) {
        const a = rand(0, TAU), sp = rand(3, 7.5) * c;
        ps.push(P({ type: 'spark', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.9, life: rand(0.25, 0.6) }));
      }
      for (let i = 0; i < 6 * k; i++) {
        const a = rand(0, TAU), sp = rand(1.4, 3.6) * c;
        ps.push(P({ type: 'debris', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.9, r0: rand(0.04, 0.08) * c, spin: rand(-12, 12), life: rand(0.6, 1.1) }));
      }
      for (let i = 0; i < 8 * k; i++) {
        const a = rand(0, TAU), sp = rand(0.2, 0.7) * c;
        ps.push(P({ type: 'smoke', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, wx: 0.15, wy: -0.22, r0: c * 0.2, r1: c * rand(0.6, 0.95) * k, a: 0.55, life: rand(1.3, 2.2), delay: rand(0.05, 0.25) }));
      }
    }
    splash(x, y) {
      const c = this.cell, { x: cx, y: cy } = this.center(x, y), ps = this.particles;
      ps.push(P({ type: 'flash', x: cx, y: cy, r0: c * 0.1, r1: c * 0.7, life: 0.18, col: '235,248,255', col2: '170,220,255', a: 0.8 }));
      ps.push(P({ type: 'foam', x: cx, y: cy, r0: c * 0.25, r1: c * 0.55, life: 0.9, a: 0.55 }));
      [0, 0.12, 0.26].forEach((d, i) => ps.push(P({ type: 'ring', x: cx, y: cy, r0: c * 0.15, r1: c * (0.8 + i * 0.35), life: 0.9, col: '220,240,255', a: 0.75 - i * 0.18, w: c * 0.045, delay: d })));
      for (let i = 0; i < 18; i++) {
        const a = rand(0, TAU), sp = rand(0.9, 3.2) * c;
        ps.push(P({ type: 'drop', x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.88, r0: rand(0.04, 0.085) * c, life: rand(0.35, 0.7) }));
      }
    }
    ping(cx0, cy0) {
      const c = this.cell, { x: cx, y: cy } = this.center(cx0, cy0), ps = this.particles;
      [0, 0.22, 0.44].forEach((d) => ps.push(P({ type: 'ring', x: cx, y: cy, r0: c * 0.2, r1: c * 2.3, life: 1.1, col: '56,211,159', a: 0.9, w: c * 0.06, delay: d })));
      ps.push(P({ type: 'flash', x: cx, y: cy, r0: c * 0.2, r1: c * 1.2, life: 0.5, col: '160,255,220', col2: '56,211,159', a: 0.6 }));
      this.sweep = { x: cx0, y: cy0, t0: performance.now() / 1000 };
    }
    /** Torpedo runs along a path of cells; onCell fires as it passes each centre. Resolves at the end. */
    torpedo(path, dir, dur, onCell) {
      return new Promise((resolve) => {
        this.runner = { path, dir, dur, t0: performance.now() / 1000, onCell, next: 0, resolve };
      });
    }

    // ---------------- frame
    draw(t, dt) {
      if (!this.board || !this.size) return;
      const ctx = this.ctx, n = this.n, c = this.cell, S = this.n * c, b = this.board;
      ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
      ctx.clearRect(0, 0, this.size, this.size);

      if (this.labels) {
        const fs = Math.max(9, Math.min(13, c * 0.4));
        ctx.font = `600 ${fs}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (let k = 0; k < n; k++) {
          const hot = this.hover && (this.hover.x === k);
          ctx.fillStyle = hot ? C.amber : C.label;
          ctx.fillText(String.fromCharCode(65 + k), this.ox + (k + 0.5) * c, this.m / 2);
          const hotY = this.hover && this.hover.y === k;
          ctx.fillStyle = hotY ? C.amber : C.label;
          ctx.fillText(String(k + 1), this.m / 2 - 1, this.oy + (k + 0.5) * c);
        }
      }

      ctx.save();
      ctx.translate(this.ox, this.oy);
      ctx.beginPath(); ctx.rect(0, 0, S, S); ctx.clip();

      // water
      ctx.fillStyle = C.water;
      ctx.fillRect(0, 0, S, S);
      const tile = caustics();
      const pat = ctx.createPattern(tile, 'repeat');
      const sc = Math.min(c * 3.2, 110) / 256;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [ax, ay, al, k] of [[0.05, 0.03, 0.075, 1], [-0.035, 0.045, 0.05, 1.7]]) {
        ctx.save();
        ctx.globalAlpha = al;
        const offx = ((t * ax + this.seed) * 256) % 256, offy = ((t * ay) * 256) % 256;
        ctx.scale(sc * k, sc * k);
        ctx.translate(offx, offy);
        ctx.fillStyle = pat;
        ctx.fillRect(-offx - 256, -offy - 256, S / (sc * k) + 512, S / (sc * k) + 512);
        ctx.restore();
      }
      ctx.restore();
      // darker water toward the edge of the chart
      for (let k = 0; k < 6; k++) {
        ctx.strokeStyle = `rgba(2, 10, 18, ${0.11 - k * 0.016})`;
        ctx.lineWidth = c * 0.12;
        ctx.strokeRect(c * 0.06 + k * c * 0.12, c * 0.06 + k * c * 0.12, S - (c * 0.12 + k * c * 0.24), S - (c * 0.12 + k * c * 0.24));
      }

      // grid
      ctx.strokeStyle = C.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 1; k < n; k++) {
        const p = Math.round(k * c) + 0.5;
        ctx.moveTo(p, 0); ctx.lineTo(p, S);
        ctx.moveTo(0, p); ctx.lineTo(S, p);
      }
      ctx.stroke();

      // hover cross-lines
      if (this.hover && !this.ghost) {
        ctx.fillStyle = 'rgba(255, 176, 32, 0.05)';
        ctx.fillRect(this.hover.x * c, 0, c, S);
        ctx.fillRect(0, this.hover.y * c, S, c);
      }

      // sonar readings
      for (const r of this.sonar) {
        const age = t - r.born, k = clamp(age / 0.5, 0, 1);
        const x0 = (r.x - 1) * c, y0 = (r.y - 1) * c;
        ctx.save();
        ctx.globalAlpha = k;
        ctx.fillStyle = r.count ? 'rgba(56, 211, 159, 0.08)' : 'rgba(56, 211, 159, 0.035)';
        ctx.fillRect(x0, y0, c * 3, c * 3);
        ctx.strokeStyle = 'rgba(56, 211, 159, 0.7)';
        ctx.setLineDash([c * 0.15, c * 0.1]);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x0 + 1.5, y0 + 1.5, c * 3 - 3, c * 3 - 3);
        ctx.setLineDash([]);
        const bx = x0 + c * 3 - c * 0.38, by = y0 + c * 0.38, br = c * 0.3 * ease.outBack(k);
        ctx.fillStyle = r.count ? C.green : '#1b4f42';
        ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fill();
        ctx.fillStyle = r.count ? '#04261b' : '#bff3df';
        ctx.font = `700 ${Math.max(9, c * 0.36)}px "IBM Plex Mono", monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(r.count), bx, by + 1);
        ctx.restore();
      }
      if (this.sweep) {
        const age = t - this.sweep.t0;
        if (age > 1) this.sweep = null;
        else {
          const { x: cx, y: cy } = this.center(this.sweep.x, this.sweep.y), a = age * TAU * 1.3;
          ctx.save();
          ctx.beginPath(); ctx.rect((this.sweep.x - 1) * c, (this.sweep.y - 1) * c, c * 3, c * 3); ctx.clip();
          ctx.globalAlpha = 1 - age;
          ctx.fillStyle = 'rgba(56, 211, 159, 0.25)';
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, c * 2.2, a - 0.6, a); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = C.green; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * c * 2.2, cy + Math.sin(a) * c * 2.2); ctx.stroke();
          ctx.restore();
        }
      }

      // known-empty squares
      ctx.fillStyle = 'rgba(190, 215, 232, 0.28)';
      for (let i = 0; i < this.vis.length; i++) {
        if (this.vis[i] !== 4) continue;
        const k = clamp((t - this.born[i]) / 0.3, 0, 1);
        ctx.beginPath(); ctx.arc((i % n + 0.5) * c, (Math.floor(i / n) + 0.5) * c, c * 0.06 * k, 0, TAU); ctx.fill();
      }

      // scorch on water under hits
      for (let i = 0; i < this.vis.length; i++) {
        if (this.vis[i] !== 2) continue;
        const cx = (i % n + 0.5) * c, cy = (Math.floor(i / n) + 0.5) * c;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, c * 0.6);
        g.addColorStop(0, 'rgba(10, 8, 6, 0.55)');
        g.addColorStop(1, 'rgba(10, 8, 6, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(cx - c * 0.6, cy - c * 0.6, c * 1.2, c * 1.2);
      }

      // ships
      for (const s of b.ships) {
        if (!s.placed || s.id === this.lifted) continue;
        const shown = this.sunkShown.has(s.id);
        const hits = s.hits.map((h, k) => h && this.vis[(s.v ? s.y + k : s.y) * n + (s.v ? s.x : s.x + k)] === 2);
        if (this.role === 'own') {
          drawShip(ctx, s, s.x * c, s.y * c, c, { state: shown ? 'sunk' : 'afloat', hits, t, seed: s.id + 1, wake: this.wake && !shown });
        } else if (shown) {
          const age = t - ((this.sunkAt && this.sunkAt[s.id]) || -10);
          drawShip(ctx, s, s.x * c, s.y * c, c, { state: 'sunk', hits, t, seed: s.id + 1, alpha: clamp(age / 0.6, 0, 1) });
        } else if (this.reveal) {
          drawShip(ctx, s, s.x * c, s.y * c, c, { state: 'hidden', hits, t, seed: s.id + 1, alpha: 0.7 });
        }
      }

      // misses and hit markers
      for (let i = 0; i < this.vis.length; i++) {
        const v = this.vis[i];
        if (v !== 1 && v !== 2) continue;
        const cx = (i % n + 0.5) * c, cy = (Math.floor(i / n) + 0.5) * c;
        const k = ease.outBack(clamp((t - this.born[i]) / 0.35, 0, 1));
        if (v === 1) {
          ctx.fillStyle = 'rgba(223, 233, 240, 0.16)';
          ctx.beginPath(); ctx.arc(cx, cy, c * 0.2 * k, 0, TAU); ctx.fill();
          ctx.fillStyle = C.miss;
          ctx.beginPath(); ctx.arc(cx, cy, c * 0.09 * k, 0, TAU); ctx.fill();
        } else {
          const own = this.role === 'own' || this.sunkShown.has(b.occ[i]);
          if (!own) {
            ctx.strokeStyle = C.red;
            ctx.lineWidth = Math.max(1.5, c * 0.07);
            ctx.beginPath(); ctx.arc(cx, cy, c * 0.26 * k, 0, TAU); ctx.stroke();
            ctx.fillStyle = C.red;
            ctx.beginPath(); ctx.arc(cx, cy, c * 0.1 * k, 0, TAU); ctx.fill();
          }
        }
      }

      // fire and smoke from every burning square
      const ps = this.particles;
      if (ps.length < 900) {
        for (let i = 0; i < this.vis.length; i++) {
          if (this.vis[i] !== 2 || t - this.born[i] < 0.15) continue;
          const sunk = b.occ[i] >= 0 && b.ships[b.occ[i]].sunk && this.sunkShown.has(b.occ[i]);
          const cx = (i % n + 0.5) * c, cy = (Math.floor(i / n) + 0.5) * c;
          if (!sunk && Math.random() < dt * 16) ps.push(P({ type: 'fire', x: cx + rand(-0.14, 0.14) * c, y: cy + rand(-0.12, 0.12) * c, vx: rand(-0.1, 0.1) * c, vy: rand(-0.45, -0.15) * c, wx: 0.12, r0: rand(0.16, 0.26) * c, life: rand(0.4, 0.75), a: 0.7 }));
          if (Math.random() < dt * (sunk ? 2.5 : 5)) ps.push(P({ type: 'smoke', x: cx + rand(-0.1, 0.1) * c, y: cy, vx: rand(-0.05, 0.05) * c, vy: rand(-0.2, -0.05) * c, wx: 0.22, wy: -0.28, r0: c * 0.12, r1: c * rand(0.45, 0.7), a: sunk ? 0.32 : 0.45, life: rand(1.6, 2.6) }));
        }
      }

      // torpedo run
      if (this.runner) this.drawRunner(ctx, t, c);

      stepParticles(ps, dt, c);
      drawParticles(ctx, ps, c);

      // placement ghost
      if (this.ghost) {
        const g = this.ghost;
        for (const [x, y] of g.cells) {
          ctx.fillStyle = g.ok ? 'rgba(56, 211, 159, 0.22)' : 'rgba(255, 74, 61, 0.26)';
          ctx.fillRect(x * c + 1, y * c + 1, c - 2, c - 2);
        }
        drawShip(ctx, { ...g.ship, v: g.v }, g.x * c, g.y * c, c, { state: 'ghost', alpha: g.ok ? 0.9 : 0.55 });
      }

      // weapon aim
      if (this.aim) {
        const a = this.aim, pulse = 0.5 + 0.5 * Math.sin(t * 6);
        const col = a.kind === 'sonar' ? '56, 211, 159' : a.ok ? '255, 176, 32' : '255, 74, 61';
        for (const [x, y] of a.cells) {
          ctx.fillStyle = `rgba(${col}, ${0.12 + pulse * 0.08})`;
          ctx.fillRect(x * c + 1, y * c + 1, c - 2, c - 2);
        }
        if (a.kind === 'torpedo' && a.cells.length) {
          const [lx, ly] = a.cells[a.cells.length - 1], [fx, fy] = a.cells[0];
          ctx.strokeStyle = `rgba(${col}, 0.9)`;
          ctx.lineWidth = 2;
          ctx.setLineDash([c * 0.2, c * 0.14]);
          ctx.lineDashOffset = -t * c * 1.2;
          ctx.beginPath(); ctx.moveTo((fx + 0.5) * c - (a.dir === 'h' ? c * 0.5 : 0), (fy + 0.5) * c - (a.dir === 'v' ? c * 0.5 : 0)); ctx.lineTo((lx + 0.5) * c, (ly + 0.5) * c); ctx.stroke();
          ctx.setLineDash([]);
          const ex = (lx + 0.5) * c, ey = (ly + 0.5) * c, h = c * 0.3;
          ctx.fillStyle = `rgba(${col}, 0.95)`;
          ctx.beginPath();
          if (a.dir === 'h') { ctx.moveTo(ex + h, ey); ctx.lineTo(ex - h * 0.4, ey - h * 0.8); ctx.lineTo(ex - h * 0.4, ey + h * 0.8); }
          else { ctx.moveTo(ex, ey + h); ctx.lineTo(ex - h * 0.8, ey - h * 0.4); ctx.lineTo(ex + h * 0.8, ey - h * 0.4); }
          ctx.fill();
        }
        if (a.kind === 'sonar' && a.cells.length) {
          const xs = a.cells.map((p) => p[0]), ys = a.cells.map((p) => p[1]);
          ctx.strokeStyle = `rgba(${col}, 0.9)`;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(Math.min(...xs) * c + 1, Math.min(...ys) * c + 1, c * 3 - 2, c * 3 - 2);
        }
      }

      // reticle
      if (this.hover && !this.ghost && !(this.aim && this.aim.kind === 'torpedo')) {
        const { x, y } = this.hover, k = 0.86 + 0.08 * Math.sin(t * 7);
        const col = this.hover.bad ? C.red : C.amber;
        const cx = (x + 0.5) * c, cy = (y + 0.5) * c, h = (c / 2) * k, l = c * 0.22;
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(1.5, c * 0.055);
        ctx.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          ctx.moveTo(cx + sx * h, cy + sy * h - sy * l); ctx.lineTo(cx + sx * h, cy + sy * h); ctx.lineTo(cx + sx * h - sx * l, cy + sy * h);
        }
        ctx.stroke();
        if (!this.hover.bad) {
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - c * 0.12, cy); ctx.lineTo(cx + c * 0.12, cy);
          ctx.moveTo(cx, cy - c * 0.12); ctx.lineTo(cx, cy + c * 0.12);
          ctx.stroke();
        }
      }

      if (this.dim) {
        ctx.fillStyle = `rgba(4, 10, 16, ${this.dim})`;
        ctx.fillRect(0, 0, S, S);
      }
      ctx.restore();

      // frame
      const pulse = 0.5 + 0.5 * Math.sin(t * 5);
      let frame = C.gridEdge, fw = 1;
      if (this.highlight === 'target') { frame = `rgba(255, 176, 32, ${0.55 + pulse * 0.35})`; fw = 2; }
      else if (this.highlight === 'incoming') { frame = `rgba(255, 74, 61, ${0.45 + pulse * 0.45})`; fw = 2; }
      ctx.strokeStyle = frame;
      ctx.lineWidth = fw;
      ctx.strokeRect(this.ox - fw / 2, this.oy - fw / 2, S + fw, S + fw);
      // corner ticks
      ctx.strokeStyle = this.highlight === 'none' ? 'rgba(180, 215, 240, 0.45)' : frame;
      ctx.lineWidth = 2;
      const L = Math.min(14, c * 0.6);
      ctx.beginPath();
      for (const [px, py, sx, sy] of [[this.ox, this.oy, 1, 1], [this.ox + S, this.oy, -1, 1], [this.ox + S, this.oy + S, -1, -1], [this.ox, this.oy + S, 1, -1]]) {
        ctx.moveTo(px - sx * 3, py + sy * L); ctx.lineTo(px - sx * 3, py - sy * 3); ctx.lineTo(px + sx * L, py - sy * 3);
      }
      ctx.stroke();
    }

    drawRunner(ctx, t, c) {
      const r = this.runner, k = clamp((t - r.t0) / r.dur, 0, 1);
      const last = r.path[r.path.length - 1];
      const sx = r.dir === 'h' ? -0.8 : r.path[0][0] + 0.5, sy = r.dir === 'h' ? r.path[0][1] + 0.5 : -0.8;
      const ex = last[0] + 0.5, ey = last[1] + 0.5;
      const e = ease.inOut(k) * 0.25 + k * 0.75;
      const px = (sx + (ex - sx) * e) * c, py = (sy + (ey - sy) * e) * c;
      // wake
      if (Math.random() < 0.9) this.particles.push(P({ type: 'wake', x: px + rand(-0.05, 0.05) * c, y: py + rand(-0.05, 0.05) * c, r0: c * 0.05, r1: c * 0.22, a: 0.5, life: rand(0.6, 1.1) }));
      ctx.save();
      ctx.translate(px, py);
      if (r.dir === 'v') ctx.rotate(Math.PI / 2);
      ctx.strokeStyle = 'rgba(225, 242, 255, 0.35)';
      ctx.lineWidth = Math.max(1, c * 0.03);
      ctx.beginPath(); ctx.moveTo(-c * 1.4, -c * 0.22); ctx.lineTo(c * 0.2, 0); ctx.lineTo(-c * 1.4, c * 0.22); ctx.stroke();
      ctx.fillStyle = '#1d252c';
      ctx.beginPath(); ctx.ellipse(0, 0, c * 0.34, c * 0.08, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = C.amber;
      ctx.beginPath(); ctx.arc(c * 0.3, 0, c * 0.05, 0, TAU); ctx.fill();
      ctx.restore();
      // cells passed so far
      const passed = r.dir === 'h' ? px / c - 0.5 : py / c - 0.5;
      while (r.next < r.path.length && (r.dir === 'h' ? r.path[r.next][0] : r.path[r.next][1]) <= passed + 0.001) {
        if (r.onCell) r.onCell(r.path[r.next], r.next);
        r.next++;
      }
      if (k >= 1) {
        while (r.next < r.path.length) { if (r.onCell) r.onCell(r.path[r.next], r.next); r.next++; }
        const done = r.resolve;
        this.runner = null;
        done();
      }
    }
  }

  // ------------------------------------------------------------------ overlay: shells in flight
  class Overlay {
    constructor(cv) {
      this.cv = cv;
      this.ctx = cv.getContext('2d');
      this.shells = [];
      this.particles = [];
      this.resize();
      addEventListener('resize', () => this.resize());
    }
    resize() {
      const r = dpr();
      this.ratio = r;
      this.w = innerWidth; this.h = innerHeight;
      this.cv.width = Math.round(this.w * r);
      this.cv.height = Math.round(this.h * r);
    }
    /** A shell from one point to another (client coords). Resolves on impact. */
    shell(from, to, dur, size = 1) {
      if (![from.x, from.y, to.x, to.y].every(Number.isFinite)) return Promise.resolve();
      return new Promise((resolve) => {
        const dist = Math.hypot(to.x - from.x, to.y - from.y);
        this.shells.push({ from, to, dur, size, h: Math.min(220, dist * 0.32 + 30), t0: performance.now() / 1000, trail: [], resolve });
        const ps = this.particles;
        ps.push(P({ type: 'flash', x: from.x, y: from.y, r0: 4, r1: 34 * size, life: 0.2 }));
        for (let i = 0; i < 6; i++) {
          const a = rand(0, TAU), sp = rand(10, 40);
          ps.push(P({ type: 'smoke', x: from.x, y: from.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, drag: 0.92, r0: 4, r1: rand(12, 22) * size, a: 0.35, col: '150,160,170', life: rand(0.6, 1) }));
        }
      });
    }
    draw(t, dt) {
      const ctx = this.ctx;
      ctx.setTransform(this.ratio, 0, 0, this.ratio, 0, 0);
      ctx.clearRect(0, 0, this.w, this.h);
      for (let i = this.shells.length - 1; i >= 0; i--) {
        const s = this.shells[i];
        const k = clamp((t - s.t0) / s.dur, 0, 1);
        const e = k;
        const gx = s.from.x + (s.to.x - s.from.x) * e, gy = s.from.y + (s.to.y - s.from.y) * e;
        const lift = Math.sin(Math.PI * e) * s.h;
        const x = gx, y = gy - lift;
        s.trail.push({ x, y });
        if (s.trail.length > 14) s.trail.shift();
        // shadow on the water
        ctx.fillStyle = `rgba(0, 0, 0, ${0.25 * (1 - lift / (s.h + 1) * 0.6)})`;
        ctx.beginPath(); ctx.ellipse(gx, gy, 5 * s.size, 2.5 * s.size, 0, 0, TAU); ctx.fill();
        // trail
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let j = 1; j < s.trail.length; j++) {
          const a = j / s.trail.length;
          ctx.strokeStyle = `rgba(255, ${150 + a * 80}, ${60 + a * 80}, ${a * 0.55})`;
          ctx.lineWidth = (1 + a * 3.5) * s.size;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(s.trail[j - 1].x, s.trail[j - 1].y); ctx.lineTo(s.trail[j].x, s.trail[j].y); ctx.stroke();
        }
        const r = (3 + Math.sin(Math.PI * e) * 2.5) * s.size;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
        g.addColorStop(0, 'rgba(255, 220, 150, 0.6)');
        g.addColorStop(1, 'rgba(255, 120, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r * 4, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff6dc';
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        ctx.restore();
        if (k >= 1) { this.shells.splice(i, 1); s.resolve(); }
      }
      stepParticles(this.particles, dt, 1);
      drawParticles(this.ctx, this.particles, 20);
    }
  }

  window.BSR = { BoardView, Overlay, drawShip, shipIcon, colors: C };
})();
