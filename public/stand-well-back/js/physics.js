// Ball physics for the table. No drawing, no sound, no Math.random: give it the same seed and the same
// button presses and it plays out the same way, in the browser or in Node.
import * as T from './table.js';

export const DT = 1 / 1000;
const R = T.BALL_R, DEG = Math.PI / 180, MAX_V = 150;
const GX = 24, GY = 48;                  // broad-phase grid, one inch cells

export function rng(seed) {              // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Smooth line through the rail points, cut into short equal steps so position is a table lookup.
export function railPath(pts, n = 160) {
  const out = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const at = (u) => {
    const i = Math.min(pts.length - 2, Math.floor(u)), t = u - i, a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    return [0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t));
  };
  const fine = []; let len = 0;
  for (let i = 0; i <= 2000; i++) { const p = at((i / 2000) * (pts.length - 1)); if (i) { const q = fine[i - 1]; len += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); } p.s = len; fine.push(p); }
  for (let i = 0, j = 0; i <= n; i++) { const s = (i / n) * len; while (j < 1999 && fine[j + 1].s < s) j++; const a = fine[j], b = fine[j + 1], f = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s || 1))); out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.max(0, a[2] + (b[2] - a[2]) * f)]); }
  return { pts: out, len, n };
}
export const PATHS = T.rails.map((r) => railPath(r.pts));

export class World {
  constructor(seed = 1) {
    this.rand = rng(seed);
    this.g = 43;                          // how steep the table is
    this.events = [];
    this.balls = [];
    this.nextId = 1;
    this.time = 0;
    this.magnet = 0;                      // sideways pull towards the mortar, inches per second squared
    this.tilted = false;
    this.assist = 0.65;                   // share of a near miss that is corrected as the ball leaves a flipper
    this.spin = { a: 0, w: 0, turn: 0 };
    this.targets = T.targets.map((t) => ({ ...t, up: true, wait: 0 }));
    this.bumperWait = [0, 0, 0];
    this.slingWait = { L: 0, R: 0 };
    this.kickback = { L: 0, R: 0 };       // charges left on each side
    this.flippers = T.flippers.map((f) => ({ ...f, live: !f.extra, on: false, w: 0, a: f.rest * DEG }));
    this.static = [
      ...T.segments.map((s) => ({ t: 's', ...s, m: T.MATERIAL[s.kind] })),
      ...T.posts.map((p) => ({ t: 's', ax: p.x, ay: p.y, bx: p.x, by: p.y, r: p.r, kind: 'rubber', m: T.MATERIAL.rubber })),
      ...T.arcs.map((a) => ({ t: 'a', ...a, m: T.MATERIAL[a.kind] })),
      ...this.targets.map((t) => ({ t: 't', ...t, ref: t, m: T.MATERIAL.target })),
      ...T.slings.map((s) => ({ t: 'k', ...s, r: 0.2, m: T.MATERIAL.rubber })),
      ...T.bumpers.map((b) => ({ t: 'b', ...b })),
    ];
    this.post = { t: 's', ax: T.centrePost.x, ay: T.centrePost.y, bx: T.centrePost.x, by: T.centrePost.y, r: T.centrePost.r, kind: 'rubber', m: T.MATERIAL.rubber, off: true };
    this.static.push(this.post);
    this.#index();
  }

  #index() {
    this.grid = Array.from({ length: GX * GY }, () => []);
    const put = (c, x0, y0, x1, y1) => {
      const p = R + (c.r && c.t !== 'a' ? c.r : 0.2) + 0.1;
      for (let y = Math.floor(y0 - p) + 4; y <= Math.floor(y1 + p) + 4; y++) for (let x = Math.floor(x0 - p) + 1; x <= Math.floor(x1 + p) + 1; x++)
        if (x >= 0 && x < GX && y >= 0 && y < GY) this.grid[y * GX + x].push(c);
    };
    for (const c of this.static) {
      if (c.t === 'a') {
        if (c.inside) { put(c, -1, c.y, 23, 44); continue; }
        let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
        for (let a = c.a0; a <= c.a1; a += 2) { const x = c.x + c.r * Math.cos(a * DEG), y = c.y + c.r * Math.sin(a * DEG); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        put(c, x0, y0, x1, y1);
      } else if (c.t === 'b') put(c, c.x, c.y, c.x, c.y);
      else put(c, Math.min(c.ax, c.bx), Math.min(c.ay, c.by), Math.max(c.ax, c.bx), Math.max(c.ay, c.by));
    }
  }

  emit(t, o) { this.events.push({ t, ...o }); }
  take() { const e = this.events; this.events = []; return e; }

  addBall(x = T.LANE_X, y = 3, vx = 0, vy = 0) {
    const b = { id: this.nextId++, x, y, vx, vy, z: 0, vz: 0, rail: null, held: false, px: x, py: y, still: 0, fly: null };
    this.balls.push(b);
    return b;
  }
  drop(b) { const i = this.balls.indexOf(b); if (i >= 0) this.balls.splice(i, 1); }
  inLane(b) { return b.x > 20.1 && b.y < 28; }
  onPlunger() { return this.balls.find((b) => !b.held && !b.rail && this.inLane(b) && b.y < 3.4 && Math.abs(b.vy) < 6); }
  // power 0..1
  plunge(power) { const b = this.onPlunger(); if (!b) return false; b.vy = T.plungeSpeed(power) * Math.sqrt(this.g / 46); b.vx = 0; this.emit('plunge', { power }); return true; }
  press(id, on) { for (const f of this.flippers) if (f.live && (f.id === id || (f.id === 'U' && id === 'R')) && f.on !== on) { f.on = on; if (on) this.emit('flip', { id: f.id }); } }
  nudge(dx, dy) { for (const b of this.balls) if (!b.held && !b.rail && !this.inLane(b)) { b.vx += dx; b.vy += dy; } }
  // A target waits to rise until no ball is standing where it will be, or the ball would be pushed through the wall behind.
  resetTargets() { for (const t of this.targets) if (!t.up) t.rise = true; }
  #rise(t) { const dx = t.bx - t.ax, dy = t.by - t.ay, L = dx * dx + dy * dy; for (const b of this.balls) { if (b.rail || b.fly) continue; const u = Math.max(0, Math.min(1, ((b.x - t.ax) * dx + (b.y - t.ay) * dy) / L)); if (Math.hypot(b.x - t.ax - dx * u, b.y - t.ay - dy * u) < T.BALL_R + 0.24) return; } t.up = true; t.rise = false; }

  step() {
    const dt = DT;
    this.time += dt;
    for (const f of this.flippers) this.#flipper(f, dt);
    const sp = this.spin;
    if (sp.w) {
      sp.a += sp.w * dt; sp.turn += Math.abs(sp.w) * dt; sp.w -= sp.w * 0.9 * dt + Math.sign(sp.w) * 2 * dt;
      if (Math.abs(sp.w) < 1.5) sp.w = 0;
      while (sp.turn > Math.PI) { sp.turn -= Math.PI; this.emit('spin', { w: sp.w }); }
    }
    for (let i = 0; i < 3; i++) if (this.bumperWait[i] > 0) this.bumperWait[i] -= dt;
    if (this.slingWait.L > 0) this.slingWait.L -= dt;
    if (this.slingWait.R > 0) this.slingWait.R -= dt;
    for (const t of this.targets) { if (t.wait > 0) t.wait -= dt; if (t.rise) this.#rise(t); }
    for (const b of this.balls) if (b.fly) this.#soar(b, dt); else if (!b.held) { if (b.rail) this.#ride(b, dt); else this.#roll(b, dt); }
    const n = this.balls.length;
    if (n > 1) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) this.#pair(this.balls[i], this.balls[j]);
  }

  #flipper(f, dt) {
    const up = f.up * DEG, rest = f.rest * DEG, a0 = f.a;
    f.w += (f.on && !this.tilted ? 780 : -420) * dt;
    f.w = Math.max(-22, Math.min(30, f.w));
    f.a += f.w * dt;
    if (f.a >= up) { f.a = up; f.w = 0; } else if (f.a <= rest) { f.a = rest; f.w = 0; }
    f.real = (f.a - a0) / dt;
  }

  #hit(b, nx, ny, depth, m, svx = 0, svy = 0) {
    b.x += nx * depth; b.y += ny * depth;
    const rx = b.vx - svx, ry = b.vy - svy, vn = rx * nx + ry * ny;
    if (vn >= 0) return 0;
    const v = -vn, e = v < 5 ? 0 : m.e / (1 + v * 0.0035);       // softer the harder it hits, dead when slow
    const tx = rx - vn * nx, ty = ry - vn * ny, k = v < 5 ? 1 : 1 - m.f;
    b.vx = svx + tx * k + v * e * nx; b.vy = svy + ty * k + v * e * ny;
    return v;
  }

  #roll(b, dt) {
    b.px = b.x; b.py = b.y;
    b.vy -= this.g * dt;
    const drag = 1 - 0.045 * dt; b.vx *= drag; b.vy *= drag;
    if (this.magnet && b.vy > 0 && b.y > 14 && b.y < 21.8) { const dx = T.MORTAR.x - b.x; if (Math.abs(dx) < 3.4) b.vx += Math.sign(dx) * this.magnet * dt; }   // only a rising ball, only sideways
    const s = Math.hypot(b.vx, b.vy); if (s > MAX_V) { b.vx *= MAX_V / s; b.vy *= MAX_V / s; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.z > 0 || b.vz) { b.vz -= 380 * dt; b.z += b.vz * dt; if (b.z <= 0) { b.z = 0; if (b.vz < -14) { b.vz *= -0.3; this.emit('thud', { x: b.x, y: b.y }); } else b.vz = 0; } }

    const cell = this.grid[(Math.floor(b.y) + 4) * GX + Math.floor(b.x) + 1];
    if (!cell || b.x !== b.x) { this.emit('lost', { ball: b }); b.held = true; return; }
    for (const c of cell) {
      if (c.off) continue;
      if (c.t === 'a') this.#arc(b, c); else if (c.t === 'b') this.#bumper(b, c); else this.#segment(b, c);
    }
    if (b.y < 22) for (const f of this.flippers) if (f.live) this.#bat(b, f);
    this.#sense(b);

    // A ball that has sat still somewhere it should not gets a small shove.
    if (s < 1.2 && !this.inLane(b)) { b.still += dt; if (b.still > 2.5 && !this.flippers.some((f) => f.on)) { b.vx += (this.rand() - 0.5) * 24; b.vy += 10 + this.rand() * 14; b.still = 0; b.freed = b.freed && Math.hypot(b.freed.x - b.x, b.freed.y - b.y) < 2 ? { x: b.x, y: b.y, n: b.freed.n + 1 } : { x: b.x, y: b.y, n: 1 }; if (b.freed.n > 1) { b.freed = null; this.lob(b, 'L'); } this.emit('unstick', { x: b.x, y: b.y }); } } else b.still = 0;
    if (b.y < 0.6 && b.x < 20) { this.emit('drain', { ball: b }); b.held = true; }
  }

  #segment(b, c) {
    if (c.t === 't' && !c.ref.up) return;
    const dx = c.bx - c.ax, dy = c.by - c.ay, L = dx * dx + dy * dy;
    let u = L ? ((b.x - c.ax) * dx + (b.y - c.ay) * dy) / L : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
    let nx = b.x - (c.ax + dx * u), ny = b.y - (c.ay + dy * u);
    const d = Math.hypot(nx, ny), reach = c.r + R;
    if (d >= reach) return;
    if (c.n) {                             // one-way gate: only its front stops a ball
      if (nx * c.n[0] + ny * c.n[1] <= 0 || b.vx * c.n[0] + b.vy * c.n[1] >= 0) { if (!c.swing) this.emit('gate', { id: c.id }); c.swing = 1; return; }
      c.swing = 0;
    }
    if (d < 1e-6) { nx = 0; ny = 1; } else { nx /= d; ny /= d; }
    const v = this.#hit(b, nx, ny, reach - d, c.m);
    if (c.t === 't') { if (v > 4 && c.ref.wait <= 0) { c.ref.wait = 0.12; if (c.drop) c.ref.up = false; this.emit('target', { id: c.id, star: c.star, x: b.x, y: b.y, v }); } return; }
    if (c.t === 'k') {
      if (v > 9 && u > 0.08 && u < 0.92 && this.slingWait[c.id] <= 0 && !this.tilted) {
        this.slingWait[c.id] = 0.12;
        const kick = 40 + this.rand() * 9, al = (this.rand() - 0.5) * 8;
        const vn = b.vx * c.n[0] + b.vy * c.n[1];
        b.vx += c.n[0] * (kick - vn) - c.n[1] * al; b.vy += c.n[1] * (kick - vn) + c.n[0] * al;
        this.emit('sling', { id: c.id, x: b.x, y: b.y });
      } else if (v > 6) this.emit('knock', { kind: 'rubber', v, x: b.x, y: b.y });
      return;
    }
    if (v > 7) this.emit('knock', { kind: c.kind, v, x: b.x - nx * R, y: b.y - ny * R });
  }

  #arc(b, c) {
    const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy);
    if (d < 1e-6) return;
    const a = Math.atan2(dy, dx) / DEG;
    if (a < c.a0 || a > c.a1) return;
    const nx = dx / d, ny = dy / d; let v = 0;
    if (c.inside) { if (d > c.r - R) v = this.#hit(b, -nx, -ny, d - (c.r - R), c.m); }
    else { const gap = d - c.r, reach = c.w + R; if (Math.abs(gap) < reach) v = gap > 0 ? this.#hit(b, nx, ny, reach - gap, c.m) : this.#hit(b, -nx, -ny, reach + gap, c.m); }
    if (v > 7) this.emit('knock', { kind: 'wood', v, x: b.x, y: b.y });
  }

  #bumper(b, c) {
    const dx = b.x - c.x, dy = b.y - c.y, d = Math.hypot(dx, dy), reach = c.r + R;
    if (d >= reach) return;
    const nx = d ? dx / d : 0, ny = d ? dy / d : 1;
    const v = this.#hit(b, nx, ny, reach - d, T.MATERIAL.rubber);
    if (this.tilted || this.bumperWait[c.id] > 0) return;
    this.bumperWait[c.id] = 0.07;
    const kick = 37 + this.rand() * 10, al = (this.rand() - 0.5) * 10, vn = b.vx * nx + b.vy * ny;
    if (vn < kick) { b.vx += nx * (kick - vn); b.vy += ny * (kick - vn); }
    b.vx -= ny * al; b.vy += nx * al;
    this.emit('bumper', { id: c.id, x: b.x - nx * R, y: b.y - ny * R, v });
  }

  // Tapered flipper: two circles and the straight faces that join them, solved in the flipper's own frame.
  #bat(b, f) {
    const dx = b.x - f.x, dy = b.y - f.y;
    if (dx * dx + dy * dy > (f.len + 1.6) ** 2) return;
    const c = Math.cos(f.a), s = Math.sin(f.a);
    const lx = (dx * c * f.dir + dy * s), ly0 = (-dx * s * f.dir + dy * c);
    const side = ly0 < 0 ? -1 : 1, ly = Math.abs(ly0);
    const k = (f.r0 - f.r1) / f.len, q = Math.sqrt(1 - k * k);     // face normal is (k, q)
    const along = lx * q - ly * k;                                 // position along the face
    let nx, ny, d;
    if (along <= 0) { d = Math.hypot(lx, ly) || 1e-6; nx = lx / d; ny = ly / d; d -= f.r0; }
    else if (along >= f.len * q) { const ex = lx - f.len; d = Math.hypot(ex, ly) || 1e-6; nx = ex / d; ny = ly / d; d -= f.r1; }
    else { nx = k; ny = q; d = lx * k + ly * q - f.r0; }
    if (d >= R) return;
    ny *= side;
    const wx = (nx * c - ny * s) * f.dir, wy = nx * s + ny * c;     // back to the table's frame
    const cx = b.x - wx * (R + Math.max(-0.3, d)) - f.x, cy = b.y - wy * (R + Math.max(-0.3, d)) - f.y;
    const w = (f.real || 0) * f.dir;
    const v = this.#hit(b, wx, wy, R - d, T.MATERIAL.flipper, -w * cy, w * cx);
    if (v > 9) this.emit('bat', { id: f.id, v, x: b.x, y: b.y });
    if (f.real > 5 && f.id !== 'U') b.batted = this.time;
  }

  #cross(b, s) {                           // did this step cross a level line, and which way?
    const y = s.ay; if ((b.py < y) === (b.y < y) || b.x < Math.min(s.ax, s.bx) || b.x > Math.max(s.ax, s.bx)) return 0;
    return b.y > b.py ? 1 : -1;
  }

  // Half of a near miss is forgiven: look where the ball will cross the opening it is closest to, and lean it that way.
  #aim(b) {
    b.batted = 0;
    let best = 1.05, fix = 0;
    for (const [x, y] of T.AIMS) {
      const q = b.vy * b.vy - 2 * this.g * (y - b.y); if (q < 200) continue;
      const t = (b.vy - Math.sqrt(q)) / this.g, err = x - (b.x + b.vx * t);
      if (Math.abs(err) < best) { best = Math.abs(err); fix = err / t; }
    }
    b.vx += fix * this.assist;
  }

  #sense(b) {
    if (b.batted && b.y > 8.8 && b.vy > 0) { if (this.time - b.batted < 0.25) this.#aim(b); else b.batted = 0; }
    for (const r of T.rollovers) { const d = this.#cross(b, r); if (d && (!r.up || d > 0)) this.emit('roll', { id: r.id, ball: b, up: d > 0 }); }
    const sp = this.#cross(b, T.spinner); if (sp) { this.spin.w = Math.max(-60, Math.min(60, b.vy * 0.62)); b.vy *= 0.97; this.emit('spinHit', {}); }
    if (b.y > T.rails[0].entry.y) for (let i = 0; i < T.rails.length; i++) {
      const e = T.rails[i].entry;
      if (b.y < e.y || b.y > e.y + 1.5 || b.x < e.ax || b.x > e.bx) continue;
      if (b.vy <= 0) { b.y = e.y - 0.02; continue; }   // another ball pushed it in backwards: it must not slip under the ramp
      { b.rail = { i, s: 0, v: b.vy, off: b.x - (e.ax + e.bx) / 2 }; this.emit('rampIn', { id: T.rails[i].id, ball: b }); return; }
    }
    const dx = b.x - T.MORTAR.x, dy = b.y - T.MORTAR.y;
    if (dx * dx + dy * dy < T.MORTAR.r ** 2) { b.held = true; b.vx = b.vy = 0; b.x = T.MORTAR.x; b.y = T.MORTAR.y; this.emit('mortar', { ball: b }); return; }
    for (const side of ['L', 'R']) if (this.kickback[side] > 0 && b.y < 9 && b.vy < 0 && (side === 'L' ? b.x < 1.6 : b.x > 18.4 && b.x < 20)) { this.kickback[side]--; b.vy = 72; b.vx = 0; this.emit('kickback', { side, x: b.x, y: b.y }); }
  }

  #ride(b, dt) {
    const p = PATHS[b.rail.i], r = b.rail, ds = p.len / p.n;
    const i = Math.max(0, Math.min(p.n - 1, Math.floor(r.s / ds))), a = p.pts[i], c = p.pts[i + 1];
    r.v += (-this.g * (c[1] - a[1]) / ds - 130 * (c[2] - a[2]) / ds) * dt;
    r.v *= 1 - 0.28 * dt;
    r.s += r.v * dt;
    if (r.s <= 0) { b.rail = null; const e = T.rails[r.i].entry; b.x = (e.ax + e.bx) / 2 + r.off; b.y = e.y - 0.02; b.vx = 0; b.vy = -Math.abs(r.v); b.z = 0; this.emit('rampBack', { id: T.rails[r.i].id, ball: b }); return; }
    if (r.s >= p.len) { b.rail = null; const e = p.pts[p.n]; b.x = e[0]; b.y = e[1]; b.z = e[2]; b.vz = 0; b.vx = 0; b.vy = -Math.min(20, Math.abs(r.v)); this.emit('rampOut', { id: T.rails[r.i].id, ball: b }); return; }
    if (!r.over && r.s > p.len * 0.34) { r.over = true; this.emit('ramp', { id: T.rails[r.i].id, ball: b }); }
    const f = r.s / ds, k = Math.min(p.n - 1, Math.floor(f)), u = f - k, m = p.pts[k], n = p.pts[k + 1], off = r.off * Math.max(0, 1 - r.s / 4);
    b.px = b.x; b.py = b.y;
    b.x = m[0] + (n[0] - m[0]) * u + off; b.y = m[1] + (n[1] - m[1]) * u; b.z = m[2] + (n[2] - m[2]) * u;
    b.vx = (n[0] - m[0]) / ds * r.v; b.vy = (n[1] - m[1]) / ds * r.v;
  }

  // Lobbed out of the mortar, through the air and down on to the wire rail on one side.
  lob(b, side) { const i = side === 'L' ? 0 : 1, s = PATHS[i].len * 0.62, p = PATHS[i].pts[Math.round(0.62 * PATHS[i].n)]; b.held = true; b.fly = { t: 0, i, s, p }; }
  #soar(b, dt) {
    const f = b.fly, k = Math.min(1, (f.t += dt) / 0.55);
    b.px = b.x; b.py = b.y;
    b.x = T.MORTAR.x + (f.p[0] - T.MORTAR.x) * k; b.y = T.MORTAR.y + 0.6 + (f.p[1] - T.MORTAR.y - 0.6) * k; b.z = 1.2 + (f.p[2] - 1.2) * k + 18 * k * (1 - k);
    if (k >= 1) { b.fly = null; b.held = false; b.rail = { i: f.i, s: f.s, v: 14, off: 0, over: true }; this.emit('land', { side: f.i ? 'R' : 'L', x: b.x, y: b.y }); }
  }

  #pair(a, b) {
    if (a.held || b.held || a.rail || b.rail) return;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= 2 * R || d < 1e-6 || Math.abs(a.z - b.z) > 0.9) return;
    const nx = dx / d, ny = dy / d, p = (2 * R - d) / 2, v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    a.x -= nx * p; a.y -= ny * p; b.x += nx * p; b.y += ny * p;
    if (v < 0) { const j = -v * 0.95; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; if (v < -8) this.emit('click', { v: -v, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); }
  }
}
