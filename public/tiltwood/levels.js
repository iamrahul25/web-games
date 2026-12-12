/*
 * Tiltwood levels. Each level is a seeded wooden maze: a grid maze is carved, a few walls are knocked out to make
 * loops, then keys + gates, a checkpoint, slippery frost and slow moss are placed, and holes are dropped in one at a
 * time. Every hole is kept only if the marble can still roll from the start, past every key, to the cup with room to
 * spare (the "margin" below), checked on a fine grid of marble-centre positions. So every level can be finished.
 * Pure functions: no DOM. game.js builds the 3D scene from what buildLevel returns.
 */

export const K = {
  BALL_R: 0.2, // marble radius (a maze cell is 1 x 1)
  HOLE_R: 0.27, // hole radius
  WALL_T: 0.12, // wall thickness
  FRAME_T: 0.32, // outer frame thickness
  RES: 0.05, // solver grid step
};

// name, world, cols, rows, holes, opts
// opts: m = margin kept around holes on the safe route, b = share of extra openings, key = 0|1|2, cp = checkpoint,
//       frost / moss = patches, tip = first-time note
const S = (name, w, c, r, holes, o = {}) => ({ name, w, c, r, holes, m: 0.12, b: 0.12, key: 0, cp: 0, frost: 0, moss: 0, ...o });

export const SPECS = [
  // ---- Maple Morning ----
  S('First Roll', 0, 3, 5, 0, { b: 0.25, tip: 'Drag anywhere (or tilt your phone) to tip the board. Roll the marble into the glowing cup.' }),
  S('Gentle Turns', 0, 4, 6, 2, { m: 0.15, tip: 'Small tilts, smooth rolls. Ease off before the corners.' }),
  S('Mind the Holes', 0, 4, 6, 4, { m: 0.14, tip: 'Holes swallow the marble. A fall costs a star, never the level.' }),
  S('Honey Path', 0, 4, 7, 6, { m: 0.13 }),
  S('Halfway Home', 0, 5, 7, 7, { cp: 1, m: 0.13, tip: 'Roll over the teal ring to save a checkpoint. Falls bring you back there.' }),
  S('Maple Run', 0, 5, 8, 9, { cp: 1, m: 0.12 }),
  // ---- Rosewood ----
  S('Golden Key', 1, 5, 8, 7, { key: 1, m: 0.12, tip: 'Grab the key to lower the golden gate.' }),
  S('Rose Garden', 1, 5, 8, 11, { m: 0.11 }),
  S('Thorny Lane', 1, 6, 8, 13, { cp: 1, m: 0.1 }),
  S('Latch & Loop', 1, 6, 9, 12, { key: 1, cp: 1, m: 0.1 }),
  S('Petal Drift', 1, 6, 9, 15, { m: 0.09, b: 0.16 }),
  S('Crimson Coil', 1, 6, 9, 16, { key: 1, cp: 1, m: 0.09 }),
  // ---- Sage Grove ----
  S('Soft Moss', 2, 6, 9, 12, { moss: 2, m: 0.1, tip: 'Green moss slows the marble right down. A good place to line up.' }),
  S('Fern Hollow', 2, 6, 10, 15, { moss: 2, cp: 1, m: 0.09 }),
  S('Glass Frost', 2, 6, 10, 14, { frost: 2, m: 0.1, tip: 'Frosted glass is slippery. Brake early and tilt gently.' }),
  S('Dewdrop', 2, 6, 10, 17, { frost: 1, moss: 1, key: 1, m: 0.09 }),
  S('Willow Bend', 2, 6, 10, 19, { frost: 2, cp: 1, m: 0.08 }),
  S('Sage Spiral', 2, 7, 10, 20, { moss: 2, key: 1, cp: 1, m: 0.08 }),
  // ---- Twilight Walnut ----
  S('Lantern Light', 3, 7, 10, 20, { cp: 1, m: 0.08 }),
  S("Owl's Path", 3, 7, 10, 22, { key: 1, frost: 2, m: 0.08 }),
  S('Starless Night', 3, 7, 11, 24, { moss: 2, cp: 1, m: 0.07 }),
  S('Twin Keys', 3, 7, 11, 20, { key: 2, m: 0.08, tip: 'Two keys, two gates. The silver key comes first, then the gold.' }),
  S('Moonlit Maze', 3, 7, 11, 25, { frost: 2, cp: 1, m: 0.07 }),
  S('Nightjar', 3, 7, 11, 26, { key: 1, cp: 1, moss: 1, frost: 1, m: 0.07 }),
  // ---- Ebony & Gold ----
  S('Ebony Gate', 4, 7, 11, 26, { key: 2, cp: 1, m: 0.07 }),
  S('Gilded Edge', 4, 7, 12, 28, { frost: 2, cp: 1, m: 0.06 }),
  S('Golden Hour', 4, 7, 12, 28, { key: 1, cp: 1, moss: 2, frost: 1, m: 0.06 }),
  S('Midas Run', 4, 7, 12, 30, { key: 2, cp: 1, m: 0.06 }),
  S('Obsidian', 4, 7, 12, 32, { key: 1, frost: 2, cp: 1, m: 0.05 }),
  S('Grand Labyrinth', 4, 7, 12, 34, { key: 2, cp: 1, frost: 2, moss: 1, m: 0.05, b: 0.1 }),
];

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Distance from point to axis-aligned rect {x0,y0,x1,y1}. */
export function rectDist(px, py, r) {
  const dx = Math.max(r.x0 - px, 0, px - r.x1), dy = Math.max(r.y0 - py, 0, py - r.y1);
  return Math.hypot(dx, dy);
}

/** Build level i (0-based). Deterministic. */
export function buildLevel(i) {
  const sp = SPECS[i];
  // try a few seeds until every rule holds (the first one nearly always does)
  for (let t = 0; t < 12; t++) {
    const L = tryBuild(sp, 7919 * (i + 1) + 104729 * t);
    if (L) return L;
  }
  return tryBuild({ ...sp, key: 0, holes: Math.floor(sp.holes / 2) }, 31 * (i + 1)) ;
}

function tryBuild(sp, seed) {
  const R = rng(seed);
  const C = sp.c, RW = sp.r, N = C * RW;
  const id = (x, y) => y * C + x;
  // walls: h[y][x] = wall on line y above cell row y (y in 0..RW), v[y][x] = wall on line x left of cell col x
  const h = Array.from({ length: RW + 1 }, () => Array(C).fill(true));
  const v = Array.from({ length: RW }, () => Array(C + 1).fill(true));
  const nbrs = (x, y) => {
    const out = [];
    if (y > 0) out.push([x, y - 1, 'h', x, y]);
    if (y < RW - 1) out.push([x, y + 1, 'h', x, y + 1]);
    if (x > 0) out.push([x - 1, y, 'v', x, y]);
    if (x < C - 1) out.push([x + 1, y, 'v', x + 1, y]);
    return out;
  };
  const isOpen = (e) => (e[2] === 'h' ? !h[e[4]][e[3]] : !v[e[4]][e[3]]);
  const setWall = (e, on) => { if (e[2] === 'h') h[e[4]][e[3]] = on; else v[e[4]][e[3]] = on; };

  // 1. carve a perfect maze (iterative backtracker, with a bias for straight runs like a real labyrinth board)
  const sx = Math.floor(R() * C), sy = 0;
  const seen = new Uint8Array(N);
  const stack = [[sx, sy, -1]];
  seen[id(sx, sy)] = 1;
  while (stack.length) {
    const top = stack[stack.length - 1];
    const opts = nbrs(top[0], top[1]).filter((e) => !seen[id(e[0], e[1])]);
    if (!opts.length) { stack.pop(); continue; }
    let pick = opts[Math.floor(R() * opts.length)];
    const straight = opts.find((e) => e[2] === top[2]);
    if (straight && R() < 0.35) pick = straight;
    setWall(pick, false);
    seen[id(pick[0], pick[1])] = 1;
    stack.push([pick[0], pick[1], pick[2]]);
  }

  const bfsCells = (from, blocked) => {
    const d = new Int32Array(N).fill(-1), par = new Int32Array(N).fill(-1);
    const q = [from]; d[from] = 0;
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi], x = c % C, y = (c / C) | 0;
      for (const e of nbrs(x, y)) {
        if (!isOpen(e)) continue;
        const n = id(e[0], e[1]);
        if (d[n] >= 0 || (blocked && blocked(c, n))) continue;
        d[n] = d[c] + 1; par[n] = c; q.push(n);
      }
    }
    return { d, par };
  };
  // 3. braid: open some extra walls inside one component (loops make it feel like a board, not a corridor maze)
  const braidWalls = (comp) => {
  const extra = Math.round(sp.b * N);
  for (let k = 0, tries = 0; k < extra && tries < 400; tries++) {
    const x = Math.floor(R() * C), y = Math.floor(R() * RW);
    const ns = nbrs(x, y).filter((e) => !isOpen(e) && comp[id(e[0], e[1])] === comp[id(x, y)]);
    // prefer dead ends
    const deg = nbrs(x, y).filter(isOpen).length;
    if (!ns.length || (deg > 1 && R() < 0.6)) continue;
    setWall(ns[Math.floor(R() * ns.length)], false);
    k++;
  }
  };
  const start = id(sx, sy);
  // with no gates, open the loops first so the goal is the farthest cell of the finished board
  if (!sp.key) braidWalls(new Int8Array(N));
  let { d: d0, par: p0 } = bfsCells(start);
  // goal: the farthest cell in the bottom half
  let goal = start, best = -1;
  for (let c = 0; c < N; c++) if (((c / C) | 0) >= RW / 2 && d0[c] > best) { best = d0[c]; goal = c; }
  const path = [];
  for (let c = goal; c >= 0; c = p0[c]) path.push(c);
  path.reverse();
  if (path.length < 4) return null;

  // 2. gates on the main path (each edge of a perfect maze is a bridge, so a gate splits the board)
  const gates = [];
  const fr = sp.key === 2 ? [0.38, 0.78] : sp.key === 1 ? [0.62] : [];
  for (const f of fr) {
    const k = Math.max(1, Math.min(path.length - 2, Math.round(f * (path.length - 1))));
    gates.push([path[k - 1], path[k]]);
  }
  const gateKey = (a, b) => (a < b ? a + ',' + b : b + ',' + a);
  const gateSet = new Set(gates.map(([a, b]) => gateKey(a, b)));
  // component of each cell with gates shut: 0 = start side
  const comp = new Int8Array(N).fill(-1);
  {
    let label = 0;
    const seeds = [start, ...gates.map((g) => g[1])];
    for (const s0 of seeds) {
      const { d } = bfsCells(s0, (a, b) => gateSet.has(gateKey(a, b)));
      for (let c = 0; c < N; c++) if (d[c] >= 0 && comp[c] < 0) comp[c] = label;
      label++;
    }
  }

  if (sp.key) braidWalls(comp);
  ({ d: d0, par: p0 } = bfsCells(start));
  const mainPath = [];
  for (let c = goal; c >= 0; c = p0[c]) mainPath.push(c);
  mainPath.reverse();
  const onPath = new Uint8Array(N);
  mainPath.forEach((c) => (onPath[c] = 1));

  const cx = (c) => (c % C) + 0.5, cy = (c) => ((c / C) | 0) + 0.5;
  const taken = new Set([start, goal]);

  // 4. keys: in their component, as far from the main path as possible (a side trip)
  const keys = [];
  for (let g = 0; g < gates.length; g++) {
    // distance from the main path within comp g
    const dist = new Int32Array(N).fill(-1);
    const q = [];
    for (const c of mainPath) if (comp[c] === g) { dist[c] = 0; q.push(c); }
    for (let qi = 0; qi < q.length; qi++) {
      const c = q[qi];
      for (const e of nbrs(c % C, (c / C) | 0)) {
        const n = id(e[0], e[1]);
        if (!isOpen(e) || dist[n] >= 0 || comp[n] !== g) continue;
        dist[n] = dist[c] + 1; q.push(n);
      }
    }
    let kc = -1, kb = -1;
    for (let c = 0; c < N; c++) {
      if (comp[c] !== g || taken.has(c)) continue;
      const score = dist[c] * 10 + d0[c] * 0.5 + R();
      if (score > kb) { kb = score; kc = c; }
    }
    if (kc < 0) return null;
    taken.add(kc);
    keys.push({ x: cx(kc), y: cy(kc), k: g, cell: kc });
  }

  // 5. checkpoint: the main-path cell about halfway
  let cp = null;
  if (sp.cp) {
    for (let off = 0; off < mainPath.length; off++) {
      const k = Math.round(mainPath.length * 0.5) + (off % 2 ? -1 : 1) * Math.ceil(off / 2);
      const c = mainPath[k];
      if (c === undefined || taken.has(c) || k < 2 || k > mainPath.length - 3) continue;
      cp = { x: cx(c), y: cy(c), cell: c };
      taken.add(c);
      break;
    }
  }

  // 6. patches of frost / moss on the main path
  const patches = [];
  const want = [...Array(sp.frost).fill('frost'), ...Array(sp.moss).fill('moss')];
  for (const type of want) {
    for (let tries = 0; tries < 60; tries++) {
      const c = mainPath[Math.floor((0.15 + R() * 0.7) * mainPath.length)];
      const w = 1 + Math.floor(R() * 2), hh = 1 + Math.floor(R() * 2);
      const x0 = Math.min(C - w, (c % C) - Math.floor(R() * w)), y0 = Math.min(RW - hh, ((c / C) | 0) - Math.floor(R() * hh));
      if (x0 < 0 || y0 < 0) continue;
      let ok = true;
      for (let y = y0; y < y0 + hh && ok; y++) for (let x = x0; x < x0 + w && ok; x++) if (taken.has(id(x, y))) ok = false;
      if (!ok) continue;
      if (patches.some((p) => x0 < p.x1 + 1 && x0 + w > p.x0 - 1 && y0 < p.y1 + 1 && y0 + hh > p.y0 - 1)) continue;
      patches.push({ x0: x0 + 0.04, y0: y0 + 0.04, x1: x0 + w - 0.04, y1: y0 + hh - 0.04, type });
      break;
    }
  }

  // 7. wall rectangles (runs merged), gates separate
  const T = K.WALL_T, F = K.FRAME_T;
  const walls = [];
  const gateRects = [];
  const isGateEdge = (a, b) => gateSet.has(gateKey(a, b));
  for (let y = 1; y < RW; y++) {
    let run = -1;
    for (let x = 0; x <= C; x++) {
      const wall = x < C && h[y][x] && !isGateEdge(id(x, y - 1), id(x, y));
      if (x < C && isGateEdge(id(x, y - 1), id(x, y))) {
        const g = gates.findIndex((gg) => gateKey(gg[0], gg[1]) === gateKey(id(x, y - 1), id(x, y)));
        gateRects.push({ x0: x, y0: y - T / 2, x1: x + 1, y1: y + T / 2, k: g, dir: 'h' });
      }
      if (wall && run < 0) run = x;
      if (!wall && run >= 0) {
        walls.push({ x0: Math.max(0, run - T / 2), y0: y - T / 2, x1: Math.min(C, x + T / 2), y1: y + T / 2 });
        run = -1;
      }
    }
  }
  for (let x = 1; x < C; x++) {
    let run = -1;
    for (let y = 0; y <= RW; y++) {
      const wall = y < RW && v[y][x] && !isGateEdge(id(x - 1, y), id(x, y));
      if (y < RW && isGateEdge(id(x - 1, y), id(x, y))) {
        const g = gates.findIndex((gg) => gateKey(gg[0], gg[1]) === gateKey(id(x - 1, y), id(x, y)));
        gateRects.push({ x0: x - T / 2, y0: y, x1: x + T / 2, y1: y + 1, k: g, dir: 'v' });
      }
      if (wall && run < 0) run = y;
      if (!wall && run >= 0) {
        walls.push({ x0: x - T / 2, y0: Math.max(0, run - T / 2), x1: x + T / 2, y1: Math.min(RW, y + T / 2) });
        run = -1;
      }
    }
  }
  const frame = [
    { x0: -F, y0: -F, x1: 0, y1: RW + F },
    { x0: C, y0: -F, x1: C + F, y1: RW + F },
    { x0: 0, y0: -F, x1: C, y1: 0 },
    { x0: 0, y0: RW, x1: C, y1: RW + F },
  ];

  // 8. solver grid of marble-centre positions
  const res = K.RES, gw = Math.round(C / res) + 1, gh = Math.round(RW / res) + 1, GN = gw * gh;
  const wallBlock = new Uint8Array(GN);
  const gateBlock = gates.map(() => new Uint8Array(GN));
  const clearW = K.BALL_R + 0.015;
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const px = gx * res, py = gy * res, k = gy * gw + gx;
    if (px < clearW || py < clearW || px > C - clearW || py > RW - clearW) { wallBlock[k] = 1; continue; }
    for (const w of walls) if (rectDist(px, py, w) < clearW) { wallBlock[k] = 1; break; }
    for (const gr of gateRects) if (rectDist(px, py, gr) < clearW) gateBlock[gr.k][k] = 1;
  }
  const holeBlock = new Uint16Array(GN);
  const g2 = (x, y) => Math.round(y / res) * gw + Math.round(x / res);
  const startPt = { x: cx(start), y: cy(start) }, goalPt = { x: cx(goal), y: cy(goal) };
  const DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  const bfs = (from, open) => {
    const par = new Int32Array(GN).fill(-2);
    const q = new Int32Array(GN);
    let qh = 0, qt = 0;
    par[from] = -1; q[qt++] = from;
    while (qh < qt) {
      const c = q[qh++], x = c % gw, y = (c / gw) | 0;
      for (let di = 0; di < 4; di++) {
        const nx = x + DIRS[di][0], ny = y + DIRS[di][1];
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        const n = ny * gw + nx;
        if (par[n] !== -2 || wallBlock[n] || holeBlock[n]) continue;
        let gated = false;
        for (let g = 0; g < gateBlock.length; g++) if (!open[g] && gateBlock[g][n]) { gated = true; break; }
        if (gated) continue;
        par[n] = c; q[qt++] = n;
      }
    }
    return par;
  };
  const trace = (par, to) => {
    const out = [];
    for (let c = to; c >= 0; c = par[c]) out.push({ x: (c % gw) * res, y: ((c / gw) | 0) * res });
    return out.reverse();
  };
  /** Route start -> key0 -> key1 -> goal, opening gates as keys are taken. null if blocked. */
  const route = () => {
    const legs = [...keys.map((k) => k), goalPt];
    const open = gates.map(() => false);
    let from = g2(startPt.x, startPt.y);
    const pts = [];
    for (let l = 0; l < legs.length; l++) {
      const par = bfs(from, open);
      const to = g2(legs[l].x, legs[l].y);
      if (par[to] === -2) return null;
      if (l === legs.length - 1 && cp && par[g2(cp.x, cp.y)] === -2) return null;
      pts.push(...trace(par, to));
      from = to;
      if (l < keys.length) open[l] = true;
    }
    return pts;
  };
  let rt = route();
  if (!rt) return null;
  // the gates must really block: with all gates shut the goal (and later keys) must be out of reach
  if (gates.length) {
    const par = bfs(g2(startPt.x, startPt.y), gates.map(() => false));
    if (par[g2(goalPt.x, goalPt.y)] !== -2) return null;
    if (keys[1] && par[g2(keys[1].x, keys[1].y)] !== -2) return null;
  }

  // 9. holes
  const holes = [];
  const HR = K.HOLE_R;
  // the safe route keeps the marble's centre this far from every hole centre: the rim plus room for a wobble
  const blockR = HR + sp.m + 0.07;
  const mark = (hx, hy, d) => {
    const r = Math.ceil(blockR / res);
    const gx0 = Math.round(hx / res), gy0 = Math.round(hy / res);
    for (let y = gy0 - r; y <= gy0 + r; y++) for (let x = gx0 - r; x <= gx0 + r; x++) {
      if (x < 0 || y < 0 || x >= gw || y >= gh) continue;
      if (Math.hypot(x * res - hx, y * res - hy) < blockR) holeBlock[y * gw + x] += d;
    }
  };
  const special = [startPt, goalPt, ...keys, ...(cp ? [cp] : [])];
  const deadEnds = [];
  for (let c = 0; c < N; c++) if (!taken.has(c) && nbrs(c % C, (c / C) | 0).filter(isOpen).length === 1) deadEnds.push(c);
  const okSpot = (x, y) => {
    if (x < HR + 0.05 || y < HR + 0.05 || x > C - HR - 0.05 || y > RW - HR - 0.05) return false;
    for (const w of walls) if (rectDist(x, y, w) < HR + 0.02) return false;
    for (const gr of gateRects) if (rectDist(x, y, gr) < HR + 0.06) return false;
    for (const o of holes) if (Math.hypot(o.x - x, o.y - y) < 2 * HR + 0.14) return false;
    for (const s of special) if (Math.hypot(s.x - x, s.y - y) < 0.85) return false;
    for (const p of patches) if (rectDist(x, y, p) < HR + 0.05) return false;
    return true;
  };
  let fails = 0;
  while (holes.length < sp.holes && fails < 260) {
    let x, y;
    const roll = R();
    if (roll < 0.5 && rt.length) {
      // beside the safe route: the holes you have to steer around
      const p = rt[Math.floor((0.05 + R() * 0.9) * rt.length)];
      const a = R() * Math.PI * 2, r = 0.25 + R() * 0.3;
      x = p.x + Math.cos(a) * r; y = p.y + Math.sin(a) * r;
    } else if (roll < 0.72 && deadEnds.length) {
      const c = deadEnds[Math.floor(R() * deadEnds.length)];
      x = cx(c) + (R() - 0.5) * 0.3; y = cy(c) + (R() - 0.5) * 0.3;
    } else {
      x = R() * C; y = R() * RW;
    }
    if (!okSpot(x, y)) { fails++; continue; }
    mark(x, y, 1);
    const nr = route();
    if (!nr) { mark(x, y, -1); fails++; continue; }
    holes.push({ x, y });
    rt = nr;
  }
  if (holes.length < sp.holes * 0.55) return null;

  // the line a careful player would take: same corridors, but it keeps away from rims and walls
  rt = safeRoute() || rt;
  function safeRoute() {
    // clearance (in grid steps) from walls, gates and the hole rims themselves
    const cl = new Int16Array(GN).fill(-1);
    const q = new Int32Array(GN);
    let qh = 0, qt = 0;
    for (let k = 0; k < GN; k++) {
      const x = (k % gw) * res, y = ((k / gw) | 0) * res;
      let blocked = wallBlock[k] === 1;
      for (let g = 0; g < gateBlock.length && !blocked; g++) blocked = gateBlock[g][k] === 1;
      for (let h2 = 0; h2 < holes.length && !blocked; h2++) blocked = Math.hypot(holes[h2].x - x, holes[h2].y - y) < HR;
      if (blocked) { cl[k] = 0; q[qt++] = k; }
    }
    while (qh < qt) {
      const c = q[qh++], x = c % gw, y = (c / gw) | 0;
      for (let di = 0; di < 4; di++) {
        const nx = x + DIRS[di][0], ny = y + DIRS[di][1];
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
        const n = ny * gw + nx;
        if (cl[n] >= 0) continue;
        cl[n] = cl[c] + 1; q[qt++] = n;
      }
    }
    const cost = (k) => 1 + 8 * Math.exp(-cl[k] / 4);
    const dijkstra = (from, to, open) => {
      const dist = new Float64Array(GN).fill(Infinity), par = new Int32Array(GN).fill(-1);
      const heap = [[0, from]]; dist[from] = 0;
      const push = (it) => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
      const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
      while (heap.length) {
        const [d, c] = pop();
        if (d > dist[c]) continue;
        if (c === to) break;
        const x = c % gw, y = (c / gw) | 0;
        for (const [ddx, ddy, w] of DIRS) {
          const nx = x + ddx, ny = y + ddy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          const n = ny * gw + nx;
          if (wallBlock[n] || holeBlock[n]) continue;
          let gated = false;
          for (let g = 0; g < gateBlock.length; g++) if (!open[g] && gateBlock[g][n]) { gated = true; break; }
          if (gated) continue;
          const nd = d + w * cost(n);
          if (nd < dist[n]) { dist[n] = nd; par[n] = c; push([nd, n]); }
        }
      }
      if (dist[to] === Infinity) return null;
      const out = [];
      for (let c = to; c >= 0; c = par[c]) out.push({ x: (c % gw) * res, y: ((c / gw) | 0) * res });
      return out.reverse();
    };
    const legs = [...keys, goalPt];
    const open = gates.map(() => false);
    let from = g2(startPt.x, startPt.y);
    const pts = [];
    for (let l = 0; l < legs.length; l++) {
      const to = g2(legs[l].x, legs[l].y);
      const leg = dijkstra(from, to, open);
      if (!leg) return null;
      pts.push(...leg);
      from = to;
      if (l < keys.length) open[l] = true;
    }
    return pts;
  }

  // route length -> par time
  let len = 0;
  for (let k = 1; k < rt.length; k++) len += Math.hypot(rt[k].x - rt[k - 1].x, rt[k].y - rt[k - 1].y);
  const turns = rt.length > 2 ? countTurns(rt) : 0;
  const par = Math.ceil(3 + len * 0.6 + turns * 0.35 + holes.length * 0.1 + keys.length * 1.5);

  return {
    name: sp.name, world: sp.w, c: C, r: RW, tip: sp.tip || '',
    start: startPt, goal: goalPt, walls, frame, gates: gateRects, keys: keys.map(({ x, y, k }) => ({ x, y, k })),
    cp: cp ? { x: cp.x, y: cp.y } : null, holes, patches, par, route: simplify(rt), len,
  };
}

function countTurns(rt) {
  let n = 0, pd = null;
  for (let k = 4; k < rt.length; k += 4) {
    const dx = Math.sign(Math.round((rt[k].x - rt[k - 4].x) * 100)), dy = Math.sign(Math.round((rt[k].y - rt[k - 4].y) * 100));
    const d = dx + ',' + dy;
    if (pd && d !== pd) n++;
    pd = d;
  }
  return n / 2;
}

/** Thin the solver's route to every 3rd point (the autoplay test bot steers along it). */
function simplify(rt) {
  const out = [];
  for (let k = 0; k < rt.length; k += 3) out.push(rt[k]);
  if (rt.length) out.push(rt[rt.length - 1]);
  return out;
}
