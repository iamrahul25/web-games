// Table tennis as a timing game: the player always gets to the ball, and when you swing decides where it goes.
// z runs along the table (side 0 at +z, nearest the camera; side 1 at -z), x across, y up. The table top is y = 0.
export const TT = { half: 1.37, wide: .7625, net: .1525, reach: 1.72 };
const G = 9.8, clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const LEVELS = { easy: { miss: .16, fear: .11, power: .3 }, medium: { miss: .07, fear: .075, power: .5 }, hard: { miss: .025, fear: .045, power: .72 } };
const dir = side => side ? 1 : -1; // the way this side hits

/** One hop between two points in a given time under gravity g. */
const hop = (a, b, t0, len, g) => ({ a, b, t0, len, g, vy: (b.y - a.y) / len + g * len / 2 });
export const at = (h, t) => { const u = clamp((t - h.t0) / h.len, 0, 1.6), s = u * h.len; return { x: h.a.x + (h.b.x - h.a.x) * u, y: h.a.y + h.vy * s - h.g * s * s / 2, z: h.a.z + (h.b.z - h.a.z) * u }; };

export class Pong {
  constructor({ bots = [null, null], sides = bots.map(b => [b]), to = 7, rand = Math.random, first = 0 }) { Object.assign(this, { sides, up: [0, 0], to, rand, first, score: [0, 0], t: 0, events: [], over: false, rally: 0, best: 0 }); this.newPoint(); }
  get server() { const n = this.score[0] + this.score[1]; return (this.first + (this.score.every(s => s >= this.to - 1) ? n : n >> 1)) % 2; }
  /** The bot level of whoever hits next on this side, or null for a person. With two on a side they take turns. */
  bot(side) { return this.sides[side][this.up[side]]; }
  newPoint() { this.state = 'serve'; this.turn = this.server; this.rally = 0; this.path = []; this.botAt = this.t + 1.1 + this.rand() * .5; this.pace = 1; this.events.push({ k: 'serve', side: this.turn }); }
  /** Ball position now. */
  ball() { if (this.state === 'serve') return { x: this.turn ? -.25 : .25, y: .28 + Math.abs(Math.sin(this.t * 3)) * .06, z: -dir(this.turn) * (TT.half + .18) }; const h = this.path.findLast(p => p.t0 <= this.t) || this.path[0]; return at(h, this.t); }
  step(dt) {
    this.t += dt; if (this.over) { const e = this.events; this.events = []; return e; }
    if (this.state === 'serve') { if (this.bot(this.turn) && this.t > this.botAt) this.swing(this.turn, { power: .25 + this.rand() * .3, lift: 0, age: 0 }, (this.rand() - .5) * 1.4); }
    else if (this.state === 'rally') {
      for (const h of this.path) if (h.bounce && !h.done && this.t >= h.t0 + h.len) { h.done = true; this.events.push({ k: 'bounce', ...h.b }); }
      if (this.bot(this.turn) && !this.botDone && this.t >= this.hitAt + this.botErr * .1) { this.botDone = true; if (this.botHits) this.swing(this.turn, { power: this.botPower, lift: this.rand() - .35, age: 0 }, this.botErr); }
      else if (this.state === 'rally' && this.t > this.hitAt + this.window + .12) this.point(1 - this.turn, this.bot(this.turn) ? 'winner' : 'missed');
    } else if (this.state === 'fault') { if (this.t > this.faultAt) this.point(this.faultTo, this.why); }
    else if (this.state === 'pause' && this.t > this.resume) this.newPoint();
    const e = this.events; this.events = []; return e;
  }
  /** s: {power 0..1, lift -1..1, age ms}. Returns what happened, or null when the swing had nothing to hit. */
  swing(side, s, force) {
    if (this.over || side !== this.turn) return null; const age = (s.age || 0) / 1000;
    if (this.state === 'serve') { const e = force ?? clamp((s.side || 0) * .8, -.8, .8); this.send(side, this.ball(), e, s.power * .6, s.lift || 0, true); return { at: 0, serve: true }; }
    if (this.state !== 'rally') return null;
    const err = (this.t - age - this.hitAt) / this.window; if (Math.abs(err) > 1 && force === undefined) { if (err > 0 || err < -1.9) return null; return { at: -1, early: true }; } // a little too soon: say so, but still allow another go
    const e = force ?? err; this.rally++; this.best = Math.max(this.best, this.rally); this.pace = Math.min(1.45, this.pace + .025);
    const wild = Math.abs(e) > .8 && s.power > .75 && force === undefined; this.send(side, this.ball(), e, s.power, s.lift || 0, false, wild); return { at: e, perfect: Math.abs(e) < .28, wild };
  }
  send(side, from, e, power, lift, serve, wild) {
    const i = this.up[side]; this.up[side] = (i + 1) % this.sides[side].length; const d = dir(side), perfect = Math.abs(e) < .28 && !serve, smash = perfect && power > .72, spin = clamp(lift, -1, 1);
    let speed = (serve ? 3.3 : 3.5 + power * 3.6) * (perfect ? 1.1 : .94) * this.pace; if (smash) speed *= 1.2; if (spin < -.35) speed *= .8;
    const right = side ? -1 : 1, x = wild ? right * Math.sign(e) * (TT.wide + .25) : clamp(right * e * .62 + from.x * .12 + (this.rand() - .5) * .12, -.62, .62), deep = clamp(.62 + power * .3 + (this.rand() - .5) * .12, .5, 1.02);
    const land = { x, y: 0, z: d * deep }, g = G * (1 + Math.max(0, spin) * .7), hops = []; let t = this.t, a = from;
    if (serve) { const own = { x: from.x * .8 + x * .2, y: 0, z: -d * .72 }, l = Math.abs(own.z - from.z) / 3; hops.push({ ...hop(from, own, t, l, G), bounce: true }); t += l; a = own; }
    let len = Math.hypot(land.z - a.z, land.x - a.x) / speed, h; for (let i = 0; i < 24; i++) { h = hop(a, land, t, len, g); const u = -a.z / (land.z - a.z); if (at(h, t + u * len).y > TT.net + .035) break; len *= 1.045; }
    h.bounce = !wild; hops.push(h); t += len;
    const run = len / Math.abs(land.z - a.z), end = d * TT.reach, stay = Math.abs(end - land.z) * run * (1.08 - Math.max(0, spin) * .12 + Math.max(0, -spin) * .2), up = Math.min(2.7, (g * len - h.vy) * .8), hit = { x: land.x + (land.x - a.x) / (land.z - a.z) * (end - land.z) * .9, y: clamp(up * stay - G * stay * stay / 2, .06, .75), z: end };
    if (!wild) hops.push(hop(land, hit, t, stay, G)); this.path = hops; this.shot = { side, i, smash, perfect, spin, power, speed, land, hit };
    this.events.push({ k: serve ? 'served' : 'hit', side, i, smash, perfect, spin, power, e, ...from });
    if (wild) { this.state = 'fault'; this.faultAt = t + .25; this.faultTo = 1 - side; this.why = 'out'; return; }
    this.state = 'rally'; this.turn = 1 - side; this.hitAt = t + stay; this.window = clamp(.25 - (speed - 3.5) * .014, .17, .25); this.botDone = false;
    const L = LEVELS[this.bot(this.turn)]; if (L) { const danger = L.miss + L.fear * Math.max(0, speed - 4) + (Math.abs(hit.x) > .6 ? L.fear * .8 : 0) + (smash ? L.fear * 1.5 : 0); this.botHits = this.rand() > Math.min(.92, serve ? L.miss * .4 : danger); this.botErr = clamp((this.rand() + this.rand() - 1) * 1.1, -.95, .95); this.botPower = clamp(L.power + (this.rand() - .5) * .5, .05, 1); }
  }
  point(side, why) {
    this.score[side]++; this.events.push({ k: 'point', side, why, rally: this.rally, i: why === 'out' ? this.shot.i : this.up[1 - side] }); const [a, b] = this.score, top = Math.max(a, b);
    if (top >= this.to && Math.abs(a - b) >= 2) { this.over = true; this.events.push({ k: 'over', side }); return; } this.state = 'pause'; this.resume = this.t + 1.7;
  }
}
