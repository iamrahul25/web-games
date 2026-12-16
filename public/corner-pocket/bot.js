/*
 * Corner Pocket: the computer players. A bot looks at every ball, pocket and cushion as a person would, plays the
 * promising shots in its head with the real physics, and keeps the one that leaves the table best for it. The levels
 * differ in how many shots they try, how far they look ahead and how steady their hand is.
 *
 * skill runs from 0 (Easy) over 1 (Medium) and 2 (Hard) to 3 (Elite), and anything between, which Adaptive uses.
 * In the page this file runs in a worker, so a long think never holds up the picture.
 */
(function (root) {
  'use strict';
  if (typeof importScripts === 'function' && !root.PoolPhysics) importScripts('physics.js', 'rules.js');
  const node = typeof module !== 'undefined' && module.exports;
  /* eslint-disable @typescript-eslint/no-require-imports -- the check script loads this file in Node */
  const P = node ? require('./physics.js') : root.PoolPhysics;
  const Rules = node ? require('./rules.js') : root.PoolRules;
  /* eslint-enable @typescript-eslint/no-require-imports */
  const { R, D, HW, HH, POCKETS } = P;
  const LEVELS = ['easy', 'medium', 'hard', 'elite'];
  const rad = Math.PI / 180;

  /** What changes with skill: [Easy, Medium, Hard, Elite]. */
  const TABLE = {
    aim: [1.8, 0.46, 0.17, 0.08],   // how far the stroke strays, in degrees
    pow: [0.13, 0.08, 0.045, 0.015], // and the power, as a share
    tip: [0.12, 0.08, 0.05, 0.02],   // and the tip on the ball
    top: [2, 4, 7, 11],              // shots it looks at closely
    next: [0, 0.2, 0.75, 1],         // how much the next shot counts
    noise: [0, 0, 3, 5],             // times it imagines missing a little
  };
  function params(skill) {
    const s = Math.max(0, Math.min(3, skill)), i = Math.min(2, Math.floor(s)), f = s - i, p = { skill: s };
    for (const k in TABLE) p[k] = TABLE[k][i] + (TABLE[k][i + 1] - TABLE[k][i]) * f;
    p.top = Math.round(p.top); p.noise = Math.round(p.noise);
    return p;
  }
  const gauss = (rng) => Math.sqrt(-2 * Math.log(1 - rng() * 0.999999)) * Math.cos(2 * Math.PI * rng());

  // ---------- seeing shots ----------
  /** Nothing in the way of a ball rolling from a to b. skip: ids that don't count. */
  function clear(balls, ax, ay, bx, by, skip1, skip2, room = D - 0.06) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    for (const o of balls) {
      if (o.st || o.id === skip1 || o.id === skip2 || !o.id) continue;
      const t = ((o.x - ax) * dx + (o.y - ay) * dy) / l2;
      if (t < 0) { if ((o.x - ax) ** 2 + (o.y - ay) ** 2 < room * room * 0.98) return false; continue; }
      const c = t > 1 ? 1 : t;
      if ((ax + dx * c - o.x) ** 2 + (ay + dy * c - o.y) ** 2 < room * room) return false;
    }
    return true;
  }
  /** Where to send a ball for each pocket, and the way that pocket faces. */
  const MOUTH = POCKETS.map((p) => (p.x === 0
    ? { x: 0, y: Math.sign(p.y) * (HH + 0.6), fx: 0, fy: Math.sign(p.y), half: P.SIDE - 0.2, side: true }
    : { x: Math.sign(p.x) * (HW - 2.4), y: Math.sign(p.y) * (HH - 2.4), fx: Math.sign(p.x) * Math.SQRT1_2, fy: Math.sign(p.y) * Math.SQRT1_2, half: P.CORNER * Math.SQRT1_2, side: false }));

  /** How far off, in radians, a ball at (x, y) may run and still drop into pocket k; 0 when it can't. */
  function opening(x, y, k) {
    const m = MOUTH[k], dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 0.01;
    const c = (dx * m.fx + dy * m.fy) / d;
    if (c < (m.side ? 0.5 : 0.62) && d > 9) return 0;
    const w = m.half * Math.max(0.3, c) - R * (m.side ? 1.02 : 0.82);
    return w > 0 ? w / Math.max(d, 4) : 0;
  }
  /** The chance a steady player makes a shot with this much room, seen from the cue ball. */
  const chance = (room, sigma = 0.0065) => { const z = room / sigma; return z > 3 ? 1 : 1 - Math.exp(-0.5 * z * z - 0.35 * z); };

  /** Every shot worth a thought, best first: { o: ball hit first, t: ball to pot, k: pocket, angle, ease }. */
  function shots(balls, cx, cy, first, want, deep) {
    const out = [];
    for (const o of balls) {
      if (o.st || !first.includes(o.id)) continue;
      // through a direction (ux, uy) that ball o has to leave in, with `room` radians to spare
      const add = (ux, uy, room, t, k, cost) => {
        const gx = o.x - ux * D, gy = o.y - uy * D, dx = gx - cx, dy = gy - cy, d = Math.hypot(dx, dy);
        if (d < 0.3 || Math.abs(gx) > HW - R + 0.4 || Math.abs(gy) > HH - R + 0.4) return;
        const cut = (dx * ux + dy * uy) / d;
        if (cut < 0.17 || !clear(balls, cx, cy, gx, gy, o.id, 0)) return;
        // an error of the cue grows with its distance and with the cut
        const mine = room * ((D * cut) / Math.max(d, 6));
        out.push({ o: o.id, t, k, angle: Math.atan2(dy, dx), ux, uy, d, cut, ease: chance(mine) * cost });
      };
      for (let k = 0; k < 6; k++) {
        const m = MOUTH[k];
        if (want.includes(o.id)) {
          const room = opening(o.x, o.y, k), dx = m.x - o.x, dy = m.y - o.y, d = Math.hypot(dx, dy) || 1;
          if (room > 0 && clear(balls, o.x, o.y, m.x, m.y, o.id, 0)) add(dx / d, dy / d, room, o.id, k, 1);
          if (deep) {
            // a bank: the ball goes off one cushion, so aim at the pocket's mirror image
            for (const [ax, s] of [[0, 1], [0, -1], [1, 1], [1, -1]]) {
              const lim = (ax ? HH : HW) - R, wall = s * lim;
              if ((ax ? m.fy : m.fx) * s > 0.1) continue;
              const mx = ax ? m.x : 2 * wall - m.x, my = ax ? 2 * wall - m.y : m.y;
              const bx = mx - o.x, by = my - o.y, bd = Math.hypot(bx, by), f = ax ? (wall - o.y) / by : (wall - o.x) / bx;
              if (!(f > 0.02 && f < 1)) continue;
              const hx = o.x + bx * f, hy = o.y + by * f;
              if (Math.abs(hx) > HW - 10 && ax) continue;
              if (ax ? Math.abs(hx) < 10 : Math.abs(hy) > HH - 11) continue;
              const r2 = opening(hx, hy, k);
              if (r2 > 0 && clear(balls, o.x, o.y, hx, hy, o.id, 0) && clear(balls, hx, hy, m.x, m.y, o.id, 0)) add(bx / bd, by / bd, r2 * 0.5 * (Math.hypot(hx - m.x, hy - m.y) / bd), o.id, k, 0.42);
            }
          }
        }
        if (deep) {
          // a combination: o pots another ball
          for (const b of balls) {
            if (b.st || !b.id || b.id === o.id || !want.includes(b.id)) continue;
            const dx = m.x - b.x, dy = m.y - b.y, d = Math.hypot(dx, dy) || 1, room = opening(b.x, b.y, k);
            if (!room) continue;
            const gx = b.x - (dx / d) * D, gy = b.y - (dy / d) * D, ex = gx - o.x, ey = gy - o.y, e = Math.hypot(ex, ey);
            if (e < 0.02 || e > 70) continue;
            const c2 = (ex * dx + ey * dy) / (e * d);
            if (c2 < 0.5 || !clear(balls, b.x, b.y, m.x, m.y, b.id, o.id) || !clear(balls, o.x, o.y, gx, gy, o.id, b.id)) continue;
            add(ex / e, ey / e, (room * D * c2) / Math.max(e, 5), b.id, k, 0.75);
          }
        }
      }
    }
    return out.sort((a, b) => b.ease - a.ease);
  }

  /** How good the table looks for whoever plays next: the best shot counts most, a second one helps. */
  function outlook(s, w) {
    const ids = P.onTable(w), cue = P.get(w, 0);
    if (s.hand) return 0.97;
    const list = shots(w.balls, cue.x, cue.y, Rules.legal(s, ids), Rules.wanted(s, ids), false);
    if (!list.length) return 0;
    const second = list.find((c) => c.t !== list[0].t);
    return Math.min(1, list[0].ease * 0.9 + (second ? second.ease * 0.1 : 0));
  }

  // ---------- judging shots ----------
  /** Play a shot in the head and put a number on the result, from this player's side. */
  function value(s, w, shot, p) {
    const v = P.clone(w), before = P.onTable(w), me = s.turn, mine = Rules.team(s);
    P.strike(v, shot);
    const log = P.run(v, 18), n = Rules.copy(s), r = Rules.judge(n, log, before);
    if (n.over) return { v: n.over.team === mine ? 10 : -10, r, over: true };
    for (const id of r.spot) P.spot(v, id);
    if (r.foul) return { v: -2.2 - (s.game === 'eight' && r.pots.length ? 0.1 : 0), r };
    const look = p.next ? outlook(n, v) : 0.5;
    if (n.turn === me) return { v: 1 + 0.12 * Math.min(3, r.got.length) + p.next * look, r };
    // the turn goes on: to a partner (good) or to a rival (the worse their table, the better)
    const kin = s.game === 'eight' && Rules.team(n) === mine;
    return { v: kin ? p.next * look * 0.4 : -Math.max(p.next, 0.15) * look, r };
  }
  /** The same shot with a slightly unsteady hand, a few times over: shots that only just work lose out. */
  function steady(s, w, shot, p, rng) {
    let sum = value(s, w, shot, p).v;
    for (let i = 0; i < p.noise; i++) {
      // the same strays for every shot, in pairs left and right
      const g = [0.8, -0.8, 1.5, -1.5, 0.4][i], a = Math.max(p.aim, 0.05) * rad;
      sum += value(s, w, Object.assign({}, shot, { angle: shot.angle + a * g, power: shot.power * (1 + p.pow * 0.6 * (i % 2 ? -1 : 1)) }), p).v;
    }
    return sum / (p.noise + 1) + rng() * 1e-4;
  }
  /** Turn the stroke a little until the ball leaves the way it should, so throw and spin are allowed for. */
  function correct(w, c, shot) {
    let a = shot.angle;
    for (let i = 0; i < 3; i++) {
      const h = P.firstHit(w, Object.assign({}, shot, { angle: a }), c.d + 30);
      if (h.ball !== c.o || h.bounces) return i ? a : shot.angle;
      const off = Math.atan2(h.o[0] * c.uy - h.o[1] * c.ux, h.o[0] * c.ux + h.o[1] * c.uy);
      if (Math.abs(off) < 0.0008) break;
      a -= (off * D * Math.max(0.25, c.cut)) / Math.max(c.d, 5);
    }
    return a;
  }

  const SPINS = [[0, 0], [0, 0.55], [0, -0.6], [0.45, 0.1], [-0.45, 0.1], [0, -0.95], [0, 0.9]];
  /** The best pot from where the cue ball lies: { shot, v, c } or null. */
  function bestPot(s, w, p, rng, top = p.top) {
    const ids = P.onTable(w), cue = P.get(w, 0);
    const list = shots(w.balls, cue.x, cue.y, Rules.legal(s, ids), Rules.wanted(s, ids), p.skill >= 1.5);
    // a weak eye doesn't always pick the easiest ball
    if (p.skill < 1) for (const c of list) c.ease *= 1 - (1 - p.skill) * 0.5 * rng();
    list.sort((a, b) => b.ease - a.ease);
    const tries = [];
    for (const c of list.slice(0, top)) {
      const t = P.get(w, c.t), o = P.get(w, c.o), far = Math.hypot(MOUTH[c.k].x - t.x, MOUTH[c.k].y - t.y) + (c.t !== c.o ? Math.hypot(t.x - o.x, t.y - o.y) : 0);
      // the power that gets the ball there: more for a long way and a thin cut
      const need = Math.sqrt(2 * 16.2 * (far + 25)) / Math.max(0.3, c.cut) + c.d * 0.35 + (c.t !== c.o ? 60 : 0);
      const base = Math.pow(Math.min(1, need / P.VMAX), 1 / 1.75);
      const powers = p.skill < 0.5 ? [1.35] : p.skill < 1.5 ? [1.15, 1.5] : p.skill < 2.5 ? [1.05, 1.35, 1.75] : [1, 1.2, 1.5, 1.95];
      const spins = SPINS.slice(0, p.skill < 0.5 ? 1 : p.skill < 1.5 ? 2 : p.skill < 2.5 ? 3 : 7);
      for (const f of powers) {
        const power = Math.min(0.95, Math.max(0.16, base * f));
        for (const [side, up] of spins) {
          const shot = { angle: c.angle, power, side, up };
          if (p.skill >= 0.5) shot.angle = correct(w, c, shot);
          const e = value(s, w, shot, p);
          tries.push({ shot, v: e.v, c, made: e.r.pots.includes(c.t) && !e.r.foul });
        }
      }
    }
    if (!tries.length) return null;
    tries.sort((a, b) => b.v + (p.skill < 1.5 ? b.c.ease : 0) - a.v - (p.skill < 1.5 ? a.c.ease : 0));
    if (!p.noise) return tries[0];
    const best = tries.slice(0, p.skill > 2.5 ? 14 : 7);
    for (const t of best) t.v = steady(s, w, t.shot, p, rng);
    return best.sort((a, b) => b.v - a.v)[0];
  }
  /** No pot is on: hit a legal ball and, for the better bots, leave the next player nothing. */
  function safety(s, w, p, rng) {
    const ids = P.onTable(w), cue = P.get(w, 0), first = Rules.legal(s, ids), list = [];
    const powers = p.skill < 1.5 ? [0.42] : p.skill < 2.5 ? [0.3, 0.45] : [0.24, 0.34, 0.46, 0.6];
    for (const id of first) {
      const o = P.get(w, id), d = Math.hypot(o.x - cue.x, o.y - cue.y), a = Math.atan2(o.y - cue.y, o.x - cue.x), wide = Math.asin(Math.min(1, D / d));
      for (const f of p.skill < 1.5 ? [0] : [0, 0.45, -0.45, 0.8, -0.8, 0.93, -0.93]) {
        const t = a + wide * f, h = P.firstHit(w, { angle: t, power: 0.5 }, d + 20);
        if (h.ball === id) for (const power of powers) list.push({ angle: t, power, side: 0, up: 0 });
      }
    }
    if (!list.length || p.skill >= 2.5) {
      // nothing in sight: look for a way round by the cushions
      const n = p.skill < 0.5 ? 40 : p.skill < 1.5 ? 120 : 300, off = rng() * 6.28;
      for (let i = 0; i < n; i++) {
        const angle = off + (i / n) * 2 * Math.PI, h = P.firstHit(w, { angle, power: 0.55 }, 420);
        if (h.ball !== null && first.includes(h.ball) && h.bounces) list.push({ angle, power: 0.55, side: 0, up: 0 });
      }
    }
    if (!list.length) return null;
    const most = p.skill < 0.5 ? 4 : p.skill < 1.5 ? 12 : p.skill < 2.5 ? 36 : 80;
    while (list.length > most) list.splice(Math.floor(rng() * list.length), 1);
    const tries = list.map((shot) => ({ shot, v: value(s, w, shot, p).v }));
    tries.sort((a, b) => b.v - a.v);
    if (!p.noise) return tries[0];
    const best = tries.slice(0, 6);
    for (const t of best) t.v = steady(s, w, t.shot, p, rng);
    return best.sort((a, b) => b.v - a.v)[0];
  }

  // ---------- a whole turn ----------
  /** Where to put the cue ball when it may go anywhere. */
  function places(s, w, p, rng) {
    const ids = P.onTable(w), first = Rules.legal(s, ids), want = Rules.wanted(s, ids), where = s.hand, out = [];
    for (const o of w.balls) {
      if (o.st || !first.includes(o.id) || !want.includes(o.id)) continue;
      for (let k = 0; k < 6; k++) {
        const m = MOUTH[k];
        if (!opening(o.x, o.y, k) || !clear(w.balls, o.x, o.y, m.x, m.y, o.id, 0)) continue;
        const a = Math.atan2(o.y - m.y, o.x - m.x);
        for (const turn of [0, 14, -14, 32, -32]) for (const d of [16, 30, 48]) {
          const gx = o.x + Math.cos(a) * D, gy = o.y + Math.sin(a) * D, t = a + turn * rad, x = gx + Math.cos(t) * d, y = gy + Math.sin(t) * d;
          if (!P.free(w, x, y, 0, where)) continue;
          const list = shots(w.balls, x, y, [o.id], [o.id], false);
          if (list.length) out.push({ x, y, o: o.id, k, ease: list[0].ease * (0.9 + 0.1 * rng()) });
        }
      }
    }
    return out.sort((a, b) => b.ease - a.ease);
  }
  function anywhere(w, where, rng) {
    for (let i = 0; i < 400; i++) {
      const x = where === 'head' ? P.HEAD - rng() * 40 : (rng() - 0.5) * 2 * (HW - 8), y = (rng() - 0.5) * 2 * (HH - 8);
      if (P.free(w, x, y, 0, where)) return { x, y };
    }
    return { x: P.HEAD, y: 0 };
  }
  /** What this bot does now: { angle, power, side, up, place: {x, y} when it moves the cue ball, plan: ball and pocket }. */
  function think(s, world, skill, rng = Math.random) {
    const p = params(skill), w = P.clone(world), cue = P.get(w, 0);
    cue.st = 0; cue.z = 0;
    const put = (at) => { cue.x = at.x; cue.y = at.y; };
    const stray = (shot, f = 1) => ({
      angle: shot.angle + gauss(rng) * p.aim * rad * f,
      power: Math.max(0.1, Math.min(1, shot.power * (1 + gauss(rng) * p.pow))),
      side: Math.max(-1, Math.min(1, (shot.side || 0) + gauss(rng) * p.tip * 0.5)),
      up: Math.max(-1, Math.min(1, (shot.up || 0) + gauss(rng) * p.tip)),
    });
    if (!s.broken) {
      const y = s.game === 'nine' ? (rng() < 0.5 ? -1 : 1) * (26 + rng() * 10) : (rng() - 0.5) * 24, at = { x: P.HEAD - 2 - rng() * 5, y };
      put(at);
      const head = P.get(w, s.game === 'nine' ? 1 : w.balls.reduce((a, b) => (b.id && b.x < a.x ? b : a), { x: 1e9 }).id);
      const shot = { angle: Math.atan2(head.y - y, head.x - at.x), power: 0.84 + 0.05 * p.skill, side: 0, up: 0.06 };
      return Object.assign(stray(shot, 0.5), { place: at, plan: null });
    }
    if (s.hand) {
      const list = places(s, w, p, rng);
      if (list.length) {
        // look closely at a few different balls and pockets
        const seen = new Set(), pickable = [];
        for (const c of list) { const key = c.o * 10 + c.k; if (!seen.has(key) || (p.skill > 2 && rng() < 0.12)) { seen.add(key); pickable.push(c); } if (pickable.length >= (p.skill < 1.5 ? 1 : p.skill < 2.5 ? 4 : 7)) break; }
        let best = null;
        for (const at of pickable) {
          put(at);
          const b = bestPot(s, w, p, rng, p.skill < 1.5 ? p.top : 2);
          if (b && (!best || b.v > best.v)) best = Object.assign(b, { at });
        }
        if (best) return Object.assign(stray(best.shot), { place: { x: best.at.x, y: best.at.y }, plan: [best.c.t, best.c.k] });
      }
      // nothing to pot from anywhere: any free place will do
      let best = null;
      for (let i = 0; i < (p.skill < 1.5 ? 2 : 6); i++) {
        const at = anywhere(w, s.hand, rng);
        put(at);
        const b = safety(s, w, p, rng);
        if (b && (!best || b.v > best.v)) best = Object.assign(b, { at });
      }
      const at = best ? best.at : anywhere(w, s.hand, rng);
      return Object.assign(stray(best ? best.shot : { angle: rng() * 6.28, power: 0.5 }), { place: at, plan: null });
    }
    const pot = bestPot(s, w, p, rng);
    if (pot && (p.skill < 1.5 ? pot.c.ease > 0.02 && pot.v > -5 : pot.v > 0.95)) return Object.assign(stray(pot.shot), { plan: [pot.c.t, pot.c.k] });
    const safe = safety(s, w, p, rng);
    const best = !safe ? pot : !pot ? safe : pot.v >= safe.v ? pot : safe;
    if (!best) return Object.assign(stray({ angle: rng() * 6.28, power: 0.5 }), { plan: null });
    return Object.assign(stray(best.shot), { plan: best.c ? [best.c.t, best.c.k] : null });
  }

  const api = { LEVELS, params, shots, outlook, value, think, MOUTH };
  if (node) module.exports = api;
  else {
    root.PoolBot = api;
    if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
      root.onmessage = (e) => {
        const { id, state, balls, skill } = e.data;
        root.postMessage({ id, shot: think(state, P.world(balls), skill) });
      };
    }
  }
})(typeof self !== 'undefined' ? self : this);
