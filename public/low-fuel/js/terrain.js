// Terrain is a signed distance field on a grid: positive in open air, negative inside solid ground.
// That gives smooth slopes, cheap collisions and quick raycasts from the same data.
import { clamp, lerp, fbm, mulberry } from './util.js';

export const G = 12;      // distance grid spacing
export const NAV = 40;    // bot navigation grid spacing

// ---------- shapes (negative inside) ----------
export const B = (x, y, w, h, r = 8) => ({ t: 'b', cx: x + w / 2, cy: y + h / 2, hx: w / 2 - r, hy: h / 2 - r, r, x, y, w, h });
export const C = (x, y, r) => ({ t: 'c', x, y, r });
export const L = (x1, y1, x2, y2, r) => ({ t: 'l', x1, y1, x2, y2, r });
export const P = (...pts) => ({ t: 'p', pts });
export const H = (...pts) => ({ t: 'h', pts });        // ground surface: solid below the line
export const cut = (s) => ({ ...s, cut: true });

function shape(s, x, y) {
  switch (s.t) {
    case 'b': {
      const qx = Math.abs(x - s.cx) - s.hx, qy = Math.abs(y - s.cy) - s.hy;
      return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - s.r;
    }
    case 'c': return Math.hypot(x - s.x, y - s.y) - s.r;
    case 'l': {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
      const t = clamp(((x - s.x1) * dx + (y - s.y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(x - s.x1 - dx * t, y - s.y1 - dy * t) - s.r;
    }
    case 'h': {
      const p = s.pts;
      if (x <= p[0][0]) return (p[0][1] - y) * 0.8;
      for (let i = 1; i < p.length; i++) if (x <= p[i][0]) {
        let t = (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); t = t * t * (3 - 2 * t);
        return (lerp(p[i - 1][1], p[i][1], t) - y) * 0.8;
      }
      return (p[p.length - 1][1] - y) * 0.8;
    }
    case 'p': {
      const v = s.pts, n = v.length;
      let d = 1e9, sign = 1;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = x - v[i][0], wy = y - v[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1);
        d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2);
        const c1 = y >= v[i][1], c2 = y < v[j][1], c3 = ex * wy > ey * wx;
        if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) sign = -sign;
      }
      return sign * Math.sqrt(d);
    }
  }
  return 1e3;
}
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

// Marching squares. Returns closed loops and/or loose segments of the zero line.
const CASES = [[], ['LT'], ['TR'], ['LR'], ['RB'], ['LT', 'RB'], ['TB'], ['LB'], ['BL'], ['BT'], ['TR', 'BL'], ['BR'], ['RL'], ['RT'], ['TL'], []];
function march(f, nx, ny, x0, y0) {
  const segs = [], next = new Map();
  const edge = (e, i, j) => {
    const a = f[j * nx + i], b = f[j * nx + i + 1], c = f[(j + 1) * nx + i + 1], d = f[(j + 1) * nx + i];
    const z = (p, q) => clamp(p / (p - q), 0.02, 0.98);
    if (e === 'T') return [i + z(a, b), j, (j * nx + i) * 2];
    if (e === 'B') return [i + z(d, c), j + 1, ((j + 1) * nx + i) * 2];
    if (e === 'L') return [i, j + z(a, d), (j * nx + i) * 2 + 1];
    return [i + 1, j + z(b, c), (j * nx + i + 1) * 2 + 1];
  };
  for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const k = j * nx + i;
    const c = (f[k] <= 0 ? 1 : 0) | (f[k + 1] <= 0 ? 2 : 0) | (f[k + nx + 1] <= 0 ? 4 : 0) | (f[k + nx] <= 0 ? 8 : 0);
    for (const s of CASES[c]) {
      const p = edge(s[0], i, j), q = edge(s[1], i, j);
      const o = { x1: x0 + p[0] * G, y1: y0 + p[1] * G, x2: x0 + q[0] * G, y2: y0 + q[1] * G, i, j, to: q[2] };
      segs.push(o); next.set(p[2], o);
    }
  }
  return { segs, next };
}
function loops(f, nx, ny, x0, y0) {
  const { segs, next } = march(f, nx, ny, x0, y0), out = [];
  for (const s of segs) {
    if (s.used) continue;
    const pts = []; let c = s;
    while (c && !c.used) { c.used = true; pts.push([c.x1, c.y1]); c = next.get(c.to); }
    if (pts.length > 5) out.push(pts);
  }
  // Two light smoothing passes hide the grid.
  return out.map((p) => {
    for (let k = 0; k < 2; k++) p = p.map((q, i) => {
      const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length];
      return [q[0] * 0.5 + (a[0] + b[0]) * 0.25, q[1] * 0.5 + (a[1] + b[1]) * 0.25];
    });
    return p;
  });
}

export class Terrain {
  constructor(map) {
    this.map = map;
    const W = (this.W = map.w), Hh = (this.H = map.h);
    const nx = (this.nx = Math.ceil(W / G) + 1), ny = (this.ny = Math.ceil(Hh / G) + 1), n = nx * ny;
    const rock = new Float32Array(n), mass = new Float32Array(n), all = new Float32Array(n);
    const rough = map.rough ?? 10, seed = map.seed || 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * G, y = j * G, k = j * nx + i;
      let d = 1e3, m = 1e3;
      const wob = fbm(x / 95, y / 95, seed) * rough;
      for (const s of map.rock || []) {
        const v = shape(s, x, y);
        if (s.cut) d = -smin(-d, v, 24); else { d = smin(d, v, 24); m = smin(m, v, 24); }
      }
      d += wob; m += wob;
      let st = 1e3;
      for (const s of map.struct || []) st = Math.min(st, shape(s, x, y));
      // a small offset keeps the zero line off the grid nodes
      rock[k] = d || 1e-4; mass[k] = m || 1e-4; all[k] = Math.min(d, st) || 1e-4;
    }
    this.sdf = this.redistance(all);
    // Pad with air so every outline closes just outside the map, where nobody sees it.
    const pad = (f) => {
      const o = new Float32Array((nx + 2) * (ny + 2)).fill(6);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) o[(j + 1) * (nx + 2) + i + 1] = f[j * nx + i];
      return loops(o, nx + 2, ny + 2, -G, -G);
    };
    this.rockLoops = pad(rock);
    this.massLoops = pad(mass);
    this.cave = new Uint8Array(n);                    // open space that sits inside the hill
    for (let k = 0; k < n; k++) this.cave[k] = mass[k] < -4 && rock[k] > 0 ? 1 : 0;
    this.buildNav();
  }

  redistance(f) {
    const { nx, ny } = this, n = nx * ny;
    const { segs } = march(f, nx, ny, 0, 0);
    const near = new Int32Array(n).fill(-1), dist = new Float32Array(n).fill(1e9);
    const dseg = (s, x, y) => {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
      const t = clamp(((x - s.x1) * dx + (y - s.y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(x - s.x1 - dx * t, y - s.y1 - dy * t);
    };
    const tryIt = (k, i, j, s) => { if (s < 0 || near[k] === s) return; const d = dseg(segs[s], i * G, j * G); if (d < dist[k]) { dist[k] = d; near[k] = s; } };
    segs.forEach((s, q) => { for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) tryIt((s.j + b) * nx + s.i + a, s.i + a, s.j + b, q); });
    for (let r = 0; r < 2; r++) {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const k = j * nx + i;
        if (i) tryIt(k, i, j, near[k - 1]);
        if (j) { tryIt(k, i, j, near[k - nx]); if (i) tryIt(k, i, j, near[k - nx - 1]); if (i < nx - 1) tryIt(k, i, j, near[k - nx + 1]); }
      }
      for (let j = ny - 1; j >= 0; j--) for (let i = nx - 1; i >= 0; i--) {
        const k = j * nx + i;
        if (i < nx - 1) tryIt(k, i, j, near[k + 1]);
        if (j < ny - 1) { tryIt(k, i, j, near[k + nx]); if (i) tryIt(k, i, j, near[k + nx - 1]); if (i < nx - 1) tryIt(k, i, j, near[k + nx + 1]); }
      }
    }
    const out = new Float32Array(n);
    for (let k = 0; k < n; k++) out[k] = f[k] <= 0 ? -dist[k] : dist[k];
    return out;
  }

  dist(x, y) {
    const { nx, ny, sdf } = this;
    const gx = clamp(x / G, 0, nx - 1.001), gy = clamp(y / G, 0, ny - 1.001);
    const i = gx | 0, j = gy | 0, u = gx - i, v = gy - j, k = j * nx + i;
    return (sdf[k] * (1 - u) + sdf[k + 1] * u) * (1 - v) + (sdf[k + nx] * (1 - u) + sdf[k + nx + 1] * u) * v;
  }
  normal(x, y, out = { x: 0, y: 0 }) {
    const e = 5;
    let nx = this.dist(x + e, y) - this.dist(x - e, y), ny = this.dist(x, y + e) - this.dist(x, y - e);
    const m = Math.hypot(nx, ny);
    if (m < 1e-5) { out.x = 0; out.y = -1; } else { out.x = nx / m; out.y = ny / m; }
    return out;
  }
  isCave(x, y) {
    const i = Math.round(x / G), j = Math.round(y / G);
    return i >= 0 && j >= 0 && i < this.nx && j < this.ny && this.cave[j * this.nx + i] === 1;
  }
  // Fraction of the way from (x,y) to (x+dx,y+dy) before a circle of radius r touches ground; 2 when clear.
  cast(x, y, dx, dy, r = 0) {
    const len = Math.hypot(dx, dy);
    if (len < 1e-6) return this.dist(x, y) < r ? 0 : 2;
    let s = 0;
    for (let n = 0; n < 400; n++) {
      const d = this.dist(x + (dx * s) / len, y + (dy * s) / len) - r;
      if (d < 0.4) return s / len;
      s += Math.max(d * 0.95, 1.2);
      if (s >= len) return this.dist(x + dx, y + dy) - r < 0.4 ? 1 : 2;
    }
    return s / len;
  }
  clear(x1, y1, x2, y2, r = 0) { return this.cast(x1, y1, x2 - x1, y2 - y1, r) > 1; }
  // Straight down to the surface; null if there is only void below.
  floorBelow(x, y, max = 4000) {
    const t = this.cast(x, y, 0, max);
    const fy = y + max * t;
    return t > 1 || fy >= this.H - 2 && this.map.void ? null : Math.min(fy, this.H);
  }

  // ---------- navigation ----------
  buildNav() {
    const nw = (this.nw = Math.ceil(this.W / NAV)), nh = (this.nh = Math.ceil(this.H / NAV)), n = nw * nh, map = this.map;
    this.walk = new Uint8Array(n); this.cost = new Float32Array(n);
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) {
      const x = (i + 0.5) * NAV, y = (j + 0.5) * NAV, k = j * nw + i, d = this.dist(x, y);
      let ok = d > 24 && x > 30 && x < this.W - 30 && y > 40;
      let c = 1 + (d < 36 ? 0.5 : 0);
      for (const q of map.liquids || []) if (x > q.x0 && x < q.x1) {
        if (q.type === 'lava' && y > q.y - 46) ok = false;
        if (q.type === 'water' && y > q.y) c += 1.2;
      }
      if (map.void && y > this.H - 170) ok = false;
      this.walk[k] = ok ? 1 : 0; this.cost[k] = c;
    }
    // Keep only the largest connected region so bots never plan into a sealed pocket.
    const seen = new Int32Array(n), sizes = [0]; let id = 0;
    for (let s = 0; s < n; s++) if (this.walk[s] && !seen[s]) {
      id++; let size = 0; const st = [s]; seen[s] = id;
      while (st.length) {
        const k = st.pop(); size++; const i = k % nw, j = (k / nw) | 0;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const p = i + a, q = j + b, m = q * nw + p;
          if (p >= 0 && q >= 0 && p < nw && q < nh && this.walk[m] && !seen[m]) { seen[m] = id; st.push(m); }
        }
      }
      sizes.push(size);
    }
    const best = sizes.indexOf(Math.max(...sizes));
    this.openCells = 0; this.sealed = 0;
    for (let k = 0; k < n; k++) if (this.walk[k]) { if (seen[k] === best) this.openCells++; else { this.walk[k] = 0; this.sealed++; } }
    this._g = new Float32Array(n); this._from = new Int32Array(n); this._mark = new Int32Array(n); this._run = 0;
    // Standing places, used for spawns and pickups.
    this.grounds = [];
    for (let j = 1; j < nh; j++) for (let i = 1; i < nw - 1; i++) if (this.walk[j * nw + i]) {
      const x = (i + 0.5) * NAV, y = (j + 0.5) * NAV, fy = this.floorBelow(x, y, 70);
      if (fy == null) continue;
      if (j + 1 < nh && this.walk[(j + 1) * nw + i] && fy > y + NAV) continue;
      if (this.normal(x, fy - 2).y > -0.8) continue;
      if ((map.liquids || []).some((q) => x > q.x0 && x < q.x1 && fy > q.y - 10)) continue;
      this.grounds.push({ x, y: fy });
    }
  }
  spread(count, seed, taken = []) {
    // Farthest-point sampling: well separated places that stay the same for a given seed.
    const r = mulberry(seed), g = this.grounds, out = [];
    if (!g.length) return out;
    const d = g.map((p) => Math.min(1e9, ...taken.map((t) => Math.hypot(p.x - t.x, p.y - t.y))));
    for (let n = 0; n < count; n++) {
      let bi = 0, bv = -1;
      for (let i = 0; i < g.length; i++) { const v = Math.min(d[i], 900) * (0.75 + r() * 0.25); if (v > bv) { bv = v; bi = i; } }
      out.push(g[bi]);
      for (let i = 0; i < g.length; i++) d[i] = Math.min(d[i], Math.hypot(g[i].x - g[bi].x, g[i].y - g[bi].y));
    }
    return out;
  }
  cellNear(x, y) {
    const { nw, nh, walk } = this, ci = clamp((x / NAV) | 0, 0, nw - 1), cj = clamp((y / NAV) | 0, 0, nh - 1);
    if (walk[cj * nw + ci]) return cj * nw + ci;
    let best = -1, bd = 1e9;
    for (let r = 1; r < 9 && best < 0; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (i < 0 || j < 0 || i >= nw || j >= nh || !walk[j * nw + i]) continue;
      const d = Math.hypot((i + 0.5) * NAV - x, (j + 0.5) * NAV - y);
      if (d < bd) { bd = d; best = j * nw + i; }
    }
    return best;
  }
  path(x1, y1, x2, y2) {
    const { nw, nh, walk, cost, _g: g, _from: from, _mark: mark } = this;
    const a = this.cellNear(x1, y1), b = this.cellNear(x2, y2);
    if (a < 0 || b < 0) return null;
    const run = ++this._run, bi = b % nw, bj = (b / nw) | 0;
    const heap = [], push = (k, f) => {
      let i = heap.length; heap.push([f, k]);
      while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; }
    }, pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last; let i = 0;
        for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; }
      }
      return top;
    };
    const est = (k) => { const dx = Math.abs((k % nw) - bi), dy = Math.abs(((k / nw) | 0) - bj); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
    g[a] = 0; from[a] = -1; mark[a] = run; push(a, est(a));
    let found = false;
    while (heap.length) {
      const [f, k] = pop();
      if (k === b) { found = true; break; }
      if (f > g[k] + est(k) + 1e-3) continue;
      const i = k % nw, j = (k / nw) | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const p = i + di, q = j + dj;
        if (p < 0 || q < 0 || p >= nw || q >= nh) continue;
        const m = q * nw + p;
        if (!walk[m] || (di && dj && (!walk[j * nw + p] || !walk[q * nw + i]))) continue;
        const c = g[k] + (di && dj ? 1.41 : 1) * cost[m] * (dj < 0 ? 1.25 : 1);
        if (mark[m] !== run || c < g[m]) { mark[m] = run; g[m] = c; from[m] = k; push(m, c + est(m)); }
      }
    }
    if (!found) return null;
    const cells = []; for (let k = b; k >= 0; k = from[k]) cells.push({ x: ((k % nw) + 0.5) * NAV, y: (((k / nw) | 0) + 0.5) * NAV });
    cells.reverse(); cells.push({ x: x2, y: y2 });
    // Pull the string tight wherever a body fits in a straight line.
    const out = []; let cur = { x: x1, y: y1 }, i = 0;
    while (i < cells.length) {
      let j = Math.min(cells.length - 1, i + 14);
      while (j > i && !this.clear(cur.x, cur.y, cells[j].x, cells[j].y, 21)) j--;
      cur = cells[j]; out.push(cur); i = j + 1;
    }
    return out;
  }
}
