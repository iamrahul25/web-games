/* Knife Toss: level generator and spin maths. No DOM and no randomness outside the seed, so level N is always the same
   and scripts/check-knife-toss.mjs can check every level in Node.
   Angles are local to the target (radians); the game adds the target's rotation. A target:
     { kind, boss, r, knives, stuck:[a], gems:[{a, gold}], plates:[{a, w}], spin:{type, s, p, b}, flip, orbit:[{rr, w, ph}] }
   kind is 'log' (the tier's wood) or a boss id. */
(function (root) {
  'use strict';
  const LEVELS = 100;
  const R = 100; // a normal target's radius, in world units
  const KNIFE_HW = 5.5; // half the width of a knife (both the thrown one and the ones in the target)
  const GEM_OUT = 13; // a gem sits this far outside the rim
  const GEM_R = 10;
  const PEBBLE_R = 11;
  const TAU = Math.PI * 2;

  /** The smallest angle between two knives in a target of radius r before they touch. */
  const sepAt = (r) => Math.asin((KNIFE_HW * 2) / r);

  const FEATURES = [
    { k: 'gem', at: 2, title: 'Gems', text: 'Hit the gems on the rim to collect them.' },
    { k: 'stuck', at: 4, title: 'Old knives', text: 'Some knives are already in. Never hit a knife.' },
    { k: 'swing', at: 6, title: 'Swinging logs', text: 'Some logs slow down and turn back.' },
    { k: 'boss', at: 10, title: 'Boss target', text: 'Beat it to win a brand new knife.' },
    { k: 'pulse', at: 13, title: 'Stop and go', text: 'This log rests, then spins on. Throw while it rests.' },
    { k: 'gold', at: 17, title: 'Golden gems', text: 'Worth five gems each.' },
    { k: 'plate', at: 26, title: 'Steel plates', text: 'Knives bounce off steel. Aim for the wood.' },
    { k: 'flip', at: 32, title: 'Jumpy logs', text: 'They turn back every time a knife goes in.' },
    { k: 'ramp', at: 38, title: 'Rushing logs', text: 'They speed up and up, then turn back.' },
    { k: 'orbit', at: 52, title: 'Orbiting pebble', text: 'A pebble circles the target. Throw once it has passed.' },
    { k: 'chaos', at: 58, title: 'Wild spin', text: 'No rhythm at all. Watch it closely.' },
    { k: 'small', at: 66, title: 'Small targets', text: 'Less room for every knife.' },
    { k: 'twin', at: 80, title: 'Twin pebbles', text: 'Two pebbles circle the target.' },
  ];
  const featureAt = (k) => FEATURES.find((f) => f.k === k).at;
  const TIERS = [
    { name: 'Easy', from: 1, to: 25 },
    { name: 'Medium', from: 26, to: 50 },
    { name: 'Hard', from: 51, to: 75 },
    { name: 'Expert', from: 76, to: 100 },
  ];
  const tierOf = (n) => TIERS.find((t) => n >= t.from && n <= t.to) || TIERS[3];
  const tierIndex = (n) => TIERS.indexOf(tierOf(n));

  const BOSSES = [
    { id: 'sun', name: 'Sunwheel', spin: 'swing', knives: 9, stuck: 2, gems: 2 },
    { id: 'comb', name: 'Amber Comb', spin: 'pulse', knives: 10, stuck: 3, gems: 3 },
    { id: 'frost', name: 'Frost Disc', spin: 'swing', knives: 10, plates: 2, gems: 2 },
    { id: 'gear', name: 'Copper Gear', spin: 'ramp', flip: true, knives: 11, stuck: 2, gems: 2 },
    { id: 'moon', name: 'Moonstone', spin: 'ramp', knives: 11, stuck: 3, gems: 3 },
    { id: 'coral', name: 'Coral Shell', spin: 'swing', orbit: 1, knives: 11, stuck: 1, gems: 3 },
    { id: 'jade', name: 'Jade Coin', spin: 'pulse', flip: true, plates: 2, knives: 12, gems: 2 },
    { id: 'ember', name: 'Ember Core', spin: 'chaos', orbit: 1, knives: 12, stuck: 3, gems: 2 },
    { id: 'clock', name: 'Clockwork', spin: 'pulse', orbit: 2, knives: 12, stuck: 2, gems: 2 },
    { id: 'eclipse', name: 'Eclipse', spin: 'chaos', flip: true, orbit: 2, plates: 1, knives: 13, stuck: 3, gems: 3 },
  ];

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const norm = (a) => ((a % TAU) + TAU) % TAU;
  /** Smallest distance between two angles. */
  const adist = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, TAU - d); };

  /** Angular speed (rad/s, before the flip sign) of a spin at time t since the target appeared. */
  function omega(sp, t) {
    const ph = (TAU * t) / sp.p;
    switch (sp.type) {
      case 'swing': return sp.s * (sp.b + Math.sin(ph));
      case 'pulse': { const x = Math.sin(ph); return x > 0 ? sp.s * Math.min(1.25, x * 1.9) : sp.s * 0.04; }
      case 'ramp': {
        const u = (t / sp.p) % 1, dir = Math.floor(t / sp.p) % 2 ? -1 : 1;
        const ease = u < 0.06 ? u / 0.06 : 1; // a short brake into each turn
        return sp.s * dir * ease * (0.25 + 1.35 * u * u);
      }
      case 'chaos': return sp.s * (0.85 * Math.sin(ph) + 0.55 * Math.sin(ph * 2.31 + 1.7) + 0.3 * Math.sin(ph * 0.43 + 0.4) + sp.b);
      default: return sp.s;
    }
  }

  /** Arcs of the rim a thrown knife may not land on (stuck knives and plates), as [from, to] pairs in [0, TAU). */
  function blocked(t) {
    const sep = sepAt(t.r), arcs = [];
    for (const a of t.stuck) arcs.push([a - sep, a + sep]);
    for (const p of t.plates) { const h = p.w + KNIFE_HW / t.r; arcs.push([p.a - h, p.a + h]); }
    return arcs;
  }

  /** How many knives fit in the free rim, at a comfortable spacing (1.45 times the touching angle). */
  function capacity(t) {
    const comf = sepAt(t.r) * 1.45;
    const arcs = blocked(t);
    if (!arcs.length) return Math.floor(TAU / comf);
    // walk the rim in small steps and greedily drop knives
    const steps = 2880, da = TAU / steps;
    const free = (a) => arcs.every(([lo, hi]) => adist(a, (lo + hi) / 2) > (hi - lo) / 2);
    let start = 0;
    while (start < steps && free(start * da)) start++;
    let n = 0, last = -Infinity;
    for (let i = 0; i < steps; i++) {
      const a = (start + i) * da;
      if (!free(a)) { last = -Infinity; continue; }
      if (a - last >= comf) {
        // also keep clear of the knife dropped first, round the circle
        n++; last = a;
      }
    }
    return n;
  }

  /** Put stuck knives, gems and plates round the rim without touching each other. */
  function place(r, t, nStuck, nGems, nPlates, goldChance) {
    const sep = sepAt(t.r);
    const items = []; // {a, half}
    const fits = (a, half) => items.every((it) => adist(a, it.a) > it.half + half + 0.05);
    const tryPut = (half) => {
      for (let k = 0; k < 120; k++) { const a = r() * TAU; if (fits(a, half)) { items.push({ a, half }); return a; } }
      return null;
    };
    for (let i = 0; i < nPlates; i++) {
      const w = 0.2 + r() * 0.16;
      const a = tryPut(w + sep);
      if (a !== null) t.plates.push({ a: +a.toFixed(4), w: +w.toFixed(4) });
    }
    for (let i = 0; i < nStuck; i++) {
      const a = tryPut(sep * 0.9);
      if (a !== null) t.stuck.push(+a.toFixed(4));
    }
    const gemHalf = (GEM_R + KNIFE_HW) / (t.r + GEM_OUT);
    for (let i = 0; i < nGems; i++) {
      const a = tryPut(gemHalf + 0.04);
      if (a !== null) t.gems.push({ a: +a.toFixed(4), gold: r() < goldChance });
    }
  }

  const SPIN_FEATURE = { swing: 'swing', pulse: 'pulse', ramp: 'ramp', chaos: 'chaos' };

  /**
   * One normal target. d is overall difficulty 0..1, n the level it belongs to (decides which features exist),
   * force a feature this target must show (the level's new one).
   */
  function makeTarget(r, n, d, force) {
    const has = (k) => n >= featureAt(k);
    const t = { kind: 'log', boss: null, r: R, knives: 0, stuck: [], gems: [], plates: [], spin: null, flip: false, orbit: [] };

    if (has('small') && (force === 'small' || r() < 0.35 + d * 0.3)) t.r = 84 + Math.round(r() * 8);

    // spin type: newer types turn up more often
    const types = ['steady'];
    for (const k of ['swing', 'pulse', 'ramp', 'chaos']) if (has(k)) types.push(k);
    let type;
    if (SPIN_FEATURE[force]) type = force;
    else {
      const w = types.map((k, i) => (k === 'steady' ? 1.2 - d * 0.8 : 1 + i * 0.25));
      let x = r() * w.reduce((a, b) => a + b, 0), i = 0;
      while (x > w[i]) { x -= w[i]; i++; }
      type = types[Math.min(i, types.length - 1)];
    }
    const base = 1.35 + d * 1.75 + r() * 0.35;
    const dir = r() < 0.5 ? 1 : -1;
    const spin = { type, s: 0, p: 3, b: 0 };
    if (type === 'steady') { spin.s = base; }
    else if (type === 'swing') { spin.s = base * 1.15; spin.p = 3.2 + r() * 1.6; spin.b = +(r() * 0.35).toFixed(3); }
    else if (type === 'pulse') { spin.s = base * 1.3; spin.p = 2.4 + r() * 1.2; }
    else if (type === 'ramp') { spin.s = base * 1.05; spin.p = 2.6 + r() * 1.4; }
    else { spin.s = base * 0.95; spin.p = 3.4 + r() * 1.6; spin.b = +((r() - 0.5) * 0.4).toFixed(3); }
    spin.s = +(spin.s * dir).toFixed(3);
    spin.p = +spin.p.toFixed(3);
    t.spin = spin;

    t.knives = clamp(Math.round(5 + d * 6 + r() * 2), 5, 12);
    if (n <= 2) t.knives = 5 + (n - 1);

    let nStuck = has('stuck') ? Math.floor(r() * (1.6 + d * 3.6)) : 0;
    if (force === 'stuck') nStuck = Math.max(nStuck, 2);
    let nPlates = has('plate') && r() < 0.3 + d * 0.35 ? 1 + (d > 0.55 && r() < 0.45 ? 1 : 0) : 0;
    if (force === 'plate') nPlates = Math.max(nPlates, 1);
    let nGems = has('gem') ? (r() < 0.8 ? 1 + Math.floor(r() * 2.4) : 0) : 0;
    if (force === 'gem' || force === 'gold') nGems = Math.max(nGems, 2);
    const gold = !has('gold') ? 0 : force === 'gold' ? 0.6 : 0.16;
    place(r, t, nStuck, nGems, nPlates, gold);
    if (force === 'gold' && !t.gems.some((g) => g.gold) && t.gems.length) t.gems[0].gold = true;

    if (has('flip') && type !== 'chaos' && (force === 'flip' || r() < 0.22 + d * 0.15)) t.flip = true;
    if (has('orbit') && (force === 'orbit' || force === 'twin' || r() < 0.25 + d * 0.3)) {
      const two = has('twin') && (force === 'twin' || r() < 0.35);
      addOrbit(r, t, two ? 2 : 1, d);
    }
    return fit(t);
  }

  function addOrbit(r, t, count, d) {
    const w = (0.9 + r() * 0.6 + d * 0.5) * (r() < 0.5 ? 1 : -1);
    for (let i = 0; i < count; i++) {
      t.orbit.push({
        rr: Math.round(t.r + 48 + r() * 22),
        w: +(i ? -w * (0.75 + r() * 0.2) : w).toFixed(3),
        ph: +(r() * TAU).toFixed(3),
      });
    }
  }

  /** Trim knives until the target has room to spare for them. */
  function fit(t) {
    while (capacity(t) < t.knives + 3 && t.knives > 4) t.knives--;
    while (capacity(t) < t.knives + 3 && t.stuck.length) t.stuck.pop();
    return t;
  }

  function bossTarget(r, bi, d) {
    const b = BOSSES[bi % BOSSES.length];
    const t = { kind: b.id, boss: b.name, r: 104, knives: b.knives, stuck: [], gems: [], plates: [], spin: null, flip: !!b.flip, orbit: [] };
    const base = 1.6 + d * 1.6;
    const dir = r() < 0.5 ? 1 : -1;
    const spin = { type: b.spin, s: base, p: 3.2, b: 0 };
    if (b.spin === 'swing') { spin.s = base * 1.2; spin.p = 3.4; spin.b = 0.2; }
    if (b.spin === 'pulse') { spin.s = base * 1.35; spin.p = 2.6; }
    if (b.spin === 'ramp') { spin.s = base * 1.1; spin.p = 3; }
    if (b.spin === 'chaos') { spin.s = base; spin.p = 4; spin.b = 0.1; }
    spin.s = +(spin.s * dir).toFixed(3);
    t.spin = spin;
    place(r, t, b.stuck || 0, b.gems || 0, b.plates || 0, 0.35);
    if (b.orbit) addOrbit(r, t, b.orbit, d);
    return fit(t);
  }

  /** Level n (1-based): 1 to 3 targets; every tenth level ends with a boss. */
  function level(n) {
    const r = rng(n * 7919 + 104729);
    const d = clamp((n - 1) / 99, 0, 1);
    const boss = n % 10 === 0;
    const rounds = n <= 3 ? 1 : n <= 18 ? 2 : 3;
    const intro = FEATURES.find((f) => f.at === n) || null;
    const force = intro && intro.k !== 'boss' ? intro.k : null;
    const targets = [];
    for (let i = 0; i < rounds; i++) {
      // the new feature shows on the first target, so it is met before anything else
      targets.push(makeTarget(r, n, clamp(d + i * 0.03, 0, 1), i === 0 ? force : null));
    }
    if (boss) targets.push(bossTarget(r, n / 10 - 1, d));
    return { n, targets, boss, tier: tierOf(n).name, tierIndex: tierIndex(n), intro };
  }

  const ROOM_SLACK = 0.05; // spare angle a gap needs on top of the bare fit, so a throw into it is hard but possible

  /** How many more knives fit on a rim of radius r that already holds knives at these angles. */
  function room(angles, r) {
    const sep = sepAt(r);
    if (!angles.length) return Math.floor((TAU - ROOM_SLACK) / sep);
    const s = angles.map(norm).sort((a, b) => a - b);
    let n = 0;
    for (let i = 0; i < s.length; i++) {
      const gap = i + 1 < s.length ? s[i + 1] - s[i] : s[0] + TAU - s[i];
      n += Math.max(0, Math.floor((gap - ROOM_SLACK) / sep) - 1);
    }
    return n;
  }

  /** Endless: one wheel that never breaks and an unlimited supply of knives; the run is about how many fit. */
  function endlessWheel(seed) {
    const r = rng(seed * 31 + 11);
    const t = { kind: 'log', boss: null, r: R, knives: Infinity, stuck: [], gems: [], plates: [], spin: { type: 'steady', s: r() < 0.5 ? 1 : -1, p: 3, b: 0, goal: 0, hold: 0 }, flip: false, orbit: [] };
    place(r, t, 0, 4, 0, 0.25);
    return t;
  }
  /**
   * The Endless wheel wanders: every second or two it picks a new speed, and often a new direction, at random and eases
   * into it. Its top speed grows a little with the n knives already in. Changes sp in place.
   */
  function wander(sp, dt, n, rnd) {
    sp.hold -= dt;
    if (sp.hold <= 0) {
      const top = 1.9 + Math.min(n, 50) * 0.014;
      const dir = (sp.s < 0 ? -1 : 1) * (rnd() < 0.4 ? -1 : 1);
      sp.goal = dir * (0.5 + rnd() * (top - 0.5));
      sp.hold = 0.8 + rnd() * 1.8;
    }
    sp.s += (sp.goal - sp.s) * (1 - Math.exp(-dt * 3.5));
  }

  /** The daily run: five targets from the day's seed, the last a boss. */
  function daily(dayKey) {
    const r = rng(dayKey * 2654435761);
    const targets = [];
    for (let i = 0; i < 4; i++) targets.push(makeTarget(r, 40 + i * 12, 0.3 + i * 0.12, null));
    targets.push(bossTarget(r, dayKey % BOSSES.length, 0.55));
    return { targets };
  }

  const api = {
    LEVELS, R, KNIFE_HW, GEM_OUT, GEM_R, PEBBLE_R, FEATURES, TIERS, BOSSES,
    tierOf, featureAt, sepAt, omega, capacity, blocked, adist, norm, level, room, endlessWheel, wander, daily,
  };
  root.KT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
