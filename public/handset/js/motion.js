// Turns raw phone sensors into things a game can use: where the phone points, how it tilts, when it swings.
// No browser objects in here, so the tests can feed it made-up movements.
//
// A phone knows its rotation very well (gyroscope) but not its position: working position out from acceleration
// drifts by metres within seconds. So pointing, tilting and swinging are solid, and "slide" only follows short strokes.
const D = Math.PI / 180;
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

/** Browser angles (degrees, order Z-X-Y) to a rotation from phone axes to room axes (x east, y north, z up). */
export function quat(alpha, beta, gamma) {
  const x = beta * D / 2, y = gamma * D / 2, z = alpha * D / 2, cx = Math.cos(x), cy = Math.cos(y), cz = Math.cos(z), sx = Math.sin(x), sy = Math.sin(y), sz = Math.sin(z);
  return [sx * cy * cz - cx * sy * sz, cx * sy * cz + sx * cy * sz, cx * cy * sz + sx * sy * cz, cx * cy * cz - sx * sy * sz];
}
export function turn([x, y, z, w], [a, b, c]) {
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
}
export const inverse = ([x, y, z, w]) => [-x, -y, -z, w];
const times = ([a, b, c, d], [e, f, g, h]) => [d * e + a * h + b * g - c * f, d * f - a * g + b * h + c * e, d * g + a * f - b * e + c * h, d * h - a * e - b * f - c * g];
/** Turn between two attitudes as an angle vector (radians) about the phone's own axes. */
export function between(q1, q2) { const [x, y, z, w] = times(inverse(q1), q2), s = Math.hypot(x, y, z); if (s < 1e-9) return [0, 0, 0]; const a = 2 * Math.atan2(s, Math.abs(w)) * (w < 0 ? -1 : 1) / s; return [x * a, y * a, z * a]; }

/** Smooths slow movement a lot and fast movement barely, so aim is steady without feeling late. */
class Steady {
  constructor(min = 1.6, beta = 9) { this.min = min; this.beta = beta; this.v = null; this.d = 0; }
  next(v, dt) { if (this.v === null || dt > .25) { this.v = v; this.d = 0; return v; } const k = f => 1 - Math.exp(-2 * Math.PI * f * dt); this.d += k(1.2) * ((v - this.v) / dt - this.d); this.v += k(this.min + this.beta * Math.abs(this.d)) * (v - this.v); return this.v; }
}

export class Tracker {
  constructor() {
    this.q = [0, 0, 0, 1]; this.t = 0; this.seen = 0; this.moved = 0; this.gain = 1; this.style = 'point'; this.grip = 'top'; this.angle = 0; this.hist = []; this.trail = [];
    this.yaw = this.pitch = this.roll = 0; this.energy = 0; this.sign = 0; this.onSwing = null; this.swing = null; this.rest = 0; this.speed = 0; this.push = 0; this.held = null;
    this.cx = this.cy = 0; this.flat = [0, 0]; this.thumb = [0, 0]; this.sl = { x: 0, y: 0, vx: 0, vy: 0, still: 0 }; this.fx = new Steady(); this.fy = new Steady(); this.out = { x: 0, y: 0 }; this.flip = 1;
  }
  // ---- sensors in ----
  orient(alpha, beta, gamma, t) {
    if (alpha === null && beta === null) return; this.seen++;
    const q = quat(alpha || 0, beta || 0, gamma || 0), dt = clamp((t - this.t) / 1000, .001, .5), was = this.q; this.q = q; this.t = t;
    const f = turn(q, this.grip === 'back' ? [0, 0, -1] : [0, 1, 0]), r = turn(q, [1, 0, 0]), flat = Math.hypot(f[0], f[1]);
    if (flat > .2) { this.yaw = Math.atan2(f[0], f[1]); const l = [f[1] / flat, -f[0] / flat, 0], up = [l[1] * f[2], -l[0] * f[2], l[0] * f[1] - l[1] * f[0]]; this.roll = Math.atan2(-dot(r, up), dot(r, l)); }
    this.pitch = Math.asin(clamp(f[2], -1, 1));
    this.hist.push({ t, q, f, yaw: this.yaw, pitch: this.pitch }); while (this.hist.length > 2 && this.hist[0].t < t - 700) this.hist.shift();
    if (t - this.moved > 200) { const b = between(was, q); this.effort(Math.hypot(...b) / dt / D, 0, t); } // no gyroscope events: fall back to orientation alone
    this.aim(dt); this.trail.push({ t, x: this.out.x, y: this.out.y }); while (this.trail[0].t < t - 400) this.trail.shift();
  }
  motion(acc, grav, rate, t) {
    const dt = clamp((t - (this.mt || t - 16)) / 1000, .001, .1); this.mt = t;
    // iPhones report acceleration with the opposite sign. Gravity tells us which kind this is.
    if (grav && grav.z !== null && this.seen) { const s = dot([grav.x || 0, grav.y || 0, grav.z || 0], turn(inverse(this.q), [0, 0, 1])); this.sign += .05 * (Math.sign(s) - this.sign); }
    const s = this.sign < 0 ? -1 : 1, a = acc && acc.x !== null ? [acc.x * s, acc.y * s, acc.z * s] : [0, 0, 0];
    const w = rate && rate.alpha !== null ? Math.hypot(rate.alpha, rate.beta, rate.gamma) : null; if (w !== null) { this.moved = t; this.effort(w, Math.hypot(...a), t); }
    if (this.style === 'slide') this.glide(a, dt);
  }
  // ---- swings ----
  past(ms) { const h = this.hist, t = this.t - ms; for (let i = h.length - 1; i > 0; i--) if (h[i].t <= t) return h[i]; return h[0]; }
  effort(rate, acc, t) {
    const e = Math.max(rate / 330, acc / 15); this.speed = rate; this.push = acc; this.energy += .25 * (Math.min(e, 4) - this.energy);
    const h = this.held; if (h) { h.log.push({ t, rate, acc }); while (h.log[0].t < t - 450) h.log.shift(); }
    const w = this.swing;
    if (!w) { if (e < .55) this.rest = 0; if (e > 1 && !this.rest) this.swing = { t0: t, peak: e }; return; }
    w.peak = Math.max(w.peak, e); if (e > w.peak * .8 && t - w.t0 < 80) return;
    this.swing = null; this.rest = 1; const a = this.past(70), b = this.hist.at(-1), s = b && a && b.t > a.t ? 1000 / (b.t - a.t) : 0;
    if (this.style === 'sword' && s) { const p = this.blade(a.f), q = this.blade(b.f); this.onSwing?.({ power: clamp((w.peak - 1) / 2.6, 0, 1), side: clamp((q[0] - p[0]) * s / 9, -1, 1), lift: clamp((q[1] - p[1]) * s / 9, -1, 1), age: Math.round(t - w.t0) }); return; }
    this.onSwing?.({ power: clamp((w.peak - 1) / 2.6, 0, 1), lift: s ? clamp((b.pitch - a.pitch) * s / 9, -1, 1) : 0, side: s ? clamp(wrap(b.yaw - a.yaw) * s / 9, -1, 1) : 0, age: Math.round(t - w.t0) });
  }
  // ---- hold, swing the arm, let go ----
  hold(t) { this.held = { t, yaw: this.yaw, log: [] }; }
  letGo() {
    const h = this.held; this.held = null; if (!h) return null; const peak = Math.max(0, ...h.log.map(l => Math.max(l.rate, l.acc * 18))); if (peak < 75 || this.hist.length < 3) return { weak: true };
    // Aim comes from the way the tip of the phone travelled over the last fifth of a second, which stays true even with the arm hanging straight down.
    const a = this.past(200), b = this.hist.at(-1), dx = b.f[0] - a.f[0], dy = b.f[1] - a.f[1], aim = wrap((Math.hypot(dx, dy) > .12 ? Math.atan2(dx, dy) : b.yaw) - h.yaw);
    let spin = 0; for (let i = 1; i < this.hist.length; i++) if (this.hist[i].t > b.t - 260) spin += between(this.hist[i - 1].q, this.hist[i].q)[1];
    return { power: clamp((peak - 110) / 520, 0, 1), aim: Math.abs(aim) > 1.4 ? 0 : clamp(aim / .5, -1, 1), spin: Math.abs(spin) < .18 ? 0 : clamp(spin / 1.1, -1, 1) };
  }
  // ---- pointing, tilting, sliding, thumb ----
  centre() {
    const up = turn(this.q, [0, 1, 0])[2]; this.grip = up > .82 && this.style !== 'sword' ? 'back' : 'top'; // held upright like a camera: aim with its back instead of its top edge
    const f = turn(this.q, this.grip === 'back' ? [0, 0, -1] : [0, 1, 0]); this.yaw = Math.atan2(f[0], f[1]); this.pitch = Math.asin(clamp(f[2], -1, 1)); this.cx = this.yaw; this.cy = this.pitch;
    if (this.style === 'sword' && Math.abs(up) > .82) { const b = turn(this.q, [0, 0, up > 0 ? -1 : 1]); this.cx = this.yaw = Math.atan2(b[0], b[1]); } // standing straight up it points nowhere, so the back of the phone says which way is forward
    this.flat = this.lean(); Object.assign(this.sl, { x: 0, y: 0, vx: 0, vy: 0 }); this.thumb = [0, 0]; this.fx.v = this.fy.v = null; this.out = { x: 0, y: 0 }; this.trail = [{ t: this.t, x: 0, y: 0 }];
  }
  lean() { const u = turn(inverse(this.q), [0, 0, 1]), a = this.angle * D, c = Math.cos(a), s = Math.sin(a), x = -u[0], y = -u[1]; return [x * c - y * s, x * s + y * c]; }
  /** Which way a sword held in the hand points, seen from the player: right, up, and forward to the screen. */
  blade(f) { const s = Math.sin(this.cx), c = Math.cos(this.cx); return [f[0] * c - f[1] * s, f[2], f[0] * s + f[1] * c]; }
  glide([ax, ay], dt) {
    const s = this.sl, m = Math.hypot(ax, ay); if (m < .35) { ax = ay = 0; s.still += dt; } else s.still = 0; if (s.still > .07) s.vx = s.vy = 0;
    s.vx = (s.vx + ax * dt) * Math.exp(-2.2 * dt); s.vy = (s.vy + ay * dt) * Math.exp(-2.2 * dt); const back = Math.exp(-(s.still > .5 ? .9 : .1) * dt), g = 8 * this.gain;
    s.x = clamp((s.x + s.vx * dt * g) * back, -1, 1); s.y = clamp((s.y + s.vy * dt * g) * back, -1, 1);
  }
  aim(dt) {
    let x, y;
    if (this.style === 'thumb') { [x, y] = this.thumb; this.roll = 0; this.out = { x, y }; return; }
    if (this.style === 'sword') { const [r, u, f] = this.blade(this.hist.at(-1).f); this.roll = f; this.out = { x: r, y: u }; return; }
    if (this.style === 'slide') { this.out = { x: this.sl.x, y: this.sl.y }; return; }
    if (this.style === 'tilt' || this.style === 'tray') { const l = this.lean(), full = (this.style === 'tray' ? .34 : .3) / this.gain; x = clamp((l[0] - this.flat[0]) / full, -1, 1); y = clamp((l[1] - this.flat[1]) / full, -1, 1); }
    else if (this.style === 'wheel') { // held sideways: how far the long edge dips is the steering angle, whichever way up the phone lies
      const side = turn(this.q, [1, 0, 0])[2], top = Math.asin(clamp(turn(this.q, [0, 1, 0])[2], -1, 1)); if (Math.abs(side) > .4) this.flip = Math.sign(side); const a = top * this.flip / D, v = Math.max(0, Math.abs(a) - 2) / 34 * this.gain; x = clamp(Math.sign(a) * v, -1, 1); y = 0;
    } else {
      const blade = this.style === 'blade', rx = (blade ? 25 : 21) * D / this.gain, ry = (blade ? 17 : 13) * D / this.gain; let dx = wrap(this.yaw - this.cx), dy = this.pitch - this.cy;
      if (blade) { // big swings overshoot and come back, so a blade has a wide margin before the middle moves, and the middle drifts gently to where the hand rests
        const k = 1 - Math.exp(-dt * .12); this.cx = wrap(this.cx + dx * k); this.cy += dy * k; const over = (v, r) => Math.sign(v) * Math.max(0, Math.abs(v) - r * 1.8); this.cx = wrap(this.cx + over(dx, rx)); this.cy += over(dy, ry); this.out = { x: this.bx = this.quick(this.bx, clamp(dx / rx, -1, 1), dt), y: this.by = this.quick(this.by, clamp(dy / ry, -1, 1), dt) }; return;
      }
      // Going past the edge drags the centre along. That quietly cancels sensor drift and a player who shifts on the sofa.
      if (Math.abs(dx) > rx) { this.cx = wrap(this.cx + dx - Math.sign(dx) * rx); dx = Math.sign(dx) * rx; } if (Math.abs(dy) > ry) { this.cy += dy - Math.sign(dy) * ry; dy = Math.sign(dy) * ry; }
      x = dx / rx; y = dy / ry;
    }
    this.out = { x: this.fx.next(x, dt), y: this.fy.next(y, dt) };
  }
  quick(was, v, dt) { return was === undefined || dt > .2 ? v : was + (v - was) * (1 - Math.exp(-dt * (22 + 260 * Math.abs(v - was)))); }
  /** Tapping the glass nudges the phone, so a shot uses the aim from just before the tap. */
  steadyAim(ms = 45) { const t = this.t - ms; for (let i = this.trail.length - 1; i >= 0; i--) if (this.trail[i].t <= t) return this.trail[i]; return this.out; }
}
