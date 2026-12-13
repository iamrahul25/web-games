/* Stack Tower: level data and slab motion. No DOM and no randomness outside the seed, so level N is always the same
   tower and scripts/check-stack-tower.mjs can check every level in Node. game.js and the checker share the motion code
   below, so what the checker proves is what the player gets.

   A level is a list of floors (one slab each, bottom up) and a target height. Each floor says how its slab moves:
     axis    'x' | 'z' | 'd' (a diagonal glide that trims two sides)
     speed   world units a second;  side  +1 | -1, the side it starts from
     kind    'plain' | 'rush' (fast) | 'golden' (a perfect pays gems) | 'ice' (slides on after the drop)
             | 'heavy' (double height, counts two floors) | 'crumble' (edges crumble off unless perfect)
   and optional modifiers: pulse (speed surges), wind (fast one way, slow the other), breath (the slab stretches and
   shrinks), blink (fades in and out), fickle (turns back early), drones (a scanner crossing the tower: never drop
   while its beam is on the tower), gem (a gem near one end: keep that end on the tower), power (slow · auto · widen). */
(function (root) {
  'use strict';
  const LEVELS = 100;
  const H = 0.4; // floor height in world units
  const MARGIN = 2.4; // how far past the tower edge a slab swings out
  const DRONE_MARGIN = 2.6; // how far past the tower edge a drone flies
  const DRONE_HIT = 0.35; // half width of a drone's beam

  const FEATURES = [
    { k: 'grow', at: 3, meta: true, title: 'Perfect streaks', text: 'Three perfect drops in a row and your slab starts growing back.' },
    { k: 'gem', at: 5, title: 'Gem slabs', text: 'Keep the gem end of the slab on the tower to collect it.' },
    { k: 'rush', at: 8, title: 'Rush slabs', text: 'Striped slabs move fast. Breathe, then tap.' },
    { k: 'diag', at: 11, title: 'Diagonal glide', text: 'Some slabs glide in at an angle and get trimmed on two sides.' },
    { k: 'golden', at: 14, title: 'Golden slabs', text: 'Drop one perfectly for 3 gems and a full-size slab.' },
    { k: 'ice', at: 17, title: 'Ice slabs', text: 'Ice keeps sliding a little after you tap. Drop early.' },
    { k: 'pulse', at: 21, title: 'Surging slabs', text: 'Their speed surges and eases. Tap in the slow part.' },
    { k: 'power', at: 25, title: 'Power orbs', text: 'Land a slab carrying an orb: Slow-mo, Auto-perfect or Widen.' },
    { k: 'wind', at: 29, title: 'Wind', text: 'Gusts speed slabs one way and slow them the other.' },
    { k: 'crumble', at: 33, title: 'Crumbling slabs', text: 'Cracked slabs lose their edges unless you drop them perfectly.' },
    { k: 'heavy', at: 37, title: 'Heavy slabs', text: 'Iron slabs are slow and tall. Each one counts as two floors.' },
    { k: 'drone', at: 42, title: 'Scanner drones', text: 'Never drop while a drone\'s beam is on the tower.' },
    { k: 'breath', at: 48, title: 'Stretchy slabs', text: 'They stretch and shrink as they move. Drop at full size.' },
    { k: 'blink', at: 55, title: 'Blink slabs', text: 'They fade out of sight. Feel the rhythm.' },
    { k: 'fickle', at: 63, title: 'Fickle slabs', text: 'They turn back early, never at the same spot twice.' },
    { k: 'twin', at: 78, title: 'Twin drones', text: 'Two drones sweep the tower at different speeds.' },
  ];
  const TIERS = [
    { name: 'Easy', from: 1, to: 25 },
    { name: 'Medium', from: 26, to: 50 },
    { name: 'Hard', from: 51, to: 75 },
    { name: 'Expert', from: 76, to: 100 },
  ];
  const BOSSES = ['Cloud Gate', 'Gale Spire', 'Frost Crown', 'Ember Peak', 'Drone Nest', 'Mirage Mast', 'Storm Needle', 'Jitter Tower', 'Sky Fortress', 'The Summit'];
  const tierOf = (n) => TIERS.find((t) => n >= t.from && n <= t.to) || TIERS[3];
  const featureAt = (k) => FEATURES.find((f) => f.k === k).at;

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = (v, p = 100) => Math.round(v * p) / p;

  /* how forgiving a perfect drop is, in world units, at difficulty d */
  const tolerance = (d) => round(0.15 - 0.05 * d, 1000);
  const baseSize = (d) => round(3.2 - 0.5 * d);

  /* one floor. d: difficulty 0..1, n: feature level (which mechanics are unlocked), i: floor index, ramp: 0..1 up the
     level, force: a feature to include (an intro level shows its new mechanic) */
  const MAX_SPEED = 5.6;
  function floorSpec(r, d, n, i, ramp, boss, force, base, tol) {
    const has = (k) => featureAt(k) <= n;
    const axis = i % 2 === 0 ? 'x' : 'z';
    const f = {
      axis, side: r() < 0.5 ? -1 : 1, kind: 'plain', h: 1,
      speed: round((2.2 + d * 2.0 + (boss ? 0.2 : 0)) * (0.92 + r() * 0.16) * (1 + 0.15 * ramp)),
    };
    if (i < 2 && !force) return f; // a calm start
    const want = (k, p) => force === k || (has(k) && !force && r() < p);
    // the slab's kind
    const kinds = [];
    if (want('rush', 0.08 + 0.08 * d)) kinds.push('rush');
    if (want('golden', 0.05)) kinds.push('golden');
    if (want('ice', 0.08 + 0.07 * d)) kinds.push('ice');
    if (want('crumble', 0.07 + 0.08 * d)) kinds.push('crumble');
    if (want('heavy', 0.06)) kinds.push('heavy');
    if (kinds.length) f.kind = force && kinds.includes(force) ? force : kinds[Math.floor(r() * kinds.length)];
    if (f.kind === 'rush') f.speed = round(Math.min(MAX_SPEED, f.speed * 1.35));
    if (f.kind === 'heavy') { f.h = 2; f.speed = round(f.speed * 0.78); }
    if (f.kind === 'ice') f.ice = round(0.28 + 0.16 * d + r() * 0.06);
    // modifiers, a few at a time
    let room = 1 + Math.floor(d * 2.4) + (boss ? 1 : 0);
    const mod = (k, p) => {
      if (force === k) return true;
      if (room <= 0 || force || !has(k) || r() >= p) return false;
      room--; return true;
    };
    if ((force === 'diag' || (has('diag') && !force && r() < 0.1 + 0.12 * d)) && f.kind !== 'heavy') f.axis = 'd';
    if (f.kind !== 'rush' && mod('pulse', 0.1 + 0.08 * d)) f.pulse = round(0.35 + 0.2 * d);
    if (f.kind !== 'rush' && mod('wind', 0.1 + 0.08 * d)) f.wind = round((r() < 0.5 ? -1 : 1) * (0.22 + 0.2 * d));
    if (mod('breath', 0.08 + 0.06 * d)) f.breath = round(2.0 + 1.2 * d);
    if (mod('blink', 0.08 + 0.06 * d)) f.blink = round(2.2 + 1.2 * d);
    if (!f.breath && mod('fickle', 0.08 + 0.08 * d)) f.fickle = 1 + Math.floor(r() * 1e6);
    if (f.axis !== 'd') {
      const twin = force === 'twin' || (!force && has('twin') && r() < 0.35);
      if (mod('drone', 0.08 + 0.08 * d) || force === 'twin') {
        f.drones = [{ w: round(0.8 + 0.5 * d + r() * 0.2), ph: round(r() * 6.28) }];
        if (twin) f.drones.push({ w: round(1.25 + 0.5 * d + r() * 0.2), ph: round(r() * 6.28) });
      }
    }
    // pickups
    if (f.kind !== 'golden' && (force === 'gem' || (!force && has('gem') && r() < 0.22))) {
      const s = (r() < 0.5 ? -1 : 1) * round(0.2 + r() * 0.2);
      f.gem = f.axis === 'x' ? [s, 0] : f.axis === 'z' ? [0, s] : [s, -s];
    } else if (force === 'power' || (!force && has('power') && r() < 0.06)) {
      f.power = ['slow', 'auto', 'widen'][Math.floor(r() * 3)];
    }
    f.speed = Math.min(MAX_SPEED, f.speed);
    repair(f, base, tol, force);
    return f;
  }

  /* is there a fair perfect drop? Runs the real motion for up to 25 s looking for a moment when the slab lands centred,
     at full length, slowly enough to hit (at least WINDOW seconds inside the perfect zone) and with no drone beam on
     the tower. strict: a slightly tighter zone, so the generator keeps a margin over the checker. */
  const WINDOW = 0.034;
  function fair(f, base, tol, strict) {
    const half = base / 2, zone = tol * (strict ? 0.45 : 0.5), dt = 1 / 480;
    const st = startMotion(f, f.axis === 'd' ? half * Math.SQRT2 : half);
    for (let t = 0; t < 25; t += dt) {
      const sp = step(st, f, dt);
      const land = st.u + (f.ice ? f.ice * st.dir : 0);
      if (Math.abs(f.axis === 'd' ? land / Math.SQRT2 : land) > zone) continue;
      if (stretch(f, st) < 0.95 || droneOn(f, st.t, half)) continue;
      if ((2 * tol) / (f.axis === 'd' ? sp / Math.SQRT2 : sp) < WINDOW) continue;
      return true;
    }
    return false;
  }
  /* take modifiers off (never the one a level is introducing) until the floor is fair, then slow it down */
  function repair(f, base, tol, force) {
    const keep = force === 'twin' ? 'drone' : force;
    for (const k of ['fickle', 'breath', 'wind', 'pulse', 'drone']) {
      if (fair(f, base, tol, true)) return;
      if (k === keep) continue;
      if (k === 'drone') delete f.drones; else delete f[k];
    }
    for (let i = 0; i < 12 && !fair(f, base, tol, true); i++) {
      if (f.drones) for (const dr of f.drones) dr.ph = round((dr.ph + 0.9) % 6.28);
      else f.speed = round(f.speed * 0.92);
    }
  }

  /* does floor f show feature k? (the checker and intro forcing use this) */
  const shows = {
    gem: (f) => !!f.gem, rush: (f) => f.kind === 'rush', diag: (f) => f.axis === 'd', golden: (f) => f.kind === 'golden',
    ice: (f) => f.kind === 'ice', pulse: (f) => !!f.pulse, power: (f) => !!f.power, wind: (f) => !!f.wind,
    crumble: (f) => f.kind === 'crumble', heavy: (f) => f.kind === 'heavy', drone: (f) => !!f.drones, breath: (f) => !!f.breath,
    blink: (f) => !!f.blink, fickle: (f) => !!f.fickle, twin: (f) => !!f.drones && f.drones.length > 1,
  };

  function build(r, d, n, target, boss, intro, base, tol) {
    const floors = [];
    let height = 0, i = 0;
    const forced = intro && !intro.meta ? new Set([2, 5, 8].filter((k) => k < target - 1)) : new Set();
    while (height < target) {
      const len = Math.max(1, target - 1);
      const f = floorSpec(r, d, n, i, clamp(height / len, 0, 1), boss, forced.has(i) ? intro.k : null, base, tol);
      if (height + f.h > target && f.h > 1) { f.kind = 'plain'; f.h = 1; } // no heavy slab poking past the top
      floors.push(f);
      height += f.h; i++;
    }
    return floors;
  }

  function starsFor(floors) {
    const drops = floors.length;
    return [Math.max(2, Math.round(drops * 0.25)), Math.max(3, Math.round(drops * 0.5))];
  }

  /* level n (1..100) */
  function level(n) {
    const r = rng(n * 7919 + 104729);
    const d = clamp((n - 1) / (LEVELS - 1), 0, 1);
    const boss = n % 10 === 0;
    const target = 10 + Math.round(d * 30) + (boss ? 8 : 0);
    const intro = FEATURES.find((f) => f.at === n) || null;
    const base = baseSize(d), tol = tolerance(d);
    const floors = build(r, d, n, target, boss, intro, base, tol);
    return {
      n, d, target, floors, boss, bossName: boss ? BOSSES[n / 10 - 1] : null, tier: tierOf(n).name,
      base, tol, sky: Math.floor((n - 1) / 10) % 10, stars: starsFor(floors), intro,
    };
  }

  /* daily challenge: one tower a day for everybody, keyed by yyyymmdd */
  function daily(key) {
    const r = rng(key * 13 + 7);
    const d = round(0.4 + r() * 0.25);
    const target = 30;
    const base = baseSize(d * 0.6), tol = tolerance(d);
    const floors = build(r, d, 70, target, false, null, base, tol);
    return { n: 0, daily: key, d, target, floors, boss: false, tier: 'Daily', base, tol, sky: key % 10, stars: starsFor(floors), intro: null };
  }

  /* endless: floor i of a run seeded with seed; difficulty climbs with height */
  function endlessFloor(seed, i) {
    const r = rng(seed * 31 + i * 7349 + 11);
    const d = clamp(i / 150, 0, 1);
    const n = clamp(Math.floor(i * 0.7) + 2, 1, LEVELS);
    return floorSpec(r, d, n, i, 0, false, null, baseSize(0), tolerance(d));
  }
  const endlessTol = (i) => tolerance(clamp(i / 150, 0, 1));

  /* ---------- motion, shared by the game and the checker ---------- */
  /* a moving slab's state: u is its offset along its axis from the top block's centre, A the turn-back distance */
  function startMotion(f, half) {
    const A = half + MARGIN;
    return { u: -f.side * A, dir: f.side, t: 0, s: 0, A, lim: A, k: 0, slow: 1 };
  }
  /* the next turn-back point of a fickle slab (deterministic per floor) */
  const fickleLim = (f, st) => st.A * (0.42 + 0.58 * rng(f.fickle + st.k * 977)());
  function step(st, f, dt) {
    st.t += dt;
    let sp = f.speed * st.slow;
    if (f.pulse) sp *= 1 + f.pulse * Math.sin(st.t * 2.6);
    if (f.wind) sp *= 1 + f.wind * st.dir;
    st.u += sp * st.dir * dt;
    st.s += sp * dt;
    if (st.dir > 0 && st.u > st.lim) { st.u = 2 * st.lim - st.u; st.dir = -1; turn(st, f); }
    else if (st.dir < 0 && st.u < -st.lim) { st.u = -2 * st.lim - st.u; st.dir = 1; turn(st, f); }
    return sp;
  }
  function turn(st, f) {
    st.k++;
    st.lim = f.fickle ? fickleLim(f, st) : st.A;
  }
  /* length factor of a stretchy slab (1 = full length): it is full length on every other pass over the tower and
     shortest on the passes between, so the rhythm can be read */
  const stretch = (f, st) => (f.breath ? 0.6 + 0.4 * (0.5 + 0.5 * Math.cos((Math.PI / 2) * ((st.s - st.A) / st.A))) : 1);
  /* how visible a blink slab is (0..1) */
  const blinkAlpha = (f, t) => (f.blink ? clamp(0.35 + 1.4 * Math.cos(t * f.blink), 0, 1) : 1);
  /* drone j's offset across the tower, for a tower of half width half */
  const droneAt = (f, j, t, half) => (half + DRONE_MARGIN) * Math.sin(t * f.drones[j].w + f.drones[j].ph);
  const droneOn = (f, t, half) => !!f.drones && f.drones.some((_, j) => Math.abs(droneAt(f, j, t, half)) < half + DRONE_HIT);

  const api = {
    LEVELS, H, MARGIN, DRONE_HIT, FEATURES, TIERS, BOSSES, tierOf, level, daily, endlessFloor, endlessTol, baseSize, tolerance,
    shows, startMotion, step, stretch, blinkAlpha, droneAt, droneOn, rng,
  };
  root.ST = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
