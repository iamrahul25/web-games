// Game rules. No drawing and no DOM, so node can test it.
import { W, H, POWERS } from './data.js';

export const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
const NAMES = Object.keys(DIRS);
const key = (x, y) => y * W + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

const GATE_PERIOD = 3.2, GRACE = 0.13, SQUEEZE_TIME = 16, MAX_RING = 3, MAX_BRICKS = 42;
const PER_LEVEL = 5;

export class Game {
  constructor(board, { rng = Math.random, emit = () => {} } = {}) {
    this.board = board; this.rng = rng; this.emit = emit;
    this.score = 0; this.level = 1; this.eaten = 0; this.coins = 0; this.combo = 0; this.comboT = 0;
    this.time = 0; this.dead = false; this.revived = false;
    this.stats = { food: 0, coin: 0, power: 0, gold: 0, combo: 1, length: 4 };
    this.fx = {}; this.shield = false; this.invuln = 0;
    this.walls = new Map(); this.falling = []; this.items = [];
    for (const [x, y] of board.walls || []) this.walls.set(key(x, y), { x, y });
    this.fixed = new Set(this.walls.keys());
    this.ice = new Set((board.ice || []).map(([x, y]) => key(x, y)));
    this.portals = new Map();
    (board.portals || []).forEach(([a, b], i) => {
      this.portals.set(key(...a), { x: a[0], y: a[1], to: b, i });
      this.portals.set(key(...b), { x: b[0], y: b[1], to: a, i });
    });
    this.gates = new Map();
    for (const s of board.gates || []) for (let x = s.x0; x <= s.x1; x++) this.gates.set(key(x, s.y), s);
    this.saws = (board.saws || []).map((s) => ({ ...s, pos: s.v > 0 ? s.x0 : s.x1 }));
    this.drops = (board.drops || []).slice();
    this.squeeze = board.squeeze ? { ring: 0, t: SQUEEZE_TIME } : null;
    this.sinceCoin = 0; this.sincePower = 0;
    this.place(4);
    this.rival = null;
    if (board.rival) this.spawnRival();
    this.fillFood();
  }

  place(len) {
    const [x, y] = this.board.start;
    this.dir = 'up'; this.queue = []; this.acc = 0; this.grace = 0; this.grow = Math.max(0, len - 3); this.prevTail = null;
    // Coiled along the start row so any board fits it.
    this.s = [{ x, y }, { x: x - 1, y }, { x: x - 2, y }].map((c) => ({ ...c, via: null }));
  }

  // --- queries -----------------------------------------------------------
  get head() { return this.s[0]; }
  get t() { return Math.min(1, this.acc); }
  get speed() {
    const v = Math.min(this.board.speed + 0.35 * (this.level - 1), this.board.speed + 4.5);
    return v * (this.fx.slow ? 0.6 : 1);
  }
  gatePhase() { return Math.floor(this.time / GATE_PERIOD) % 2; }
  gateOn(g) { return g.g === this.gatePhase(); }
  gateWarn(g) { return !this.gateOn(g) && GATE_PERIOD - (this.time % GATE_PERIOD) < 0.9; }
  sawAt(x, y) { return this.saws.find((s) => s.y === y && Math.round(s.pos) === x); }
  onSnake(x, y) { return this.s.findIndex((c) => c.x === x && c.y === y); }
  onRival(x, y) { return this.rival && !this.rival.dead && this.rival.s.some((c) => c.x === x && c.y === y); }
  itemAt(x, y) { return this.items.find((i) => i.x === x && i.y === y); }

  free(x, y) {
    const k = key(x, y);
    return inside(x, y) && !this.walls.has(k) && this.onSnake(x, y) < 0 && !this.onRival(x, y)
      && !this.itemAt(x, y) && !this.portals.has(k) && !this.falling.some((f) => f.x === x && f.y === y);
  }
  exits(x, y) {
    let n = 0;
    for (const d of NAMES) {
      let [a, b] = [x + DIRS[d][0], y + DIRS[d][1]];
      if (this.board.wrap) { a = (a + W) % W; b = (b + H) % H; }
      if (inside(a, b) && !this.walls.has(key(a, b)) && !this.falling.some((f) => f.x === a && f.y === b)) n++;
    }
    return n;
  }
  randomCell(ok) {
    const cells = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (ok(x, y)) cells.push([x, y]);
    return cells.length ? cells[Math.floor(this.rng() * cells.length)] : null;
  }
  dist(x, y) { return Math.abs(x - this.head.x) + Math.abs(y - this.head.y); }

  // --- spawning ----------------------------------------------------------
  spawn(kind, ttl = 0) {
    const edge = this.squeeze ? Math.min(MAX_RING, this.squeeze.ring + (this.squeeze.t < 5 ? 1 : 0)) : 0;
    const good = (far) => (x, y) => this.free(x, y) && !this.gates.has(key(x, y)) && this.exits(x, y) >= 2
      && x >= edge && y >= edge && x < W - edge && y < H - edge && this.dist(x, y) >= far;
    const c = this.randomCell(good(3)) || this.randomCell(good(1));
    if (!c) return null;
    const it = { kind, x: c[0], y: c[1], px: c[0], py: c[1], born: this.time, ttl, life: ttl, v: Math.floor(this.rng() * 4) };
    this.items.push(it);
    return it;
  }
  fillFood() {
    let n = this.items.filter((i) => i.kind === 'food').length;
    while (n < this.board.foods && this.spawn('food')) n++;
  }

  canDrop(x, y) {
    if (!this.free(x, y) || this.dist(x, y) < 5) return false;
    // Keep every open cell reachable and leave no one-way pockets next to it.
    this.walls.set(key(x, y), { x, y });
    let ok = true, open = 0, first = null;
    for (let j = 0; j < H && ok; j++) for (let i = 0; i < W; i++) {
      if (this.walls.has(key(i, j))) continue;
      open++; first ??= [i, j];
      if (Math.abs(i - x) + Math.abs(j - y) === 1 && this.exits(i, j) < 2) { ok = false; break; }
    }
    if (ok) {
      const seen = new Set([key(...first)]), todo = [first];
      while (todo.length) {
        const [a, b] = todo.pop();
        for (const d of NAMES) {
          const c = a + DIRS[d][0], e = b + DIRS[d][1], k = key(c, e);
          if (inside(c, e) && !this.walls.has(k) && !seen.has(k)) { seen.add(k); todo.push([c, e]); }
        }
      }
      ok = seen.size === open;
    }
    this.walls.delete(key(x, y));
    return ok;
  }
  dropBrick() {
    if (this.walls.size + this.falling.length >= MAX_BRICKS) return;
    let c = null;
    for (let i = 0; i < this.drops.length && !c; i++) if (this.canDrop(...this.drops[i])) [c] = this.drops.splice(i, 1);
    c ||= this.randomCell((x, y) => this.canDrop(x, y));
    if (c) this.falling.push({ x: c[0], y: c[1], t: 0.75, t0: 0.75 });
  }
  ringCells(r) {
    const out = [];
    for (let y = r; y < H - r; y++) for (let x = r; x < W - r; x++)
      if (x === r || y === r || x === W - 1 - r || y === H - 1 - r) out.push([x, y]);
    return out;
  }

  // --- input -------------------------------------------------------------
  turn(d) {
    const last = this.queue.at(-1) || this.dir;
    if (this.dead || d === last || d === OPP[last] || this.queue.length >= 3) return false;
    this.queue.push(d);
    return true;
  }

  // --- movement ----------------------------------------------------------
  look(from, d, forRival = false) {
    let x = from.x + DIRS[d][0], y = from.y + DIRS[d][1], via = null;
    if (!inside(x, y)) {
      if (!this.board.wrap) return { hit: 'edge' };
      via = { ox: x, oy: y, wrap: true };
      x = (x + W) % W; y = (y + H) % H;
      via.ix = x - DIRS[d][0]; via.iy = y - DIRS[d][1];
    }
    const p = this.portals.get(key(x, y));
    if (p) { via = { ox: x, oy: y, ix: p.to[0], iy: p.to[1], wrap: false }; [x, y] = p.to; }
    const g = this.gates.get(key(x, y));
    if (this.walls.has(key(x, y))) return { hit: 'wall', x, y };
    if (g && this.gateOn(g) && this.invuln <= 0) return { hit: 'gate', x, y };
    const i = this.onSnake(x, y);
    if (i >= 0 && (forRival || i !== this.s.length - 1 || this.grow > 0)) return { hit: 'self', x, y, i };
    if (this.onRival(x, y)) return { hit: 'rival', x, y };
    return { x, y, via };
  }

  step() {
    const locked = this.ice.has(key(this.head.x, this.head.y));
    const before = this.dir;
    if (!locked && this.queue.length) this.dir = this.queue.shift();
    let r = this.look(this.head, this.dir);
    if (r.hit && this.shield) { this.useShield(r); r = this.look(this.head, this.dir); }
    if (r.hit) { this.why = r.hit; return false; }
    if (this.dir !== before) this.emit('turn');
    if (r.via && !r.via.wrap) this.emit('portal', r);
    if (this.grow > 0) { this.grow--; this.prevTail = null; } else this.prevTail = this.s.pop();
    this.s.unshift({ x: r.x, y: r.y, via: r.via });
    this.stats.length = Math.max(this.stats.length, this.s.length);
    if (this.fx.magnet) this.pull();
    const it = this.itemAt(this.head.x, this.head.y);
    if (it) this.collect(it);
    return true;
  }

  useShield(r) {
    this.shield = false; this.invuln = 1.4;
    if (r.hit === 'wall' && !this.portals.size) this.walls.delete(key(r.x, r.y));
    if (r.hit === 'self') this.cut(r.i);
    if (r.hit === 'rival') this.killRival();
    this.emit('shield', { x: r.x ?? this.head.x, y: r.y ?? this.head.y });
    if (this.look(this.head, this.dir).hit) {
      // Still blocked (board edge or a fixed divider): turn along it if possible.
      const alt = NAMES.find((d) => d !== OPP[this.dir] && !this.look(this.head, d).hit);
      if (alt) { this.dir = alt; this.queue.length = 0; }
    }
  }
  cut(i) {
    const gone = this.s.splice(Math.max(2, i));
    this.prevTail = null;
    if (gone.length) this.emit('cut', { cells: gone });
  }
  pull() {
    for (const it of this.items) {
      if (it.kind !== 'food' && it.kind !== 'coin' && it.kind !== 'gold') continue;
      const dx = this.head.x - it.x, dy = this.head.y - it.y;
      if (Math.abs(dx) + Math.abs(dy) > 5) continue;
      const tries = Math.abs(dx) > Math.abs(dy) ? [[Math.sign(dx), 0], [0, Math.sign(dy)]] : [[0, Math.sign(dy)], [Math.sign(dx), 0]];
      for (const [a, b] of tries) {
        const x = it.x + a, y = it.y + b;
        if ((a || b) && ((x === this.head.x && y === this.head.y) || this.free(x, y))) { it.x = x; it.y = y; break; }
      }
    }
  }

  // --- pickups -----------------------------------------------------------
  collect(it) {
    this.items.splice(this.items.indexOf(it), 1);
    const at = { x: it.x, y: it.y, kind: it.kind };
    const mult = this.fx.double ? 2 : 1;
    if (it.kind === 'coin') {
      this.coins += 5; this.stats.coin++;
      this.emit('coin', { ...at, n: 5 });
    } else if (POWERS[it.kind]) {
      this.stats.power++;
      if (it.kind === 'shield') this.shield = true;
      else if (it.kind === 'scissors') this.cut(Math.max(4, Math.ceil(this.s.length * 2 / 3)));
      else this.fx[it.kind] = POWERS[it.kind].secs;
      this.emit('power', at);
    } else {
      const gold = it.kind === 'gold';
      this.combo = this.comboT > 0 ? Math.min(9, this.combo + 1) : 1;
      this.comboT = 4.5;
      this.stats.combo = Math.max(this.stats.combo, this.combo);
      const pts = (10 * this.level * (gold ? 5 : 1) + 5 * (this.combo - 1)) * mult;
      this.score += pts;
      this.grow += gold ? 0 : 2;
      this.head.fat = true;
      if (gold) { this.stats.gold++; this.coins += 5; }
      this.emit('eat', { ...at, pts, combo: this.combo });
      if (!gold) this.ate();
    }
    this.fillFood();
  }
  ate() {
    this.stats.food++; this.eaten++; this.sinceCoin++; this.sincePower++;
    if (this.squeeze) this.squeeze.t = Math.min(this.squeeze.t + 1.2, SQUEEZE_TIME);
    if (this.board.brickfall) this.dropBrick();
    if (this.eaten >= PER_LEVEL) {
      this.eaten = 0; this.level++;
      if (this.squeeze?.ring > 0) {
        this.squeeze.ring--;
        this.falling = [];
        for (const [x, y] of this.ringCells(this.squeeze.ring)) this.walls.delete(key(x, y));
        this.squeeze.t = SQUEEZE_TIME;
      }
      for (const s of this.saws) s.v *= 1.05;
      this.emit('level', { level: this.level });
      this.spawn('gold', 7);
    }
    if (this.sinceCoin >= 3) { this.sinceCoin = 0; this.spawn('coin', 10); }
    if (this.sincePower >= 6 && !this.items.some((i) => POWERS[i.kind])) {
      this.sincePower = 0;
      const kinds = Object.keys(POWERS).filter((k) => !(k === 'shield' && this.shield) && !(k === 'scissors' && this.s.length < 12));
      this.spawn(kinds[Math.floor(this.rng() * kinds.length)], 11);
    }
  }

  // --- clock -------------------------------------------------------------
  update(dt) {
    if (this.dead) return;
    this.time += dt;
    this.invuln = Math.max(0, this.invuln - dt);
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0;
    for (const k in this.fx) if ((this.fx[k] -= dt) <= 0) delete this.fx[k];
    const slow = this.fx.slow ? 0.6 : 1;

    for (const it of this.items) {
      it.px += (it.x - it.px) * Math.min(1, dt * 14); it.py += (it.y - it.py) * Math.min(1, dt * 14);
      if (it.ttl) it.life -= dt;
    }
    this.items = this.items.filter((i) => !i.ttl || i.life > 0);

    for (const f of this.falling) {
      f.t -= dt;
      if (f.t > 0) continue;
      f.t = 0;
      if (this.onSnake(f.x, f.y) >= 0 || this.onRival(f.x, f.y)) continue; // waits for the body to pass
      f.done = true;
      this.items = this.items.filter((i) => i.x !== f.x || i.y !== f.y);
      this.walls.set(key(f.x, f.y), { x: f.x, y: f.y });
      this.emit('brick', { x: f.x, y: f.y, quiet: f.quiet });
    }
    if (this.falling.some((f) => f.done)) { this.falling = this.falling.filter((f) => !f.done); this.fillFood(); }

    if (this.squeeze && this.squeeze.ring < MAX_RING && (this.squeeze.t -= dt * slow) <= 0) {
      this.ringCells(this.squeeze.ring).forEach(([x, y], i) => this.falling.push({ x, y, t: 0.3, t0: 0.3, quiet: i > 0 }));
      this.squeeze.ring++; this.squeeze.t = SQUEEZE_TIME;
      this.emit('squeeze');
    }

    for (const s of this.saws) {
      s.pos += s.v * dt * slow;
      if (s.pos > s.x1) { s.pos = s.x1; s.v = -Math.abs(s.v); }
      if (s.pos < s.x0) { s.pos = s.x0; s.v = Math.abs(s.v); }
      if (this.invuln > 0) continue;
      const i = this.onSnake(Math.round(s.pos), s.y);
      if (i === 0 || i === 1 || i === 2) {
        if (i > 0) continue; // the neck is safe, otherwise crossing would be luck
        if (this.shield) { this.useShield({ hit: 'saw' }); continue; }
        this.die('saw'); return;
      }
      if (i > 2) this.cut(i);
    }

    if (this.rival) this.updateRival(dt * slow);

    this.acc += dt * this.speed;
    while (this.acc >= 1) {
      if (this.step()) { this.acc -= 1; this.grace = 0; continue; }
      // Blocked: a short grace lets a late turn still save the run.
      this.acc = 1; this.grace += dt;
      if (this.grace > GRACE) this.die(this.why);
      break;
    }
  }
  die(why) {
    if (this.dead) return;
    this.dead = true; this.why = why;
    this.emit('die', { why, x: this.head.x, y: this.head.y });
  }
  revive() {
    this.dead = false; this.revived = true;
    this.place(6);
    this.falling = []; this.fx = {}; this.shield = false; this.invuln = 3;
    if (this.squeeze) { this.squeeze.ring = 0; this.squeeze.t = SQUEEZE_TIME; this.walls.clear(); }
    const [sx, sy] = this.board.start;
    for (const [k, w] of this.walls) if (!this.fixed.has(k) && Math.abs(w.x - sx) < 3 && Math.abs(w.y - sy) < 4) this.walls.delete(k);
    this.items = this.items.filter((i) => this.onSnake(i.x, i.y) < 0);
    if (this.board.rival) this.spawnRival();
    this.fillFood();
  }

  // --- rival -------------------------------------------------------------
  spawnRival() {
    const y = this.head.y > H / 2 ? 1 : H - 2;
    const s = [6, 5, 4].map((x) => ({ x, y, via: null }));
    if (s.some((c) => this.onSnake(c.x, c.y) >= 0)) { this.rival = { s: [], dead: true, wait: 2, acc: 0 }; return; }
    this.rival = { s, dir: 'right', acc: 0, grow: 3, prevTail: null, dead: false, wait: 0 };
  }
  updateRival(dt) {
    const r = this.rival;
    if (r.dead) { if ((r.wait -= dt) <= 0) this.spawnRival(); return; }
    r.acc += dt * (this.board.speed + 0.3 * (this.level - 1)) * 0.82;
    while (r.acc >= 1 && !r.dead) {
      r.acc -= 1;
      const ok = (n) => !n.hit;
      const foods = this.items.filter((i) => i.kind === 'food' || i.kind === 'gold');
      const d = this.pathDir(r.s[0], foods, true)
        || NAMES.filter((n) => ok(this.look(r.s[0], n, true))).sort((a, b) => this.room(r.s[0], b) - this.room(r.s[0], a))[0];
      if (!d) { this.killRival(); break; }
      const n = this.look(r.s[0], d, true);
      r.dir = d;
      if (r.grow > 0) { r.grow--; r.prevTail = null; } else r.prevTail = r.s.pop();
      r.s.unshift({ x: n.x, y: n.y, via: n.via });
      const it = this.itemAt(n.x, n.y);
      if (it) {
        this.items.splice(this.items.indexOf(it), 1);
        if (it.kind === 'food' && r.s.length < 24) { r.grow += 2; r.s[0].fat = true; }
        this.emit('steal', { x: n.x, y: n.y });
        this.fillFood();
      }
    }
  }
  killRival() {
    const cells = this.rival.s;
    this.rival = { s: [], dead: true, wait: 5, acc: 0 };
    const pts = 50 * this.level * (this.fx.double ? 2 : 1);
    this.score += pts; this.coins += 5;
    this.emit('rivalDown', { cells, pts });
  }
  room(from, d) { const n = this.look(from, d, true); return n.hit ? 0 : NAMES.filter((e) => !this.look(n, e, true).hit).length; }

  // First step of the shortest path from `from` to any target. Also drives the demo snake.
  pathDir(from, targets, forRival = false) {
    if (!targets.length) return null;
    const goal = new Set(targets.map((i) => key(i.x, i.y)));
    const seen = new Set([key(from.x, from.y)]);
    let edge = [];
    for (const d of NAMES) {
      if (!forRival && d === OPP[this.dir]) continue;
      const n = this.look(from, d, forRival);
      if (!n.hit) edge.push({ x: n.x, y: n.y, d });
    }
    while (edge.length) {
      const next = [];
      for (const c of edge) {
        const k = key(c.x, c.y);
        if (seen.has(k)) continue;
        seen.add(k);
        if (goal.has(k)) return c.d;
        for (const d of NAMES) { const n = this.look(c, d, forRival); if (!n.hit && !seen.has(key(n.x, n.y))) next.push({ x: n.x, y: n.y, d: c.d }); }
      }
      edge = next;
    }
    return null;
  }
  // Flood count of cells reachable after moving in direction d.
  space(d) {
    const n = this.look(this.head, d);
    if (n.hit) return -1;
    const seen = new Set([key(n.x, n.y)]), todo = [n];
    while (todo.length && seen.size < 120) {
      const c = todo.pop();
      for (const e of NAMES) { const m = this.look(c, e); if (!m.hit && !seen.has(key(m.x, m.y))) { seen.add(key(m.x, m.y)); todo.push(m); } }
    }
    return seen.size;
  }
  autopilot() {
    if (this.dead || this.queue.length) return;
    const need = Math.min(110, this.s.length + 4);
    let d = this.pathDir(this.head, this.items);
    if (!d || this.space(d) < need) {
      const best = NAMES.filter((n) => n !== OPP[this.dir]).map((n) => [this.space(n), n]).sort((a, b) => b[0] - a[0])[0];
      if (!d || best[0] > this.space(d)) d = best[1];
    }
    if (d !== this.dir) this.turn(d);
  }
}
export const PROGRESS_STEPS = PER_LEVEL;
