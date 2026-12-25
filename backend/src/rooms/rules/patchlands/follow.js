// Copied by `npm run gen:games` from public/patchlands/follow.js: do not edit here.
/* Patchlands with friends: a page's copy of the match on the server. The server sends where everyone is 15 times a second,
   and what changed on the mat. In between, and because all of it is old when it arrives, the page works out the rest:
     you      are drawn where the server will have you once it knows how you steer now, so steering answers at once
     others   are drawn a moment in the past, between two places that are known, so they move evenly
     land     changes when the server says so
   No drawing here, and time comes from outside: scripts/check-patchlands.mjs runs this with a slow, uneven connection. */
import { SPEED, ZIP, angd, glide } from './world.js';

const { min, max, abs, hypot, exp } = Math;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const STEP = 1 / 30; // the server's tick
export const ALIVE = 1, ZIPS = 2, BOT = 4; // bits of a spool's last number in a frame
const STALE = .7; // without news for this long, you stop too

export class Follower {
  /** `me`: your spool. `chair`: your chair in the room. `map`: the server's id of a spool → the one here. */
  constructor(world, { me, chair, map, now }) {
    Object.assign(this, { world, me, chair, map, heard: now });
    this.off = Infinity; this.shaky = .02; // the server's clock, and how unevenly its news comes in
    // What you steer now counts on the server at its time now - shift. Only your own messages tell, not how late frames come.
    this.shift = 0; this.known = false; this.acked = 0;
    this.past = [{ t: -1e9, a: me.ta }]; this.sent = new Map(); this.seq = 0;
    this.base = null; this.err = [0, 0, 0]; this.home = 0;
    this.own = true; // you steer; false while a bot does it for you
    this.seen = new Map(world.players.map((p) => [p, []]));
  }
  /** You steer to `a` from now on. Returns the number to send with it. */
  steer(a, now) {
    if (this.past.at(-1).a !== a) this.past.push({ t: now, a });
    while (this.past.length > 2 && this.past[1].t < now - 2) this.past.shift();
    this.sent.set(++this.seq, now); this.sent.delete(this.seq - 200);
    return this.seq;
  }
  /** News from the server: { k: tick, p: [x, z, a, bits] of every spool, a: [number, ticks since, ticks to wait] of every chair, e: events }. */
  frame(f, now) {
    const { world, me, map, seen } = this, before = me.alive && this.base ? this.ahead(now) : null, shown = { x: me.x, z: me.z, a: me.a }, fresh = new Set();
    for (const e of f.e) {
      if (e[0] === 'n') { this.onNew?.(e); continue; }
      const p = world.players[map(e[0] === 't' ? e[2] : e[1]) - 1];
      // You were home some time ago and are out again: the land drops in, and the thread of the next trip stays.
      if (p === me && (e[0] === 'c' || e[0] === 'w')) { p.keep = p.out && this.home > 0; this.home = 0; }
      world.apply(e, map); if (p) p.keep = false;
      if (e[0] === 's') { fresh.add(p); seen.get(p).length = 0; if (p === me) { this.base = null; this.home = 0; this.past = [{ t: -1e9, a: p.a }]; } }
    }
    const t = f.k * STEP, o = now - t; this.heard = now; if (abs(world.T - t) > .5) world.T = t;
    if (this.off === Infinity) this.off = o;
    this.shaky += (abs(o - this.off) - this.shaky) * .05; this.off += (o - this.off) * (o < this.off ? .3 : .03);
    world.players.forEach((p) => {
      const i = (map(p.id) - 1) * 4, s = { t, x: f.p[i] / 100, z: f.p[i + 1] / 100, a: f.p[i + 2] / 100, bits: f.p[i + 3] };
      if (!(s.bits & ALIVE)) return;
      const own = p === me && !(s.bits & BOT), turned = p === me && own !== this.own; if (turned) this.own = own;
      if (!own) { if (p === me) this.base = null; const l = seen.get(p); if (l.at(-1)?.t === t) l.pop(); l.push(s); if (l.length > 12) l.shift(); if (turned && !fresh.has(p)) this.blend(shown, this.between(l, now)); return; }
      if (turned) seen.get(p).length = 0;
      const [seq, age, wait] = f.a[this.chair] ?? [0, 0, 0], at = this.sent.get(seq);
      if (at !== undefined && seq !== this.acked) { const l = at - (t - age * STEP); this.shift += (l - this.shift) * (this.known ? .1 : 1); this.known = true; this.acked = seq; }
      if (!this.known) this.shift = this.off - .1;
      this.base = { ...s, wait: wait * STEP, at: max(t + this.shift, now - 1) };
      if (turned && !fresh.has(p)) { this.blend(shown, this.ahead(now)); return; }
      if (!before || fresh.has(p)) { this.err = [0, 0, 0]; return; }
      const after = this.ahead(now); this.err[0] += before.x - after.x; this.err[1] += before.z - after.z; this.err[2] += angd(after.a, before.a);
      if (hypot(this.err[0], this.err[1]) > 4) this.err = [0, 0, 0];
    });
  }
  /** From where you were drawn, over to where you are now. */
  blend(was, is) { this.err = [was.x - is.x, was.z - is.z, angd(is.a, was.a)]; if (hypot(this.err[0], this.err[1]) > 4) this.err = [0, 0, 0]; }
  /** Between two known places, a moment ago. */
  between(l, now) {
    const then = now - this.off - clamp(.075 + this.shaky * 2, .09, .28); while (l.length > 2 && l[1].t <= then) l.shift();
    // A little past the newest place it goes straight on, then it waits.
    const [a, b] = l; if (!b) return a; const q = clamp((then - a.t) / (b.t - a.t), 0, 1 + .15 / (b.t - a.t));
    return { x: a.x + (b.x - a.x) * q, z: a.z + (b.z - a.z) * q, a: a.a + angd(a.a, b.a) * min(q, 1) };
  }
  /** Your spool from the last known place on, with everything you have steered since. */
  ahead(now) {
    const b = this.base, p = { x: b.x, z: b.z, a: b.a, ta: b.a }, end = min(now, this.heard + STALE), v = SPEED * (b.bits & ZIPS ? ZIP : 1); let i = 0, t = b.at, wait = b.wait;
    while (t < end - 1e-6) {
      const dt = min(STEP, end - t); while (i < this.past.length - 1 && this.past[i + 1].t <= t) i++;
      p.ta = this.past[i].a; if (wait > 0) { p.a += angd(p.a, p.ta) * min(1, dt * 7); wait -= dt; } else p.turn = glide(p, v, dt) / dt;
      t += dt;
    }
    return p;
  }
  /** Moves every spool to where it is to be drawn now. */
  step(now, dt) {
    const { world, me } = this, k = exp(-dt * 5);
    for (let i = 0; i < 3; i++) this.err[i] *= k;
    for (const p of world.players) {
      if (!p.alive) continue; const ox = p.x, oz = p.z, oa = p.a;
      const l = this.seen.get(p), mine = p === me && this.own; if (mine ? !this.base : !l.length) continue;
      const q = mine ? this.ahead(now) : this.between(l, now), e = p === me ? this.err : [0, 0, 0]; p.x = q.x + e[0]; p.z = q.z + e[1]; p.a = q.a + e[2];
      p.lean += (clamp(angd(oa, p.a) / max(dt, .004) / 7.2, -1, 1) - p.lean) * min(1, dt * 9);
      this.trail(p, ox, oz, now);
    }
    if (this.home && now - this.home > 1) { this.home = 0; if (!me.out) me.th.clear(); } // the server saw it differently
  }
  trail(p, ox, oz, now) {
    if (this.world.at(p.x, p.z) === p.id) { if (p.out) { p.out = false; if (p === this.me) { this.home = now; p.th.held = true; } } return; }
    if (!p.out) { p.out = true; if (p.th.held) { p.th.clear(); p.th.held = false; } if (hypot(p.x - ox, p.z - oz) < 2) p.th.add(ox, oz); }
    const n = p.th.x.length; if (!n || hypot(p.x - p.th.x[n - 1], p.z - p.th.z[n - 1]) >= .3) p.th.add(p.x, p.z);
  }
}
