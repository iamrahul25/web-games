/* Loop Line engine: track geometry and train timing, shared by the game and the level generator. */
(function (root) {
  'use strict';
  const BW = 400, BH = 640;          // board size in world units
  const STEP = 3;                    // track is resampled every STEP units
  const GAP = 15;                    // distance between car centres
  const SPEED = 62;                  // units per second at speed 1
  const HIT = 12.5;                  // cars closer than this collide
  const DEPOT = 22;                  // station radius (cars inside a station are hidden)
  const COLORS = [
    { main: '#ef4444', dark: '#b91c1c', light: '#fca5a5', name: 'red' },
    { main: '#3b82f6', dark: '#1d4ed8', light: '#93c5fd', name: 'blue' },
    { main: '#f59e0b', dark: '#b45309', light: '#fcd34d', name: 'yellow' },
    { main: '#10b981', dark: '#047857', light: '#6ee7b7', name: 'green' },
    { main: '#a855f7', dark: '#7e22ce', light: '#d8b4fe', name: 'purple' },
  ];

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  /** Smooth a polyline (Chaikin) while keeping its end points. */
  function smooth(pts, n = 2) {
    let p = pts;
    for (let k = 0; k < n; k++) {
      if (p.length < 3) break;
      const q = [p[0]];
      for (let i = 0; i < p.length - 1; i++) {
        const [ax, ay] = p[i], [bx, by] = p[i + 1];
        q.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
      }
      q.push(p[p.length - 1]);
      p = q;
    }
    return p;
  }

  /** Resample a polyline at equal spacing; returns {x, y, a (angle), len}. */
  function resample(pts) {
    const xs = [pts[0][0]], ys = [pts[0][1]];
    let need = STEP;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const seg = Math.hypot(bx - ax, by - ay);
      let pos = 0;
      while (seg - pos >= need) {
        pos += need;
        const k = pos / seg;
        xs.push(ax + (bx - ax) * k); ys.push(ay + (by - ay) * k);
        need = STEP;
      }
      need -= seg - pos;
    }
    const last = pts[pts.length - 1];
    if (Math.hypot(last[0] - xs[xs.length - 1], last[1] - ys[ys.length - 1]) > 0.3) { xs.push(last[0]); ys.push(last[1]); }
    const n = xs.length, a = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const j0 = Math.max(0, i - 2), j1 = Math.min(n - 1, i + 2);
      a[i] = Math.atan2(ys[j1] - ys[j0], xs[j1] - xs[j0]);
    }
    return { x: Float32Array.from(xs), y: Float32Array.from(ys), a, len: (n - 1) * STEP };
  }

  function track(points) { return resample(smooth(points.map((p) => [p[0], p[1]]), 2)); }

  function at(tr, s) {
    const f = Math.max(0, Math.min(tr.x.length - 1, s / STEP)), i = Math.floor(f), j = Math.min(tr.x.length - 1, i + 1), k = f - i;
    return [tr.x[i] + (tr.x[j] - tr.x[i]) * k, tr.y[i] + (tr.y[j] - tr.y[i]) * k, tr.a[i]];
  }

  /**
   * Car positions at time t. Returns [{train, car, x, y, a, live}] where live means outside the
   * stations (only live cars can collide).
   */
  function cars(level, tracks, t) {
    const out = [];
    level.trains.forEach((tn, k) => {
      const tr = tracks[k];
      if (!tr) return;
      const head = SPEED * (tn.speed || 1) * t;
      for (let c = 0; c < tn.cars; c++) {
        const s = head - c * GAP;
        if (s < DEPOT * 0.6 || s > tr.len - DEPOT * 0.6) continue;
        const [x, y, a] = at(tr, s);
        out.push({ train: k, car: c, x, y, a, live: s > DEPOT && s < tr.len - DEPOT });
      }
    });
    (level.patrols || []).forEach((p, k) => {
      const w = (SPEED * p.speed) / p.r * p.dir;
      for (let c = 0; c < p.cars; c++) {
        const th = p.phase + w * t - p.dir * (c * GAP) / p.r;
        out.push({ train: -1 - k, car: c, x: p.x + Math.cos(th) * p.r, y: p.y + Math.sin(th) * p.r, a: th + p.dir * Math.PI / 2, live: true, patrol: true });
      }
    });
    return out;
  }

  /** Seconds until train k has fully entered its destination. */
  function arrival(level, tracks, k) {
    const tn = level.trains[k];
    return (tracks[k].len + (tn.cars - 1) * GAP) / (SPEED * (tn.speed || 1));
  }

  /** First collision between t0 and t1, or null. */
  function collide(level, tracks, t0, t1, dt = 1 / 60) {
    for (let t = t0; t <= t1; t += dt) {
      const cs = cars(level, tracks, t).filter((c) => c.live);
      for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
        if (cs[i].train === cs[j].train) continue;
        const dx = cs[i].x - cs[j].x, dy = cs[i].y - cs[j].y;
        if (dx * dx + dy * dy < HIT * HIT) return { t, x: (cs[i].x + cs[j].x) / 2, y: (cs[i].y + cs[j].y) / 2, a: cs[i].train, b: cs[j].train };
      }
    }
    return null;
  }

  /** Run the whole timetable: {ok, crash, time}. */
  function run(level, tracks) {
    let end = 0;
    for (let k = 0; k < level.trains.length; k++) end = Math.max(end, arrival(level, tracks, k));
    const crash = collide(level, tracks, 0, end + 0.1);
    return { ok: !crash, crash, time: end };
  }

  /** Is the point clear of obstacles, other stations and the board edge? */
  function clear(level, x, y, k, margin = 9) {
    if (x < margin || y < margin || x > BW - margin || y > BH - margin) return false;
    for (const o of level.obstacles || []) if (Math.hypot(x - o.x, y - o.y) < o.r + margin) return false;
    for (let j = 0; j < level.trains.length; j++) {
      const t = level.trains[j];
      for (const [sx, sy] of [t.from, t.to]) {
        if (j === k && sx === level.trains[k].from[0] && sy === level.trains[k].from[1]) continue;
        if (j === k && sx === level.trains[k].to[0] && sy === level.trains[k].to[1]) continue;
        if (Math.hypot(x - sx, y - sy) < DEPOT + margin - 2) return false;
      }
    }
    return true;
  }

  function segClear(level, ax, ay, bx, by, k) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
    for (let i = 1; i <= n; i++) if (!clear(level, ax + ((bx - ax) * i) / n, ay + ((by - ay) * i) / n, k)) return false;
    return true;
  }

  const api = { BW, BH, STEP, GAP, SPEED, HIT, DEPOT, COLORS, rng, smooth, track, at, cars, arrival, collide, run, clear, segClear };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LoopEngine = api;
})(this);
