/* Farwheel: draws the world. Time of day, shadows, plants, places, the car, sea, sparks, then the finishing touches. FW.View */
(() => {
  'use strict';
  const FW = globalThis.FW, { clamp, lerp, sstep, V, Q, M, lin, hex, TILE } = FW, { PI, sin, cos, min, max, abs, floor, exp, hypot } = Math, Mo = FW.Models;
  // Low is for phones and older computers: light shaders (gl.js), fewer pixels, nearer plants. k: how many pixels for each one of the screen's
  const LEVELS = [
    { name: 'Low', lite: 1, dpr: 1.25, k: .8, px: .8e6, msaa: 0, sh: 1024, far: 4300, tufts: 800, ring: 36, trees: 400, reach: 1, rays: 0, air: 260, glow: 4 },
    { name: 'Medium', lite: 0, dpr: 1.5, k: 1, px: 1.6e6, msaa: 2, sh: 1536, far: 6600, tufts: 2800, ring: 62, trees: 660, reach: 2, rays: 1, air: 900, glow: 5 },
    { name: 'High', lite: 0, dpr: 1.75, k: 1, px: 3.4e6, msaa: 4, sh: 2048, far: 8600, tufts: 6000, ring: 88, trees: 960, reach: 2, rays: 1, air: 1800, glow: 6 },
    { name: 'Ultra', lite: 0, dpr: 2.5, k: 1.25, px: 6.4e6, msaa: 4, sh: 4096, far: 11600, tufts: 9000, ring: 118, trees: 1240, reach: 3, rays: 1, air: 1800, glow: 6 },
  ];
  const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const move = (m, x, y, z) => { const o = new Float32Array(m); for (let r = 0; r < 4; r++) o[12 + r] = m[r] * x + m[4 + r] * y + m[8 + r] * z + m[12 + r]; return o; };
  const HALF = new Float32Array([.5, 0, 0, 0, 0, .5, 0, 0, 0, 0, .5, 0, .5, .5, .5, 1]);

  // ---------- sparks, dust and leaves ----------
  class Sparks {
    constructor(n = 1400) { this.n = n; this.p = Array.from({ length: n }, () => ({ t: 0, life: 0 })); this.i = 0; this.data = new ArrayBuffer(n * 24); this.F = new Float32Array(this.data); this.U = new Uint8Array(this.data); }
    /** kind: 0 dust, 1 glow, 2 leaf, 3 ring. o: grow, drag, fall, spin, life. */
    add(kind, p, v, size, col, a, o = {}) { const q = this.p[this.i = (this.i + 1) % this.n]; q.k = kind; q.x = p[0]; q.y = p[1]; q.z = p[2]; q.vx = v[0]; q.vy = v[1]; q.vz = v[2]; q.s = size; q.c = col; q.a = a; q.grow = o.grow || 0; q.drag = o.drag ?? 1.5; q.fall = o.fall || 0; q.spin = o.spin || 0; q.r = Math.random(); q.u = Math.random(); q.w = Math.random(); q.life = o.life || 1; q.t = q.life; return q; }
    step(dt) { for (const q of this.p) { if (q.t <= 0) continue; q.t -= dt; const d = exp(-q.drag * dt); q.vx *= d; q.vy = q.vy * d - q.fall * dt; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.s += q.grow * dt; q.r += q.spin * dt; } }
    pack(ax, ay, az, eye) {
      const live = this.p.filter((q) => q.t > 0); for (const q of live) q.d = (q.x - eye[0]) ** 2 + (q.y - eye[1]) ** 2 + (q.z - eye[2]) ** 2; live.sort((a, b) => b.d - a.d); let i = 0;
      for (const q of live) { const f = q.t / q.life, a = q.a * (q.k === 0 ? min(1, (1 - f) * 8) * f : q.k === 2 ? min(1, f * 4) : f), o = i * 6, u = i * 24; this.F[o] = q.x - ax; this.F[o + 1] = q.y - ay; this.F[o + 2] = q.z - az; this.F[o + 3] = q.s; this.U[u + 16] = clamp(q.c[0], 0, 1) * 255; this.U[u + 17] = clamp(q.c[1], 0, 1) * 255; this.U[u + 18] = clamp(q.c[2], 0, 1) * 255; this.U[u + 19] = clamp(a, 0, 1) * 255; this.U[u + 20] = q.k; this.U[u + 21] = FW.mod(q.r, 1) * 255; this.U[u + 22] = q.u * 255; this.U[u + 23] = q.w * 255; i++; }
      return i;
    }
  }
  /** A strip that trails behind something: wheel tracks, wing tips, the boost streak. */
  class Ribbon {
    constructor(n, add) { this.n = n; this.add = add; this.pts = []; this.data = new ArrayBuffer(n * 32); this.F = new Float32Array(this.data); this.U = new Uint8Array(this.data); this.buf = null; }
    push(l, r, col, a) { this.pts.push({ l, r, col, a, t: 0 }); if (this.pts.length > this.n) this.pts.shift(); }
    tip(l, r, col, a) { const p = this.pts[this.pts.length - 1]; if (p) { p.l = l; p.r = r; p.col = col; p.a = a; } }
    step(dt, life) { for (const p of this.pts) p.t += dt; while (this.pts.length && this.pts[0].t > life) this.pts.shift(); this.life = life; }
    pack(ax, ay, az) { const n = this.pts.length; this.pts.forEach((p, i) => { const a = p.a * (1 - p.t / this.life) * min(1, i / 5); [p.l, p.r].forEach((q, s) => { const o = (i * 2 + s) * 4, u = o * 4 + 12; this.F[o] = q[0] - ax; this.F[o + 1] = q[1] - ay; this.F[o + 2] = q[2] - az; this.U[u] = p.col[0] * 255; this.U[u + 1] = p.col[1] * 255; this.U[u + 2] = p.col[2] * 255; this.U[u + 3] = clamp(a, 0, 1) * 255; }); }); return n * 2; }
  }

  class View {
    constructor(canvas) {
      this.cv = canvas; this.gl = new FW.GL(canvas); this.q = 2; this.next = null; this.scale = 1; this.anchor = [0, 0, 0]; this.tiles = new Map(); this.stat = {}; const g = this.gl.g, G = this.gl;
      const inst = () => ({ buf: g.createBuffer(), size: 0, n: 0 }); this.plants = {};
      for (const k in Mo.PLANTS) { const near = G.mesh(Mo.PLANTS[k](1)), far = Mo.SMALL.includes(k) ? near : G.mesh(Mo.PLANTS[k](0)); this.plants[k] = { near, far, lists: ['near', 'far', 'sh0', 'sh1'].map((l) => { const i = inst(); i.mesh = l === 'near' || l === 'sh0' ? near : far; i.vao = G.objVao(i.mesh, i.buf); i.parts = []; return i; }) }; }
      this.mob = (m) => { const i = inst(); i.mesh = G.mesh(m); i.vao = G.objVao(i.mesh, i.buf); i.data = new Float32Array(8 * 400); return i; };
      this.loot = { shard: this.mob(Mo.shard), fuel: this.mob(Mo.fuel), charge: this.mob(Mo.charge) }; this.hoops = this.mob(Mo.hoop); this.walkers = Mo.WALKERS.map((m) => this.mob(m)); this.flyer = this.mob(Mo.flyer);
      this.one = {}; for (const k of ['car', 'wheel', 'wing', 'beam', 'disc']) this.one[k] = G.mesh(Mo[k]); this.placeMesh = {}; for (const k in Mo.PLACES) this.placeMesh[k] = G.mesh(Mo.PLACES[k]);
      const flat = []; const S = 14000, n = 14; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const f = (v) => { const t = v / n * 2 - 1; return Math.sign(t) * t * t * S; }, a = f(i), b = f(i + 1), c = f(j), d = f(j + 1); flat.push(a, c, b, c, b, d, a, c, b, d, a, d); } this.seaN = flat.length / 2; this.seaV = g.createVertexArray(); g.bindVertexArray(this.seaV); const sb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, sb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(flat), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      this.sparks = new Sparks(); this.spkB = g.createBuffer(); this.spkV = g.createVertexArray(); g.bindVertexArray(this.spkV); g.bindBuffer(g.ARRAY_BUFFER, this.spkB); g.bufferData(g.ARRAY_BUFFER, this.sparks.data.byteLength, g.DYNAMIC_DRAW); [[0, 4, g.FLOAT, false, 0], [1, 4, g.UNSIGNED_BYTE, true, 16], [2, 4, g.UNSIGNED_BYTE, true, 20]].forEach(([i, c, t, nrm, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, c, t, nrm, 24, o); g.vertexAttribDivisor(i, 1); });
      this.tracks = [new Ribbon(420, 0), new Ribbon(420, 0)]; this.trails = [new Ribbon(70, 1), new Ribbon(70, 1), new Ribbon(60, 1), new Ribbon(60, 1)];
      const air = new Float32Array(1800 * 4), ar = FW.rng(5); for (let i = 0; i < air.length; i++) air[i] = ar(); this.airV = g.createVertexArray(); g.bindVertexArray(this.airV); const ab = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, ab); g.bufferData(g.ARRAY_BUFFER, air, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(0, 1); g.bindVertexArray(null);
      this.shade = [{ half: 62, deep: 260 }, { half: 420, deep: 900 }]; this.frames = 0; this.tone = { warm: .3, sat: .96, flash: 0, fade: 1 }; this.f32 = new Float32Array(1); this.u32 = new Uint32Array(this.f32.buffer);
    }
    load(world) { this.world = world; if (this.land) this.land.reset(world); else this.land = new FW.Land(this.gl, world); this.tiles.clear(); this.anchor = [0, 0, 0]; for (const r of [...this.tracks, ...this.trails]) r.pts.length = 0; for (const p of this.sparks.p) p.t = 0; this.quality(this.next ?? this.q); }
    /** Changes the picture level. When its shaders are not made yet, it changes a little later, by itself (render). */
    quality(q) {
      if (this.broken) q = 0; const lite = LEVELS[q].lite; this.gl.start(lite); try { if (!this.gl.ready(lite)) { this.next = q; return; } } catch (e) { if (lite || this.gl.g.isContextLost()) throw e; console.warn('Farwheel: the full shaders do not work here', e); this.broken = true; return this.quality(0); }
      this.next = null; this.gl.P = this.gl.sets[lite].P; this.q = q; const L = this.L = { ...LEVELS[q], sh: min(LEVELS[q].sh, this.gl.most) }, g = this.gl.g; if (this.land) { if (this.land.tufts !== L.tufts) { this.land.tufts = L.tufts; for (const c of this.land.chunks.values()) if (c.grass) { g.deleteBuffer(c.grass.b); g.deleteVertexArray(c.grass.a); c.grass = null; } } this.land.reach = L.reach; }
      for (const s of this.shade) { if (s.t && s.t.w !== L.sh) { this.gl.free(s.t); s.t = null; } if (!s.t) s.t = this.gl.target(L.sh, L.sh, { depthOnly: true }); s.age = 99; } this.resize(true);
    }
    /** Waits for the shaders of the level that was asked for. */
    async shaders(tell) { const t = performance.now(); while (this.next !== null) { this.quality(this.next); if (this.next === null) return; const l = LEVELS[this.next].lite; tell?.(this.gl.made(l)); if (!l && performance.now() - t > 30000) this.next = 0; await new Promise((r) => setTimeout(r, 12)); } }
    resize(force) {
      const L = this.L, W = this.cv.clientWidth || innerWidth, H = this.cv.clientHeight || innerHeight, d = min(L.dpr, (devicePixelRatio || 1) * L.k), k = min(d, Math.sqrt(L.px / (W * H))) * this.scale, w = max(8, Math.round(W * k)), h = max(8, Math.round(H * k)); if (!force && w === this.w && h === this.h) return;
      this.w = w; this.h = h; this.cv.width = w; this.cv.height = h; const G = this.gl, g = G.g; for (const t of [this.main, this.res, this.ldr, ...(this.bloom || []), this.ray]) G.free(t); if (this.over) g.deleteFramebuffer(this.over);
      this.main = L.msaa && G.smooth ? G.target(w, h, { msaa: L.msaa }) : null; if (this.main && !this.main.ok) { G.free(this.main); this.main = null; } this.res = G.target(w, h, { depth: true }); this.over = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, this.over); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.res.c, 0); this.ldr = this.main ? null : G.target(w, h, { ldr: true });
      this.bloom = []; let a = w, b = h; for (let i = 0; i < L.glow; i++) { a = max(2, a >> 1); b = max(2, b >> 1); this.bloom.push(G.target(a, b)); } this.ray = G.target(max(2, w >> 2), max(2, h >> 2));
    }

    /** Colours of the air at this spot and hour. t: 0 midnight, .5 noon. */
    air(x, z, t) {
      const w = this.world.raw(x, z).w, B = this.world.biomes; let zen = [0, 0, 0], hor = [0, 0, 0], water = [0, 0, 0], gr = [0, 0, 0], fog = 0, lava = 0; B.forEach((b, i) => { const k = w[i]; zen = V.add(zen, lin(b.zen), k); hor = V.add(hor, lin(b.hor), k); water = V.add(water, b.water, k); gr = V.add(gr, lin(b.ground), k); fog += b.fog * k; lava += b.lava ? k : 0; });
      const a = (t - .25) * 2 * PI, y = sin(a) * .88 + .1, h = Math.sqrt(max(0, 1 - y * y)), dir = V.norm([cos(a) * .86 * h / max(abs(cos(a)), .3) * .9, y, .45 * h + .12]), day = sstep(-.1, .2, y), dusk = exp(-(((y - .04) / .17) ** 2)), moon = V.norm([-dir[0], max(.42, -dir[1]), -dir[2] + .3]);
      const nz = [.006, .011, .034], nh = [.022, .038, .085], warm = mix3([1.15, .42, .13], hor, .16); zen = mix3(nz, zen, day); hor = mix3(mix3(nh, hor, day), mul3(warm, .95), dusk * .78); zen = mix3(zen, [.19, .09, .25], dusk * .45);
      const up = sstep(0, .42, y), sun = day > .02 && y > -.06, lum = sun ? sstep(-.06, .14, y) : sstep(-.06, -.2, y), col = sun ? mul3(mix3([2.9, 1.2, .45], [2.3, 2.16, 1.92], up), lum) : mul3([.16, .23, .42], lum), key = sun ? (y > .07 ? dir : V.norm([dir[0], .07, dir[2]])) : moon;
      const ambS = V.add(mul3(mix3(zen, hor, .5), .78), [.014, .02, .036]), ambG = V.add(mul3([gr[0] * .5 + .1, gr[1] * .5 + .1, gr[2] * .5 + .1], .12 + day * .55), mul3(hor, .1));
      return { zen, hor, dir, key, col, day, dusk, night: 1 - sstep(-.16, .04, y), glow: mul3(mix3([1.6, .55, .16], [1.1, .95, .72], up), sstep(-.2, .05, y)), ambS, ambG, fog, lava: lava > .5 ? 1 : 0, water, y };
    }

    tile(tx, tz) { const k = `${tx},${tz}`; let t = this.tiles.get(k); if (!t) { t = this.world.tile(tx, tz); t.key = k; t.pack = {}; t.packS = {}; this.tiles.set(k, t); this.packTile(t); this.onTile?.(t); } t.used = this.frames; return t; }
    packTile(t) { const [ax, , az] = this.anchor, go = (src, out) => { for (const k in src) { const a = src[k], n = a.length / 8, f = new Float32Array(n * 8), u = new Uint32Array(f.buffer); for (let i = 0; i < n; i++) { const o = i * 8, c = a[o + 6]; f[o] = a[o] - ax; f[o + 1] = a[o + 1]; f[o + 2] = a[o + 2] - az; f[o + 3] = a[o + 3]; f[o + 4] = a[o + 4]; f[o + 5] = a[o + 5]; u[o + 6] = FW.packCol(c); f[o + 7] = a[o + 7]; } out[k] = f; } }; go(t.big, t.pack); go(t.small, t.packS); }
    /** Takes one plant out of the picture. */
    fell(t, kind, i) { const a = t.big[kind]; if (a) { a[i * 8 + 3] = 0; t.pack[kind][i * 8 + 3] = 0; } }
    rebase(x, z) { if (hypot(x - this.anchor[0], z - this.anchor[2]) < 3000) return; this.anchor = [Math.round(x / 2048) * 2048, 0, Math.round(z / 2048) * 2048]; for (const t of this.tiles.values()) this.packTile(t); }
    /** Makes everything round a point before it is shown: land, plants and grass. Stops now and then to keep the page alive. */
    async settle(x, z, tell) {
      const R = this.L.trees, list = []; await this.land.ready(x, z, (k) => tell?.(k * .6)); this.rebase(x, z); for (let i = floor((x - R) / TILE); i <= floor((x + R) / TILE); i++) for (let j = floor((z - R) / TILE); j <= floor((z + R) / TILE); j++) if (!this.tiles.has(`${i},${j}`)) { const d = hypot((i + .5) * TILE - x, (j + .5) * TILE - z); if (d < R + 90) list.push([d, i, j]); }
      list.sort((a, b) => a[0] - b[0]); let t = performance.now(); const rest = async (k) => { if (performance.now() - t < 24) return; tell?.(k); await new Promise((r) => setTimeout(r, 0)); t = performance.now(); };
      for (let n = 0; n < list.length; n++) { this.tile(list[n][1], list[n][2]); await rest(.6 + .3 * n / list.length); } this.land.pick(x, z); for (const c of [...this.land.drawn]) if (c.l === 0 && !c.grass) { this.land.sow(c); await rest(.95); } tell?.(1);
    }
    seen(x, y, z, r) { for (const p of this.planes) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r) return false; return true; }
    /** Where a world point lands on the page: [x, y, in front]. */
    onPage(p) { const m = this.VP, x = p[0] - this.eye[0], y = p[1] - this.eye[1], z = p[2] - this.eye[2], w = m[3] * x + m[7] * y + m[11] * z + m[15], a = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, b = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; return [(a * .5 + .5) * this.cv.clientWidth, (.5 - b * .5) * this.cv.clientHeight, w > 0]; }

    // ---------- one frame. s: what the game knows ----------
    render(s) {
      if (this.next !== null) this.quality(this.next); const G = this.gl, g = G.g, L = this.L, car = s.car, cam = s.cam, eye = this.eye = cam.pos, [ex, ey, ez] = eye, land = this.land, W = this.world, T = s.time; this.frames++; this.resize();
      const asp = this.w / this.h, near = .35, far = 15000, P = M.persp(cam.fov, asp, near, far), Vw = M.view(cam.r, cam.u, cam.f, [0, 0, 0]), VP = this.VP = M.mul(P, Vw), iv = M.inv(VP), A = s.air;
      const row = (i) => [VP[i], VP[4 + i], VP[8 + i], VP[12 + i]], r3 = row(3); this.planes = [0, 1].flatMap((i) => { const r = row(i); return [1, -1].map((k) => { const p = r3.map((v, j) => v + r[j] * k), l = hypot(p[0], p[1], p[2]); return p.map((v) => v / l); }); }); this.planes.push((() => { const p = r3.map((v, j) => v + row(2)[j]), l = hypot(p[0], p[1], p[2]); return p.map((v) => v / l); })());
      const cx = s.focus[0], cz = s.focus[2]; land.pick(cx, cz); this.left = land.work(s.budget ?? 4); this.rebase(ex, ez); const [ax, , az] = this.anchor, org = [ax - ex, -ey, az - ez];

      // shadow cameras follow the car and move in whole texels
      const key = A.key, rt = V.norm(V.cross([0, 1, 0], key)), up = V.cross(key, rt), texel = (h) => 2 * h / L.sh;
      this.shade.forEach((c, i) => { c.age = (c.age ?? 99) + 1; c.draw = i === 0 || c.age >= (L.lite ? 5 : 3) || s.cut; if (!c.draw) return; c.age = 0; const push = i ? 170 : 24, ctr = [s.focus[0] + cam.f[0] * push, s.focus[1], s.focus[2] + cam.f[2] * push], q = texel(c.half), a = Math.round(V.dot(ctr, rt) / q) * q, b = Math.round(V.dot(ctr, up) / q) * q, d = V.dot(ctr, key); c.o = [0, 1, 2].map((k) => rt[k] * a + up[k] * b + key[k] * d); c.m = M.mul(M.ortho(c.half, c.half, -c.deep, c.deep), M.view(rt, up, mul3(key, -1), [0, 0, 0])); });
      for (const c of this.shade) { c.L = move(c.m, ex - c.o[0], ey - c.o[1], ez - c.o[2]); c.B = M.mul(HALF, c.L); }

      // what every shader needs
      const F = G.frame, wrap = (v) => FW.mod(v, 2048); let o = 0; const m4 = (m) => { F.set(m, o); o += 16; }, v4 = (a, b, c, d) => { F[o++] = a; F[o++] = b; F[o++] = c; F[o++] = d; }; m4(VP); m4(iv); m4(this.shade[0].B); m4(this.shade[1].B);
      v4(wrap(ex), ey, wrap(ez), T % 3600); v4(...A.key, A.day); v4(...A.col, A.night); v4(...A.zen, .000155 * A.fog); v4(...A.hor, s.cloud); v4(...A.glow, L.far); v4(...A.ambS, 0); v4(...A.ambG, A.lava);
      const hp = s.lamp || { p: [0, 0, 0], d: [0, 0, 1], k: 0 }; v4(hp.p[0] - ex, hp.p[1] - ey, hp.p[2] - ez, hp.k); v4(...hp.d, 0); const pt = s.point || { p: [0, 0, 0], c: [0, 0, 0], k: 0 }; v4(pt.p[0] - ex, pt.p[1] - ey, pt.p[2] - ez, pt.k); v4(...pt.c, 0);
      v4(.8, .6, s.wind ?? .3, 0); const sc = s.scan; v4(sc ? sc.x - ex : 0, sc ? sc.z - ez : 0, sc ? sc.r : 0, sc ? sc.a : 0); v4(this.w, this.h, near, far); v4(car.p[0] - ex, car.p[1] - ey, car.p[2] - ez, L.ring); v4(...A.dir, 0);
      for (let i = 0; i < 3; i++) { const b = W.bodies[i]; if (!b) { o += 16; F.fill(0, o - 16, o); continue; } v4(...b.dir, b.size); v4(...lin(b.a), 0); v4(...lin(b.b), 0); v4(b.ring, 0, cos(b.roll), sin(b.roll)); }
      g.bindBuffer(g.UNIFORM_BUFFER, G.ubo); g.bufferSubData(g.UNIFORM_BUFFER, 0, F); G.tex(0, G.noise);

      // plants in view, close ones in full and far ones plain
      const lists = this.plants; for (const k in lists) for (const l of lists[k].lists) { l.parts.length = 0; l.n = 0; } const R = L.trees, tx0 = floor((ex - R) / TILE), tx1 = floor((ex + R) / TILE), tz0 = floor((ez - R) / TILE), tz1 = floor((ez + R) / TILE); let made = 0; const todo = [];
      const addTo = (i, pack) => { for (const k in pack) { const l = lists[k].lists[i]; l.parts.push(pack[k]); l.n += pack[k].length / 8; } };
      for (let i = tx0; i <= tx1; i++) for (let j = tz0; j <= tz1; j++) {
        const dx = (i + .5) * TILE - ex, dz = (j + .5) * TILE - ez, d = hypot(dx, dz); if (d > R + 90) continue; const key2 = `${i},${j}`; if (!this.tiles.has(key2)) { todo.push([d, i, j]); continue; } const t = this.tile(i, j), y = (t.y ??= W.height(t.x0 + 64, t.z0 + 64)) - ey, vis = this.seen(dx, y, dz, 130);
        if (vis) { addTo(d < 170 ? 0 : 1, t.pack); if (d < 270) addTo(0, t.packS); } if (d < 165) addTo(2, t.pack); if (this.shade[1].draw && d < 560) addTo(3, t.pack);
      }
      todo.sort((a, b) => a[0] - b[0]); const t0 = performance.now(); for (const [, i, j] of todo) { if (made && performance.now() - t0 > (s.budget ?? 3)) break; this.tile(i, j); made++; } this.todo = todo.length - made; if (this.frames % 120 === 0) for (const [k, t] of this.tiles) if (t.used < this.frames - 240) this.tiles.delete(k);
      for (const k in lists) for (const l of lists[k].lists) this.fill(l);
      const put = (m, arr) => { m.n = min(arr.length, 400); arr.slice(0, 400).forEach((e, i) => { const f = m.data, q = i * 8; f[q] = e.x - ax; f[q + 1] = e.y; f[q + 2] = e.z - az; f[q + 3] = e.s ?? 1; f[q + 4] = e.yaw || 0; f[q + 5] = e.ph || 0; f[q + 6] = this.bits(FW.packCol(e.tint || [1, 1, 1])); f[q + 7] = e.k || 0; }); g.bindBuffer(g.ARRAY_BUFFER, m.buf); g.bufferData(g.ARRAY_BUFFER, m.data.subarray(0, max(8, m.n * 8)), g.DYNAMIC_DRAW); };
      for (const k in this.loot) put(this.loot[k], s.loot[k]); put(this.hoops, s.hoops); this.walkers.forEach((m, i) => put(m, s.walkers.filter((e) => e.kind === i))); put(this.flyer, s.flyers);

      const places = s.places, carM = M.trs([car.p[0] - ex, car.p[1] - ey, car.p[2] - ez], car.q), parts = [['car', carM]]; for (const w of car.wheels) parts.push(['wheel', M.mul(carM, w.m)]); if (car.wing > .02) for (const d of [1, -1]) { const f = 1 - car.wing, m = M.trs([d * .78, .5, -.35], Q.mul(Q.axis([0, 0, 1], d * (f * 1.25 + .04)), Q.axis([0, 1, 0], d * f * .9)), [car.wing, 1, lerp(.5, 1, car.wing)]); if (d < 0) for (let i = 0; i < 4; i++) m[i] *= -1; parts.push(['wing', M.mul(carM, m)]); }
      const placeM = places.map((p) => M.trs([p.x - ex, p.y - ey, p.z - ez], Q.axis([0, 1, 0], p.yaw)));

      // ---------- shadows ----------
      g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); g.depthMask(true); g.disable(g.BLEND); g.disable(g.CULL_FACE); G.tex(1, null); G.tex(2, null);
      this.shade.forEach((c, i) => {
        if (!c.draw) return; g.bindFramebuffer(g.FRAMEBUFFER, c.t.f); g.viewport(0, 0, L.sh, L.sh); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.6, 2);
        let u = G.shader('landSh'); g.uniformMatrix4fv(u.uL, false, c.L); for (const k of land.drawn) { if (k.l > (i ? 3 : 1)) continue; const dx = max(k.x - cx, cx - k.x - k.s, 0), dz = max(k.z - cz, cz - k.z - k.s, 0); if (hypot(dx, dz) > c.half * 1.6) continue; g.uniform4f(u.uTile, k.x - ex, -ey, k.z - ez, k.s / 32); g.bindVertexArray(k.vao); g.drawElements(g.TRIANGLES, land.count, g.UNSIGNED_SHORT, 0); }
        u = G.shader('objSh'); g.uniformMatrix4fv(u.uL, false, c.L); g.uniform4f(u.uW, .8, .6, s.wind ?? .3, T % 3600); g.uniform3fv(u.uOrg, org); g.uniform1i(u.uAnim, 0); g.uniform1f(u.uFade, 0); for (const k in lists) this.draw(lists[k].lists[i ? 3 : 2]);
        if (!i) { g.uniform1i(u.uAnim, 1); this.walkers.forEach((m) => this.draw(m)); g.uniform1i(u.uAnim, 3); for (const k in this.loot) this.draw(this.loot[k]); } g.uniform1i(u.uAnim, 2); this.draw(this.flyer); g.uniform1i(u.uAnim, 0); this.draw(this.hoops);
        u = G.shader('oneSh'); g.uniformMatrix4fv(u.uL, false, c.L); if (!i && !s.hideCar) for (const [k, m] of parts) this.solo(u, this.one[k], m); places.forEach((p, j) => { if (hypot(p.x - ex, p.z - ez) < c.half * 2) this.solo(u, this.placeMesh[p.kind], placeM[j]); }); g.disable(g.POLYGON_OFFSET_FILL);
      });

      // ---------- the solid world ----------
      const main = this.main || this.res; g.bindFramebuffer(g.FRAMEBUFFER, main.f); g.viewport(0, 0, this.w, this.h); g.clearColor(...A.hor, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); G.tex(1, this.shade[0].t.d); G.tex(2, this.shade[1].t.d);
      let u = G.shader('one'); g.uniform4f(u.uMat, s.burn, 1, s.brake ? 1.9 : .35, s.lampsOn ? 1.5 : .14); g.uniform3fv(u.uTint, s.paint); if (!s.hideCar) for (const [k, m] of parts) this.solo(u, this.one[k], m); g.uniform3f(u.uTint, 1, 1, 1); g.uniform4f(u.uMat, 1, 1 + A.night * .6, 1, 1); places.forEach((p, i) => { if (this.seen(p.x - ex, p.y - ey, p.z - ez, 45)) this.solo(u, this.placeMesh[p.kind], placeM[i]); });
      u = G.shader('obj'); g.uniform3fv(u.uOrg, org); g.uniform4f(u.uMat, 1, 1 + A.night * .9, 1, 1); g.uniform1i(u.uAnim, 0); for (const k in lists) { const sm = Mo.SMALL.includes(k); g.uniform1f(u.uFade, sm ? 250 : 0); this.draw(lists[k].lists[0]); g.uniform1f(u.uFade, R); this.draw(lists[k].lists[1]); }
      g.uniform1f(u.uFade, 0); this.draw(this.hoops); g.uniform1i(u.uAnim, 1); this.walkers.forEach((m) => this.draw(m)); g.uniform1i(u.uAnim, 2); this.draw(this.flyer); g.uniform1i(u.uAnim, 3); for (const k in this.loot) this.draw(this.loot[k]);
      u = G.shader('land'); let tris = 0; const show = []; for (const c of land.drawn) { const h = c.s / 2; if (this.seen(c.x + h - ex, (c.lo + c.hi) / 2 - ey, c.z + h - ez, hypot(h * 1.415, (c.hi - c.lo) / 2))) show.push(c); } show.sort((a, b) => a.l - b.l); for (const c of show) { g.uniform4f(u.uTile, c.x - ex, -ey, c.z - ez, c.s / 32); g.uniform3f(u.uMorph, cx - ex, cz - ez, c.s * FW.Land.K); g.bindVertexArray(c.vao); g.drawElements(g.TRIANGLES, land.count, g.UNSIGNED_SHORT, 0); tris += land.count / 3; }
      u = G.shader('grass'); let tuft = 0; for (const c of show) if (c.l === 0 && c.grass?.n && hypot(max(c.x - car.p[0], car.p[0] - c.x - 64, 0), max(c.z - car.p[2], car.p[2] - c.z - 64, 0)) < L.ring) { g.uniform4f(u.uTile, c.x - ex, -ey, c.z - ez, 1); g.bindVertexArray(c.grass.a); g.drawElementsInstanced(g.TRIANGLES, land.tuftN, g.UNSIGNED_SHORT, 0, c.grass.n); tuft += c.grass.n; }
      G.shader('sky'); g.depthMask(false); g.bindVertexArray(G.empty); g.drawArrays(g.TRIANGLES, 0, 3); this.stat = { tris: tris | 0, squares: show.length, tuft, left: this.left };
      if (this.main) { g.bindFramebuffer(g.READ_FRAMEBUFFER, this.main.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, this.res.f); g.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT, g.NEAREST); }

      // ---------- see-through things, tested against the solid depth by hand ----------
      g.bindFramebuffer(g.FRAMEBUFFER, this.over); g.viewport(0, 0, this.w, this.h); g.disable(g.DEPTH_TEST); G.tex(3, this.res.d); g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE);
      u = G.shader('sea'); g.uniform3fv(u.uWater, A.water); g.bindVertexArray(this.seaV); g.drawArrays(g.TRIANGLES, 0, this.seaN); g.blendFuncSeparate(g.ONE, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE);
      u = G.shader('rib'); g.uniform3fv(u.uOrg, org); for (const r of [...this.tracks, ...this.trails]) { const n = r.pack(ax, 0, az); if (n < 4) continue; if (!r.buf) { r.buf = g.createBuffer(); r.vao = g.createVertexArray(); g.bindVertexArray(r.vao); g.bindBuffer(g.ARRAY_BUFFER, r.buf); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 16, 0); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.UNSIGNED_BYTE, true, 16, 12); } g.bindBuffer(g.ARRAY_BUFFER, r.buf); g.bufferData(g.ARRAY_BUFFER, new Uint8Array(r.data, 0, n * 16), g.DYNAMIC_DRAW); g.uniform1f(u.uAdd, r.add); g.bindVertexArray(r.vao); g.drawArrays(g.TRIANGLE_STRIP, 0, n); }
      u = G.shader('fx'); for (const f of s.glows) { g.uniform1i(u.uKind, f.kind); g.uniform4f(u.uCol, ...f.col, f.a ?? 1); this.solo(u, this.one[f.kind === 0 || f.kind === 2 ? 'beam' : 'disc'], M.trs([f.p[0] - ex, f.p[1] - ey, f.p[2] - ez], Q.axis([0, 1, 0], f.yaw || 0), f.s)); }
      const n = this.sparks.pack(ax, 0, az, eye); if (n) { u = G.shader('spk'); g.uniform3fv(u.uOrg, org); g.bindVertexArray(this.spkV); g.bindBuffer(g.ARRAY_BUFFER, this.spkB); g.bufferSubData(g.ARRAY_BUFFER, 0, new Uint8Array(this.sparks.data, 0, n * 24)); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, n); }
      const w = s.weather; if (w && w.k > .01) { u = G.shader('air'); g.uniform4f(u.uAir, w.box, w.size, w.k * w.a, 0); g.uniform4f(u.uFall, ...w.fall, w.sway); g.uniform3f(u.uMove, ex % 4000, ey, ez % 4000); g.uniform4f(u.uCol, ...w.col, w.glow); g.bindVertexArray(this.airV); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, min(L.air, w.n || 9999)); }
      g.disable(g.BLEND);

      // ---------- glow, sun shafts, film ----------
      g.bindVertexArray(G.empty); u = G.shader('down'); let src = this.res; this.bloom.forEach((t, i) => { g.bindFramebuffer(g.FRAMEBUFFER, t.f); g.viewport(0, 0, t.w, t.h); G.tex(4, src.c); g.uniform4f(u.uP, 1 / src.w, 1 / src.h, i ? 0 : 1.15, 0); g.drawArrays(g.TRIANGLES, 0, 3); src = t; });
      u = G.shader('up'); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for (let i = this.bloom.length - 1; i > 0; i--) { const a = this.bloom[i], b = this.bloom[i - 1]; g.bindFramebuffer(g.FRAMEBUFFER, b.f); g.viewport(0, 0, b.w, b.h); G.tex(4, a.c); g.uniform4f(u.uP, 1 / a.w, 1 / a.h, .82, 0); g.drawArrays(g.TRIANGLES, 0, 3); } g.disable(g.BLEND);
      const sd = A.dir, sw = VP[3] * sd[0] + VP[7] * sd[1] + VP[11] * sd[2], sx = (VP[0] * sd[0] + VP[4] * sd[1] + VP[8] * sd[2]) / sw * .5 + .5, sy = (VP[1] * sd[0] + VP[5] * sd[1] + VP[9] * sd[2]) / sw * .5 + .5, ray = L.rays && sw > 0 && sx > -.6 && sx < 1.6 && sy > -.6 && sy < 1.6 && A.y > -.1;
      g.bindFramebuffer(g.FRAMEBUFFER, this.ray.f); g.viewport(0, 0, this.ray.w, this.ray.h); if (ray) { u = G.shader('ray'); G.tex(4, this.res.c); g.uniform4f(u.uP, sx, sy, (.42 + A.dusk * .35) * A.day, 0); g.drawArrays(g.TRIANGLES, 0, 3); } else { g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); }
      g.bindFramebuffer(g.FRAMEBUFFER, this.ldr ? this.ldr.f : null); g.viewport(0, 0, this.w, this.h); u = G.shader('final'); G.tex(4, this.res.c); G.tex(5, this.bloom[0].c); G.tex(6, this.ray.c); g.uniform4f(u.uP, s.rush || 0, this.frames % 64, this.tone.fade, .085 + A.night * .05); g.uniform4f(u.uG, A.dusk * .5 + .2, this.tone.sat, asp, this.tone.flash); g.drawArrays(g.TRIANGLES, 0, 3);
      if (this.ldr) { g.bindFramebuffer(g.FRAMEBUFFER, null); G.shader('fxaa'); G.tex(4, this.ldr.c); g.drawArrays(g.TRIANGLES, 0, 3); } g.bindVertexArray(null);
    }
    bits(v) { this.u32[0] = v; return this.f32[0]; }
    fill(l) { if (!l.n) return; const g = this.gl.g; g.bindBuffer(g.ARRAY_BUFFER, l.buf); const size = l.n * 32; if (size > l.size) l.size = Math.ceil(size * 1.5 / 1024) * 1024; g.bufferData(g.ARRAY_BUFFER, l.size, g.DYNAMIC_DRAW); let o = 0; for (const p of l.parts) { g.bufferSubData(g.ARRAY_BUFFER, o, p); o += p.byteLength; } }
    draw(l) { if (!l.n) return; const g = this.gl.g; g.bindVertexArray(l.vao); g.drawElementsInstanced(g.TRIANGLES, l.mesh.n, l.mesh.type, 0, l.n); }
    solo(u, mesh, m) { const g = this.gl.g; g.uniformMatrix4fv(u.uM, false, m); g.bindVertexArray(mesh.vao); g.drawElements(g.TRIANGLES, mesh.n, mesh.type, 0); }
  }
  // NaN patterns would be lost in a float, and alpha 255 with blue over 127 makes them, so keep alpha low
  FW.packCol = (c) => (clamp(c[0], 0, 1) * 255 | 0) | (clamp(c[1], 0, 1) * 255 | 0) << 8 | (clamp(c[2], 0, 1) * 255 | 0) << 16 | 0x3f000000;
  FW.View = View; FW.LEVELS = LEVELS;
})();
