/* Knuckle Riot: the sculpting tools. Soft shapes melt into each other (muscles, jaws, fingers, hair) and are turned into a mesh that bends
   with the skeleton. No model files. KR.Part, KR.meshPart, KR.pack */
(() => {
  'use strict';
  const KR = globalThis.KR, { B, clamp, lerp, sub, add, mul, len, norm, m3 } = KR;

  // ---------- shapes ----------
  // an ellipsoid (t 0), a ball at each end joined up (t 1), a box with round edges (t 2), a band cut from an ellipsoid (t 3)
  const inst = (t, c, M, r, k, o) => ({ t, c, M, r, k, b: o.b || 0, col: o.col || null, mat: o.mat || null, cut: !!o.cut, thin: o.thin || 0, R: t === 2 ? len(r) + (o.e || 0) : Math.max(r[0], r[1], r[2]), e: o.e || 0 });
  const distTo = (s, x, y, z) => {
    const c = s.c; x -= c[0]; y -= c[1]; z -= c[2];
    if (s.t === 1) {
      const l = s.l, n = s.n, y0 = x * n[0] + y * n[1] + z * n[2], x2 = Math.max(x * x + y * y + z * z - y0 * y0, 0), q = Math.sqrt(x2), k = s.a * y0 - s.bb * q;
      if (k < 0) return Math.sqrt(x2 + y0 * y0) - s.r1; if (k > s.a * l) return Math.sqrt(x2 + (y0 - l) * (y0 - l)) - s.r2; return q * s.a + y0 * s.bb - s.r1;
    }
    const M = s.M, r = s.r, a = M ? M[0] * x + M[1] * y + M[2] * z : x, b = M ? M[3] * x + M[4] * y + M[5] * z : y, e = M ? M[6] * x + M[7] * y + M[8] * z : z;
    if (s.t === 2) { const p = Math.abs(a) - r[0], q = Math.abs(b) - r[1], w = Math.abs(e) - r[2]; return Math.min(Math.max(p, q, w), 0) + Math.hypot(Math.max(p, 0), Math.max(q, 0), Math.max(w, 0)) - s.e; }
    const u = a / r[0], v = b / r[1], w = e / r[2], k0 = Math.sqrt(u * u + v * v + w * w), g = Math.sqrt(u * u / (r[0] * r[0]) + v * v / (r[1] * r[1]) + w * w / (r[2] * r[2])), el = g > 1e-9 ? k0 * (k0 - 1) / g : -Math.min(r[0], r[1], r[2]);
    return s.t === 3 ? Math.max(el, Math.abs(b) - s.e) : el;
  };

  /** A piece of a body. h: how fine its mesh is. k in every shape: how far it melts into the ones before it. */
  class Part {
    constructor(h, o = {}) { this.h = h; this.s = []; Object.assign(this, o); }
    el(c, r, k, o, M) { this.s.push(inst(0, c, M || null, r, k, o)); return this; }
    /** A long muscle between two points; r1 is its depth towards `pole`, r2 its width. */
    mus(a, b, r1, r2, k, o, pole = [1, 0, 0], ext = 1) { this.s.push(inst(0, mul(add(a, b), .5), m3.frame(sub(b, a), pole), [r1, len(sub(b, a)) / 2 * ext, r2], k, o)); return this; }
    cone(a, b, r1, r2, k, o) { const l = Math.max(len(sub(b, a)), 1e-4), s = inst(1, a, null, [r1, r1, r1], k, o); s.l = l; s.n = norm(sub(b, a)); s.r1 = r1; s.r2 = r2; s.bb = clamp((r1 - r2) / l, -.98, .98); s.a = Math.sqrt(1 - s.bb * s.bb); s.mid = mul(add(a, b), .5); s.R = l / 2 + Math.max(r1, r2); this.s.push(s); return this; }
    box(c, h, e, k, o, M) { this.s.push(inst(2, c, M || null, h, k, { e, ...o })); return this; }
    band(c, r, hh, k, o, M) { this.s.push(inst(3, c, M || null, r, k, { ...o, e: hh })); return this; }
    at(x, y, z, list) {
      const S = this.s, n = list ? list.length : S.length; let v = 9;
      for (let i = 0; i < n; i++) {
        const s = S[list ? list[i] : i], q = distTo(s, x, y, z), k = s.k;
        if (s.cut) { const t = clamp(.5 - .5 * (v + q) / k); v = lerp(v, -q, t) + k * t * (1 - t); } else if (v > q + k) v = q; else if (q < v + k) { const t = clamp(.5 + .5 * (v - q) / k); v = lerp(v, q, t) - k * t * (1 - t); }
      }
      if (this.wrinkle) v -= this.wrinkle(x, y, z); if (this.above !== undefined) v = Math.max(v, this.above - y); return v;
    }
  }

  // ---------- shapes to triangles (surface nets), eight cells at a time, skipping empty space ----------
  const meshPart = (part, rg, out) => {
    const S = part.s, h = part.h, lo = [9, 9, 9], hi = [-9, -9, -9], N = 8, half = h * N * .5 * 1.7321, PAD = .05;
    for (const s of S) { if (s.cut) continue; const c = s.mid || s.c; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - s.R - .03); hi[i] = Math.max(hi[i], c[i] + s.R + .03); } }
    const bx = Math.ceil((hi[0] - lo[0]) / h / N), by = Math.ceil((hi[1] - lo[1]) / h / N), bz = Math.ceil((hi[2] - lo[2]) / h / N), nx = bx * N + 1, ny = by * N + 1, nz = bz * N + 1, F = new Float32Array(nx * ny * nz).fill(1), id = (x, y, z) => x + nx * (y + ny * z), live = [];
    for (let k = 0; k < bz; k++) for (let j = 0; j < by; j++) for (let i = 0; i < bx; i++) {
      const cx = lo[0] + (i + .5) * N * h, cy = lo[1] + (j + .5) * N * h, cz = lo[2] + (k + .5) * N * h, near = []; let solid = false;
      for (let n = 0; n < S.length; n++) { const s = S[n], q = distTo(s, cx, cy, cz); if (q < half + s.k + PAD) { near.push(n); if (!s.cut && q < half + s.k) solid = true; } }
      if (!solid) continue; live.push([i, j, k]); const x0 = i * N, y0 = j * N, z0 = k * N;
      for (let z = z0; z <= z0 + N; z++) for (let y = y0; y <= y0 + N; y++) for (let x = x0; x <= x0 + N; x++) { const q = id(x, y, z); if (F[q] === 1) F[q] = part.at(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h, near); }
    }
    const vid = new Map(), g = new Float32Array(8);
    for (const [i, j, k] of live) for (let z = k * N; z < (k + 1) * N; z++) for (let y = j * N; y < (j + 1) * N; y++) for (let x = i * N; x < (i + 1) * N; x++) {
      const q = id(x, y, z); let m = 0; for (let c = 0; c < 8; c++) { g[c] = F[q + (c & 1) + (c >> 1 & 1) * nx + (c >> 2) * nx * ny]; if (g[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
      let px = 0, py = 0, pz = 0, n = 0; for (let a = 0; a < 8; a++) for (let w = 0; w < 3; w++) { const b = a | 1 << w; if (b === a || (m >> a & 1) === (m >> b & 1)) continue; const t = g[a] / (g[a] - g[b]); px += (a & 1) + (w === 0 ? t : 0); py += (a >> 1 & 1) + (w === 1 ? t : 0); pz += (a >> 2) + (w === 2 ? t : 0); n++; }
      vid.set(q, out.pos.length / 3); vertex(part, rg, lo[0] + (x + px / n) * h, lo[1] + (y + py / n) * h, lo[2] + (z + pz / n) * h, out);
    }
    const dx = 1, dy = nx, dz = nx * ny, quad = (a, b, c, e, f) => { a = vid.get(a); b = vid.get(b); c = vid.get(c); e = vid.get(e); if (a === undefined || b === undefined || c === undefined || e === undefined) return; if (f) out.idx.push(a, c, b, a, e, c); else out.idx.push(a, b, c, a, c, e); };
    for (const q of vid.keys()) { const s = F[q] < 0; if (s !== F[q + dx] < 0) quad(q, q - dy, q - dy - dz, q - dz, !s); if (s !== F[q + dy] < 0) quad(q, q - dz, q - dz - dx, q - dx, !s); if (s !== F[q + dz] < 0) quad(q, q - dx, q - dx - dy, q - dy, !s); }
  };

  // one corner of the mesh: pulled onto the surface, shaded, painted and tied to the bones nearest to it
  const W = new Float32Array(KR.BONES), JT = [[B.jeL, 'elL', B.uaL, B.faL, .07], [B.jeR, 'elR', B.uaR, B.faR, .07], [B.jkL, 'knL', B.thL, B.shL, .1], [B.jkR, 'knR', B.thR, B.shR, .1], [B.jsL, 'shL', B.chs, B.uaL, .1], [B.jsR, 'shR', B.chs, B.uaR, .1], [B.jhL, 'hpL', B.pel, B.thL, .13], [B.jhR, 'hpR', B.pel, B.thR, .13]];
  const vertex = (part, rg, x, y, z, out) => {
    const S = part.s, e = part.h * .6; let n;
    for (let it = 0; it < 2; it++) { const v = part.at(x, y, z); n = norm([part.at(x + e, y, z) - part.at(x - e, y, z), part.at(x, y + e, z) - part.at(x, y - e, z), part.at(x, y, z + e) - part.at(x, y, z - e)]); if (it === 0) { const m = clamp(v, -e * 2, e * 2); x -= n[0] * m; y -= n[1] * m; z -= n[2] * m; } }
    const ao = clamp(Math.min(part.at(x + n[0] * .03, y + n[1] * .03, z + n[2] * .03) / .03, part.at(x + n[0] * .1, y + n[1] * .1, z + n[2] * .1) / .1) * 1.1 - .05), ds = [], sg = part.sg || .016; let best = 9, near = null, i = 0;
    W.fill(0); for (const s of S) { if (s.cut) continue; const q = distTo(s, x, y, z); ds.push(q); if (q < best) { best = q; near = s; } }
    for (const s of S) { if (s.cut) continue; const q = ds[i++] - best; if (q < .12) W[s.b] = Math.max(W[s.b], Math.exp(-q / sg)); }
    if (!part.stiff) for (const [jb, at, a, b, r] of JT) { const p = rg.J[at], rr = r * (part.bend || 1), q = Math.hypot(x - p[0], y - p[1], z - p[2]), k = .95 * Math.exp(-(q * q) / (rr * rr)), both = W[a] + W[b]; if (both > .01) { W[a] *= 1 - k; W[b] *= 1 - k; W[jb] += both * k; } }
    const o = [...W.keys()].sort((a, b) => W[b] - W[a]).slice(0, 4); let sum = 0; for (const b of o) sum += W[b]; const w = o.map((b) => Math.floor(W[b] / sum * 255)); w[0] += 255 - w[0] - w[1] - w[2] - w[3];
    if (near.thin && best > near.thin) near = { b: near.b };
    const P = { c: (near.col || part.col).slice(), m: (near.mat || part.mat).slice(), ao }; if (part.paint) part.paint(P, x, y, z, n, near);
    out.pos.push(x, y, z); out.nrm.push(n[0] * 127, n[1] * 127, n[2] * 127, P.ao * 127); out.col.push(P.c[0] * 255, P.c[1] * 255, P.c[2] * 255, 255); out.mat.push(P.m[0] * 255, P.m[1] * 255, P.m[2] * 255, P.m[3] * 255); out.bi.push(...o); out.bw.push(...w);
  };

  const empty = () => ({ pos: [], nrm: [], col: [], mat: [], bi: [], bw: [], idx: [] });
  /** Vertex data, 32 bytes each: place, normal and shade, colour, surface, bones, weights. */
  const pack = (o) => {
    const n = o.pos.length / 3, buf = new ArrayBuffer(n * 32), f = new Float32Array(buf), b = new Int8Array(buf), u = new Uint8Array(buf), byte = (v) => clamp(Math.round(v), 0, 255);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) f[i * 8 + k] = o.pos[i * 3 + k]; for (let k = 0; k < 4; k++) { b[i * 32 + 12 + k] = Math.round(o.nrm[i * 4 + k]); u[i * 32 + 16 + k] = byte(o.col[i * 4 + k]); u[i * 32 + 20 + k] = byte(o.mat[i * 4 + k]); u[i * 32 + 24 + k] = o.bi[i * 4 + k]; u[i * 32 + 28 + k] = byte(o.bw[i * 4 + k]); } }
    return { verts: buf, idx: new Uint32Array(o.idx), count: o.idx.length, n };
  };
  Object.assign(KR, { Part, meshPart, meshOut: empty, pack });
})();
