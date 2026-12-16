// Skyfin engine: pure simulation, no DOM. Works in the browser and in Node.
var Skyfin = (function () {
  'use strict';
  var H = 640, GROUND = 566, CEIL = -20, R = 13;
  var GRAV = 1850, FLAP = -540, MAXFALL = 760;
  var OW = 84, CAP = 26, INSET = 8, CORNER = 9, MERCY = 2;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Difficulty for the n-th obstacle (n = the score you have when you reach it).
  function diff(n) {
    var k = clamp(n / 60, 0, 1), late = clamp((n - 60) / 120, 0, 1);
    return {
      speed: lerp(168, 214, k) + late * 18,
      time: lerp(1.6, 1.24, clamp(n / 50, 0, 1)) - late * 0.06,   // seconds between obstacles
      gap: lerp(198, 150, clamp(n / 45, 0, 1)) - late * 10,
      moveChance: n < 12 ? 0 : clamp((n - 12) / 45, 0, 0.55),
      amp: 16 + clamp((n - 12) / 60, 0, 1) * 30,
      freq: 0.32 + clamp((n - 12) / 80, 0, 1) * 0.12,
      maxUp: 165, maxDown: 225
    };
  }

  function center(o, t) { return o.cy + (o.amp ? o.amp * Math.sin(o.ph + t * o.freq * 6.283185) : 0); }

  // Distance test: circle vs rounded rect, true if overlapping.
  function hitRR(cx, cy, r, x0, y0, x1, y1, rr) {
    var ax = x0 + rr, bx = x1 - rr, ay = y0 + rr, by = y1 - rr;
    var dx = cx < ax ? ax - cx : cx > bx ? cx - bx : 0;
    var dy = cy < ay ? ay - cy : cy > by ? cy - by : 0;
    var lim = r + rr - MERCY;
    return dx * dx + dy * dy < lim * lim;
  }

  // The four solid parts of an obstacle at gap centre c (world x).
  function parts(o, c) {
    var gt = c - o.gap / 2, gb = c + o.gap / 2, x = o.x, w = o.w;
    return [
      [x + INSET, -2000, x + w - INSET, gt - CAP + 4],
      [x, gt - CAP, x + w, gt],
      [x, gb, x + w, gb + CAP],
      [x + INSET, gb + CAP - 4, x + w - INSET, H + 2000]
    ];
  }

  function Game(seed, width) {
    this.W = width || 400;
    this.reset(seed);
  }
  Game.prototype.setWidth = function (W) { this.W = W; };
  Game.prototype.fishX = function () { return clamp(this.W * 0.3, 92, 260); };
  Game.prototype.reset = function (seed) {
    this.seed = (seed == null ? (Math.random() * 4294967296) : seed) >>> 0;
    this.rnd = mulberry32(this.seed);
    this.state = 'ready';
    this.d = 0; this.t = 0; this.clock = 0;
    this.y = H * 0.44; this.vy = 0;
    this.score = 0; this.obs = []; this.made = 0;
    this.lastCy = H * 0.44; this.nextX = 0;
    this.speed = diff(0).speed;
    this.flaps = 0; this.events = [];
    this.hitObs = null; this._botT = 0;
  };
  Game.prototype.start = function () {
    if (this.state !== 'ready') return;
    this.state = 'play';
    var fx = this.fishX();
    this.nextX = this.d + Math.max(this.W + 40, fx + 1.75 * this.speed);
    this.flap();
  };
  Game.prototype.flap = function () {
    if (this.state === 'ready') { this.start(); return; }
    if (this.state !== 'play') return;
    this.vy = FLAP; this.flaps++;
    this.events.push({ type: 'flap' });
  };
  Game.prototype.spawn = function () {
    var n = this.made, p = diff(n), r = this.rnd;
    var gap = p.gap + (n > 20 ? (r() - 0.5) * 12 : 0);
    var moving = r() < p.moveChance;
    var amp = moving ? p.amp * (0.7 + r() * 0.3) : 0;
    var lo = 78 + gap / 2 + amp, hi = GROUND - 58 - gap / 2 - amp;
    var prev = clamp(this.lastCy, lo, hi);
    var a = Math.max(lo, prev - p.maxUp + amp), b = Math.min(hi, prev + p.maxDown - amp);
    if (a > b) { a = b = clamp(prev, lo, hi); }
    // early obstacles stay near the middle so the first seconds feel friendly
    if (n < 3) { var mid = (lo + hi) / 2; a = Math.max(a, mid - 70 - n * 30); b = Math.min(b, mid + 70 + n * 30); }
    var cy = lerp(a, b, r());
    var o = {
      id: n, x: this.nextX, w: OW, cy: cy, gap: gap, amp: amp,
      freq: p.freq * (0.85 + r() * 0.3), ph: r() * 6.283185,
      scored: false, seed: (r() * 1e9) | 0, flash: 0
    };
    this.obs.push(o);
    this.lastCy = cy; this.made++;
    var nd = diff(this.made);
    this.nextX += nd.speed * nd.time;
  };
  Game.prototype.gapAt = function (o) {
    var c = center(o, this.t);
    return { c: c, top: c - o.gap / 2, bot: c + o.gap / 2 };
  };
  Game.prototype.step = function (dt) {
    this.clock += dt;
    var s = this.state;
    if (s === 'ready') {
      this.y = H * 0.44 + Math.sin(this.clock * 3.2) * 9;
      this.vy = Math.cos(this.clock * 3.2) * 28;
      this.d += this.speed * dt;
      return;
    }
    if (s === 'play') {
      this.vy = Math.min(this.vy + GRAV * dt, MAXFALL);
      this.y += this.vy * dt;
      if (this.y < CEIL) { this.y = CEIL; if (this.vy < 0) this.vy = 0; }
      this.t += dt;
      var target = diff(this.score).speed;
      this.speed += (target - this.speed) * Math.min(1, dt * 1.5);
      this.d += this.speed * dt;
      while (this.nextX - this.d < this.W + 180) this.spawn();
      var fx = this.fishX() + this.d, fy = this.y;
      for (var i = 0; i < this.obs.length; i++) {
        var o = this.obs[i];
        if (o.x > fx + R + 4 || o.x + o.w < fx - R - 4) {
          if (!o.scored && fx > o.x + o.w / 2) this.addScore(o);
          continue;
        }
        var c = center(o, this.t), P = parts(o, c);
        for (var j = 0; j < 4; j++) {
          var q = P[j];
          if (hitRR(fx, fy, R, q[0], q[1], q[2], q[3], CORNER)) { this.crash(o, j); return; }
        }
        if (!o.scored && fx > o.x + o.w / 2) this.addScore(o);
      }
      if (this.y + R >= GROUND) { this.y = GROUND - R; this.state = 'over'; this.events.push({ type: 'ground' }); return; }
      while (this.obs.length && this.obs[0].x + this.obs[0].w < this.d - 60) this.obs.shift();
      return;
    }
    if (s === 'dead') {
      this.vy = Math.min(this.vy + GRAV * 1.1 * dt, MAXFALL * 1.2);
      this.y += this.vy * dt;
      if (this.y + R >= GROUND) { this.y = GROUND - R; this.state = 'over'; this.events.push({ type: 'land' }); }
      return;
    }
  };
  Game.prototype.addScore = function (o) {
    o.scored = true; o.flash = 1;
    this.score++;
    this.events.push({ type: 'score', score: this.score, obs: o });
  };
  Game.prototype.crash = function (o, part) {
    this.state = 'dead';
    this.hitObs = o;
    this.vy = Math.min(this.vy, -160);
    this.events.push({ type: 'hit', obs: o, part: part });
  };

  // Autopilot used for the title-screen demo and for testing: a small search over
  // flap timings for the next ~0.8 s, preferring to sit a little under the gap centre.
  function collides(g, x, y, t) {
    var rr = R + BOTPAD;
    if (y + rr >= GROUND) return true;
    for (var i = 0; i < g.obs.length; i++) {
      var o = g.obs[i];
      if (o.x > x + rr + 4 || o.x + o.w < x - rr - 4) continue;
      var P = parts(o, center(o, t));
      for (var j = 0; j < 4; j++) { var q = P[j]; if (hitRR(x, y, rr, q[0], q[1], q[2], q[3], CORNER)) return true; }
    }
    return false;
  }
  function aimAt(g, x, t) {
    for (var i = 0; i < g.obs.length; i++) {
      var o = g.obs[i];
      if (o.x + o.w > x - R) return center(o, t + Math.max(0, (o.x - x) / g.speed) * 0.5) + o.gap * 0.12;
    }
    return H * 0.45;
  }
  var DEC = 1 / 15, SUB = 8, DEPTH = 14, BOTPAD = 4;
  function search(g, x, y, vy, t, depth, cool) {
    if (depth === g._botDepth) return true;
    if (++g._botNodes > g._botBudget) return false;
    var aim = aimAt(g, x, t);
    var wantFlap = y + vy * 0.08 > aim && cool <= 0;
    var order = wantFlap ? [1, 0] : [0, 1];
    for (var k = 0; k < 2; k++) {
      var a = order[k];
      if (a && cool > 0) continue;
      var yy = y, vv = a ? FLAP : vy, tt = t, xx = x, ok = true, h = DEC / SUB;
      for (var s = 0; s < SUB; s++) {
        vv = Math.min(vv + GRAV * h, MAXFALL); yy += vv * h; if (yy < CEIL) { yy = CEIL; if (vv < 0) vv = 0; }
        tt += h; xx += g.speed * h;
        if (collides(g, xx, yy, tt)) { ok = false; break; }
      }
      if (ok && search(g, xx, yy, vv, tt, depth + 1, a ? 1 : cool - 1)) { g._botFirst = depth === 0 ? a : g._botFirst; return true; }
    }
    return false;
  }
  function autopilot(g, depth) {
    if (g.state !== 'play') return false;
    g._botDepth = depth || DEPTH;
    g._botNodes = 0; g._botBudget = 3000;
    g._botT = (g._botT || 0);
    if (g.clock - g._botT < DEC - 1e-6) return false;
    g._botT = g.clock;
    g._botFirst = 0;
    var x = g.fishX() + g.d;
    if (search(g, x, g.y, g.vy, g.t, 0, 0)) return g._botFirst === 1;
    return g.y > aimAt(g, x, g.t);
  }

  return {
    Game: Game, diff: diff, center: center, parts: parts, autopilot: autopilot,
    H: H, GROUND: GROUND, CEIL: CEIL, R: R, OW: OW, CAP: CAP, INSET: INSET, CORNER: CORNER,
    FLAP: FLAP, GRAV: GRAV, mulberry32: mulberry32, clamp: clamp, lerp: lerp
  };
})();
if (typeof module !== 'undefined') module.exports = Skyfin;
