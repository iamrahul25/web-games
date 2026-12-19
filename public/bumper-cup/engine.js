/* Bumper Cup: arenas, car and ball physics, match rules and bots. No DOM, so scripts/check-bumper-cup.mjs can play matches headlessly.
   Units: a car is 116 long, y points down. Cars drive on one closed loop (floor, right wall, ceiling, left wall); the ball has the same
   room plus the two goals, which only it can enter. window.BC, or module.exports. */
(function (root, make) { const E = make(); if (typeof module === 'object' && module.exports) module.exports = E; else root.BC = E; })(typeof self !== 'undefined' ? self : this, () => {
  'use strict';
  const { abs, min, max, hypot, sign, sin, cos, atan2, sqrt, PI, floor } = Math;
  const TAU = PI * 2, STEP = 1 / 120;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const wrap = (a) => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };

  // ---------- numbers ----------
  const BALL = 64, CAR_L = 58, CAR_H = 24, RIDE = 27;        // ball radius, half a car, its middle above the road
  const RB = 240, RT = 270, GH = 360, GD = 230, SILL = 70;              // lower and upper corners, goal height, depth and its step above the ground
  const DRIVE = 900, TOP = 1520, SONIC = 1290, GRAV = 1500, BALL_MAX = 2500;
  const JUMP = 560, FLIP = 720, TANK = 100;

  /* An arena: size, how the ground runs (height above the goal line at u = 0..1 between the goals), and what is odd about it. */
  const bump = (u, c, w) => { const d = abs(u - c) / w; return d >= 1 ? 0 : .5 + .5 * cos(d * PI); };
  const ARENAS = {
    pier: { name: 'Pier Nine', w: 3300, h: 1180, ground: () => 0, note: 'Flat boards, true bounces.' },
    canyon: { name: 'Copper Canyon', w: 3600, h: 1150, ground: (u) => -210 * bump(u, .5, .36), note: 'The ball rolls back to the middle.' },
    frost: { name: 'Frost Fair', w: 3400, h: 1240, ground: (u) => 150 * bump(u, .5, .25), grip: .42, note: 'A hill in the middle, and no grip.' },
    moon: { name: 'Moon Park', w: 3600, h: 1420, ground: (u) => -80 * bump(u, .27, .12) - 80 * bump(u, .73, .12), grav: .52, note: 'Half the gravity. Twice the air time.' },
  };

  /** The rail the cars drive on, sampled every ~20 units: points, tangents, inward normals, curvature (positive where it bulges inwards). */
  function buildArena(id) {
    const A = ARENAS[id], W = A.w, H = A.h;
    const groundY = (x) => H - A.ground(clamp(x / W, 0, 1));
    const raw = [];
    const arc = (cx, cy, r, a0, a1) => { const n = Math.ceil(abs(a1 - a0) * r / 12); for (let i = 1; i <= n; i++) { const a = lerp(a0, a1, i / n); raw.push([cx + cos(a) * r, cy + sin(a) * r]); } };
    for (let x = RB; x < W - RB; x += 12) raw.push([x, groundY(x)]);
    raw.push([W - RB, H]);
    arc(W - RB, H - RB, RB, PI / 2, 0); raw.push([W, RT]);
    arc(W - RT, RT, RT, 0, -PI / 2); raw.push([RT, 0]);
    arc(RT, RT, RT, -PI / 2, -PI); raw.push([0, H - RB]);
    arc(RB, H - RB, RB, PI, PI / 2);
    const cum = [0]; for (let i = 1; i <= raw.length; i++) { const p = raw[i - 1], q = raw[i % raw.length]; cum.push(cum[i - 1] + hypot(q[0] - p[0], q[1] - p[1])); }
    const L = cum[raw.length], N = Math.round(L / 20), ds = L / N, X = new Float64Array(N), Y = new Float64Array(N);
    for (let i = 0, j = 0; i < N; i++) { const s = i * ds; while (cum[j + 1] < s) j++; const t = (s - cum[j]) / (cum[j + 1] - cum[j] || 1), p = raw[j], q = raw[(j + 1) % raw.length]; X[i] = lerp(p[0], q[0], t); Y[i] = lerp(p[1], q[1], t); }
    const TX = new Float64Array(N), TY = new Float64Array(N), K = new Float64Array(N);
    for (let i = 0; i < N; i++) { const a = (i + N - 1) % N, b = (i + 1) % N, l = hypot(X[b] - X[a], Y[b] - Y[a]); TX[i] = (X[b] - X[a]) / l; TY[i] = (Y[b] - Y[a]) / l; }
    for (let i = 0; i < N; i++) { const a = (i + N - 2) % N, b = (i + 2) % N; K[i] = wrap(atan2(TY[b], TX[b]) - atan2(TY[a], TX[a])) / (4 * ds); }
    const at = (s) => {
      s = ((s % L) + L) % L; const f = s / ds, i = floor(f) % N, j = (i + 1) % N, t = f - floor(f);
      let tx = lerp(TX[i], TX[j], t), ty = lerp(TY[i], TY[j], t); const l = hypot(tx, ty); tx /= l; ty /= l;
      return { x: lerp(X[i], X[j], t), y: lerp(Y[i], Y[j], t), tx, ty, nx: ty, ny: -tx, k: K[i] };
    };
    // the nearest sample, from a table of 40-unit squares and a short search around it
    const CW = Math.ceil(W / 40) + 2, CH = Math.ceil(H / 40) + 8, grid = new Int16Array(CW * CH).fill(-1);
    const full = (x, y) => { let bi = 0, bd = 1e18; for (let i = 0; i < N; i++) { const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (d < bd) { bd = d; bi = i; } } return bi; };
    const near = (x, y) => {
      const k = clamp(floor(x / 40) + 1, 0, CW - 1) + clamp(floor(y / 40) + 1, 0, CH - 1) * CW; if (grid[k] < 0) grid[k] = full(x, y);
      let bi = grid[k], bd = (X[bi] - x) ** 2 + (Y[bi] - y) ** 2;
      for (const step of [1, -1]) for (let i = bi, n = 0, miss = 0; n < 24 && miss < 4; n++) { i = (i + step + N) % N; const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (d < bd) { bd = d; bi = i; miss = 0; } else miss++; }
      return (((bi * ds + (x - X[bi]) * TX[bi] + (y - Y[bi]) * TY[bi]) % L) + L) % L;
    };
    /* boost: small pads on the road, and two big bulbs high on the walls for those who climb */
    const pads = [], put = (s, big) => { const p = at(s), o = big ? 60 : 34; pads.push({ s, x: p.x + p.nx * o, y: p.y + p.ny * o, nx: p.nx, ny: p.ny, big, wait: 0 }); };
    for (const u of [.17, .34, .66, .83]) put(near(W * u, groundY(W * u)), false);
    for (const u of [.36, .64]) put(near(W * u, 0), false);
    put(near(W, H * .36), true); put(near(0, H * .36), true);
    return { id, ...A, W, H, L, N, ds, X, Y, TX, TY, at, near, groundY, pads, grip: A.grip ?? 1, gm: A.grav ?? 1 };
  }

  // ---------- one ball step, shared by the match and the look-ahead ----------
  /** Moves the ball and bounces it off the room. `hit(kind, speed, x, y, nx, ny)` is told about knocks. */
  function moveBall(b, A, dt, hit) {
    const { W, H } = A;
    b.vy += 1080 * A.gm * dt;
    const drag = 1 - .16 * dt; b.vx *= drag; b.vy *= drag;
    const sp = hypot(b.vx, b.vy); if (sp > BALL_MAX) { b.vx *= BALL_MAX / sp; b.vy *= BALL_MAX / sp; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.w * dt; b.floor = false;
    const knock = (nx, ny, depth, e, kind, px, py) => {
      b.x += nx * depth; b.y += ny * depth;
      const vn = b.vx * nx + b.vy * ny; if (vn >= 0) return;
      const keep = -vn < 70 ? 0 : e, tx = -ny, ty = nx; let vt = b.vx * tx + b.vy * ty;
      vt *=  kind === 'ground' ? 1 - .45 * dt - (keep ? .04 : 0) : .985;
      b.vx = tx * vt - nx * vn * keep; b.vy = ty * vt - ny * vn * keep; b.w = vt / BALL;
      if (hit && -vn > 90) hit(kind, -vn, px, py, nx, ny);
    };
    const g = A.groundY(b.x);
    if (b.y + BALL > g) {
      const slope = (A.groundY(b.x + 6) - A.groundY(b.x - 6)) / 12, l = hypot(1, slope), nx = slope / l, ny = -1 / l;
      const depth = (b.y + BALL * l - g) / l; if (depth > 0) { b.floor = true; knock(nx, ny, depth, .66, 'ground', b.x - nx * BALL, b.y - ny * BALL); }
    }
    const bar = H - GH;
    for (const side of [0, 1]) {                       // the same sums for both ends: u runs inwards from the wall
      const dir = side ? -1 : 1, u = side ? W - b.x : b.x;
      if (u > RT + 5) continue;
      if (b.y < RT && u < RT) { const dx = u - RT, dy = b.y - RT, d = hypot(dx, dy); if (d > RT - BALL) knock(-dx / d * dir, -dy / d, d - (RT - BALL), .76, 'wall', b.x + dx / d * dir * BALL, b.y + dy / d * BALL); }
      else if (u >= 0 && b.y >= H - SILL) { if (u < BALL) knock(dir, 0, BALL - u, .7, 'wall', side ? W : 0, b.y); }      // the board under the goal
      else if (b.y <= bar && u >= -BALL) { if (u < BALL) knock(dir, 0, BALL - u, .76, 'wall', side ? W : 0, b.y); }
      else {
        if (u < 0) { if (b.y + BALL > H - SILL) knock(0, -1, b.y + BALL - H + SILL, .4, 'net', b.x, H - SILL); if (b.y - BALL < bar) knock(0, 1, bar - b.y + BALL, .4, 'net', b.x, bar); if (u < BALL - GD) knock(dir, 0, BALL - GD - u, .25, 'net', side ? W + GD : -GD, b.y); }
        if (u >= 0) for (const py of [bar, H - SILL]) { const dy = b.y - py, d = hypot(u, dy); if (d < BALL) knock(u / d * dir, dy / d, BALL - d, py === bar ? .8 : .55, 'post', side ? W : 0, py); }
      }
    }
    if (b.y - BALL < 0) knock(0, 1, BALL - b.y, .72, 'wall', b.x, 0);
  }

  // ---------- a match ----------
  let uid = 0;
  class Match {
    /** cars: [{ team: 0|1, bot: null | 0..1 (how good), ... }]; secs: length; first: goals that win it at once (0: none) */
    constructor({ arena = 'pier', cars = [{ team: 0, bot: null }, { team: 1, bot: .4 }], secs = 120, first = 5, seed = 1, endless = false } = {}) {
      this.A = buildArena(arena); this.seed = seed >>> 0 || 1; this.secs = secs; this.first = endless ? 0 : first; this.endless = endless;
      this.left = secs; this.score = [0, 0]; this.over = false; this.golden = false; this.state = 'count'; this.t = 0; this.clock = 0; this.ev = [];
      this.ball = { x: 0, y: 0, vx: 0, vy: 0, w: 0, rot: 0, fire: 0, last: null, floor: true };
      this.cars = cars.map((c, i) => Object.assign({
        id: ++uid, i, team: c.team, bot: c.bot == null ? null : { sk: c.bot, t: 0, plan: null, flipAt: 0, hold: 0 }, aid: c.bot == null,
        in: { x: 0, y: 0, jump: false, boost: false, jp: 0 }, seen: 0, hype: 0, stat: { goals: 0, shots: 0, saves: 0, demos: 0, touches: 0 },
      }, c.info || {}));
      this.kickoff();
    }
    rnd() { let t = this.seed += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    say(t, o) { this.ev.push(Object.assign({ t }, o)); }

    kickoff() {
      const { W, A } = { W: this.A.W, A: this.A }, b = this.ball;
      b.x = W / 2; b.y = A.groundY(W / 2) - BALL - 1; b.vx = b.vy = b.w = 0; b.fire = 0; b.last = null; b.prev = null;
      const n = [0, 0];
      for (const c of this.cars) { const k = n[c.team]++; this.place(c, (c.team ? W - 1 : 1) + (c.team ? -1 : 1) * (k ? 300 : 560)); c.boost = max(c.boost || 0, 40); }
      for (const p of A.pads) p.wait = 0;
      this.state = 'count'; this.t = 3; this.path_ = null; this.said = 4;
    }
    place(c, x) {
      const A = this.A, s = A.near(x, A.groundY(x)), p = A.at(s);
      Object.assign(c, { on: true, s, vs: 0, x: p.x + p.nx * RIDE, y: p.y + p.ny * RIDE, vx: 0, vy: 0, a: atan2(p.ty, p.tx), av: 0, f: c.team ? -1 : 1, spin: 0, spun: 0, jumps: 0, up: 0, air: 0, out: 0, sonic: false, latch: 0, lx: 0, ly: 0, cool: 0, skid: 0, boosting: false, drive: 0 });
      if (c.boost == null) c.boost = 40;
    }

    step(dt = STEP) {
      this.clock += dt;
      if (this.state === 'count') {
        this.t -= dt; const n = Math.ceil(this.t); if (n < this.said) { this.said = n; this.say(n > 0 ? 'count' : 'go', { n }); }
        if (this.t <= 0) { this.state = 'play'; const b = this.ball; b.vy = -(1040 + this.rnd() * 160) * sqrt(this.A.gm); b.vx = (this.rnd() - .5) * 120; b.w = (this.rnd() - .5) * 8; b.floor = false; this.say('toss', { x: b.x, y: b.y + BALL }); }   // a spring in the middle throws it up
        for (const c of this.cars) { c.seen = c.in.jp; if (c.bot) c.in.jump = false; }
        return;
      }
      if (this.state === 'over') return;
      if (this.state === 'play' && !this.endless) {
        const was = this.left; if (!this.golden) this.left = max(0, this.left - dt);
        if (was > 10 && this.left <= 10) this.say('last10'); else if (this.left <= 10 && this.left > 0 && Math.ceil(was) !== Math.ceil(this.left)) this.say('tick', { n: Math.ceil(this.left) });
      }
      const b = this.ball; this.path_ = this.path_ && this.clock - this.path_.at < .09 ? this.path_ : null;
      if (b.fire > 0) b.fire = max(0, b.fire - dt);
      for (const c of this.cars) if (c.bot && !c.out) this.think(c, dt);
      for (const c of this.cars) this.moveCar(c, dt);
      for (const c of this.cars) if (!c.out) this.touch(c, dt);
      moveBall(b, this.A, dt, (kind, v, x, y, nx, ny) => this.say(kind === 'post' ? 'post' : 'bounce', { kind, v, x, y, nx, ny }));
      for (let i = 0; i < this.cars.length; i++) for (let j = i + 1; j < this.cars.length; j++) this.crash(this.cars[i], this.cars[j]);
      for (const p of this.A.pads) if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) { p.wait = 0; this.say('padup', { p }); } }
      if (this.state === 'play') {
        const side = b.x < -BALL * .55 ? 1 : b.x > this.A.W + BALL * .55 ? 0 : -1;
        if (side >= 0) return this.goal(side);
        // after the last second the ball stays live until it comes down
        if (!this.endless && !this.golden && this.left <= 0 && b.floor) this.finish();
      } else if (this.state === 'goal') { this.t -= dt; if (this.t <= 0) { if (this.golden || (this.first && max(...this.score) >= this.first) || (this.left <= 0 && !this.endless)) this.finish(); else this.kickoff(); } }
    }
    goal(team) {
      const b = this.ball; this.score[team]++;
      let c = b.last, own = false; if (c && c.team !== team) { own = true; c = b.prev && b.prev.team === team ? b.prev : null; }
      if (c) { c.stat.goals++; c.hype = min(100, c.hype + 15); }
      for (const o of this.cars) if (o.team !== team) o.hype = min(100, o.hype + 20);
      const v = hypot(b.vx, b.vy); this.say('goal', { team, car: c, own: own && !c, x: b.x, y: b.y, v, fire: b.fire > 0, far: c ? abs(b.hitX - (team ? 0 : this.A.W)) : 0, airborne: c ? b.hitH > 260 : false });
      this.state = 'goal'; this.t = 1.5;
      for (const o of this.cars) if (!o.out) { const dx = o.x - b.x, dy = o.y - 60 - b.y, d = hypot(dx, dy); if (d < 900) { const k = (1 - d / 900) * 1300; this.leave(o); o.vx += dx / d * k; o.vy += dy / d * k - 200; o.av += (this.rnd() - .5) * 12; } }
    }
    finish() {
      if (this.score[0] === this.score[1]) { this.golden = true; for (const c of this.cars) c.boost = max(c.boost, 60); this.left = 0; this.say('golden'); this.kickoff(); return; }
      this.state = 'over'; this.over = true; this.say('end', { win: this.score[0] > this.score[1] ? 0 : 1 });
    }

    // ---------- cars ----------
    leave(c) { if (c.on) { c.on = false; c.jumps = 1; c.air = 0; c.latch = 0; } }
    moveCar(c, dt) {
      const A = this.A, I = c.in;
      if (c.out > 0) { c.out -= dt; if (c.out <= 0) { c.boost = 34; this.place(c, c.team ? A.W - 330 : 330); this.say('spawn', { c }); } c.seen = I.jp; return; }
      c.cool = max(0, c.cool - dt); c.hype = min(100, c.hype + .8 * dt);
      const pressed = I.jp !== c.seen; c.seen = I.jp;
      const G = GRAV * A.gm, wants = I.boost && c.boost > 0;
      if (wants && !c.boosting) this.say('boost', { c }); c.boosting = wants;
      if (wants) c.boost = max(0, c.boost - 33 * dt); else c.boost = min(TANK, c.boost + (c.on ? 8 : 4) * dt);
      let mag = min(1, hypot(I.x, I.y));
      if (c.spin > 0) { const was = c.spin; c.spin = max(0, c.spin - dt / .46); c.spun = (1 - c.spin) * TAU; if (was > 0 && c.spin === 0) c.spun = 0; }

      if (c.on) {
        const p = A.at(c.s), cap = (c.bot ? lerp(.6, 1, c.bot.sk) : 1);
        // which way along the loop the stick means. It is kept while the stick is held, so holding right drives all the way round.
        if (mag < .3) { c.latch = 0; c.lx = c.ly = 0; }
        else if (!c.latch || (I.x * c.lx + I.y * c.ly) / mag < .75) {
          const d = (I.x * p.tx + I.y * p.ty) / mag, into = (I.x * p.nx + I.y * p.ny) / mag;
          c.latch = abs(d) > .35 ? sign(d) : into < -.5 && abs(p.ny) < .7 ? (abs(c.vs) > 90 ? sign(c.vs) : p.ty < 0 ? 1 : -1) : 0;
          c.lx = I.x / mag; c.ly = I.y / mag;
        }
        c.drive = c.latch;
        const grip = A.grip; let skid = 0;
        if (c.latch) {
          if (c.vs * c.latch < -40) { c.vs += c.latch * 4800 * lerp(1, grip, .75) * dt; skid = abs(c.vs) / DRIVE; }
          else { if (c.f !== c.latch) { c.f = c.latch; this.say('turn', { c }); } const v = abs(c.vs), lim = DRIVE * cap * mag; if (v < lim) c.vs += c.latch * 2100 * lerp(1, grip, .5) * (1 - v / lim * .7) * dt; else if (!wants) c.vs -= sign(c.vs) * 420 * dt; }
        } else { const f = 620 * grip * dt; c.vs = abs(c.vs) < f ? 0 : c.vs - sign(c.vs) * f; }
        if (wants) { if (c.vs * c.f < TOP * cap) c.vs += c.f * 1750 * dt; }
        c.vs += G * p.ty * .5 * dt;
        c.skid = skid;
        c.s = (c.s + c.vs * dt + A.L) % A.L;
        const q = A.at(c.s);
        c.x = q.x + q.nx * RIDE; c.y = q.y + q.ny * RIDE; c.vx = q.tx * c.vs; c.vy = q.ty * c.vs; c.a = atan2(q.ty, q.tx); c.av = 0; c.air = 0; c.jumps = 0; c.up = 0;
        if (pressed) {
          this.leave(c); c.vx += q.nx * JUMP; c.vy += q.ny * JUMP * (A.gm < 1 ? .86 : 1); c.up = .17; c.ux = q.nx; c.uy = q.ny; this.say('jump', { c, nx: q.nx, ny: q.ny });
        } else if (q.ny > .35 && abs(c.vs) < 330 && !wants) { this.leave(c); c.vy += 60; }
        else if (q.k > 0 && c.vs * c.vs * q.k > G * max(0, -q.ny) + 900) this.leave(c);      // over the crest of a hill
      } else {
        c.air += dt; c.skid = 0; c.drive = 0;
        if (c.up > 0) { if (I.jump) { c.vx += c.ux * 1900 * dt; c.vy += c.uy * 1900 * dt; c.up -= dt; } else c.up = 0; }
        if (pressed && c.jumps > 0 && c.air > .03) {
          c.jumps = 0; c.up = 0;
          if (mag > .3) {
            let dx = I.x / mag, dy = I.y / mag; const b = this.ball, bx = b.x - c.x, by = b.y - c.y, bd = hypot(bx, by);
            if (c.aid && bd < 360 && (bx * dx + by * dy) / bd > .35) { dx = lerp(dx, bx / bd, .55); dy = lerp(dy, by / bd, .55); const l = hypot(dx, dy); dx /= l; dy /= l; }   // a little help to meet the ball
            if (c.vy > 0 && dy < .4) c.vy *= .15; else if (c.vy < 0 && dy > -.3) c.vy *= .55;
            c.vx += dx * FLIP; c.vy += dy * FLIP * .9; if (dx) c.f = abs(dx) > .25 ? sign(dx) * (cos(c.a) < 0 ? -1 : 1) : c.f;
            c.spin = 1; c.spun = 0; c.fdx = dx; c.fdy = dy; this.say('flip', { c, dx, dy });
          } else { c.vy = min(c.vy, 0) * .4 - JUMP * 1.02; this.say('jump2', { c }); }
        }
        // the nose turns to where the stick points; pointing back turns the whole car round
        let want = null;
        if (mag > .3) {
          const nx = c.f * cos(c.a); if (I.x * nx < 0 && abs(I.x) > .45 * mag && abs(nx) > .12 && c.spin === 0) { c.f = -c.f; c.a = -c.a; c.av = -c.av; this.say('turn', { c }); }
          want = atan2(c.f * I.y, c.f * I.x);
        } else if (c.air > .5) want = 0;
        // coming down on a road: the wheels find it by themselves
        { const s = A.near(c.x, c.y), q = A.at(s), gap = (c.x - q.x) * q.nx + (c.y - q.y) * q.ny, vn = c.vx * q.nx + c.vy * q.ny; if (gap < RIDE + 34 - vn * .13 && vn < 40 && c.air > .12) { want = atan2(q.ty, q.tx); if (cos(want - c.a) < -.2 && gap > RIDE + 8) want = c.a + sign(wrap(want - c.a) || 1) * 1.5; mag = 1; } }
        if (want !== null) { const k = mag > .3 ? 120 : 22; c.av += (wrap(want - c.a) * k - c.av * (mag > .3 ? 17 : 8)) * dt; } else c.av *= 1 - 3 * dt;
        c.a = wrap(c.a + clamp(c.av, -14, 14) * dt);
        c.vy += G * dt; if (mag > .3 && abs(c.vx + sign(I.x) * 5) < DRIVE) c.vx += I.x * 620 * dt;
        if (wants) { c.vx += c.f * cos(c.a) * 2350 * dt; c.vy += c.f * sin(c.a) * 2350 * dt; }
        const v = hypot(c.vx, c.vy); if (v > TOP * 1.12) { c.vx *= TOP * 1.12 / v; c.vy *= TOP * 1.12 / v; }
        c.x += c.vx * dt; c.y += c.vy * dt;
        // meeting the road, a wall or the ceiling
        const s = A.near(c.x, c.y), q = A.at(s), dist = (c.x - q.x) * q.nx + (c.y - q.y) * q.ny, vn = c.vx * q.nx + c.vy * q.ny;
        const tilt = wrap(atan2(q.ty, q.tx) - c.a), level = cos(tilt), reach = abs(level) * RIDE + abs(sin(tilt)) * CAR_L * .8;
        if (dist < RIDE + 3 && vn <= 0 && level > .45 && c.air > .06) {
          c.on = true; c.s = s; c.vs = c.vx * q.tx + c.vy * q.ty; c.spin = min(c.spin, .25); c.latch = 0;
          c.x = q.x + q.nx * RIDE; c.y = q.y + q.ny * RIDE; this.say('land', { c, v: -vn, nx: q.nx, ny: q.ny });
        } else if (dist < reach) {
          c.x += q.nx * (reach - dist); c.y += q.ny * (reach - dist);
          if (vn < 0) { const e = vn < -160 ? 1.25 : 1; c.vx -= q.nx * vn * e; c.vy -= q.ny * vn * e; if (vn < -260) this.say('scrape', { c, v: -vn, x: q.x, y: q.y, nx: q.nx, ny: q.ny }); }
          if (level < -.3 && c.av * c.av < 4) { c.vx += q.nx * 210; c.vy += q.ny * 210; }
          c.av += clamp(tilt, -1.4, 1.4) * 260 * dt;
        }
      }
      const v = hypot(c.vx, c.vy), was = c.sonic; c.sonic = v > (was ? SONIC * .9 : SONIC); if (c.sonic && !was) this.say('sonic', { c });
      for (const p of A.pads) if (!p.wait && c.boost < TANK - 1 && (p.x - c.x) ** 2 + (p.y - c.y) ** 2 < (p.big ? 92 : 68) ** 2) { c.boost = min(TANK, c.boost + (p.big ? 100 : 22)); p.wait = p.big ? 9 : 4.5; this.say('pad', { c, p }); }
    }

    /** Car against ball. */
    touch(c, dt) {
      const b = this.ball, ca = cos(c.a), sa = sin(c.a), rx = b.x - c.x, ry = b.y - c.y;
      const lx = rx * ca + ry * sa, ly = -rx * sa + ry * ca, qx = clamp(lx, -CAR_L, CAR_L), qy = clamp(ly, -CAR_H - 6, CAR_H);
      let dx = lx - qx, dy = ly - qy, d = hypot(dx, dy); if (d >= BALL) return;
      if (d < .01) { dx = 0; dy = -1; d = 1; }
      let nx = (dx * ca - dy * sa) / d, ny = (dx * sa + dy * ca) / d; const depth = BALL - d;
      b.x += nx * depth * (b.floor && ny > .3 ? .3 : 1); b.y += ny * depth * (b.floor && ny > .3 ? 0 : 1);
      if (b.floor && ny > .3 && !c.on) { c.x -= nx * depth * .7; c.y -= ny * depth; }
      const vn = (c.vx - b.vx) * nx + (c.vy - b.vy) * ny; if (vn <= 0) return;
      const fresh = c.cool <= 0 && vn > 60, flip = c.spin > .05, full = c.hype >= 100 && flip && fresh, before = fresh ? this.willScore() : -1;
      const j = vn * .855;                // the ball leaves a little faster than the car came, and the car pays for it
      b.vx += nx * j; b.vy += ny * j; const back = j * .75 * (flip ? .6 : 1);
      if (c.on) c.vs -= back * (nx * ca + ny * sa); else { c.vx -= nx * back; c.vy -= ny * back; }
      const px = b.x - nx * BALL, py = b.y - ny * BALL;
      if (fresh) {
        // a knock through the middle of the ball, a touch upwards, more of it out of a flip
        const l = hypot(rx, ry * .8) || 1, ex = rx / l, ey = (ry * .8 - (c.on ? 22 : 8)) / l, rel = hypot(c.vx - b.vx, c.vy - b.vy) + vn, k = (full ? .5 : flip ? .16 : .07) * (c.bot ? lerp(.5, 1, c.bot.sk) : 1);
        b.vx += ex * rel * k; b.vy += ey * rel * k;
        const dir = c.team ? -1 : 1, gx = (c.team ? 0 : this.A.W) - b.x, gy = this.A.H - (GH + SILL) * .5 - b.y, gl = hypot(gx, gy) || 1;
        let v = hypot(b.vx, b.vy);
        if (full) { v = max(v, 2250); c.hype = 0; b.fire = 1.6; const t = .62; b.vx = lerp(b.vx / v, gx / gl, t) * v; b.vy = lerp(b.vy / v, gy / gl, t) * v; const m = hypot(b.vx, b.vy) || 1; b.vx *= v / m; b.vy *= v / m; }
        else {
          if (b.fire > 0 && b.last && b.last.team !== c.team) b.fire = 0;
          const aim = c.aid ? .12 : lerp(-.02, .34, c.bot.sk); if (b.vx * dir > 250 && aim > 0) { b.vx = lerp(b.vx, gx / gl * v, aim); b.vy = lerp(b.vy, gy / gl * v, aim); }
        }
        c.cool = .3; c.stat.touches++; if (b.last !== c) { b.prev = b.last; b.last = c; } b.hitX = b.x; b.hitH = this.A.groundY(b.x) - b.y; this.path_ = null;
        v = hypot(b.vx, b.vy); b.w += (this.rnd() - .5) * 6; if (!full) c.hype = min(100, c.hype + 1 + v / 600);
        this.say('hit', { c, x: px, y: py, nx, ny, v, rel: vn, flip, full });
        const after = this.willScore(), mine = c.team ? 0 : 1;        // which goal it is heading for: 0 the left one
        if (before === 1 - mine && after !== 1 - mine) { c.stat.saves++; c.hype = min(100, c.hype + 16); this.say('save', { c, epic: abs(b.x - (c.team ? this.A.W : 0)) < 330, x: b.x, y: b.y }); }
        else if (after === mine && before !== mine) { c.stat.shots++; c.hype = min(100, c.hype + 6); this.say('shot', { c, v }); }
      }
    }
    /** The goal the ball reaches by itself within about 1.4 seconds: 0 left, 1 right, -1 neither. */
    willScore() { const P = this.path(true); for (const p of P) { if (p.t > 1.4) break; if (p.x < -10) return 0; if (p.x > this.A.W + 10) return 1; } return -1; }
    /** Where the ball goes if nobody touches it. */
    path(now) {
      if (this.path_ && !now) return this.path_;
      const b = Object.assign({}, this.ball), P = []; P.at = this.clock;
      for (let i = 1; i <= 132; i++) { moveBall(b, this.A, 1 / 60); if (i % 2 === 0) P.push({ x: b.x, y: b.y, vx: b.vx, vy: b.vy, t: i / 60 }); if (b.x < -40 || b.x > this.A.W + 40) { P.push({ x: b.x, y: b.y, vx: 0, vy: 0, t: i / 60 }); break; } }
      return this.path_ = P;
    }

    crash(a, b) {
      if (a.out > 0 || b.out > 0) return;
      const dx0 = b.x - a.x, dy0 = b.y - a.y; if (dx0 * dx0 + dy0 * dy0 > 170 * 170) return;
      let best = null;
      for (const i of [-28, 28]) for (const j of [-28, 28]) { const dx = dx0 + cos(b.a) * j - cos(a.a) * i, dy = dy0 + sin(b.a) * j - sin(a.a) * i, d = hypot(dx, dy); if (d < 58 && (!best || d < best.d)) best = { d, dx, dy }; }
      if (!best) return;
      const d = best.d || 1, nx = best.dx / d, ny = best.dy / d, push = (58 - best.d) / 2, va = a.vx * nx + a.vy * ny, vb = b.vx * nx + b.vy * ny, rel = va - vb, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      if (a.team !== b.team && rel > 620) for (const [p, q, v] of [[a, b, va], [b, a, -vb]]) if (p.sonic && v > 820 && !(q.sonic && (p === a ? -vb : va) > v)) return this.demolish(p, q);
      const shove = (c, sx, sy, jv) => {
        if (c.on) { const p = this.A.at(c.s), along = sx * p.tx + sy * p.ty; c.s = (c.s + along * push + this.A.L) % this.A.L; c.vs += along * jv; const off = sx * p.nx + sy * p.ny; if (off * jv > 260) { this.leave(c); c.vx = p.tx * c.vs + p.nx * off * jv; c.vy = p.ty * c.vs + p.ny * off * jv; } }
        else { c.x += sx * push; c.y += sy * push; c.vx += sx * jv; c.vy += sy * jv; }
      };
      const j = max(0, rel) * .72; shove(a, -nx, -ny, j); shove(b, nx, ny, j);
      if (rel > 160) { this.say('clash', { a, b, x, y, v: rel }); if (rel > 420) for (const c of [a, b]) if (c.on && this.A.at(c.s).ny < -.7) { const q = this.A.at(c.s); this.leave(c); c.vy -= min(330, rel * .3); c.vx += q.nx * 60; } }
    }
    demolish(p, q) { q.out = 2.1; q.on = false; q.boosting = false; q.sonic = false; p.stat.demos++; p.hype = min(100, p.hype + 22); this.say('demo', { by: p, c: q, x: q.x, y: q.y, vx: p.vx, vy: p.vy }); }

    // ---------- bots ----------
    /* A bot looks ahead along the ball's path, picks the first place it can meet it from behind, and times a jump and a flip.
       `sk` 0..1 sets how often it thinks, how far off its aim is, how fast it drives, how high it goes and how it uses boost. */
    plan(c) {
      const B = c.bot, sk = B.sk, A = this.A, b = this.ball, dir = c.team ? -1 : 1, own = c.team ? A.W : 0, P = this.path();
      let mate = null; for (const o of this.cars) if (o !== c && o.team === c.team && !o.out) mate = o;
      const eta = (o) => abs(b.x - dir * 60 - o.x) + ((b.x - o.x) * dir < 0 ? 500 : 0) + (o.on ? 0 : 120);
      const speed = lerp(560, 960, sk) + (c.boost > 30 ? 220 * sk : 0), top = lerp(190, 900, max(0, sk - .25) / .75) * (c.boost < 25 ? .5 : 1) + 40;
      let hit = null, danger = false;
      for (const p of P) {
        if ((c.team ? p.x > A.W - 20 : p.x < 20) && A.H - p.y < GH + 40) danger = true;
        if (hit || p.x < 0 || p.x > A.W) continue;
        const h = A.groundY(p.x) - p.y, need = abs(p.x - dir * 80 - c.x) / speed + (c.vx * (p.x - c.x) < 0 ? .22 : 0) + (h > 130 ? .16 + (h - 130) / 1000 : 0);
        if (h < top && need <= p.t) hit = p;
      }
      hit = hit || P[min(P.length - 1, 24)];
      let foe = 1e9; for (const o of this.cars) if (o.team !== c.team && !o.out) foe = min(foe, abs(b.x + dir * 60 - o.x) + ((b.x - o.x) * dir > 0 ? 500 : 0));
      const miss = (this.rnd() + this.rnd() - 1) * lerp(240, 10, sqrt(sk)), hx = clamp(hit.x + miss, 60, A.W - 60), h = A.groundY(hx) - hit.y;
      const plan = { hx, hy: hit.y, h, t: hit.t, danger, sure: this.rnd() };
      if (mate && eta(mate) + (mate.bot ? 0 : -160) < eta(c) - 40 && !danger) { plan.mode = 'wait'; plan.tx = lerp(own, b.x, .42); }
      else if (!danger && sk > .3 && foe + 460 < eta(c) && (b.x - own) * dir > A.W * .3) { plan.mode = 'wait'; plan.tx = own + dir * max(330, abs(b.x - own) * .5); }   // the other one gets there first: guard the goal side
      else if ((hx - c.x) * dir > 34) { plan.mode = 'hit'; plan.tx = hx - dir * 46; }
      else { plan.mode = 'back'; plan.tx = clamp(hx - dir * 240, 130, A.W - 130); }
      // nothing urgent: pick up boost on the way
      if (plan.mode === 'wait' && c.boost < 45) { let bp = null; for (const p of A.pads) if (!p.wait && !p.big && p.ny < -.8 && abs(p.x - plan.tx) < 700 && (!bp || abs(p.x - c.x) < abs(bp.x - c.x))) bp = p; if (bp) plan.tx = bp.x; }
      plan.fast = (danger && sk > .3) || plan.sure < lerp(.1, 1.1, sk) && (plan.mode === 'back' || (plan.mode === 'hit' && foe > eta(c) && abs(hx - c.x) > 500));
      return plan;
    }
    /** Follows one move: which way to drive, boost or not, jump now, and what to do in the air. The same for a bot and for its look-ahead. */
    act(c, S, dt) {
      const I = c.in, b = this.ball; S.hold = max(0, (S.hold || 0) - dt); I.boost = false;
      if (c.on) {
        const q = this.A.at(c.s);
        if (S.j && !S.done) { S.done = true; S.hold = S.j === 2 ? .17 : .05; I.jp++; I.x = q.tx * S.d; I.y = q.ty * S.d; }
        else if (q.ny > .2) { I.x = I.y = 0; if (!S.off) { S.off = true; I.jp++; } }
        else { const d = abs(q.ny) < .75 ? (c.s < this.A.L / 2 ? -1 : 1) : S.d; I.x = q.tx * d; I.y = q.ty * d; I.boost = S.b && c.f === d && c.boost > 1; }
      } else {
        const bx = b.x - c.x, by = b.y - c.y, bd = hypot(bx, by), lead = clamp(bd / 1000, 0, .5), ax = bx + (b.vx - c.vx) * lead, ay = by + (b.vy - c.vy) * lead - 400 * this.A.gm * lead, al = hypot(ax, ay) || 1;
        if (S.air) { I.x = ax / al; I.y = ay / al; I.boost = S.b && c.f * (cos(c.a) * I.x + sin(c.a) * I.y) > .7 && c.boost > 1; } else { I.x = S.d; I.y = 0; }
        if (c.jumps && c.air > .05) {
          if (S.fl === 1 && bd < 158) { const a = atan2(by - 14, bx) + (S.off2 || 0); I.x = cos(a); I.y = sin(a); I.jp++; S.fl = 0; }
          else if (S.fl === 2 && c.air > .15) { I.x = I.y = 0; I.jp++; S.fl = 0; }
          else if (S.fl === 3) { I.x = S.d; I.y = 0; I.jp++; S.fl = 0; }
        }
      }
      I.jump = S.hold > 0;
    }
    /** Plays a move out for a second in a copy of the match and says how good that looks for the car's side. */
    tryOut(c, move) {
      const dir = c.team ? -1 : 1, w = Object.create(Match.prototype);
      w.A = this.calm ||= Object.assign(Object.create(this.A), { pads: [] }); w.ball = Object.assign({}, this.ball); w.say = () => {}; w.clock = 0; w.state = 'sim'; w.seed = 7; w.score = [0, 0];
      const copy = (o) => Object.assign({}, o, { in: Object.assign({}, o.in), stat: Object.assign({}, o.stat), cool: o.cool }), me = copy(c), cars = [me], S = Object.assign({}, move);
      for (const o of this.cars) if (o.team !== c.team && !o.out && abs(o.x - c.x) < 1000) { const k = copy(o); k.in.jp = k.seen; cars.push(k); break; }
      w.willScore = () => -1; w.demolish = (p, q) => { q.out = 9; val += p === me ? 260 : -260; };
      let val = 0; const D = 1 / 60, b = w.ball;
      for (let i = 0; i < 66; i++) {
        w.act(me, S, D); for (const k of cars) w.moveCar(k, D); for (const k of cars) if (!k.out) w.touch(k, D); if (cars[1]) w.crash(me, cars[1]); moveBall(b, w.A, D);
        if (b.x < -20 || b.x > this.A.W + 20) return val + ((b.x < 0) === (c.team === 1) ? 1500 - i * 6 : -1500 + i * 6);
      }
      val += b.vx * dir * .34 + (b.x - this.ball.x) * dir * .22;
      const gs = (b.x - me.x) * dir; val += gs > 0 ? 130 - min(gs, 900) * .12 : -150 + max(gs, -700) * .2;      // stay between the ball and the own goal, and near the ball
      val -= max(0, c.boost - me.boost) * 1.1 + (me.on ? 0 : 60) - (me.stat.touches > c.stat.touches ? 40 : 0);
      for (let i = 0; i < 80; i++) { moveBall(b, w.A, D); if (b.x < -20 || b.x > this.A.W + 20) { val += (b.x < 0) === (c.team === 1) ? 420 : -620; break; } }
      return val;
    }
    /** The best of a handful of moves. */
    choose(c) {
      const list = [], sk = c.bot.sk;
      if (c.on) { for (const d of [-1, 1]) for (const b of c.boost > 8 ? [false, true] : [false]) { list.push({ d, b }, { d, b, j: 1, fl: 1, air: true }); if (!b) list.push({ d, b, j: 2, fl: 2 }); else if (sk > .5) list.push({ d, b, j: 2, fl: 1, air: true }); } }
      else for (const d of [-1, 1]) { list.push({ d, b: false }); if (c.jumps) list.push({ d, b: false, fl: 2 }); list.push({ d, b: d * c.f > 0, fl: 1, air: true }); }
      let best = null, top = -1e9; for (const m of list) { const v = this.tryOut(c, m) + (this.rnd() - .5) * lerp(260, 20, sk); if (v > top) { top = v; best = m; } }
      best.off2 = (this.rnd() - .5) * lerp(.9, .06, sk); return best;
    }
    think(c, dt) {
      const B = c.bot, sk = B.sk, I = c.in, A = this.A, b = this.ball, dir = c.team ? -1 : 1;
      // near the ball a good bot tries moves out before it makes one; a weak one mostly just reacts
      B.look = (B.look || 0) - dt;
      if (B.look <= 0) { B.look = lerp(.34, .1, sk) * (.85 + this.rnd() * .3); const was = B.move; B.move = abs(b.x - c.x) < 760 && !(B.plan && B.plan.mode === 'wait') && this.rnd() < lerp(.05, 1.15, sk) ? this.choose(c) : null; if (was && !B.move) B.flips = false; }
      if (B.move) return this.act(c, B.move, dt);
      B.t -= dt; if (B.t <= 0 || !B.plan) { B.t = lerp(.6, .06, sqrt(sk)) * (.7 + this.rnd() * .6); B.plan = this.plan(c); }
      const P = B.plan, bx = b.x - c.x, by = b.y - c.y, bd = hypot(bx, by); B.hold = max(0, B.hold - dt); B.flipAt = max(0, B.flipAt - dt);
      const hop = (hold) => { if (B.hop > this.clock) return; B.hop = this.clock + .25; I.jp++; B.hold = hold; };
      const foeFar = () => { for (const o of this.cars) if (o.team !== c.team && !o.out && abs(o.x - b.x) < 420) return false; return true; };
      I.boost = false;
      if (c.on) {
        const q = A.at(c.s);
        if (q.ny > .2) { I.x = q.tx * sign(c.vs || 1); I.y = q.ty * sign(c.vs || 1); if (this.rnd() < .04) hop(.05); }
        else if (abs(q.ny) < .75) { const down = c.s < A.L / 2 ? -1 : 1; I.x = q.tx * down; I.y = q.ty * down; }
        else {
          const dx = P.tx - c.x, d = abs(dx) < 26 ? 0 : sign(dx);
          I.x = q.tx * d; I.y = q.ty * d;
          const ahead = abs(dx) > (P.danger || P.mode === 'back' ? 110 : 260) && c.f === d, h = A.groundY(b.x) - b.y, reach = bx * dir, close = (c.vx - b.vx) * dir;
          I.boost = c.f === d && c.boost > 4 && ((P.fast && ahead && (c.boost > (P.mode === 'back' ? 12 : 42) || P.danger)));
          if (P.mode === 'hit' && reach > 0) {
            const t = reach / max(260, close), soon = P.hx - dir * 60, wait = abs(soon - c.x) / max(320, abs(c.vx));
            if (h < 150 && t < .2 && reach < 330 && close > 120) { if (B.roll !== floor(this.clock * 2)) { B.roll = floor(this.clock * 2); if (this.rnd() < (foeFar() ? .15 : lerp(.3, .5, sk))) { hop(h > 95 ? .1 : .02); B.flipAt = .12; B.flips = true; } } }
            else if (P.h >= 150 && P.h < lerp(270, 700, sk) && wait < .16 + (P.h - 120) / 900 && P.t < .25 + (P.h - 100) / 700 && this.rnd() < lerp(.04, .16, sk)) { hop(.2); B.flipAt = .1; B.flips = true; B.fly = P.h > 330 && sk > .45; }
          }
          if (P.mode === 'back' && bx * -dir > 0 && h < 210) {      // the ball is between it and its own goal: over it, never through it
            const gain = (b.vx - c.vx) * dir; if (gain > 0 && abs(bx) < 620) I.boost = false;
            if (abs(bx) < 135 + max(0, gain) * .4) { if (gain < 160 || abs(bx) > 95 + gain * .14) { hop(.18); B.flips = false; } else { I.x = -I.x; I.y = -I.y; } }
          }
        }
        // bullies: a fast car with a target in front keeps its foot down
        if (sk > .6 && c.sonic && c.boost > 10) for (const o of this.cars) if (o.team !== c.team && !o.out && abs(o.y - c.y) < 60 && (o.x - c.x) * c.f > 0 && abs(o.x - c.x) < 420) I.boost = true;
      } else {
        const toward = bx * dir > -30 || P.danger, lead = clamp(bd / 900, 0, .6), ax = bx + (b.vx - c.vx) * lead, ay = by + (b.vy - c.vy) * lead - GRAV * A.gm * lead * lead * .5, al = hypot(ax, ay) || 1;
        if (toward && P.mode !== 'back' && bd < 620) { I.x = ax / al; I.y = ay / al; } else { I.x = sign(P.tx - c.x) * .8; I.y = 0; }
        // going back over the ball: a second jump when the first is too low, and no push into it
        if (P.mode === 'back' && bx * dir < 0 && abs(bx) < 300 && by < 150 && by > -60) { I.x = 0; I.y = 0; if (c.jumps && c.air > .16 && abs(bx) < 60 + abs(c.vx - b.vx) * .3) { I.jp++; B.flips = false; } }
        const nose = c.f * (cos(c.a) * I.x + sin(c.a) * I.y);
        if (B.fly && sk > .45 && toward && by < -50 && nose > .75 && c.boost > 0) I.boost = true;
        if (c.jumps && B.flips !== false && toward && B.flipAt <= 0 && bd < 152) {
          const off = (this.rnd() - .5) * lerp(1.1, .16, sk), a = atan2(by - 16, bx) + off; I.x = cos(a); I.y = sin(a); B.flipAt = 1; I.jp++;
        }
        if (c.air > .25 && by > 60) B.fly = false;
      }
      I.jump = B.hold > 0;
    }
  }

  return { Match, ARENAS, buildArena, moveBall, STEP, BALL, CAR_L, CAR_H, RIDE, RB, RT, GH, GD, SILL, DRIVE, TOP, SONIC, TANK, clamp, lerp, wrap };
});
