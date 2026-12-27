// Real cutting: builds a closed fruit shape and splits it along any plane, as often as you like. No drawing in here.
// A piece is two bags of triangles, skin and flesh, kept in the whole fruit's own space so the inside pattern always lines up.
/** Distance from the middle to the skin. k: [width, height, top dent, its sharpness, bottom dent, its sharpness, lobes]. A negative dent is a point. The same sum is in fruit-look.js for the graphics card. */
export function radius([sx, sy, t1, w1, t2, w2, lobe = 0], c, a) { return (1 - t1 * Math.exp(-(1 - c) * w1) - t2 * Math.exp(-(1 + c) * w2)) * (1 + lobe * Math.cos(5 * a) * (1 - c * c)) / Math.sqrt((1 - c * c) / (sx * sx) + c * c / (sy * sy)); }
const bag = () => ({ p: [], n: [] }), blank = () => ({ skin: bag(), flesh: bag() });

export function solid(k, rows = 22, cols = 34) {
  const at = (i, j) => { const th = Math.min(Math.PI, Math.max(0, i)) , c = Math.cos(th), s = Math.sin(th), r = radius(k, c, j); return [r * s * Math.cos(j), r * c, r * s * Math.sin(j)]; }, dt = Math.PI / rows, dp = 2 * Math.PI / cols, grid = [];
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
    const th = i * dt, ph = j % cols * dp, p = at(th, ph), e = 1e-3, pole = i === 0 || i === rows; let n;
    if (pole) n = [0, i ? -1 : 1, 0]; else { const a = at(th + e, ph), b = at(th - e, ph), c = at(th, ph + e), d = at(th, ph - e), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]]; const l = Math.hypot(...n) || 1; n = n.map(q => q / l); }
    grid.push([p, n]);
  }
  const out = blank(), tri = (a, b, c) => { for (const q of [a, b, c]) { out.skin.p.push(...grid[q][0]); out.skin.n.push(...grid[q][1]); } };
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const a = i * (cols + 1) + j, b = a + 1, c = a + cols + 1, d = c + 1; if (i) tri(a, b, c); if (i < rows - 1) tri(b, d, c); }
  return out;
}

/** Splits along the plane n·p = d. Returns [the side n points to, the other side]; either may be empty. */
export function slice(piece, [a, b, c], d) {
  const out = [blank(), blank()], ends = []; // ends: pairs of points along the cut, in the order the first side meets them
  for (const part of ['skin', 'flesh']) {
    const { p, n } = piece[part], A = out[0][part], B = out[1][part];
    for (let i = 0; i < p.length; i += 9) {
      const s = [0, 3, 6].map(o => { const v = p[i + o] * a + p[i + o + 1] * b + p[i + o + 2] * c - d; return Math.abs(v) < 1e-7 ? 1e-7 : v; }), up = (s[0] > 0) + (s[1] > 0) + (s[2] > 0);
      if (up === 3 || up === 0) { const t = up ? A : B; for (let o = 0; o < 9; o++) { t.p.push(p[i + o]); t.n.push(n[i + o]); } continue; }
      const top = [], low = []; let leave, enter;
      for (let e = 0; e < 3; e++) {
        const f = (e + 1) % 3, q = i + e * 3, r = i + f * 3, me = [p[q], p[q + 1], p[q + 2], n[q], n[q + 1], n[q + 2]]; (s[e] > 0 ? top : low).push(me);
        if (s[e] > 0 !== s[f] > 0) { const u = s[e] / (s[e] - s[f]), x = me.map((v, m) => v + ((m < 3 ? p[r + m] : n[r + m - 3]) - v) * u); top.push(x); low.push(x); if (s[e] > 0) leave = x; else enter = x; }
      }
      for (const [poly, t] of [[top, A], [low, B]]) for (let m = 1; m < poly.length - 1; m++) for (const v of [poly[0], poly[m], poly[m + 1]]) { t.p.push(v[0], v[1], v[2]); t.n.push(v[3], v[4], v[5]); }
      ends.push([enter, leave]);
    }
  }
  let w = 0, mx = 0, my = 0, mz = 0; for (const [e, l] of ends) { const q = Math.hypot(e[0] - l[0], e[1] - l[1], e[2] - l[2]); w += q; mx += (e[0] + l[0]) / 2 * q; my += (e[1] + l[1]) / 2 * q; mz += (e[2] + l[2]) / 2 * q; } if (w) { mx /= w; my /= w; mz /= w; }
  for (const [e, l] of ends) { out[0].flesh.p.push(e[0], e[1], e[2], l[0], l[1], l[2], mx, my, mz); out[1].flesh.p.push(l[0], l[1], l[2], e[0], e[1], e[2], mx, my, mz); for (let q = 0; q < 3; q++) { out[0].flesh.n.push(-a, -b, -c); out[1].flesh.n.push(a, b, c); } }
  return out;
}
/** Volume and centre of a piece. */
export function measure(piece) {
  let v = 0, x = 0, y = 0, z = 0; for (const { p } of [piece.skin, piece.flesh]) for (let i = 0; i < p.length; i += 9) { const [a, b, c, d, e, f, g, h, k] = p.slice(i, i + 9), q = (a * (e * k - f * h) - b * (d * k - f * g) + c * (d * h - e * g)) / 6; v += q; x += q * (a + d + g) / 4; y += q * (b + e + h) / 4; z += q * (c + f + k) / 4; }
  return Math.abs(v) < 1e-9 ? { v: 0, at: [0, 0, 0] } : { v, at: [x / v, y / v, z / v] };
}
export const size = v => Math.cbrt(Math.max(0, v) * .75 / Math.PI);
