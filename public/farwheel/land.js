/* Farwheel: the ground. Squares of land made as you go, finer close to the car and coarser far away; each square melts into the next
   size up before it is swapped, so nothing pops. Also the grass, and the height the wheels feel. FW.Land */
(() => {
  'use strict';
  const FW = globalThis.FW, { clamp, lerp, sstep, noise, rng, hash } = FW, { floor, sqrt, abs, max, min } = Math;
  const N = 32, BASE = 64, TOP = 6, W = N + 1, B = N + 5, K = 1.75, SKIRT = 4 * W, VERTS = W * W + SKIRT, STRIDE = 24;

  class Land {
    constructor(gl, world) {
      this.gl = gl; this.world = world; this.chunks = new Map(); this.pool = []; this.drawn = []; this.want = []; this.tick = 0; this.tufts = 2400; this.reach = 2;
      const g = gl.g, gr = new Float32Array(VERTS * 3), ix = []; let k = 0;
      this.edge = []; for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { gr[k++] = i; gr[k++] = j; gr[k++] = 0; }
      const out = (v) => v === 0 ? -.12 : v === N ? N + .12 : v, side = (f) => { for (let i = 0; i < W; i++) { const [x, z] = f(i); gr[k++] = out(x); gr[k++] = out(z); gr[k++] = 1; this.edge.push(z * W + x); } }; side((i) => [i, 0]); side((i) => [i, N]); side((i) => [0, i]); side((i) => [N, i]);
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * W + i; ix.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); }
      for (let s = 0; s < 4; s++) for (let i = 0; i < N; i++) { const a = W * W + s * W + i, t = this.edge[s * W + i], u = this.edge[s * W + i + 1]; s === 0 || s === 3 ? ix.push(t, u, a, u, a + 1, a) : ix.push(u, t, a, u, a, a + 1); }
      this.count = ix.length; this.gridBuf = g.createBuffer(); g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, this.gridBuf); g.bufferData(g.ARRAY_BUFFER, gr, g.STATIC_DRAW); this.ixBuf = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.ixBuf); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), g.STATIC_DRAW);
      const t = FW.Models.tuft; this.tuftN = t.i.length; this.tuftV = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.tuftV); g.bufferData(g.ARRAY_BUFFER, t.v, g.STATIC_DRAW); this.tuftI = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.tuftI); g.bufferData(g.ELEMENT_ARRAY_BUFFER, t.i, g.STATIC_DRAW);
      // scratch space
      this.H = new Float32Array(B * B); this.S = new Float32Array(B * B * 8); this.CN = new Float32Array(W * W * 2); this.buf = new ArrayBuffer(VERTS * STRIDE); this.F = new Float32Array(this.buf); this.I8 = new Int8Array(this.buf); this.U8 = new Uint8Array(this.buf); this.I16 = new Int16Array(this.buf);
    }
    reset(world) { for (const c of this.chunks.values()) this.drop(c); this.chunks.clear(); this.world = world; this.drawn = []; }
    drop(c) { if (c.grass) { this.gl.g.deleteBuffer(c.grass.b); this.gl.g.deleteVertexArray(c.grass.a); c.grass = null; } if (c.vao) this.pool.push([c.vao, c.vbo]); c.vao = null; }

    make(c) {
      const { world: w, H, S, CN, F, I8, U8, I16 } = this, step = BASE * (1 << c.l) / N, x0 = c.x, z0 = c.z, o = w.O, bs = w.biomes; let lo = 1e9, hi = -1e9;
      for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) { w.at(x0 + (i - 2) * step, z0 + (j - 2) * step, o); const k = j * B + i, s = k * 8; H[k] = o.h; S[s] = o.d1; S[s + 1] = o.d2; S[s + 2] = o.w[0]; S[s + 3] = o.w[1]; S[s + 4] = o.w[2]; S[s + 5] = o.w[3]; S[s + 6] = o.e; S[s + 7] = o.pad; }
      for (let j = 0; j < W; j += 2) for (let i = 0; i < W; i += 2) { const k = (j + 2) * B + i + 2, nx = (H[k - 2] - H[k + 2]) / (4 * step), nz = (H[k - 2 * B] - H[k + 2 * B]) / (4 * step), l = 1 / sqrt(nx * nx + nz * nz + 1), q = (j * W + i) * 2; CN[q] = nx * l; CN[q + 1] = nz * l; }
      for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const a = i & 1, b = j & 1; if (!a && !b) continue; const q = (j * W + i) * 2, p1 = ((j - b) * W + i + a) * 2, p2 = ((j + b) * W + i - a) * 2; CN[q] = (CN[p1] + CN[p2]) / 2; CN[q + 1] = (CN[p1 + 1] + CN[p2 + 1]) / 2; }
      const hs = c.l === 0 ? (c.h = c.h || new Float32Array(W * W)) : null, lush = c.l === 0 ? (c.lush = c.lush || new Float32Array(W * W)) : null, tint = c.l === 0 ? (c.tint = c.tint || new Uint8Array(W * W * 3)) : null, ox = w.ox, oz = w.oz;
      for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
        const v = j * W + i, k = (j + 2) * B + i + 2, s = k * 8, a = i & 1, b = j & 1, h = H[k], hm = a || b ? (H[k - b * B + a] + H[k + b * B - a]) / 2 : h, f = v * 6, y = v * STRIDE, x = x0 + i * step, z = z0 + j * step; lo = min(lo, h); hi = max(hi, h);
        const nx = (H[k - 1] - H[k + 1]) / (2 * step), nz = (H[k - B] - H[k + B]) / (2 * step), l = 1 / sqrt(nx * nx + nz * nz + 1); F[f] = h; F[f + 1] = hm; I8[y + 8] = nx * l * 127; I8[y + 9] = nz * l * 127; I8[y + 10] = CN[v * 2] * 127; I8[y + 11] = CN[v * 2 + 1] * 127;
        const e = S[s + 6], n1 = noise((x + ox) / 47, (z + oz) / 47, 11), n2 = noise((x + ox) / 210, (z + oz) / 210, 12), wood = sstep(-.45, .35, noise((x + ox) / 115, (z + oz) / 115, w.s[16])), p = sstep(-.22, .4, n1 * .7 + e * .5), r1 = abs(S[s]), r2 = abs(S[s + 1]);
        let r = 0, g = 0, bl = 0, cr = 0, cg = 0, cb = 0, sr = 0, sg = 0, sb = 0, gr = 0, gg = 0, gb = 0, lu = 0, sn = 0; const cm = sstep(-.35, .35, n2 + (h % 37) / 90);
        for (let q = 0; q < 4; q++) { const t = S[s + 2 + q]; if (t < .004) continue; const m = bs[q], A = m.ground, C = m.ground2, D = m.cliff, E = m.cliff2, G = m.sand, T = m.grass, fo = wood * m.trees * .42 * (m.lush > .3 ? 1 : .35), L = m.flora[0].t; r += t * lerp(lerp(A[0], C[0], p), L[0] * .72, fo); g += t * lerp(lerp(A[1], C[1], p), L[1] * .72, fo); bl += t * lerp(lerp(A[2], C[2], p), L[2] * .72, fo); cr += t * lerp(D[0], E[0], cm); cg += t * lerp(D[1], E[1], cm); cb += t * lerp(D[2], E[2], cm); sr += t * G[0]; sg += t * G[1]; sb += t * G[2]; gr += t * T[0]; gg += t * T[1]; gb += t * T[2]; lu += t * m.lush; if (m.snow < 500) sn += t * sstep(m.snow, m.snow + 34, h + n1 * 22 + n2 * 14); }
        const sand = 1 - sstep(1.4, 4.4 + n1 * 1.6, h); r = lerp(r, sr, sand); g = lerp(g, sg, sand); bl = lerp(bl, sb, sand); r = lerp(r, .92, sn); g = lerp(g, .95, sn); bl = lerp(bl, .98, sn); const j1 = .95 + n1 * .12; r *= j1; g *= j1; bl *= j1;
        U8[y + 12] = clamp(r, 0, 1) * 255; U8[y + 13] = clamp(g, 0, 1) * 255; U8[y + 14] = clamp(bl, 0, 1) * 255; U8[y + 15] = 255; U8[y + 16] = clamp(lerp(cr, .86, sn * .35), 0, 1) * 255; U8[y + 17] = clamp(lerp(cg, .9, sn * .35), 0, 1) * 255; U8[y + 18] = clamp(lerp(cb, .95, sn * .35), 0, 1) * 255; U8[y + 19] = 255; I16[y / 2 + 10] = clamp(S[s], -511, 511) * 64; I16[y / 2 + 11] = clamp(S[s + 1], -511, 511) * 64;
        if (hs) { hs[v] = h; lush[v] = lu * (1 - sand) * (1 - sn) * sstep(.72, .86, l) * sstep(8.5, 12, r1) * sstep(2.6, 4.4, r2) * (1 - sstep(0, .3, S[s + 7])) * (.45 + .55 * sstep(-.5, .1, n1)); tint[v * 3] = clamp(lerp(r, gr, .72) * j1, 0, 1) * 255; tint[v * 3 + 1] = clamp(lerp(g, gg, .72) * j1, 0, 1) * 255; tint[v * 3 + 2] = clamp(lerp(bl, gb, .72) * j1, 0, 1) * 255; }
      }
      const E = this.edge; for (let i = 0; i < SKIRT; i++) U8.copyWithin((W * W + i) * STRIDE, E[i] * STRIDE, (E[i] + 1) * STRIDE);
      const g = this.gl.g, old = this.pool.pop(); if (old) { [c.vao, c.vbo] = old; g.bindBuffer(g.ARRAY_BUFFER, c.vbo); g.bufferSubData(g.ARRAY_BUFFER, 0, this.buf); }
      else {
        c.vao = g.createVertexArray(); g.bindVertexArray(c.vao); g.bindBuffer(g.ARRAY_BUFFER, this.gridBuf); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); c.vbo = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, c.vbo); g.bufferData(g.ARRAY_BUFFER, this.buf, g.STATIC_DRAW); for (let i = 1; i < 6; i++) g.enableVertexAttribArray(i);
        g.vertexAttribPointer(1, 2, g.FLOAT, false, STRIDE, 0); g.vertexAttribPointer(2, 4, g.BYTE, true, STRIDE, 8); g.vertexAttribPointer(3, 4, g.UNSIGNED_BYTE, true, STRIDE, 12); g.vertexAttribPointer(4, 4, g.UNSIGNED_BYTE, true, STRIDE, 16); g.vertexAttribPointer(5, 2, g.SHORT, true, STRIDE, 20); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.ixBuf); g.bindVertexArray(null);
      }
      c.lo = lo; c.hi = hi; c.ready = true; c.lv = -1;
    }
    /** Grass for one near square. */
    sow(c) {
      const g = this.gl.g, r = rng(hash(c.ix, c.iz, 77)), n = this.tufts, d = new ArrayBuffer(n * 20), F = new Float32Array(d), U = new Uint8Array(d), step = BASE / N; let k = 0;
      for (let i = 0; i < n; i++) { const x = r() * BASE, z = r() * BASE, q = r(), s = r(), t = r(), v = min(N, Math.round(z / step)) * W + min(N, Math.round(x / step)), lu = c.lush[v]; if (q > lu) continue; F[k * 5] = x; F[k * 5 + 1] = this.local(c, x, z) - .03; F[k * 5 + 2] = z; F[k * 5 + 3] = (.3 + s * s * .52) * (.6 + lu * .5); const b = .86 + t * .28; U[k * 20 + 16] = min(255, c.tint[v * 3] * b); U[k * 20 + 17] = min(255, c.tint[v * 3 + 1] * b); U[k * 20 + 18] = min(255, c.tint[v * 3 + 2] * b); U[k * 20 + 19] = r() * 255; k++; }
      c.grass = { n: k, a: null, b: null }; if (!k) return; const a = c.grass.a = g.createVertexArray(), b = c.grass.b = g.createBuffer(); g.bindVertexArray(a); g.bindBuffer(g.ARRAY_BUFFER, this.tuftV); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(d, 0, k * 20), g.STATIC_DRAW); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 20, 0); g.vertexAttribDivisor(1, 1); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 4, g.UNSIGNED_BYTE, true, 20, 16); g.vertexAttribDivisor(2, 1); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.tuftI); g.bindVertexArray(null);
    }

    get(l, ix, iz) { const k = ((iz + 1048576) * 2097152 + ix + 1048576) * 8 + l; let c = this.chunks.get(k); if (!c) { const s = BASE * (1 << l); c = { k, l, ix, iz, x: ix * s, z: iz * s, s, ready: false, vao: null, vbo: null, grass: null, used: 0, lo: 0, hi: 0 }; this.chunks.set(k, c); } c.used = this.tick; return c; }
    /** Picks the squares to draw around (x, z) and lists the missing ones. */
    pick(x, z) {
      this.tick++; this.drawn.length = 0; this.want.length = 0; const s = BASE << TOP, a = floor(x / s), b = floor(z / s);
      for (let j = b - this.reach; j <= b + this.reach; j++) for (let i = a - this.reach; i <= a + this.reach; i++) { const dx = max(i * s - x, x - (i + 1) * s, 0), dz = max(j * s - z, z - (j + 1) * s, 0); if (dx * dx + dz * dz < (this.reach * s * .95) ** 2) this.visit(TOP, i, j, x, z); }
      this.want.sort((p, q) => p.pri - q.pri);
    }
    visit(l, ix, iz, x, z) {
      const c = this.get(l, ix, iz), dx = max(c.x - x, x - c.x - c.s, 0), dz = max(c.z - z, z - c.z - c.s, 0), d = sqrt(dx * dx + dz * dz); if (!c.ready) { c.pri = d / c.s - l * 3; this.want.push(c); }
      if (l > 0 && d < c.s * K) {
        const q = [this.get(l - 1, ix * 2, iz * 2), this.get(l - 1, ix * 2 + 1, iz * 2), this.get(l - 1, ix * 2, iz * 2 + 1), this.get(l - 1, ix * 2 + 1, iz * 2 + 1)];
        if (q.every((e) => e.ready)) { for (const e of q) this.visit(l - 1, e.ix, e.iz, x, z); return; }
        for (const e of q) if (!e.ready) { e.pri = d / c.s - (l - 1) * .1; this.want.push(e); }
      }
      if (c.ready) this.drawn.push(c);
    }
    /** Makes missing squares for at most ms milliseconds. Returns how many are still missing. */
    work(ms) {
      const t = performance.now(); let n = 0; for (const c of this.want) { if (c.ready) continue; if (performance.now() - t > ms) { n++; continue; } this.make(c); }
      if (this.tufts) for (const c of this.drawn) if (c.l === 0 && !c.grass) { if (performance.now() - t > ms) break; this.sow(c); }
      if (this.chunks.size > 900) { const l = [...this.chunks.values()].filter((c) => c.used < this.tick - 120).sort((a, b) => a.used - b.used).slice(0, 260); for (const c of l) { this.drop(c); this.chunks.delete(c.k); } }
      return n;
    }
    /** Fills in everything round a point before the picture is shown. Gives up its turn to keep the page alive. */
    async ready(x, z, tell) { let first = 0; for (let i = 0; i < 400; i++) { this.pick(x, z); const left = this.want.filter((c) => !c.ready).length; first = max(first, left); if (!left) break; this.work(40); tell?.(1 - left / (first + 40)); await new Promise((r) => setTimeout(r, 0)); } this.pick(x, z); tell?.(1); }

    local(c, x, z) { const s = BASE / N, i = clamp(floor(x / s), 0, N - 1), j = clamp(floor(z / s), 0, N - 1), fx = x / s - i, fz = z / s - j, h = c.h, a = j * W + i; return fx + fz < 1 ? h[a] + (h[a + 1] - h[a]) * fx + (h[a + W] - h[a]) * fz : h[a + W + 1] + (h[a + W] - h[a + W + 1]) * (1 - fx) + (h[a + 1] - h[a + W + 1]) * (1 - fz); }
    /** Height of the ground you see at a point. */
    height(x, z) { const ix = floor(x / BASE), iz = floor(z / BASE), c = this.chunks.get(((iz + 1048576) * 2097152 + ix + 1048576) * 8); return c && c.ready ? this.local(c, x - c.x, z - c.z) : this.world.height(x, z); }
    normal(x, z, d = .9) { const a = this.height(x - d, z) - this.height(x + d, z), b = this.height(x, z - d) - this.height(x, z + d), l = 1 / sqrt(a * a + b * b + 4 * d * d); return [a * l, 2 * d * l, b * l]; }
  }
  Land.K = K; Land.BASE = BASE; Land.N = N; FW.Land = Land;
})();
