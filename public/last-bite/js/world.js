// Builds a city: roads on a grid, and buildings, parks, yards and car parks in the blocks between.
import { WORLD, PLAYERS, THINGS } from './data.js';
import { Grid, TAU, clamp } from './util.js';

export const PITCH = 1000, ROAD = 100;               // road spacing, half width
export const ROADS = Array.from({ length: WORLD / PITCH }, (_, i) => PITCH / 2 + i * PITCH);
const WALL = 18, DOOR = 66, PANE = 74;

export function buildWorld(rand, arena) {
  const w = { things: [], grid: new Grid(WORLD, 200), rooms: [], floors: [], parks: [], lots: [], holes: [], lamps: [] };
  let id = 0;

  const add = (kind, x, y, hl, hw, ang = 0, extra) => {
    const def = THINGS[kind], t = { id: id++, kind, x, y, hl, hw, ang, cos: Math.cos(ang), sin: Math.sin(ang), hp: def.hp, max: def.hp, dead: false, hitT: 0, ...extra };
    t.reach = Math.hypot(hl, hw);
    w.things.push(t);
    const ex = Math.abs(hl * t.cos) + Math.abs(hw * t.sin), ey = Math.abs(hl * t.sin) + Math.abs(hw * t.cos);
    w.grid.addBox(t, x - ex, y - ey, x + ex, y + ey);
    return t;
  };
  const free = (x, y, r) => x > r && y > r && x < WORLD - r && y < WORLD - r && !w.grid.each(x - r, y - r, x + r, y + r, t => {
    const p = nearest(t, x, y); return p.d < r;
  });

  // One straight wall with openings: [{at, kind}], cut into bite-sized pieces.
  const wallLine = (x0, y0, len, vertical, openings) => {
    const put = (kind, a, b) => {
      const mid = (a + b) / 2, half = (b - a) / 2, thin = kind === 'wall' ? WALL / 2 : kind === 'door' ? 6 : 4;
      if (half < 2) return;
      vertical ? add(kind, x0, y0 + mid, thin, half, 0, { up: true }) : add(kind, x0 + mid, y0, half, thin);
    };
    const solid = (a, b) => { const n = Math.max(1, Math.round((b - a) / 74)); for (let i = 0; i < n; i++) put('wall', a + (b - a) * i / n, a + (b - a) * (i + 1) / n); };
    let from = 0;
    for (const o of openings.sort((a, b) => a.at - b.at)) {
      const half = (o.kind === 'door' ? DOOR : PANE) / 2;
      if (o.at - half < from + 12 || o.at + half > len - 12) continue;
      solid(from, o.at - half); put(o.kind, o.at - half, o.at + half); from = o.at + half;
    }
    solid(from, len);
  };

  const building = (x, y, bw, bh) => {
    const cols = bw > 430 ? 3 : 2, inner = [];
    let cx = 0;
    for (let i = 0; i < cols - 1; i++) { cx += bw / cols + rand.range(-22, 22); inner.push(Math.round(cx)); }
    const xs = [0, ...inner, bw], hall = cols === 3 ? 1 : rand.int(0, 1);
    w.floors.push({ x, y, w: bw, h: bh, tone: rand.int(0, 2) });
    const top = [], bottom = [], left = [], right = [];
    top.push({ at: (xs[hall] + xs[hall + 1]) / 2, kind: 'door' });
    bottom.push({ at: (xs[hall] + xs[hall + 1]) / 2, kind: rand.chance(0.6) ? 'door' : 'glass' });
    for (let i = 0; i < cols; i++) if (i !== hall) for (const side of [top, bottom]) if (rand.chance(0.55)) side.push({ at: (xs[i] + xs[i + 1]) / 2, kind: 'glass' });
    for (const side of [left, right]) { side.push({ at: bh * 0.28, kind: 'glass' }); side.push({ at: bh * 0.72, kind: rand.chance(0.3) ? 'door' : 'glass' }); }
    wallLine(x, y, bw, false, top); wallLine(x, y + bh, bw, false, bottom);
    wallLine(x, y, bh, true, left); wallLine(x + bw, y, bh, true, right);
    for (const ix of inner) wallLine(x + ix, y, bh, true, [{ at: bh * rand.pick([0.3, 0.5, 0.7]), kind: 'door' }]);
    for (let i = 0; i < cols; i++) {
      const rx = x + xs[i] + 14, rw = xs[i + 1] - xs[i] - 28, ry = y + 14, rh = bh - 28;
      w.rooms.push({ x: rx + 14, y: ry + 14, w: rw - 28, h: rh - 28, hall: i === hall });
      if (i === hall) continue;
      const spots = rand.shuffle([[rx + 30, ry + 26], [rx + rw - 30, ry + 26], [rx + 30, ry + rh - 26], [rx + rw - 30, ry + rh - 26]]);
      const n = rand.int(2, 4);
      for (let k = 0; k < n; k++) {
        const roll = rand(), kind = k === 0 && roll < 0.2 ? 'safe' : k === 0 && roll < 0.36 ? 'fridge' : rand.chance(0.55) ? 'desk' : 'crate';
        const [hl, hw] = kind === 'desk' ? [30, 18] : kind === 'fridge' ? [20, 18] : kind === 'safe' ? [18, 18] : [17, 17];
        const [sx, sy] = spots[k];
        if (nearDoor(sx, sy, 42)) continue;
        add(kind, sx, sy, hl, hw, kind === 'crate' ? rand.range(-0.3, 0.3) : 0);
      }
    }
  };
  const nearDoor = (x, y, r) => w.grid.each(x - r, y - r, x + r, y + r, t => t.kind === 'door' && nearest(t, x, y).d < r);
  const car = (x, y, ang) => { if (free(x, y, 72)) add('car', x, y, 52, 25, ang, { paint: rand.int(0, 6), model: rand.int(0, 2) }); };
  const tree = (x, y) => { if (free(x, y, 40)) add('tree', x, y, 13, 13, rand.range(0, TAU), { crown: rand.range(38, 58), round: true }); };
  const park = (x, y, pw, ph) => {
    w.parks.push({ x, y, w: pw, h: ph });
    for (let i = 0; i < pw * ph / 21000 * arena.tree; i++) tree(rand.range(x + 40, x + pw - 40), rand.range(y + 40, y + ph - 40));
    for (let i = 0; i < 2; i++) { const cx = rand.range(x + 60, x + pw - 60), cy = rand.range(y + 60, y + ph - 60); if (free(cx, cy, 45)) add('crate', cx, cy, 17, 17, rand.range(-0.5, 0.5)); }
  };
  const yard = (x, y, pw, ph) => {
    w.lots.push({ x, y, w: pw, h: ph, yard: true });
    for (let i = 0; i < 9; i++) {
      const cx = rand.range(x + 100, x + pw - 100), cy = rand.range(y + 100, y + ph - 100), up = rand.chance(0.5);
      if (free(cx, cy, 112)) add('container', cx, cy, 86, 34, up ? Math.PI / 2 : 0, { paint: rand.int(0, 4) });
    }
    for (let i = 0; i < 5; i++) { const cx = rand.range(x + 40, x + pw - 40), cy = rand.range(y + 40, y + ph - 40); if (free(cx, cy, 40)) add('crate', cx, cy, 17, 17, rand.range(-0.5, 0.5)); }
  };
  const carPark = (x, y, pw, ph) => {
    w.lots.push({ x, y, w: pw, h: ph });
    for (let row = 0; row < 2; row++) for (let cx = x + 70; cx < x + pw - 50; cx += 105) if (rand.chance(0.55 * arena.car)) car(cx, y + (row ? ph - 90 : 90), Math.PI / 2 * (rand.chance(0.5) ? 1 : -1) + rand.range(-0.08, 0.08));
  };

  const spans = [[0, 400], ...Array.from({ length: ROADS.length - 1 }, (_, i) => [600 + i * PITCH, 1400 + i * PITCH]), [WORLD - 400, WORLD]];
  for (const [y0, y1] of spans) for (const [x0, x1] of spans) {
    const bw = x1 - x0, bh = y1 - y0;
    if (bw < 500 || bh < 500) {
      const small = bw < 500 && bh < 500;
      if (!small && rand.chance(0.55 * arena.house)) {
        const long = rand.int(300, 420), short = rand.int(220, 250);
        bw > bh ? building(x0 + rand.int(100, bw - long - 100), y0 + 75, long, short) : building(x0 + 75, y0 + rand.int(100, bh - long - 100), short, long);
      } else if (arena.container && rand.chance(0.6)) yard(x0 + 30, y0 + 30, bw - 60, bh - 60);
      else park(x0 + 30, y0 + 30, bw - 60, bh - 60);
      continue;
    }
    const roll = rand() * (1 + arena.container * 0.8);
    if (roll < 0.42 * arena.house) building(x0 + rand.int(90, 150), y0 + rand.int(90, 200), rand.int(480, 560), rand.int(320, 420));
    else if (roll < 0.68 * arena.house) {
      building(x0 + 80, y0 + rand.int(90, 130), rand.int(280, 310), rand.int(260, 330));
      building(x0 + 450, y0 + rand.int(330, 400), rand.int(270, 290), rand.int(260, 310));
      if (arena.tree) for (let i = 0; i < 4 * arena.tree; i++) tree(rand.range(x0 + 450, x1 - 50), rand.range(y0 + 50, y0 + 270));
    } else if (roll < 0.86) park(x0 + 60, y0 + 60, bw - 120, bh - 120);
    else if (roll < 1) carPark(x0 + 90, y0 + 150, bw - 180, bh - 300);
    else yard(x0 + 50, y0 + 50, bw - 100, bh - 100);
  }

  // Abandoned cars on the roads, kept off the crossings.
  for (let i = 0; i < 46 * arena.car; i++) {
    const road = rand.pick(ROADS), along = rand.range(60, WORLD - 60), lane = rand.pick([-48, 48]) + rand.range(-14, 14), a = rand.range(-0.6, 0.6) * rand();
    if (ROADS.some(r => Math.abs(r - along) < 190)) continue;
    rand.chance(0.5) ? car(road + lane, along, Math.PI / 2 + a + (rand.chance(0.5) ? Math.PI : 0)) : car(along, road + lane, a + (rand.chance(0.5) ? Math.PI : 0));
  }
  for (const rx of ROADS) for (const ry of ROADS) for (const [sx, sy] of [[-1, -1], [1, 1]]) w.lamps.push({ x: rx + sx * 122, y: ry + sy * 122 });

  // Manholes, well apart and clear of everything. The gap relaxes until all fifty fit.
  for (let gap = 520, tries = 0; w.holes.length < PLAYERS; tries++) {
    if (tries > 500) { tries = 0; gap *= 0.88; }
    const x = rand.range(110, WORLD - 110), y = rand.range(110, WORLD - 110);
    if (inFloor(w, x, y, 60) || !free(x, y, 64) || w.holes.some(h => (h.x - x) ** 2 + (h.y - y) ** 2 < gap * gap)) continue;
    w.holes.push({ x, y, r: 46, open: 0 });
  }
  w.free = free;
  return w;
}

export const inFloor = (w, x, y, pad = 0) => w.floors.some(f => x > f.x - pad && y > f.y - pad && x < f.x + f.w + pad && y < f.y + f.h + pad);

// Closest point on a thing's edge to (x, y): direction out of it and distance (negative inside).
const hit = { nx: 0, ny: 0, d: 0 };
export function nearest(t, x, y) {
  const dx = x - t.x, dy = y - t.y;
  if (t.round) { const d = Math.hypot(dx, dy) || 1; hit.nx = dx / d; hit.ny = dy / d; hit.d = d - t.hl; return hit; }
  const lx = dx * t.cos + dy * t.sin, ly = -dx * t.sin + dy * t.cos;
  const cx = clamp(lx, -t.hl, t.hl), cy = clamp(ly, -t.hw, t.hw);
  let nx = lx - cx, ny = ly - cy, d = Math.hypot(nx, ny);
  if (d > 1e-6) { nx /= d; ny /= d; } else {
    const px = t.hl - Math.abs(lx), py = t.hw - Math.abs(ly);
    if (px < py) { nx = Math.sign(lx) || 1; ny = 0; d = -px; } else { nx = 0; ny = Math.sign(ly) || 1; d = -py; }
  }
  hit.nx = nx * t.cos - ny * t.sin; hit.ny = nx * t.sin + ny * t.cos; hit.d = d;
  return hit;
}

// Is there something solid on the straight line between two points?
export function blocked(w, x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(len / 9);
  for (let i = 1; i < n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    const cell = w.grid.cells[w.grid.at(y) * w.grid.n + w.grid.at(x)];
    for (const t of cell) if (!t.dead && t.kind !== 'tree' && t.kind !== 'crate' && t.kind !== 'desk' && nearest(t, x, y).d < 0) return t;
  }
  return null;
}
