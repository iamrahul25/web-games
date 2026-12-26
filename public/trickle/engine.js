// Trickle rules and physics. No drawing and no randomness, so Node can replay any level exactly.
// World units: the box is 400 x 640. Sand fills the top 540, the jars stand in the 100 below.

export const W = 400, H = 640, SAND_H = 540, CELL = 2;
export const GW = W / CELL, GH = SAND_H / CELL;
export const BALL_R = 6.5, DIG_R = 17, DT = 1 / 240;
export const SOFT = 4;            // the sand edge is a signed distance, clamped to +-SOFT
export const PEARL = 8, COAL = 9; // colours 0-5 are normal marbles
export const JAR_TOP = 553, JAR_BOTTOM = 631;
const G = 760, VMAX = 640, ROLL = 0.045;
const FALL_R = 17;                // reach of rings, portals and keys

const ring = n => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2), Math.sin(i / n * Math.PI * 2)]);
const PTS = ring(24), PTS_BIG = ring(48);

const SEEN = new Uint8Array(GW * GH), STACK = new Int32Array(GW * GH);

// Math.hypot is many times slower than this.
const len = (x, y) => Math.sqrt(x * x + y * y);

// Every marble has the same fields from the start (and no missing ones), which keeps the physics loop fast.
class Ball {
  constructor() {
    this.x = .5; this.y = .5; this.px = .5; this.py = .5; this.vx = .5; this.vy = .5; this.ix = .5; this.iy = .5; this.r = BALL_R; this.m = 1.5; this.a = .5; this.w = .5; this.cool = .5; this.still = .5; this.rest = .5; this.flash = .5; this.seed = .5;
    this.cnx = .5; this.cny = .5; this.ce = .5; this.belt = .5; this.cn = 0; this.c = 0; this.tw = 0; this.from = -1; this.state = 'live'; this.jar = null; this.sleep = false; this.stir = false; this.touch = false; this.boulder = false;
    this.vx = this.vy = this.ix = this.iy = this.w = this.cool = this.still = this.rest = this.flash = this.cnx = this.cny = this.ce = this.belt = 0; this.m = 1;
  }
}

export function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy;
  let t = l ? ((px - x1) * dx + (py - y1) * dy) / l : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return len(px - x1 - dx * t, py - y1 - dy * t);
}

// Smooth value noise, the same in Node and every browser (integer hash only).
function hash(x, y) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
export const duneTop = x => 13 + 7 * noise(x / 70 + 3, 1.5) + 3 * noise(x / 22, 7);

export function jarRects(jars) {
  const n = jars.length, w = Math.min(112, W / n - 14);
  return jars.map((j, i) => ({ x: W * (i + .5) / n, w }));
}

const need = (v, d) => v === undefined ? d : v;

export class Sim {
  constructor(level, { settle = true } = {}) {
    this.level = level;
    this.events = [];
    this.t = 0; this.dug = 0; this.status = 'play'; this.reason = '';
    this.sand = new Float32Array(GW * GH);
    this.rock = new Float32Array(GW * GH).fill(-SOFT);
    this.crack = new Uint8Array(GW * GH);
    this.solid = new Float32Array(GW * GH);
    this.dirty = [0, 0, GW, GH]; this.rockDirty = true;
    this.limit = level.limit || 0;
    this.quiet = 0;
    this.balls = [];
    this.total = level.total || 0;       // how many marbles must come home
    this.props = (level.props || []).map((p, i) => ({ ...p, i, on: true, open: 0, a: need(p.a, 0), fuse: 0, hit: 0 }));
    this.jars = level.jars.map((j, i) => ({ ...j, ...jarRects(level.jars)[i], got: 0, pulse: 0 }));
    // Little roofs over the narrow gaps, so a marble rolls into one jar or the other and never gets stuck between.
    this.ridges = []; let edge = 0;
    for (const j of [...this.jars, { x: W + 1e-6, w: 0 }]) {
      const l = j.x - j.w / 2, gap = l - edge, mid = edge === 0 ? 0 : j.w === 0 ? W : (l + edge) / 2;
      if (gap < 34) { if (mid > edge) this.ridges.push([edge, JAR_TOP, mid, JAR_TOP - 9]); if (l > mid) this.ridges.push([mid, JAR_TOP - 9, l, JAR_TOP]); }
      edge = j.x + j.w / 2;
    }
    this.has = t => this.props.some(p => p.t === t);
    this.buildFields();
    this.fill();
    if (settle) {
      this.settling = true;
      for (let i = 0; i < 300; i++) this.step();
      this.settling = false; this.t = 0; this.events.length = 0;
      for (const b of this.balls) { b.vx = b.vy = 0; }
    }
  }

  buildFields() {
    const { sand, rock, crack, level } = this;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = (i + .5) * CELL, y = (j + .5) * CELL;
      sand[j * GW + i] = Math.max(-SOFT, Math.min(SOFT, y - duneTop(x), SAND_H - y));
    }
    for (const r of level.rocks || []) for (const [x1, y1, x2, y2, rad] of r.s) {
      const m = rad + 8;
      this.cells(Math.min(x1, x2) - m, Math.min(y1, y2) - m, Math.max(x1, x2) + m, Math.max(y1, y2) + m, (k, x, y) => {
        const wob = r.flat ? 0 : (noise(x / 11 + x1, y / 11 + y1) - .5) * 5;
        const d = Math.min(SOFT, rad - segDist(x, y, x1, y1, x2, y2) + wob, SAND_H - y);
        if (d > rock[k]) { rock[k] = d; if (r.cracked && d > -2) crack[k] = 1; else if (d > 0) crack[k] = 0; }
      });
    }
    for (const p of level.pockets || []) this.hollow(p.x, p.y, need(p.x2, p.x), need(p.y2, p.y), p.r);
    for (const h of level.hollow || []) this.hollow(...h);
    for (const p of this.props) {
      if (p.t === 'spin') this.hollow(p.x, p.y, p.x, p.y, p.len + 7);
      else if (p.t === 'boulder') this.hollow(p.x, p.y, p.x, p.y, p.r + .6);
      else if (p.t === 'portal') { this.hollow(p.x, p.y, p.x, p.y, FALL_R); this.hollow(p.x2, p.y2, p.x2, p.y2, FALL_R); }
      else if (['dye', 'twin', 'key', 'tnt'].includes(p.t)) this.hollow(p.x, p.y, p.x, p.y, FALL_R);
      else if (p.t === 'bumper' || p.t === 'urchin') this.hollow(p.x, p.y, p.x, p.y, p.r + 3);
    }
    for (let k = 0; k < sand.length; k++) this.solid[k] = Math.max(sand[k], rock[k]);
  }

  cells(x0, y0, x1, y1, fn) {
    const i0 = Math.max(0, Math.floor(x0 / CELL)), i1 = Math.min(GW - 1, Math.ceil(x1 / CELL));
    const j0 = Math.max(0, Math.floor(y0 / CELL)), j1 = Math.min(GH - 1, Math.ceil(y1 / CELL));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * GW + i, (i + .5) * CELL, (j + .5) * CELL);
    return [i0, j0, i1 + 1, j1 + 1];
  }

  hollow(x1, y1, x2, y2, r) { this.carve(x1, y1, x2, y2, r); }

  // Remove a capsule of sand. Returns how many cells turned from sand to air.
  carve(x1, y1, x2, y2, r, out) {
    const m = r + SOFT + 1, { sand, rock, solid } = this; let n = 0;
    const box = this.cells(Math.min(x1, x2) - m, Math.min(y1, y2) - m, Math.max(x1, x2) + m, Math.max(y1, y2) + m, (k, x, y) => {
      const d = segDist(x, y, x1, y1, x2, y2) - r;
      if (d < sand[k]) {
        const was = sand[k]; sand[k] = Math.max(-SOFT, d);
        solid[k] = Math.max(sand[k], rock[k]);
        if (was > 0 && d <= 0 && rock[k] <= 0) { n++; if (out && n % 3 === 0) out.push(x, y); }
      }
    });
    if (n) for (const b of this.balls) if (b.sleep && b.x > Math.min(x1, x2) - m - b.r && b.x < Math.max(x1, x2) + m + b.r && b.y > Math.min(y1, y2) - m - b.r && b.y < Math.max(y1, y2) + m + b.r) this.wake(b);
    const D = this.dirty;
    this.dirty = D ? [Math.min(D[0], box[0]), Math.min(D[1], box[1]), Math.max(D[2], box[2]), Math.max(D[3], box[3])] : box;
    return n;
  }

  get dugOut() { return this.limit > 0 && this.dug >= this.limit; }

  dig(x1, y1, x2, y2, out) {
    if (this.status === 'lost' || this.dugOut) return 0;
    const n = this.carve(x1, y1, x2, y2, DIG_R, out);
    this.dug += n; if (n) this.stirred = true;
    return n;
  }

  // Small islands of sand that hang in the air fall apart.
  crumble(out) {
    if (!this.stirred) return 0;
    this.stirred = false;
    const { sand, rock } = this, N = GW * GH, seen = SEEN, st = STACK; let top = 0, total = 0; seen.fill(0);
    const flood = () => { // fills from the cells on the stack, keeps every visited cell in st[0..n)
      let i = 0;
      while (i < top) {
        const k = st[i++], x = k % GW;
        if (x > 0 && !seen[k - 1] && sand[k - 1] > 0) { seen[k - 1] = 1; st[top++] = k - 1; }
        if (x < GW - 1 && !seen[k + 1] && sand[k + 1] > 0) { seen[k + 1] = 1; st[top++] = k + 1; }
        if (k >= GW && !seen[k - GW] && sand[k - GW] > 0) { seen[k - GW] = 1; st[top++] = k - GW; }
        if (k < N - GW && !seen[k + GW] && sand[k + GW] > 0) { seen[k + GW] = 1; st[top++] = k + GW; }
      }
    };
    for (let k = 0; k < N; k++) if (sand[k] > 0 && (rock[k] > 0 || k % GW === 0 || k % GW === GW - 1)) { seen[k] = 1; st[top++] = k; }
    flood();
    const held = this.props.filter(p => ['plank', 'belt', 'gate', 'slider', 'pin'].includes(p.t));
    for (let s = 0; s < N; s++) {
      if (seen[s] || sand[s] <= 0) continue;
      top = 0; seen[s] = 1; st[top++] = s; flood(); if (top > 260) continue;
      const comp = Array.from(st.subarray(0, top)), X = k => (k % GW + .5) * CELL, Y = k => ((k / GW | 0) + .5) * CELL;
      if (held.some(p => comp.some(k => segDist(X(k), Y(k), p.x1, p.y1, p.x2, p.y2) < 8))) continue;
      for (const k of comp) { if (out) out.push(X(k), Y(k)); this.carve(X(k), Y(k), X(k), Y(k), 3); total++; }
    }
    return total;
  }

  fill() {
    for (const [pi, p] of (this.level.pockets || []).entries()) {
      const cols = [].concat(p.c), n = p.n, r = BALL_R, spots = [];
      const x2 = need(p.x2, p.x), y2 = need(p.y2, p.y), R = p.r - r - .3;
      for (let row = 0, y = Math.max(p.y, y2) + R; y > Math.min(p.y, y2) - R; y -= r * 1.78, row++)
        for (let x = Math.min(p.x, x2) - R + (row % 2 ? r : 0) - r; x <= Math.max(p.x, x2) + R; x += r * 2.04)
          if (segDist(x, y, p.x, p.y, x2, y2) <= R) spots.push([x, y]);
      spots.slice(0, n).forEach(([x, y], i) => this.add(x, y, cols[i % cols.length], { from: pi }));
    }
    for (const p of this.props) if (p.t === 'boulder') this.add(p.x, p.y, -1, { r: p.r, m: 14, boulder: true });
    if (!this.total) this.total = this.balls.filter(b => !b.boulder && b.c !== COAL).length;
  }

  add(x, y, c, o = {}) {
    const b = new Ball(); b.x = b.px = x; b.y = b.py = y; b.c = c; b.a = hash(this.balls.length, 5) * 6.28; b.seed = hash(this.balls.length, 11); Object.assign(b, o);
    this.balls.push(b); return b;
  }

  at(x, y) {
    if (y >= SAND_H - 1) return -SOFT;
    let fx = x / CELL - .5, fy = y / CELL - .5;
    fx = fx < 0 ? 0 : fx > GW - 1.001 ? GW - 1.001 : fx; fy = fy < 0 ? 0 : fy > GH - 1.001 ? GH - 1.001 : fy;
    const i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, k = j * GW + i, s = this.solid;
    return (s[k] * (1 - u) + s[k + 1] * u) * (1 - v) + (s[k + GW] * (1 - u) + s[k + GW + 1] * u) * v;
  }

  // A resting marble costs nothing until something touches it or the sand around it moves.
  wake(b) {
    if (!b.sleep) return; b.sleep = false; b.rest = 0;
    for (const q of this.balls) if (q.sleep && q.state !== 'gone' && len(q.x - b.x, q.y - b.y) < q.r + b.r + 1.5) this.wake(q);
  }
  wakeAll() { for (const b of this.balls) { b.sleep = false; b.rest = 0; } }

  emit(t, o) { if (!this.settling) this.events.push({ t, ...o }); }

  // Every marble counts, so losing one ends the level. Coal may go missing.
  lose(b, why) {
    if (b.state !== 'live') return;
    b.state = 'gone'; this.emit('lost', { x: b.x, y: b.y, c: b.c, why });
    if (b.c !== COAL) this.end('lost', why);
  }

  // Keep a ball outside a capsule. Returns true when they touch.
  hitSeg(b, x1, y1, x2, y2, r, bounce) {
    const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy;
    let t = l ? ((b.x - x1) * dx + (b.y - y1) * dy) / l : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
    let nx = b.x - x1 - dx * t, ny = b.y - y1 - dy * t, d = len(nx, ny);
    if (d >= r + b.r) return false;
    if (d < 1e-4) { nx = 0; ny = -1; d = 1; }
    nx /= d; ny /= d;
    const pen = Math.min(3, r + b.r - len(b.x - x1 - dx * t, b.y - y1 - dy * t));
    b.x += nx * pen; b.y += ny * pen;
    this.contact(b, nx, ny, bounce); return true;
  }
  contact(b, nx, ny, e) {
    b.touch = true;
    if (!b.cn || ny < b.cny) { b.cnx = nx; b.cny = ny; }
    b.cn++; if (e > b.ce) b.ce = e;
  }

  doorEnd(p) { const k = 1 - p.open * .96; return [p.x1 + (p.x2 - p.x1) * k, p.y1 + (p.y2 - p.y1) * k]; }

  step() {
    const { balls, props } = this, dt = DT; this.t += dt;
    for (const p of props) {
      if (p.t === 'spin') p.a += p.w * dt;
      else if (p.t === 'gate' || p.t === 'pin') p.open += ((p.on ? 0 : 1) - p.open) * Math.min(1, dt * 7);
      else if (p.t === 'slider') { const s = Math.sin((this.t / p.per + need(p.ph, 0)) * Math.PI * 2); p.open = Math.max(0, Math.min(1, s * 1.6 + .3)); }
      else if (p.t === 'tnt' && p.fuse > 0 && p.on) { p.fuse -= dt; if (p.fuse <= 0) this.blast(p); }
      if (p.hit > 0) p.hit -= dt;
    }
    for (const j of this.jars) if (j.pulse > 0) j.pulse -= dt * 3;

    for (const b of balls) {
      if (b.state === 'gone') continue;
      if (b.sleep) { b.px = b.x; b.py = b.y; b.ix = b.iy = 0; continue; }
      b.stir = false; b.vy += G * dt;
      if (b.cool > 0) b.cool -= dt;
      if (b.state === 'live') for (const p of props) if (p.t === 'fan') this.blow(p, b, dt);
      const v = len(b.vx, b.vy); if (v > VMAX) { b.vx *= VMAX / v; b.vy *= VMAX / v; }
      b.px = b.x; b.py = b.y; b.ix = b.vx; b.iy = b.vy;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.touch = false; b.cn = 0; b.cnx = 0; b.cny = 0; b.ce = 0; b.belt = 0;
    }
    this.pairs(); for (const b of balls) if (b.state !== 'gone' && !b.sleep) this.collide(b); // 240 small steps a second, so one pass each is enough

    let fastest = 0;
    for (const b of balls) {
      if (b.state === 'gone' || b.sleep) continue;
      b.vx = (b.x - b.px) / dt; b.vy = (b.y - b.py) / dt;
      if (b.cn) {
        const vn = b.ix * b.cnx + b.iy * b.cny;
        if (vn < -46) {
          const out = b.vx * b.cnx + b.vy * b.cny, want = Math.min(520, -vn * b.ce);
          if (out < want) { b.vx += b.cnx * (want - out); b.vy += b.cny * (want - out); }
          if (vn < -90) this.emit('knock', { x: b.x, y: b.y, v: -vn, big: !!b.boulder, sand: b.ce < .3 });
        } else { // no leftover push from the position fix
          const out = b.vx * b.cnx + b.vy * b.cny; if (out > 30) { b.vx -= b.cnx * (out - 30); b.vy -= b.cny * (out - 30); }
        }
        const tx = -b.cny, ty = b.cnx; let vt = b.vx * tx + b.vy * ty; const was = vt;
        if (b.belt) vt += (b.belt * (b.cny < 0 ? 1 : -1) - vt) * Math.min(1, dt * 14);
        else { const drag = ROLL * G * dt; vt = Math.abs(vt) < drag ? 0 : vt - Math.sign(vt) * drag; }
        b.vx += tx * (vt - was); b.vy += ty * (vt - was);
        b.w = vt / b.r;
      }
      b.a += b.w * dt;
      if (b.jar) { b.vx *= .985; b.vy = Math.min(b.vy, 260); }
      const sp = len(b.vx, b.vy); if (b.state === 'live' && !b.boulder && sp > fastest) fastest = sp;
      this.zones(b);
      if (b.cn && sp < 10 && !b.stir && b.state !== 'gone') { b.rest += dt; if (b.rest > .4 && (b.jar || b.y < JAR_TOP - 12)) { b.sleep = true; b.vx = b.vy = 0; b.w = 0; b.flash = 0; } } else b.rest = 0;
    }
    this.quiet = fastest < 14 && !props.some(p => p.t === 'tnt' && p.on && p.fuse > 0) ? this.quiet + dt : 0;
    if (!this.settling) this.judge();
  }

  blow(p, b, dt) {
    const c = Math.cos(p.a), s = Math.sin(p.a), dx = b.x - p.x, dy = b.y - p.y, u = dx * c + dy * s, v = -dx * s + dy * c;
    if (u < 0 || u > p.len || Math.abs(v) > p.w / 2) return;
    for (let q = 10; q < u - b.r; q += 5) if (this.at(p.x + c * q - s * v, p.y + s * q + c * v) > 0) return;
    const f = p.pow * (1 - .45 * u / p.len);
    b.stir = true; b.vx += c * f * dt; b.vy += s * f * dt;
    const k = Math.exp(-1.6 * dt); // the air also steadies them
    b.vx *= k; b.vy *= k;
  }

  pairs() {
    const L = this.balls, n = L.length;
    for (let i = 0; i < n; i++) {
      const a = L[i]; if (a.state === 'gone') continue;
      for (let j = i + 1; j < n; j++) {
        const b = L[j]; if (a.sleep && b.sleep) continue; const R = a.r + b.r, dx = b.x - a.x; if (dx > R || dx < -R) continue;
        const dy = b.y - a.y; if (dy > R || dy < -R || b.state === 'gone') continue;
        let d = dx * dx + dy * dy; if (d >= R * R) continue;
        d = Math.sqrt(d) || .01;
        const nx = dx / d, ny = dy / d, pen = Math.min(2, R - d);
        if (a.sleep || b.sleep) { // lean on a sleeper, or wake it with a real knock
          const m = a.sleep ? b : a, z = a.sleep ? a : b;
          if (pen > .4 || (m.vx * m.vx + m.vy * m.vy > 900 && Math.abs((a.vx - b.vx) * nx + (a.vy - b.vy) * ny) > 22) || m.m > z.m) this.wake(z);
          else { const q = a.sleep ? 1 : -1; m.x += nx * pen * q; m.y += ny * pen * q; this.contact(m, nx * q, ny * q, .1); if (z.c !== m.c && (z.c === PEARL || m.c === PEARL)) this.wake(z); continue; }
        }
        const k = pen / (a.m + b.m);
        a.x -= nx * k * b.m; a.y -= ny * k * b.m; b.x += nx * k * a.m; b.y += ny * k * a.m;
        if (this.settling) continue;
        const rv = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rv > 70) this.emit('click', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: rv });
        if (a.c !== b.c && !a.boulder && !b.boulder) {
          if (a.c === PEARL && b.c < 6) this.dye(a, b.c); else if (b.c === PEARL && a.c < 6) this.dye(b, a.c);
        }
      }
    }
  }

  dye(b, c) { b.c = c; b.flash = 1; this.emit('dye', { x: b.x, y: b.y, c }); }

  collide(b) {
    if (b.x < b.r) { b.x = b.r; this.contact(b, 1, 0, .3); } else if (b.x > W - b.r) { b.x = W - b.r; this.contact(b, -1, 0, .3); }
    if (b.y < b.r) b.y = b.r;
    if (b.y < SAND_H + b.r) {
      const pts = b.r > 10 ? PTS_BIG : PTS, n = pts.length;
      // Every third point first: with nothing within reach of those, the points between are clear too.
      let mask = 0; for (let q = 0; q < n; q += 3) if (this.at(b.x + pts[q][0] * b.r, b.y + pts[q][1] * b.r) > -2.7) mask |= 1 << q / 3;
      if (mask) for (let q = 0; q < n; q++) {
        const third = q / 3 | 0; if (!(mask >> third & 1) && !(mask >> (third + 1) % (n / 3) & 1)) continue;
        const x = b.x + pts[q][0] * b.r, y = b.y + pts[q][1] * b.r, d = this.at(x, y);
        if (d <= 0) continue;
        let gx = this.at(x + 1.5, y) - this.at(x - 1.5, y), gy = this.at(x, y + 1.5) - this.at(x, y - 1.5), g = len(gx, gy);
        if (g < .4 || gx * pts[q][0] + gy * pts[q][1] < 0) { gx = pts[q][0]; gy = pts[q][1]; g = 1; }
        const p = Math.min(2.5, d) * .8; gx /= g; gy /= g;
        b.x -= gx * p; b.y -= gy * p; this.contact(b, -gx, -gy, .16);
      }
    }
    for (const p of this.props) switch (p.t) {
      case 'plank': this.hitSeg(b, p.x1, p.y1, p.x2, p.y2, 5, .34); break;
      case 'belt': if (this.hitSeg(b, p.x1, p.y1, p.x2, p.y2, 8, .1)) { b.belt = p.v; b.stir = true; } break;
      case 'gate': case 'pin': case 'slider': if (p.open < .97) { const e = this.doorEnd(p); if (this.hitSeg(b, p.x1, p.y1, e[0], e[1], 5, .3) && (p.t === 'slider' || !p.on)) b.stir = true; } break;
      case 'spin': for (let k = 0; k < p.arms; k++) {
        const a = p.a + k / p.arms * Math.PI * 2; if (this.hitSeg(b, p.x, p.y, p.x + Math.cos(a) * p.len, p.y + Math.sin(a) * p.len, 4, .2)) b.stir = true;
      } break;
      case 'bumper': {
        const dx = b.x - p.x, dy = b.y - p.y, d = len(dx, dy) || 1;
        if (d < p.r + b.r) {
          b.x = p.x + dx / d * (p.r + b.r); b.y = p.y + dy / d * (p.r + b.r);
          const v = need(p.pow, 330); b.px = b.x - dx / d * v * DT; b.py = b.y - dy / d * v * DT; b.cn = 0;
          if (p.hit <= .1) this.emit('boing', { x: p.x, y: p.y }); p.hit = .25;
        } break;
      }
    }
    if (b.y > SAND_H - 14) {
      const j = b.jar;
      if (j) {
        const l = j.x - j.w / 2, r = j.x + j.w / 2, s = 5 * Math.max(0, Math.min(1, (b.y - JAR_TOP) / (JAR_BOTTOM - JAR_TOP))), lo = l + s + 2 + b.r, hi = r - s - 2 - b.r;
        if (b.x < lo) { b.x = lo; this.contact(b, 1, 0, .3); } if (b.x > hi) { b.x = hi; this.contact(b, -1, 0, .3); }
        if (b.y > JAR_BOTTOM - 3 - b.r) { b.y = JAR_BOTTOM - 3 - b.r; this.contact(b, 0, -1, .28); }
      } else {
        for (const s of this.ridges) if (b.x > s[0] - 10 && b.x < s[2] + 10) this.hitSeg(b, s[0], s[1], s[2], s[3], 2, .15);
        for (const j of this.jars) { const l = j.x - j.w / 2, r = j.x + j.w / 2; if (b.x < l - 12 || b.x > r + 12) continue; this.hitSeg(b, l, JAR_TOP, l + 5, JAR_BOTTOM, 2, .25); this.hitSeg(b, r, JAR_TOP, r - 5, JAR_BOTTOM, 2, .25); }
      }
      if (b.y > H - 7 - b.r) { b.y = H - 7 - b.r; this.contact(b, 0, -1, .2); }
    }
  }

  zones(b) {
    if (b.flash > 0) b.flash -= DT * 2.5;
    if (b.state !== 'live') return;
    if (b.y > JAR_TOP + 4) {
      if (b.boulder) { b.state = 'gone'; this.emit('rubble', { x: b.x, y: b.y, r: b.r }); return; }
      for (const j of this.jars) if (Math.abs(b.x - j.x) < j.w / 2 - 2 && b.y > JAR_TOP + 6) {
        b.jar = j;
        if (b.c === j.c || this.level.home) { b.state = 'home'; j.got++; j.pulse = 1; this.emit('home', { x: b.x, y: b.y, c: b.c, n: j.got, j: this.jars.indexOf(j) }); }
        else { b.state = 'wrong'; j.cross = true; const why = b.c === COAL ? 'coal' : 'wrong'; this.emit('wrong', { x: b.x, y: b.y, c: b.c, j: this.jars.indexOf(j), why }); this.end('lost', why); }
        return;
      }
      if (b.y > H - 9 - b.r) { b.still += DT; if (b.still > .35) this.lose(b, 'floor'); }
      return;
    }
    if (this.settling) return;
    for (const p of this.props) {
      if (p.x === undefined || p.on === false) continue;
      const dx = b.x - p.x, dy = b.y - p.y, d2 = dx * dx + dy * dy;
      switch (p.t) {
        case 'dye': if (d2 < FALL_R * FALL_R && !b.boulder && b.c !== p.c) { this.dye(b, p.c); p.hit = .3; } break;
        case 'twin': if (d2 < FALL_R * FALL_R && !b.boulder && !(b.tw >> p.i & 1)) {
          b.tw |= 1 << p.i; p.hit = .3;
          const n = this.add(b.x + (dx > 0 ? -2 : 2), b.y - 3, b.c, { tw: b.tw, vx: -b.vx * .5, vy: b.vy * .6, flash: 1, from: b.from }); n.px = n.x; n.py = n.y; b.flash = 1;
          this.emit('twin', { x: b.x, y: b.y });
        } break;
        case 'portal': if (d2 < 15 * 15 && !b.boulder && b.cool <= 0) {
          this.emit('warp', { x: p.x, y: p.y, x2: p.x2, y2: p.y2 }); p.hit = .3;
          b.x = p.x2 + (hash(Math.floor(this.t * 240), b.px * 7 | 0) - .5) * 8; b.y = p.y2; b.px = b.x; b.py = b.y; b.vx *= .2; b.vy = 60; b.cool = .3;
        } break;
        case 'key': if (d2 < (14 + b.r) ** 2) { p.on = false; this.emit('key', { x: p.x, y: p.y }); for (const g of this.props) if (g.t === 'gate' && g.k === p.k) g.on = false; this.wakeAll(); } break;
        case 'tnt': if (d2 < (11 + b.r) ** 2 && p.fuse <= 0) { p.fuse = .75; this.emit('fuse', { x: p.x, y: p.y }); } break;
        case 'urchin': if (d2 < (p.r + b.r) ** 2) { if (b.boulder) { p.on = false; this.emit('squash', { x: p.x, y: p.y }); } else { this.lose(b, 'urchin'); p.hit = .3; } } break;
      }
      if (b.state !== 'live') return;
    }
  }

  blast(p) {
    p.on = false; const R = need(p.R, 62);
    const { rock, sand, crack } = this;
    this.cells(p.x - R - 26, p.y - R - 26, p.x + R + 26, p.y + R + 26, (k, x, y) => { if (crack[k] && len(x - p.x, y - p.y) < R + 22) this.boomSeed = k; });
    // A cracked stone goes in one piece once any part of it is inside the blast.
    if (this.boomSeed !== undefined) {
      const hit = new Set(), st = [];
      this.cells(p.x - R, p.y - R, p.x + R, p.y + R, (k, x, y) => { if (crack[k] && len(x - p.x, y - p.y) < R) { hit.add(k); st.push(k); } });
      while (st.length) { const k = st.pop(), i = k % GW; for (const q of [i > 0 ? k - 1 : -1, i < GW - 1 ? k + 1 : -1, k - GW, k + GW]) if (q >= 0 && q < crack.length && crack[q] && !hit.has(q)) { hit.add(q); st.push(q); } }
      const bits = [];
      for (const k of hit) { rock[k] = -SOFT; sand[k] = -SOFT; crack[k] = 0; if (k % 5 === 0) bits.push((k % GW + .5) * CELL, ((k / GW | 0) + .5) * CELL); }
      this.boomSeed = undefined; this.rockDirty = true; if (bits.length) this.emit('shatter', { bits });
    }
    this.carve(p.x, p.y, p.x, p.y, R);
    for (let k = 0; k < sand.length; k++) this.solid[k] = Math.max(sand[k], rock[k]);
    this.dirty = [0, 0, GW, GH]; this.stirred = true; this.stone = null; this.wakeAll();
    for (const b of this.balls) if (b.state === 'live') {
      const dx = b.x - p.x, dy = b.y - p.y, d = len(dx, dy) || 1; if (d > R + 20) continue;
      const f = 190 * (1 - d / (R + 30)) / Math.sqrt(b.m); b.vx += dx / d * f; b.vy += dy / d * f - 60 / b.m;
    }
    for (const q of this.props) {
      const d = q.x === undefined ? 1e9 : len(q.x - p.x, q.y - p.y);
      if (q.t === 'tnt' && q.on && q.fuse <= 0 && d < R + 14) q.fuse = .25;
      if (q.t === 'urchin' && q.on && d < R + q.r) { q.on = false; this.emit('squash', { x: q.x, y: q.y }); }
    }
    this.emit('boom', { x: p.x, y: p.y, R });
  }

  // Tap a latch's red ring to pull it. Only the ring counts, so digging right under a latch is safe.
  tap(x, y, reach = 19) {
    let best = null, bd = reach;
    for (const p of this.props) if (p.t === 'pin' && p.on) { const d = len(x - p.x2 - 21, y - p.y2); if (d < bd) { bd = d; best = p; } }
    if (best) { best.on = false; this.wakeAll(); this.emit('pin', { x: best.x1, y: best.y1 }); }
    return best;
  }

  end(s, why) { if (this.status === 'play') { this.status = s; this.reason = why; this.emit(s === 'won' ? 'won' : 'fail', { why }); } }

  get home() { return this.jars.reduce((s, j) => s + j.got, 0); }

  // What each jar is waiting for: marbles of its colour, plus the ones that still have to be dyed, touched or doubled.
  wants(j) {
    let mine = j.got, open = 0; const cols = this.jars.map(q => q.c);
    for (const b of this.balls) if (b.state === 'live' && !b.boulder) { if (b.c === j.c) mine++; if (!cols.includes(b.c) || this.has('twin') && !b.tw) open++; }
    return Math.max(mine, Math.min(j.need, mine + open));
  }

  judge() {
    if (this.status !== 'play' || this.open) return;
    if ((this.tick = (this.tick || 0) + 1) % 12) return;
    const home = this.home, dyes = this.has('dye'), twin = this.has('twin'); let live = 0, more = 0;
    for (const b of this.balls) if (b.state === 'live' && !b.boulder) { if (b.c !== COAL) live++; else if (dyes) more++; if (twin && !b.tw) more++; }
    if (!live && home >= this.total) return this.end('won');
    if (home + live + more < this.total) return this.end('lost', twin ? 'twin' : 'few');
    if (this.dugOut && this.quiet > 3.5 && !this.props.some(p => p.t === 'pin' && p.on)) this.end('lost', 'digs');
  }

  // Tidy digging keeps the stars: par holds the most sand you may move for three stars, then two.
  stars() { const p = this.level.par; return !p || this.dug <= p[0] ? 3 : this.dug <= p[1] ? 2 : 1; }

  snapshot() {
    return {
      sand: this.sand.slice(), stone: this.stone ||= { rock: this.rock.slice(), crack: this.crack.slice() }, t: this.t, dug: this.dug,
      balls: this.balls.map(b => ({ ...b, jar: b.jar ? this.jars.indexOf(b.jar) : -1 })),
      props: this.props.map(p => ({ ...p })), got: this.jars.map(j => j.got),
    };
  }
  restore(s) {
    this.sand.set(s.sand); this.rock.set(s.stone.rock); this.crack.set(s.stone.crack); this.stone = s.stone;
    for (let k = 0; k < this.solid.length; k++) this.solid[k] = Math.max(this.sand[k], this.rock[k]);
    this.t = s.t; this.dug = s.dug;
    this.jars.forEach((j, i) => { j.got = s.got[i]; j.pulse = 0; j.cross = false; });
    this.balls = s.balls.map(b => { const n = Object.assign(new Ball(), b); n.jar = b.jar >= 0 ? this.jars[b.jar] : null; return n; });
    this.props = s.props.map(p => ({ ...p }));
    this.status = 'play'; this.reason = ''; this.quiet = 0; this.stirred = false; this.events.length = 0;
    this.dirty = [0, 0, GW, GH]; this.rockDirty = true;
  }
}

// Plays moves: [x,y,x,y,...] digs, { wait: s } waits (until things rest, at most s), { pin: i } pulls latch i.
export class Player {
  constructor(level, o) { this.sim = new Sim(level); Object.assign(this.sim, o); }
  run(n) { const s = this.sim; for (let i = 0; i < n && s.status === 'play'; i++) { s.step(); s.events.length = 0; } }
  settle(sec) { const s = this.sim; let n = 0; do { this.run(12); n += 12 * DT; } while (s.status === 'play' && n < sec && (s.quiet < .45 || n < .5)); }
  do(m) {
    const sim = this.sim; if (sim.status !== 'play') return;
    if (Array.isArray(m)) {
      for (let i = 0; i + 3 < m.length || i === 0; i += 2) {
        const x1 = m[i], y1 = m[i + 1], x2 = m[i + 2] ?? x1, y2 = m[i + 3] ?? y1, n = Math.max(1, Math.ceil(len(x2 - x1, y2 - y1) / 6));
        for (let q = 0; q < n; q++) { sim.dig(x1 + (x2 - x1) * q / n, y1 + (y2 - y1) * q / n, x1 + (x2 - x1) * (q + 1) / n, y1 + (y2 - y1) * (q + 1) / n); this.run(4); }
      }
      sim.crumble();
    } else if (m.pin !== undefined) { const p = sim.props[m.pin]; sim.tap(p.x2 + 21, p.y2); this.run(24); }
    else if (m.wait) this.settle(m.wait);
  }
}
export function replay(level, moves, o) { const p = new Player(level, o); for (const m of moves) p.do(m); if (p.sim.status === 'play') p.settle(6); return p.sim; }
