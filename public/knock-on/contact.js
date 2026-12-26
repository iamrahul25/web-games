// Keeps pieces from passing through each other. Every piece is a few boxes; a falling piece stops at the angle where it first touches something.
import { T } from './pieces.js';

const FULL = Math.PI / 2, SLACK = .012; // edges are rounded, so boxes may overlap by a hair before anything shows
const B = (x, y, z, cy, cz = 0, turn = 0) => ({ x, y, z, cy, cz, turn }); // half sizes, height of the middle, offset, extra turn
const round = (r, low, high) => [0, Math.PI / 4].map(t => B(r * .707, (high - low) / 2, r * .707, (high + low) / 2, 0, t)); // a cylinder, as two crossed boxes
const STATIC = { B: [...round(.38, 0, .16), ...round(.29, .16, .42), ...round(.07, .42, .7)], o: [...round(.31, .06, .3), ...round(.2, .3, .37)], '#': round(.35, 0, .62), '%': round(.35, 0, .62), W: [B(.42, .39, .42, .39)] };

function parts(o) {
  const k = o.form ?? o.k; if (STATIC[k]) return STATIC[k];
  return (o.boxes ??= {})[k] ??= (() => {
    const h = o.model.userData.h, body = B(.35, h / 2, o.t / 2, h / 2);
    if (k === 'h') return [body, B(.4, .14, .19, h - .12)];
    if (k === 'k') return [B(.35, .38, .11, .54), B(.32, .06, .31, .15)];
    if (k === 'r') return [body, B(.1, .1, .1, h + .1)];
    return [body];
  })();
}
/** The world box of one part, for a piece at p, turned by yaw and leaning by `lean` over a hinge `hinge` in front of its middle. */
function place(b, p, yaw, lean, hinge) {
  const s = Math.sin(yaw), c = Math.cos(yaw), sl = Math.sin(lean), cl = Math.cos(lean), up = [sl * s, cl, sl * c], out = [cl * s, -sl, cl * c], z = b.cz - hinge;
  const m = [p[0] + s * hinge + up[0] * b.cy + out[0] * z, p[1] + up[1] * b.cy + out[1] * z, p[2] + c * hinge + up[2] * b.cy + out[2] * z];
  let side = [c, 0, -s]; let o2 = out;
  if (b.turn) { const st = Math.sin(b.turn), ct = Math.cos(b.turn); o2 = out.map((v, i) => v * ct + side[i] * st); side = side.map((v, i) => v * ct - out[i] * st); }
  return { m, ax: [side, up, o2], h: [b.x, b.y, b.z], r: Math.hypot(b.x, b.y, b.z) };
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** How deep two boxes cut into each other. 0 when they are apart. */
export function depth(P, Q) {
  const d = [Q.m[0] - P.m[0], Q.m[1] - P.m[1], Q.m[2] - P.m[2]]; if (dot(d, d) > (P.r + Q.r) ** 2) return 0;
  let best = 9;
  const test = a => { let r = -Math.abs(dot(d, a)); for (let i = 0; i < 3; i++) r += P.h[i] * Math.abs(dot(P.ax[i], a)) + Q.h[i] * Math.abs(dot(Q.ax[i], a)); if (r < best) best = r; return r <= 0; };
  for (const a of P.ax) if (test(a)) return 0; for (const a of Q.ax) if (test(a)) return 0;
  for (const a of P.ax) for (const b of Q.ax) { const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...c); if (l > .02 && test([c[0] / l, c[1] / l, c[2] / l])) return 0; }
  return best;
}

const at = o => [o.root.position.x, o.root.position.y, o.root.position.z];
const half = (o, i, lean) => { const g = i ? -1 : 1; return [place(B(.35, .46, T * .31, .46), [o.root.position.x + Math.sin(o.root.rotation.y) * g * T * .36, o.root.position.y, o.root.position.z + Math.cos(o.root.rotation.y) * g * T * .36], o.root.rotation.y + (i ? Math.PI : 0), lean, T * .31)]; };
const whole = (o, lean) => parts(o).map(b => place(b, at(o), o.root.rotation.y, lean, o.t / 2));
/** Every box of a piece. */
export function boxesOf(o, before = false) { // `before`: as it was settled a moment ago
  const s = o.script; if (!o.tip.visible) return [];
  return o.model.userData.halves ? [0, 1].flatMap(i => half(o, i, (before && s?.was2 || o.lean2)?.[i] ?? 0)) : whole(o, (before ? s?.was : null) ?? o.lean ?? 0);
}

/** Lower `want` until `shape(value)` no longer cuts into `others`. What it already touches at 0 does not count against it. */
function limit(want, shape, others) {
  const over = v => { const S = shape(v); return others.map(q => { let m = 0; for (const s of S) m = Math.max(m, depth(s, q)); return m; }); };
  if (over(want).every(v => v <= SLACK)) return want;
  const start = over(0), ok = v => over(v).every((q, i) => q <= Math.max(SLACK, start[i] + .002));
  if (ok(want)) return want;
  let lo = 0, hi = want; for (let i = 0; i < 18; i++) { const mid = (lo + hi) / 2; ok(mid) ? lo = mid : hi = mid; }
  return lo;
}

/** Settle the whole board for this moment. Pieces that fell last are settled first, because the ones behind come to rest on them. */
export function settle(objs, now, step) {
  const ease = (v, was) => step > 0 ? Math.min(v, (was ?? 0) + step * 2.3) : v; // when something moves out of the way, drop onto the next thing, don't jump
  const all = [...objs], fallen = all.filter(o => o.script?.fall != null && now > o.script.fall && o.tip.visible).sort((a, b) => b.script.fall - a.script.fall);
  const down = o => o.script.was ?? Math.max(...(o.script.was2 ?? [0]));
  const near = (o, reach) => all.filter(q => q !== o && q.tip.visible && Math.hypot(q.root.position.x - o.root.position.x, q.root.position.z - o.root.position.z) < reach);
  for (const o of all) if (o.script?.roll != null && now > o.script.roll && !(o.script.path.at(-1)?.[1] === 'plunge' && o.tip.rotation.x > .12)) { // a cart stops when its bumper touches
    for (const q of all) if ((q.form ?? q.k) === 'p' && q.lean > 1.3) { // ride up over a plank that is down
      const e = [Math.sin(q.root.rotation.y), Math.cos(q.root.rotation.y)], u = [o.root.position.x - q.root.position.x, o.root.position.z - q.root.position.z], t = Math.max(0, Math.min(1.5, u[0] * e[0] + u[1] * e[1])), far = Math.hypot(u[0] - e[0] * t, u[1] - e[1] * t);
      o.root.position.y += .13 * Math.max(0, Math.min(1, (.8 - far) / .25));
    }
    const d = [Math.sin(o.root.rotation.y), Math.cos(o.root.rotation.y)], p = o.root.position, x = p.x, z = p.z;
    const others = near(o, 1.6).filter(q => (q.root.position.x - x) * d[0] + (q.root.position.z - z) * d[1] > .3 && (q.form ?? q.k) !== 'p').flatMap(boxesOf); const end = o.script.path.at(-1), parked = end?.[1] === 'park' && now >= end[0]; if (!others.length && !parked) continue;
    const back = v => { p.x = x - d[0] * (.6 - v); p.z = z - d[1] * (.6 - v); return whole(o, 0); }, v = Math.min(limit(.6, back, others), parked ? o.script.held ?? .6 : .6); if (parked) o.script.held = v; back(v); // and stays where it bumped
  }
  for (const o of fallen) {
    const s = o.script, h = o.model.userData.h, plunging = s.plunge && now - s.fall > 1.45;
    if (plunging) continue;
    // It leans on what it knocked and on whatever still stands. It lands on top of anything that was already down, and a piece that comes down later lands on it.
    const others = near(o, h + 1.6).flatMap(q => {
      const f = q.script?.fall; if ((o.form ?? o.k) === 'p' && (q.form ?? q.k) === 'k') return []; // carts drive over planks
      if (f == null || now <= f || s.hits.has(q)) return boxesOf(q);
      if (q.script.hits.has(o)) return []; // the one that knocked it rests on it, never the other way round
      if (f === s.fall) { const a = down(q), b = down(o); return a > b || a === b && fallen.indexOf(q) < fallen.indexOf(o) ? boxesOf(q, true) : []; } // same beat: whichever is higher lands on the other
      return f > s.fall ? [] : boxesOf(q, true);
    });
    if (o.model.userData.halves) { o.lean2 = o.lean2.map((v, i) => s.plungeY?.[i] ? v : ease(limit(v, a => half(o, i, a), others), s.was2?.[i])); s.was2 = o.lean2; }
    else if (o.lean > 0) { o.lean = s.was = ease(limit(o.lean, a => whole(o, a), others), s.was); o.tip.rotation.x = o.lean; }
  }
}
export { FULL };
