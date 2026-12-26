// Game rules, no drawing.
// A cell is row * w + column. A node is cell * 4 + lane: a bridge has two lanes (across, over),
// tunnels and rotators have one lane per way they can be turned, every other cell has one.
// Each lane is a set of open sides: 1 up, 2 right, 4 down, 8 left.
const LANES = { cell: [15], wall: [], bridge: [10, 5], tunnel: [10, 5], rotator: [3, 6, 12, 9] };
const SIDES = [1, 2, 4, 8];
const opposite = (side) => (side < 4 ? side * 4 : side / 4);
const cellOf = (node) => node >> 2;
const same = (a, b) => a.length === b.length && a.every((n, i) => n === b[i]);
const EMPTY_LEVEL = { walls: [], bridges: [], warps: [], teleporters: [], tunnels: [], rotators: [], locks: [] };

class Game {
  constructor(level) {
    const l = (this.level = { ...EMPTY_LEVEL, ...level });
    this.kind = Array(l.w * l.h).fill('cell');
    l.walls.forEach((c) => (this.kind[c] = 'wall'));
    l.bridges.forEach((c) => (this.kind[c] = 'bridge'));
    l.tunnels.forEach(([c]) => (this.kind[c] = 'tunnel'));
    l.rotators.forEach(([c]) => (this.kind[c] = 'rotator'));
    this.twin = {}; // teleporter cell -> its partner
    l.teleporters.forEach(([a, b]) => { this.twin[a] = b; this.twin[b] = a; });
    this.doorAt = {}; // door cell -> lock
    l.locks.forEach(([, door], i) => (this.doorAt[door] = i));
    this.dotAt = {}; // dot cell -> pair
    l.paths.forEach((p, i) => (this.dotAt[p[0]] = this.dotAt[p.at(-1)] = i));
    this.fillable = this.kind.reduce((n, k) => n + (k === 'bridge' ? 2 : k === 'wall' ? 0 : 1), 0) - l.paths.length * 2;
    this.restart();
  }

  restart() {
    this.paths = this.level.paths.map(() => []);
    this.turned = Object.fromEntries([...this.level.tunnels, ...this.level.rotators]); // cell -> current lane
    this.moves = 0;
    this.lastPair = -1;
    this.hinted = false;
    this.drag = this.undoState = null;
  }

  // ---- Reading the board ----
  get view() { return this.drag ? this.drag.view : this.paths; }

  /** The neighbour on one side, wrapping where there is a warp; -1 if there is none. */
  step(cell, side) {
    const { w, h, warps } = this.level;
    let r = Math.floor(cell / w) + (side === 4) - (side === 1);
    let c = (cell % w) + (side === 2) - (side === 8);
    if (c < 0 || c >= w) { if (!warps.includes('r' + r)) return -1; c = (c + w) % w; }
    if (r < 0 || r >= h) { if (!warps.includes('c' + c)) return -1; r = (r + h) % h; }
    return r * w + c;
  }

  /** The side a path leaves `a` by to reach `b`, or 0 for a teleport. */
  sideTo(a, b) {
    return this.twin[a] === b ? 0 : SIDES.find((s) => this.step(a, s) === b);
  }

  isWarp(a, b) {
    const { w } = this.level;
    return this.twin[a] !== b && Math.abs(Math.floor(a / w) - Math.floor(b / w)) + Math.abs((a % w) - (b % w)) > 1;
  }

  /** Nodes of `cell` that a path standing on `node` can step to. */
  next(node, cell) {
    const from = cellOf(node);
    if (this.twin[from] === cell) return [cell * 4];
    const out = [];
    for (const side of SIDES) {
      if (!(LANES[this.kind[from]][node & 3] & side) || this.step(from, side) !== cell) continue;
      LANES[this.kind[cell]].forEach((open, lane) => open & opposite(side) && out.push(cell * 4 + lane));
    }
    return out;
  }

  complete(pair, paths = this.view) {
    const p = paths[pair];
    return p.length > 1 && this.dotAt[cellOf(p[0])] === pair && this.dotAt[cellOf(p.at(-1))] === pair;
  }

  connected(paths = this.view) { return paths.filter((_, i) => this.complete(i, paths)).length; }

  fill(paths = this.view) {
    const filled = new Set(paths.flat().filter((n) => !(cellOf(n) in this.dotAt)));
    return this.fillable ? filled.size / this.fillable : 1;
  }

  /** A door is open while a finished path, itself behind no closed door, runs through its key. */
  doors(paths = this.view) {
    const open = this.level.locks.map(() => false);
    for (let changed = true; changed; ) {
      changed = false;
      this.level.locks.forEach(([key], i) => {
        const pair = paths.findIndex((p) => p.includes(key * 4));
        if (open[i] || pair < 0 || !this.complete(pair, paths) || this.blockedAt(paths[pair], open) >= 0) return;
        open[i] = changed = true;
      });
    }
    return open;
  }

  /** Index of the first closed door on a path, or -1. */
  blockedAt(path, open) { return path.findIndex((n) => open[this.doorAt[cellOf(n)]] === false); }

  solved() { return this.connected() === this.paths.length && this.fill() === 1 && this.doors().every(Boolean); }

  // ---- Cutting ----
  /** Cuts a path to `length`, never leaving it standing in a teleporter it hasn't gone through. */
  cut(path, length) {
    const p = path.slice(0, length);
    while (p.length > 1 && cellOf(p.at(-1)) in this.twin && cellOf(p.at(-2)) !== this.twin[cellOf(p.at(-1))]) p.pop();
    return p;
  }

  /** Cuts paths (except `keep`) at closed doors until nothing changes. */
  enforceDoors(paths, keep = -1) {
    for (;;) {
      const open = this.doors(paths);
      const i = paths.findIndex((p, j) => j !== keep && this.blockedAt(p, open) >= 0);
      if (i < 0) return paths;
      paths = paths.with(i, this.cut(paths[i], this.blockedAt(paths[i], open)));
    }
  }

  // ---- Dragging. Cut paths grow back if the drag pulls away before it ends. ----
  begin(cell) {
    this.drag = null;
    let pair = this.dotAt[cell];
    let path = [cell * 4];
    if (pair === undefined) {
      let at = -1;
      this.paths.forEach((p, i) => p.forEach((n, j) => {
        if (cellOf(n) === cell && (at < 0 || j === p.length - 1)) { pair = i; at = j; }
      }));
      if (at < 0) return [];
      const p = this.paths[pair];
      const exit = this.twin[cell] * 4;
      path = p.slice(0, at + (p[at + 1] === exit && p[at - 1] !== exit ? 2 : 1));
    }
    this.drag = { pair, path };
    this.refresh();
    return [{ type: 'start', pair }];
  }

  refresh() {
    const { pair, path } = this.drag;
    this.drag.view = this.enforceDoors(this.paths.map((p, i) => {
      const hit = i === pair ? -1 : p.findIndex((n) => path.includes(n));
      return i === pair ? path : hit < 0 ? p : this.cut(p, hit);
    }), pair);
  }

  /** Moves the drag head to a neighbouring cell, or back onto its own path unless `extendOnly`. */
  moveTo(cell, extendOnly) {
    const { pair, path } = this.drag;
    const head = path.at(-1);
    if (cellOf(head) === cell) return [];
    const invalid = [{ type: 'invalid' }];
    const before = this.view;
    const doorsBefore = this.doors();
    const near = this.next(head, cell);
    const usable = near.filter((n) => (this.turned[cell] ?? n & 3) === (n & 3));
    const node = usable.find((n) => path.includes(n)) ?? usable[0] ?? path.findLast((n) => cellOf(n) === cell);
    if (node === undefined) return near.length ? invalid : [];

    const events = [];
    const at = path.indexOf(node);
    if (at >= 0) {
      if (extendOnly) return [];
      this.drag.path = this.cut(path, at + 1);
      events.push({ type: 'retract' });
    } else {
      if (this.complete(pair)) return [];
      if ((this.dotAt[cell] ?? pair) !== pair || doorsBefore[this.doorAt[cell]] === false) return invalid;
      const grown = [...path, node];
      events.push({ type: 'extend', length: grown.length });
      if (this.isWarp(cellOf(head), cell)) events.push({ type: 'warp', cells: [cellOf(head), cell] });
      const exit = this.twin[cell];
      if (exit !== undefined && exit !== cellOf(head)) {
        if (path.includes(exit * 4)) return invalid;
        grown.push(exit * 4);
        events.push({ type: 'teleport', pair, cells: [cell, exit] });
      }
      if (cell in this.dotAt) events.push({ type: 'connect', pair });
      this.drag.path = grown;
    }
    this.refresh();
    if (this.blockedAt(this.drag.path, this.doors()) >= 0) { // the step would shut a door behind it
      this.drag.path = path;
      this.refresh();
      return invalid;
    }
    if (this.view.some((p, i) => i !== pair && p.length < before[i].length)) events.push({ type: 'cut' });
    return [...events, ...this.doorEvents(doorsBefore)];
  }

  doorEvents(before) {
    return this.doors().flatMap((open, lock) => (open === before[lock] ? [] : [{ type: 'door', lock, open }]));
  }

  end() {
    if (!this.drag) return [];
    const { pair, view } = this.drag;
    this.drag = null;
    const paths = view.map((p) => (p.length === 1 ? [] : p));
    if (paths.every((p, i) => same(p, this.paths[i]))) return [];
    this.undoState = { paths: this.paths, moves: this.moves, lastPair: this.lastPair };
    if (pair !== this.lastPair) this.moves++;
    this.lastPair = pair;
    this.paths = paths;
    return this.solved() ? [{ type: 'win' }] : [];
  }

  // ---- Buttons and taps ----
  /** Takes back the last drag; turning a piece or using a hint clears it. */
  undo() {
    if (!this.undoState) return false;
    Object.assign(this, this.undoState, { undoState: null, drag: null });
    return true;
  }

  commit(paths) { this.paths = this.enforceDoors(paths).map((p) => (p.length === 1 ? [] : p)); }

  /** Turns a tunnel or rotator clockwise, cutting the path inside. Costs no move. */
  rotate(cell) {
    const doorsBefore = this.doors();
    this.undoState = null;
    this.turned[cell] = (this.turned[cell] + 1) % LANES[this.kind[cell]].length;
    this.commit(this.paths.map((p) => {
      const at = p.findIndex((n) => cellOf(n) === cell);
      return at < 0 ? p : this.cut(p, at);
    }));
    return [{ type: 'rotate', cell }, ...this.doorEvents(doorsBefore)];
  }

  /** Turns a list of cells into nodes, working out bridge lanes and piece directions. */
  nodesFor(cells, done = [cells[0] * 4]) {
    if (done.length === cells.length) return done;
    for (const n of this.next(done.at(-1), cells[done.length])) {
      const all = this.nodesFor(cells, [...done, n]);
      if (all) return all;
    }
    return null;
  }

  /** The next pair to hint: the first unsolved one, with keys before the doors they open. */
  hintPair() {
    const { paths, locks } = this.level;
    const order = [];
    const visit = (i) => {
      if (order.includes(i)) return;
      locks.forEach(([key, door]) => {
        const k = paths.findIndex((p) => p.includes(key));
        if (k !== i && paths[i].includes(door)) visit(k);
      });
      order.push(i);
    };
    paths.forEach((_, i) => visit(i));
    return order.find((i) => {
      const goal = this.nodesFor(paths[i]);
      return !same(this.paths[i], goal) && !same(this.paths[i].toReversed(), goal);
    }) ?? -1;
  }

  /** Draws the right path for a pair, turning pieces to fit and cutting whatever is in the way. */
  hint(pair) {
    const goal = this.nodesFor(this.level.paths[pair]);
    const pieces = goal.filter((n) => cellOf(n) in this.turned);
    pieces.forEach((n) => (this.turned[cellOf(n)] = n & 3));
    const taken = (n) => goal.includes(n) || pieces.some((p) => cellOf(p) === cellOf(n));
    this.commit(this.paths.map((p, i) => {
      const at = p.findIndex(taken);
      return i === pair ? goal : at < 0 ? p : this.cut(p, at);
    }));
    this.drag = this.undoState = null;
    this.hinted = true;
    this.moves++;
    this.lastPair = pair;
    return this.solved() ? [{ type: 'win' }] : [];
  }

  save() {
    const { paths, turned, moves, hinted } = this;
    return { paths, turned, moves, hinted };
  }
}
