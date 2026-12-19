/* Knuckle Riot: turns what a fighter is doing into a moving body: poses blended over time, knocks that shake the spine, hair and cloth that
   swing. KR.Actor */
(() => {
  'use strict';
  const KR = globalThis.KR, { clamp, lerp, smooth, damp, AT, B, POSE_N, mixPose, flip, add, sub, mul, mad, norm, cross, len, m3, hex } = KR;
  const ease = { s: smooth, l: (t) => t, i: (t) => t * t * t, o: (t) => 1 - (1 - t) ** 3 }, tmp = new Float32Array(POSE_N), tmp2 = new Float32Array(POSE_N);
  /** A pose from keys [frame, pose, how it gets there] at time t. */
  const track = (keys, t, out) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)], k = b[0] > a[0] ? ease[b[2]](clamp((t - a[0]) / (b[0] - a[0]))) : 0; return mixPose(a[1], b[1], k, out); };
  const TURN = [AT.prot, AT.prot + 1, AT.prot + 2, AT.sp, AT.sp + 1, AT.sp + 2, AT.hd, AT.hd + 1, AT.hd + 2, AT.tum, AT.tum + 1, AT.tum + 2]; const wrap = (a) => a - Math.round(a / 360) * 360;
  // how each one breathes: speed, bob, sway
  const IDLE = { raze: [2.7, .012, .010], zari: [6.0, .020, .008], mammoth: [1.9, .016, .022], piston: [4.4, .014, .030] };
  // limb: the striking end and a point further up, for the streaks
  const LIMB = { hdL: [B.hdL, B.faL, .12], hdR: [B.hdR, B.faR, .12], ftL: [B.ftL, B.shL, .10], ftR: [B.ftR, B.shR, .10], uaR: [B.uaR, B.chs, .08] };

  class Actor {
    constructor(id, built, mesh) {
      this.id = id; this.D = KR.fighter(id); this.rig = built.rig; this.mesh = mesh; this.out = new Float32Array(POSE_N); this.off = new Float32Array(POSE_N); this.bones = new Float32Array(KR.BONES * 12); this.O = null; this.n = -1; this.face = 0; this.yaw = null; this.rate = 14; this.ph = 0; this.lastX = 0; this.time = Math.random() * 9;
      this.sp = [0, 0, 0]; this.spV = [0, 0, 0]; this.hd = [0, 0, 0]; this.hdV = [0, 0, 0]; this.trail = {}; this.col = { a: hex(this.D.a).map((v) => v ** 2.2), b: hex(this.D.b).map((v) => v ** 2.2) };
      this.tails = built.tails.map((t) => ({ ...t, p: null, c0: hex(t.col), c1: hex(t.tip) })); this.shake = [0, 0, 0]; this.flash = [1, 1, 1, 0]; this.aura = [0, 0, 0, 0]; this.heat = 0; this.hidden = false;
    }
    reset() { this.n = -1; this.yaw = null; this.off.fill(0); this.trail = {}; for (const t of this.tails) t.p = null; this.flash[3] = 0; this.aura[3] = 0; }
    /** A knock: the spine and head whip. */
    knock(dir, w, y) { const k = [130, 230, 340, 460][w]; this.spV[0] -= k * (y > 1.25 ? 1 : -1.1); this.hdV[0] -= k * 1.6 * (y > 1.25 ? 1 : -.4); this.spV[1] += (Math.random() - .5) * k; this.hdV[1] += (Math.random() - .5) * k * 1.6; this.hdV[2] += (Math.random() - .5) * k; void dir; }

    /** What the body should look like now, before blending. Faces right; mirrored later. */
    target(f, S, t, out) {
      const P = this.D.P, I = IDLE[this.id], T = this.time, A = AT, copy = (p) => out.set(p);
      switch (f.st) {
        case 'stand': {
          copy(P.stand); const s = Math.sin(T * I[0]), b = this.id === 'zari' ? Math.abs(s) : s, w = f.vx * f.face, sp = Math.abs(w); out[A.pel + 1] += b * I[1]; out[A.pel] += Math.sin(T * I[0] * .5) * I[2]; out[A.LH + 1] += Math.sin(T * I[0] - .7) * I[1] * 1.2; out[A.RH + 1] += Math.sin(T * I[0] - 1.1) * I[1] * 1.2; out[A.sp] += s * 1.5; if (this.id === 'piston') { out[A.sp + 2] += Math.sin(T * 2.2) * 5; out[A.pel + 2] += Math.sin(T * 2.2) * .02; }
          if (sp > .3) { const a = this.ph, st = .16; out[A.LF] += Math.sin(a) * st; out[A.RF] -= Math.sin(a) * st; out[A.LF + 1] += Math.max(0, Math.cos(a) * Math.sign(w)) * .09; out[A.RF + 1] += Math.max(0, -Math.cos(a) * Math.sign(w)) * .09; out[A.pel + 1] -= .015 + Math.abs(Math.sin(a)) * .02; out[A.prot] += w > 0 ? 5 : -5; } break;
        }
        case 'crouch': copy(P.crouch); out[A.pel + 1] += Math.sin(T * I[0]) * .008; break;
        case 'hop': copy(P.squat); break;
        case 'jump': { const k = clamp(.5 - f.vy / 12); mixPose(P.rise, P.fall, k, out); if (this.D.flip && (f.kind === 'F' || f.kind === 'B')) { const a = smooth(clamp((t - 5) / 30)); mixPose(out, P.curled, Math.sin(a * Math.PI) * .8, out); out[A.tum] = 360 * a * (f.kind === 'F' ? 1 : -1); } break; }
        case 'land': mixPose(P.stand, P.squat, f.len > 6 ? 1 - smooth((t - f.len * .4) / (f.len * .6)) : .65, out); break;
        case 'dash': { copy(P.dash); const a = t * .42; out[A.LF] += Math.cos(a) * .14; out[A.RF] += Math.sin(a) * .1; break; }
        case 'back': copy(P.back); break;
        case 'atk': if (f.mv.sup) this.charge(S, f, out); else track(f.mv.keys, t, out); break;
        case 'guard': copy(f.kind === 'low' ? P.blockLow : P.block); { const k = 1 - clamp(t / 8); out[A.pel] -= k * .05; out[A.sp] += k * 9; out[A.LH] -= k * .06; out[A.RH] -= k * .06; } break;
        case 'hit': { const q = f.kind === 'Mid' ? P.hitMid : f.kind === 'Low' ? P.hitLow : f.kind === 'stagger' ? P.stagger : P.hitHigh; mixPose(P.stand, q, t < f.len * .5 ? 1 : 1 - smooth((t - f.len * .5) / (f.len * .5)), out); break; }
        case 'fold': mixPose(P.hitMid, P.knees, smooth(t / 22), out); break;
        case 'air': {
          const fall = clamp((3 - f.vy) / 11); mixPose(P.flung, P.curled, f.kind === 'Mid' || f.kind === 'trip' || f.kind === 'bounce' ? .75 * (1 - fall) : 0, out); let lean = lerp(-24, -96, smooth(fall)); if (f.kind === 'trip') lean = lerp(-50, -92, fall); if (f.kind === 'blast') lean = lerp(-50, -88, fall); if (f.kind === 'bounce' || f.kind === 'spike') lean = lerp(-86, -98, fall); out[A.tum] += lean;
          if (f.spun) { out[A.prot + 1] += t * 21; } else if (f.kind === 'up' || f.kind === 'lift') out[A.tum] -= Math.max(0, t - 12) * 1.2 * (1 - fall); const low = clamp(1 - f.y / .9) * clamp(t / 10); out[A.pel + 1] -= .80 * low * smooth(fall + .25); break;
        }
        case 'splat': copy(P.flung); out[A.LH] = -.12; out[A.LH + 1] = .16; out[A.LH + 2] = -.62; out[A.RH] = -.12; out[A.RH + 1] = .10; out[A.RH + 2] = .62; out[A.sp] = -6; out[A.hd] = t < 6 ? -30 : 26; out[A.LF] = .10; out[A.LF + 1] = .16; out[A.RF] = .0; out[A.RF + 1] = .10; out[A.tum] = -8; out[A.prot + 1] = 6; break;
        case 'down': copy(P.down); if (f.ko) out[A.hd + 1] = 34; break;
        case 'up': if (t < 9) mixPose(P.down, P.sit, smooth(t / 9), out); else if (t < 17) mixPose(P.sit, P.squat, smooth((t - 9) / 8), out); else mixPose(P.squat, P.stand, smooth((t - 17) / 9), out); break;
        case 'script': { const s = S.scr; if (!s) { copy(P.stand); break; } if (s.f === (f.self || f)) track(s.d.atk, t, out); else track(KR.victim(this.id, s.key === 'super' ? s.f.id : s.key, s.d.vic), t, out); break; }
        case 'win': track(this.D.winKeys, t, out); out[A.pel + 1] += Math.sin(T * 2.2) * .006; out[A.sp] += Math.sin(T * 2.2) * 1.2; break;
        case 'lose': copy(P.knees); out[A.sp] += Math.sin(T * 3) * 3; break;
        default: copy(P.stand);
      }
    }
    charge(S, f, out) { // the breath before a super, then the rush
      const P = this.D.P, A = AT, fl = S.flash; if (!fl) { out.set(P.dash); return; } const k = smooth(fl.t / 14), w = this.D.winKeys; mixPose(P.stand, P.squat, Math.min(1, k * 1.2), tmp2); out.set(tmp2); if (fl.t > 14) mixPose(tmp2, w[w.length - 1][1], ease.o(clamp((fl.t - 14) / 12)), out); if (fl.t > 36) mixPose(out, P.dash, smooth((fl.t - 36) / 10), out); out[A.sp + 2] += Math.sin(fl.t * 2.3) * 1.2 * k;
    }

    /** Moves the body on. dt: seconds that passed for it (0 while a hit holds still), real: seconds that really passed. */
    update(f, S, alpha, dt, real, wind) {
      this.time += real; const held = S.stop > 0 || S.flash, t = f.t + (held ? 0 : alpha), dx = f.x - this.lastX; if (Math.abs(dx) < .5) this.ph += dx * f.face / .62 * Math.PI * 1.5; this.lastX = f.x; this.target(f, S, t, tmp); let goal = tmp; if (f.face < 0) goal = flip(tmp, tmp2);
      const turn = f.face < 0 ? 180 : 0, snap = this.yaw === null, changed = this.n !== f.n || this.face !== f.face || this.scrN !== (S.scr ? 1 : 0); if (snap) { this.yaw = turn; this.off.fill(0); } else if (changed) { for (let i = 0; i < POSE_N; i++) this.off[i] = this.out[i] - goal[i]; for (const i of TURN) this.off[i] = wrap(this.off[i]); this.rate = f.st === 'atk' ? 26 : f.st === 'hit' || f.st === 'air' || f.st === 'guard' ? 34 : f.st === 'script' ? 30 : 13; }
      this.n = f.n; this.face = f.face; this.scrN = S.scr ? 1 : 0; const k = Math.exp(-this.rate * (S.stop > 0 ? 0 : real)); for (let i = 0; i < POSE_N; i++) { this.off[i] *= k; this.out[i] = goal[i] + this.off[i]; } this.yaw = f.st === 'script' && S.scr && S.scr.d.blink ? turn : damp(this.yaw, turn, 18, real);
      const h = Math.min(real, .03), spring = (p, v, s, d) => { for (let i = 0; i < 3; i++) { v[i] += (-p[i] * s - v[i] * d) * h; p[i] = clamp(p[i] + v[i] * h, -46, 46); } }; spring(this.sp, this.spV, 260, 17); spring(this.hd, this.hdV, 200, 13); const m = f.face < 0 ? -1 : 1;
      this.O = KR.solve(this.rig, this.out, { x: f.x, y: f.y, z: f.z || 0, yaw: this.yaw }, { sp: [this.sp[0], this.sp[1] * m, this.sp[2] * m], hd: [this.hd[0], this.hd[1] * m, this.hd[2] * m] }); KR.skin(this.rig, this.O, this.bones);
      this.flash[3] = damp(this.flash[3], 0, 22, real); this.x = f.x; for (const q of this.tails) this.swing(q, clamp(real, .0005, .033), wind, f);
      if (this.tails.length) this.tail = this.weave();
    }
    /** Where the striking end of a limb is. */
    end(limb) { const [a, b, r] = LIMB[limb] || LIMB.hdR, O = this.O, ya = O[a].R, tip = a === B.ftL || a === B.ftR ? add(O[a].p, m3.v(ya, [r, -.04, 0])) : mad(O[a].p, [ya[3], ya[4], ya[5]], r); return { tip, base: KR.mix3(O[a].p, O[b].p, .75) }; }
    at(bone, p) { return KR.onBone(this.rig, this.O, B[bone], p); }
    get mid() { return this.O[B.spn].p; }

    swing(q, dt, wind, f) {
      const a = KR.onBone(this.rig, this.O, q.bone, q.at), L = q.len / (q.n - 1), R = m3.mul(this.O[q.bone].R, m3.t(this.rig.bind[q.bone].R)), back = m3.v(R, q.at[0] > .05 ? [.5, -1, 0] : [-1, -.25, 0]); if (!q.p || len(sub(q.p[0], a)) > 1.2) { q.p = []; q.o = []; for (let i = 0; i < q.n; i++) { const p = mad(a, back, i * L * .7); q.p.push(p); q.o.push(p.slice()); } }
      const t = this.time, c = this.O[B.chs].p, pl = this.O[B.pel].p, drag = q.round ? .965 : .95, dd = dt * dt;
      for (let i = 1; i < q.n; i++) { const p = q.p[i], o = q.o[i], g = q.round ? -13 : -8.5, wx = wind * (.8 + .6 * Math.sin(t * 5.3 + i * .8)) * (q.round ? .7 : 1.5), wz = Math.sin(t * 4.1 + i * .9) * 1.8, n = [p[0] + (p[0] - o[0]) * drag + wx * dd, p[1] + (p[1] - o[1]) * drag + (g + (q.round ? 0 : Math.sin(t * 7 + i) * 2.4)) * dd, p[2] + (p[2] - o[2]) * drag + wz * dd]; q.o[i] = p; q.p[i] = n; }
      q.p[0] = a; for (let it = 0; it < 5; it++) for (let i = 1; i < q.n; i++) { const p = q.p[i - 1], n = q.p[i], d = sub(n, p), l = len(d) || 1, e = (l - L) / l; if (i === 1) { for (let k = 0; k < 3; k++) n[k] -= d[k] * e; } else for (let k = 0; k < 3; k++) { p[k] += d[k] * e * .5; n[k] -= d[k] * e * .5; } if (i === 1) { const w = mad(a, back, L), s = q.round ? .25 : .06; for (let k = 0; k < 3; k++) n[k] = lerp(n[k], w[k], s); } }
      for (let i = 1; i < q.n; i++) { const p = q.p[i]; for (const [s, r] of [[c, .155], [pl, .15]]) { const d = sub(p, s), l = len(d); if (l < r && l > .001) { for (let k = 0; k < 3; k++) p[k] = s[k] + d[k] / l * r; } } if (p[1] < .03) p[1] = .03; } void f;
    }
    weave() { // hair and cloth as soft tubes, flat for cloth
      const v = [], ix = [], N = 6; let base = 0;
      for (const q of this.tails) {
        const R = this.O[q.bone].R, side0 = [R[6], R[7], R[8]]; for (let i = 0; i < q.n; i++) {
          const t = i / (q.n - 1), p = q.p[i], d = norm(sub(q.p[Math.min(i + 1, q.n - 1)], q.p[Math.max(i - 1, 0)])), s = norm(mad(side0, d, -KR.dot(side0, d))), u = cross(d, s), w = q.w * (q.round ? (i === 0 ? .55 : Math.sin(Math.min(1, t * 1.15 + .22) * Math.PI) ** .6 * .9 + .04) : lerp(.85, 1.15, t)), h = q.round ? w : w * .14, k = smooth((t - .35) / .65), c = KR.mix3(q.c0, q.c1, q.round ? k : k * .9);
          for (let j = 0; j < N; j++) { const a = j / N * 6.2832, x = Math.cos(a), y = Math.sin(a), n = norm(add(mul(s, x / w), mul(u, y / h))); v.push(add(p, add(mul(s, x * w), mul(u, y * h))), n, c, q.round && q.tip === '#37e0ff' ? k * .5 : 0); if (i) { const A = base + (i - 1) * N + j, C = base + (i - 1) * N + (j + 1) % N; ix.push(A, C, A + N, C, C + N, A + N); } }
        } const e = base + (q.n - 1) * N; for (let j = 1; j < N - 1; j++) ix.push(e, e + j, e + j + 1); base += q.n * N;
      }
      const n = v.length / 4, b = new ArrayBuffer(n * 32), F = new Float32Array(b), I = new Int8Array(b), U = new Uint8Array(b); for (let i = 0; i < n; i++) { const p = v[i * 4], m = v[i * 4 + 1], c = v[i * 4 + 2], g = v[i * 4 + 3]; F.set(p, i * 8); for (let k = 0; k < 3; k++) { I[i * 32 + 12 + k] = m[k] * 127; U[i * 32 + 16 + k] = c[k] * 255; } I[i * 32 + 15] = 115; U[i * 32 + 20] = 60; U[i * 32 + 22] = g * 255; U[i * 32 + 28] = 255; }
      return { v: new Uint8Array(b), i: ix };
    }
  }
  Object.assign(KR, { Actor });
})();
