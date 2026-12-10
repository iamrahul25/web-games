/* Buzz Off engine: rigid-body physics for the drawn shield, the hamsters and rocks, plus the bee swarm.
 * Pure JS with no DOM, so the level checker (scripts/check-buzz-off.mjs) can run it headless.
 * World: 360 × 600 units, y down. One fixed step is 1/120 s. */
(function (root) {
  'use strict';
  const W = 360, H = 600, G = 1250, DT = 1 / 120, ITER = 10;
  const LINE_R = 5.5, PART_GAP = 4.4, PET_R = 23, BEE_R = 5.2, HIVE_R = 26;
  const PART_M = 1, PET_M = 34;
  // Bee strength: BEE_M is the mass behind each bump and ram, BEE_PRESS the steady shove while a bee leans on the shield.
  const BEE = { m: 30, press: 110000, ram: 2.7, speed: 235, petM: 20, petMu: 0.8 };
  let BEE_M = BEE.m;
  const SLOP = 0.35, BETA = 0.28;
  const MU = { grass: 0.75, dirt: 0.75, stone: 0.6, wood: 0.7, ice: 0.03, spike: 0.6, mover: 0.9, wall: 0.4, hive: 0.5 };

  function rng(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- geometry ----------
  let cqx = 0, cqy = 0, cqt = 0;
  function closest(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    let t = L ? ((px - ax) * dx + (py - ay) * dy) / L : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    cqx = ax + dx * t; cqy = ay + dy * t; cqt = t;
  }

  function polyFrom(pts, kind) {
    const P = { type: 'p', kind: kind || 'stone', v: pts.map(([x, y]) => ({ x, y })), n: [], x0: 0, y0: 0, x1: 0, y1: 0, mu: MU[kind] ?? 0.7 };
    refreshPoly(P);
    return P;
  }
  function refreshPoly(P) {
    const v = P.v, L = v.length;
    let cx = 0, cy = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of v) { cx += p.x; cy += p.y; if (p.x < x0) x0 = p.x; if (p.x > x1) x1 = p.x; if (p.y < y0) y0 = p.y; if (p.y > y1) y1 = p.y; }
    cx /= L; cy /= L;
    P.cx = cx; P.cy = cy; P.x0 = x0; P.y0 = y0; P.x1 = x1; P.y1 = y1;
    for (let i = 0; i < L; i++) {
      const a = v[i], b = v[(i + 1) % L];
      let nx = b.y - a.y, ny = -(b.x - a.x);
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      if (nx * ((a.x + b.x) / 2 - cx) + ny * ((a.y + b.y) / 2 - cy) < 0) { nx = -nx; ny = -ny; }
      P.n[i] = { x: nx, y: ny };
    }
  }

  // Circle against a convex polygon. Sets hit = { nx, ny, pen } (normal points from the polygon to the circle).
  const hit = { nx: 0, ny: 0, pen: 0 };
  function circlePoly(px, py, r, P) {
    if (px + r < P.x0 || px - r > P.x1 || py + r < P.y0 || py - r > P.y1) return false;
    const v = P.v, n = P.n, L = v.length;
    let best = -1e9, bi = 0;
    for (let i = 0; i < L; i++) {
      const s = n[i].x * (px - v[i].x) + n[i].y * (py - v[i].y);
      if (s > r) return false;
      if (s > best) { best = s; bi = i; }
    }
    if (best <= 0) { hit.nx = n[bi].x; hit.ny = n[bi].y; hit.pen = r - best; return true; }
    let md = 1e18, qx = 0, qy = 0;
    for (let i = 0; i < L; i++) {
      const a = v[i], b = v[(i + 1) % L];
      closest(px, py, a.x, a.y, b.x, b.y);
      const d = (px - cqx) * (px - cqx) + (py - cqy) * (py - cqy);
      if (d < md) { md = d; qx = cqx; qy = cqy; }
    }
    const d = Math.sqrt(md);
    if (d >= r) return false;
    if (d < 1e-6) { hit.nx = n[bi].x; hit.ny = n[bi].y; hit.pen = r; return true; }
    hit.nx = (px - qx) / d; hit.ny = (py - qy) / d; hit.pen = r - d;
    return true;
  }
  function circleCircle(ax, ay, ar, bx, by, br) {
    const dx = ax - bx, dy = ay - by, d2 = dx * dx + dy * dy, R = ar + br;
    if (d2 >= R * R) return false;
    const d = Math.sqrt(d2);
    if (d < 1e-6) { hit.nx = 0; hit.ny = -1; hit.pen = R; return true; }
    hit.nx = dx / d; hit.ny = dy / d; hit.pen = R - d;
    return true;
  }
  function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }

  /** Spread a drawn stroke into evenly spaced points (the shield's circles). */
  function resample(pts, gap) {
    if (!pts.length) return [];
    const out = [[pts[0][0], pts[0][1]]];
    let carry = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const L = Math.hypot(bx - ax, by - ay);
      let d = gap - carry;
      while (d <= L) { out.push([ax + ((bx - ax) * d) / L, ay + ((by - ay) * d) / L]); d += gap; }
      carry = L - (d - gap);
    }
    const last = pts[pts.length - 1], tail = out[out.length - 1];
    if (Math.hypot(last[0] - tail[0], last[1] - tail[1]) > gap * 0.35) out.push([last[0], last[1]]);
    return out;
  }
  function strokeLength(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }

  // ---------- bodies ----------
  function makeBody(kind, x, y, parts, m, I, mu) {
    const b = { kind, x, y, a: 0, vx: 0, vy: 0, w: 0, im: m ? 1 / m : 0, ii: I ? 1 / I : 0, m, parts, wp: parts.map(() => ({ x: 0, y: 0 })), mu, x0: 0, y0: 0, x1: 0, y1: 0, pvx: 0, pvy: 0, pw: 0, out: false };
    placeBody(b);
    return b;
  }
  function placeBody(b) {
    const c = Math.cos(b.a), s = Math.sin(b.a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < b.parts.length; i++) {
      const p = b.parts[i], q = b.wp[i];
      q.x = b.x + p.x * c - p.y * s; q.y = b.y + p.x * s + p.y * c;
      if (q.x - p.r < x0) x0 = q.x - p.r; if (q.x + p.r > x1) x1 = q.x + p.r;
      if (q.y - p.r < y0) y0 = q.y - p.r; if (q.y + p.r > y1) y1 = q.y + p.r;
    }
    b.x0 = x0; b.y0 = y0; b.x1 = x1; b.y1 = y1;
  }
  function lineBody(points) {
    const rs = resample(points, PART_GAP);
    let cx = 0, cy = 0;
    for (const [x, y] of rs) { cx += x; cy += y; }
    cx /= rs.length; cy /= rs.length;
    const parts = rs.map(([x, y]) => ({ x: x - cx, y: y - cy, r: LINE_R }));
    const m = parts.length * PART_M;
    let I = 0;
    for (const p of parts) I += PART_M * (p.x * p.x + p.y * p.y + 0.5 * LINE_R * LINE_R);
    const b = makeBody('line', cx, cy, parts, m, Math.max(I, 1), 0.7);
    b.local = rs.map(([x, y]) => [x - cx, y - cy]);
    return b;
  }

  // ---------- simulation ----------
  function create(level, seed) {
    const R = rng(seed || 1);
    const sim = {
      level, state: 'draw', t: 0, time: level.time || 10, left: level.time || 10,
      statics: [], movers: [], hazards: (level.hazards || []).map((h) => Object.assign({}, h)), nodraw: level.nodraw || [],
      bodies: [], pets: [], rocks: [], line: null, bees: [], hives: [], ev: [], why: '', loseAt: 0, winAt: 0, spawned: 0,
      beeCount: level.bees || 12, beeSpeed: BEE.speed * (level.speed || 1),
    };
    // world edges
    sim.statics.push(polyFrom([[-200, -200], [0, -200], [0, H + 400], [-200, H + 400]], 'wall'));
    sim.statics.push(polyFrom([[W, -200], [W + 200, -200], [W + 200, H + 400], [W, H + 400]], 'wall'));
    sim.statics.push(polyFrom([[-200, -200], [W + 200, -200], [W + 200, 0], [-200, 0]], 'wall'));
    sim.edges = 3;
    for (const b of level.blocks || []) {
      const pts = b.pts || [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
      const P = polyFrom(pts, b.kind);
      P.src = b;
      sim.statics.push(P);
    }
    for (const m of level.movers || []) {
      const P = polyFrom(m.pts.map(([x, y]) => [x + m.x, y + m.y]), 'mover');
      P.m = m; P.local = m.pts; P.ox = m.x; P.oy = m.y; P.vx = 0; P.vy = 0; P.w = 0; P.ang = 0; P.px = m.x; P.py = m.y;
      sim.movers.push(P);
    }
    for (const h of level.hives || []) {
      const hv = { x: h.x, y: h.y, r: HIVE_R, kind: 'hive', type: 'c', mu: MU.hive, hang: h.hang, mx: h.x + (h.mx || 0), my: h.y + (h.my ?? 12), shake: 0 };
      sim.hives.push(hv);
      sim.statics.push(hv);
    }
    for (const p of level.pets || []) {
      const b = makeBody('pet', p.x, p.y, [{ x: 0, y: 0, r: PET_R }], BEE.petM, 0, BEE.petMu);
      b.mood = 0; b.stung = 0; b.alive = true; b.look = 0; b.face = p.face || 1;
      sim.pets.push(b); sim.bodies.push(b);
    }
    for (const r of level.rocks || []) {
      const m = 0.22 * r.r * r.r;
      const b = makeBody('rock', r.x, r.y, [{ x: 0, y: 0, r: r.r }], m, 0.5 * m * r.r * r.r, 0.6);
      sim.rocks.push(b); sim.bodies.push(b);
    }

    // ----- drawing checks -----
    sim.canDraw = function (x, y) {
      const r = LINE_R;
      if (x < r || x > W - r || y < r || y > H - r) return false;
      for (const z of sim.nodraw) if (x > z.x - r && x < z.x + z.w + r && y > z.y - r && y < z.y + z.h + r) return false;
      for (let i = sim.edges; i < sim.statics.length; i++) {
        const s = sim.statics[i];
        if (s.type === 'c') { if (Math.hypot(x - s.x, y - s.y) < s.r + r + 1) return false; }
        else if (circlePoly(x, y, r + 0.5, s)) return false;
      }
      for (const s of sim.movers) if (circlePoly(x, y, r + 0.5, s)) return false;
      for (const b of sim.bodies) if (Math.hypot(x - b.wp[0].x, y - b.wp[0].y) < b.parts[0].r + r + 1.5) return false;
      return true;
    };
    sim.segClear = function (ax, ay, bx, by) {
      const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 2));
      for (let i = 1; i <= n; i++) if (!sim.canDraw(ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n)) return false;
      return true;
    };

    sim.release = function (points) {
      if (sim.state !== 'draw') return;
      if (points && points.length > 1) {
        sim.line = lineBody(points);
        sim.bodies.push(sim.line);
        sim.ink = strokeLength(points);
      } else sim.ink = 0;
      sim.state = 'run';
      sim.ev.push({ t: 'start' });
    };

    // ----- movers -----
    function moveMovers() {
      for (const P of sim.movers) {
        const m = P.m, t = sim.t;
        if (m.spin) {
          const ang = (m.phase || 0) + m.spin * t, c = Math.cos(ang), s = Math.sin(ang);
          P.v.forEach((v, i) => { const [lx, ly] = P.local[i]; v.x = m.x + lx * c - ly * s; v.y = m.y + lx * s + ly * c; });
          P.vx = 0; P.vy = 0; P.w = m.spin; P.px = m.x; P.py = m.y; P.ang = ang;
        } else {
          const k = (Math.PI * 2) / (m.period || 4), ph = k * t + (m.phase || 0), o = Math.sin(ph), dv = Math.cos(ph) * k;
          const x = m.x + (m.dx || 0) * o, y = m.y + (m.dy || 0) * o;
          P.v.forEach((v, i) => { v.x = x + P.local[i][0]; v.y = y + P.local[i][1]; });
          P.vx = (m.dx || 0) * dv; P.vy = (m.dy || 0) * dv; P.w = 0; P.px = x; P.py = y;
        }
        refreshPoly(P);
      }
    }

    // ----- contacts -----
    let contacts = [];
    function addContact(A, B, kin, px, py, nx, ny, pen, mu, e) {
      contacts.push({ A, B, kin, px, py, nx, ny, pen, mu, e, jn: 0, jt: 0, pj: 0 });
    }
    function collide() {
      contacts = [];
      const all = sim.statics, mv = sim.movers;
      for (const b of sim.bodies) {
        if (b.out) continue;
        for (let i = 0; i < b.parts.length; i++) {
          const q = b.wp[i], r = b.parts[i].r;
          for (const s of all) {
            if (s.type === 'c') {
              if (circleCircle(q.x, q.y, r, s.x, s.y, s.r)) addContact(b, null, null, q.x - hit.nx * r, q.y - hit.ny * r, hit.nx, hit.ny, hit.pen, Math.sqrt(b.mu * s.mu), 0.1);
            } else if (circlePoly(q.x, q.y, r, s)) {
              addContact(b, null, null, q.x - hit.nx * r, q.y - hit.ny * r, hit.nx, hit.ny, hit.pen, Math.sqrt(b.mu * s.mu), 0.1);
              if (s.kind === 'spike' && b.kind === 'pet') lose(b, 'spikes');
            }
          }
          for (const s of mv) if (circlePoly(q.x, q.y, r, s)) addContact(b, null, s, q.x - hit.nx * r, q.y - hit.ny * r, hit.nx, hit.ny, hit.pen, Math.sqrt(b.mu * s.mu), 0.05);
        }
      }
      const bs = sim.bodies;
      for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
        const A = bs[i], B = bs[j];
        if (A.out || B.out || A.x1 < B.x0 || B.x1 < A.x0 || A.y1 < B.y0 || B.y1 < A.y0) continue;
        // keep the many-part body as B so its parts are looped inside
        for (let a = 0; a < A.parts.length; a++) {
          const qa = A.wp[a], ra = A.parts[a].r;
          if (qa.x + ra < B.x0 || qa.x - ra > B.x1 || qa.y + ra < B.y0 || qa.y - ra > B.y1) continue;
          for (let c = 0; c < B.parts.length; c++) {
            const qb = B.wp[c], rb = B.parts[c].r;
            if (circleCircle(qa.x, qa.y, ra, qb.x, qb.y, rb)) {
              const px = qa.x - hit.nx * ra, py = qa.y - hit.ny * ra;
              if ((A.kind === 'rock' && B.kind === 'pet') || (A.kind === 'pet' && B.kind === 'rock')) {
                const rv = (A.vx - B.vx) * hit.nx + (A.vy - B.vy) * hit.ny;
                if (rv < -330) lose(A.kind === 'pet' ? A : B, 'bonk');
              }
              addContact(A, B, null, px, py, hit.nx, hit.ny, hit.pen, Math.sqrt(A.mu * B.mu), 0.1);
            }
          }
        }
      }
    }
    function applyImp(b, rx, ry, jx, jy) {
      b.vx += jx * b.im; b.vy += jy * b.im; b.w += b.ii * (rx * jy - ry * jx);
    }
    function applyPseudo(b, rx, ry, jx, jy) {
      b.pvx += jx * b.im; b.pvy += jy * b.im; b.pw += b.ii * (rx * jy - ry * jx);
    }
    function solve() {
      for (const c of contacts) {
        const A = c.A, B = c.B, nx = c.nx, ny = c.ny, tx = -ny, ty = nx;
        c.rax = c.px - A.x; c.ray = c.py - A.y;
        const rnA = c.rax * ny - c.ray * nx, rtA = c.rax * ty - c.ray * tx;
        let kn = A.im + A.ii * rnA * rnA, kt = A.im + A.ii * rtA * rtA;
        if (B) {
          c.rbx = c.px - B.x; c.rby = c.py - B.y;
          const rnB = c.rbx * ny - c.rby * nx, rtB = c.rbx * ty - c.rby * tx;
          kn += B.im + B.ii * rnB * rnB; kt += B.im + B.ii * rtB * rtB;
        }
        c.kn = kn > 0 ? 1 / kn : 0; c.kt = kt > 0 ? 1 / kt : 0;
        const vn = relV(c, nx, ny);
        c.rest = vn < -90 ? -c.e * vn : 0;
        c.bias = (BETA / DT) * Math.max(0, c.pen - SLOP);
        if (c.bias > 400) c.bias = 400;
        if (vn < -160) c.imp = -vn;
      }
      for (let it = 0; it < ITER; it++) {
        for (const c of contacts) {
          if (!c.kn) continue;
          const A = c.A, B = c.B, nx = c.nx, ny = c.ny;
          // normal
          const vn = relV(c, nx, ny);
          let l = (c.rest - vn) * c.kn;
          const jn = Math.max(0, c.jn + l); l = jn - c.jn; c.jn = jn;
          applyImp(A, c.rax, c.ray, nx * l, ny * l);
          if (B) applyImp(B, c.rbx, c.rby, -nx * l, -ny * l);
          // friction
          const tx = -ny, ty = nx, vt = relV(c, tx, ty);
          let lt = -vt * c.kt;
          const mx = c.mu * c.jn, jt = Math.max(-mx, Math.min(mx, c.jt + lt)); lt = jt - c.jt; c.jt = jt;
          applyImp(A, c.rax, c.ray, tx * lt, ty * lt);
          if (B) applyImp(B, c.rbx, c.rby, -tx * lt, -ty * lt);
          // position (pseudo velocity)
          let pv = A.pvx * nx + A.pvy * ny + A.pw * (c.rax * ny - c.ray * nx);
          if (B) pv -= B.pvx * nx + B.pvy * ny + B.pw * (c.rbx * ny - c.rby * nx);
          let pl = (c.bias - pv) * c.kn;
          const pj = Math.max(0, c.pj + pl); pl = pj - c.pj; c.pj = pj;
          applyPseudo(A, c.rax, c.ray, nx * pl, ny * pl);
          if (B) applyPseudo(B, c.rbx, c.rby, -nx * pl, -ny * pl);
        }
      }
    }
    function relV(c, nx, ny) {
      const A = c.A, B = c.B;
      let vx = A.vx - A.w * c.ray, vy = A.vy + A.w * c.rax;
      if (B) { vx -= B.vx - B.w * c.rby; vy -= B.vy + B.w * c.rbx; }
      else if (c.kin) { const k = c.kin; vx -= k.vx - k.w * (c.py - k.py); vy -= k.vy + k.w * (c.px - k.px); }
      return vx * nx + vy * ny;
    }

    function lose(pet, why) {
      if (sim.state !== 'run' || !pet.alive) return;
      pet.alive = false; pet.hurt = why;
      sim.state = 'lost'; sim.why = why; sim.loseAt = sim.t;
      sim.ev.push({ t: 'lose', why, x: pet.x, y: pet.y });
    }

    // ----- bee navigation: a distance field to each hamster around everything solid, the shield included -----
    const CS = 4, GW = Math.ceil(W / CS), GH = Math.ceil(H / CS), INF = 1e9;
    const baseGrid = new Uint8Array(GW * GH);
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const x = (i + 0.5) * CS, y = (j + 0.5) * CS;
      for (let s = sim.edges; s < sim.statics.length; s++) {
        const st = sim.statics[s];
        if (st.type === 'p' && circlePoly(x, y, BEE_R, st)) { baseGrid[j * GW + i] = 1; break; }
      }
    }
    const grid = new Uint8Array(GW * GH), queue = new Int32Array(GW * GH);
    sim.fields = [];
    function markCircle(x, y, r) {
      const i0 = Math.max(0, Math.floor((x - r) / CS)), i1 = Math.min(GW - 1, Math.floor((x + r) / CS));
      const j0 = Math.max(0, Math.floor((y - r) / CS)), j1 = Math.min(GH - 1, Math.floor((y + r) / CS));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const cx = (i + 0.5) * CS - x, cy = (j + 0.5) * CS - y;
        if (cx * cx + cy * cy < r * r) grid[j * GW + i] = 1;
      }
    }
    function buildFields() {
      grid.set(baseGrid);
      if (sim.line && !sim.line.out) for (const q of sim.line.wp) markCircle(q.x, q.y, LINE_R + BEE_R + 0.3);
      for (const r of sim.rocks) if (!r.out) markCircle(r.x, r.y, r.parts[0].r + BEE_R);
      for (const m of sim.movers) for (let j = Math.max(0, Math.floor(m.y0 / CS) - 1); j <= Math.min(GH - 1, Math.floor(m.y1 / CS) + 1); j++)
        for (let i = Math.max(0, Math.floor(m.x0 / CS) - 1); i <= Math.min(GW - 1, Math.floor(m.x1 / CS) + 1); i++)
          if (circlePoly((i + 0.5) * CS, (j + 0.5) * CS, BEE_R, m)) grid[j * GW + i] = 1;
      sim.fields = sim.pets.map((p) => {
        const d = new Float32Array(GW * GH).fill(INF);
        if (p.out) return d;
        const pi = Math.min(GW - 1, Math.max(0, Math.floor(p.x / CS))), pj = Math.min(GH - 1, Math.max(0, Math.floor(p.y / CS)));
        let qh = 0, qt = 0;
        // seed every open cell touching the hamster
        const rr = PET_R + BEE_R + CS;
        for (let j = pj - 9; j <= pj + 9; j++) for (let i = pi - 9; i <= pi + 9; i++) {
          if (i < 0 || j < 0 || i >= GW || j >= GH) continue;
          const k = j * GW + i;
          if (grid[k]) continue;
          if (Math.hypot((i + 0.5) * CS - p.x, (j + 0.5) * CS - p.y) < rr) { d[k] = 0; queue[qt++] = k; }
        }
        while (qh < qt) {
          const k = queue[qh++], i = k % GW, j = (k / GW) | 0, nd = d[k] + 1;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
            if (!di && !dj) continue;
            const ni = i + di, nj = j + dj;
            if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
            const nk = nj * GW + ni;
            if (grid[nk] || d[nk] <= nd) continue;
            if (di && dj && (grid[j * GW + ni] || grid[nj * GW + i])) continue; // no corner cutting
            d[nk] = nd; queue[qt++] = nk;
          }
        }
        return d;
      });
      sim.fieldT = sim.t;
    }
    // Direction to fly along the field from (x, y), or null when the hamster can't be reached from here.
    function flow(fi, x, y) {
      const d = sim.fields[fi];
      if (!d) return null;
      const i = Math.floor(x / CS), j = Math.floor(y / CS);
      let best = INF, bx = 0, by = 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue;
        const v = d[nj * GW + ni] + (di && dj ? 0.4 : 0);
        if (v < best) { best = v; bx = (ni + 0.5) * CS; by = (nj + 0.5) * CS; }
      }
      if (best >= INF) return null;
      if (best < 1) return 0;
      const dx = bx - x, dy = by - y, l = Math.hypot(dx, dy) || 1;
      flowX = dx / l; flowY = dy / l;
      return best;
    }
    let flowX = 0, flowY = 0;

    // ----- bees -----
    // Bees pile in from their hive's side, so the whole swarm shoves the same way.
    function attackAngle(hv) {
      let p = sim.pets[0], bd = 1e18;
      for (const q of sim.pets) { const d = (q.x - hv.x) ** 2 + (q.y - hv.y) ** 2; if (d < bd) { bd = d; p = q; } }
      let a = Math.atan2(hv.y - p.y, hv.x - p.x);
      if (a > -0.15 && a < Math.PI / 2) a = -0.15; else if (a >= Math.PI / 2) a = Math.PI + 0.15;
      return a;
    }
    function spawnBee() {
      const hv = sim.hives[sim.spawned % sim.hives.length];
      sim.spawned++;
      const a = Math.PI / 2 + (R() - 0.5) * 2.2;
      const sp = 120 + R() * 80;
      sim.bees.push({
        x: hv.mx + (R() - 0.5) * 8, y: hv.my + (R() - 0.5) * 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        px: hv.mx, py: hv.my, sp: sim.beeSpeed * (0.85 + R() * 0.3), wa: R() * 6.28, best: 1e9, chk: 0.5 + R() * 0.3, search: 0, sx: 0, sy: 0,
        ph: R() * 6.28, hive: hv, gone: false, side: R() < 0.5 ? -1 : 1,
        // where round the hamster this bee likes to attack from: above and both sides
        ang: attackAngle(hv) + (R() - 0.5) * 1.5, press: 0, pressMax: 0.3 + R() * 0.45, back: 0, charge: 0, flip: 0.8 + R() * 1.4, touch: false, cnx: 0, cny: 0,
      });
      hv.shake = 1;
      sim.ev.push({ t: 'bee', x: hv.mx, y: hv.my });
    }
    function target(b) {
      let best = null, bd = 1e18;
      for (const p of sim.pets) {
        const d = (p.x - b.x) ** 2 + (p.y - b.y) ** 2;
        if ((p.alive || sim.state === 'lost') && d < bd) { bd = d; best = p; }
      }
      return best;
    }
    function stepBees() {
      const n = sim.bees.length;
      const lineB = sim.line;
      for (let i = 0; i < n; i++) {
        const b = sim.bees[i];
        if (b.gone) continue;
        b.px = b.x; b.py = b.y;
        let dx, dy, sp = b.sp;
        if (sim.state === 'won') {
          // fly home, then vanish
          dx = b.hive.mx - b.x; dy = b.hive.my - b.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 14) { b.gone = true; continue; }
          dx /= d; dy /= d; sp *= 1.3;
        } else {
          const p = target(b);
          if (!p) continue;
          dx = p.x - b.x; dy = p.y - b.y;
          const d = Math.hypot(dx, dy) || 1;
          dx /= d; dy /= d;
          const run = sim.state === 'run';
          const fd = run ? flow(sim.pets.indexOf(p), b.x, b.y) : 0;
          if (run && fd === null && d < 130 && !b.touch && b.charge <= 0) {
            // no way in yet: spread round the shield and attack from this bee's own side
            const tx = p.x + Math.cos(b.ang) * 46 - b.x, ty = p.y + Math.sin(b.ang) * 46 - b.y, tl = Math.hypot(tx, ty) || 1;
            if (tl > 14) { dx = dx * 0.35 + (tx / tl) * 0.65; dy = dy * 0.35 + (ty / tl) * 0.65; }
          } else if (fd !== null && fd > 0 && b.search <= 0) { dx = flowX * 0.88 + dx * 0.12; dy = flowY * 0.88 + dy * 0.12; }
          if (run && b.touch) {
            // leaning on the shield: crawl along it to probe its edges, and keep shoving
            b.press += DT; b.flip -= DT;
            if (b.flip <= 0) { b.flip = 0.7 + R() * 1.3; if (R() < 0.45) b.side = -b.side; }
            const tx = -b.cny * b.side, ty = b.cnx * b.side;
            dx = dx * 0.6 + tx * 0.75 - b.cnx * 0.25; dy = dy * 0.6 + ty * 0.75 - b.cny * 0.25;
            if (b.press > b.pressMax) { b.press = 0; b.pressMax = 0.3 + R() * 0.5; b.back = 0.12 + R() * 0.1; b.bnx = b.cnx; b.bny = b.cny; }
          } else b.press = Math.max(0, b.press - DT * 0.5);
          if (b.back > 0) { b.back -= DT; dx = b.bnx; dy = b.bny; sp *= 1.1; if (b.back <= 0) b.charge = 0.32; }
          else if (b.charge > 0) { b.charge -= DT; dx = p.x - b.x; dy = p.y - b.y; sp *= BEE.ram; }
          // stuck far away? fly off sideways for a moment to find a way round
          b.chk -= DT;
          if (b.chk <= 0) {
            b.chk = 0.45 + R() * 0.25;
            if (d > b.best - 10 && run && fd === null && !b.touch && d > 90) {
              b.search = 0.35 + R() * 0.5;
              if (R() < 0.3) b.side = -b.side;
              const up = R() < 0.55 ? -0.6 : 0.25;
              b.sx = -dy * b.side + dx * -0.35; b.sy = dx * b.side + up;
              const l = Math.hypot(b.sx, b.sy) || 1; b.sx /= l; b.sy /= l;
              b.best = 1e9;
            } else b.best = Math.min(b.best, d);
          }
          if (b.search > 0) { b.search -= DT; dx = b.sx; dy = b.sy; }
          if (sim.state === 'lost') sp *= 0.8;
        }
        // wander
        b.wa += (R() - 0.5) * 9 * DT * 6;
        dx += Math.cos(b.wa) * 0.35; dy += Math.sin(b.wa) * 0.35;
        // separation
        for (let j = 0; j < n; j++) {
          if (j === i) continue;
          const o = sim.bees[j]; if (o.gone) continue;
          const ex = b.x - o.x, ey = b.y - o.y, e2 = ex * ex + ey * ey;
          if (e2 < 100 && e2 > 0.01) { const e = Math.sqrt(e2); dx += (ex / e) * (1 - e / 10) * 0.9; dy += (ey / e) * (1 - e / 10) * 0.9; }
        }
        const l = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, (b.charge > 0 || b.back > 0 ? 14 : 5) * DT * (sim.state === 'won' ? 2 : 1));
        b.vx += ((dx / l) * sp - b.vx) * k;
        b.vy += ((dy / l) * sp - b.vy) * k;
        { const bs = Math.hypot(b.vx, b.vy); if (bs > 700) { b.vx *= 700 / bs; b.vy *= 700 / bs; } } // never fast enough to skip through a wall
        b.x += b.vx * DT; b.y += b.vy * DT;
        if (sim.state === 'won') continue;
        // world edges
        if (b.x < BEE_R) { b.x = BEE_R; b.vx = Math.abs(b.vx) * 0.5; }
        if (b.x > W - BEE_R) { b.x = W - BEE_R; b.vx = -Math.abs(b.vx) * 0.5; }
        if (b.y < BEE_R) { b.y = BEE_R; b.vy = Math.abs(b.vy) * 0.5; }
        if (b.y > H + 30) { b.y = H + 30; b.vy = -Math.abs(b.vy); }
        // shield: a chain of capsules
        b.touch = false;
        if (lineB && !lineB.out) beeLine(b, lineB);
        for (const r of sim.rocks) if (!r.out && circleCircle(b.x, b.y, BEE_R, r.x, r.y, r.parts[0].r)) {
          b.x += hit.nx * hit.pen; b.y += hit.ny * hit.pen;
          const vn = (b.vx - r.vx) * hit.nx + (b.vy - r.vy) * hit.ny;
          if (vn < 0) { b.vx -= 1.2 * vn * hit.nx; b.vy -= 1.2 * vn * hit.ny; applyImp(r, b.x - r.x, b.y - r.y, hit.nx * vn * BEE_M, hit.ny * vn * BEE_M); }
        }
        for (let s = sim.edges; s < sim.statics.length; s++) {
          const st = sim.statics[s];
          if (st.type === 'c') continue;
          if (circlePoly(b.x, b.y, BEE_R, st)) {
            b.x += hit.nx * hit.pen; b.y += hit.ny * hit.pen;
            const vn = b.vx * hit.nx + b.vy * hit.ny;
            if (vn < 0) { b.vx -= 1.2 * vn * hit.nx; b.vy -= 1.2 * vn * hit.ny; }
          }
        }
        for (const st of sim.movers) if (circlePoly(b.x, b.y, BEE_R, st)) {
          b.x += hit.nx * hit.pen; b.y += hit.ny * hit.pen;
          const vn = b.vx * hit.nx + b.vy * hit.ny;
          if (vn < 0) { b.vx -= 1.2 * vn * hit.nx; b.vy -= 1.2 * vn * hit.ny; }
        }
        // sting
        for (const p of sim.pets) {
          if (p.out) continue;
          const ex = b.x - p.x, ey = b.y - p.y, d = Math.hypot(ex, ey);
          if (d < PET_R + BEE_R) {
            if (sim.state === 'run' && p.alive) { p.stung++; sim.ev.push({ t: 'sting', x: b.x, y: b.y }); lose(p, 'sting'); }
            else if (d > 0.01) { b.x = p.x + (ex / d) * (PET_R + BEE_R); b.y = p.y + (ey / d) * (PET_R + BEE_R); if (sim.state === 'lost' && R() < 0.02) p.stung++; }
          }
        }
      }
    }
    function beeLine(b, L) {
      const rr = LINE_R + BEE_R;
      if (b.x < L.x0 - rr || b.x > L.x1 + rr || b.y < L.y0 - rr || b.y > L.y1 + rr) return;
      const wp = L.wp;
      for (let pass = 0; pass < 2; pass++) {
        let bd = 1e18, bi = -1, qx = 0, qy = 0;
        for (let i = 0; i + 1 < wp.length; i++) {
          const a = wp[i], c = wp[i + 1];
          closest(b.x, b.y, a.x, a.y, c.x, c.y);
          const d = (b.x - cqx) ** 2 + (b.y - cqy) ** 2;
          if (d < bd) { bd = d; bi = i; qx = cqx; qy = cqy; }
        }
        if (wp.length === 1) { bd = (b.x - wp[0].x) ** 2 + (b.y - wp[0].y) ** 2; qx = wp[0].x; qy = wp[0].y; bi = 0; }
        if (bi < 0 || bd >= rr * rr) return;
        const d = Math.sqrt(bd);
        let nx, ny;
        if (d > 1e-6) { nx = (b.x - qx) / d; ny = (b.y - qy) / d; } else { nx = 0; ny = -1; }
        // which side was the bee on a moment ago? never let it tunnel through
        if (wp.length > 1) {
          const a = wp[bi], c = wp[bi + 1], sx = c.x - a.x, sy = c.y - a.y;
          const s0 = sx * (b.py - a.y) - sy * (b.px - a.x), s1 = sx * (b.y - a.y) - sy * (b.x - a.x);
          if (s0 * s1 < 0 && cqt > 0.02 && cqt < 0.98) {
            const l = Math.hypot(sx, sy) || 1; nx = -sy / l; ny = sx / l;
            if (nx * (b.px - a.x) + ny * (b.py - a.y) < 0) { nx = -nx; ny = -ny; }
            const off = nx * (b.x - a.x) + ny * (b.y - a.y);
            b.x += nx * (rr - off); b.y += ny * (rr - off);
          } else { b.x = qx + nx * rr; b.y = qy + ny * rr; }
        } else { b.x = qx + nx * rr; b.y = qy + ny * rr; }
        const rx = qx - L.x, ry = qy - L.y;
        const lvx = L.vx - L.w * ry, lvy = L.vy + L.w * rx;
        const vn = (b.vx - lvx) * nx + (b.vy - lvy) * ny;
        b.touch = true; b.cnx = nx; b.cny = ny;
        if (sim.state === 'run') applyImp(L, rx, ry, -nx * BEE.press * DT, -ny * BEE.press * DT);
        if (vn < 0) {
          b.vx -= 1.3 * vn * nx; b.vy -= 1.3 * vn * ny;
          if (sim.state === 'run') applyImp(L, rx, ry, nx * vn * BEE_M * 1.3, ny * vn * BEE_M * 1.3);
          if (b.charge > 0) b.charge = 0;
          if (vn < -60) sim.ev.push({ t: 'hit', x: qx + nx * LINE_R, y: qy + ny * LINE_R, k: -vn });
        }
      }
    }

    // ----- step -----
    sim.step = function () {
      if (sim.state === 'draw') return;
      sim.t += DT;
      const running = sim.state === 'run';
      if (running) sim.left = Math.max(0, sim.time - sim.t);
      // bees leave the hive over the first second and a bit
      const spawnSpan = Math.min(1.6, 0.06 * sim.beeCount);
      while (sim.spawned < sim.beeCount && sim.t >= (sim.spawned / sim.beeCount) * spawnSpan + 0.15) spawnBee();
      for (const h of sim.hives) h.shake = Math.max(0, h.shake - DT * 3);
      moveMovers();
      for (const b of sim.bodies) {
        if (b.out) continue;
        b.vy += G * DT;
        b.vx *= 1 / (1 + DT * 0.08); b.vy *= 1 / (1 + DT * 0.08); b.w *= 1 / (1 + DT * 0.8);
        if (b.kind === 'pet' && !b.alive && b.hurt !== 'sting' && b.hurt !== 'bonk') { b.vx *= 0.9; b.vy *= 0.85; } // sinking in water/lava
      }
      collide();
      solve();
      for (const c of contacts) if (c.imp && c.imp > 160) sim.ev.push({ t: 'thud', x: c.px, y: c.py, k: c.imp, kind: c.A.kind });
      for (const b of sim.bodies) {
        if (b.out) continue;
        const sp = Math.hypot(b.vx, b.vy);
        // the shield can be thrown hard, but never fast enough to skip through a thin wall in one step
        const cap = b === sim.line ? 900 : 2400;
        if (sp > cap) { b.vx *= cap / sp; b.vy *= cap / sp; }
        if (b === sim.line && Math.abs(b.w) > 14) b.w = Math.sign(b.w) * 14;
        b.x += (b.vx + b.pvx) * DT; b.y += (b.vy + b.pvy) * DT; b.a += (b.w + b.pw) * DT;
        b.pvx = b.pvy = b.pw = 0;
        placeBody(b);
        if (b.y0 > H + 60) { b.out = true; if (b.kind === 'pet') lose(b, 'fall'); }
      }
      // hazards
      for (const p of sim.pets) {
        if (p.out) continue;
        for (const hz of sim.hazards) {
          if (hz.t === 'water' || hz.t === 'lava') {
            if (p.x > hz.x && p.x < hz.x + hz.w && p.y + PET_R * 0.3 > hz.y && p.y < hz.y + hz.h + 40) {
              if (p.alive && sim.state === 'run') { sim.ev.push({ t: hz.t === 'water' ? 'splash' : 'sizzle', x: p.x, y: hz.y }); lose(p, hz.t); }
            }
          }
        }
      }
      if (sim.state === 'run' && (sim.fieldT === undefined || sim.t - sim.fieldT > 0.25)) buildFields();
      stepBees();
      if (sim.state === 'run' && sim.t >= sim.time) {
        sim.state = 'won'; sim.winAt = sim.t;
        sim.ev.push({ t: 'win' });
      }
    };
    moveMovers();
    return sim;
  }

  root.BuzzEngine = { BEE, setBee(o) { Object.assign(BEE, o); BEE_M = BEE.m; }, create, resample, strokeLength, W, H, DT, LINE_R, PET_R, BEE_R, HIVE_R, PART_GAP, inRect };
})(typeof window !== 'undefined' ? window : globalThis);
