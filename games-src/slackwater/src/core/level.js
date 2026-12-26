// Turns the text form of a board into nodes and links.
//
// rows: one string per y, tokens separated by spaces, one token per x.
//   .          nothing
//   0 1 2 ...  a floor at that height, followed by any of:
//   S start  X way out  c cracked slab  o hole  p pillar  k tide-stone  h harpoon
//   b bell   v valve    r raft          * chain  u0 second floor underneath, at height 0
//   x y        the wall on the +x / +y side can be climbed (a digit sets how far down)
//   H1 heron  C1 crab  K1 tidehound  M1 millstone  (digit: facing)   E0 echo (digit: mirror kind)
//   La lever for platform a   Pa plate for platform a   @a this floor is part of platform a
//
// Directions: 0 is -y, 1 is +x, 2 is +y, 3 is -x. Seen from the camera that is
// up-right, down-right, down-left, up-left.

export const DX = [0, 1, 0, -1];
export const DY = [-1, 0, 1, 0];
export const FLOOR = 0, WALLX = 1, WALLY = 2;

const TOKEN = /x\d?|y\d?|[SXcopkhbvr*]|[HCKME][0-3]|[LP@][a-f]|u\d/g;
const list = (v) => (!v ? [] : Array.isArray(v) ? v : v.trim().split(/\s+/));
const nums = (s) => s.split(',').map(Number);
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

export function compile(src) {
  const rows = src.rows.map((r) => r.trim().split(/\s+/));
  const L = {
    src, name: src.name || '', h: rows.length, w: Math.max(...rows.map((r) => r.length)),
    nodes: [], cells: [], groups: [], actors: [], pillars: [], cracks: [], holes: [], keys: [],
    harpoons: [], chains: [], jets: [], plates: [], start: -1, exit: -1, echo: null,
    water: src.water ? { lo: src.water[0], hi: src.water[1], start: src.water[2] || 0 } : null,
    tide: src.tide || 0, surge: src.surge || null, lev: src.lev || null,
  };
  const gi = {};
  for (const [k, g] of Object.entries(src.groups || {})) {
    gi[k] = L.groups.length;
    L.groups.push(g.rot
      ? { key: k, rot: g.rot, n: g.n || 4, start: g.start || 0 }
      : { key: k, move: g.move, n: 2, start: g.start || 0 });
  }
  const at = new Map();
  const node = (n) => {
    n.id = L.nodes.length;
    n.act = null; n.crack = -1; n.hole = -1; n.key = -1; n.harp = -1; n.chain = -1; n.plate = -1; n.pil = -1;
    L.nodes.push(n);
    return n;
  };

  const walls = [];
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) {
    const tok = rows[y][x];
    if (tok === '.' || tok === '') continue;
    if (!/^\d/.test(tok)) throw new Error(`${L.name}: bad cell "${tok}" at ${x},${y}`);
    const mods = tok.slice(1).match(TOKEN) || [];
    if (mods.join('') !== tok.slice(1)) throw new Error(`${L.name}: bad cell "${tok}" at ${x},${y}`);
    const n = node({ x, y, z: +tok[0], surf: FLOOR, g: -1, raft: false, thin: false });
    at.set(x + ',' + y, n);
    const cell = { x, y, z: n.z, node: n.id, cx: 0, cy: 0 };
    L.cells.push(cell);
    for (const m of mods) {
      const c = m[0], a = m.slice(1);
      if (c === 'S') L.start = n.id;
      else if (c === 'X') L.exit = n.id;
      else if (c === 'c') { n.crack = L.cracks.length; L.cracks.push(n.id); }
      else if (c === 'o') { n.hole = L.holes.length; L.holes.push(n.id); }
      else if (c === 'p') L.pillars.push({ node: n.id });
      else if (c === 'k') { n.key = L.keys.length; L.keys.push(n.id); }
      else if (c === 'h') { n.harp = L.harpoons.length; L.harpoons.push(n.id); }
      else if (c === '*') { n.chain = L.chains.length; L.chains.push(n.id); }
      else if (c === 'b') n.act = { type: 'bell' };
      else if (c === 'v') n.act = { type: 'valve' };
      else if (c === 'r') n.raft = true;
      else if (c === 'x' || c === 'y') walls.push([cell, n, c, a ? +a : -1]);
      else if (c === 'E') L.echo = { node: n.id, kind: +a };
      else if (c === 'L') n.act = { type: 'lever', g: gi[a] };
      else if (c === 'P') { n.plate = gi[a]; L.plates.push({ node: n.id, g: gi[a] }); }
      else if (c === '@') n.g = gi[a];
      else if (c === 'u') cell.under = +a;
      else L.actors.push({ type: c, node: n.id, dir: +a, i: L.actors.length });
    }
    if ((n.act && n.act.type === 'lever' && n.act.g === undefined) || n.plate === undefined || n.g === undefined) {
      throw new Error(`${L.name}: "${tok}" names a platform that does not exist`);
    }
  }
  for (const cell of L.cells) {
    if (cell.under === undefined) continue;
    L.nodes[cell.node].thin = true;
    const n = node({ x: cell.x, y: cell.y, z: cell.under, surf: FLOOR, g: -1, raft: false, thin: false, under: true });
    cell.underNode = n.id;
  }
  for (const [cell, n, face, depth] of walls) {
    const g = n.g >= 0 ? L.groups[n.g] : null;
    if (g && g.rot) throw new Error(`${L.name}: turntables cannot have climbable walls`);
    const top = n.z + (g && g.move[2] > 0 ? g.move[2] : 0);
    const nb = at.get(face === 'x' ? (cell.x + 1) + ',' + cell.y : cell.x + ',' + (cell.y + 1));
    let d = depth >= 0 ? depth : nb ? top - nb.z : 0;
    if (d <= 0) throw new Error(`${L.name}: nothing to climb on the ${face} side of ${cell.x},${cell.y}`);
    if (n.raft) d = Math.max(d, 1);
    cell[face === 'x' ? 'cx' : 'cy'] = d;
    for (let k = 1; k <= d; k++) {
      node({ x: cell.x, y: cell.y, z: n.z - k, surf: face === 'x' ? WALLX : WALLY, g: n.g, raft: n.raft, off: -k, thin: false });
    }
  }
  for (const s of list(src.onwall)) {
    const [type, x, y, face, z, dir] = s.split(',');
    const n = L.nodes.find((m) => m.x === +x && m.y === +y && m.z === +z && m.surf === (face === 'x' ? WALLX : WALLY));
    if (!n) throw new Error(`${L.name}: no wall node for ${s}`);
    L.actors.push({ type, node: n.id, dir: +dir, i: L.actors.length });
  }
  L.pillars.forEach((p, i) => {
    p.top = node({ x: 0, y: 0, z: 0, surf: FLOOR, g: -1, raft: false, thin: false, pilTop: true }).id;
    L.nodes[p.top].pil = i;
  });
  L.bars = new Set();
  for (const s of list(src.bar)) {
    const [x, y, d] = nums(s);
    L.bars.add(x + ',' + y + ',' + d);
    L.bars.add((x + DX[d]) + ',' + (y + DY[d]) + ',' + (d ^ 2));
  }
  L.drops = new Set(list(src.drop));
  for (const s of list(src.jets)) {
    const [x, y, z, dir, period, phase] = nums(s);
    L.jets.push({ x, y, z, dir, period, phase: phase || 0 });
  }
  if (L.start < 0 || L.exit < 0) throw new Error(`${L.name}: needs a start and a way out`);

  let mod = 1;
  for (const p of [L.tide, ...L.jets.map((j) => j.period)]) if (p) mod = (mod * p) / gcd(mod, p);
  L.mod = mod;
  if (L.surge) {
    const vert = L.surge.dir === 0 || L.surge.dir === 2;
    const span = vert ? L.h : L.w;
    L.surgeMax = (L.surge.delay || 0) + (span + 2) * (L.surge.every || 1);
  }

  // where everything sits in the state array
  let p = 12;
  const O = { HERO: 0, ITEM: 1, KEYS: 2, HARP: 3, WATER: 4, CLOCK: 5, MARK: 6, LEVT: 7, CHAINS: 8, HOLES: 9, ECHO: 10, DEAD: 11 };
  O.G = p; p += L.groups.length;
  O.GP = p; p += L.groups.length;
  O.CR = p; p += L.cracks.length;
  O.A = p; p += L.actors.length * 3;
  O.P = p; p += L.pillars.length;
  O.SURGE = p; p += L.surge ? 1 : 0;
  O.T = p;
  for (const a of L.actors) if (a.type === 'K') { a.trail = p; p += TRAIL; }
  L.O = O; L.size = p;
  L.topos = new Map();
  L.allKeys = (1 << L.keys.length) - 1;
  L.allChains = (1 << L.chains.length) - 1;
  return L;
}

export const TRAIL = 5;

export const groupState = (L, s, g) => (s[L.O.G + g] + s[L.O.GP + g]) % L.groups[g].n;

export function waterLevel(L, s) {
  if (!L.water) return -99;
  return s[L.O.WATER] ? L.water.hi : L.water.lo;
}

// Positions of every node and the four links of each, for the platforms, water
// and pillars as they are in s. Cached, because few combinations ever occur.
export function topo(L, s) {
  let key = L.water ? s[L.O.WATER] + 1 : 0;
  for (let g = 0; g < L.groups.length; g++) key = key * 5 + groupState(L, s, g);
  for (let i = 0; i < L.pillars.length; i++) key = key * 211 + s[L.O.P + i] + 1;
  let T = L.topos.get(key);
  if (T) return T;
  T = build(L, s);
  L.topos.set(key, T);
  return T;
}

function build(L, s) {
  const N = L.nodes.length;
  const X = new Int16Array(N), Y = new Int16Array(N), Z = new Int16Array(N);
  const link = new Int16Array(N * 4).fill(-1);
  const w = waterLevel(L, s);
  for (const n of L.nodes) {
    let { x, y, z } = n;
    if (n.pilTop) continue;
    if (n.raft) {
      const base = z - (n.off || 0);
      z = Math.max(base, w) + (n.off || 0);
    }
    if (n.g >= 0) {
      const g = L.groups[n.g], st = groupState(L, s, n.g);
      if (g.rot) {
        let ax = x - g.rot[0], ay = y - g.rot[1];
        for (let k = 0; k < st; k++) [ax, ay] = [-ay, ax];
        x = g.rot[0] + ax; y = g.rot[1] + ay;
      } else if (st) { x += g.move[0]; y += g.move[1]; z += g.move[2] || 0; }
    }
    X[n.id] = x; Y[n.id] = y; Z[n.id] = z;
  }
  const dead = new Uint8Array(N);
  L.pillars.forEach((p, i) => {
    const b = s[L.O.P + i];
    if (b < 0) { dead[p.top] = 1; X[p.top] = -9; return; }
    X[p.top] = X[b]; Y[p.top] = Y[b]; Z[p.top] = Z[b] + 1;
  });
  const map = new Map(), cols = new Map();
  const K = (f, x, y, z) => f + 3 * (z + 8 + 24 * (y + 4 + 40 * (x + 4)));
  const CK = (x, y) => (x + 4) * 64 + y + 4;
  for (const n of L.nodes) {
    if (dead[n.id]) continue;
    const i = n.id;
    map.set(K(n.surf, X[i], Y[i], Z[i]), i);
    if (n.surf === FLOOR) {
      const c = CK(X[i], Y[i]);
      if (!cols.has(c)) cols.set(c, []);
      cols.get(c).push(i);
    }
  }
  const get = (f, x, y, z) => { const v = map.get(K(f, x, y, z)); return v === undefined ? -1 : v; };
  // a wall node inside solid stone does not exist
  for (const n of L.nodes) {
    if (n.surf === FLOOR) continue;
    const i = n.id, fx = X[i] + (n.surf === WALLX ? 1 : 0), fy = Y[i] + (n.surf === WALLY ? 1 : 0);
    const c = cols.get(CK(fx, fy));
    if (c && c.some((j) => !L.nodes[j].thin && !L.nodes[j].pilTop && Z[j] > Z[i])) { map.delete(K(n.surf, X[i], Y[i], Z[i])); dead[i] = 1; }
  }
  const highestBelow = (x, y, z) => {
    let best = -1;
    for (const j of cols.get(CK(x, y)) || []) if (Z[j] < z && (best < 0 || Z[j] > Z[best])) best = j;
    return best;
  };
  for (const n of L.nodes) {
    const i = n.id;
    if (dead[i]) continue;
    const x = X[i], y = Y[i], z = Z[i];
    for (let d = 0; d < 4; d++) {
      const nx = x + DX[d], ny = y + DY[d];
      let t = -1;
      if (n.surf === FLOOR) {
        const bk = x + ',' + y + ',' + d;
        if (L.bars.has(bk)) continue;
        t = get(FLOOR, nx, ny, z);
        if (t < 0 && d === 3) t = get(WALLX, nx, ny, z);
        if (t < 0 && d === 0) t = get(WALLY, nx, ny, z);
        if (t < 0 && d === 1) t = get(WALLX, x, y, z - 1);
        if (t < 0 && d === 2) t = get(WALLY, x, y, z - 1);
        if (t < 0 && L.drops.has(bk)) t = highestBelow(nx, ny, z);
      } else {
        const xw = n.surf === WALLX, up = xw ? 3 : 0, down = xw ? 1 : 2;
        if (d === up) {
          t = get(n.surf, x, y, z + 1);
          if (t < 0) t = get(FLOOR, x, y, z + 1);
        } else if (d === down) {
          t = get(FLOOR, nx, ny, z);
          if (t < 0) t = get(n.surf, x, y, z - 1);
        } else t = get(n.surf, nx, ny, z);
      }
      link[i * 4 + d] = t;
    }
  }
  return { link, X, Y, Z, dead, cols, CK, highestBelow };
}
