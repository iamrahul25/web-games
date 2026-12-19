/* Farwheel: the car. Four sprung wheels on real ground, an easy-going grip model on top, a hop, a boost, and wings that hold it in the
   air while the charge lasts. No drawing here. FW.Car */
(() => {
  'use strict';
  const FW = globalThis.FW, { clamp, lerp, sstep, damp, V, Q, wrapPi, ROAD } = FW, { abs, max, min, exp, hypot, sin, cos, PI, atan2, sign } = Math;
  const HUB = -.14, TOP = .25, LONG = .64, RAD = .5, WX = .94, WZ = 1.41, G = 17;

  class Car {
    constructor() { this.wheels = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => ({ x: x * WX, z: z * WZ, front: z > 0, side: x, comp: 0, hub: HUB, spin: 0, on: false, wet: false, m: null, gp: [0, 0, 0] })); this.up = { engine: 0, tank: 0, charge: 0, wings: 0, grip: 0 }; this.ev = []; this.place(0, 5, 0, 0); this.fuel = 1; this.charge = 1; }
    place(x, y, z, yaw) { this.p = [x, y, z]; this.v = [0, 0, 0]; this.w = [0, 0, 0]; this.q = Q.axis([0, 1, 0], yaw); this.steer = 0; this.wing = 0; this.flying = false; this.boost = false; this.air = 0; this.ground = 0; this.slip = 0; this.drift = false; this.stuck = 0; this.hold = 0; this.gone = 0; this.launch = null; this.rest = 0; this.wet = 0; this.n = [0, 1, 0]; this.level = 0; this.spent = false; this.shut = false; this.climb = 0; this.axes(); this.p0 = [...this.p]; this.q0 = this.q; for (const w of this.wheels) { w.spin = 0; w.on = false; w.hub0 = w.hub; } }
    axes() { this.R = Q.rot(this.q, [1, 0, 0]); this.U = Q.rot(this.q, [0, 1, 0]); this.F = Q.rot(this.q, [0, 0, 1]); }
    get speed() { return V.len(this.v); }
    get yaw() { return atan2(this.F[0], this.F[2]); }
    event(type, o) { this.ev.push({ type, ...o }); }
    /** Ground or water under a point: [height, wet]. */
    under(env, x, z) { const h = env.land.height(x, z); if (h > -.35) return [h, false]; const t = env.time; return [-.42 + sin(x * .23 + t * 1.4) * .1 + sin(z * .31 + t * 1.1) * .1, true]; }

    /** i: throttle -1..1, steer -1..1 (+ turns towards +x, which is the driver's left), drift, boost, hop (held), hopped (just pressed). */
    step(dt, i, env) {
      const g = G * env.world.grav, up = this.up, v = this.v, p = this.p; this.p0 = [...p]; this.q0 = this.q; for (const w of this.wheels) w.hub0 = w.hub; this.axes(); const { R, U, F } = this;
      // ---------- springs ----------
      let on = 0, wet = 0; const f = [0, -g * (this.wing > .05 ? lerp(1, this.charge > 0 ? .02 : .34, this.wing) : 1), 0], t = [0, 0, 0], n = [0, 0, 0], k = g / (4 * .25), c = 1.85;
      for (const w of this.wheels) {
        const a = [R[0] * w.x + U[0] * TOP + F[0] * w.z, R[1] * w.x + U[1] * TOP + F[1] * w.z, R[2] * w.x + U[2] * TOP + F[2] * w.z], x = p[0] + a[0], y = p[1] + a[1], z = p[2] + a[2], [h, wt] = this.under(env, x - U[0] * .4, z - U[2] * .4), reach = U[1] > .25 ? (y - h) / max(U[1], .5) - RAD : 9;
        w.was = w.on; w.on = reach < LONG && U[1] > .25; w.wet = wt; const L = clamp(reach, .12, LONG); w.hub = damp(w.hub, TOP - L, 60, dt); w.gp[0] = x - U[0] * .4; w.gp[1] = h; w.gp[2] = z - U[2] * .4;
        if (!w.on) { w.comp = 0; continue; } on++; if (wt) wet++; const N = wt ? [0, 1, 0] : env.land.normal(w.gp[0], w.gp[2]); n[0] += N[0]; n[1] += N[1]; n[2] += N[2];
        const vx = v[0] + this.w[1] * a[2] - this.w[2] * a[1], vy = v[1] + this.w[2] * a[0] - this.w[0] * a[2], vz = v[2] + this.w[0] * a[1] - this.w[1] * a[0], comp = LONG - reach, into = -(vx * N[0] + vy * N[1] + vz * N[2]); let s = k * comp + c * (wt ? 1.8 : 1) * into; if (comp > .44) s += (comp - .44) * 95 + max(0, into) * 1.5; s = clamp(s, 0, g * 3.2); w.comp = comp;
        const fx = N[0] * s * .35 + U[0] * s * .65, fy = N[1] * s * .35 + U[1] * s * .65, fz = N[2] * s * .35 + U[2] * s * .65; f[0] += fx; f[1] += fy; f[2] += fz; t[0] += a[1] * fz - a[2] * fy; t[1] += a[2] * fx - a[0] * fz; t[2] += a[0] * fy - a[1] * fx;
      }
      const gf = on / 4; this.ground = gf; this.wet = on ? wet / on : 0; const wasAir = this.air;
      // ---------- in the air or not ----------
      if (on >= 2) { if (wasAir > .35) { const hit = -this.vyWas; this.event('land', { time: wasAir, hit, dist: this.launch ? hypot(p[0] - this.launch[0], p[2] - this.launch[2]) : 0, flew: this.flew, from: this.launch }); if (this.charge < .08) this.shut = true; } this.air = 0; this.flew = false; this.launch = null; this.flying = false; this.n = V.norm(n); } else { if (!this.launch) this.launch = [...p]; this.air += dt; } this.vyWas = v[1];
      const o = env.world.at(p[0], p[2], this.info || (this.info = { w: [0, 0, 0, 0] })); this.onRoad = gf > 0 && (abs(o.d1) < ROAD + 1 || o.pad > .6 || abs(o.d2) < 3); this.d1 = o.d1;
      // ---------- boost, hop and wings ----------
      const dry = this.fuel <= 0, wasBoost = this.boost; if (!i.boost || this.charge > .35) this.spent = false; this.boost = i.boost && !dry && !this.spent && this.charge > (wasBoost ? 0 : .06); const cells = 1 + up.charge * .28; if (this.boost) { this.charge = max(0, this.charge - dt / (4.6 * cells)); if (!this.charge) this.spent = true; /* an empty cell has to fill up a little first, or the boost stutters */ }
      if (this.boost && !wasBoost) this.event('boost');
      if (i.hopped && on >= 2) { const j = 7.6 * Math.sqrt(env.world.grav); v[0] += U[0] * j * .5; v[1] = max(v[1], 0) + j; v[2] += U[2] * j * .5; this.event('hop'); this.hold = 0; }
      this.hold = i.hop ? this.hold + dt : 0; if (!i.hop) this.shut = false; const wing = i.hop && !this.shut && on < 2 && this.air > .16 && this.hold > .16; if (wing && !this.flying) { this.flying = true; if (this.wing < .05) this.climb = Math.asin(clamp(this.F[1], -.9, .9)); this.flew = true; this.event('wings'); } if (!wing) this.flying = false; this.wing = damp(this.wing, wing ? 1 : 0, wing ? 9 : 6, dt); if (this.wing < .01) this.wing = 0;
      if (wing) this.charge = max(0, this.charge - dt / ((6.8 + up.wings * 2.4) * cells)); else if (!this.boost) this.charge = min(1, this.charge + dt * (on ? this.drift ? .3 : .105 : .03));
      // ---------- grip and drive ----------
      const steer = clamp(i.steer, -1, 1); this.steer = damp(this.steer, steer, abs(steer) > abs(this.steer) ? 7 : 10, dt); const spd = V.len(v);
      const top = (dry ? 11 : (58 + up.engine * 5) * (this.onRoad ? 1 : .87 + up.grip * .025)), boostTop = 96 + up.engine * 6;
      if (gf > 0) {
        const N = this.n; let fw = V.norm(V.sub(F, V.mul(N, V.dot(F, N)))), sd = V.cross(N, fw), vf = V.dot(v, fw), vs = V.dot(v, sd); const wq = this.wet, braking = i.throttle < -.1 && vf > 2; this.braking = braking;
        this.drift = (i.drift || (braking && abs(steer) > .5 && vf > 14)) && abs(vf) > 9 && wq < .5; const grip = (this.drift ? 1.35 : this.onRoad ? 8 : 5.6 + up.grip * .6) * (1 - wq * .62); const vs2 = vs * exp(-grip * gf * dt), lost = (vs - vs2) * (this.drift ? .75 : .3); vf += sign(vf || 1) * abs(lost) * (i.throttle > 0 ? 1 : .2);
        let a = 0; const lim = lerp(top, 21, wq), bl = lerp(boostTop, 60, wq); if (this.boost) { if (vf < bl) a = lerp(44, 9, clamp(vf / bl, 0, 1)); } else if (i.throttle > 0) { if (vf < lim) a = i.throttle * (dry ? 5 : 19 + up.engine * 1.6) * (1 - (max(vf, 0) / lim) ** 2 * .88) * lerp(1, .6, wq); } else if (i.throttle < 0) a = vf > .5 ? i.throttle * (this.drift ? 9 : 32) : vf > -15 ? i.throttle * 12 : 0;
        vf += a * gf * dt; const over = vf > lim && !this.boost ? .42 : .015; vf *= exp(-(over + (i.throttle === 0 && !this.boost ? .32 : 0) + wq * .12) * gf * dt); if (i.throttle === 0 && !this.boost && abs(vf) < 1.4 && N[1] > .88) { vf *= exp(-7 * dt); if (abs(vf) < .5) { const s = g * N[1]; v[0] += N[0] * -s * dt * .9; v[2] += N[2] * -s * dt * .9; } }
        const vn = V.dot(v, N); for (let j = 0; j < 3; j++) v[j] = fw[j] * vf + sd[j] * vs2 + N[j] * vn; this.slip = vs2; this.vf = vf;
        const av = abs(vf), turn = min(av / 4.4, 2.45 / (1 + av / 40) + .22) * (this.drift ? 1.5 : 1) * lerp(1, .6, wq), want = this.steer * turn * (vf < -.3 ? -1 : 1), wy = V.dot(this.w, N), nw = damp(wy, want, (this.drift ? 5 : 11) * gf, dt); for (let j = 0; j < 3; j++) this.w[j] += N[j] * (nw - wy);
        const s = this.w, rx = V.dot(s, R), rz = V.dot(s, F), kx = exp(-1.8 * dt), kz = exp(-2.4 * dt); for (let j = 0; j < 3; j++) s[j] += R[j] * rx * (kx - 1) + F[j] * rz * (kz - 1);
      } else { this.drift = false; this.braking = false; this.vf = V.dot(v, F); this.slip = 0; if (this.boost && !wing) { const s = spd < boostTop ? 22 : 0; for (let j = 0; j < 3; j++) v[j] += F[j] * s * dt; } }
      // ---------- flight ----------
      if (this.wing > .05) {
        const gl = this.charge <= 0 || dry, up1 = clamp(i.pitch || 0, -1, 1), lift = gl || up1 < -.1 ? -1 : this.clear(env), climb = this.climb = damp(this.climb, gl ? -.15 + up1 * .12 : max(.15 + up1 * (up1 > 0 ? .4 : .6), lift), 8, dt), bank = this.steer * .72, yaw = this.yaw + this.steer * .32 * this.wing, d = [sin(yaw) * cos(climb), sin(climb), cos(yaw) * cos(climb)], r0 = V.norm(V.cross([0, 1, 0], d)), u0 = V.cross(d, r0), r1 = V.add(V.mul(r0, cos(bank)), u0, -sin(bank)), u1 = V.cross(d, r1);
        this.q = Q.slerp(this.q, Q.basis(r1, u1, d), 1 - exp(-4.4 * this.wing * dt)); this.w = V.mul(this.w, exp(-9 * this.wing * dt)); this.axes(); const go = gl ? 30 : this.boost ? boostTop * .92 : 50 + up.wings * 3, sp = damp(spd, max(go, spd > go ? lerp(go, spd, .9) : go), gl ? .35 : this.boost ? 1.6 : .9, dt), kk = (1 - exp(-3.1 * dt)) * this.wing, l = this.F; for (let j = 0; j < 3; j++) v[j] = lerp(v[j], l[j] * sp, kk);
      } else if (on === 0) { // falling: ease level, let the driver lean
        const ax = V.cross(U, [0, 1, 0]), near = p[1] - env.land.height(p[0], p[2]), flip = U[1] < .1 ? 7 : 3.2; this.w = V.mul(this.w, exp(-1.6 * dt)); for (let j = 0; j < 3; j++) this.w[j] += (ax[j] * flip + R[j] * i.throttle * (near > 2 ? 1.5 : .3) + [0, 1, 0][j] * this.steer * 1.5) * dt;
      }
      // ---------- move ----------
      const lt = [V.dot(t, R) / 1.7, V.dot(t, U) / 2, V.dot(t, F) / .95]; for (let j = 0; j < 3; j++) { this.w[j] += (R[j] * lt[0] + U[j] * lt[1] + F[j] * lt[2]) * dt; v[j] += f[j] * dt; } const wl = V.len(this.w); if (wl > 7) this.w = V.mul(this.w, 7 / wl);
      const dragV = spd > 130 ? .5 : 0; for (let j = 0; j < 3; j++) { v[j] *= 1 - dragV * dt; p[j] += v[j] * dt; } if (wl > 1e-5) this.q = Q.norm(Q.mul(Q.axis(V.mul(this.w, 1 / wl), wl * dt), this.q)); this.axes();
      this.walls(dt, env); this.props(dt, env);
      // the body never sinks into the land
      let deep = 0; for (const [x, y, z] of [[0, -.3, 0], [.7, -.1, 2], [-.7, -.1, 2], [.7, 0, -2], [-.7, 0, -2], [0, 1.2, 0]]) { const b = V.add(p, V.add(V.add(V.mul(this.R, x), this.U, y), this.F, z)), [h] = this.under(env, b[0], b[2]), d = h - b[1]; if (d > 0) { deep = max(deep, d); const a = V.sub(b, p), N = env.land.normal(b[0], b[2]), tq = V.cross(a, N); for (let j = 0; j < 3; j++) this.w[j] += tq[j] * min(d, .5) * 14 * dt; } }
      if (deep > 0) { p[1] += min(deep, 1.2) * (deep > .6 ? .5 : .22); const N = env.land.normal(p[0], p[2]), vn = V.dot(v, N); if (vn < 0) { for (let j = 0; j < 3; j++) v[j] -= N[j] * vn * .8; if (vn < -7 && !this.sinceHit) { this.event('scrape', { hit: -vn }); this.sinceHit = .4; } } } this.sinceHit = max(0, (this.sinceHit || 0) - dt); if (this.sinceHit === 0) this.sinceHit = 0;
      // on its back or wedged: set it right
      if (this.U[1] < .35 && spd < 7) { this.stuck += dt; if (this.stuck > 1.1) { this.right(env); this.event('righted'); } } else this.stuck = 0;
      // ---------- fuel ----------
      const use = this.boost ? 2.3 : wing ? 1.2 : abs(i.throttle) * .9 + .06, tank = 340 * (1 + up.tank * .3); if (this.fuel > 0) { this.fuel = max(0, this.fuel - use * dt / tank * (this.wet > .5 && env.lava ? 7 : 1)); if (this.fuel === 0) this.event('dry'); }
      for (const w of this.wheels) { const r = w.on ? (w.front ? this.vf : this.boost || i.throttle > .5 && this.vf < 9 ? this.vf + 8 * (1 - min(1, this.vf / 12)) : this.vf) : w.rate || 0; w.rate = this.drift && i.drift && !w.front ? r * .2 : r; w.spin = (w.spin + w.rate * dt / RAD) % (2 * PI); }
    }
    /** How steeply to climb to pass over the land ahead. */
    clear(env) { const v = this.v, p = this.p; let a = -1; for (const t of [.5, 1.1, 1.8]) { const h = this.under(env, p[0] + v[0] * t, p[2] + v[2] * t)[0] + 5; a = max(a, atan2(h - p[1], hypot(v[0], v[2]) * t + 4)); } return min(a, .85); }
    right(env) { const y = this.yaw; this.p[1] = this.under(env, this.p[0], this.p[2])[0] + 1.3; this.q = Q.axis([0, 1, 0], y); this.w = [0, 0, 0]; this.v = V.mul(this.v, .2); this.stuck = 0; this.axes(); }
    /** Cliffs too steep to climb push back. */
    walls(dt, env) {
      const v = this.v, p = this.p, sp = hypot(v[0], v[2]); if (sp < 1) return; const dx = v[0] / sp, dz = v[2] / sp, r = 2.1 + sp * dt, h0 = p[1] - .62, h1 = env.land.height(p[0] + dx * r, p[2] + dz * r), h2 = env.land.height(p[0] + dx * (r + 1), p[2] + dz * (r + 1)); if (h1 - h0 < 1.15 || h2 - h0 < 2.5 || h2 - h1 < 1.15) return;
      const N = env.land.normal(p[0] + dx * (r + .4), p[2] + dz * (r + .4), 1.6), l = hypot(N[0], N[2]); if (l < .6) return; const nx = N[0] / l, nz = N[2] / l, vn = v[0] * nx + v[2] * nz; if (vn >= 0) return; v[0] -= nx * vn * 1.28; v[2] -= nz * vn * 1.28; v[1] = min(v[1], 4); if (vn < -6) this.event('crash', { hit: -vn, at: [p[0] + dx * 2.2, p[1], p[2] + dz * 2.2] }); this.w[1] += (nx * dz - nz * dx) * vn * .03;
    }
    /** Trees give way when you are quick. Rocks do not. */
    props(dt, env) {
      const p = this.p, v = this.v; for (const s of env.solid(p[0], p[2])) {
        if (s.gone || p[1] - .6 > s.y + s.h || p[1] + 1.2 < s.y) continue; const dx = p[0] - s.x, dz = p[2] - s.z, d = hypot(dx, dz), r = s.r + 1.15; if (d > r || d < .001) continue; const nx = dx / d, nz = dz / d, vn = v[0] * nx + v[2] * nz;
        if (!s.hard) s.push = (s.push || 0) + dt; if (!s.hard && (hypot(v[0], v[2]) > 6.5 || this.boost || s.push > .35)) { s.gone = true; const k = this.boost ? .985 : .93; v[0] *= k; v[2] *= k; this.event('smash', { s }); continue; }
        p[0] = s.x + nx * r; p[2] = s.z + nz * r; if (vn < 0) { v[0] -= nx * vn * 1.35; v[2] -= nz * vn * 1.35; if (vn < -5) this.event('crash', { hit: -vn, at: [s.x + nx * s.r, p[1], s.z + nz * s.r] }); }
      }
    }
    /** The car as it looks between its last two steps (k 0 to 1), written into `out`. A screen never refreshes in time with the steps, so drawing the last step as it is makes the car shake. */
    between(k, out, dt = 1 / 120) { out.p = V.lerp(this.p0, this.p, k); out.q = Q.slerp(this.q0, this.q, k); out.axes(); for (const w of this.wheels) { const st = w.front ? clamp(this.steer * .52 / (1 + abs(this.vf || 0) / 60), -.6, .6) : 0; let q = Q.mul(Q.axis([0, 1, 0], st), Q.axis([1, 0, 0], w.spin + (w.rate || 0) * (k - 1) * dt / RAD)); if (w.side < 0) q = Q.mul(q, Q.axis([0, 1, 0], PI)); w.m = FW.M.trs([w.x, lerp(w.hub0, w.hub, k), w.z], q); } }
  }
  /** Steers along the highway: for the title picture and for testing. */
  FW.pilot = (car, world, pace = 34) => { const a = world.toRoad(car.p[0], car.p[2]); if (!a) return { throttle: .6, steer: 0 }; let [x, z, tx, tz] = a; if (tx * car.F[0] + tz * car.F[2] < 0) { tx = -tx; tz = -tz; } const far = 9 + car.speed * .55, b = world.toRoad(x + tx * far, z + tz * far) || [x + tx * far, z + tz * far], yaw = atan2(b[0] - car.p[0], b[1] - car.p[2]), e = wrapPi(yaw - car.yaw), want = pace * (1 - min(.6, abs(e) * .8)); return { throttle: clamp((want - car.speed) * .25, -1, 1), steer: clamp(e * 2.6, -1, 1) }; };
  FW.Car = Car;
})();
