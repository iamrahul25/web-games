// Cable Fix: shared geometry rules (used by the game and the level generator).
(function (root) {
  const W = 360, H = 560;
  const PR = 9;       // pin radius
  const WD = 10;      // min distance between two wire centre lines
  const PCL = 14;     // min distance from a wire to a pin of another colour
  const OM = 5;       // min distance from a wire to walls / cable bodies / plates

  function segD(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
    let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const x = ax + dx * t - px, y = ay + dy * t - py;
    return Math.sqrt(x * x + y * y);
  }

  // cable: {x, y, dx, dy, R}; body runs from the face centre along (dx, dy) to off-screen
  function inTube(c, x, y, m) {
    const ex = x - c.x, ey = y - c.y;
    const t = ex * c.dx + ey * c.dy, s = -ex * c.dy + ey * c.dx;
    const d = Math.sqrt(ex * ex + ey * ey);
    if (t > -m && Math.abs(s) < c.R + m && d > c.R - m) {
      if (t > 0) return true;
      // in front of the face plane: only the two rim corners matter
      for (const sg of [-1, 1]) {
        const cx = c.x - c.dy * c.R * sg, cy = c.y + c.dx * c.R * sg;
        if (Math.hypot(x - cx, y - cy) < m) return true;
      }
    }
    return false;
  }

  function inObs(o, x, y, m) {
    if (o.t === 'c') return Math.hypot(x - o.x, y - o.y) < o.r + m;
    const cx = Math.max(o.x, Math.min(x, o.x + o.w)), cy = Math.max(o.y, Math.min(y, o.y + o.h));
    return Math.hypot(x - cx, y - cy) < m;
  }

  // Is (x, y) a legal wire point for colour `col`, ignoring other wires?
  function staticFree(L, x, y, col, slack) {
    slack = slack || 0;
    const m = OM + slack;
    if (x < m || y < m || x > W - m || y > H - m) return false;
    for (const c of L.cables) if (inTube(c, x, y, m)) return false;
    for (const o of L.obs) if (inObs(o, x, y, m)) return false;
    for (const p of L.pins) if (p.c !== col && Math.hypot(x - p.x, y - p.y) < PCL + slack) return false;
    return true;
  }

  // min distance from point to a polyline
  function polyD(px, py, pts, upto) {
    let best = 1e9;
    const n = upto == null ? pts.length : upto;
    if (n === 1) return Math.hypot(px - pts[0][0], py - pts[0][1]);
    for (let i = 1; i < n; i++) {
      const a = pts[i - 1], b = pts[i];
      const d = segD(px, py, a[0], a[1], b[0], b[1]);
      if (d < best) best = d;
    }
    return best;
  }

  const api = { W, H, PR, WD, PCL, OM, segD, inTube, inObs, staticFree, polyD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CF_GEO = api;
})(typeof window !== 'undefined' ? window : globalThis);
