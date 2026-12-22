import { Rng, V3, v3 } from './math';

export type Mat = 'concrete' | 'plaster' | 'asphalt' | 'pavers' | 'metal' | 'container' | 'brick' | 'wood' | 'glass' | 'glow' | 'plain';
export type Surface = 'stone' | 'metal' | 'wood';
export interface Box { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number; mat: Mat; tint: number; solid: boolean; pen: number; keepTop?: boolean }
export interface Cyl { x: number; y: number; z: number; r: number; h: number; axis: 'x' | 'y' | 'z'; mat: Mat; tint: number }
export interface Lamp { x: number; y: number; z: number; power: number }
export interface Rect { x0: number; z0: number; x1: number; z1: number }
export interface Spot { p: V3; yaw: number }
export interface GameMap {
  id: string; name: string; w: number; d: number; boxes: Box[]; cyls: Cyl[]; lamps: Lamp[];
  sites: { A: Rect; B: Rect }; tSpawns: Spot[]; ctSpawns: Spot[]; tZone: Rect; ctZone: Rect;
  callouts: { n: string; r: Rect }[]; rows: string[];
  routes: Record<'A' | 'B', V3[][]>; entrances: Record<'A' | 'B' | 'mid', V3[]>;
  spawnHint: V3; targets?: V3[];
}
export const SUN = (() => { const l = Math.hypot(0.62, 1, 0.38); return v3(0.62 / l, 1 / l, 0.38 / l); })();
export const CELL = 2;

const wallFull = '############';
const R = (b: string, l: string, m: string, r: string, a: string) => '#' + b + l + m + r + a + '#';
const DEPOT = [
  '#'.repeat(44),
  R('............', '###', '............', '###', '............'),
  R('.X.......x..', '###', '............', '###', '..x......XX.'),
  R('............', '...', '............', '...', '............'),
  R('............', '...', '...x....x...', '...', '............'),
  R('.....x...x..', '###', '............', '###', '.x...x......'),
  R('............', '###', '###......###', '###', '............'),
  R('x...........', '###', '###......###', '###', '............'),
  R('..X......x..', '###', '###......###', '###', '..x......x..'),
  R('............', '###', '###..xx..###', '###', '............'),
  R('###..####...', '###', '###......###', '###', '...####.....'),
  R('###oo####...', '###', '###......###', '###', '...####.....'),
  R('###oo####...', '###', '###......###', '###', '...####.....'),
  R('###oo####...', '...', '.x..........', '...', '...####.....'),
  R('###oo####...', '...', '............', '...', '...####..x..'),
  R('###oo#######', '###', '###......###', '###', '#######.....'),
  R('###oo#######', '###', '###......###', '###', '#######.....'),
  R('###ooooooooo', 'ooo', 'ooo..xx..###', '###', '#######.....'),
  R('###ooooooooo', 'ooo', 'ooo......###', '###', '#######.....'),
  R('###oo#######', '###', '###......###', '###', '#######.....'),
  R('###oo#######', '###', '###......###', '###', '#######x....'),
  R('###oo#######', '###', '###......###', '###', '#######.....'),
  R('#........###', '###', '###......###', '###', '#####.......'),
  R('#........###', '###', '###......###', '###', '#####.......'),
  R('#..x.....###', '###', '###......###', '###', '#####..X....'),
  R('#...........', '...', '............', '...', '............'),
  R('#...........', '...', '............', '...', '......x.....'),
  R('#######.....', '...', '............', '...', '.....#######'),
  R(wallFull, '###', '............', '###', wallFull),
  R(wallFull, '###', '...x....x...', '###', wallFull),
  R(wallFull, '###', '............', '###', wallFull),
  R(wallFull, '###', '............', '###', wallFull),
  R(wallFull, '###', '............', '###', wallFull),
  '#'.repeat(44),
];
const RANGE = ['##############', ...Array.from({ length: 20 }, () => '#............#'), '##############'];

interface Style { k: string; mat: Mat; tint: number; h: number }
const S = (k: string, mat: Mat, tint: number, h: number): Style => ({ k, mat, tint, h });

function depotStyle(c: number, r: number): Style {
  if (r === 0 && c < 14) return S('n1', 'brick', 0xe8d8cc, 8);
  if (r === 0 && c < 30) return S('n2', 'concrete', 0xffffff, 9);
  if (r === 0) return S('n3', 'plaster', 0xffe2c0, 8);
  if (c === 0) return S('w', 'brick', 0xd8c4b8, 7);
  if (c === 43) return S('e', 'plaster', 0xffd9ae, 8);
  if (r > 27) return S('s', 'concrete', 0xf2ede2, 7.5);
  if (c < 13 && r >= 10 && r < 17) return S('bw', 'brick', 0xffeee0, 6.5);
  if (c < 13) return S('bs', 'plaster', 0xe9c9a0, 6);
  if (c < 20 && r < 13) return S('cw', 'concrete', 0xffffff, 7);
  if (c < 20) return S('mw', 'plaster', 0xffe9cf, 7);
  if (c < 31 && r < 13) return S('ce', 'plaster', 0xe8b988, 6.5);
  if (c < 31) return S('me', 'brick', 0xfff0e4, 7.5);
  if (r < 13) return S('as', 'concrete', 0xfff6e6, 5.5);
  return S('lo', 'plaster', 0xf4cfa0, 7);
}

const mkBox = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: Mat, tint = 0xffffff, solid = true, pen = 0): Box => ({ x0, y0, z0, x1, y1, z1, mat, tint, solid, pen });

/** Merge equal grid cells into as few rectangles as possible. */
function merge(rows: string[], key: (c: number, r: number) => string | null): { k: string; c0: number; r0: number; c1: number; r1: number }[] {
  const H = rows.length, W = rows[0].length, used = new Uint8Array(W * H), out: ReturnType<typeof merge> = [];
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
    const k = key(c, r);
    if (k === null || used[r * W + c]) continue;
    let c1 = c + 1; while (c1 < W && !used[r * W + c1] && key(c1, r) === k) c1++;
    let r1 = r + 1;
    grow: while (r1 < H) { for (let i = c; i < c1; i++) if (used[r1 * W + i] || key(i, r1) !== k) break grow; r1++; }
    for (let j = r; j < r1; j++) for (let i = c; i < c1; i++) used[j * W + i] = 1;
    out.push({ k, c0: c, r0: r, c1, r1 });
  }
  return out;
}

const crateTints = [0xd9b48a, 0xc79a6c, 0xbfa58a];
const containerTints = [0x2f7f8f, 0xc4562e, 0x3f5f8a, 0xd0a030, 0x5c6b52];

export function buildMap(id: string): GameMap {
  return id === 'range' ? buildRange() : buildDepot();
}

function buildDepot(): GameMap {
  const rows = DEPOT, rng = new Rng(77), boxes: Box[] = [], cyls: Cyl[] = [], lamps: Lamp[] = [];
  const W = rows[0].length, H = rows.length;
  const at = (c: number, r: number) => (r < 0 || c < 0 || r >= H || c >= W ? '#' : rows[r][c]);
  const isWall = (c: number, r: number) => at(c, r) === '#';

  // Buildings
  const styles = new Map<string, Style>();
  for (const m of merge(rows, (c, r) => { if (!isWall(c, r)) return null; const s = depotStyle(c, r); styles.set(s.k, s); return s.k; })) {
    const s = styles.get(m.k)!;
    boxes.push(mkBox(m.c0 * 2, 0, m.r0 * 2, m.c1 * 2, s.h, m.r1 * 2, s.mat, s.tint));
  }
  // Floors
  const short = (c: number, r: number) => (r >= 13 && r <= 14 && c >= 26 && c <= 33) || (r >= 11 && r <= 12 && c >= 31 && c <= 33);
  const floorKey = (c: number, r: number) => {
    if (isWall(c, r)) return null;
    if (short(c, r)) return 'short';
    if (at(c, r) === 'o') return 'tun';
    if (r < 10 && c < 13) return 'b';
    if (r < 10 && c > 30) return 'a';
    if (r < 6) return 'ct';
    if (r > 24) return 't';
    if (c > 35) return 'long';
    return 'mid';
  };
  const floors: Record<string, [Mat, number, number]> = {
    short: ['concrete', 0xfff2dc, 1.2], tun: ['concrete', 0xb8b4ac, 0], b: ['concrete', 0xd8d2c6, 0], a: ['pavers', 0xffeedd, 0],
    ct: ['asphalt', 0xffffff, 0], t: ['asphalt', 0xfff4e6, 0], long: ['pavers', 0xffe6cc, 0], mid: ['pavers', 0xfff6ea, 0],
  };
  for (const m of merge(rows, floorKey)) { const [mat, tint, h] = floors[m.k]; boxes.push(mkBox(m.c0 * 2, -1, m.r0 * 2, m.c1 * 2, h, m.r1 * 2, mat, tint)); }
  // Covered passages
  for (const m of merge(rows, (c, r) => (at(c, r) === 'o' ? depotStyle(c, r).k : null))) {
    const s = depotStyle(m.c0, m.r0);
    boxes.push(mkBox(m.c0 * 2, 3.1, m.r0 * 2, m.c1 * 2, s.h, m.r1 * 2, s.mat, s.tint));
  }
  for (const [x, z] of [[10, 24], [10, 32], [10, 40], [17, 36], [25, 36], [33, 36]]) {
    lamps.push({ x, y: 2.95, z, power: 7 });
    boxes.push(mkBox(x - 0.5, 3.02, z - 0.12, x + 0.5, 3.1, z + 0.12, 'glow', 0xffe2b0, false));
  }
  // Stairs up to Short from Mid, and down to A
  for (let i = 0; i < 4; i++) {
    boxes.push(mkBox(50 + i * 0.5, 0, 26, 52, 0.3 * (i + 1), 30, 'concrete', 0xfff2dc));
    boxes.push(mkBox(62, 0, 20 + i * 0.5, 68, 0.3 * (i + 1), 22, 'concrete', 0xfff2dc));
  }
  // Bomb sites: a raised pad at A, a painted ring at B
  boxes.push(mkBox(67.5, 0, 7.5, 78.5, 0.3, 14.5, 'concrete', 0xf0e6d6), mkBox(68, 0.3, 8, 78, 0.6, 14, 'concrete', 0xfff4e2));
  const paint = (x0: number, z0: number, x1: number, z1: number, y: number, tint: number) => boxes.push(mkBox(x0, y, z0, x1, y + 0.012, z1, 'plain', tint, false));
  const ring = (r: Rect, y: number, t: number) => { const w = 0.18; paint(r.x0, r.z0, r.x1, r.z0 + w, y, t); paint(r.x0, r.z1 - w, r.x1, r.z1, y, t); paint(r.x0, r.z0 + w, r.x0 + w, r.z1 - w, y, t); paint(r.x1 - w, r.z0 + w, r.x1, r.z1 - w, y, t); };
  const sites = { A: { x0: 68, z0: 8, x1: 78, z1: 14 }, B: { x0: 8, z0: 8, x1: 18, z1: 14 } };
  ring({ x0: 68.3, z0: 8.3, x1: 77.7, z1: 13.7 }, 0.6, 0xe8a020); ring(sites.B, 0, 0xe8a020);
  // Letters on the ground, drawn from bars
  const letter = (x: number, z: number, y: number, bars: number[][]) => bars.forEach(([a, b, c, d]) => paint(x + a, z + b, x + c, z + d, y, 0xe8a020));
  letter(74.6, 9.2, 0.6, [[0, 0.3, 0.3, 2.2], [1.1, 0.3, 1.4, 2.2], [0.2, 0, 1.2, 0.3], [0.3, 1, 1.1, 1.25]]);
  letter(14.6, 9.2, 0, [[0, 0, 0.3, 2.2], [0.3, 0, 1.15, 0.3], [0.3, 0.95, 1.15, 1.25], [0.3, 1.9, 1.15, 2.2], [1.1, 0.2, 1.4, 1.02], [1.1, 1.18, 1.4, 2]]);

  // Cover
  const baseY = (x: number, z: number) => (x > 68 && x < 78 && z > 8 && z < 14 ? 0.6 : 0);
  const crate = (cx: number, cz: number, y: number, s: number, tint: number) => {
    const h = s / 2;
    boxes.push(mkBox(cx - h, y, cz - h, cx + h, y + s, cz + h, 'wood', tint, true, 1));
    const e = 0.06, t = 0.09; // frame edges
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) boxes.push(mkBox(cx + sx * h - (sx > 0 ? t : e), y, cz + sz * h - (sz > 0 ? t : e), cx + sx * h + (sx > 0 ? e : t), y + s + 0.03, cz + sz * h + (sz > 0 ? e : t), 'metal', 0x8a8f96, false));
  };
  for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (at(c, r) === 'x') {
    const x = c * 2 + 1, z = r * 2 + 1, y = baseY(x, z);
    crate(x, z, y, 1.5, rng.pick(crateTints));
    if (rng.chance(0.35)) crate(x + rng.range(-0.2, 0.2), z + rng.range(-0.2, 0.2), y + 1.5, 0.9, rng.pick(crateTints));
  }
  const container = (x0: number, z0: number, x1: number, z1: number, tint: number) => {
    boxes.push(mkBox(x0, 0, z0, x1, 2.5, z1, 'container', tint, true, 0));
    for (const y of [0, 2.42]) boxes.push(mkBox(x0 - 0.05, y, z0 - 0.05, x1 + 0.05, y + 0.12, z1 + 0.05, 'metal', 0x9aa0a8, false));
    for (const x of [x0, x1]) for (const z of [z0, z1]) boxes.push(mkBox(x - 0.09, 0, z - 0.09, x + 0.09, 2.56, z + 0.09, 'metal', 0x9aa0a8, false));
  };
  let ci = 0;
  for (const m of merge(rows, (c, r) => (at(c, r) === 'X' ? 'X' : null))) container(m.c0 * 2 - 0.4, m.r0 * 2 - 0.1, m.c1 * 2 + (m.c1 - m.c0 > 1 ? 0.6 : 1.4), m.r1 * 2 + 0.3, containerTints[ci++ % 5]);

  // Mid doors: thin steel, bullets pass through
  for (const [x0, x1, z] of [[38, 42.2, 16], [45.8, 50, 16], [38, 41, 41], [44, 50, 43]]) {
    boxes.push(mkBox(x0, 0, z, x1, 2.9, z + 0.14, 'container', 0x6d7f86, true, 1));
    boxes.push(mkBox(x0, 2.9, z - 0.05, x1, 3.05, z + 0.19, 'metal', 0x9aa0a8, false));
  }
  // Concrete barriers
  for (const [x, z, w, d] of [[75, 33, 2.2, 0.5], [82, 38, 2.2, 0.5], [40, 25, 0.5, 2], [47.5, 47, 2, 0.5], [34, 55, 2.2, 0.5], [52, 55, 2.2, 0.5], [22, 13, 0.5, 2.2], [70, 18, 2.2, 0.5], [37, 5.4, 2, 0.5]]) {
    boxes.push(mkBox(x - w / 2 - 0.08, 0, z - d / 2 - 0.08, x + w / 2 + 0.08, 0.25, z + d / 2 + 0.08, 'concrete', 0xfaf6ee, false));
    boxes.push(mkBox(x - w / 2, 0, z - d / 2, x + w / 2, 1.05, z + d / 2, 'concrete', 0xfaf6ee));
    boxes.push(mkBox(x - w / 2 - 0.01, 0.75, z - d / 2 - 0.01, x + w / 2 + 0.01, 0.87, z + d / 2 + 0.01, 'plain', 0xe08a1a, false));
  }
  // Barrels: round to look at, box to bump into
  for (const [x, z, t] of [[63, 3, 0x2f6f8f], [64.1, 2.9, 0xb5482a], [3, 19, 0x2f6f8f], [3.1, 17.8, 0xc79a2a], [84.6, 43, 0xb5482a], [73.2, 45.2, 0x5c6b52], [33.2, 62.8, 0x2f6f8f], [34.3, 63, 0xb5482a], [49, 26.8, 0x5c6b52], [21.2, 45, 0xc79a2a], [38.8, 33, 0x2f6f8f]]) {
    boxes.push({ ...mkBox(x - 0.32, 0, z - 0.32, x + 0.32, 0.95, z + 0.32, 'metal', t, true, 1), mat: 'metal', keepTop: undefined, tint: -1 });
    cyls.push({ x, y: 0, z, r: 0.33, h: 0.95, axis: 'y', mat: 'container', tint: t });
    for (const y of [0.3, 0.62]) cyls.push({ x, y, z, r: 0.35, h: 0.04, axis: 'y', mat: 'metal', tint: 0x8a8f96 });
  }

  // Dressing on every street-facing wall
  const faces: { x: number; z: number; nx: number; nz: number; len: number; h: number; s: Style; indoor: boolean }[] = [];
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const along = dx ? H : W, across = dx ? W : H;
    for (let a = 0; a < across; a++) {
      let start = -1, key = '';
      for (let i = 0; i <= along; i++) {
        const c = dx ? a : i, r = dx ? i : a;
        const open = i < along && isWall(c, r) && !isWall(c + dx, r + dz) && c + dx >= 0 && c + dx < W && r + dz >= 0 && r + dz < H;
        const k = open ? depotStyle(c, r).k + (at(c + dx, r + dz) === 'o' ? 'o' : '') + (short(c + dx, r + dz) ? 's' : '') : '';
        if (k !== key) {
          if (key && start >= 0) {
            const mid = (start + i), s = styles.get(key.replace(/[os]$/, '')) ?? depotStyle(dx ? a : start, dx ? start : a);
            faces.push({ x: dx ? (dx > 0 ? (a + 1) * 2 : a * 2) : mid, z: dx ? mid : dz > 0 ? (a + 1) * 2 : a * 2, nx: dx, nz: dz, len: (i - start) * 2, h: s.h, s, indoor: key.endsWith('o') });
          }
          start = i; key = k;
        }
      }
    }
  }
  /** Add a box on a wall: u along the wall, y up, depth out from it. */
  const onWall = (f: (typeof faces)[0], u: number, y0: number, w: number, h: number, depth: number, mat: Mat, tint: number) => {
    const a = f.nx ? { x0: Math.min(f.x, f.x + f.nx * depth), x1: Math.max(f.x, f.x + f.nx * depth), z0: f.z + u - w / 2, z1: f.z + u + w / 2 } : { x0: f.x + u - w / 2, x1: f.x + u + w / 2, z0: Math.min(f.z, f.z + f.nz * depth), z1: Math.max(f.z, f.z + f.nz * depth) };
    boxes.push(mkBox(a.x0, y0, a.z0, a.x1, y0 + h, a.z1, mat, tint, false));
  };
  for (const f of faces) {
    if (f.indoor) { onWall(f, 0, 0, f.len, 0.12, 0.04, 'metal', 0x8a8f96); continue; }
    onWall(f, 0, 0, f.len, 0.45, 0.05, 'concrete', 0xb0a698);
    onWall(f, 0, f.h - 0.3, f.len + 0.24, 0.3, 0.14, 'concrete', 0xe8dfd0);
    if (f.len < 4) continue;
    if (f.h > 6 && f.s.mat !== 'concrete') onWall(f, 0, 3.35, f.len, 0.14, 0.07, 'concrete', 0xe8dfd0);
    const n = Math.floor(f.len / 3.4), step = f.len / Math.max(1, n);
    for (let i = 0; i < n; i++) {
      const u = -f.len / 2 + step * (i + 0.5), roll = rng.next();
      if (f.h > 5.8 && roll < 0.74) {
        const y = 4, w = 1.15, h = 1.5;
        onWall(f, u, y - 0.08, w + 0.3, h + 0.16, 0.05, 'concrete', 0xf0e8da);
        onWall(f, u, y, w, h, 0.06, 'glass', 0x22303a);
        onWall(f, u, y - 0.14, w + 0.4, 0.09, 0.18, 'concrete', 0xf0e8da);
        onWall(f, u, y, 0.06, h, 0.08, 'metal', 0x4a525a);
        if (rng.chance(0.3)) { onWall(f, u, y - 0.95, 0.85, 0.6, 0.34, 'metal', 0xc8ccd0); onWall(f, u, y - 0.88, 0.5, 0.46, 0.36, 'plain', 0x2a2e33); }
        if (rng.chance(0.22)) onWall(f, u, y + h + 0.08, w + 0.7, 0.08, 0.75, 'container', rng.pick(containerTints));
      }
      if (roll > 0.9) {
        onWall(f, u, 0, 1.5, 2.5, 0.06, 'metal', 0x6f777f); onWall(f, u, 0.05, 1.2, 2.25, 0.08, 'container', rng.pick([0x4a5d63, 0x6d4a34, 0x40566b]));
        onWall(f, u, 2.6, 1.1, 0.07, 0.12, 'glow', 0x9fe8ff);
      } else if (roll > 0.8) {
        const px = f.x + (f.nx ? f.nx * 0.09 : u), pz = f.z + (f.nz ? f.nz * 0.09 : u);
        cyls.push({ x: px, y: 0, z: pz, r: 0.06, h: f.h - 0.3, axis: 'y', mat: 'metal', tint: 0x9aa0a8 });
      } else if (roll > 0.72) { onWall(f, u, 1.1, 0.6, 0.85, 0.2, 'metal', 0x7f8a90); onWall(f, u, 1.72, 0.12, 0.06, 0.21, 'glow', 0x66ff9a); }
    }
  }
  // Site markers high on the walls, readable from the approaches
  for (const [x, z, w, tint] of [[72, 2.05, 5, 0xffa726], [12, 2.05, 5, 0xffa726]]) boxes.push(mkBox(x - w / 2, 3.5, 2, x + w / 2, 3.62, z + 0.05, 'glow', tint, false));
  // Overhead cables and pipes
  for (const [x, y, z, h] of [[38, 5, 30, 12], [38, 5.2, 37, 12], [72, 5.4, 35, 14], [32, 5, 59, 24]]) cyls.push({ x, y, z, r: 0.025, h, axis: 'x', mat: 'plain', tint: 0x15181b });
  // Skyline outside the play area
  for (const [x, z, w, d, h, t] of [[-14, 10, 12, 16, 17, 0xb0b8c0], [-16, 40, 14, 20, 13, 0xd0c0b0], [102, 14, 14, 18, 15, 0xc8b8a8], [104, 46, 16, 16, 21, 0xa8b4c0], [20, -14, 18, 12, 19, 0xb8c0c8], [58, -16, 22, 12, 14, 0xd0c4b4], [30, 82, 20, 12, 18, 0xb0b8c0], [66, 80, 18, 12, 15, 0xc8baa8]]) boxes.push(mkBox(x - w / 2, 0, z - d / 2, x + w / 2, h, z + d / 2, 'concrete', t, false));

  const spawns = (z: number, yaw: number): Spot[] => Array.from({ length: 10 }, (_, i) => ({ p: v3(37 + (i % 5) * 3.5, 0, z + Math.floor(i / 5) * 2.4), yaw }));
  const P = (...a: number[][]) => a.map(([x, z]) => v3(x, 0, z));
  return {
    id: 'depot', name: 'Meridian Depot', w: W * 2, d: H * 2, boxes, cyls, lamps, rows, sites,
    tSpawns: spawns(60.6, 0), ctSpawns: spawns(2.6, Math.PI),
    tZone: { x0: 32, z0: 50, x1: 56, z1: 66 }, ctZone: { x0: 32, z0: 2, x1: 56, z1: 12 },
    callouts: [
      { n: 'Site A', r: { x0: 62, z0: 2, x1: 86, z1: 20 } }, { n: 'Site B', r: { x0: 2, z0: 2, x1: 26, z1: 20 } }, { n: 'Defender Spawn', r: { x0: 26, z0: 2, x1: 62, z1: 12 } },
      { n: 'Attacker Spawn', r: { x0: 26, z0: 50, x1: 62, z1: 66 } }, { n: 'Short', r: { x0: 50, z0: 20, x1: 68, z1: 30 } }, { n: 'Long', r: { x0: 70, z0: 20, x1: 86, z1: 44 } },
      { n: 'Long Yard', r: { x0: 62, z0: 44, x1: 86, z1: 56 } }, { n: 'Tunnels', r: { x0: 6, z0: 20, x1: 12, z1: 44 } }, { n: 'Lower Tunnel', r: { x0: 12, z0: 34, x1: 38, z1: 38 } },
      { n: 'West Yard', r: { x0: 2, z0: 44, x1: 26, z1: 56 } }, { n: 'Connector', r: { x0: 20, z0: 20, x1: 38, z1: 30 } }, { n: 'Mid', r: { x0: 38, z0: 12, x1: 50, z1: 50 } },
    ],
    routes: {
      A: [P([76, 52], [79, 36], [80, 22]), P([44, 45], [44, 28], [58, 28], [65, 23])],
      B: [P([14, 50], [10, 40], [10, 22]), P([44, 45], [42, 28], [24, 27], [23, 21]), P([44, 45], [36, 36], [10, 34], [10, 22])],
    },
    entrances: { A: P([80, 23], [65, 24], [58, 8]), B: P([10, 23], [23, 23], [28, 8]), mid: P([44, 36], [44, 14], [36, 28]) },
    spawnHint: v3(44, 0, 56),
  };
}

function buildRange(): GameMap {
  const rows = RANGE, boxes: Box[] = [], cyls: Cyl[] = [], lamps: Lamp[] = [];
  boxes.push(mkBox(0, -1, 0, 28, 0, 44, 'concrete', 0xe8e4dc));
  for (const [a, b, c, d] of [[0, 0, 28, 2], [0, 42, 28, 44], [0, 2, 2, 42], [26, 2, 28, 42]]) boxes.push(mkBox(a, 0, b, c, 5, d, 'concrete', 0xf4efe6));
  boxes.push(mkBox(2, 0, 35.8, 26, 0.95, 36.2, 'metal', 0x9aa4ac));
  for (let i = 0; i < 7; i++) { boxes.push(mkBox(2, 4.4, 5 + i * 5, 26, 4.7, 5.3 + i * 5, 'metal', 0x7f8a92, false)); boxes.push(mkBox(8, 0, 4.4 + i * 4.4, 20, 0.012, 4.5 + i * 4.4, 'plain', 0xe08a1a, false)); }
  for (const x of [2, 25.94]) for (const y of [1.4, 3.2]) boxes.push(mkBox(x, y, 3, x + 0.06, y + 0.08, 41, 'glow', y > 2 ? 0x9fe8ff : 0xffa726, false));
  for (const [x, z] of [[6, 24], [20, 16], [12, 10]]) boxes.push(mkBox(x - 0.75, 0, z - 0.75, x + 0.75, 1.5, z + 0.75, 'wood', 0xd9b48a, true, 1));
  const p = v3(14, 0, 38), z = { x0: 2, z0: 36, x1: 26, z1: 42 };
  return {
    id: 'range', name: 'Aim Range', w: 28, d: 44, boxes, cyls, lamps, rows, sites: { A: { x0: -9, z0: -9, x1: -8, z1: -8 }, B: { x0: -9, z0: -9, x1: -8, z1: -8 } },
    tSpawns: [{ p, yaw: 0 }], ctSpawns: [{ p, yaw: 0 }], tZone: z, ctZone: z, callouts: [{ n: 'Range', r: { x0: 0, z0: 0, x1: 28, z1: 44 } }],
    routes: { A: [[p]], B: [[p]] }, entrances: { A: [p], B: [p], mid: [p] }, spawnHint: p,
  };
}
