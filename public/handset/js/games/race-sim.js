// Carpet rally: tracks, toy car physics, tricks and race order. x right, z towards the viewer, y up. No drawing in here.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }, STEP = 1 / 120, R = .52, BIG = 1.6;
const eight = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2));
// pts: [x, z, y]. jumps: where (0 to 1 round the lap), how high. pads: boost strips, as [where, side].
export const TRACKS = [
  { id: 'rug', name: 'Rug ring', about: 'Wide and easy', w: 7, pts: [[-30, 0, 0], [-27, -17, 0], [-10, -22, 0], [7, -14, 0], [23, -20, 0], [37, -11, 0], [37, 8, 0], [23, 18, 0], [6, 11, 0], [-9, 20, 0], [-25, 16, 0]], jumps: [], pads: [[.12, 0], [.55, 1.4], [.8, -1.4]] },
  { id: 'kitchen', name: 'Kitchen eight', about: 'Over and under the bridge', w: 6.4, pts: eight(16, a => [42 * Math.sin(a), 23 * Math.sin(2 * a), 4 * Math.max(0, Math.cos(a)) ** 1.5]), jumps: [], pads: [[.02, 0], [.52, 0], [.3, 1.2]] },
  { id: 'garden', name: 'Garden hop', about: 'Three big jumps', w: 7, pts: [[-36, 4, 0], [-34, -14, 0], [-18, -21, 0], [2, -19, 0], [20, -24, 0], [38, -16, 0], [38, 2, 0], [25, 9, 0], [11, 3, 0], [-1, 8, 0], [-5, 20, 0], [-18, 27, 0], [-32, 20, 0]], jumps: [[.17, 1.9], [.5, 1.7], [.86, 2]], pads: [[.13, 0], [.42, -1.3], [.8, 0]] },
  { id: 'desk', name: 'Desk drive', about: 'Narrow, with hairpins', w: 5.4, pts: [[-36, 14, 0], [-38, -8, 0], [-28, -20, 0], [-18, -10, 0], [-14, 6, 0], [-4, 8, 0], [2, -6, 0], [10, -20, 0], [24, -20, 0], [27, -6, 0], [38, 4, 0], [34, 20, 0], [16, 22, 0], [-6, 21, 0], [-22, 23, 0]], jumps: [[.9, 1.6]], pads: [[.06, 0], [.85, 0]] },
  { id: 'sand', name: 'Sandpit sweep', about: 'Long, fast bends', w: 8, pts: [[-46, 0, 0], [-40, -22, 0], [-18, -28, .6], [4, -20, 2.6], [20, -10, 1.2], [36, -20, 0], [50, -8, 0], [46, 14, 0], [28, 24, .8], [10, 14, 2.8], [-8, 12, 1.6], [-22, 25, 0], [-40, 20, 0]], jumps: [[.62, 2]], pads: [[.05, 1.6], [.36, 0], [.7, -1.6], [.9, 0]] },
  { id: 'night', name: 'Bedtime loop', about: 'A bridge, jumps, in the dark', w: 6.2, pts: [[-38, 20, 0], [-42, 0, 0], [-34, -18, 0], [-14, -22, 0], [2, -12, 0], [6, 4, 0], [16, 18, 0], [34, 20, 0], [44, 4, 0], [38, -14, .6], [22, -18, 2.4], [16, -4, 4], [-4, -2, 4], [-18, 4, 3], [-20, 15, 1.4], [-26, 25, 0]].filter((_, i) => i !== 11), jumps: [[.28, 1.7]], pads: [[.08, 0], [.45, 1.2], [.93, 0]] },
];
const smooth = u => u * u * (3 - 2 * u);

export class Track {
  constructor(def, gap = .5) {
    this.def = def; this.w = def.w; const P = def.pts.map(([x, z, y]) => [x * BIG, z * BIG, y]), n = P.length, raw = []; let len = 0;
    for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n], d = P[(i + 2) % n]; for (let k = 0; k < 60; k++) { const u = k / 60; raw.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u))); } }
    const acc = [0]; for (let i = 0; i < raw.length; i++) { const a = raw[i], b = raw[(i + 1) % raw.length]; len += Math.hypot(b[0] - a[0], b[1] - a[1]); acc.push(len); }
    const N = this.n = Math.round(len / gap); this.len = len; this.gap = len / N; this.p = []; let q = 0;
    for (let i = 0; i < N; i++) { const s = i * this.gap; while (acc[q + 1] < s) q++; const u = (s - acc[q]) / (acc[q + 1] - acc[q]), a = raw[q % raw.length], b = raw[(q + 1) % raw.length]; this.p.push({ s, x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, y: Math.max(0, a[2] + (b[2] - a[2]) * u) }); }
    this.jumps = def.jumps.map(([f, h]) => ({ s: f * len, h, len: 6.5 })); for (const j of this.jumps) for (const p of this.p) { const u = this.ahead(j.s - j.len, p.s) / j.len; if (u >= 0 && u <= 1) p.y += j.h * u * u * (1.6 - .6 * u); }
    this.p.forEach((p, i) => { const a = this.p[(i + N - 1) % N], b = this.p[(i + 1) % N], l = Math.hypot(b.x - a.x, b.z - a.z); p.tx = (b.x - a.x) / l; p.tz = (b.z - a.z) / l; p.h = Math.atan2(p.tx, -p.tz); }); this.p.forEach((p, i) => { p.k = wrap(this.p[(i + 3) % N].h - this.p[(i + N - 3) % N].h) / (6 * this.gap); });
    const at = (f, d) => ({ ...this.point(f * len, d), s: (f * len) % len, d }); this.pads = def.pads.map(([f, d]) => at(f, d)); this.boxes = [.22, .48, .74].flatMap(f => [-1.5, -.5, .5, 1.5].map(k => ({ ...at(f, k * def.w * .23), off: 0 }))); this.cells = Array.from({ length: 26 }, (_, i) => ({ ...at((i + .5) / 26, Math.sin(i * 2.4) * def.w * .27), off: 0 }));
  }
  /** How far b is in front of a, always from 0 to one lap. */
  ahead(a, b) { return ((b - a) % this.len + this.len) % this.len; }
  at(s) { return this.p[Math.floor(((s % this.len + this.len) % this.len) / this.gap) % this.n]; }
  /** A point s along the track and d to the right of its middle. */
  point(s, d = 0) { const v = (s % this.len + this.len) % this.len / this.gap, i = Math.floor(v) % this.n, u = v - Math.floor(v), a = this.p[i], b = this.p[(i + 1) % this.n], tx = a.tx + (b.tx - a.tx) * u, tz = a.tz + (b.tz - a.tz) * u; return { x: a.x + (b.x - a.x) * u - tz * d, z: a.z + (b.z - a.z) * u + tx * d, y: Math.abs(b.y - a.y) > .8 ? a.y : a.y + (b.y - a.y) * u, h: Math.atan2(tx, -tz) }; }
  /** Nearest place on the track, looking only near where the car was, so bridges never confuse it. */
  find(x, z, near) { let best = 1e9, bi = near; for (let o = -8; o <= 8; o++) { const i = (near + o + this.n) % this.n, p = this.p[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < best) { best = d; bi = i; } } const p = this.p[bi], dx = x - p.x, dz = z - p.z, f = dx * p.tx + dz * p.tz; return { i: bi, s: ((p.s + clamp(f, -this.gap, this.gap)) % this.len + this.len) % this.len, d: -dx * p.tz + dz * p.tx, p }; }
}

export const TRICKS = { turbo: 'Turbo', marbles: 'Marbles', horn: 'Horn', bubble: 'Bubble' };
export const DRIVERS = { easy: { v: .8, use: 9, slop: .9, cut: .3 }, medium: { v: .9, use: 5, slop: .45, cut: .6 }, hard: { v: .985, use: 2.5, slop: .18, cut: .85 } };
const TOP = 17, FAST = 24, HELP = { none: 0, some: .34, full: .8 };

export class Race {
  /** cars: [{level}] where level is a bot level or empty for a person. */
  constructor({ track, cars, laps = 3, mode = 'race', tricks = true, help = 'some', rand = Math.random }) {
    this.track = track; this.mode = mode; this.laps = mode === 'out' ? Math.max(1, cars.length - 1) : laps; this.tricks = tricks; this.help = HELP[help]; this.auto = help === 'full'; this.rand = rand; this.t = 0; this.acc = 0; this.events = []; this.over = false; this.round = 1; this.drops = []; this.go = false; this.left = null;
    this.cars = cars.map((c, i) => { const s = -3.4 - Math.floor(i / 2) * 2.6 - (i % 2) * 1.1, d = (i % 2 ? 1 : -1) * track.w * .2, p = track.point(s, d); return { i, level: c.level || null, x: p.x, z: p.z, y: p.y, h: p.h, f: 0, l: 0, vy: 0, air: 0, total: s, s: (s + track.len) % track.len, d, near: Math.round((s + track.len) / track.gap) % track.n, lap: 0, steer: 0, gas: 0, brake: 0, boost: 0, tank: .34, burn: 0, item: null, spin: 0, bubble: 0, stuck: 0, wrong: 0, drift: 0, slide: 0, rank: i + 1, done: 0, out: false, laps: [], since: 0, lane: 0, use: 0, skid: 0, bumps: 0 }; });
  }
  emit(k, o) { this.events.push({ k, ...o }); }
  drive(i, { steer, gas, brake, boost }) { const c = this.cars[i]; c.steer = steer; c.gas = gas; c.brake = brake; c.boost = boost; }
  step(dt) { this.acc = Math.min(.1, this.acc + dt); while (this.acc >= STEP) { this.acc -= STEP; this.tick(); } const e = this.events; this.events = []; return e; }
  tick() {
    if (this.go) this.t += STEP; const T = this.track;
    for (const c of this.cars) if (!c.out) { if (c.level || c.done) this.bot(c); this.move(c); }
    for (let i = 0; i < this.cars.length; i++) for (let j = i + 1; j < this.cars.length; j++) this.bump(this.cars[i], this.cars[j]);
    for (const b of [...T.boxes, ...T.cells]) b.off = Math.max(0, b.off - STEP); for (let i = this.drops.length - 1; i >= 0; i--) if ((this.drops[i].life -= STEP) <= 0) this.drops.splice(i, 1);
    if (this.go && !this.over) this.judge();
  }
  /** The steering that would keep a car on lane d, from -1 to 1. */
  guide(c, d, look = 4.5 + c.f * .32) { const p = this.track.point(c.s + look, d); return clamp(wrap(Math.atan2(p.x - c.x, -(p.z - c.z)) - c.h) * 2.4, -1, 1); }
  move(c) {
    const T = this.track, on = this.go && c.spin <= 0; let st = on ? c.steer : 0, gas = on ? c.gas : 0, br = on ? c.brake : 0; const person = !c.level && !c.done;
    if (person && on) { if (this.auto && !br) gas = 1; if (this.help && c.f > 1) { const k = this.help; st = clamp(st * (1 - k * .35) + this.guide(c, clamp(c.d, -T.w / 2 + 1.5, T.w / 2 - 1.5)) * k, -1, 1); } }
    c.spin = Math.max(0, c.spin - STEP); c.bubble = Math.max(0, c.bubble - STEP); c.burn = Math.max(0, c.burn - STEP); const fly = c.air > .05;
    const burning = on && (c.burn > 0 || c.boost && c.tank > 0 && c.f > 2); if (burning && c.burn <= 0) c.tank = Math.max(0, c.tank - STEP * .55); if (burning && !c.lit) this.emit('boost', { car: c.i }); c.lit = burning;
    let top = TOP; if (c.level) top *= DRIVERS[c.level].v * this.elastic(c); if (burning) top = c.level ? top + 2.2 + (DRIVERS[c.level].v - .8) * 24 : FAST * .95; const sliding = br > .3 && gas > .2 && Math.abs(c.steer) > .22 && c.f > 7.5 && !fly;
    if (sliding !== !!c.slide) { c.slide = sliding ? 1 : 0; if (sliding) c.drift = 0; else if (c.drift > .55) { c.burn = Math.max(c.burn, Math.min(1.1, c.drift * .55)); this.emit('kick', { car: c.i, v: Math.min(1, c.drift / 2) }); } } if (sliding) { c.drift += STEP; c.tank = Math.min(1, c.tank + STEP * .16); }
    if (!fly) {
      if (sliding) c.f += (Math.min(top, 14.6) - c.f) * STEP * 1.1; else if (br > .3) c.f -= (c.f > .3 ? 24 : c.f > -4.5 ? 9 : 0) * STEP; else if (gas > .1 && c.f < top) c.f += (burning ? 30 : 11.5) * (1 - c.f / (top * 1.12)) * gas * STEP + (c.f < 0 ? 14 * STEP : 0); else c.f -= Math.sign(c.f) * Math.min(Math.abs(c.f), (c.f > top ? 9 : 4.5) * STEP);
      const v = Math.abs(c.f), w = st * 2.55 * (v / (v + 4.6)) * (sliding ? 1.42 : 1) * (c.f < -.2 ? -1 : 1) * (1 - Math.max(0, v - 17) * .02); c.h = wrap(c.h + w * STEP); c.l -= w * c.f * STEP; const grip = sliding ? 3.1 : 10, lost = c.l * (1 - Math.exp(-grip * STEP)); c.l -= lost; c.f += Math.abs(lost) * .34 * Math.sign(c.f || 1) * (v > 2 ? 1 : 0); if (c.spin > 0) { c.f *= Math.exp(-2.6 * STEP); c.l *= Math.exp(-3 * STEP); }
    } else c.h = wrap(c.h + st * .8 * STEP);
    const sh = Math.sin(c.h), ch = Math.cos(c.h); let vx = sh * c.f + ch * c.l, vz = -ch * c.f + sh * c.l; c.x += vx * STEP; c.z += vz * STEP;
    let q = T.find(c.x, c.z, c.near); const lim = T.w / 2 - R; if (Math.abs(q.d) > lim) { const s = Math.sign(q.d), nx = -q.p.tz * s, nz = q.p.tx * s, over = Math.abs(q.d) - lim, into = vx * nx + vz * nz; c.x -= nx * over; c.z -= nz * over; if (into > 0) { vx -= nx * into * 1.3; vz -= nz * into * 1.3; const drag = into > 2.5 ? .93 : .998; vx *= drag; vz *= drag; c.f = vx * sh - vz * ch; c.l = vx * ch + vz * sh; const turn = wrap(q.p.h - c.h); if (Math.abs(turn) < 1.6) c.h += turn * Math.min(.12, into * .02); if (into > 1.8) { c.bumps++; this.emit('wall', { car: c.i, v: Math.min(1, into / 10), x: c.x + nx * R, y: c.y, z: c.z + nz * R }); } } q = T.find(c.x, c.z, q.i); }
    const ds = wrap((q.s - c.s) / T.len * 2 * Math.PI) / (2 * Math.PI) * T.len; c.total += ds; c.s = q.s; c.d = q.d; c.near = q.i;
    const ground = T.point(c.s, 0).y; if (c.y > ground + .02 || c.vy > .5 && ground < c.y - .001) { c.vy -= 21 * STEP; c.y += c.vy * STEP; c.air += STEP; if (c.y <= ground) { if (c.air > .22) this.emit('land', { car: c.i, v: Math.min(1, -c.vy / 9), air: c.air }); c.y = ground; c.vy = 0; c.air = 0; } } else { c.vy = clamp((ground - c.y) / STEP, -3, 7.5); c.y = ground; c.air = 0; }
    if (!this.go) return;
    if (!c.done) { const facing = Math.cos(wrap(c.h - q.p.h)); c.wrong = facing < -.3 && c.f > 1 ? c.wrong + STEP : 0; c.stuck = Math.abs(c.f) < 1.2 && gas > .1 && c.spin <= 0 ? c.stuck + STEP : 0; if (c.stuck > 1.8 || c.wrong > 2.4) { const p = T.point(c.s, 0); Object.assign(c, { x: p.x, z: p.z, h: p.h, f: 3, l: 0, stuck: 0, wrong: 0 }); this.emit('reset', { car: c.i }); } }
    if (c.air < .3) { for (const p of T.pads) if (Math.abs(c.d - p.d) < 1.25 && T.ahead(p.s - 1, c.s) < 2 && c.burn < .5) { c.burn = 1; c.f = Math.max(c.f, top * .9); this.emit('pad', { car: c.i }); }
      for (const b of T.cells) if (!b.off && this.touch(c, b, 1.05) && c.tank < 1) { b.off = 5; c.tank = Math.min(1, c.tank + .17); this.emit('cell', { car: c.i, b }); } if (this.tricks) for (const b of T.boxes) if (!b.off && this.touch(c, b, 1.15)) { b.off = 5; this.emit('box', { car: c.i, b }); if (!c.item && !c.done) this.gift(c); }
      for (let i = this.drops.length - 1; i >= 0; i--) { const m = this.drops[i]; if (m.life < m.full - .5 && this.touch(c, m, 1.05)) { this.drops.splice(i, 1); this.hit(c, 'marbles', m.by); } } }
  }
  touch(c, o, r) { return Math.hypot(c.x - o.x, c.z - o.z) < r && Math.abs(c.y - o.y) < 1.2; }
  gift(c) { const last = (c.rank - 1) / Math.max(1, this.cars.length - 1), pool = last < .34 ? ['marbles', 'marbles', 'bubble', 'turbo'] : last < .7 ? ['turbo', 'marbles', 'horn', 'bubble'] : ['turbo', 'turbo', 'horn', 'horn', 'bubble']; c.item = pool[Math.floor(this.rand() * pool.length)]; c.use = c.level ? DRIVERS[c.level].use * (.4 + this.rand()) : 0; this.emit('item', { car: c.i, item: c.item }); }
  hit(c, why, by) { if (c.bubble > 0) { c.bubble = 0; this.emit('saved', { car: c.i }); return; } if (c.spin > 0) return; c.spin = 1.1; c.lit = false; c.burn = 0; this.emit('spin', { car: c.i, why, by }); }
  useItem(i) {
    const c = this.cars[i], T = this.track; if (!c.item || c.out || !this.go || c.spin > 0) return; const it = c.item; c.item = null; this.emit('use', { car: i, item: it });
    if (it === 'turbo') c.burn = Math.max(c.burn, 1.9); else if (it === 'bubble') c.bubble = 7; else if (it === 'marbles') { for (const d of [-1.2, 0, 1.2]) { const p = T.point(c.s - 1.9 - Math.abs(d) * .5, clamp(c.d + d, -T.w / 2 + .6, T.w / 2 - .6)); this.drops.push({ x: p.x, z: p.z, y: p.y, by: i, life: 14, full: 14 }); } }
    else for (const o of this.cars) if (o !== c && !o.out && Math.hypot(o.x - c.x, o.z - c.z) < 9 && Math.abs(o.y - c.y) < 2) this.hit(o, 'horn', i);
  }
  bump(a, b) {
    if (a.out || b.out || Math.abs(a.y - b.y) > .9) return; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1e-6, o = R * 2 - d; if (o <= 0) return; const nx = dx / d, nz = dz / d; a.x -= nx * o / 2; a.z -= nz * o / 2; b.x += nx * o / 2; b.z += nz * o / 2;
    const vel = c => [Math.sin(c.h) * c.f + Math.cos(c.h) * c.l, -Math.cos(c.h) * c.f + Math.sin(c.h) * c.l], va = vel(a), vb = vel(b), v = (vb[0] - va[0]) * nx + (vb[1] - va[1]) * nz; if (v >= 0) return; const j = v * .8; for (const [c, w, s] of [[a, va, 1], [b, vb, -1]]) { const x = w[0] + nx * j * s, z = w[1] + nz * j * s; c.f = x * Math.sin(c.h) - z * Math.cos(c.h); c.l = x * Math.cos(c.h) + z * Math.sin(c.h); } if (v < -1.2) this.emit('bump', { a: a.i, b: b.i, v: Math.min(1, -v / 9), x: a.x + nx * R, y: a.y, z: a.z + nz * R });
  }
  /** Bots ease off when far ahead of the people and push when behind, by a few per cent. */
  elastic(c) { const who = this.cars.filter(o => !o.level && !o.out && !o.done); if (!who.length) return 1; const lead = Math.max(...who.map(o => o.total)); return clamp(1 - (c.total - lead) * .0022, .9, 1.07); }
  bot(c) {
    const L = DRIVERS[c.level || 'medium'], T = this.track; c.think = (c.think || 0) - STEP; if (c.think <= 0) { c.think = .5 + this.rand() * .9; const k = T.at(c.s + 11).k, room = T.w / 2 - 1.1; let d = clamp(k * 26, -1, 1) * room * L.cut + (this.rand() - .5) * L.slop * 2.4; const slow = this.cars.find(o => o !== c && !o.out && T.ahead(c.s, o.s) < 5 && Math.abs(o.d - c.d) < 1.1 && o.f < c.f + .5); if (slow) d = slow.d + (slow.d > 0 ? -1.7 : 1.7); const trap = this.drops.find(m => T.ahead(c.s, T.find(m.x, m.z, c.near).s) < 9 && Math.hypot(m.x - c.x, m.z - c.z) < 10); if (trap && this.rand() < L.v) d = c.d > 0 ? -room * .8 : room * .8; if (!c.item && this.rand() < .7) { const b = T.boxes.filter(b => !b.off && T.ahead(c.s, b.s) < 14).sort((a, b) => Math.abs(a.d - c.d) - Math.abs(b.d - c.d))[0]; if (b) d = b.d; } c.lane = clamp(d, -room, room); }
    c.steer = this.guide(c, c.lane); let k = 0; for (let a = 2; a < 13; a += 2.5) k = Math.max(k, Math.abs(T.at(c.s + a).k)); const safe = Math.sqrt(33 / Math.max(.02, k)); c.gas = c.f < safe ? 1 : 0; c.brake = c.f > safe + 2.5 ? 1 : 0; c.boost = !c.done && c.tank > .3 && k < .045 ? 1 : c.boost && c.tank > .02 && k < .06 ? 1 : 0; if (c.done) { c.gas = c.f < 9 ? .6 : 0; c.boost = 0; return; }
    if (c.item && (c.use -= STEP) <= 0) { const near = this.cars.some(o => o !== c && !o.out && Math.hypot(o.x - c.x, o.z - c.z) < 7.5); if (c.item !== 'horn' || near) this.useItem(c.i); else c.use = .4; }
  }
  judge() {
    const T = this.track; for (const c of this.cars) { if (c.done || c.out) continue; const lap = Math.floor(c.total / T.len); if (lap > c.lap) { c.lap = lap; const time = this.t - c.since; c.since = this.t; c.laps.push(time); if (lap >= this.laps && this.mode !== 'out') { c.done = this.t; this.emit('finish', { car: c.i }); } else this.emit('lap', { car: c.i, lap, time }); } }
    const alive = this.cars.filter(c => !c.out); if (this.mode === 'out' && alive.length > 1) { const behind = alive.filter(c => c.lap < this.round); if (behind.length <= 1) { const c = behind[0] || alive.sort((a, b) => a.total - b.total)[0]; c.out = true; c.gone = this.round++; this.emit('out', { car: c.i, left: alive.length - 1 }); } }
    const order = [...this.cars].sort((a, b) => a.out !== b.out ? a.out - b.out : a.out ? b.gone - a.gone : a.done && b.done ? a.done - b.done : a.done ? -1 : b.done ? 1 : b.total - a.total); order.forEach((c, i) => { if (c.rank !== i + 1) { if (this.t > 3) this.emit('rank', { car: c.i, was: c.rank, rank: i + 1 }); c.rank = i + 1; } });
    const people = this.cars.filter(c => !c.level), watch = people.length ? people : this.cars; if (this.mode === 'out') { if (this.cars.filter(c => !c.out).length <= 1 || people.length && people.every(c => c.out)) this.finish(); return; }
    if (watch.every(c => c.done)) this.finish(); else if (this.cars.some(c => c.done)) { this.left ??= people.length > 1 && people.some(c => c.done) ? 25 : 40; if ((this.left -= STEP) <= 0) this.finish(); }
  }
  finish() { this.over = true; this.emit('over', { order: [...this.cars].sort((a, b) => a.rank - b.rank).map(c => c.i) }); }
}
