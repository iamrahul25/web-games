// The tilting maze: a marble, walls, and holes. One cell is 1 unit; the marble starts top left and wants the cup bottom right.
const clamp = (v, a, b) => v < a ? a : v > b ? b : v; export const M = { ball: .19, hole: .235, wall: .07 };
export function seeded(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const SIZES = [[5, 4, 2], [6, 5, 5], [7, 5, 7], [8, 6, 10], [9, 6, 13]];

/** Carves a maze, knocks some walls through so there is more than one way, and puts holes where they can be steered around. */
export function build(level, seed) {
  const [w, h, holes] = SIZES[Math.min(level, SIZES.length - 1)], rand = seeded(seed * 97 + level * 13 + 5), id = (x, y) => y * w + x;
  const right = new Array(w * h).fill(true), below = new Array(w * h).fill(true), seen = new Set([0]), stack = [[0, 0]];
  const open = (x, y, nx, ny) => { if (nx > x) right[id(x, y)] = false; else if (nx < x) right[id(nx, ny)] = false; else if (ny > y) below[id(x, y)] = false; else below[id(nx, ny)] = false; };
  const linked = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h && !(a > x ? right[id(x, y)] : a < x ? right[id(a, b)] : b > y ? below[id(x, y)] : below[id(a, b)]));
  while (stack.length) { const [x, y] = stack.at(-1), next = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h && !seen.has(id(a, b))); if (!next.length) { stack.pop(); continue; } const [a, b] = next[rand() * next.length | 0]; open(x, y, a, b); seen.add(id(a, b)); stack.push([a, b]); }
  for (let i = 0, n = w * h * .14 | 0; i < n; i++) { const x = rand() * (w - 1) | 0, y = rand() * (h - 1) | 0; if (rand() < .5) right[id(x, y)] = false; else below[id(x, y)] = false; }
  const from = new Map([[0, -1]]), q = [[0, 0]]; while (q.length) { const [x, y] = q.shift(); for (const [a, b] of linked(x, y)) if (!from.has(id(a, b))) { from.set(id(a, b), id(x, y)); q.push([a, b]); } }
  const path = []; for (let c = id(w - 1, h - 1); c !== -1; c = from.get(c)) path.unshift(c);
  const spots = []; for (let i = 0; i < w * h; i++) if (i > 0 && i !== w * h - 1 && i !== path[1]) spots.push(i); spots.sort(() => rand() - .5);
  const out = []; for (const c of spots) { if (out.length >= holes) break; const x = c % w, y = c / w | 0, exits = linked(x, y), dead = exits.length === 1; if (dead) { out.push({ x: x + .5, y: y + .5 }); continue; } // dead ends: right in the middle
    // elsewhere: tucked into a corner that no route needs, so there is always room to roll past
    const shut = (a, b) => !exits.some(([p, r]) => p === x + a && r === y + b), corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]].filter(([a, b]) => shut(a, 0) && shut(0, b)); if (corners.length && rand() < .75) { const [a, b] = corners[rand() * corners.length | 0]; out.push({ x: x + .5 + a * .235, y: y + .5 + b * .235, tight: true }); } }
  const walls = [], t = M.wall / 2, wall = (x0, y0, x1, y1) => walls.push({ x0: Math.min(x0, x1) - t, y0: Math.min(y0, y1) - t, x1: Math.max(x0, x1) + t, y1: Math.max(y0, y1) + t });
  wall(0, 0, w, 0); wall(0, h, w, h); wall(0, 0, 0, h); wall(w, 0, w, h);
  for (let y = 0; y < h - 1; y++) for (let x = 0, s = -1; x <= w; x++) { const on = x < w && below[id(x, y)]; if (on && s < 0) s = x; if (!on && s >= 0) { wall(s, y + 1, x, y + 1); s = -1; } }
  for (let x = 0; x < w - 1; x++) for (let y = 0, s = -1; y <= h; y++) { const on = y < h && right[id(x, y)]; if (on && s < 0) s = y; if (!on && s >= 0) { wall(x + 1, s, x + 1, y); s = -1; } }
  return { w, h, walls, holes: out, path, start: { x: .5, y: .5 }, cup: { x: w - .5, y: h - .5 } };
}

export class Marble {
  constructor(maze) { this.maze = maze; this.falls = 0; this.done = false; this.reset(); }
  reset() { Object.assign(this, { x: this.maze.start.x, y: this.maze.start.y, vx: 0, vy: 0, sink: 0, into: null }); }
  /** ax, ay: tilt -1..1 (right, and towards the player). Returns events. */
  step(dt, ax, ay) {
    const ev = []; if (this.done) return ev;
    if (this.into) { this.sink += dt; this.x += (this.into.x - this.x) * .2; this.y += (this.into.y - this.y) * .2; if (this.sink > .75) this.reset(); return ev; }
    const n = Math.ceil(dt / .004), h = dt / n; for (let i = 0; i < n; i++) {
      this.vx += clamp(ax, -1, 1) * 9 * h; this.vy += clamp(ay, -1, 1) * 9 * h; const f = Math.exp(-h * .75); this.vx *= f; this.vy *= f; const v = Math.hypot(this.vx, this.vy); if (v > 6) { this.vx *= 6 / v; this.vy *= 6 / v; } this.x += this.vx * h; this.y += this.vy * h;
      for (const w of this.maze.walls) { const nx = clamp(this.x, w.x0, w.x1), ny = clamp(this.y, w.y0, w.y1), dx = this.x - nx, dy = this.y - ny, d = Math.hypot(dx, dy); if (d >= M.ball || d === 0) continue; const ux = dx / d, uy = dy / d; this.x = nx + ux * M.ball; this.y = ny + uy * M.ball; const s = this.vx * ux + this.vy * uy; if (s < 0) { this.vx -= 1.32 * s * ux; this.vy -= 1.32 * s * uy; if (s < -.7) ev.push({ k: 'knock', v: Math.min(1, -s / 5) }); } }
      for (const o of this.maze.holes) if (Math.hypot(this.x - o.x, this.y - o.y) < M.hole * .82) { this.into = o; this.sink = 0; this.falls++; ev.push({ k: 'fall' }); return ev; }
      const c = this.maze.cup; if (Math.hypot(this.x - c.x, this.y - c.y) < .27) { this.done = true; this.x = c.x; this.y = c.y; ev.push({ k: 'cup' }); return ev; }
    } return ev;
  }
}
