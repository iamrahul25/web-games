/* Knuckle Riot: sparks, fire, lightning, dust, streaks behind fists and feet, and the flashes of light they throw. KR.FX */
(() => {
  'use strict';
  const KR = globalThis.KR, { lerp, clamp, norm, sub, add, mul, hex } = KR, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), lin = (h) => hex(h).map((v) => v ** 2.2);
  // what the shader draws
  const K = { glow: 0, spark: 1, flame: 2, ring: 3, star: 4, bolt: 5, crack: 6, arc: 7, shard: 8, smoke: 9, rock: 10 }, WHITE = [1, 1, 1], STONE = [.10, .085, .09], DUST = [.32, .25, .24];

  class FX {
    constructor(max) { this.max = max; this.p = []; this.data = new Float32Array(max * 16); this.n = 0; this.flat = 0; this.lights = []; this.rings = []; this.streaks = []; this.rib = { n: 0, data: new Float32Array(9 * 9000) }; this.rich = 1; }
    clear() { this.p = []; this.lights = []; this.rings = []; this.streaks = []; }
    /** One particle. s: size, gr: growth a second, l: life, c: colour, a: strength, g: gravity, dr: drag, st: stretch with speed, fl: lies flat. */
    put(k, p, o) { if (this.p.length >= this.max) return; this.p.push({ k, x: p[0], y: p[1], z: p[2], v: o.v || [0, 0, 0], s: o.s || .1, gr: o.gr || 0, l: o.l || .3, t: 0, c: o.c || WHITE, c2: o.c2 || null, a: o.a === undefined ? 1 : o.a, g: o.g || 0, dr: o.dr || 0, st: o.st || 0, fl: o.fl || 0, r: o.r === undefined ? rnd(6.28) : o.r, w: o.w || 0, sd: rnd(), dir: o.dir || null, hold: o.hold || 0, real: !!o.real }); }
    light(p, c, k, fade = 9) { this.lights.push({ p, c, k, fade }); if (this.lights.length > 6) this.lights.shift(); }

    update(dt, real) {
      const out = []; for (const q of this.p) { const h = q.real ? real : dt; q.t += h; if (q.t >= q.l) continue; const d = Math.exp(-q.dr * h); q.v[0] *= d; q.v[2] *= d; q.v[1] = q.v[1] * d - q.g * h; q.x += q.v[0] * h; q.y += q.v[1] * h; q.z += q.v[2] * h; if (q.g && q.y < .02 && q.v[1] < 0) { q.y = .02; q.v[1] *= -.35; q.v[0] *= .6; q.v[2] *= .6; } q.s += q.gr * h; q.r += q.w * h; out.push(q); } this.p = out;
      for (const l of this.lights) l.k *= Math.exp(-l.fade * dt); this.lights = this.lights.filter((l) => l.k > .05); for (const r of this.rings) { r[2] += dt * 6; r[3] *= Math.exp(-dt * 3); } this.rings = this.rings.filter((r) => r[3] > .04);
      const D = this.data; let n = 0; const write = (q) => { const t = q.t / q.l, o = n * 16, f = q.hold ? (t < q.hold ? 1 : 1 - (t - q.hold) / (1 - q.hold)) : q.k === K.smoke ? Math.sin(Math.min(1, t * 1.2 + .15) * Math.PI) : 1 - t * t, c = q.c2 ? KR.mix3(q.c, q.c2, t) : q.c; D[o] = q.x; D[o + 1] = q.y; D[o + 2] = q.z; D[o + 3] = Math.max(q.s, .001); if (q.dir) { D[o + 4] = q.dir[0]; D[o + 5] = q.dir[1]; D[o + 6] = q.dir[2]; } else if (q.st) { D[o + 4] = q.v[0] * q.st; D[o + 5] = q.v[1] * q.st; D[o + 6] = q.v[2] * q.st; } else D[o + 4] = D[o + 5] = D[o + 6] = 0; D[o + 7] = q.r; D[o + 8] = c[0]; D[o + 9] = c[1]; D[o + 10] = c[2]; D[o + 11] = q.a * Math.max(f, 0); D[o + 12] = q.k; D[o + 13] = q.sd; D[o + 14] = t; D[o + 15] = q.fl; n++; };
      for (const q of this.p) if (q.fl) write(q); this.flat = n; for (const q of this.p) if (!q.fl) write(q); this.n = n; this.ribbons(dt);
    }

    // ---------- streaks ----------
    /** Adds the latest place of a fist or foot to its streak. */
    streak(key, tip, base, c, a, life) { let s = this.streaks.find((q) => q.key === key && q.open); if (!s) { s = { key, open: true, pts: [], c, a, life }; this.streaks.push(s); } const l = s.pts[s.pts.length - 1]; if (l && KR.len(sub(l.tip, tip)) < .012) return; s.pts.push({ tip, base, t: 0 }); if (s.pts.length > 26) s.pts.shift(); }
    cut(key) { for (const s of this.streaks) if (s.key.startsWith(key)) s.open = false; }
    ribbons(dt) {
      const R = this.rib.data; let n = 0; const put = (p, c, a, u, v) => { const o = n * 9; R[o] = p[0]; R[o + 1] = p[1]; R[o + 2] = p[2]; R[o + 3] = c[0]; R[o + 4] = c[1]; R[o + 5] = c[2]; R[o + 6] = a; R[o + 7] = u; R[o + 8] = v; n++; }, cr = (a, b, c, d, t) => a.map((_, i) => .5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t));
      for (const s of this.streaks) { for (const p of s.pts) p.t += dt; while (s.pts.length && s.pts[0].t > s.life) s.pts.shift(); const P = s.pts, m = P.length; if (m < 2) continue; let last = null; for (let i = 0; i < m - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(m - 1, i + 2)]; for (let k = 0; k < 4; k++) { if (n > 8980) break; const t = k / 4, age = lerp(b.t, c.t, t) / s.life, q = { tip: cr(a.tip, b.tip, c.tip, d.tip, t), base: cr(a.base, b.base, c.base, d.base, t), a: s.a * (1 - age) ** 1.3, u: i + t }; q.base = KR.mix3(q.base, q.tip, age * .6); if (last) { put(last.base, s.c, last.a, last.u, 0); put(last.tip, s.c, last.a, last.u, 1); put(q.tip, s.c, q.a, q.u, 1); put(last.base, s.c, last.a, last.u, 0); put(q.tip, s.c, q.a, q.u, 1); put(q.base, s.c, q.a, q.u, 0); } last = q; } } }
      this.streaks = this.streaks.filter((s) => s.pts.length > 1 || s.open); this.rib.n = n;
    }

    // ---------- recipes ----------
    sparks(p, dir, n, c, o = {}) { n = Math.round(n * this.rich); for (let i = 0; i < n; i++) { const a = rnd(-1, 1) * (o.spread || .9), e = rnd(-.5, 1) * (o.spread || .9), sp = rnd(.35, 1) * (o.v || 7); this.put(K.spark, p, { v: [Math.cos(a) * dir * sp, Math.sin(a) * sp * .8 + e * sp * .5 + (o.up || 1), rnd(-.5, .5) * sp], s: rnd(.010, .024) * (o.s || 1), st: .035, l: rnd(.16, .5), c: i % 3 ? c : WHITE, a: 2.4, g: 13, dr: 2.6 }); } }
    dust(x, n, o = {}) { n = Math.round(n * this.rich); for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(.4, 1) * (o.v || 2); this.put(K.smoke, [x + rnd(-.1, .1), .08, (o.z || 0) + rnd(-.1, .2)], { v: [Math.cos(a) * v, rnd(.2, .8) * (o.up || 1), Math.sin(a) * v * .6], s: rnd(.10, .2) * (o.s || 1), gr: .55, l: rnd(.4, .9), c: DUST, a: .20 * (o.a || 1), dr: 3.2, w: rnd(-1, 1) }); } }
    rocks(x, n, o = {}) { n = Math.round(n * this.rich); for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(.5, 1) * (o.v || 3); this.put(K.rock, [x + Math.cos(a) * .2, .1, Math.sin(a) * .2], { v: [Math.cos(a) * v, rnd(2, 6.5) * (o.up || 1), Math.sin(a) * v * .7 + .3], s: rnd(.02, .07) * (o.s || 1), l: rnd(.6, 1.3), c: STONE, a: 1, g: 15, w: rnd(-12, 12), hold: .8 }); } }
    crack(x, s, c, l = 3.5) { this.put(K.crack, [x, .012, 0], { s, l, c: mul(c, 1.6), a: .95, fl: 1, hold: .6 }); }
    wave(x, z, s, c, a = 1) { this.put(K.ring, [x, .03, z], { s: s * .25, gr: s * 3.2, l: .34, c, a, fl: 1 }); this.rings.unshift([x, z, .1, 1]); this.rings.length = Math.min(this.rings.length, 2); }
    /** A jagged bolt between two points. */
    bolt(a, b, w, c, l = .12, al = 2.2) { const d = sub(b, a), L = KR.len(d); this.put(K.bolt, KR.mix3(a, b, .5), { dir: mul(d, .5), s: w, l, c, a: al }); void L; }
    element(kind, p, dir, w, C) { // what the fighter's own power looks like
      const r = this.rich;
      if (kind === 'fire') { for (let i = 0; i < (4 + w * 5) * r; i++) this.put(K.flame, add(p, [rnd(-.1, .1), rnd(-.1, .1), rnd(-.1, .1)]), { v: [dir * rnd(.2, 3), rnd(.3, 2.4), rnd(-.8, .8)], s: rnd(.10, .2) * (1 + w * .25), gr: .6, l: rnd(.2, .5), c: C.b, c2: [.75, .05, .01], a: 1.5, dr: 3, w: rnd(-3, 3) }); this.sparks(p, dir, 5 + w * 4, C.a, { v: 5, up: 2 }); }
      else if (kind === 'bolt') { for (let i = 0; i < (3 + w * 2) * r; i++) { const a = rnd(6.28), L = rnd(.3, .7) * (1 + w * .25); this.bolt(p, add(p, [Math.cos(a) * L, Math.sin(a) * L, rnd(-.2, .2)]), rnd(.07, .14), i % 2 ? C.a : C.b, rnd(.06, .16)); } }
      else if (kind === 'rock') { this.rocks(p[0], 3 + w * 3, { v: 2 }); this.sparks(p, dir, 4 + w * 3, C.a, { v: 5 }); }
      else { for (let i = 0; i < (3 + w * 2) * r; i++) this.put(K.smoke, p, { v: [dir * rnd(.5, 2.6), rnd(.2, 1.4), rnd(-.6, .6)], s: rnd(.07, .14), gr: .7, l: rnd(.25, .6), c: [.75, .85, .85], a: .22, dr: 3 }); this.sparks(p, dir, 6 + w * 5, C.a, { v: 8 }); }
    }
    hit(p, dir, w, C, kind, o = {}) {
      const c = C.a, big = o.counter || w > 2; this.put(K.star, p, { s: .34 + w * .20 + (big ? .25 : 0), gr: 1.2, l: .11 + w * .025, c: KR.mix3(c, WHITE, .45), a: 2.2, r: rnd(6.28) }); this.put(K.glow, p, { s: .5 + w * .28, gr: 2, l: .16 + w * .03, c, a: .9 }); if (w > 0) this.put(K.ring, p, { s: .12, gr: 3.6 + w * 1.6, l: .16 + w * .05, c, a: .9 + w * .25 });
      this.sparks(p, dir, 7 + w * 9, c, { v: 6 + w * 2.6, spread: .75 }); for (let i = 0; i < 4 + w * 2; i++) this.put(K.spark, p, { v: [dir * rnd(.5, 3.5), rnd(.5, 3.4), rnd(-1.4, 1.4)], s: .008, st: .02, l: rnd(.25, .5), c: [.8, .9, 1], a: .7, g: 12 }); this.element(kind, p, dir, w * (o.sup ? 1.3 : .7), C); this.light([p[0], p[1], p[2] + .5], KR.mix3(c, WHITE, .4), 3 + w * 2.4, 10);
      if (w > 1) { this.dust(p[0], 4 + w * 2, { v: 2.4 }); for (let i = 0; i < 5; i++) { const a = rnd(6.28); this.put(K.spark, add(p, [Math.cos(a) * .25, Math.sin(a) * .25, 0]), { dir: [Math.cos(a) * rnd(.25, .5), Math.sin(a) * rnd(.25, .5), 0], s: .016, l: .1, c: WHITE, a: 2 }); } }
    }
    block(p, dir, w, sharp) { const c = sharp ? [1, .85, .35] : [.30, .60, 1]; this.put(K.ring, p, { s: .14, gr: sharp ? 5.5 : 2.6, l: sharp ? .26 : .16, c, a: sharp ? 2.4 : 1.4 }); this.put(K.glow, p, { s: sharp ? .7 : .4, l: .14, c, a: 1 }); this.sparks(p, -dir, sharp ? 18 : 5 + w * 3, c, { v: sharp ? 8 : 5, spread: 1.3 }); if (sharp) this.put(K.star, p, { s: .6, gr: 1, l: .14, c: [1, .95, .7], a: 2.2 }); this.light([p[0], p[1], .5], c, sharp ? 8 : 3, 11); }
    slam(x, C, big, kind) { this.crack(x, big ? 2.5 : 1.1, C.a, big ? 5 : 3); this.wave(x, 0, big ? 2.6 : 1.4, C.a, big ? 2 : 1.1); this.dust(x, big ? 26 : 12, { v: big ? 5.5 : 3.2, s: big ? 1.9 : 1.2, up: big ? 2 : 1, a: 1.2 }); this.rocks(x, big ? 30 : 10, { v: big ? 4.6 : 2.6, up: big ? 1.35 : .8, s: big ? 1.4 : 1 }); this.light([x, .5, .6], C.a, big ? 20 : 8, 5); if (big) { this.put(K.star, [x, .5, 0], { s: 2.2, gr: 3, l: .2, c: KR.mix3(C.a, WHITE, .5), a: 2 }); this.element(kind, [x, .4, 0], 1, 4, C); this.element(kind, [x, .4, 0], -1, 4, C); } }
    wall(x, y, side, C) { this.put(K.ring, [x, y, 0], { s: .2, gr: 6, l: .28, c: WHITE, a: 1.4 }); this.put(K.star, [x, y, 0], { s: 1, gr: 2, l: .16, c: KR.mix3(C.a, WHITE, .6), a: 2 }); this.sparks([x, y, 0], -side, 26, C.a, { v: 8, spread: 1.2 }); this.dust(x, 10, { v: 2.4 }); this.light([x - side * .4, y, .6], WHITE, 8, 8); }
    /** Every step while a shot flies. */
    shot(s, C, dt) {
      const n = dt * 60 * this.rich, p = [s.x, s.y, 0], d = Math.sign(s.v), many = (k, f) => { let c = k * n; while (c > 0) { if (c >= 1 || Math.random() < c) f(); c--; } };
      if (s.kind === 'fire') { this.put(K.glow, p, { s: .62, l: .03, c: C.a, a: 1.2 }); many(3.2, () => this.put(K.flame, add(p, [rnd(-.14, .14), rnd(-.15, .15), rnd(-.12, .12)]), { v: [s.v * rnd(.2, .75), rnd(.2, 1.3), rnd(-.4, .4)], s: rnd(.15, .27), gr: -.25, l: rnd(.14, .36), c: C.b, c2: [.8, .05, .01], a: 1.5, w: rnd(-4, 4) })); many(.7, () => this.sparks(p, -d, 1, C.a, { v: 3 })); }
      else if (s.kind === 'arc') { this.put(K.arc, p, { s: .66, l: .035, c: C.a, a: 2.6, r: d > 0 ? Math.sin(s.t) * .1 : Math.PI + Math.sin(s.t) * .1 }); this.put(K.glow, p, { s: .6, l: .03, c: C.b, a: .6 }); many(.8, () => this.bolt(add(p, [0, rnd(-.5, .5), 0]), add(p, [-d * rnd(.3, .9), rnd(-.6, .6), rnd(-.2, .2)]), .08, rnd() < .5 ? C.a : C.b, .08)); }
      else if (s.kind === 'quake') { many(1.6, () => this.rocks(s.x, 1, { v: 1.2, up: .85, s: 1.5 })); many(1.3, () => this.dust(s.x, 1, { v: 1, s: 1.3, up: 2 })); many(.5, () => this.crack(s.x, .5, C.a, 1.2)); this.put(K.glow, [s.x, .1, 0], { s: .7, l: .03, c: C.a, a: .9 }); many(1.2, () => this.put(K.shard, [s.x + rnd(-.1, .1), rnd(.1, .5), rnd(-.2, .2)], { dir: [d * .08, rnd(.2, .42), 0], s: rnd(.05, .09), l: .1, c: C.a, a: .9, r: 0 })); }
      else { this.put(K.glow, p, { s: .42, l: .03, c: C.b, a: 1.6 }); this.put(K.shard, p, { dir: [d * .17, 0, 0], s: .13, l: .03, c: C.b, a: 1.4 }); this.put(K.spark, add(p, [-d * .55, 0, 0]), { dir: [d * .62, 0, 0], s: .2, l: .04, c: C.a, a: 2 }); many(1.6, () => this.put(K.smoke, add(p, [-d * .35, rnd(-.06, .06), rnd(-.06, .06)]), { v: [-d * rnd(.4, 1.6), rnd(-.2, .4), 0], s: .09, gr: .6, l: rnd(.3, .6), c: [.7, .8, .8], a: .18 })); many(.4, () => this.put(K.ring, p, { s: .1, gr: 1.8, l: .2, c: C.a, a: .8 })); }
      const L = this.lights.find((l) => l.id === s.id); if (L) { L.p = [s.x, s.y, .5]; L.k = 4; } else { this.light([s.x, s.y, .5], C.a, 4, 12); this.lights[this.lights.length - 1].id = s.id; }
    }
    /** Power running along a limb during a special. */
    burn(kind, p, C, dt, k = 1) { let c = dt * 60 * 1.7 * k * this.rich; while (c > 0) { if (c >= 1 || Math.random() < c) { if (kind === 'fire') this.put(K.flame, add(p, [rnd(-.05, .05), rnd(-.05, .05), rnd(-.05, .05)]), { v: [rnd(-.4, .4), rnd(.4, 1.6), rnd(-.3, .3)], s: rnd(.09, .17), gr: -.05, l: rnd(.18, .4), c: C.b, c2: [.8, .05, .01], a: 1.3, w: rnd(-4, 4) }); else if (kind === 'bolt') { if (Math.random() < .6) this.bolt(p, add(p, [rnd(-.4, .4), rnd(-.4, .4), rnd(-.2, .2)]), .07, rnd() < .5 ? C.a : C.b, .08); } else if (kind === 'rock') { this.put(K.spark, p, { v: [rnd(-1, 1), rnd(.5, 2.4), rnd(-1, 1)], s: .014, st: .04, l: .3, c: C.a, a: 1.6, g: 5 }); } else this.put(K.spark, p, { v: [rnd(-1.6, 1.6), rnd(-.4, 2), rnd(-1, 1)], s: .014, st: .05, l: .22, c: C.a, a: 2 }); } c--; } }
    /** Light drawn into the body before a super. */
    gather(p, C, dt) { let c = dt * 60 * 2.2 * this.rich; while (c > 0) { if (c >= 1 || Math.random() < c) { const a = rnd(6.28), r = rnd(.9, 1.7), q = add(p, [Math.cos(a) * r, Math.sin(a) * r, rnd(-.5, .5)]); this.put(K.spark, q, { v: mul(norm(sub(p, q)), r * 4.2), s: .016, st: .05, l: .24, c: rnd() < .5 ? C.a : C.b, a: 2.4, real: true }); } c--; } }
    motes(x, dt, c) { if (Math.random() < dt * 9 * this.rich) this.put(K.glow, [x + rnd(-5, 5), rnd(.2, 3.2), rnd(-3.6, 2)], { v: [rnd(-.25, .1), rnd(-.05, .22), 0], s: rnd(.008, .02), l: rnd(2, 5), c, a: 1.1, hold: .6 }); }
  }
  Object.assign(KR, { FX, FXK: K, lin }); void clamp; void norm;
})();
