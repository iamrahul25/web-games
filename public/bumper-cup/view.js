/* Bumper Cup: draws a match. The arena is a tunnel seen from its open side: things move on one plane, and every road, wall and goal is
   drawn from a back edge (smaller) to a front edge (larger) around the camera, which gives it depth. window.View */
(() => {
  'use strict';
  const { PI, sin, cos, min, max, abs, hypot, floor, atan2 } = Math, TAU = PI * 2;
  const { INK, CREAM, LOOK, alpha, mix, glow } = Art, E = BC, lerp = E.lerp, clamp = E.clamp;
  const BACK = .86, FRONT = 1.1, STAND = .6;

  class View {
    constructor(cv, gl) {
      this.cv = cv; this.g = cv.getContext('2d', { alpha: false }); this.em = Art.mk(8, 8); this.eg = this.em.getContext('2d', { alpha: false }); this.glCv = gl; this.lens = null; this.q = 2;
      this.cam = { x: 1500, y: 500, z: .5, kick: 0, roll: 0 }; this.shake = 0; this.shocks = []; this.ca = 0; this.blur = 0; this.impact = 0; this.flash = 0; this.sat = 1; this.tape = 0; this.time = 0; this.calm = false; this.hot = [1, .3, .2];
      this.M = Art.ballM(); this.cos = new Map(); this.ballTail = new FX.Ribbon(26); this.cheer = [0, 0]; this.partyT = 0; this.party = -1;
    }
    /** 0 Low: no lens. 1 Medium. 2 High. */
    quality(q) {
      this.q = q; FX.quality(q); if (q && !this.lens) try { this.lens = new FX.Lens(this.glCv); } catch { this.lens = null; }
      document.getElementById('stage').classList.toggle('gl', !!(q && this.lens)); this.resize();
    }
    resize() {
      const W = innerWidth, H = innerHeight, d = min([1, 1.25, 2][this.q], devicePixelRatio || 1), k = min(d, Math.sqrt([.9e6, 1.4e6, 1.8e6][this.q] / (W * H)) || 1);
      this.W = W; this.H = H; this.k = k; this.cv.width = max(8, Math.round(W * k)); this.cv.height = max(8, Math.round(H * k)); this.em.width = max(8, this.cv.width >> 2); this.em.height = max(8, this.cv.height >> 2);
    }
    /** A new match: its arena, and the two sides' colours. */
    load(m, tints) {
      this.m = m; this.A = m.A; this.L = LOOK[m.A.id]; this.tints = tints; this.sky = Art.sky(m.A.id); this.stand = tints.map((t) => Art.stands(m.A.id, t)); this.cos.clear(); this.ballTail.clear(); this.party = -1;
      FX.reset(); FX.room(m.A.groundY, m.A.gm); const A = m.A, { W, H } = A, bar = H - E.GH, sill = H - E.SILL, O = []; let u = 0;
      const to = (x, y, kind) => { const p = O[O.length - 1]; if (p) u += hypot(x - p.x, y - p.y); O.push({ x, y, kind, u }); };
      to(-E.GD, bar, 'net'); to(-E.GD, sill, 'net'); to(0, sill, 'net'); to(0, H, 'wall');
      const n = Math.round(W / 60); for (let i = 1; i <= n; i++) { const x = W * i / n; to(x, A.groundY(x), 'floor'); }
      to(W, sill, 'wall'); to(W + E.GD, sill, 'net'); to(W + E.GD, bar, 'net'); to(W, bar, 'net'); to(W, (bar + E.RT) / 2, 'wall'); to(W, E.RT, 'wall');
      for (let i = 1; i <= 8; i++) { const a = -i / 8 * PI / 2; to(W - E.RT + cos(a) * E.RT, E.RT + sin(a) * E.RT, 'wall'); }
      const c = Math.round((W - 2 * E.RT) / 130); for (let i = 1; i <= c; i++) to(W - E.RT - (W - 2 * E.RT) * i / c, 0, 'wall');
      for (let i = 1; i <= 8; i++) { const a = -PI / 2 - i / 8 * PI / 2; to(E.RT + cos(a) * E.RT, E.RT + sin(a) * E.RT, 'wall'); }
      to(0, (bar + E.RT) / 2, 'wall'); to(0, bar, 'wall'); to(-E.GD, bar, 'net'); this.O = O;
      // fairground bulbs along the front edge
      this.bulbs = []; let carry = 0; for (let i = 1; i < O.length; i++) { const a = O[i - 1], b = O[i], l = hypot(b.x - a.x, b.y - a.y); let d = 88 - carry; while (d < l) { this.bulbs.push([lerp(a.x, b.x, d / l), lerp(a.y, b.y, d / l), b.kind === 'net']); d += 88; } carry = (carry + l) % 88; }
      this.ramps = [0, 1].map((s) => Array.from({ length: 9 }, (_, i) => { const a = PI / 2 + i / 8 * PI / 2, x = E.RB + cos(a) * E.RB; return [s ? W - x : x, H - E.RB + sin(a) * E.RB]; })); this.ramp = [0, 0];
    }
    look(c) { let o = this.cos.get(c.id); if (!o) this.cos.set(c.id, o = { face: c.team ? -1 : 1, a: 0, sq: 0, sv: 0, turn: 0, lean: 0, tail: new FX.Ribbon(20), lv: 0, hurt: 0 }); return o; }

    // ---------- camera ----------
    /** Keeps the points in view. pts: [x, y, weight]; o: { tight, snap, zoom } */
    aim(dt, pts, o = {}) {
      const c = this.cam, A = this.A, tall = this.H > this.W; let x = 0, y = 0, w = 0; for (const p of pts) { x += p[0] * p[2]; y += p[1] * p[2]; w += p[2]; } x /= w; y /= w;
      const span = clamp(this.W, 380, 2200), zMax = o.tight ? (tall ? .62 : 1.02) * span / (tall ? 420 : 1200) : span / (tall ? 1050 : lerp(1180, 1560, clamp((span - 700) / 900, 0, 1))), zMin = max(this.W / (A.W + 700), tall ? span / 1750 : this.H / (A.H + 520), .1);
      let nx = 0, ny = 0; for (const p of pts) { nx = max(nx, abs(p[0] - x)); ny = max(ny, abs(p[1] - y)); }
      let z = min(this.W / (2 * nx + (tall ? 300 : 620)), this.H / (2 * ny + 480), zMax); z = max(z, min(zMin, zMax)); if (o.zoom) z *= o.zoom;
      // stay with the room: some ground below, the goals at the sides
      const hw = this.W / 2 / z, hh = this.H / 2 / z, low = tall ? 262 / z : 200, floorY = A.H + (A.id === 'canyon' ? 170 : 0);
      const lo = -120 + hh, hi = floorY + low - hh; y = lo > hi ? (tall ? hi : (lo + hi) / 2) : clamp(y, lo, hi); const lx = -E.GD - 130 + hw, rx = A.W + E.GD + 130 - hw; x = lx > rx ? A.W / 2 : clamp(x, lx, rx);
      const f = o.snap ? 1 : 1 - Math.exp(-dt * (o.speed || 6)); c.x = lerp(c.x, x, f); c.y = lerp(c.y, y, f); c.z = lerp(c.z, z, o.snap ? 1 : 1 - Math.exp(-dt * 3.2));
    }
    bump(k) { if (!this.calm) this.shake = min(1, this.shake + k); else this.shake = min(.12, this.shake + k * .1); }
    shock(x, y, k = 1, o = {}) { if (this.shocks.length > 4) this.shocks.shift(); this.shocks.push({ x, y, k: k * .05, t: 0, life: o.life || .75, size: o.size || 1 }); }
    sx(x, s = 1) { return this.W / 2 + (x - this.cx) * this.z * s; }
    sy(y, s = 1) { return this.H / 2 + (y - this.cy) * this.z * s; }

    step(dt, real) {
      this.time += dt; this.shake = max(0, this.shake - real * 1.7); this.ca = max(0, this.ca - real * .07); this.blur = lerp(this.blur, this.wantBlur || 0, min(1, real * 6)); this.flash = max(0, this.flash - real * 2.6); this.sat = lerp(this.sat, this.wantSat ?? 1, min(1, real * 7)); this.cam.kick *= Math.exp(-real * 7); this.impact = max(0, this.impact - real);
      for (const s of this.shocks) s.t += real; this.shocks = this.shocks.filter((s) => s.t < s.life); for (const i of [0, 1]) { this.cheer[i] = max(0, this.cheer[i] - real * .4); this.ramp[i] = max(0, this.ramp[i] - dt * 3); } if (this.partyT > 0) this.partyT -= real; else this.party = -1;
    }

    // ---------- drawing ----------
    /** S: { ball: { x, y, rot, fire, last }, cars: [{ src, x, y, a, f, spun, on, out, boosting, sonic, hype, vx, vy }] } */
    draw(S, dt, o = {}) {
      const { g, eg, A, L, W, H, k, time: t } = this, c = this.cam, sh = this.shake * this.shake * 34; this.z = c.z * (1 + c.kick); this.cx = c.x + sin(t * 61) * sh / c.z; this.cy = c.y + cos(t * 53) * sh / c.z; const roll = sin(t * 37) * this.shake * this.shake * .025;
      const z = this.z, base = () => { g.setTransform(k, 0, 0, k, 0, 0); if (roll) { g.translate(W / 2, H / 2); g.rotate(roll); g.scale(1 + abs(roll) * 2, 1 + abs(roll) * 2); g.translate(-W / 2, -H / 2); } };
      const world = (s = 1) => { base(); g.translate(W / 2 - this.cx * z * s, H / 2 - this.cy * z * s); g.scale(z * s, z * s); };
      const ek = this.em.width / W; eg.setTransform(1, 0, 0, 1, 0, 0); eg.globalCompositeOperation = 'source-over'; eg.globalAlpha = 1; eg.fillStyle = '#000'; eg.fillRect(0, 0, this.em.width, this.em.height); eg.globalCompositeOperation = 'lighter'; eg.setTransform(ek, 0, 0, ek, 0, 0);
      const light = (x, y, r, col, a = 1, s = 1) => { const px = this.sx(x, s), py = this.sy(y, s), q = r * z * s; if (px < -q || px > W + q || py < -q || py > H + q) return; eg.globalAlpha = min(1, a); eg.drawImage(glow(col), px - q, py - q, q * 2, q * 2); };
      const SX = (x, s) => W / 2 + (x - this.cx) * z * s, SY = (y, s) => H / 2 + (y - this.cy) * z * s, O = this.O, T = this.tints;

      // sky, further away than anything else
      base(); g.globalAlpha = 1; const ks = max(W / Art.BW, H / Art.BH) * 1.16 * (1 + (z - .5) * .12), bx = (W - Art.BW * ks) * clamp(.5 + (this.cx - A.W / 2) / A.W * .8, 0, 1), hy = SY(A.H, STAND * .72), by = clamp(hy - Art.HZ * ks, H - Art.BH * ks, 0);
      g.translate(bx, by); g.scale(ks, ks); g.drawImage(this.sky, 0, 0); if (this.q || A.id !== 'frost') L.live(g, t);
      // stands, their crowd and the lamps
      world(STAND); const base0 = A.H + 60;
      for (let i = -2; i * 1200 < A.W + 1800; i++) { const x = i * 1200 - 500, side = x + 600 < A.W / 2 ? 0 : 1, ch = this.cheer[side], up = ch > .05 && floor(t * 7 + i * .5) % 2; if (SX(x + 1200, STAND) < 0 || SX(x, STAND) > W) continue; g.drawImage(this.stand[side][up ? 1 : 0], x, base0 - 610 - abs(sin(t * 9 + i)) * 12 * min(1, ch * 2), 1201, 640); g.drawImage(this.stand[side][2], x, base0 - 610, 1201, 620); }
      if (this.q) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = A.W * (i + .5) / 5, y = -260, s = sin(t * .5 + i * 1.7) * 220, b = g.createLinearGradient(0, y, 0, A.H); b.addColorStop(0, 'rgba(255,244,210,.22)'); b.addColorStop(1, 'rgba(255,244,210,0)'); g.fillStyle = b; g.beginPath(); g.moveTo(x - 26, y); g.lineTo(x + 26, y); g.lineTo(x + s + 230, A.H); g.lineTo(x + s - 230, A.H); g.fill(); light(x, y, 190, '#fff0c4', .8, STAND); } g.globalCompositeOperation = 'source-over'; }
      base(); { const y0 = SY(A.H + 20, STAND), y1 = SY(A.H + 260, BACK), b = g.createLinearGradient(0, y0, 0, y1); b.addColorStop(0, mix(L.apron, INK, .25)); b.addColorStop(1, L.apron); g.fillStyle = b; g.fillRect(-20, y0, W + 40, y1 - y0 + 60); }

      // the tunnel: roads and glass from the back edge to the front one
      const quad = (a, b) => { g.moveTo(SX(a.x, BACK), SY(a.y, BACK)); g.lineTo(SX(b.x, BACK), SY(b.y, BACK)); g.lineTo(SX(b.x, FRONT), SY(b.y, FRONT)); g.lineTo(SX(a.x, FRONT), SY(a.y, FRONT)); };
      for (const side of [0, 1]) { g.fillStyle = alpha(T[side], .17); g.beginPath(); for (let i = 1; i < O.length; i++) if (O[i].kind === 'wall' && (O[i].x + O[i - 1].x > A.W) === !!side) quad(O[i - 1], O[i]); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = max(1, 3 * z); g.beginPath(); for (let i = 1; i < O.length; i++) if (O[i].kind === 'wall') { g.moveTo(SX(O[i].x, BACK), SY(O[i].y, BACK)); g.lineTo(SX(O[i].x, FRONT), SY(O[i].y, FRONT)); } g.stroke();
      for (const s of [0, 1]) { g.fillStyle = L.floor[s]; g.beginPath(); let n = 0; for (let i = 1; i < O.length; i++) if (O[i].kind === 'floor' && (floor(n++ / 2) % 2) === s) quad(O[i - 1], O[i]); g.fill(); }
      // light on the ground towards each goal
      for (const side of [0, 1]) { const x0 = side ? A.W : 0, x1 = side ? A.W - 700 : 700, b = g.createLinearGradient(SX(x0, 1), 0, SX(x1, 1), 0); b.addColorStop(0, alpha(T[side], .62)); b.addColorStop(1, alpha(T[side], 0)); g.fillStyle = b; g.beginPath(); for (let i = 1; i < O.length; i++) if (O[i].kind === 'floor' && (side ? O[i].x > x1 : O[i].x <= x1)) quad(O[i - 1], O[i]); g.fill(); }
      const mid = A.W / 2, my = A.groundY(mid), w3 = 7; g.fillStyle = alpha(L.line, .85); g.beginPath(); quad({ x: mid - w3, y: my }, { x: mid + w3, y: my }); g.fill(); g.strokeStyle = alpha(L.line, .85); g.lineWidth = 7 * z; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, x = mid + cos(a) * 210, s = lerp(BACK, FRONT, .5 + sin(a) * .42); g.lineTo(SX(x, s), SY(A.groundY(x), s)); } g.stroke();
      for (const side of [0, 1]) { const x = side ? A.W - E.RB - 60 : E.RB + 60; g.beginPath(); quad({ x: x - 4, y: A.H }, { x: x + 4, y: A.H }); g.fill(); }
      // goals
      const bar = A.H - E.GH, sill = A.H - E.SILL;
      for (const side of [0, 1]) {
        const x0 = side ? A.W : 0, x1 = side ? A.W + E.GD : -E.GD, hot = this.party === side ? .5 + .5 * sin(t * 26) : 0, p = (x, y, s) => [SX(x, s), SY(y, s)], poly = (...v) => { g.beginPath(); for (const q of v) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); };
        if (max(SX(x0, FRONT), SX(x1, FRONT)) < 0 || min(SX(x0, FRONT), SX(x1, FRONT)) > W) continue;
        g.fillStyle = mix(mix(T[side], INK, .62), '#ffffff', hot * .6); poly(p(x0, bar, BACK), p(x1, bar, BACK), p(x1, sill, BACK), p(x0, sill, BACK)); g.fillStyle = mix(mix(T[side], INK, .74), '#ffffff', hot * .5); poly(p(x1, bar, BACK), p(x1, bar, FRONT), p(x1, sill, FRONT), p(x1, sill, BACK)); g.fillStyle = mix(mix(T[side], INK, .3), '#ffffff', hot * .7); poly(p(x0, sill, BACK), p(x1, sill, BACK), p(x1, sill, FRONT), p(x0, sill, FRONT)); g.fillStyle = mix(T[side], INK, .1); poly(p(x0, sill, BACK), p(x0, sill, FRONT), p(x0, A.H, FRONT), p(x0, A.H, BACK));
        g.strokeStyle = alpha(CREAM, .5); g.lineWidth = max(1, 2.6 * z); g.beginPath(); const bend = this.net && this.net.side === side ? this.net.t : 0;
        for (let i = 0; i <= 7; i++) { const x = lerp(x0, x1, i / 7); g.moveTo(...p(x, bar, BACK)); g.quadraticCurveTo(SX(x + (side ? 60 : -60) * bend, BACK), SY((bar + sill) / 2, BACK), ...p(x, sill, BACK)); } for (let i = 0; i <= 8; i++) { const y = lerp(bar, sill, i / 8); g.moveTo(...p(x0, y, BACK)); g.lineTo(...p(x1, y, BACK)); g.lineTo(...p(x1, y, FRONT)); } for (let i = 1; i < 6; i++) { const s = lerp(BACK, FRONT, i / 6); g.moveTo(...p(x1, bar, s)); g.lineTo(...p(x1, sill, s)); } g.stroke();
        light((x0 + x1) / 2, (bar + sill) / 2, 420, T[side], .34 + hot * .6);
      }
      if (this.net) { this.net.t -= dt * 1.6; if (this.net.t <= 0) this.net = null; }
      // the back edge of the room
      g.strokeStyle = alpha(CREAM, .5); g.lineWidth = 5 * z; g.beginPath(); O.forEach((p, i) => i ? g.lineTo(SX(p.x, BACK), SY(p.y, BACK)) : g.moveTo(SX(p.x, BACK), SY(p.y, BACK))); g.stroke();
      // car ramps in the lower corners: the ball passes through, wheels do not
      this.ramps.forEach((R, side) => { const on = this.ramp[side]; g.fillStyle = alpha(T[side], .16 + on * .3); g.beginPath(); for (let i = 1; i < R.length; i++) quad({ x: R[i - 1][0], y: R[i - 1][1] }, { x: R[i][0], y: R[i][1] }); g.fill(); g.strokeStyle = alpha('#ffffff', .22 + on * .6); g.lineWidth = 4 * z; g.beginPath(); for (const [x, y] of R) { g.moveTo(SX(x, BACK), SY(y, BACK)); g.lineTo(SX(x, FRONT), SY(y, FRONT)); } g.stroke(); this.line(R, BACK, 13, 7, T[side]); });

      world(1);
      // boost pads
      for (const p of A.pads) { const ready = p.wait <= 0, a = atan2(p.nx, -p.ny), r = p.big ? 30 : 15; if (!p.big) { g.save(); g.translate(p.x - p.nx * 34, p.y - p.ny * 34); g.rotate(a); g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 40, 11, 0, 0, TAU); g.fill(); g.fillStyle = ready ? '#ffbe1a' : '#6d5a80'; g.beginPath(); g.ellipse(0, -2, 32, 7, 0, 0, TAU); g.fill(); g.restore(); } if (!ready) continue; const bob = sin(t * 4 + p.x) * 5, x = p.x + p.nx * bob, y = p.y + p.ny * bob; light(x, y, r * 4.4, '#ffb11f', .8); g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 4, 0, TAU); g.fill(); g.fillStyle = p.big ? '#ff8a1f' : '#ffbe1a'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#fff8cf'; g.beginPath(); g.moveTo(x + r * .2, y - r * .78); g.lineTo(x - r * .5, y + r * .12); g.lineTo(x - r * .04, y + r * .12); g.lineTo(x - r * .2, y + r * .78); g.lineTo(x + r * .5, y - r * .14); g.lineTo(x + r * .04, y - r * .14); g.fill(); }
      // shadows
      const shadow = (x, y, w) => { const fy = A.groundY(clamp(x, 0, A.W)), h = clamp((fy - y) / 700, 0, 1); if (x < 0 || x > A.W) return; g.fillStyle = `rgba(29,15,46,${.42 * (1 - h * .7)})`; g.beginPath(); g.ellipse(x, fy + 3, w * (1 - h * .35), w * .2, 0, 0, TAU); g.fill(); };
      shadow(S.ball.x, S.ball.y, 62); for (const v of S.cars) if (!v.out) shadow(v.x, v.y, 60);
      FX.draw(g, light, 0);

      // tails
      const b = S.ball, bt = b.last == null ? L.line : T[b.last], bv = hypot(b.vx, b.vy); this.ballTail.push(b.x, b.y, bv > 900 || b.fire > 0); if (b.fire > 0) { this.ballTail.draw(g, 60, ['#ff5a1f', '#ffb11f', '#fff6c9'], .95); light(b.x, b.y, 330, '#ff8a1f', .8); light(b.x, b.y, 170, '#ffd27a', .5); } else if (bv > 900) this.ballTail.draw(g, 46, [bt, CREAM], clamp((bv - 900) / 900, 0, .7)); light(b.x, b.y, 170, bt, .3);
      for (const v of S.cars) { const l = this.look(v.src); l.tail.push(v.x, v.y, v.sonic && !v.out); if (!v.out) l.tail.draw(g, 22, [T[v.src.team], CREAM], .8); }
      // cars
      for (const v of S.cars) { if (v.out) continue; this.car(v, dt, light, o); }
      // the ball
      { const d = b.rot - (this.lastRot ?? b.rot); this.lastRot = b.rot; Art.spin(this.M, d % TAU, b.vy * dt * .0012, b.vx * dt * .0009); const sq = this.ballSq || 0; this.ballSq = sq * Math.exp(-dt * 12); g.save(); g.translate(b.x, b.y); if (sq > .02) { g.rotate(this.ballSqA || 0); g.scale(1 - sq * .34, 1 + sq * .24); g.rotate(-(this.ballSqA || 0)); } Art.ball(g, 0, 0, E.BALL, this.M, b.last == null ? '#3a1c52' : mix(T[b.last], INK, .12), b.fire > 0 ? .9 : 0); g.restore(); }
      FX.draw(g, light, 1);
      base(); this.ramps.forEach((R, side) => this.line(R, FRONT, 15, 9, T[side]));

      // everything outside the room, with the room cut out of it
      const fr = g.createLinearGradient(0, SY(A.H, FRONT), 0, SY(A.H + 420, FRONT)); fr.addColorStop(0, L.front); fr.addColorStop(1, mix(L.front, '#000000', .45)); g.fillStyle = fr; g.beginPath(); g.rect(-60, -60, W + 120, H + 120); O.forEach((p, i) => i ? g.lineTo(SX(p.x, FRONT), SY(p.y, FRONT)) : g.moveTo(SX(p.x, FRONT), SY(p.y, FRONT))); g.closePath(); g.fill('evenodd');
      // an awning hangs under the front of the pitch, in both sides' colours
      { const n = Math.round(A.W / 90), sw = A.W / n; for (const s of [0, 1, 2]) { g.fillStyle = s === 2 ? CREAM : T[s]; g.beginPath(); for (let i = 0; i < n; i++) { const c0 = i % 2 ? 2 : (i + .5) * sw < mid ? 0 : 1; if (c0 !== s) continue; const x = i * sw, xa = SX(x, FRONT), xb = SX(x + sw, FRONT); if (xb < 0 || xa > W) continue; const ya = SY(A.groundY(x), FRONT), yb = SY(A.groundY(x + sw), FRONT), d = 46 * z * FRONT; g.moveTo(xa, ya); g.lineTo(xb, yb); g.lineTo(xb, yb + d); g.quadraticCurveTo((xa + xb) / 2, (ya + yb) / 2 + d * 1.9, xa, ya + d); } g.fill(); } }
      g.strokeStyle = INK; g.lineWidth = 20 * z; g.lineJoin = 'round'; g.beginPath(); O.forEach((p, i) => i ? g.lineTo(SX(p.x, FRONT), SY(p.y, FRONT)) : g.moveTo(SX(p.x, FRONT), SY(p.y, FRONT))); g.stroke(); g.lineWidth = 8 * z; for (const side of [0, 1]) { g.strokeStyle = T[side]; g.beginPath(); let on = false; for (const p of O) { const ok = side ? p.x >= mid - 40 : p.x <= mid + 40; if (ok) { on ? g.lineTo(SX(p.x, FRONT), SY(p.y, FRONT)) : g.moveTo(SX(p.x, FRONT), SY(p.y, FRONT)); } on = ok; } g.stroke(); }
      // bulbs, chasing
      const step = floor(t * (this.party >= 0 ? 22 : 7)), r0 = 9.5 * z * FRONT; this.bulbs.forEach(([x, y, net], i) => { const px = SX(x, FRONT), py = SY(y, FRONT); if (px < -30 || px > W + 30 || py < -30 || py > H + 30) return; const side = x < mid ? 0 : 1, on = this.party >= 0 ? (i + step) % 2 === 0 : (i - step) % 4 === 0 || net; g.fillStyle = INK; g.beginPath(); g.arc(px, py, r0 + 2.5 * z, 0, TAU); g.fill(); g.fillStyle = on ? '#fffbe2' : mix(T[this.party >= 0 ? 1 - this.party : side], CREAM, .35); g.beginPath(); g.arc(px, py, r0, 0, TAU); g.fill(); if (on) { const q = r0 * 5; eg.globalAlpha = .75; eg.drawImage(glow(this.party >= 0 ? T[1 - this.party] : '#ffcf6b'), px - q, py - q, q * 2, q * 2); } });
      if (o.over) { base(); o.over(g, (x, y) => [SX(x, 1), SY(y, 1)]); }
      if (this.speedlines > .02) { g.strokeStyle = '#ffffff'; g.globalAlpha = .5 * this.speedlines; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 26; i++) { const a = (i * 2.399 + floor(t * 24) * 1.7) % TAU, r = max(W, H) * .42 * (1 + (i * 7 % 5) * .06), x = W / 2 + cos(a) * r * 1.15, y = H / 2 + sin(a) * r * .8; g.moveTo(x, y); g.lineTo(x + cos(a) * 260, y + sin(a) * 200); } g.stroke(); g.globalAlpha = 1; }

      // light and lens
      if (this.q && this.lens && !this.lens.lost) {
        const sk = this.shocks.map((s) => { const u = s.t / s.life; return { x: this.sx(s.x) / W, y: 1 - this.sy(s.y) / H, r: u ** .62 * 1.25 * s.size, k: s.k * (1 - u) ** 1.4 * (this.calm ? .35 : 1) }; });
        this.lens.draw(this.cv, this.em, { asp: W / H, time: t % 60, ca: this.calm ? 0 : this.ca, blur: this.calm ? 0 : this.blur, impact: this.calm || this.impact <= 0 ? 0 : this.impact > .055 ? 1 : 2, flash: this.flash * (this.calm ? .12 : .5), sat: this.sat, vig: .42, tape: this.tape, bloom: 1.05, fx: this.sx(this.fx ?? this.cam.x) / W, fy: 1 - this.sy(this.fy ?? this.cam.y) / H, shocks: sk, ink: Art.rgb(INK).map((v) => v / 255), hot: this.hot });
      } else { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8; g.drawImage(this.em, 0, 0, this.cv.width, this.cv.height); g.globalCompositeOperation = 'source-over'; if (this.flash > 0 && !this.calm) { g.globalAlpha = this.flash * .5; g.fillStyle = '#fff'; g.fillRect(0, 0, this.cv.width, this.cv.height); } g.globalAlpha = 1; }
    }
    line(R, s, w0, w1, c) { const { g, W, H, z } = this; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.lineCap = 'round'; for (const [w, q] of [[w0, INK], [w1, mix(c, '#ffffff', .35)]]) { g.strokeStyle = q; g.lineWidth = w * z; g.beginPath(); for (const [x, y] of R) g.lineTo(W / 2 + (x - this.cx) * z * s, H / 2 + (y - this.cy) * z * s); g.stroke(); } g.lineCap = 'butt'; }

    car(v, dt, light, o) {
      const { g, A } = this, c = v.src, l = this.look(c), sp = hypot(v.vx, v.vy), tint = this.tints[c.team];
      l.face += (v.f - l.face) * min(1, dt * 15); if (l.a0 === undefined) l.a = v.a; l.a0 = v.a; l.a += E.wrap(v.a - l.a) * min(1, dt * (v.on ? 26 : 40)); const along = (v.vx * cos(v.a) + v.vy * sin(v.a)) * v.f; l.turn += along * dt * .06; l.lean = lerp(l.lean, clamp((along - l.lv) * .02, -1, 1), min(1, dt * 8)); l.lv = along;
      l.sv += (-l.sq * 420 - l.sv * 17) * dt; l.sq = clamp(l.sq + l.sv * dt, -.4, .45);
      const a = l.a + (v.spun ? v.f * v.spun * (c.fdx && Math.sign(c.fdx) !== v.f ? -1 : 1) : 0), ox = clamp((this.cx - v.x) * .045, -11, 11), oy = clamp((this.cy - v.y) * .045, -11, 11);
      if (v.boosting) { const bd = Art.BODIES[c.body], [tx, ty] = bd.tailAt, f = v.f, ca = cos(a), sa = sin(a), x = v.x + ca * tx * f - sa * ty, y = v.y + sa * tx * f + ca * ty; if (dt > 0) { l.puff = (l.puff || 0) + dt * (this.q ? 95 : 45); while (l.puff >= 1) { l.puff--; FX.boost(c.trail || 'flame', x, y, ca * f, sa * f, v.vx, v.vy, tint, v.sonic); } } light(x, y, 170, c.trail === 'frost' || c.trail === 'volt' ? '#59c8ff' : '#ff9a2f', .5 + sin(this.time * 70) * .14); }
      if (v.on && v.x < E.RB && v.y > A.H - E.RB - 30) this.ramp[0] = 1; if (v.on && v.x > A.W - E.RB && v.y > A.H - E.RB - 30) this.ramp[1] = 1;
      light(v.x, v.y + 22, 130, tint, .3); light(v.x + cos(a) * v.f * 66, v.y + sin(a) * v.f * 66, 60, '#fff0c0', .45);
      g.save(); g.translate(v.x, v.y); g.rotate(a);
      if (v.hype >= 100) { const p = .5 + .5 * sin(this.time * 18); for (let i = 0; i < 3; i++) { g.strokeStyle = ['#ff3d9a', '#ffb11f', '#ffffff'][i]; g.globalAlpha = .9 - i * .2; g.lineWidth = 7 - i * 2; g.beginPath(); for (let j = 0; j <= 24; j++) { const q = j / 24 * TAU, w = 1 + sin(q * 7 + this.time * (14 + i * 5)) * .07; g.lineTo(cos(q) * (78 + i * 5) * w, sin(q) * (46 + i * 4 + p * 4) * w - 6); } g.closePath(); g.stroke(); } g.globalAlpha = 1; light(v.x, v.y, 230, '#ff3d9a', .42); }
      // the shift of the far side, in the car's own frame
      const ca = cos(-a), sa = sin(-a); Art.car(g, { body: c.body, paint: c.paint, turn: l.turn, t: this.time, lean: l.lean, squash: l.sq, face: l.face, num: c.num, off: [ox * ca - oy * sa, ox * sa + oy * ca], bob: v.on && sp > 60 ? sin(this.time * 40 + c.id) * .9 : sin(this.time * 24) * .5 }); g.restore();
    }
    /** Squashes the ball against something it met at the angle a. */
    squash(a, k) { this.ballSqA = a; this.ballSq = max(this.ballSq || 0, min(1, k)); }
  }
  window.View = View;
})();
