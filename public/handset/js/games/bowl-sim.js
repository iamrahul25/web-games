// Ten-pin bowling: ball, pins and the score sheet. x runs across the lane, y down it. Metres and seconds.
export const B = { len: 18.29, half: .525, ball: .108, pin: .06, tall: .381, gap: .3048, gutter: .24 };
const STEP = 1 / 300, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const SPOTS = [[0, 0], [-1, 1], [1, 1], [-2, 2], [0, 2], [2, 2], [-3, 3], [-1, 3], [1, 3], [3, 3]].map(([x, y]) => ({ x: x * B.gap / 2, y: B.len + y * B.gap * Math.sqrt(3) / 2 }));

export class Lane {
  constructor({ rand = Math.random, bumpers = false } = {}) { this.rand = rand; this.bumpers = bumpers; this.rack(); }
  rack() { this.pins = SPOTS.map((s, i) => ({ i, x: s.x, y: s.y, vx: 0, vy: 0, th: 0, om: 0, dx: 0, dy: 1, down: false, gone: false, roll: 0 })); this.ball = null; this.state = 'idle'; }
  /** stand: where the bowler stands (-1..1). power 0..1, aim -1..1, spin -1..1 (positive hooks right). */
  roll({ power, aim, spin, stand = 0 }) {
    const v = 5.6 + power * 4.6, x = stand * .4, a = clamp(aim, -1, 1) * .036 + (this.rand() - .5) * .003;
    this.ball = { x, y: .1, vx: Math.sin(a) * v, vy: Math.cos(a) * v, spin: spin * .9, gutter: 0, roll: 0, z: 0 }; this.state = 'roll'; this.t = 0; this.acc = 0; this.events = [{ k: 'drop' }]; this.quiet = 0; this.hitPins = false;
  }
  step(dt) { if (this.state !== 'roll') return []; this.acc = Math.min(this.acc + dt, .1); while (this.acc >= STEP && this.state === 'roll') { this.acc -= STEP; this.tick(); } const e = this.events; this.events = []; return e; }
  tick() {
    const b = this.ball; this.t += STEP;
    if (!b.gone) {
      const lane = B.half; b.x += b.vx * STEP; b.y += b.vy * STEP; b.roll += Math.hypot(b.vx, b.vy) * STEP / B.ball;
      if (!b.gutter) { if (b.y > 6 && b.y < B.len + 1) b.vx += b.spin * STEP * clamp((b.y - 6) / 5, 0, 1); if (Math.abs(b.x) > lane) { if (this.bumpers) { b.x = Math.sign(b.x) * lane; b.vx *= -.75; this.events.push({ k: 'bump' }); } else if (b.y < B.len + .9) { b.gutter = Math.sign(b.x); b.vx = 0; this.events.push({ k: 'gutter' }); } } }
      else { b.x += (b.gutter * (lane + B.gutter / 2) - b.x) * .02; b.z += (-.07 - b.z) * .03; }
      if (b.y > B.len + 1.9) { b.gone = true; this.events.push({ k: 'pit' }); }
    }
    const pins = this.pins; let busy = !b.gone;
    if (b.gone || b.y > B.len - .5) for (const p of pins) {
      if (p.gone) continue; const v = Math.hypot(p.vx, p.vy);
      if (v > 0) { p.x += p.vx * STEP; p.y += p.vy * STEP; const f = Math.max(0, v - (p.down ? 2.1 : 3.2) * STEP) / v; p.vx *= f; p.vy *= f; }
      if (p.th > 0 || p.om > 0) { const was = p.th; p.om += (p.th > .16 || p.down ? 26 * Math.sin(p.th) : -20 * Math.max(.2, p.th)) * STEP; p.th += p.om * STEP; if (p.th <= 0) { p.th = 0; p.om = 0; } if (p.th > .3) p.down = true; if (p.th >= Math.PI / 2) { if (was < Math.PI / 2 - .02) this.events.push({ k: 'pin', x: p.x, y: p.y, v: .2 }); p.th = Math.PI / 2; p.om = 0; } }
      if (p.down) p.roll += v * STEP * 5;
      if (Math.abs(p.x) > .86) { p.x = Math.sign(p.x) * .86; p.vx *= -.55; } if (p.y > B.len + 1.75) { p.gone = p.down = true; continue; }
      if (v > .06 || p.om) busy = true;
      if (!b.gone && !b.gutter) this.touchBall(b, p);
    }
    if (this.hitPins) for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) this.touchPins(pins[i], pins[j]);
    this.quiet = busy ? 0 : this.quiet + STEP; if (this.quiet > .35 || this.t > 11) { this.state = 'done'; for (const p of pins) if (p.down) p.gone = true; this.events.push({ k: 'done', left: pins.filter(p => !p.down).length }); }
  }
  tip(p) { const l = B.tall * Math.sin(p.th) * .86; return [p.x + p.dx * l, p.y + p.dy * l]; }
  kick(p, jx, jy, high = 1) { // a shove both slides a pin and starts it falling the way it was pushed
    p.vx += jx; p.vy += jy; const v = Math.hypot(p.vx, p.vy); if (!p.down && v > .16) { const w = Math.hypot(jx, jy) || 1; if (p.th < .08) { p.dx = jx / w; p.dy = jy / w; } p.om = Math.max(p.om, w * 4.2 * high + .9); p.th = Math.max(p.th, .01); }
  }
  touchBall(b, p) {
    const [tx, ty] = this.tip(p), n = near(p.x, p.y, tx, ty, b.x, b.y), dx = n.x - b.x, dy = n.y - b.y, d = Math.hypot(dx, dy) || 1e-6, o = B.ball + B.pin - d; if (o <= 0) return; const nx = dx / d, ny = dy / d; p.x += nx * o; p.y += ny * o;
    const rel = (p.vx - b.vx) * nx + (p.vy - b.vy) * ny; if (rel >= 0) return; const mb = 6.6, mp = 1.5, j = -1.62 * rel / (1 / mb + 1 / mp), j2 = (this.rand() - .5) * .12 * -rel; this.kick(p, j / mp * nx - ny * j2, j / mp * ny + nx * j2); b.vx -= j / mb * nx; b.vy -= j / mb * ny; b.vy = Math.max(b.vy, 1.6); this.hitPins = true; if (rel < -.4) this.events.push({ k: 'pin', x: p.x, y: p.y, v: clamp(-rel / 8, .2, 1), ball: true });
  }
  touchPins(p, q) {
    if (p.gone || q.gone || Math.abs(p.x - q.x) > .9 || Math.abs(p.y - q.y) > .9) return; const [ax, ay] = this.tip(p), [bx, by] = this.tip(q); let best = null;
    for (const [n, m] of [[near(q.x, q.y, bx, by, p.x, p.y), { x: p.x, y: p.y }], [near(q.x, q.y, bx, by, ax, ay), { x: ax, y: ay }]]) { const d = Math.hypot(n.x - m.x, n.y - m.y); if (!best || d < best.d) best = { d, dx: n.x - m.x, dy: n.y - m.y }; }
    for (const [n, m] of [[near(p.x, p.y, ax, ay, q.x, q.y), { x: q.x, y: q.y }], [near(p.x, p.y, ax, ay, bx, by), { x: bx, y: by }]]) { const d = Math.hypot(n.x - m.x, n.y - m.y); if (d < best.d) best = { d, dx: m.x - n.x, dy: m.y - n.y }; }
    const R = B.pin * 1.86, o = R - best.d; if (o <= 0) return; const d = best.d || 1e-6, nx = best.dx / d, ny = best.dy / d; p.x -= nx * o / 2; p.y -= ny * o / 2; q.x += nx * o / 2; q.y += ny * o / 2;
    const rel = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (rel >= 0) return; const j = -.86 * rel, s = (this.rand() - .5) * .1 * rel; this.kick(q, nx * j - ny * s, ny * j + nx * s); this.kick(p, -nx * j + ny * s, -ny * j - nx * s, .4); if (rel < -.35) this.events.push({ k: 'pin', x: q.x, y: q.y, v: clamp(-rel / 6, .1, .9) });
  }
}
function near(ax, ay, bx, by, px, py) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1) : 0; return { x: ax + dx * t, y: ay + dy * t }; }

/** A player's sheet. frames is how many this game has; the last one earns up to three balls. */
export class Sheet {
  constructor(frames = 5) { this.n = frames; this.rolls = []; this.frames = [[]]; }
  get frame() { return this.frames.length - 1; }
  get over() { return this.frames.length === this.n && this.ended(this.frames[this.n - 1], true); }
  ended(f, last) { if (!last) return f[0] === 10 || f.length === 2; return f.length === 3 || f.length === 2 && f[0] !== 10 && f[0] + f[1] < 10; }
  /** Pins standing for the next ball; 10 means a fresh rack is due. */
  get standing() { const f = this.frames.at(-1); let up = 10; for (const r of f) { up -= r; if (up <= 0) up = 10; } return up; }
  add(pins) { this.rolls.push(pins); const f = this.frames.at(-1), last = this.frames.length === this.n; f.push(pins); const ended = this.ended(f, last); if (ended && !last) this.frames.push([]); return ended; }
  /** Running totals; null while a strike or spare is still waiting for its bonus. */
  totals() { let i = 0, sum = 0; const out = []; for (let k = 0; k < this.frames.length; k++) { const f = this.frames[k], r = this.rolls; if (!f.length) break; const last = k === this.n - 1; let s = null; if (last) { if (this.ended(f, true)) s = f.reduce((a, b) => a + b, 0); } else if (f[0] === 10) { if (r.length > i + 2) s = 10 + r[i + 1] + r[i + 2]; } else if (f.length === 2) { if (f[0] + f[1] < 10) s = f[0] + f[1]; else if (r.length > i + 2) s = 10 + r[i + 2]; } if (s === null || sum === null) { out.push(null); sum = null; } else out.push(sum += s); i += f.length; } return out; }
  get total() { return this.totals().filter(v => v !== null).at(-1) || 0; }
  get felled() { return this.rolls.reduce((a, b) => a + b, 0); }
  marks(k) { const f = this.frames[k]; if (!f) return []; let up = 10; return f.map((r, i) => { const first = up === 10; up -= r; const m = r === 10 && first ? 'X' : up === 0 ? '/' : r === 0 ? '–' : String(r); if (up === 0) up = 10; return m; }); }
}
