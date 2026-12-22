// Top-down rigid body physics. Every object is a capsule (a segment with a radius).
// Units: desk units, seconds. No DOM access, so it also runs in Node for tests.

export const DESK_W = 960;
export const DESK_H = 600;
export const DT = 1 / 240;

const VMAX = 1160;      // speed of a full-power centre flick for a mass-1 pen
const FRICTION = 900;   // sliding deceleration on a normal desk
const CREEP = 12;       // below this speed friction eases off smoothly (keeps it stable)
const SAMPLES = [-1, -0.5, 0, 0.5, 1]; // where along the pen the desk rubs on it

export function makeBody(o) {
  const L = o.L, r = o.r, m = o.m;
  const hl = L / 2 - r;
  const off = (o.bal || 0) * L; // centre of mass, measured from the middle towards the tip
  return {
    id: o.id, kind: o.kind || 'pen',
    x: o.x, y: o.y, a: o.a || 0, vx: 0, vy: 0, w: 0,
    L, r, m, hl, off,
    I: m * (L * L / 12 + r * r / 4),
    grip: o.grip || 1, bounce: o.bounce || 0.5, pw: o.pw || 1,
    loadK: Math.max(-0.9, Math.min(0.9, 2 * off / hl)),
    alive: true,
  };
}

export function makeWorld(bodies, mu = 1) {
  return { bodies, mu, W: DESK_W, H: DESK_H, hit: false, onHit: null, onFall: null };
}

/** Copy the moving state of `src` into `dst`, reusing objects so bot searches create no garbage. */
export function copyWorld(dst, src) {
  dst.mu = src.mu; dst.W = src.W; dst.H = src.H; dst.hit = false;
  dst.bodies.length = src.bodies.length;
  for (let i = 0; i < src.bodies.length; i++) {
    dst.bodies[i] = Object.assign(dst.bodies[i] || {}, src.bodies[i]);
  }
  return dst;
}
export const scratchWorld = () => makeWorld([]);

/**
 * Flick a pen. dir: angle of the push. power: 0..1. c: where on the pen, -1 (tail) .. 1 (tip).
 * The finger gives a fixed energy, so an off-centre flick trades distance for spin.
 */
export function flick(b, dir, power, c) {
  const dx = Math.cos(dir), dy = Math.sin(dir);
  const arm = c * b.hl - b.off;
  const cross = arm * (Math.cos(b.a) * dy - Math.sin(b.a) * dx);
  const speed = VMAX * b.pw * (0.15 + 0.85 * power) / Math.sqrt(b.m);
  const v = speed / Math.sqrt(1 + b.m * cross * cross / b.I);
  b.vx += dx * v; b.vy += dy * v;
  b.w += b.m * v * cross / b.I;
}

export function edgeDistance(b, w) {
  return Math.min(b.x, b.y, w.W - b.x, w.H - b.y);
}

export function atRest(w) {
  for (const b of w.bodies) if (b.alive && (b.vx !== 0 || b.vy !== 0 || b.w !== 0)) return false;
  return true;
}

export function step(w, dt = DT) {
  const bs = w.bodies, n = bs.length;
  for (let i = 0; i < n; i++) {
    const b = bs[i];
    if (!b.alive || (b.vx === 0 && b.vy === 0 && b.w === 0)) continue;
    const ca = Math.cos(b.a), sa = Math.sin(b.a);
    const mu = FRICTION * w.mu * b.grip;
    let fx = 0, fy = 0, tq = 0;
    for (let k = 0; k < 5; k++) {
      const u = SAMPLES[k];
      const rx = u * b.hl - b.off;
      const px = rx * ca, py = rx * sa;
      const vx = b.vx - b.w * py, vy = b.vy + b.w * px;
      const sp = Math.sqrt(vx * vx + vy * vy);
      const f = -mu * 0.2 * (1 + b.loadK * u) / (sp > CREEP ? sp : CREEP);
      const ax = f * vx, ay = f * vy;
      fx += ax; fy += ay; tq += px * ay - py * ax;
    }
    b.vx += fx * dt; b.vy += fy * dt; b.w += tq * b.m / b.I * dt;
    if (b.vx * b.vx + b.vy * b.vy < 9 && Math.abs(b.w) < 0.06) { b.vx = b.vy = b.w = 0; continue; }
    b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
  }
  for (let i = 0; i < n; i++) {
    if (!bs[i].alive) continue;
    for (let j = i + 1; j < n; j++) if (bs[j].alive) collide(bs[i], bs[j], w);
  }
  for (let i = 0; i < n; i++) {
    const b = bs[i];
    if (b.alive && (b.x < 0 || b.y < 0 || b.x > w.W || b.y > w.H)) {
      b.alive = false;
      if (w.onFall) w.onFall(b);
    }
  }
}

// Contact scratch buffers, reused every call.
const CX = new Float64Array(4), CY = new Float64Array(4);
const NX = new Float64Array(4), NY = new Float64Array(4), DP = new Float64Array(4);
let cn = 0, bestD = 0, bestI = 0;
const BX = new Float64Array(4), BY = new Float64Array(4), QX = new Float64Array(4), QY = new Float64Array(4), DD = new Float64Array(4);

function nearest(i, px, py, x1, y1, x2, y2) {
  const ex = x2 - x1, ey = y2 - y1;
  let t = ((px - x1) * ex + (py - y1) * ey) / (ex * ex + ey * ey || 1);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const qx = x1 + ex * t, qy = y1 + ey * t;
  BX[i] = px; BY[i] = py; QX[i] = qx; QY[i] = qy;
  const d = Math.hypot(px - qx, py - qy);
  DD[i] = d;
  if (d < bestD) { bestD = d; bestI = i; }
}

function collide(a, b, w) {
  const R = a.r + b.r;
  const reach = a.L / 2 + b.L / 2 + Math.abs(a.off) + Math.abs(b.off);
  const ddx = b.x - a.x, ddy = b.y - a.y;
  if (ddx * ddx + ddy * ddy > reach * reach) return;
  if (!a.vx && !a.vy && !a.w && !b.vx && !b.vy && !b.w) return;

  const ca = Math.cos(a.a), sa = Math.sin(a.a), cb = Math.cos(b.a), sb = Math.sin(b.a);
  const a1x = a.x + (-a.hl - a.off) * ca, a1y = a.y + (-a.hl - a.off) * sa;
  const a2x = a.x + (a.hl - a.off) * ca, a2y = a.y + (a.hl - a.off) * sa;
  const b1x = b.x + (-b.hl - b.off) * cb, b1y = b.y + (-b.hl - b.off) * sb;
  const b2x = b.x + (b.hl - b.off) * cb, b2y = b.y + (b.hl - b.off) * sb;

  bestD = Infinity;
  nearest(0, a1x, a1y, b1x, b1y, b2x, b2y);
  nearest(1, a2x, a2y, b1x, b1y, b2x, b2y);
  nearest(2, b1x, b1y, a1x, a1y, a2x, a2y);
  nearest(3, b2x, b2y, a1x, a1y, a2x, a2y);

  const s1 = (b2x - b1x) * (a1y - b1y) - (b2y - b1y) * (a1x - b1x);
  const s2 = (b2x - b1x) * (a2y - b1y) - (b2y - b1y) * (a2x - b1x);
  const s3 = (a2x - a1x) * (b1y - a1y) - (a2y - a1y) * (b1x - a1x);
  const s4 = (a2x - a1x) * (b2y - a1y) - (a2y - a1y) * (b2x - a1x);
  const crossed = s1 * s2 < 0 && s3 * s4 < 0;
  if (!crossed && bestD >= R) return;

  cn = 0;
  if (crossed) addContact(bestI, R, true);
  else for (let i = 0; i < 4; i++) if (DD[i] < R) addContact(i, R, false);

  // Flat, broadside contact: hit the middle first so it does not invent spin.
  let first = true;
  if (cn >= 2 && Math.abs(DP[0] - DP[1]) < 1.5) {
    solve(a, b, (CX[0] + CX[1]) / 2, (CY[0] + CY[1]) / 2, NX[0], NY[0], true, w);
    first = false;
  }
  let deepest = 0;
  for (let i = 0; i < cn; i++) {
    solve(a, b, CX[i], CY[i], NX[i], NY[i], first, w);
    if (DP[i] > DP[deepest]) deepest = i;
  }
  const push = Math.max(0, DP[deepest] - 0.2) * 0.7 / (1 / a.m + 1 / b.m);
  a.x -= NX[deepest] * push / a.m; a.y -= NY[deepest] * push / a.m;
  b.x += NX[deepest] * push / b.m; b.y += NY[deepest] * push / b.m;
}

// Store contact i with its normal pointing from body a to body b.
function addContact(i, R, flipped) {
  const d = DD[i] || 1e-6;
  let nx = (QX[i] - BX[i]) / d, ny = (QY[i] - BY[i]) / d;
  if (i >= 2) { nx = -nx; ny = -ny; }
  if (flipped) { nx = -nx; ny = -ny; }
  const cx = (BX[i] + QX[i]) / 2, cy = (BY[i] + QY[i]) / 2;
  for (let k = 0; k < cn; k++) if (Math.abs(CX[k] - cx) + Math.abs(CY[k] - cy) < R * 0.6) return;
  CX[cn] = cx; CY[cn] = cy; NX[cn] = nx; NY[cn] = ny; DP[cn] = flipped ? R + d : R - d;
  cn++;
}

function solve(a, b, cx, cy, nx, ny, bouncy, w) {
  const rax = cx - a.x, ray = cy - a.y, rbx = cx - b.x, rby = cy - b.y;
  let rvx = b.vx - b.w * rby - a.vx + a.w * ray;
  let rvy = b.vy + b.w * rbx - a.vy - a.w * rax;
  const vn = rvx * nx + rvy * ny;
  if (vn >= 0) return;
  const ran = rax * ny - ray * nx, rbn = rbx * ny - rby * nx;
  const k = 1 / a.m + 1 / b.m + ran * ran / a.I + rbn * rbn / b.I;
  const e = bouncy && vn < -25 ? (a.bounce + b.bounce) / 2 : 0;
  const j = -(1 + e) * vn / k;
  impulse(a, b, j * nx, j * ny, rax, ray, rbx, rby);

  const tx = -ny, ty = nx;
  rvx = b.vx - b.w * rby - a.vx + a.w * ray;
  rvy = b.vy + b.w * rbx - a.vy - a.w * rax;
  const vt = rvx * tx + rvy * ty;
  const rat = rax * ty - ray * tx, rbt = rbx * ty - rby * tx;
  const kt = 1 / a.m + 1 / b.m + rat * rat / a.I + rbt * rbt / b.I;
  let jt = -vt / kt;
  const lim = 0.22 * j;
  jt = jt > lim ? lim : jt < -lim ? -lim : jt;
  impulse(a, b, jt * tx, jt * ty, rax, ray, rbx, rby);

  w.hit = true;
  if (w.onHit && j > 25) w.onHit(cx, cy, j, a, b);
}

function impulse(a, b, jx, jy, rax, ray, rbx, rby) {
  a.vx -= jx / a.m; a.vy -= jy / a.m; a.w -= (rax * jy - ray * jx) / a.I;
  b.vx += jx / b.m; b.vy += jy / b.m; b.w += (rbx * jy - rby * jx) / b.I;
}

/** Run until everything stops (or falls). Returns the number of steps used. */
export function settle(w, maxSteps = 720) {
  let i = 0;
  while (i < maxSteps && !atRest(w)) { step(w); i++; }
  return i;
}
