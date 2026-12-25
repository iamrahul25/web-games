// Breaks a flat letter outline into extruded shards using Voronoi cells. Pure maths, plain arrays.
// contours: closed loops of [x,y]; outer loops counter-clockwise, holes clockwise (solid is always on the left).
// tris: the same letter triangulated, each [[x,y],[x,y],[x,y]] counter-clockwise.
function clip(poly, nx, ny, d) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const da = nx * a[0] + ny * a[1] - d, db = nx * b[0] + ny * b[1] - d;
    if (da <= 0) out.push(a);
    if ((da < 0 && db > 0) || (da > 0 && db < 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };

export function inside(contours, x, y) {
  let odd = false;
  for (const c of contours) for (let i = 0, j = c.length - 1; i < c.length; j = i++) {
    const [xi, yi] = c[i], [xj, yj] = c[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) odd = !odd;
  }
  return odd;
}

export function fracture(contours, tris, depth, rng = Math.random, cols = 3, rows = 3) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const c of contours) for (const [x, y] of c) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const seeds = [], cw = (x1 - x0) / cols, ch = (y1 - y0) / rows, h = depth / 2;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) seeds.push([x0 + (c + 0.1 + 0.8 * rng()) * cw, y0 + (r + 0.1 + 0.8 * rng()) * ch]);
  const segs = [];
  for (const c of contours) for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; if (a[0] !== b[0] || a[1] !== b[1]) segs.push([a, b]); }

  const shards = [];
  seeds.forEach((p, i) => {
    const planes = seeds.filter((_, j) => j !== i).map((q) => {
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1e-9;
      return { nx: dx / l, ny: dy / l, d: ((dx / l) * (p[0] + q[0]) + (dy / l) * (p[1] + q[1])) / 2 };
    });
    const pos = [], nor = [], core = [];
    const v = (x, y, z, nx, ny, nz, c) => { pos.push(x, y, z); nor.push(nx, ny, nz); core.push(c); };
    const wall = (a, b, c) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 1e-6) return;
      const nx = dy / l, ny = -dx / l;
      v(a[0], a[1], -h, nx, ny, 0, c); v(b[0], b[1], -h, nx, ny, 0, c); v(b[0], b[1], h, nx, ny, 0, c);
      v(a[0], a[1], -h, nx, ny, 0, c); v(b[0], b[1], h, nx, ny, 0, c); v(a[0], a[1], h, nx, ny, 0, c);
    };
    let A = 0, cx = 0, cy = 0;
    for (const t of tris) {
      let poly = t;
      for (const q of planes) { poly = clip(poly, q.nx, q.ny, q.d); if (poly.length < 3) break; }
      if (poly.length < 3) continue;
      for (let k = 1; k < poly.length - 1; k++) {
        const a = poly[0], b = poly[k], c = poly[k + 1], s = area([a, b, c]);
        if (s < 1e-9) continue;
        A += s; cx += (s * (a[0] + b[0] + c[0])) / 3; cy += (s * (a[1] + b[1] + c[1])) / 3;
        v(a[0], a[1], h, 0, 0, 1, 0); v(b[0], b[1], h, 0, 0, 1, 0); v(c[0], c[1], h, 0, 0, 1, 0);
        v(c[0], c[1], -h, 0, 0, -1, 0); v(b[0], b[1], -h, 0, 0, -1, 0); v(a[0], a[1], -h, 0, 0, -1, 0);
      }
    }
    if (A < 1e-4) return;
    for (const [a, b] of segs) { // the letter's own outline, trimmed to this cell
      let t0 = 0, t1 = 1;
      for (const q of planes) {
        const da = q.nx * a[0] + q.ny * a[1] - q.d, db = q.nx * b[0] + q.ny * b[1] - q.d;
        if (da > 0 && db > 0) { t0 = 1; t1 = 0; break; }
        if (da > 0) t0 = Math.max(t0, da / (da - db)); else if (db > 0) t1 = Math.min(t1, da / (da - db));
      }
      if (t1 - t0 > 1e-6) wall([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], 0);
    }
    for (const q of planes) { // fresh break faces: each cell edge, kept only where it runs through solid letter
      const ox = q.nx * q.d, oy = q.ny * q.d, dx = -q.ny, dy = q.nx;
      let t0 = -1e3, t1 = 1e3;
      for (const r of planes) {
        if (r === q) continue;
        const den = r.nx * dx + r.ny * dy, off = r.d - (r.nx * ox + r.ny * oy);
        if (Math.abs(den) < 1e-9) { if (off < 0) { t0 = 1; t1 = 0; } continue; }
        if (den > 0) t1 = Math.min(t1, off / den); else t0 = Math.max(t0, off / den);
      }
      if (t1 - t0 < 1e-6) continue;
      const cuts = [t0, t1];
      for (const [a, b] of segs) {
        const da = q.nx * a[0] + q.ny * a[1] - q.d, db = q.nx * b[0] + q.ny * b[1] - q.d;
        if (da > 0 === db > 0) continue;
        const k = da / (da - db), t = (a[0] + (b[0] - a[0]) * k - ox) * dx + (a[1] + (b[1] - a[1]) * k - oy) * dy;
        if (t > t0 && t < t1) cuts.push(t);
      }
      cuts.sort((m, n) => m - n);
      for (let k = 0; k < cuts.length - 1; k++) {
        const m = (cuts[k] + cuts[k + 1]) / 2;
        if (cuts[k + 1] - cuts[k] > 1e-5 && inside(contours, ox + dx * m, oy + dy * m)) wall([ox + dx * cuts[k], oy + dy * cuts[k]], [ox + dx * cuts[k + 1], oy + dy * cuts[k + 1]], 1);
      }
    }
    cx /= A; cy /= A;
    for (let k = 0; k < pos.length; k += 3) { pos[k] -= cx; pos[k + 1] -= cy; }
    shards.push({ position: new Float32Array(pos), normal: new Float32Array(nor), core: new Float32Array(core), center: [cx, cy], area: A });
  });
  return shards;
}
