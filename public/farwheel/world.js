/* Farwheel: one endless world from one number. Heights, roads, biomes, places, plants and pickups, all worked out from the
   coordinates, so nothing is stored and there is no edge. Runs in Node too. FW.World */
(() => {
  'use strict';
  const { clamp, lerp, sstep, hash, rng, noise: P, noiseD, hex, shift, pick, worldName, placeName, speciesName, mod } = FW, { abs, floor, sqrt, max, min, PI, sin, cos, round } = Math;

  /* off: height above the sea. hills, ridge, dune, mesa, spire, crater: how tall each landform gets, in metres.
     flora: [model, share, leaf colour, smallest, largest]. cover: the same, for small plants seen up close. */
  const BIOMES = {
    meadow: {
      name: 'Meadowlands', ground: '#6c8f3e', ground2: '#959c48', cliff: '#8d6b4e', cliff2: '#c09a6c', sand: '#e3cf98', grass: '#7dac44', lush: 1, zen: '#2a78c2', hor: '#c4e4e4', water: '#1d7f97', fog: 1,
      off: 24, hills: 20, ridge: 150, dune: 0, mesa: 0, spire: 0, crater: 0, snow: 120, weather: 'pollen', trees: .5,
      flora: [['leaf', 5, '#5f9a37', .8, 1.7], ['leaf', 2, '#b9b13a', .8, 1.5], ['conifer', 2, '#3f7d4a', .9, 1.8], ['rock', 2, '#9b8d7c', .6, 2.6]],
      cover: [['flower', 5, '#f2c14e', .7, 1.3], ['flower', 3, '#e8647c', .7, 1.2], ['bush', 3, '#6da03c', .6, 1.3], ['pebble', 2, '#9b8d7c', .5, 1.4]],
    },
    dunes: {
      name: 'Copper Dunes', ground: '#dc9450', ground2: '#eab06a', cliff: '#a44a30', cliff2: '#cf7a48', sand: '#f1c88a', grass: '#b9a44c', lush: .06, zen: '#2f86a8', hor: '#ffdcae', water: '#1fa09a', fog: 1.25,
      off: 26, hills: 12, ridge: 60, dune: 13, mesa: 46, spire: 0, crater: 0, snow: 999, weather: 'dust', trees: .16,
      flora: [['cactus', 5, '#6f9a58', .8, 1.7], ['palm', 2, '#7fae4a', .8, 1.4], ['rock', 4, '#b8593a', .7, 3.4], ['arch', .35, '#b8593a', 1, 1.8]],
      cover: [['bush', 2, '#b39a4a', .5, 1], ['pebble', 5, '#b8593a', .5, 1.6]],
    },
    frost: {
      name: 'Frostfall', ground: '#e4edf4', ground2: '#c9dbea', cliff: '#5f7894', cliff2: '#93abc2', sand: '#c5d4df', grass: '#c3d6dc', lush: .12, zen: '#2f67a6', hor: '#e2ecf4', water: '#2c6c93', fog: 1.4,
      off: 28, hills: 22, ridge: 230, dune: 0, mesa: 0, spire: 0, crater: 0, snow: 30, weather: 'snow', trees: .46,
      flora: [['conifer', 6, '#4d7f78', 1, 2.3], ['conifer', 2, '#cfe0e8', 1, 2], ['crystal', 1, '#8fdcff', .7, 1.7], ['rock', 2, '#7c92aa', .8, 3]],
      cover: [['pebble', 4, '#8ba1b8', .5, 1.6], ['crystal', 1, '#a5e6ff', .2, .4]],
    },
    spore: {
      name: 'Sporewood', ground: '#5d4b80', ground2: '#7d4a82', cliff: '#3b3560', cliff2: '#6b5a94', sand: '#c8a0b8', grass: '#b0609f', lush: .9, zen: '#3a3d92', hor: '#f4bccb', water: '#4b3fa8', fog: 1.5,
      off: 22, hills: 24, ridge: 70, dune: 0, mesa: 0, spire: 60, crater: 0, snow: 999, weather: 'spores', trees: .5,
      flora: [['shroom', 5, '#e8587a', .8, 2.6], ['shroom', 3, '#4fc3c7', .7, 2], ['curl', 3, '#c46bd0', .8, 1.8], ['rock', 1, '#55497c', .7, 2.2]],
      cover: [['shroom', 4, '#ffb05e', .1, .24], ['fern', 5, '#8f5bc0', .7, 1.4], ['flower', 2, '#7ff0e0', .7, 1.2]],
    },
    ember: {
      name: 'Emberfield', ground: '#3d3338', ground2: '#54403e', cliff: '#231c22', cliff2: '#4a2c2a', sand: '#2b2328', grass: '#a5482c', lush: .16, zen: '#5b2f42', hor: '#f2935a', water: '#ff6a1f', fog: 1.6,
      off: 26, hills: 20, ridge: 210, dune: 0, mesa: 0, spire: 40, crater: 0, snow: 999, weather: 'embers', trees: .26, lava: 1,
      flora: [['dead', 5, '#3a2d2d', .9, 1.8], ['crystal', 2, '#ff7a3c', .7, 2], ['rock', 4, '#2f262b', .8, 3.4]],
      cover: [['pebble', 5, '#3a2f33', .6, 1.8], ['fern', 1, '#d0552c', .6, 1.1]],
    },
    salt: {
      name: 'Mirror Flats', ground: '#ecd2d6', ground2: '#f5e6e2', cliff: '#b9899c', cliff2: '#e3b8bf', sand: '#f7e6dc', grass: '#e0a5b5', lush: .02, zen: '#4f74cc', hor: '#ffe3e4', water: '#58c4d6', fog: .9,
      off: 13, hills: 2.2, ridge: 0, dune: 0, mesa: 60, spire: 0, crater: 0, snow: 999, weather: 'pollen', trees: .1,
      flora: [['crystal', 5, '#ff9ec4', .8, 2.8], ['crystal', 3, '#9cc8ff', .8, 2.4], ['bubble', 2, '#ffd08a', .8, 1.5], ['rock', 1, '#d3a3b0', .7, 2]],
      cover: [['crystal', 3, '#ffc2da', .15, .35], ['pebble', 3, '#d8b4bd', .5, 1.2]],
    },
    lagoon: {
      name: 'Coral Shelf', ground: '#57ab86', ground2: '#8fc283', cliff: '#c98d76', cliff2: '#f0bd9c', sand: '#f8dfb0', grass: '#42b898', lush: .95, zen: '#1782bd', hor: '#ccfaf0', water: '#12b3b5', fog: .9,
      off: 6, hills: 13, ridge: 40, dune: 0, mesa: 0, spire: 34, crater: 0, snow: 999, weather: 'pollen', trees: .4,
      flora: [['palm', 5, '#3fae6a', .9, 1.7], ['coral', 3, '#ff7d6e', .8, 1.8], ['coral', 2, '#ffc05c', .8, 1.6], ['bubble', 2, '#7fe0ff', .8, 1.7]],
      cover: [['fern', 4, '#2fa57e', .7, 1.4], ['coral', 2, '#ff9c8c', .2, .4], ['flower', 3, '#fff0a0', .7, 1.2]],
    },
    autumn: {
      name: 'Redleaf Highlands', ground: '#a7663a', ground2: '#c48a45', cliff: '#8a4636', cliff2: '#d0885c', sand: '#e0b787', grass: '#d2803a', lush: .85, zen: '#3a7fb6', hor: '#ffe8c0', water: '#2a7482', fog: 1.1,
      off: 30, hills: 20, ridge: 60, dune: 0, mesa: 74, spire: 0, crater: 0, snow: 999, weather: 'leaves', trees: .52,
      flora: [['leaf', 5, '#d24f2c', .8, 1.8], ['leaf', 4, '#e8a13a', .8, 1.7], ['conifer', 1, '#7d7a3a', 1, 1.9], ['rock', 2, '#a05a44', .7, 2.8], ['arch', .2, '#a85c42', 1, 2]],
      cover: [['bush', 4, '#c8542e', .6, 1.2], ['fern', 3, '#d98a38', .7, 1.3], ['pebble', 2, '#a05a44', .5, 1.4]],
    },
    moon: {
      name: 'Hollow Moor', ground: '#a5a09a', ground2: '#8b8a90', cliff: '#62606c', cliff2: '#8e8a92', sand: '#bcb5aa', grass: '#7fa39b', lush: .1, zen: '#141a3a', hor: '#8390b4', water: '#37d0a8', fog: .6,
      off: 24, hills: 11, ridge: 130, dune: 0, mesa: 0, spire: 0, crater: 1, snow: 999, weather: 'none', trees: .14,
      flora: [['crystal', 3, '#7affc8', .8, 2.2], ['rock', 5, '#84818a', .8, 3.6], ['curl', 2, '#5fb8a6', .8, 1.6]],
      cover: [['pebble', 6, '#8e8a92', .5, 1.8]],
    },
  };
  for (const id in BIOMES) BIOMES[id].id = id;
  const KINDS = {
    station: { name: 'Waystation', color: '#ffb347', pts: 60 }, gate: { name: 'Star gate', color: '#8ad8ff', pts: 120 }, ruin: { name: 'Old monolith', color: '#c59bff', pts: 100 },
    crash: { name: 'Lost freighter', color: '#ff8f6b', pts: 90 }, rings: { name: 'Sky run', color: '#6ff0c8', pts: 60 }, ramp: { name: 'Big kicker', color: '#ffe066', pts: 50 }, bones: { name: 'Titan bones', color: '#f4e8d0', pts: 110 },
  };
  const CELL = 720, TILE = 128, ROAD = 6.6, DIRT = 2.7;
  const D = [0, 0, 0], SOLID = { rock: 1.5, crystal: .9, leaf: .34, conifer: .34, palm: .3, shroom: .5, cactus: .4, dead: .3, curl: .3, coral: .5, bubble: .3 };

  class World {
    constructor(seed, first = false) {
      this.seed = seed >>> 0; const r = rng(this.seed ^ 0xA11CE); this.s = Array.from({ length: 24 }, () => (r() * 4294967296) | 0); this.name = first ? 'Asheria' : worldName(this.seed); this.first = first;
      const ids = first ? ['meadow', 'dunes', 'spore', 'autumn'] : Object.keys(BIOMES).map((k) => [r(), k]).sort((a, b) => a[0] - b[0]).slice(0, 4).map((e) => e[1]);
      const tone = first ? 0 : (r() - .5) * .16;
      this.biomes = ids.map((id) => {
        const b = { ...BIOMES[id] }, dh = tone + (first ? 0 : (r() - .5) * .07), c = (k, m = 1) => shift(hex(b[k]), dh * m);
        for (const k of ['ground', 'ground2', 'cliff', 'cliff2', 'sand', 'grass']) b[k] = c(k);
        b.zen = c('zen', 1.5); b.hor = c('hor'); b.water = b.lava ? hex(b.water) : c('water', 1.4);
        for (const k of ['flora', 'cover']) b[k] = b[k].map(([m, w, t, a, z]) => ({ m, w, t: shift(hex(t), dh + (first ? 0 : (r() - .5) * .06)), a, z }));
        return b;
      });
      this.grav = first ? 1 : lerp(.72, 1.12, r()) * (ids.includes('moon') ? .82 : 1); this.day = first ? 420 : 300 + r() * 300; this.phase = first ? .3 : .22 + r() * .4;
      // what hangs in the sky
      const n = first ? 2 : 1 + floor(r() * 2.6);
      this.bodies = Array.from({ length: n }, (_, i) => {
        const a = first ? [.62, -1.35][i] : r() * 2 * PI, e = first ? [.3, .62][i] : .16 + r() * .6, h = r();
        return { dir: [cos(e) * sin(a), sin(e), cos(e) * cos(a)], size: first ? [.21, .05][i] : i ? .03 + r() * .06 : .09 + r() * .17, a: first ? [hex('#e8a878'), hex('#cfd8e6')][i] : FW.hsl(h, .45, .7), b: first ? [hex('#a8566a'), hex('#8894b0')][i] : FW.hsl(mod(h + .1 + r() * .2, 1), .5, .42), ring: i === 0 && (first || r() < .7) ? .25 + r() * .4 : 0, roll: r() * 2 - 1 };
      });
      this.walker = { kind: first ? 0 : floor(r() * 3), tint: FW.hsl(r(), .5, .56), s: .8 + r() * 1.3, name: speciesName(this.seed) }; this.flyer = { tint: FW.hsl(r(), .55, .58), s: .8 + r() * 1.4, name: speciesName(this.seed + 1) };
      this.cells = new Map(); this.O = { h: 0, d1: 999, d2: 999, w: [0, 0, 0, 0], e: 0, big: 0 };
      // slide the map so that the start is dry land, in the first biome, beside a road
      this.ox = 0; this.oz = 0; const rr = rng(this.seed ^ 0x57A27), mid = CELL / 2;
      for (let i = 0; i < 6000; i++) {
        this.ox = (rr() - .5) * 4e5; this.oz = (rr() - .5) * 4e5; const o = this.raw(mid, mid); if (o.w[0] < .97 || o.h < 14 || o.h > 60 || abs(o.d1) > 170) continue;
        const p = this.toRoad(mid, mid); if (!p || Math.hypot(p[0] - mid, p[1] - mid) > 150) continue;
        let ok = true; for (let k = 0, q = p; k < 12 && ok; k++) { q = this.toRoad(q[0] + q[2] * 40, q[1] + q[3] * 40); ok = q && this.raw(q[0], q[1]).h > 7; } if (ok) break;
      }
      const ring = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], kinds = ['rings', 'ruin', 'ramp', 'ruin', 'crash', 'gate', 'bones', 'ruin'], turn = floor(r() * 4); this.near = { '0,0': 'station' };
      ring.forEach(([x, z], i) => { let a = x, b = z; for (let k = 0; k < turn; k++) [a, b] = [-b, a]; this.near[`${a},${b}`] = kinds[i]; });
    }

    /** The land before places are levelled. Writes into o: height, distance to a road (d1) and a dirt track (d2), biome shares (w). */
    raw(wx, wz, o = this.O) {
      const x = wx + this.ox, z = wz + this.oz, s = this.s, w = o.w;
      const e = P(x / 620, z / 620, s[0]), t = P(x / 2900, z / 2900, s[1]) + .2 * e, m = P(x / 3300, z / 3300, s[2]) - .17 * e, a = sstep(-.085, .085, t), b = sstep(-.085, .085, m);
      w[0] = (1 - a) * (1 - b); w[1] = a * (1 - b); w[2] = (1 - a) * b; w[3] = a * b; o.e = e;
      let off = 0, hills = 0, ridge = 0, dune = 0, mesa = 0, spire = 0, crater = 0;
      for (let i = 0; i < 4; i++) { const k = w[i]; if (k < .002) continue; const q = this.biomes[i]; off += q.off * k; hills += q.hills * k; ridge += q.ridge * k; dune += q.dune * k; mesa += q.mesa * k; spire += q.spire * k; crater += q.crater * k; }
      // the highway is where a wide, slow noise crosses zero: it winds on for ever and never just stops
      noiseD(x / 1500, z / 1500, s[3], D); let n = D[0], gx = D[1] / 1500, gz = D[2] / 1500; noiseD(x / 520, z / 520, s[4], D); n += D[0] * .16; gx += D[1] * .16 / 520; gz += D[2] * .16 / 520;
      const g2 = gx * gx + gz * gz + 1e-12, g = sqrt(g2), d1 = n / g, r1 = abs(d1); o.d1 = d1; o.gx = gx / g; o.gz = gz / g;
      noiseD(x / 690, z / 690, s[5], D); const tg = sqrt(D[1] * D[1] + D[2] * D[2]) / 690 + 1e-9, d2 = (D[0] + .12) / tg, r2 = abs(d2); o.d2 = d2;
      let c = P(x / 2400, z / 2400, s[6]) * 52 + P(x / 900, z / 900, s[7]) * 21;
      if (r1 < 44) { const px = x - n * gx / g2, pz = z - n * gz / g2, cr = P(px / 2400, pz / 2400, s[6]) * 52 + P(px / 900, pz / 900, s[7]) * 21; c = lerp(cr, c, sstep(9, 44, r1)); }
      let h = off + c; const k1 = sstep(8, 80, r1) * (.45 + .55 * sstep(4, 34, r2)), k2 = sstep(12, 270, r1);
      h += (P(x / 330, z / 330, s[8]) + P(x / 140, z / 140, s[9]) * .42 + P(x / 60, z / 60, s[10]) * .15) * hills * k1;
      let big = 0;
      if (ridge > 2 && k2 > 0) { const mk = sstep(-.05, .5, P(x / 2100, z / 2100, s[11])); if (mk > 0) { let q = 1 - abs(P(x / 820, z / 820, s[12])), v = q * q; q = 1 - abs(P(x / 390, z / 390, s[13])); v += q * q * .46 * v; q = 1 - abs(P(x / 170, z / 170, s[14])); v += q * q * .2 * v; big = max(0, v - .42) * ridge * mk * k2; h += big; } }
      if (dune > .5) { const v = (x * .83 + z * .56) / 88 + 1.5 * P(x / 310, z / 310, s[15]), f = v - floor(v); h += (f < .72 ? sstep(0, .72, f) : 1 - sstep(.72, 1, f)) * dune * k1 * (.55 + .45 * P(x / 240, z / 240, s[16])); }
      if (mesa > 1) { const v = P(x / 560, z / 560, s[17]) + .24 * P(x / 170, z / 170, s[18]); h += (sstep(.12, .2, v) * .55 + sstep(.4, .47, v) * .6) * mesa * k2; }
      if (spire > 1) { const v = P(x / 125, z / 125, s[19]); if (v > .36) h += sstep(.36, .72, v) * spire * sstep(16, 60, r1) * sstep(4, 22, r2) * (.6 + .4 * e); }
      if (crater > .01) { const cx = floor(x / 330), cz = floor(z / 330), q = hash(cx, cz, s[20]), R = 34 + (q & 63), dx = x - (cx + .32 + (q >>> 6 & 255) / 710) * 330, dz = z - (cz + .32 + (q >>> 14 & 255) / 710) * 330, v = sqrt(dx * dx + dz * dz) / R; if (v < 1.6) h += crater * k1 * R * (v < 1 ? lerp(-.2, .13, v * v * v) : .13 * (1 - sstep(1, 1.6, v))); }
      const q = sstep(6.5, 16, r1) * (.25 + .75 * sstep(2, 8, r2)); if (q > 0) h += (P(x / 19, z / 19, s[21]) * .42 + P(x / 7.5, z / 7.5, s[22]) * .12) * q;
      // over water the highway becomes a causeway
      if (r1 < 36 && h < 8) { const up = max(h, 3.4), k = 1 - sstep(8.5, 24, r1); h = lerp(h, up, k); }
      o.h = h; o.big = big; return o;
    }

    /** Height and the rest at a point, with places levelled. */
    at(x, z, o = this.O) {
      this.raw(x, z, o); o.pad = 0; const p = this.place(floor(x / CELL), floor(z / CELL)); if (!p) return o;
      const dx = x - p.x, dz = z - p.z, d2 = dx * dx + dz * dz, R = p.flat * 2.3;
      if (d2 < R * R) {
        const k = 1 - sstep(p.flat, R, sqrt(d2)); o.h = lerp(o.h, p.y, k); o.pad = k;
        if (p.kind === 'station') { if (k > .5) o.d2 = 99; } else { const c = k * 60; o.d2 += o.d2 < 0 ? -c : c; }
      }
      if (p.ramp && d2 < 4000) { const u = dx * p.dir[0] + dz * p.dir[1], v = abs(dx * p.dir[1] - dz * p.dir[0]); if (u > -p.ramp.l && u < .5 && v < p.ramp.w + .5) { o.h = p.y + p.ramp.h * Math.pow((u + p.ramp.l) / p.ramp.l, 1.7); o.pad = 1; } }
      return o;
    }
    height(x, z) { return this.at(x, z).h; }

    /** Nearest point on a highway: [x, z, along x, along z], or null when it is far. */
    toRoad(x, z) { const o = this.T || (this.T = { h: 0, w: [0, 0, 0, 0] }); for (let i = 0; i < 9; i++) { this.raw(x, z, o); const d = clamp(o.d1, -160, 160); x -= o.gx * d; z -= o.gz * d; if (abs(o.d1) < .2) return [x, z, -o.gz, o.gx]; } return null; }

    /** The place in a map cell, if there is one. */
    place(cx, cz) {
      const k = cx * 131071 + cz; let p = this.cells.get(k); if (p !== undefined) return p;
      if (this.cells.size > 6000) this.cells.clear();
      const q = hash(cx, cz, this.s[23]), r = rng(q), forced = this.near[`${cx},${cz}`]; p = null;
      let kind = forced || (r() < .16 ? null : pick(r, ['station', 'station', 'station', 'ruin', 'ruin', 'ruin', 'crash', 'crash', 'rings', 'rings', 'ramp', 'ramp', 'bones', 'gate']));
      if (kind) {
        let x = (cx + .28 + r() * .44) * CELL, z = (cz + .28 + r() * .44) * CELL, yaw = r() * 2 * PI; if (forced === 'station') x = z = CELL / 2;
        const inside = (a, b) => a > (cx + .22) * CELL && a < (cx + .78) * CELL && b > (cz + .22) * CELL && b < (cz + .78) * CELL; p = {};
        if (kind === 'station') {
          const t = this.toRoad(x, z);
          if (t && inside(t[0], t[1])) { const s = r() < .5 ? 1 : -1; x = t[0] - t[3] * 25 * s; z = t[1] + t[2] * 25 * s; yaw = Math.atan2(t[3] * s, -t[2] * s); p.road = [t[0], t[1], Math.atan2(t[2], t[3])]; }
          else if (!forced) kind = 'ruin';
        }
        const o = this.raw(x, z, { h: 0, w: [0, 0, 0, 0] });
        if (kind !== 'station' && abs(o.d1) < 75) { const s = (o.d1 < 0 ? -1 : 1) * (80 - abs(o.d1)); x += o.gx * s; z += o.gz * s; this.raw(x, z, o); }
        const flat = { station: 22, gate: 30, ruin: 20, crash: 16, rings: 26, ramp: 22, bones: 20 }[kind], y = p.road ? max(this.raw(p.road[0], p.road[1], o).h, 3.4) : max(o.h, 4), snap = kind === 'ramp' || kind === 'rings' ? 2 : 0;
        Object.assign(p, { id: `${cx},${cz}`, kind, x: snap ? round(x / 2) * 2 : x, z: snap ? round(z / 2) * 2 : z, y, yaw, flat, name: placeName(q), seed: q, cx, cz });
        if (snap) { // point it at the lowest ground, so there is air to fly through
          let best = 1e9; for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { let v = 0; for (const t of [70, 140, 210, 280]) v += this.raw(p.x + d[0] * t, p.z + d[1] * t, o).h; if (v < best) { best = v; p.dir = d; } }
          p.yaw = Math.atan2(p.dir[0], p.dir[1]); p.ramp = kind === 'ramp' ? { l: 40, w: 8, h: 12 } : { l: 30, w: 6, h: 6.5 };
        }
      }
      this.cells.set(k, p); return p;
    }
    /** Places within a distance, nearest first. */
    places(x, z, dist) { const out = [], a = floor((x - dist) / CELL), b = floor((x + dist) / CELL), c = floor((z - dist) / CELL), d = floor((z + dist) / CELL); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const p = this.place(i, j); if (p) { const q = Math.hypot(p.x - x, p.z - z); if (q <= dist) out.push([q, p]); } } return out.sort((m, n) => m[0] - n[0]).map((e) => e[1]); }
    /** The hoops of a sky run. */
    hoops(p) {
      if (p.hoops) return p.hoops; const r = rng(p.seed ^ 0x99), n = 8, out = [], bend = (r() - .5) * .5; let a = p.yaw, x = p.x + p.dir[0] * 44, z = p.z + p.dir[1] * 44, y = p.y + 14;
      for (let i = 0; i < n; i++) {
        let g = max(this.height(x, z), 0), near = g; for (let t = 1; t < 4; t++) near = max(near, this.height(x + sin(a) * t * 22, z + cos(a) * t * 22));
        if (i) y = max(lerp(y, max(g + 17, near + 12), .5), g + 11); out.push({ x, y, z, yaw: a }); a += bend * .5 + (r() - .5) * .3; const st = 74 + r() * 14; x += sin(a) * st; z += cos(a) * st;
      }
      for (let i = n - 2; i > 0; i--) out[i].y = max(out[i].y, (out[i - 1].y + out[i + 1].y) / 2 - 3); return p.hoops = out;
    }

    biomeAt(x, z) { const w = this.raw(x, z).w; let b = 0; for (let i = 1; i < 4; i++) if (w[i] > w[b]) b = i; return this.biomes[b]; }

    /** Plants, rocks and pickups in one 128 m square. Plant: [x, y, z, scale, yaw, phase, tint, lean]. */
    tile(tx, tz) {
      const r = rng(hash(tx, tz, this.s[20] ^ 0x1234)), x0 = tx * TILE, z0 = tz * TILE, big = {}, small = {}, solid = [], o = { h: 0, w: [0, 0, 0, 0] }, o2 = { h: 0, w: [0, 0, 0, 0] };
      const put = (list, key) => {
        const x = x0 + r() * TILE, z = z0 + r() * TILE; this.at(x, z, o); let k = r(), i = 0; while (i < 3 && (k -= o.w[i]) > 0) i++; const b = this.biomes[i];
        const far = min(abs(o.d1) - ROAD, abs(o.d2) - DIRT), flora = key === 'flora'; if (far < (flora ? 3.2 : .8) || o.pad > .12 || o.h < 1.2) return;
        if (r() > (flora ? b.trees * 1.5 * sstep(-.45, .35, P((x + this.ox) / 115, (z + this.oz) / 115, this.s[16])) : .7)) return;
        const f = b[key]; let sum = 0; for (const q of f) sum += q.w; let q = r() * sum, it = f[0]; for (const v of f) if ((q -= v.w) <= 0) { it = v; break; }
        const rocky = it.m === 'rock' || it.m === 'crystal' || it.m === 'arch' || it.m === 'pebble', y = o.h, bigger = o.big, slope = Math.hypot(this.at(x + 1.5, z, o2).h - y, this.at(x, z + 1.5, o2).h - y) / 1.5;
        if (slope > (rocky ? 1.3 : .62) || (bigger > 60 && it.m !== 'conifer' && !rocky) || (it.m === 'arch' && far < 16)) return;
        const s = lerp(it.a, it.z, r() * r() * .6 + r() * .4), j = 1 + (r() - .5) * .18, t = it.t, tint = [t[0] * j, t[1] * j, t[2] * (1 + (r() - .5) * .18)], yaw = r() * 6.283, l = list[it.m] = list[it.m] || [];
        l.push(x, y - .12 * s, z, s, yaw, r(), tint, rocky ? (r() - .5) * .3 : (r() - .5) * .12); if (!flora) return;
        const R = (SOLID[it.m] || 0) * s; if (R) solid.push({ x, z, y, r: R, h: it.m === 'rock' ? 2.2 * s : 5 * s, hard: it.m === 'rock' ? s > 1.15 : it.m === 'crystal' && s > 1.5, kind: it.m, tint, idx: l.length / 8 - 1 });
        if (it.m === 'arch') for (const sd of [-1, 1]) solid.push({ x: x + cos(yaw) * 7.5 * s * sd, z: z - sin(yaw) * 7.5 * s * sd, y, r: 2.1 * s, h: 12 * s, hard: true, kind: 'rock', tint, idx: -1 });
      };
      for (let i = 0; i < 96; i++) put(big, 'flora'); for (let i = 0; i < 110; i++) put(small, 'cover');
      // pickups: a trail of shards, sometimes with a fuel pod or a charge orb
      const loot = [], add = (x, z, kind, up = 0) => { this.at(x, z, o2); loot.push({ x, y: max(o2.h, 0) + 1.15 + up, z, kind }); };
      const q = r(), mid = [x0 + 30 + r() * 68, z0 + 30 + r() * 68], rd = this.toRoad(mid[0], mid[1]), on = rd && rd[0] > x0 && rd[0] < x0 + TILE && rd[1] > z0 && rd[1] < z0 + TILE;
      if (on && q < .62) { let x = rd[0], z = rd[1]; const side = (floor(r() * 3) - 1) * 3.1, hop = r() < .3; for (let i = 0; i < 7; i++) { const t = this.toRoad(x, z); if (!t) break; add(t[0] - t[3] * side, t[1] + t[2] * side, 'shard', hop ? sin(i / 6 * PI) * 4 : 0); x = t[0] + t[2] * 9; z = t[1] + t[3] * 9; } }
      else if (q < .38) { let d = r() * 6.283, x = mid[0], z = mid[1]; const b = (r() - .5) * .3; for (let i = 0; i < 6; i++) { add(x, z, 'shard'); x += sin(d) * 8; z += cos(d) * 8; d += b; } }
      if (r() < (on ? .3 : .1)) { const p = on ? rd : mid; add(p[0] + (r() - .5) * 8, p[1] + (r() - .5) * 8, 'fuel'); }
      if (r() < .1) add(mid[0] + 12, mid[1] - 9, 'charge', r() < .5 ? 5 : 0);
      return { tx, tz, x0, z0, big, small, solid, loot };
    }
  }
  Object.assign(FW, { World, BIOMES, KINDS, CELL, TILE, ROAD, DIRT });
})();
