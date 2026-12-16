/*
 * Crater Duel: the rules, the physics, the weapons and the bots, with no drawing in it. Used by the page, and by
 * scripts/check-crater-duel.mjs in Node.
 *
 * The field is W by H. The ground is a height map: top[x] is the y of the surface in column x, and everything below it is
 * solid. Angles are in degrees, 0 pointing right, 90 straight up and 180 pointing left. Power goes from 0 to 100.
 * A tank's y is where its tracks touch the ground.
 */
(function (root) {
  'use strict';
  const W = 960, H = 540, G = 420, VMAX = 620, WIND_K = 3.4, DT = 1 / 120;
  const TANK_R = 15, PIVOT = 13, BARREL = 27, MAX_HP = 150, FUEL = 100, FLOOR = 26;
  const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rad = (d) => (d * Math.PI) / 180;
  const lerp = (a, b, t) => a + (b - a) * t;

  /** Repeatable random numbers. */
  function seeded(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const gauss = (rng) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng());

  // ---------- the weapons ----------
  // kind: shell (flies and blasts), multi (several shells), split (bursts at the top), bounce, roll, burrow, airstrike,
  // seeker, jump (your own tank flies), heal, shield. blast: r damage radius, dmg damage in the middle, rx/ry the size of
  // the hole when it is not round, mound {r, h} dirt that is piled up, burn {r, dmg, turns}, leech share of damage healed.
  const WEAPONS = [
    { id: 'pebble', name: 'Pebble', blurb: 'A small, reliable shell. Never runs out.', ammo: Infinity, kind: 'shell', color: '#e6dfcb', blast: { r: 30, dmg: 20 }, cost: 0 },
    { id: 'boomer', name: 'Boomer', blurb: 'A big blast. You only get a few.', ammo: 4, kind: 'shell', color: '#ff7a45', blast: { r: 54, dmg: 38 }, cost: 3 },
    { id: 'twin', name: 'Twin Shot', blurb: 'Two shells, side by side.', ammo: 5, kind: 'multi', angles: [-2.4, 2.4], color: '#7fd1ff', blast: { r: 30, dmg: 20 }, cost: 2 },
    { id: 'trio', name: 'Trio Fan', blurb: 'Three shells in a wide fan.', ammo: 4, kind: 'multi', angles: [-7, 0, 7], color: '#8ae88a', blast: { r: 28, dmg: 19 }, cost: 3 },
    { id: 'scatter', name: 'Scatter Pod', blurb: 'Bursts at the top into five bomblets.', ammo: 3, kind: 'split', parts: 5, color: '#ffd24a', blast: { r: 16, dmg: 6 }, child: { r: 27, dmg: 17 }, cost: 3 },
    { id: 'hopper', name: 'Hopper', blurb: 'Skips along the ground, then blows.', ammo: 4, kind: 'bounce', bounces: 2, color: '#c58bff', blast: { r: 38, dmg: 27 }, cost: 2 },
    { id: 'roller', name: 'Roller', blurb: 'Rolls downhill into valleys and tanks.', ammo: 3, kind: 'roll', color: '#ff9ecf', blast: { r: 42, dmg: 30 }, cost: 3 },
    { id: 'burrow', name: 'Burrower', blurb: 'Digs in, then blasts a deep hole.', ammo: 3, kind: 'burrow', color: '#c19462', blast: { r: 52, dmg: 30 }, cost: 3 },
    { id: 'mud', name: 'Mud Pie', blurb: 'Piles up dirt. Bury your rival.', ammo: 4, kind: 'shell', color: '#8a5a34', blast: { r: 0, dmg: 0, mound: { r: 46, h: 38 } }, cost: 1 },
    { id: 'hill', name: 'Hill Dropper', blurb: 'A huge heap of dirt.', ammo: 2, kind: 'shell', color: '#7fa13f', blast: { r: 0, dmg: 0, mound: { r: 82, h: 72 } }, cost: 2 },
    { id: 'flame', name: 'Flame Pot', blurb: 'Sets the ground on fire for 3 turns.', ammo: 3, kind: 'shell', color: '#ff5a2a', blast: { r: 30, dmg: 10, burn: { r: 54, dmg: 7, turns: 3 } }, cost: 3 },
    { id: 'sniper', name: 'Sniper', blurb: 'Fast and flat. Small blast, big hit.', ammo: 3, kind: 'shell', speed: 1.65, grav: 0.3, wind: 0.25, color: '#eef0fa', blast: { r: 16, dmg: 42 }, cost: 3 },
    { id: 'skyfall', name: 'Skyfall', blurb: 'A flare calls down five bombs.', ammo: 2, kind: 'airstrike', bombs: 5, color: '#ff4a6a', blast: { r: 0, dmg: 0, dig: false }, bomb: { r: 31, dmg: 22 }, cost: 4 },
    { id: 'seeker', name: 'Seeker', blurb: 'Curves towards its target on the way down.', ammo: 2, kind: 'seeker', color: '#52f0d0', blast: { r: 34, dmg: 28 }, cost: 4 },
    { id: 'colossus', name: 'Colossus', blurb: 'The biggest bang there is. One only.', ammo: 1, kind: 'shell', color: '#ff2d2d', blast: { r: 88, dmg: 62 }, cost: 8 },
    { id: 'leech', name: 'Leech', blurb: 'Heals you for half the damage it does.', ammo: 3, kind: 'shell', color: '#e0409b', blast: { r: 32, dmg: 22, leech: 0.5 }, cost: 3 },
    { id: 'ditch', name: 'Ditch Digger', blurb: 'A wide trench. Drops whoever stands on it.', ammo: 3, kind: 'shell', color: '#a3a3ff', blast: { r: 44, dmg: 12, rx: 104, ry: 26 }, cost: 2 },
    { id: 'jets', name: 'Jump Jets', blurb: 'Your tank flies along the aimed arc.', ammo: 2, kind: 'jump', color: '#ffcf5a', blast: null, cost: 2 },
    { id: 'patch', name: 'Repair Kit', blurb: 'Heals 40. Uses up your turn.', ammo: 2, kind: 'heal', amount: 40, color: '#58e08a', blast: null, cost: 2 },
    { id: 'shield', name: 'Force Field', blurb: 'Soaks up the next 50 damage.', ammo: 2, kind: 'shield', amount: 50, color: '#5ab4ff', blast: null, cost: 2 },
  ];
  const BY_ID = {};
  WEAPONS.forEach((w, i) => { w.index = i; BY_ID[w.id] = w; });
  const ATTACKS = ['pebble', 'boomer', 'twin', 'trio', 'scatter', 'hopper', 'flame', 'sniper', 'leech', 'roller', 'burrow', 'seeker', 'skyfall', 'colossus', 'ditch', 'mud', 'hill'];

  // ---------- the ground ----------
  const STYLES = ['rolling', 'peaks', 'valley', 'plateau', 'dunes'];
  function genTerrain(rng, style) {
    if (style === 'random' || !STYLES.includes(style)) style = STYLES[Math.floor(rng() * STYLES.length)];
    const top = new Float32Array(W), base = H * 0.64;
    const ph = [rng() * 6.28, rng() * 6.28, rng() * 6.28, rng() * 6.28];
    const peak = 0.36 + rng() * 0.28, steps = Array.from({ length: 7 }, () => (rng() - 0.5) * 190);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      let y = base;
      if (style === 'rolling') y += 34 * Math.sin(u * 6.28 * 1.3 + ph[0]) + 18 * Math.sin(u * 6.28 * 3.1 + ph[1]) + 8 * Math.sin(u * 6.28 * 7 + ph[2]);
      else if (style === 'peaks') {
        y += 8 * Math.sin(u * 6.28 * 4 + ph[0]) + 16 * Math.sin(u * 6.28 * 2 + ph[1]);
        y -= 190 * Math.max(0, 1 - Math.abs(u - peak) / 0.16) ** 1.4;
        y -= 70 * Math.max(0, 1 - Math.abs(u - (1 - peak)) / 0.11);
      } else if (style === 'valley') {
        y += -118 * Math.pow(Math.abs(2 * u - 1), 1.6) + 62 + 14 * Math.sin(u * 6.28 * 3 + ph[0]) + 7 * Math.sin(u * 6.28 * 9 + ph[1]);
      } else if (style === 'plateau') {
        const k = u * 6, i = Math.min(5, Math.floor(k)), f = k - i, s = f * f * (3 - 2 * f);
        y += lerp(steps[i], steps[i + 1], s) + 6 * Math.sin(u * 6.28 * 8 + ph[0]);
      } else y += 24 * Math.sin(u * 6.28 * 2.6 + ph[0]) + 24 * Math.sin(u * 6.28 * 5.3 + ph[1]) + 10 * Math.sin(u * 6.28 * 11 + ph[2]);
      top[x] = clamp(y, H * 0.3, H - 70);
    }
    smooth(top, 3, 4);
    return { top, style };
  }
  /** Blurs the ground a little. */
  function smooth(top, passes, reach) {
    const tmp = new Float32Array(W);
    for (let p = 0; p < passes; p++) {
      for (let x = 0; x < W; x++) {
        let s = 0, n = 0;
        for (let k = -reach; k <= reach; k++) { const c = x + k; if (c >= 0 && c < W) { s += top[c]; n++; } }
        tmp[x] = s / n;
      }
      top.set(tmp);
    }
  }
  /** A level patch for a tank to start on. */
  function flatten(top, cx, half) {
    let s = 0, n = 0;
    for (let x = cx - half; x <= cx + half; x++) { s += top[x]; n++; }
    const level = s / n, blend = 26;
    for (let x = cx - half - blend; x <= cx + half + blend; x++) {
      if (x < 0 || x >= W) continue;
      const d = Math.max(0, Math.abs(x - cx) - half), k = clamp(d / blend, 0, 1), e = k * k * (3 - 2 * k);
      top[x] = lerp(level, top[x], e);
    }
  }

  /** Takes a round-shaped or flat bite out of the ground. */
  function carve(world, cx, cy, rx, ry) {
    const top = world.top, a = Math.max(0, Math.floor(cx - rx)), b = Math.min(W - 1, Math.ceil(cx + rx));
    for (let x = a; x <= b; x++) {
      const u = (x - cx) / rx, d = ry * Math.sqrt(Math.max(0, 1 - u * u));
      if (cy - d <= top[x] && top[x] < cy + d) top[x] = Math.min(H - FLOOR, cy + d);
    }
  }
  /** Piles dirt on the ground. */
  function mound(world, cx, r, h) {
    const top = world.top, a = Math.max(0, Math.floor(cx - r)), b = Math.min(W - 1, Math.ceil(cx + r));
    for (let x = a; x <= b; x++) {
      const u = (x - cx) / r;
      top[x] = Math.max(60, top[x] - h * Math.sqrt(Math.max(0, 1 - u * u)));
    }
  }
  const groundAt = (world, x) => world.top[clamp(Math.round(x), 0, W - 1)];
  /** A tank is buried when dirt stands higher than its barrel's root. */
  const isBuried = (world, t) => t.y - groundAt(world, t.x) > 10;

  // ---------- tanks and rounds ----------
  function newTank(i, x, top) {
    return { i, x, y: top[x], hp: MAX_HP, angle: i ? 125 : 55, power: 55, weapon: 0, ammo: WEAPONS.map((w) => w.ammo), fuel: FUEL, shield: 0, burn: null, alive: true, vy: 0, fall: false, y0: 0, dummy: false };
  }
  /**
   * A fresh round. opts: { rng, style, windMax (0 for none), practice }.
   */
  function newRound(opts = {}) {
    const rng = opts.rng || Math.random;
    const { top, style } = genTerrain(rng, opts.style || 'random');
    const x0 = Math.round(W * (0.09 + rng() * 0.08)), x1 = Math.round(W * (0.83 + rng() * 0.08));
    flatten(top, x0, 24);
    flatten(top, x1, 24);
    const tanks = [newTank(0, x0, top), newTank(1, x1, top)];
    if (opts.practice) { tanks[1].dummy = true; tanks[0].ammo = WEAPONS.map(() => Infinity); }
    const windMax = opts.windMax || 0;
    return { W, H, top, style, tanks, windMax, wind: windMax ? Math.round((rng() * 2 - 1) * windMax) : 0, turn: 0, practice: !!opts.practice, shots: 0 };
  }
  const alive = (world) => world.tanks.filter((t) => t.alive);
  /** 0 or 1 when somebody has won the round, -1 for a draw (both are down), null while it goes on. */
  function roundWinner(world) {
    const a = world.tanks.map((t) => t.alive);
    if (a[0] && a[1]) return null;
    if (!a[0] && !a[1]) return -1;
    return a[0] ? 0 : 1;
  }
  /** Start of a turn: burns hurt, the wind shifts and the tank gets its fuel. Returns what happened for the screen. */
  function beginTurn(world, i, rng = Math.random) {
    const t = world.tanks[i], out = { burn: 0 };
    if (t.burn && t.burn.turns > 0 && t.alive) {
      t.hp = Math.max(0, t.hp - t.burn.dmg);
      out.burn = t.burn.dmg;
      t.burn.turns--;
      if (!t.burn.turns) t.burn = null;
      if (t.hp <= 0) t.alive = false;
    }
    if (world.windMax) world.wind = clamp(world.wind + Math.round((rng() * 2 - 1) * Math.max(2, world.windMax * 0.4)), -world.windMax, world.windMax);
    t.fuel = FUEL;
    world.turn = i;
    return out;
  }

  /** One pixel of walking. Returns the fuel it costs, or 0 when something is in the way. */
  function move(world, t, dir) {
    const nx = t.x + dir;
    if (nx < 20 || nx > W - 20 || t.fall || isBuried(world, t)) return 0;
    const other = world.tanks[1 - t.i];
    if (other.alive && Math.abs(nx - other.x) < 34 && Math.abs(nx - other.x) < Math.abs(t.x - other.x)) return 0;
    const gy = groundAt(world, nx), rise = t.y - gy;
    if (rise > 5) return 0;
    t.x = nx;
    if (gy - t.y <= 6) t.y = gy;
    return 1 + Math.abs(rise) * 0.4;
  }
  /** Where a tank would stand after walking up to px pixels towards dir, within its fuel. */
  function walkTo(world, t, dir, px) {
    const c = { x: t.x, y: t.y, i: t.i, fall: false, fuel: t.fuel };
    let left = t.fuel;
    const w = Object.assign({}, world, { tanks: world.tanks.map((o) => (o.i === t.i ? c : o)) });
    for (let k = 0; k < px; k++) {
      const used = move(w, c, dir);
      if (!used || used > left) break;
      left -= used;
    }
    return { x: c.x, y: c.y, used: t.fuel - left };
  }

  // ---------- shots in the air ----------
  function newSim(world, { dry = false, wind = null, first = false } = {}) {
    return { world, dry, first, wind: wind === null ? world.wind : wind, time: 0, projectiles: [], pending: [], events: [], booms: [], done: false };
  }
  const barrelTip = (t, angle) => {
    const a = rad(angle);
    return [t.x + Math.cos(a) * BARREL, t.y - PIVOT - Math.sin(a) * BARREL];
  };
  function spawn(sim, w, x, y, vx, vy, owner, extra) {
    const p = Object.assign({ w, x, y, vx, vy, owner, t: 0, mode: 'fly', bounces: w.bounces || 0, spec: w.blast, px: x, py: y }, extra);
    sim.projectiles.push(p);
    return p;
  }
  /** Fires a weapon from tank ti. Returns false when it can't (no ammo). */
  function fire(sim, ti, wid, angle, power) {
    const world = sim.world, t = world.tanks[ti], w = BY_ID[wid];
    if (!w) return false;
    angle = clamp(angle, 0, 180);
    power = clamp(power, 3, 100);
    if (!sim.dry) {
      if (!(t.ammo[w.index] > 0)) return false;
      if (t.ammo[w.index] !== Infinity) t.ammo[w.index]--;
      t.angle = angle; t.power = power; t.weapon = w.index;
      world.shots++;
    }
    const [tx, ty] = barrelTip(t, angle);
    sim.events.push({ type: 'fire', tank: ti, w, x: tx, y: ty, angle, power });
    const speed = (power / 100) * VMAX * (w.speed || 1);
    const shoot = (deg, extra) => {
      const a = rad(deg), [x, y] = barrelTip(t, deg);
      return spawn(sim, w, x, y, Math.cos(a) * speed, -Math.sin(a) * speed, ti, extra);
    };
    switch (w.kind) {
      case 'heal':
        if (!sim.dry) { t.hp = Math.min(MAX_HP, t.hp + w.amount); sim.events.push({ type: 'heal', tank: ti, amount: w.amount }); }
        break;
      case 'shield':
        if (!sim.dry) { t.shield = Math.min(100, t.shield + w.amount); sim.events.push({ type: 'shield-up', tank: ti }); }
        break;
      case 'multi': w.angles.forEach((o) => shoot(angle + o)); break;
      case 'jump': if (!sim.dry) { t.flying = true; shoot(angle); } break;
      case 'seeker': shoot(angle, { target: 1 - ti }); break;
      default: shoot(angle);
    }
    return true;
  }

  /** Hurts and digs. Returns what the blast did to each tank. */
  function explode(sim, owner, spec, x, y, w) {
    const world = sim.world, hits = [];
    const boom = { x, y, spec, owner, w, hits };
    if (spec.dmg > 0) {
      let dealt = 0;
      for (const t of world.tanks) {
        if (!t.alive) continue;
        const dist = Math.hypot(t.x - x, t.y - 10 - y), f = clamp(1 - Math.max(0, dist - 12) / (spec.r + 8), 0, 1);
        let dmg = Math.round(spec.dmg * f);
        if (dmg <= 0) continue;
        let soaked = 0;
        if (!sim.dry && t.shield > 0) { soaked = Math.min(t.shield, dmg); t.shield -= soaked; dmg -= soaked; }
        hits.push({ tank: t.i, dmg, soaked });
        if (t.i !== owner) dealt += dmg;
        if (!sim.dry) {
          t.hp = Math.max(0, t.hp - dmg);
          if (t.hp <= 0) { t.alive = false; sim.events.push({ type: 'ko', tank: t.i }); }
        }
      }
      if (spec.leech && !sim.dry && dealt) {
        const me = world.tanks[owner], gain = Math.round(dealt * spec.leech);
        if (me.alive && gain) { me.hp = Math.min(MAX_HP, me.hp + gain); sim.events.push({ type: 'heal', tank: owner, amount: gain }); }
      }
    }
    if (spec.burn) {
      for (const t of world.tanks) {
        if (t.alive && Math.hypot(t.x - x, t.y - 10 - y) <= spec.burn.r) {
          boom.burned = (boom.burned || []).concat(t.i);
          if (!sim.dry) t.burn = { turns: spec.burn.turns, dmg: spec.burn.dmg };
        }
      }
    }
    if (!sim.dry) {
      if (spec.mound) mound(world, x, spec.mound.r, spec.mound.h);
      else if (spec.dig !== false && spec.r > 0) carve(world, x, y, spec.rx || spec.r, spec.ry || spec.r);
    }
    sim.booms.push(boom);
    sim.events.push({ type: 'boom', x, y, spec, hits, w });
    if (sim.first) sim.projectiles.length = 0;
  }

  function slopeAt(world, x) {
    const a = groundAt(world, x - 4), b = groundAt(world, x + 4);
    return (b - a) / 8;
  }
  /** What a shell does when it touches something. Returns true when it carries on. */
  function impact(sim, p, by) {
    const w = p.w, world = sim.world;
    switch (w.kind) {
      case 'bounce':
        if (by === 'ground' && p.bounces > 0) {
          const sl = slopeAt(world, p.x), len = Math.hypot(sl, 1), nx = sl / len, ny = -1 / len;
          const vn = p.vx * nx + p.vy * ny;
          if (vn < 0) {
            // keep half of the push back from the ground, and 80% of the speed along it
            const tx = p.vx - vn * nx, ty = p.vy - vn * ny;
            p.vx = tx * 0.8 - vn * 0.5 * nx; p.vy = ty * 0.8 - vn * 0.5 * ny;
          }
          p.y = groundAt(world, p.x) - 2;
          p.bounces--;
          sim.events.push({ type: 'bounce', x: p.x, y: p.y });
          return true;
        }
        break;
      case 'roll':
        if (by === 'ground') {
          p.mode = 'roll';
          p.rv = clamp(p.vx * 0.55, -240, 240);
          if (Math.abs(p.rv) < 30) p.rv = (p.vx < 0 ? -1 : 1) * 30;
          p.rt = 0;
          p.y = groundAt(world, p.x) - 4;
          sim.events.push({ type: 'land', x: p.x, y: p.y });
          return true;
        }
        break;
      case 'burrow':
        if (by === 'ground') {
          p.mode = 'dig'; p.dd = 0; p.dir = p.vx < 0 ? -0.22 : 0.22;
          sim.events.push({ type: 'land', x: p.x, y: p.y });
          return true;
        }
        break;
      case 'airstrike': {
        if (p.bomb) break; // a falling bomb just blasts
        explode(sim, p.owner, w.blast, p.x, p.y, w);
        const n = w.bombs;
        for (let k = 0; k < n; k++) {
          const bx = clamp(p.x + (k - (n - 1) / 2) * 42, 8, W - 8);
          sim.pending.push({ at: sim.time + 0.45 + k * 0.13, x: bx, w, owner: p.owner });
        }
        sim.events.push({ type: 'flare', x: p.x, y: p.y });
        return false;
      }
      case 'jump': {
        const t = world.tanks[p.owner];
        t.x = clamp(p.x, 20, W - 20);
        t.y = groundAt(world, t.x);
        t.flying = false; t.vy = 0; t.fall = false;
        sim.events.push({ type: 'land', x: t.x, y: t.y, tank: p.owner });
        return false;
      }
      default:
    }
    explode(sim, p.owner, p.spec, p.x, p.y, w);
    return false;
  }

  /** Moves one projectile by dt. Returns false when it is gone. */
  function advance(sim, p, dt) {
    const world = sim.world, w = p.w;
    p.t += dt;
    if (p.mode === 'roll') {
      p.rv += slopeAt(world, p.x) * 520 * dt;
      p.rv -= p.rv * 0.9 * dt;
      p.x += p.rv * dt;
      p.rt += dt;
      p.y = groundAt(world, p.x) - 4;
      if (p.x < 8 || p.x > W - 8 || p.rt > 3.2 || (p.rt > 0.7 && Math.abs(p.rv) < 12)) { explode(sim, p.owner, p.spec, p.x, p.y, w); return false; }
      for (const t of world.tanks) {
        if (t.alive && !(t.i === p.owner && p.rt < 0.5) && Math.hypot(p.x - t.x, p.y - (t.y - 10)) < TANK_R + 3) { explode(sim, p.owner, p.spec, p.x, p.y, w); return false; }
      }
      if (!sim.dry && sim.events.length < 400 && Math.random() < 0.25) sim.events.push({ type: 'dust', x: p.x, y: p.y });
      return true;
    }
    if (p.mode === 'dig') {
      const step = 160 * dt;
      p.dd += step;
      p.y += step;
      p.x += p.dir * step;
      for (const t of world.tanks) {
        if (t.alive && !(t.i === p.owner && p.t < 0.4) && Math.hypot(p.x - t.x, p.y - (t.y - 10)) < TANK_R + 2) { explode(sim, p.owner, p.spec, p.x, p.y, w); return false; }
      }
      if (p.dd >= 34 || p.x < 4 || p.x > W - 4 || p.y > H - FLOOR) { explode(sim, p.owner, p.spec, p.x, Math.min(p.y, H - FLOOR - 4), w); return false; }
      return true;
    }
    // in the air
    const before = p.vy;
    p.vx += sim.wind * WIND_K * (w.wind === undefined ? 1 : w.wind) * dt;
    p.vy += G * (w.grav === undefined ? 1 : w.grav) * dt;
    if (w.kind === 'seeker' && p.t > 0.45 && p.vy > -60) {
      const f = world.tanks[p.target];
      if (f && f.alive) {
        const sp = Math.hypot(p.vx, p.vy) || 1, want = Math.atan2(f.y - 10 - p.y, f.x - p.x), cur = Math.atan2(p.vy, p.vx);
        let d = want - cur;
        while (d > Math.PI) d -= 2 * Math.PI;
        while (d < -Math.PI) d += 2 * Math.PI;
        const turn = clamp(d, -1.25 * dt, 1.25 * dt);
        p.vx = Math.cos(cur + turn) * sp; p.vy = Math.sin(cur + turn) * sp;
        p.vy -= G * dt * 0.55; // it holds itself up while it steers
      }
    }
    const dx = p.vx * dt, dy = p.vy * dt, n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2.5));
    for (let i = 0; i < n; i++) {
      p.x += dx / n; p.y += dy / n;
      if (p.x < -40 || p.x > W + 40 || p.y > H + 60) { sim.events.push({ type: 'lost', x: p.x, y: p.y, w }); return false; }
      const flying = w.kind === 'jump';
      if (flying && p.t < 0.25) continue;
      const ix = Math.floor(p.x);
      if (ix >= 0 && ix < W && p.y >= world.top[ix]) {
        if (!impact(sim, p, 'ground')) return false;
        if (p.mode !== 'fly') return true;
        continue;
      }
      if (flying) continue;
      for (const t of world.tanks) {
        if (!t.alive || (t.i === p.owner && p.t < 0.3)) continue;
        if (Math.hypot(p.x - t.x, p.y - (t.y - 10)) < TANK_R) {
          if (w.kind === 'bounce' || w.kind === 'roll' || w.kind === 'burrow') { explode(sim, p.owner, p.spec, p.x, p.y, w); return false; }
          if (!impact(sim, p, 'tank')) return false;
          break;
        }
      }
    }
    if (w.kind === 'split' && !p.child && before < 0 && p.vy >= 0 && p.mode === 'fly') {
      const k = w.parts;
      for (let j = 0; j < k; j++) spawn(sim, w, p.x, p.y, p.vx * 0.6 + (j - (k - 1) / 2) * 62, p.vy - 20 - Math.abs(j - (k - 1) / 2) * 6, p.owner, { spec: w.child, t: 0.4, child: true });
      sim.events.push({ type: 'split', x: p.x, y: p.y });
      return false;
    }
    if (!sim.dry) { p.tr = p.tr || []; if ((p.tick = (p.tick || 0) + 1) % 3 === 0) { p.tr.push(p.x, p.y); if (p.tr.length > 44) p.tr.splice(0, 2); } }
    return true;
  }
  /** Tanks drop when the ground goes away beneath them, and rise onto a thin layer of dirt. */
  function settle(sim, t, dt) {
    if (!t.alive || t.flying) return;
    const world = sim.world, gy = groundAt(world, t.x);
    if (t.fall) {
      t.vy += G * dt; t.y += t.vy * dt;
      if (t.y >= gy) {
        const far = t.y - t.y0;
        t.y = gy; t.vy = 0; t.fall = false;
        if (!sim.dry) {
          const dmg = far > 50 ? Math.min(25, Math.round((far - 50) * 0.35)) : 0;
          sim.events.push({ type: 'thud', tank: t.i, x: t.x, y: t.y, dmg });
          if (dmg) {
            t.hp = Math.max(0, t.hp - dmg);
            if (t.hp <= 0) { t.alive = false; sim.events.push({ type: 'ko', tank: t.i }); }
          }
        }
      }
    } else if (t.y < gy - 1.5) { t.fall = true; t.vy = 0; t.y0 = t.y; } else if (t.y > gy + 0.5 && t.y - gy <= 10) t.y = gy;
  }
  const active = (sim) => sim.projectiles.length > 0 || sim.pending.length > 0 || sim.world.tanks.some((t) => t.alive && (t.fall || t.flying));
  /** One fixed step of everything that is flying, falling or waiting. */
  function step(sim, dt = DT) {
    sim.time += dt;
    for (let i = sim.pending.length - 1; i >= 0; i--) {
      const d = sim.pending[i];
      if (sim.time >= d.at) {
        sim.pending.splice(i, 1);
        spawn(sim, d.w, d.x, -30, 0, 60, d.owner, { spec: d.w.bomb, bomb: true, t: 1 });
        sim.events.push({ type: 'drop', x: d.x });
      }
    }
    for (const p of sim.projectiles.slice()) {
      if (!advance(sim, p, dt)) sim.projectiles.splice(sim.projectiles.indexOf(p), 1);
    }
    if (!sim.dry) for (const t of sim.world.tanks) settle(sim, t, dt);
  }

  // ---------- looking ahead (used by the bots) ----------
  /** The blasts a shot would cause, without touching the world. tank is where the shooter would stand. */
  function trace(world, ti, tank, wid, angle, power, { wind = null, first = false, dt = DT } = {}) {
    const w2 = tank ? Object.assign({}, world, { tanks: world.tanks.map((t) => (t.i === ti ? tank : t)) }) : world;
    const sim = newSim(w2, { dry: true, wind: wind === null ? world.wind : wind, first });
    fire(sim, ti, wid, angle, power);
    let n = 0;
    while ((sim.projectiles.length || sim.pending.length) && n++ < 1100) step(sim, dt);
    return sim.booms;
  }

  // ---------- the bots ----------
  const PROFILES = {
    easy: { sigA: 7, sigP: 11, wind: 0, smart: 0.1, moves: 0, spots: 1, weapons: 4, utility: 0, think: 1100 },
    medium: { sigA: 3.5, sigP: 6, wind: 0.6, smart: 0.55, moves: 0.25, spots: 3, weapons: 9, utility: 0.25, think: 1000 },
    hard: { sigA: 1.7, sigP: 3.2, wind: 1, smart: 0.9, moves: 0.6, spots: 3, weapons: 14, utility: 0.7, think: 900 },
    elite: { sigA: 0.6, sigP: 1.3, wind: 1, smart: 1, moves: 1, spots: 5, weapons: 17, utility: 1, think: 800 },
  };
  /** The settings a bot plays with. Adaptive moves between Easy and Elite as its skill (0 to 1) changes. */
  function profileFor(level, skill = 0.4) {
    if (level !== 'adaptive') return PROFILES[level] || PROFILES.medium;
    const s = clamp(skill, 0, 1), E = PROFILES.easy, T = PROFILES.elite;
    return {
      sigA: E.sigA * Math.pow(T.sigA / E.sigA, s), sigP: E.sigP * Math.pow(T.sigP / E.sigP, s),
      wind: s, smart: lerp(E.smart, 1, s), moves: s, spots: Math.round(lerp(1, 5, s)), weapons: Math.round(lerp(4, 17, s)),
      utility: s, think: 1000,
    };
  }
  /** The name for a skill value, for the screen. */
  const skillName = (s) => (s < 0.25 ? 'Easy' : s < 0.5 ? 'Medium' : s < 0.75 ? 'Hard' : 'Elite');
  /** Adaptive skill after a round: it learns from who won, and by how much. */
  function adapt(skill, { botWon, margin = 0 }) {
    return clamp(skill + (botWon ? -0.07 : 0.08) + (botWon ? -1 : 1) * clamp(margin, 0, 1) * 0.05, 0.04, 0.98);
  }
  /** Small push during a round: the bot eases up when far ahead and tries harder when behind. */
  function drift(skill, botHp, foeHp) {
    return clamp(skill + clamp((botHp - foeHp) / MAX_HP, -1, 1) * -0.025, 0.04, 0.98);
  }

  /** How good a set of blasts is for the shooter. */
  function worth(world, me, booms, w, used) {
    const foe = world.tanks[1 - me], self = world.tanks[me];
    let gain = 0, loss = 0, extra = 0;
    for (const b of booms) {
      for (const h of b.hits) {
        if (h.tank === me) loss += h.dmg; else gain += h.dmg;
      }
      if (b.spec.leech) extra += gain * b.spec.leech * 0.8;
      if (b.burned) extra += (b.burned.includes(1 - me) ? b.spec.burn.dmg * b.spec.burn.turns * 0.85 : 0) - (b.burned.includes(me) ? b.spec.burn.dmg * b.spec.burn.turns : 0);
      if (b.spec.mound) {
        const mm = b.spec.mound, add = (x) => { const u = (x - b.x) / mm.r; return Math.abs(u) < 1 ? mm.h * Math.sqrt(1 - u * u) : 0; };
        if (add(foe.x) > 14) extra += 20;
        if (add(self.x) > 14) extra -= 40;
      }
    }
    let v = gain + extra - loss * 1.15 - w.cost * 0.8 - (used || 0) * 0.03;
    if (gain >= foe.hp) v += 70;
    if (loss >= self.hp) v -= 220;
    return v;
  }

  /** For one standing place, the landing point of every shot of a coarse grid, for the plain shell. */
  function landings(world, me, tank, wid, wind) {
    const foe = world.tanks[1 - me], lo = foe.x >= tank.x ? 8 : 26, hi = foe.x >= tank.x ? 154 : 172, out = [];
    for (let a = lo; a <= hi; a += 3) {
      for (let p = 12; p <= 100; p += 4) {
        const b = trace(world, me, tank, wid, a, p, { wind, first: true, dt: 1 / 60 })[0];
        if (b) out.push({ a, p, x: b.x, y: b.y });
      }
    }
    return out;
  }
  const NEEDS_SPREAD = new Set(['roll', 'bounce', 'burrow', 'split', 'multi', 'airstrike', 'seeker']);
  /** A rough best angle and power for one weapon from one place, picked among shots that land near the target. */
  function coarse(world, me, tank, w, wind, table) {
    const foe = world.tanks[1 - me], fx = foe.x, fy = foe.y - 10;
    const prox = (l) => Math.abs(l.x - fx) + 0.55 * Math.abs(l.y - fy);
    let cands;
    if (NEEDS_SPREAD.has(w.kind)) {
      const near = table.filter((l) => Math.abs(l.x - fx) < 150), step = Math.max(1, Math.floor(near.length / 14));
      cands = near.filter((_, i) => i % step === 0).concat(table.slice().sort((a, b) => prox(a) - prox(b)).slice(0, 4));
    } else cands = table.slice().sort((a, b) => prox(a) - prox(b)).slice(0, 5);
    let best = null;
    for (const c of cands) {
      const v = worth(world, me, trace(world, me, tank, w.id, c.a, c.p, { wind }), w, 0);
      if (!best || v > best.v) best = { a: c.a, p: c.p, v };
    }
    return best;
  }
  /** Hill-climbs from a rough shot to a precise one. */
  function refine(world, me, tank, w, wind, best, fine) {
    best = Object.assign({}, best);
    const test = (a, p) => {
      if (a < 0 || a > 180 || p < 5 || p > 100) return;
      const v = worth(world, me, trace(world, me, tank, w.id, a, p, { wind }), w, 0);
      if (v > best.v + 1e-9) { best.a = a; best.p = p; best.v = v; return true; }
    };
    const rounds = fine ? [[1.5, 2], [0.5, 0.7], [0.15, 0.2]] : [[1.5, 2]];
    for (const [da, dp] of rounds) {
      for (let pass = 0; pass < 3; pass++) {
        const c = { a: best.a, p: best.p };
        let moved = false;
        for (const sa of [-1, 0, 1]) for (const sp of [-1, 0, 1]) if ((sa || sp) && test(c.a + sa * da, c.p + sp * dp)) moved = true;
        if (!moved) break;
      }
    }
    return best;
  }

  /**
   * Chooses what a bot does this turn: { move: {dir, px}, weapon, angle, power, think } where the angle and power
   * already hold the bot's mistakes.
   */
  function plan(world, me, level, skill = 0.4, rng = Math.random) {
    const P = profileFor(level, skill), t = world.tanks[me], foe = world.tanks[1 - me];
    const wind = world.wind * P.wind;
    const has = (id) => t.ammo[BY_ID[id].index] > 0;
    // where to stand
    const spots = [{ move: null, tank: t, used: 0 }];
    if (P.spots > 1 && !isBuried(world, t) && rng() < Math.max(P.moves, 0.001)) {
      const offs = [[-1, 30], [1, 30], [-1, 70], [1, 70], [-1, 100], [1, 100], [-1, 50], [1, 50]];
      for (const [d, px] of offs) {
        if (spots.length >= P.spots) break;
        const r = walkTo(world, t, d, px);
        if (r.used > 3 && Math.abs(r.x - t.x) > 8) spots.push({ move: { dir: d, px: Math.abs(r.x - t.x) }, tank: Object.assign({}, t, { x: r.x, y: r.y }), used: r.used });
      }
    }
    const pool = ATTACKS.slice(0, P.weapons).filter(has);
    const options = [];
    for (const s of spots) {
      const tables = {};
      for (const id of pool) {
        const w = BY_ID[id], prof = id === 'sniper' ? 'sniper' : 'pebble';
        if (!tables[prof]) tables[prof] = landings(world, me, s.tank, prof, wind);
        const r = coarse(world, me, s.tank, w, wind, tables[prof]);
        if (r) options.push({ spot: s, w, a: r.a, p: r.p, v: r.v - s.used * 0.04 });
      }
    }
    options.sort((x, y) => y.v - x.v);
    // only the best few are worth the effort of aiming precisely
    const top = options.slice(0, level === 'easy' ? 0 : 4);
    for (const o of top) {
      const r = refine(world, me, o.spot.tank, o.w, wind, { a: o.a, p: o.p, v: o.v }, P.sigA < 1);
      o.a = r.a; o.p = r.p; o.v = r.v - o.spot.used * 0.04;
    }
    options.sort((x, y) => y.v - x.v);
    let pick = options[0];
    const kills = pick && pick.v > 60;
    // looking after yourself
    if (!kills && P.utility) {
      if (t.hp <= MAX_HP * 0.4 && has('patch') && rng() < 0.45 + P.utility * 0.5) return finish(P, { move: null, weapon: 'patch', angle: t.angle, power: t.power }, rng, true);
      if (t.hp <= MAX_HP * 0.65 && !t.shield && has('shield') && rng() < P.utility * 0.4) return finish(P, { move: null, weapon: 'shield', angle: t.angle, power: t.power }, rng, true);
      if (isBuried(world, t) && has('jets') && P.utility > 0.6) return finish(P, { move: null, weapon: 'jets', angle: foe.x > t.x ? 70 : 110, power: 62 }, rng, true);
    }
    if (!pick) return finish(P, { move: null, weapon: 'pebble', angle: foe.x > t.x ? 50 : 130, power: 60 }, rng);
    if (rng() > P.smart) {
      // an easier bot doesn't always find the best weapon
      const some = options.filter((o) => o.v > -60);
      pick = some.length ? some[Math.floor(rng() * some.length)] : pick;
    }
    // staying put is better when moving doesn't help
    const stay = options.find((o) => o.spot.move === null && o.w === pick.w);
    if (pick.spot.move && stay && pick.v - stay.v < 6) pick = stay;
    return finish(P, { move: pick.spot.move, weapon: pick.w.id, angle: pick.a, power: pick.p }, rng);
  }
  /** Adds the bot's mistakes. */
  function finish(P, act, rng, util) {
    if (!util) {
      act.angle = clamp(act.angle + gauss(rng) * P.sigA, 0, 180);
      act.power = clamp(act.power + gauss(rng) * P.sigP, 5, 100);
    }
    act.think = P.think * (0.7 + rng() * 0.6);
    return act;
  }
  /** A bot's whole turn, for tests and for practice: walks, aims and fires. */
  function botTurn(sim, me, level, skill, rng) {
    const world = sim.world, t = world.tanks[me], act = plan(world, me, level, skill, rng);
    if (act.move) for (let k = 0; k < act.move.px; k++) if (!move(world, t, act.move.dir)) break;
    settleNow(world);
    return fire(sim, me, act.weapon, act.angle, act.power) ? act : (fire(sim, me, 'pebble', act.angle, act.power), act);
  }
  /** Lets tanks fall at once (used when nobody is watching). */
  function settleNow(world) {
    const sim = newSim(world);
    for (let n = 0; n < 2400 && world.tanks.some((t) => t.alive && t.fall || t.y < groundAt(world, t.x) - 1.5); n++) for (const t of world.tanks) settle(sim, t, DT);
    for (const t of world.tanks) settle(sim, t, DT);
    return sim.events;
  }
  /** Plays a shot out to the end without drawing. Returns the simulation, with its events. */
  function runShot(world, ti, wid, angle, power) {
    const sim = newSim(world);
    if (!fire(sim, ti, wid, angle, power)) return null;
    let n = 0;
    while (active(sim) && n++ < 3000) step(sim, DT);
    return sim;
  }

  const api = { W, H, G, VMAX, DT, TANK_R, PIVOT, BARREL, MAX_HP, FUEL, FLOOR, LEVELS, WEAPONS, BY_ID, ATTACKS, STYLES, PROFILES, seeded, gauss, carve, mound, groundAt, isBuried, genTerrain, newTank, newRound, roundWinner, beginTurn, move, walkTo, newSim, barrelTip, fire, step, active, trace, plan, botTurn, runShot, settleNow, profileFor, skillName, adapt, drift, alive };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CraterEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
