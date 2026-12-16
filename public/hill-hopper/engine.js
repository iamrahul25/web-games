/* Hill Hopper: track, car physics and scoring. No DOM, so scripts/check-hill-hopper.mjs can drive it too.
   Metres, kilograms, seconds, y up. The car drives towards +x; angles are counter-clockwise, so a positive angle is nose up.
   The car is three rigid bodies (chassis and two wheels) held together by a small impulse solver. To add a scene or a vehicle,
   add a row to SCENES or VEHICLES; `tune` turns upgrades and the free set-up into changed numbers in a vehicle's row. */
(function (root) {
  'use strict';
  const H = 1 / 240, ITER = 12, DS = .5, X0 = -60;
  const { sin, cos, abs, min, max, floor, hypot, sqrt, PI, atan2 } = Math;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rng = (s) => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // mix: which pieces the track is built from. cap: the steepest slope (radians) at the start, and how much it grows.
  // power: how much of the engine is used (low gravity would flip the car over on full power).
  // rich: coins are worth what they would be this many metres further on in the first scene.
  const SCENES = {
    meadow: { name: 'Clover Valley', note: 'Rolling farmland. A good place to learn.', price: 0, seed: 23, gravity: 9.8, grip: 1, hardAt: 1700, cap: [.42, .5], rich: 0, fuelGap: [105, 12, 270], mix: ['roll', 'roll', 'whoops', 'climb', 'climb', 'kicker', 'kicker', 'steps', 'dip', 'flat'] },
    desert: { name: 'Copper Canyon', note: 'Tall dunes and long jumps. Sand is a little loose.', price: 3000, seed: 71, gravity: 9.8, grip: .86, hardAt: 1500, cap: [.42, .36], rich: 250, fuelGap: [110, 12, 270], mix: ['dune', 'dune', 'dune', 'roll', 'climb', 'kicker', 'kicker', 'whoops', 'dip', 'flat'] },
    snow: { name: 'Frostbite Pass', note: 'Ice and powder. Go easy on the gas or the wheels just spin.', price: 8000, seed: 112, gravity: 9.8, grip: .58, hardAt: 1500, cap: [.32, .18], rich: 500, fuelGap: [100, 10, 220], mix: ['roll', 'roll', 'climb', 'climb', 'kicker', 'steps', 'dip', 'whoops', 'flat', 'dune'] },
    moon: { name: 'Quiet Crater', note: 'A third of the gravity. Jumps go on and on.', price: 15000, seed: 9, gravity: 3.6, grip: 1.15, power: .4, hardAt: 1500, cap: [.4, .34], rich: 800, fuelGap: [100, 8, 200], mix: ['crater', 'crater', 'crater', 'roll', 'climb', 'kicker', 'whoops', 'dip', 'flat', 'dune'] },
  };

  // mounts: rear, front, where the axles sit when parked. susp: spring N/m, damper N·s/m, travel up and down. engine: Nm at the
  // wheels, share at the rear, top speeds in m/s. air: Nm the pedals give you while flying. idle and burn: fuel per second, and
  // extra on full gas. calm: how hard it may pull on its back wheel, as a share of its weight. hull: points that touch the ground. box: what picks up coins.
  const VEHICLES = {
    jeep: {
      name: 'Biscuit’s Jeep', note: 'Does everything well.', price: 0, mass: 620, inertia: 560,
      wheel: { r: .46, mass: 28, inertia: 6.5 }, mounts: [{ x: -1.2, y: -.42 }, { x: 1.3, y: -.42 }],
      susp: { k: 33000, c: 2100, bump: .24, droop: .17 }, tyre: { mu: 1.25, slide: .95, k: 120000, c: 1500 },
      engine: { torque: 2300, split: .62, top: 17.5, rev: 8, brake: 2600, coast: 70 }, air: 3000, tank: 100, idle: 1.35, burn: 1.75,
      hull: [[-1.74, -.2], [-1.7, .3], [-.95, -.33], [-.3, -.36], [.35, -.36], [.85, -.3], [1.86, -.2], [1.74, .3], [.34, .96]],
      box: [-1.75, -.85, 1.9, 1.3], head: { x: -.28, y: 1.02, r: .27 },
    },
    bike: {
      name: 'Grasshopper', note: 'Light and lively. Flips at a touch, and wheelies whether you like it or not.', price: 4000, mass: 230, inertia: 100,
      wheel: { r: .42, mass: 11, inertia: 1.7 }, mounts: [{ x: -.74, y: -.42 }, { x: .82, y: -.42 }],
      susp: { k: 14000, c: 900, bump: .27, droop: .17 }, tyre: { mu: 1.3, slide: 1, k: 60000, c: 700 },
      engine: { torque: 690, split: .85, top: 20, rev: 5, brake: 800, coast: 20, calm: .6 }, air: 640, tank: 100, idle: 1.2, burn: 1.6,
      hull: [[-1, .3], [-.55, .4], [-.28, -.4], [.25, -.4], [.5, .74], [1, .06]],
      box: [-1.1, -.84, 1.2, 1.5], head: { x: -.12, y: 1.27, r: .27 },
    },
    truck: {
      name: 'Big Tilly', note: 'Huge wheels that climb over anything. Slow to turn in the air.', price: 10000, mass: 1500, inertia: 2100,
      wheel: { r: .78, mass: 95, inertia: 38 }, mounts: [{ x: -1.35, y: -.62 }, { x: 1.35, y: -.62 }],
      susp: { k: 62000, c: 4800, bump: .42, droop: .3 }, tyre: { mu: 1.4, slide: 1.1, k: 230000, c: 3600 },
      engine: { torque: 9600, split: .5, top: 17, rev: 8, brake: 11000, coast: 260 }, air: 9200, tank: 110, idle: 1.6, burn: 2.1,
      hull: [[-1.95, -.1], [-1.9, .5], [-.6, -.32], [0, -.34], [.6, -.32], [2, -.1], [1.95, .45], [.4, 1.14]],
      box: [-2, -1.3, 2.1, 1.5], head: { x: -.3, y: 1.2, r: .27 },
    },
    racer: {
      name: 'Silver Comet', note: 'Low, stiff and very fast. Watch your belly on the crests.', price: 20000, mass: 560, inertia: 600,
      wheel: { r: .43, mass: 23, inertia: 4.8 }, mounts: [{ x: -1.22, y: -.3 }, { x: 1.36, y: -.3 }],
      susp: { k: 43000, c: 3000, bump: .19, droop: .14 }, tyre: { mu: 1.45, slide: 1.1, k: 130000, c: 1600 },
      engine: { torque: 2500, split: .56, top: 24, rev: 8, brake: 3200, coast: 70 }, air: 3300, tank: 100, idle: 1.4, burn: 2,
      hull: [[-1.8, -.02], [-1.75, .34], [-.8, -.26], [-.2, -.28], [.4, -.28], [.9, -.24], [2, -.08], [1.5, .26], [.3, .66]],
      box: [-1.85, -.73, 2.05, 1.1], head: { x: -.38, y: .78, r: .27 },
    },
  };

  // ------------------------------------------------------------------ the garage
  const LEVELS = 8, PARTS = {
    engine: { name: 'Engine', note: 'More pull and a higher top speed', base: 260 },
    susp: { name: 'Suspension', note: 'Longer travel and softer landings', base: 200 },
    tyres: { name: 'Tyres', note: 'More grip on every surface', base: 240 },
    tank: { name: 'Fuel tank', note: 'Further on one can', base: 180 },
  };
  /** What level n + 1 of a part costs. Dearer vehicles have dearer parts. */
  const cost = (id, part, n) => Math.round(PARTS[part].base * (1 + VEHICLES[id].price / 12000) * 1.5 ** n / 10) * 10;
  /** A vehicle with its upgrades (0 to 8 a part) and its free set-up: stiff and height, each from -2 to 2. */
  function tune(id, up = {}, set = {}) {
    const V = VEHICLES[id], n = (p) => up[p] || 0, s = set.stiff || 0, h = set.height || 0, size = V.wheel.r / .46, lift = h * (h < 0 ? .03 : .065) * size;
    return Object.assign({}, V, {
      id, mounts: V.mounts.map((m) => ({ x: m.x, y: m.y - lift })), tank: V.tank + 12 * n('tank'), air: V.air * (1 + .015 * n('susp')),
      susp: { k: V.susp.k * 1.24 ** s, c: V.susp.c * 1.12 ** s * (1 + .08 * n('susp')), bump: V.susp.bump * (1 + .035 * n('susp')), droop: V.susp.droop * (1 + .05 * n('susp')) },
      tyre: Object.assign({}, V.tyre, { mu: V.tyre.mu * (1 + .05 * n('tyres')), slide: V.tyre.slide * (1 + .06 * n('tyres')) }),
      engine: Object.assign({}, V.engine, { torque: V.engine.torque * (1 + .06 * n('engine')), top: V.engine.top * (1 + .035 * n('engine')) }),
    });
  }

  // ------------------------------------------------------------------ the track
  /** Built piece by piece as the car gets there. The same scene always gives the same hills. */
  class Track {
    constructor(scene) {
      this.s = scene; this.r = rng(scene.seed); this.ys = []; this.items = []; this.lips = [];
      this.y = 0; this.n = 0; this.last = ''; this.cans = 0; this.nextCan = scene.fuelGap[0]; this.nextCoins = 24;
      // a bank behind the start, then a flat yard
      const back = -X0 - 16;
      for (let x = 0; x < back; x += DS) this.ys.push(13 * (1 - x / back) ** 1.4 + (x < back - 3 ? 1.2 : 1.2 * .5 * (1 - cos(PI * (back - x) / 3))));
      while (this.end < 16) this.ys.push(0);
    }
    get end() { return X0 + (this.ys.length - 1) * DS; }
    /** Append a piece w metres long whose height above the current point is f(0..1). */
    piece(w, f) {
      const n = max(2, Math.round(w / DS)), y0 = this.y;
      for (let i = 1; i <= n; i++) {
        const x = this.end + DS, rough = clamp((x - 20) / 400, 0, 1) * .035 + .02;
        this.ys.push(y0 + f(i / n) + rough * (sin(x * 1.9) + sin(x * 3.3 + 1)) * min(1, (x - 16) / 12));
      }
      this.y = y0 + f(1);
    }
    /** Ease to a height dy, taking enough room to stay under the steepest slope allowed here. */
    ease(w, dy) { this.piece(max(w, PI / 2 * abs(dy) / this.cap), (t) => dy * (1 - cos(PI * t)) / 2); }
    ensure(x) {
      const R = this.r, u = (a, b) => a + (b - a) * R();
      while (this.end < x) {
        const at = this.end, d = clamp(at / this.s.hardAt, 0, 1);
        this.cap = this.s.cap[0] + this.s.cap[1] * d;
        const high = this.y > 16, low = this.y < -6;
        let k;
        do k = at < 60 ? 'roll' : this.s.mix[floor(R() * this.s.mix.length)]; while (k === this.last && k !== 'roll');
        this.last = k;
        if (k === 'roll') { const h = u(1, 1.9 + 2.6 * d); this.ease(u(8, 13), h); this.ease(u(8, 13), -h * (high ? 1.5 : low ? .4 : u(.7, 1.2))); }
        else if (k === 'whoops') { const n = 3 + floor(R() * 3), h = u(.45, .65 + .45 * d); for (let i = 0; i < n; i++) { this.ease(u(2.6, 3.3), h); this.ease(u(2.6, 3.3), -h); } }
        else if (k === 'climb') {
          const h = u(4, 6 + 7 * d), dir = high ? -1 : low ? 1 : R() < .68 ? 1 : -1;
          this.ease(u(12, 18), dir * h); this.ease(u(4, 7), dir * u(.1, .5));
          if (dir > 0 && R() < .75) this.ease(u(12, 18), -h * u(.6, 1));
        } else if (k === 'kicker') {
          const w = u(9, 12), h = min(u(1.8, 2.5 + 1.3 * d), w * this.cap * .5), slope = 2 * h / w;
          this.ease(4, -.3); this.piece(w, (t) => h * t * t);
          this.lips.push({ x: this.end, y: this.y, slope });
          const w2 = u(12, 17), h2 = h * u(1, 1.6); this.piece(w2, (t) => -h2 * (1 - cos(PI * t)) / 2);
        } else if (k === 'steps') { const n = 3 + floor(R() * 2), dir = high ? -1 : low ? 1 : R() < .6 ? 1 : -1, h = u(.9, 1.2 + .9 * d); for (let i = 0; i < n; i++) { this.ease(3, dir * h); this.ease(u(2.5, 4), dir * .08); } }
        else if (k === 'dip') { const h = u(2, 3 + 3 * d); this.ease(u(6, 9), -h); this.ease(u(6, 9), h * u(.8, 1.2)); }
        else if (k === 'dune') { const h = u(2.4, 3.6 + 2.6 * d) * (high ? .7 : 1); this.ease(u(13, 18), h); this.ease(u(7, 9), -h * (low ? .6 : u(.8, 1.15))); }
        else if (k === 'crater') { const h = u(2, 3 + 2 * d), lip = u(.6, 1.1); this.ease(u(4, 5), lip); this.ease(u(6, 8), -h); this.piece(u(2, 5), () => 0); this.ease(u(6, 8), h * u(.9, 1.1)); this.ease(u(4, 5), -lip * .9); }
        else this.piece(u(5, 9), () => 0);
        this.stock();
      }
    }
    /** Put coins and fuel on the ground that has just been made. */
    stock() {
      const R = this.r, end = this.end - 14;
      while (this.lips.length && this.lips[0].x < end) {
        const l = this.lips.shift(), v = 12.5, vx = v / hypot(1, l.slope), vy = vx * l.slope;
        for (let i = 0; i < 5; i++) { const t = .16 + i * .15, x = l.x + vx * t; this.items.push({ k: 'coin', v: this.worth(x) , x, y: max(l.y + .75 + vy * t - this.s.gravity / 2 * t * t, this.h(x) + .8) }); }
        this.nextCoins = max(this.nextCoins, l.x + 26);
      }
      while (this.nextCoins < end) {
        const x0 = this.nextCoins;
        if (this.lips.length && this.lips[0].x < x0 + 12) { this.nextCoins = this.lips[0].x + 26; continue; }
        const n = 4 + floor(R() * 5);
        for (let i = 0; i < n; i++) { const x = x0 + i * 1.15; this.items.push({ k: 'coin', v: this.worth(x0), x, y: this.h(x) + .62 }); }
        if (R() < .13) { const x = x0 + n * 1.15 + 1.2; this.items.push({ k: 'gem', v: 1, x, y: this.h(x) + 2.1 }); }
        this.nextCoins = x0 + n * 1.15 + 14 + R() * 24;
      }
      while (this.nextCan < end) {
        const x = this.nextCan, [a, b, c] = this.s.fuelGap;
        this.items.push({ k: 'fuel', v: 0, x, y: this.h(x) + .72 });
        this.items = this.items.filter((o) => o.k === 'fuel' || abs(o.x - x) > 1.2);
        this.nextCan += min(c, a + b * ++this.cans);
      }
      this.items.sort((p, q) => p.x - q.x);
    }
    worth(x) { const r = this.r(); x += this.s.rich; return x < 150 ? 5 : x < 500 ? (r < .3 ? 25 : 5) : x < 1200 ? (r < .12 ? 100 : 25) : r < .06 ? 500 : 100; }
    h(x) { const f = (x - X0) / DS, i = clamp(floor(f), 0, this.ys.length - 2), t = clamp(f - i, 0, 1); return this.ys[i] + (this.ys[i + 1] - this.ys[i]) * t; }
    slope(x, d = DS) { return atan2(this.h(x + d) - this.h(x - d), 2 * d); }
  }

  // ------------------------------------------------------------------ the world
  class World {
    constructor(o = {}) {
      this.scene = SCENES[o.scene || 'meadow']; this.veh = o.vehicle && typeof o.vehicle === 'object' ? o.vehicle : VEHICLES[o.vehicle || 'jeep'];
      this.track = new Track(this.scene); this.track.ensure(90);
      const V = this.veh, body = (m, i) => ({ x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, im: 1 / m, ii: 1 / i, px: 0, py: 0, pa: 0 });
      this.car = body(V.mass, V.inertia); this.car.y = V.wheel.r - V.mounts[0].y;
      this.wheels = V.mounts.map((m) => Object.assign(body(V.wheel.mass, V.wheel.inertia), { m, x: m.x, y: V.wheel.r, jp: 0, js: 0, s: 0, con: [], load: 0, slip: 0, ground: true, squash: 0, nx: 0, ny: 1 }));
      this.refit(V);
      this.gas = 0; this.brake = 0; this.fuel = V.tank; this.coins = 0; this.gems = 0; this.dist = 0; this.time = 0;
      this.rpm = .16; this.events = []; this.over = ''; this.acc = 0; this.air = 0; this.spin = 0; this.flips = 0; this.still = 0; this.wheelie = 0; this.mile = 0;
      this.stats = { air: 0, flips: 0, top: 0, bonus: 0 }; this.snap();
    }
    /** Use another set-up of the same vehicle. Each spring is set to carry its share of the weight when parked. */
    refit(V) { this.veh = V; const base = V.mounts[1].x - V.mounts[0].x; this.wheels.forEach((w, i) => { w.m = V.mounts[i]; w.free = -V.mass * this.scene.gravity * abs(V.mounts[1 - i].x) / base / V.susp.k; }); }
    emit(t, o) { this.events.push(Object.assign({ t }, o)); }
    snap() { for (const b of [this.car, ...this.wheels]) { b.px = b.x; b.py = b.y; b.pa = b.a; } }
    /** Advance by dt seconds. Leaves `alpha` for drawing between two steps. */
    step(dt) { this.acc = min(this.acc + dt, .1); while (this.acc >= H) { this.acc -= H; this.snap(); this.tick(); } this.alpha = this.acc / H; }
    get speed() { const c = this.car; return c.vx * cos(c.a) + c.vy * sin(c.a); }
    local(x, y) { const c = this.car, dx = x - c.x, dy = y - c.y, C = cos(c.a), S = sin(c.a); return [dx * C + dy * S, dy * C - dx * S]; }
    point(x, y) { const c = this.car, C = cos(c.a), S = sin(c.a); return [c.x + x * C - y * S, c.y + x * S + y * C]; }

    tick() {
      const V = this.veh, E = V.engine, g = this.scene.gravity, c = this.car, T = this.track, R = V.wheel.r, [rear, front] = this.wheels;
      this.time += H; T.ensure(c.x + 90);
      const dead = this.over === 'crash', dry = this.fuel <= 0;
      const gas = dead || dry ? 0 : this.gas, brake = dead ? 0 : this.brake;
      const flying = !rear.ground && !front.ground, v = this.speed;

      // ---- forces
      for (const b of [c, rear, front]) b.vy -= g * H;
      const drag = 1 - (.0016 * hypot(c.vx, c.vy) + .004) * H; c.vx *= drag; c.vy *= drag;
      // Braking to a stop and then holding the pedal backs up, as in any hill climber.
      const braking = brake > 0 && (v > .6 || dry || flying), top = E.top / R, back = E.rev / R;
      let spinMax = 0; const pull = min(E.torque * (this.scene.power || 1), (V.mass + 2 * V.wheel.mass) * g * R * (E.calm && rear.ground && !front.ground ? E.calm + max(0, -rear.nx) : 9));
      this.wheels.forEach((w, i) => {
        const share = i ? 1 - E.split : E.split, fwd = c.w - w.w;           // how fast the axle turns forwards
        let q = 0;
        if (gas > 0 && !brake) { const u = fwd / top; q = -gas * pull * share * (u < .4 ? 1 : max(0, 1 - ((u - .4) / .6) ** 2)); }
        else if (brake > 0 && !braking && !dry) q = brake * pull * .5 * max(0, min(1, (1 + fwd / back) * 3));
        w.w += q * w.ii * H; c.w -= q * c.ii * H;
        // in the wheel's own brake the pads, off the gas only the engine drags
        w.hold = (braking ? E.brake * brake * (i ? .56 : .44) : gas ? 0 : dead || dry ? 25 : E.coast * (v < .6 && !brake ? 4 : 1) * .5) * H; w.jb = 0;
        spinMax = max(spinMax, abs(fwd));
      });
      // the pedals also turn the car in the air: gas lifts the nose, brake drops it
      const lift = flying ? 1 : rear.ground !== front.ground ? .3 * g / 9.8 * (g < 9 ? .3 : 1) : 0;
      if (lift && !dead) { const q = (gas && !brake ? gas : 0) - brake; c.w += q * V.air * lift * c.ii * H * (q * c.w > 0 ? max(0, 1 - abs(c.w) / 5.6) : 1.35); if (!q && flying) c.w *= 1 - .7 * H; }

      // ---- contacts
      const cons = [];
      for (const w of this.wheels) {
        w.con.length = 0;
        const i0 = floor((w.x - R - X0) / DS), i1 = floor((w.x + R - X0) / DS), under = w.y < T.h(w.x);
        for (let i = max(0, i0); i <= i1; i++) {
          const ax = X0 + i * DS, ay = T.ys[i], ex = DS, ey = T.ys[i + 1] - ay;
          const t = clamp(((w.x - ax) * ex + (w.y - ay) * ey) / (ex * ex + ey * ey), 0, 1), px = ax + ex * t, py = ay + ey * t;
          let nx = w.x - px, ny = w.y - py, d = hypot(nx, ny);
          if (under || d < 1e-4) { const l = hypot(ex, ey); nx = -ey / l; ny = ex / l; d = -d; } else { nx /= d; ny /= d; }
          if (d < R) w.con.push({ nx, ny, pen: R - d });
        }
        w.con.sort((a, b) => b.pen - a.pen);
        const a = w.con[0], b = a && w.con.find((k) => k.nx * a.nx + k.ny * a.ny < .97);
        w.con = a ? b ? [a, b] : [a] : [];
        w.ground = !!a; w.squash = a ? a.pen : 0; if (a) { w.nx = a.nx; w.ny = a.ny; }
        for (const k of w.con) {
          const K = V.tyre.k * (1 + (max(0, k.pen - .05) / .05) ** 2), C = V.tyre.c;
          k.g = 1 / (H * (C + H * K)); k.bias = -k.pen * H * K * k.g; k.mn = 1 / (w.im + k.g); k.rr = R - k.pen; k.mt = 1 / (w.im + w.ii * k.rr * k.rr); k.jn = k.jt = 0;
          const slip = w.vx * k.ny - w.vy * k.nx + w.w * k.rr; k.mu = (abs(slip) > 2.2 ? V.tyre.slide : V.tyre.mu) * this.scene.grip; w.slip = slip;
        }
      }
      for (const p of V.hull) {
        const [x, y] = this.point(p[0], p[1]), hy = T.h(x); if (y >= hy) continue;
        const i = clamp(floor((x - X0) / DS), 0, T.ys.length - 2), ey = T.ys[i + 1] - T.ys[i], l = hypot(DS, ey), nx = -ey / l, ny = DS / l, rx = x - c.x, ry = y - c.y;
        const rn = rx * ny - ry * nx, rt = rx * -nx - ry * ny, pen = (hy - y) * ny, vn = (c.vx - c.w * ry) * nx + (c.vy + c.w * rx) * ny;
        cons.push({ nx, ny, rx, ry, rn, rt, mn: 1 / (c.im + c.ii * rn * rn), mt: 1 / (c.im + c.ii * rt * rt), bias: min(2.5, .12 / H * max(0, pen - .01)) + (vn < -2 ? -vn * .12 : 0), jn: 0, jt: 0, vn });
      }

      // ---- joints: the wheel slides up and down the chassis on its spring
      const ux = -sin(c.a), uy = cos(c.a), fx = uy, fy = -ux, S = V.susp;
      for (const w of this.wheels) {
        const dx = w.x - c.x, dy = w.y - c.y; w.du = dx * ux + dy * uy; w.df = dx * fx + dy * fy; w.s = w.du - w.m.y;
        w.mp = 1 / (w.im + c.im + w.du * w.du * c.ii); w.bp = .2 / H * (w.df - w.m.x);
        const K = w.im + c.im + w.df * w.df * c.ii; w.ml = 1 / K;
        w.sg = 1 / (H * (S.c + H * S.k)); w.sb = (w.s - w.free) * H * S.k * w.sg; w.ms = 1 / (K + w.sg); w.jl = 0;
        this.push(w, w.jp, fx, fy, w.du); this.push(w, w.js, ux, uy, -w.df);
      }
      for (let it = 0; it < ITER; it++) {
        for (const w of this.wheels) {
          if (w.hold) { const j0 = w.jb, K = 1 / (w.ii + c.ii); w.jb = clamp(j0 - (w.w - c.w) * K, -w.hold, w.hold); w.w += (w.jb - j0) * w.ii; c.w -= (w.jb - j0) * c.ii; }
          let j = -w.ms * ((w.vx - c.vx) * ux + (w.vy - c.vy) * uy - c.w * w.df + w.sb + w.sg * w.js); w.js += j; this.push(w, j, ux, uy, -w.df);
          const over = w.s > S.bump ? w.s - S.bump : w.s < -S.droop ? w.s + S.droop : 0;
          if (over) { const j0 = w.jl; j = -w.ml * ((w.vx - c.vx) * ux + (w.vy - c.vy) * uy - c.w * w.df + over * .1 / H); w.jl = over > 0 ? min(0, j0 + j) : max(0, j0 + j); this.push(w, w.jl - j0, ux, uy, -w.df); }
          j = -w.mp * ((w.vx - c.vx) * fx + (w.vy - c.vy) * fy + c.w * w.du + w.bp); w.jp += j; this.push(w, j, fx, fy, w.du);
          for (const k of w.con) {
            const n0 = k.jn; k.jn = max(0, n0 - k.mn * (w.vx * k.nx + w.vy * k.ny + k.bias + k.g * n0)); const n = k.jn - n0; w.vx += n * w.im * k.nx; w.vy += n * w.im * k.ny;
            // along the ground: t = (ny, -nx), and the tread adds its own spin
            const tx = k.ny, ty = -k.nx, t0 = k.jt, m = k.mu * k.jn; k.jt = clamp(t0 - k.mt * (w.vx * tx + w.vy * ty + w.w * k.rr), -m, m); const f = k.jt - t0;
            w.vx += f * w.im * tx; w.vy += f * w.im * ty; w.w += f * w.ii * k.rr;
          }
        }
        for (const k of cons) {
          let vx = c.vx - c.w * k.ry, vy = c.vy + c.w * k.rx; const n0 = k.jn; k.jn = max(0, n0 - k.mn * (vx * k.nx + vy * k.ny - k.bias)); this.hit(k, k.jn - n0, k.nx, k.ny, k.rn);
          vx = c.vx - c.w * k.ry; vy = c.vy + c.w * k.rx; const t0 = k.jt, m = .38 * k.jn; k.jt = clamp(t0 - k.mt * (vx * k.ny - vy * k.nx), -m, m); this.hit(k, k.jt - t0, k.ny, -k.nx, k.rt);
        }
      }
      for (const b of [c, rear, front]) { b.x += b.vx * H; b.y += b.vy * H; b.a += b.w * H; }
      for (const w of this.wheels) w.load = w.con.reduce((s, k) => s + k.jn, 0) / H;
      for (const k of cons) if (k.vn < -1.5) { const [x, y] = [c.x + k.rx, c.y + k.ry]; this.emit('scrape', { x, y, v: -k.vn }); break; }
      this.belly = cons.length;

      // ---- engine note and fuel
      const want = dead || dry ? 0 : .16 + .84 * clamp(spinMax / top * .86 + (gas || (brake && !braking) ? .14 : 0), 0, 1);
      this.rpm += (want - this.rpm) * (1 - Math.exp(-H * (want > this.rpm ? 9 : 5)));
      if (!this.over && !this.parked) { this.fuel = max(0, this.fuel - (V.idle + V.burn * max(gas, braking ? 0 : brake * .6)) * H); }
      this.score(flying, v, dry);
    }
    push(w, j, x, y, arm) { const c = this.car; w.vx += j * w.im * x; w.vy += j * w.im * y; c.vx -= j * c.im * x; c.vy -= j * c.im * y; c.w += j * c.ii * arm; }
    hit(k, j, x, y, arm) { const c = this.car; c.vx += j * c.im * x; c.vy += j * c.im * y; c.w += j * c.ii * arm; }

    score(flying, v, dry) {
      const c = this.car, V = this.veh, T = this.track, [rear, front] = this.wheels;
      if (this.over) return;
      this.dist = max(this.dist, c.x); this.stats.top = max(this.stats.top, v);
      // flight, flips and landings
      if (flying && !this.belly) {
        this.air += H; this.spin += c.w * H; this.fall = min(this.fall || 0, c.vy);
        const n = floor((abs(this.spin) + .9) / (2 * PI));
        if (n > this.flips) { this.flips = n; this.stats.flips++; this.bonus(this.spin > 0 ? 'Backflip' : 'Front flip', 250 * n, 'flip'); }
      } else if (this.air) {
        const a = this.air; if (a > .12) this.emit('land', { v: -(this.fall || 0), air: a, w: rear.ground ? rear : front });
        this.stats.air = max(this.stats.air, a);
        if (a >= .9) this.bonus('Air time', floor(a / .3) * 10, 'air', a);
        this.air = this.spin = this.flips = this.fall = 0;
      }
      // riding on the back wheel
      if (rear.ground && !front.ground && v > 3 && c.a - T.slope(rear.x, 1) > .22) { this.wheelie += H; } else { if (this.wheelie > 1.1 && front.ground) this.bonus('Wheelie', floor(this.wheelie * 5) * 10, 'wheelie', this.wheelie); if (front.ground || flying) this.wheelie = 0; }
      // pickups
      const [bx0, by0, bx1, by1] = V.box;
      for (const o of T.items) {
        if (o.got || o.x < c.x - 5) continue; if (o.x > c.x + 5) break;
        const [x, y] = this.local(o.x, o.y), r = o.k === 'fuel' ? .5 : .42;
        if (x < bx0 - r || x > bx1 + r || y < by0 - r || y > by1 + r) continue;
        o.got = this.time;
        if (o.k === 'coin') this.coins += o.v; else if (o.k === 'gem') this.gems++; else this.fuel = V.tank;
        this.emit(o.k, { x: o.x, y: o.y, v: o.v });
      }
      const m = floor(this.dist / 250); if (m > this.mile) { this.mile = m; this.bonus(m * 250 + ' metres', 100 * m, 'mile'); }
      // the two ways a run ends, and a way out for a car lying on its side
      const [hx, hy] = this.point(V.head.x, V.head.y); let d = hy - T.h(hx);
      for (let x = -V.head.r; x <= V.head.r; x += V.head.r / 2) d = min(d, (hy - T.h(hx + x)) - sqrt(max(0, V.head.r ** 2 - x * x)));
      this.still = hypot(c.vx, c.vy) < .35 ? this.still + H : 0;
      if (d < -.02 || (this.still > 2.5 && cos(c.a) < .3)) { this.over = 'crash'; this.emit('crash', { x: hx, y: hy, v: hypot(c.vx, c.vy) }); }
      else if (dry && this.still > 1.1) { this.over = 'fuel'; this.emit('empty', {}); }
    }
    bonus(name, v, kind, n) { this.coins += v; this.stats.bonus += v; this.emit('bonus', { name, v, kind, n }); }
  }

  /** A steady driver for the check script and the title screen: gas, unless the car is about to tip over. */
  function autopilot(w, skill = 1) {
    const c = w.car, T = w.track, [r, f] = w.wheels; let gas = 1, brake = 0;
    if (!r.ground && !f.ground) {
      const t = .35, want = T.slope(c.x + c.vx * t, 1.5), e = c.a + c.w * .38 - want; gas = e < -.14 ? 1 : 0; brake = e > .14 ? 1 : 0;
    } else {
      const e = c.a + c.w * .3 - T.slope(c.x + 1, 1.5);
      if (e > .5 * skill) gas = 0; if (e > .85 * skill) brake = 1;
      const v = w.speed, ahead = T.slope(c.x + max(3, v * .6), 1.5) - T.slope(c.x, 1.5); if (ahead < -.45 && v > 12) gas = 0;
    }
    // stuck on a hill: roll back for a run-up
    if (c.x > (w.pilotX || 0) + 1) { w.pilotX = c.x; w.pilotT = w.time; }
    const t = (w.time - (w.pilotT || 0)) % 9; if (t > 5 && t < 7.5 && !w.parked) { gas = 0; brake = c.a - T.slope(c.x) < -.5 ? 0 : 1; }
    w.gas = brake ? 0 : gas; w.brake = brake;
  }

  root.Hill = { World, Track, SCENES, VEHICLES, PARTS, LEVELS, cost, tune, autopilot, DS, X0, H };
})(typeof globalThis !== 'undefined' ? globalThis : window);
