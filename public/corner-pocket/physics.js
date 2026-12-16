/*
 * Corner Pocket: how the balls move. No page here, so the game, the bots (in a worker) and the check script all run
 * the same code, and the same shot always ends the same way.
 *
 * Lengths are centimetres, times are seconds. x runs along the table, y across it (up is positive) and z points at the
 * player looking down. A ball slides first and its spin fights the cloth until it rolls; balls throw each other a little,
 * and side spin changes the angle off a cushion. Collisions are found at their exact moment inside a step.
 */
(function (root) {
  'use strict';
  const R = 2.86, W = 200, H = 100, HW = W / 2, HH = H / 2, D = 2 * R;
  const DT = 1 / 240;
  const G = 981, SLIDE = 0.21 * G, ROLL = 0.0165 * G, TWIST = 42;
  const BALL_E = 0.955, BALL_MU = 0.045, RAIL_MU = 0.2;
  const SIN = 0.2, COS = Math.sqrt(1 - SIN * SIN); // a cushion's nose sits a little above the middle of a ball
  const VMAX = 880;                                // the hardest break, about 20 mph
  const HEAD = -HW / 2, FOOT = HW / 2;             // the head string and the foot spot

  // ---------- the table ----------
  const CORNER = 8.7, SIDE = 6.7; // from the corner, and from the middle, to the tips of the cushions
  const CR = 6.1, SR = 5.7;       // how big the holes are
  const POCKETS = [
    { x: -HW - 1, y: HH + 1, r: CR }, { x: 0, y: HH + 4.1, r: SR }, { x: HW + 1, y: HH + 1, r: CR },
    { x: -HW - 1, y: -HH - 1, r: CR }, { x: 0, y: -HH - 4.1, r: SR }, { x: HW + 1, y: -HH - 1, r: CR },
  ];
  /** Cushions as outlines from the pocket on one end to the pocket on the other: [jaw end, tip, tip, jaw end]. */
  const CUSHIONS = [];
  const SEGS = [], TIPS = [];
  (function build() {
    const at = (deg, l) => [Math.cos((deg * Math.PI) / 180) * l, Math.sin((deg * Math.PI) / 180) * l];
    const seg = (a, b, n) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      SEGS.push({ ax: a[0], ay: a[1], tx: dx / l, ty: dy / l, l, nx: n[0], ny: n[1] });
    };
    const cushion = (p, s) => {
      CUSHIONS.push(p);
      // the playing side of every edge is the one that looks away from the middle of the cushion's back
      const cx = (p[0][0] + p[3][0]) / 2 + s[0] * 3, cy = (p[0][1] + p[3][1]) / 2 + s[1] * 3;
      for (let i = 0; i < 3; i++) {
        const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
        if ((cx - a[0]) * n[0] + (cy - a[1]) * n[1] > 0) n = [-n[0], -n[1]];
        seg(a, b, n);
      }
      for (const q of [p[1], p[2]]) TIPS.push({ x: q[0], y: q[1] });
    };
    const c = at(38, 8.2), m = at(76, 5.4), k = at(52, 8.2);
    for (const sy of [1, -1]) {
      for (const sx of [1, -1]) {
        const a = [sx * SIDE, sy * HH], b = [sx * (HW - CORNER), sy * HH];
        cushion([[a[0] - sx * m[0], a[1] + sy * m[1]], a, b, [b[0] + sx * c[0], b[1] + sy * c[1]]], [0, sy]);
      }
    }
    for (const sx of [1, -1]) {
      const a = [sx * HW, HH - CORNER], b = [sx * HW, -HH + CORNER];
      cushion([[a[0] + sx * k[0], a[1] + k[1]], a, b, [b[0] + sx * k[0], b[1] - k[1]]], [sx, 0]);
    }
  })();

  // ---------- balls ----------
  const ball = (id, x, y) => ({ id, x, y, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0, st: 0, pk: -1, m: null });
  /** st: 0 on the table, 1 falling into pocket pk, 2 gone. */
  const world = (balls) => ({ balls, t: 0, events: null, log: newLog() });
  const newLog = () => ({ first: -1, rails: 0, railed: new Set(), potted: [], time: 0 });
  const clone = (w) => ({ balls: w.balls.map((b) => ({ id: b.id, x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, wx: b.wx, wy: b.wy, wz: b.wz, st: b.st, pk: b.pk, m: null })), t: 0, events: null, log: newLog() });

  /** Set the balls up. game: 'eight' and 'cut' use all 15, 'nine' a diamond of nine. */
  function rack(game, rng = Math.random) {
    const spots = [], gap = D + 0.012, dx = gap * Math.sqrt(3) / 2;
    const rows = game === 'nine' ? [1, 2, 3, 2, 1] : [1, 2, 3, 4, 5];
    rows.forEach((n, i) => { for (let k = 0; k < n; k++) spots.push([FOOT + i * dx, (k - (n - 1) / 2) * gap]); });
    const order = new Array(spots.length).fill(0);
    const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    if (game === 'nine') {
      order[0] = 1; order[4] = 9;
      const rest = shuffle([2, 3, 4, 5, 6, 7, 8]);
      order.forEach((v, i) => { if (!v) order[i] = rest.pop(); });
    } else {
      order[4] = 8; // the 8 in the middle, one solid and one stripe in the back corners
      const solids = shuffle([1, 2, 3, 4, 5, 6, 7]), stripes = shuffle([9, 10, 11, 12, 13, 14, 15]);
      const flip = rng() < 0.5;
      order[10] = (flip ? solids : stripes).pop();
      order[14] = (flip ? stripes : solids).pop();
      const rest = shuffle([...solids, ...stripes]);
      order.forEach((v, i) => { if (!v) order[i] = rest.pop(); });
    }
    // hands never rack perfectly: a hair of air between the balls makes every break different
    const balls = [ball(0, HEAD, 0), ...spots.map(([x, y], i) => ball(order[i], x + (rng() - 0.5) * 0.016, y + (rng() - 0.5) * 0.016))];
    return world(balls.sort((a, b) => a.id - b.id));
  }
  const get = (w, id) => w.balls.find((b) => b.id === id);
  const onTable = (w) => w.balls.filter((b) => b.st === 0 && b.id).map((b) => b.id);

  /** Is there room for a ball here? where: 'head' keeps it behind the head string. */
  function free(w, x, y, skip = 0, where = 'any') {
    if (Math.abs(x) > HW - R - 0.05 || Math.abs(y) > HH - R - 0.05) return false;
    if (where === 'head' && x > HEAD + 0.01) return false;
    for (const p of POCKETS) if (Math.hypot(x - p.x, y - p.y) < p.r + 1) return false;
    return !w.balls.some((b) => b.st === 0 && b.id !== skip && Math.hypot(b.x - x, b.y - y) < D + 0.03);
  }
  /** Put a ball back on the foot spot, or as near as it goes on the line behind it. */
  function spot(w, id) {
    const b = get(w, id);
    for (const dir of [1, -1]) {
      for (let x = FOOT; Math.abs(x) < HW - R - 0.1; x += dir * 0.25) {
        if (free(w, x, 0, id)) { Object.assign(b, ball(id, x, 0), { m: b.m }); return b; }
      }
    }
    return b;
  }

  // ---------- the stroke ----------
  const speed = (power) => 12 + (VMAX - 12) * Math.pow(Math.max(0, Math.min(1, power)), 1.75);
  /** Hit the cue ball. side and up place the tip on it, from -1 to 1 (right and high are positive). */
  function strike(w, { angle, power, side = 0, up = 0 }) {
    const b = get(w, 0), v = speed(power), dx = Math.cos(angle), dy = Math.sin(angle);
    const s = (2.5 * v * 0.48) / R;
    b.vx = v * dx; b.vy = v * dy;
    b.wx = -dy * s * up; b.wy = dx * s * up; b.wz = s * side * 0.75;
    w.log = newLog();
    w.t = 0;
    for (const o of w.balls) if (o.id) o.wz = 0;
  }

  // ---------- hits ----------
  const K = 2.5; // 1 / (2/5): how much easier a ball is to turn than to push
  function hitBalls(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d;
    const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (vn <= 0) return 0;
    const j = ((1 + BALL_E) / 2) * vn;
    // how the two surfaces rub where they touch: this is what throws the object ball and passes spin on
    const sx = a.wx + b.wx, sy = a.wy + b.wy, sz = a.wz + b.wz;
    let tx = a.vx - b.vx - vn * nx - R * sz * ny, ty = a.vy - b.vy - vn * ny + R * sz * nx, tz = R * (sx * ny - sy * nx);
    const tl = Math.hypot(tx, ty, tz);
    a.vx -= j * nx; a.vy -= j * ny; b.vx += j * nx; b.vy += j * ny;
    if (tl > 1e-6) {
      const f = Math.min(BALL_MU * j, tl / 7);
      tx /= tl; ty /= tl; tz /= tl;
      a.vx -= f * tx; a.vy -= f * ty; b.vx += f * tx; b.vy += f * ty;
      const q = (K / R) * f, cx = ny * tz, cy = -nx * tz, cz = nx * ty - ny * tx;
      a.wx -= q * cx; a.wy -= q * cy; a.wz -= q * cz;
      b.wx -= q * cx; b.wy -= q * cy; b.wz -= q * cz;
    }
    return vn;
  }
  /** A ball meets a cushion whose surface looks along (nx, ny). */
  function hitRail(b, nx, ny) {
    const vn = -(b.vx * nx + b.vy * ny);
    if (vn <= 0) return 0;
    const e = 0.9 - 0.16 * Math.min(1, vn / 600), j = (1 + e) * vn * COS;
    // the touching point, seen from the middle of the ball: towards the cushion and a little up
    const cx = -nx * COS, cy = -ny * COS, cz = SIN;
    let sx = b.vx + R * (b.wy * cz - b.wz * cy), sy = b.vy + R * (b.wz * cx - b.wx * cz), sz = R * (b.wx * cy - b.wy * cx);
    const sn = sx * cx + sy * cy + sz * cz;
    sx -= sn * cx; sy -= sn * cy; sz -= sn * cz;
    const sl = Math.hypot(sx, sy, sz), f = sl > 1e-6 ? Math.min(RAIL_MU * j, sl / 3.5) / sl : 0;
    const px = -f * sx, py = -f * sy, pz = -f * sz;
    b.vx += -j * cx + px; b.vy += -j * cy + py;
    const q = K / R;
    b.wx += q * (cy * pz - cz * py); b.wy += q * (cz * px - cx * pz); b.wz += q * (cx * py - cy * px);
    return vn;
  }

  // ---------- one step ----------
  const SLOW = 1e-3;
  /** The cloth: a sliding ball loses slip until it rolls, and a rolling one slowly stops. */
  function cloth(b, dt) {
    const ux = b.vx - R * b.wy, uy = b.vy + R * b.wx, u = Math.hypot(ux, uy), dv = SLIDE * dt;
    if (u > 3.5 * dv) {
      const ax = (-dv * ux) / u, ay = (-dv * uy) / u;
      b.vx += ax; b.vy += ay;
      b.wx += (K / R) * ay; b.wy -= (K / R) * ax;
    } else {
      if (u > 0) { b.vx -= (2 / 7) * ux; b.vy -= (2 / 7) * uy; }
      const v = Math.hypot(b.vx, b.vy), f = v > ROLL * dt ? 1 - (ROLL * dt) / v : 0;
      b.vx *= f; b.vy *= f;
      b.wx = -b.vy / R; b.wy = b.vx / R;
    }
    const still = b.vx === 0 && b.vy === 0;
    const tw = TWIST * (still ? 2.4 : 1) * dt;
    b.wz = Math.abs(b.wz) > tw ? b.wz - Math.sign(b.wz) * tw : 0;
  }
  const moving = (b) => b.st === 0 && (Math.abs(b.vx) > SLOW || Math.abs(b.vy) > SLOW);

  /** Turn the painted ball: m is its 3 by 3 rotation, kept by rows. */
  function turn(b, dt) {
    const w = Math.hypot(b.wx, b.wy, b.wz);
    if (w < 1e-4 || !b.m) return;
    const a = w * dt, c = Math.cos(a), s = Math.sin(a), t = 1 - c, x = b.wx / w, y = b.wy / w, z = b.wz / w, m = b.m;
    const r = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
    const o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j];
    b.m = o;
  }

  /** When, within `max`, do these two touch? Infinity if they don't. */
  function pairTime(a, b, max) {
    const dx = b.x - a.x, dy = b.y - a.y, vx = b.vx - a.vx, vy = b.vy - a.vy;
    const bb = dx * vx + dy * vy;
    if (bb >= 0) return Infinity;
    const c = dx * dx + dy * dy - D * D;
    if (c <= 0) return bb < -1e-4 ? 0 : Infinity;
    const aa = vx * vx + vy * vy;
    if (c > 2 * -bb * max) return Infinity; // too far apart to meet in time
    const q = bb * bb - aa * c;
    if (q < 0) return Infinity;
    const t = (-bb - Math.sqrt(q)) / aa;
    return t <= max ? t : Infinity;
  }
  const railHit = { t: 0, nx: 0, ny: 0 };
  function railTime(b, max) {
    railHit.t = Infinity;
    const mx = Math.abs(b.vx) * max + R, my = Math.abs(b.vy) * max + R;
    if (Math.abs(b.x) < HW - mx && Math.abs(b.y) < HH - my) return Infinity;
    for (const s of SEGS) {
      const vn = b.vx * s.nx + b.vy * s.ny;
      if (vn >= -1e-6) continue;
      const dist = (b.x - s.ax) * s.nx + (b.y - s.ay) * s.ny;
      if (dist < -R * 0.6) continue;
      const t = Math.max(0, (R - dist) / vn);
      if (t > max || t >= railHit.t) continue;
      const along = (b.x + b.vx * t - s.ax) * s.tx + (b.y + b.vy * t - s.ay) * s.ty;
      if (along < 0 || along > s.l) continue;
      railHit.t = t; railHit.nx = s.nx; railHit.ny = s.ny;
    }
    for (const p of TIPS) {
      const dx = b.x - p.x, dy = b.y - p.y, bb = dx * b.vx + dy * b.vy;
      if (bb >= -1e-6) continue;
      const aa = b.vx * b.vx + b.vy * b.vy, c = dx * dx + dy * dy - R * R, q = bb * bb - aa * c;
      if (q < 0) continue;
      const t = c <= 0 ? 0 : (-bb - Math.sqrt(q)) / aa;
      if (t > max || t >= railHit.t) continue;
      const hx = dx + b.vx * t, hy = dy + b.vy * t, l = Math.hypot(hx, hy) || 1;
      railHit.t = t; railHit.nx = hx / l; railHit.ny = hy / l;
    }
    return railHit.t;
  }

  const live = [], rest = [];
  /** Move everything by one step. Returns false once nothing moves any more. */
  function step(w, dt = DT) {
    const { balls, log } = w;
    live.length = rest.length = 0;
    let falling = false;
    for (const b of balls) {
      if (b.st === 1) { falling = true; fall(b, dt); continue; }
      if (b.st) continue;
      if (b.vx !== 0 || b.vy !== 0 || b.wx !== 0 || b.wy !== 0) { cloth(b, dt); live.push(b); } else { if (b.wz) cloth(b, dt); rest.push(b); }
      if (b.m) turn(b, dt);
    }
    let left = dt;
    for (let guard = 0; live.length && guard < 80; guard++) {
      let t = left, A = null, B = null, nx = 0, ny = 0;
      for (let i = 0; i < live.length; i++) {
        const a = live[i];
        for (let k = i + 1; k < live.length; k++) { const q = pairTime(a, live[k], t); if (q < t || (q === t && !A)) { t = q; A = a; B = live[k]; } }
        for (let k = 0; k < rest.length; k++) { const q = pairTime(a, rest[k], t); if (q < t || (q === t && !A)) { t = q; A = a; B = rest[k]; } }
        const q = railTime(a, t);
        if (q < t || (q === t && !A)) { t = q; A = a; B = null; nx = railHit.nx; ny = railHit.ny; }
      }
      if (t > 0) for (const b of live) { b.x += b.vx * t; b.y += b.vy * t; }
      left -= t;
      if (!A) break;
      if (B) {
        const v = hitBalls(A, B);
        const r = rest.indexOf(B);
        if (r >= 0) { rest.splice(r, 1); live.push(B); }
        if (log.first < 0) { if (A.id === 0) log.first = B.id; else if (B.id === 0) log.first = A.id; }
        if (w.events && v > 0.5) w.events.push({ k: 'ball', a: A.id, b: B.id, v, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
      } else {
        const v = hitRail(A, nx, ny);
        if (log.first >= 0) log.rails++;
        if (A.id) log.railed.add(A.id);
        if (w.events && v > 0.5) w.events.push({ k: 'rail', a: A.id, v, x: A.x - nx * R, y: A.y - ny * R, nx, ny });
      }
      if (left <= 1e-9) break;
    }
    w.t += dt;
    let any = falling;
    for (const b of live) {
      if (pocketed(b)) {
        b.st = 1; b.vz = 0; any = true;
        log.potted.push(b.id);
        if (w.events) w.events.push({ k: 'pot', a: b.id, p: b.pk, v: Math.hypot(b.vx, b.vy), x: b.x, y: b.y });
      } else if (moving(b)) any = true;
      else b.vx = b.vy = b.wx = b.wy = 0;
    }
    return any;
  }
  function pocketed(b) {
    if (Math.abs(b.y) < HH - 6.5 && Math.abs(b.x) < HW + 2) return false;
    let best = -1, near = Infinity;
    for (let i = 0; i < 6; i++) {
      const p = POCKETS[i], d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < p.r) { b.pk = i; return true; }
      if (d < near) { near = d; best = i; }
    }
    // past the cushions there is nowhere else to go
    if (Math.abs(b.x) > HW + 1.5 || Math.abs(b.y) > HH + 1.5) { b.pk = best; return true; }
    return false;
  }
  /** Over the edge: the ball tips in, knocks against the back of the pocket and is gone. */
  function fall(b, dt) {
    const p = POCKETS[b.pk], lim = p.r - R * 0.98;
    b.vz -= G * 0.62 * dt;
    b.z += b.vz * dt;
    b.x += b.vx * dt; b.y += b.vy * dt;
    const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy);
    if (d > lim) {
      const out = (b.vx * dx + b.vy * dy) / d;
      if (out > 0) { b.vx -= (1.35 * out * dx) / d; b.vy -= (1.35 * out * dy) / d; b.vx *= 0.8; b.vy *= 0.8; }
      // the rim lets it in only as fast as it drops
      const pull = Math.min(1, dt * 26);
      b.x -= (dx / d) * (d - lim) * pull; b.y -= (dy / d) * (d - lim) * pull;
    }
    if (b.m) turn(b, dt);
    if (b.z < -15) { b.st = 2; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; }
  }

  /** Play a shot to its end at once. */
  function run(w, max = 25) {
    let n = Math.round(max / DT);
    while (n-- > 0 && step(w)) { /* rolling */ }
    for (const b of w.balls) { if (b.st === 1) b.st = 2; b.vx = b.vy = b.wx = b.wy = b.wz = 0; }
    w.log.time = w.t;
    return w.log;
  }
  /**
   * Follow only the cue ball until it meets something, for the aim line and for the bots' aim.
   * { path: [[x, y]...], ball: the one it hits or null, x, y: where, o: the way that ball leaves, c: the way the cue ball leaves }
   */
  function firstHit(w, shot, reach = 1200) {
    const v = { balls: w.balls.filter((b) => b.st === 0).map((b) => Object.assign({}, b, { m: null })), t: 0, events: [], log: newLog() };
    strike(v, shot);
    const cue = v.balls.find((b) => b.id === 0), path = [[cue.x, cue.y]];
    let len = 0;
    for (let i = 0; i < 2400; i++) {
      const px = cue.x, py = cue.y, sp = cue.vx, sq = cue.vy;
      v.events.length = 0;
      const on = step(v);
      const e = v.events[0];
      if (e) {
        if (e.k === 'ball') {
          const o = v.balls.find((b) => b.id === (e.a === 0 ? e.b : e.a)), src = w.balls.find((b) => b.id === o.id);
          // the ghost ball: where the cue ball is at the moment they touch
          const dx = e.x - src.x, dy = e.y - src.y, l = Math.hypot(dx, dy) || 1, x = src.x + (dx / l) * D, y = src.y + (dy / l) * D;
          path.push([x, y]);
          const ol = Math.hypot(o.vx, o.vy) || 1, cl = Math.hypot(cue.vx, cue.vy), il = Math.hypot(sp, sq) || 1;
          return { path, ball: o.id, x, y, o: [o.vx / ol, o.vy / ol], ov: ol, c: cl > 0.5 ? [cue.vx / cl, cue.vy / cl] : [0, 0], cv: cl, full: ol / il, bounces: path.length - 2 };
        }
        if (e.k === 'rail') { const nx = e.x + e.nx * R, ny = e.y + e.ny * R; path.push([nx, ny]); len += Math.hypot(nx - px, ny - py); }
        else break;
      } else len += Math.hypot(cue.x - px, cue.y - py);
      if (!on || len > reach) break;
    }
    path.push([cue.x, cue.y]);
    return { path, ball: null, x: cue.x, y: cue.y, bounces: path.length - 2 };
  }

  const api = { R, D, W, H, HW, HH, DT, HEAD, FOOT, VMAX, POCKETS, CUSHIONS, SEGS, CORNER, SIDE, ball, world, clone, rack, get, onTable, free, spot, speed, strike, step, run, firstHit, newLog, moving };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PoolPhysics = api;
})(typeof self !== 'undefined' ? self : this);
