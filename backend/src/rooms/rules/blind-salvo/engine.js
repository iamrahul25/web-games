// Copied by `npm run gen:games` from public/blind-salvo/js/engine.js: do not edit here.
// The rules. No drawing, no page, so the tests can play thousands of matches.
import { WEAPONS, orient, allForms } from './boards.js';
import { clamp, pick, shuffle } from './util.js';

const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];

// The lie of the land. Both players get the same one, so neither has the better sea.
export function makeTerrain(board, r = Math.random) {
  const { w, h } = board, n = w * h;
  for (let tries = 0; ; tries++) {
    const t = { w, h, void: Array(n).fill(false), rock: Array(n).fill(false), ice: Array(n).fill(false), crater: null };
    if (board.corners) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (Math.min(x, w - 1 - x) + Math.min(y, h - 1 - y) < board.corners) t.void[y * w + x] = true;
    const R = board.rocks;
    if (R?.crater) {
      const cx = w >> 1, cy = h >> 1;
      t.crater = [cx, cy];
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) t.rock[(cy + dy) * w + cx + dx] = true;
    }
    for (let b = 0; b < (R?.blobs || 0); b++) {
      // Keep a gap between islands, so there is always a way round.
      const free = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (near(t, x, y, 2).every(i => !t.rock[i])) free.push([x, y]);
      if (!free.length) break;
      let [x, y] = pick(free, r);
      const size = R.size[0] + Math.floor(r() * (R.size[1] - R.size[0] + 1));
      const mine = [];
      for (let k = 0; k < size; k++) {
        mine.push(y * w + x);
        const step = DIRS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, c]) => a >= 0 && c >= 0 && a < w && c < h && !mine.includes(c * w + a) && near(t, a, c, 1).every(i => !t.rock[i]));
        if (!step.length) break;
        [x, y] = pick(step, r);
      }
      for (const i of mine) t.rock[i] = true;
    }
    if (board.ice) {
      let left = board.ice;
      while (left > 0) {
        let x = Math.floor(r() * w), y = Math.floor(r() * h);
        for (let k = 0; k < 9 && left > 0; k++) {
          const i = y * w + x;
          if (!t.ice[i] && !t.rock[i]) { t.ice[i] = true; left--; }
          const [dx, dy] = pick(DIRS, r);
          x = clamp(x + dx, 0, w - 1); y = clamp(y + dy, 0, h - 1);
        }
      }
    }
    if (tries > 50 || randomFleet(board, t, r)) return t;
  }
}
function near({ w, h }, x, y, d) {
  const out = [];
  for (let b = Math.max(0, y - d); b <= Math.min(h - 1, y + d); b++) for (let a = Math.max(0, x - d); a <= Math.min(w - 1, x + d); a++) out.push(b * w + a);
  return out;
}

export const shipCells = (def, p) => orient(def.shape, p.rot, p.flip).map(([x, y]) => [x + p.x, y + p.y]);

// places[k] = { x, y, rot, flip } for fleet ship k. Ships may touch but not overlap.
export function fits(board, terrain, places, k) {
  const { w, h } = terrain, taken = new Set();
  places.forEach((p, j) => { if (p && j !== k) for (const [x, y] of shipCells(board.fleet[j], p)) taken.add(y * w + x); });
  return shipCells(board.fleet[k], places[k]).every(([x, y]) => {
    const i = y * w + x;
    return x >= 0 && y >= 0 && x < w && y < h && !terrain.rock[i] && !terrain.void[i] && !taken.has(i);
  });
}
export const fleetFits = (board, terrain, places) => board.fleet.every((_, k) => places[k] && fits(board, terrain, places, k));

export function randomFleet(board, terrain, r = Math.random, spread = 0) {
  const { w, h } = terrain;
  const order = board.fleet.map((_, k) => k).sort((a, b) => size(board.fleet[b]) - size(board.fleet[a]));
  for (let tries = 0; tries < 60; tries++) {
    const taken = new Uint8Array(w * h), places = [];
    const ok = order.every(k => {
      const spots = [];
      for (const { rot, flip, pts } of allForms(board.fleet[k].shape)) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let good = true, crowd = false;
        for (const [a, b] of pts) {
          const X = a + x, Y = b + y, i = Y * w + X;
          if (X >= w || Y >= h || terrain.rock[i] || terrain.void[i] || taken[i] === 1) { good = false; break; }
          if (taken[i] === 2) crowd = true;
        }
        // Careful captains leave a gap between their ships, most of the time.
        if (good && !(crowd && r() < spread)) spots.push({ x, y, rot, flip });
      }
      if (!spots.length) return false;
      const p = places[k] = pick(spots, r);
      const cells = shipCells(board.fleet[k], p);
      for (const [x, y] of cells) for (const [dx, dy] of DIRS) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < w && Y < h && !taken[Y * w + X]) taken[Y * w + X] = 2; }
      for (const [x, y] of cells) taken[y * w + x] = 1;
      return true;
    });
    if (ok) return places;
  }
  return null;
}
export const size = def => orient(def.shape).length;

// One player's water and everything in it.
// shot: 0 untouched, 1 miss, 2 hit, 3 mine. seen: 0 unknown, 1 known empty, 2 known ship.
export class Sea {
  constructor(board, terrain, places, r = Math.random) {
    this.board = board; this.w = terrain.w; this.h = terrain.h;
    this.terrain = terrain;
    const n = this.w * this.h;
    this.ice = terrain.ice.slice();
    this.ship = Array(n).fill(-1);
    this.shot = Array(n).fill(0);
    this.seen = Array(n).fill(0);
    this.mine = Array(n).fill(false);
    this.scans = [];
    this.ships = board.fleet.map((def, k) => {
      const cells = shipCells(def, places[k]).map(([x, y]) => y * this.w + x);
      for (const i of cells) this.ship[i] = k;
      return { k, def, place: places[k], cells, left: cells.length, sunk: false };
    });
    if (board.mines) {
      const free = this.ship.map((v, i) => i).filter(i => this.ship[i] < 0 && this.water(i));
      for (const i of shuffle(free, r).slice(0, board.mines)) this.mine[i] = true;
    }
  }
  water(i) { return !this.terrain.rock[i] && !this.terrain.void[i]; }
  // Worth aiming at: water, not fired on, not already known to be empty.
  fresh(i) { return this.water(i) && !this.shot[i] && this.seen[i] !== 1; }
  get afloat() { return this.ships.filter(s => !s.sunk && !s.def.decoy).length; }
  get dead() { return this.afloat === 0; }
  // Share of the fleet still floating, 0 to 1.
  get health() {
    let left = 0, all = 0;
    for (const s of this.ships) if (!s.def.decoy) { left += s.left; all += s.cells.length; }
    return left / all;
  }

  // The squares a weapon reaches, in firing order. dir: 0 right, 1 down, 2 left, 3 up.
  reach(wid, x, y, dir = 0) {
    const W = WEAPONS[wid], { w, h } = this, out = [];
    const add = (a, b) => { if (a >= 0 && b >= 0 && a < w && b < h && this.water(b * w + a)) out.push(b * w + a); };
    if (W.area === 'one') add(x, y);
    else if (W.area === 'plus') { add(x, y); for (const [a, b] of DIRS) add(x + a, y + b); }
    else if (W.area === 'line') {
      const [dx, dy] = DIRS[dir];
      let a = dx > 0 ? 0 : dx < 0 ? w - 1 : x, b = dy > 0 ? 0 : dy < 0 ? h - 1 : y;
      for (; a >= 0 && b >= 0 && a < w && b < h; a += dx, b += dy) {
        if (W.stops && this.terrain.rock[b * w + a]) break;
        add(a, b);
      }
    } else { const d = W.area === 'three' ? 1 : 2; for (let b = -d; b <= d; b++) for (let a = -d; a <= d; a++) add(x + a, y + b); }
    return out;
  }
  canAim(wid, x, y, dir) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return false;
    return this.reach(wid, x, y, dir).some(i => WEAPONS[wid].kind === 'scan' ? this.fresh(i) && this.seen[i] !== 2 : this.fresh(i));
  }

  strike(i, under = false) {
    if (this.shot[i] || !this.water(i)) return { t: 'dud', i };
    if (this.ice[i]) { this.ice[i] = false; if (!under) return { t: 'crack', i }; }
    const k = this.ship[i];
    if (this.mine[i]) { this.shot[i] = 3; return { t: 'mine', i }; }
    if (k < 0) { this.shot[i] = 1; return { t: 'miss', i }; }
    this.shot[i] = 2;
    const s = this.ships[k];
    const e = { t: 'hit', i, ship: k };
    if (--s.left === 0) { s.sunk = true; e.sunk = k; }
    return e;
  }

  fire(wid, x, y, dir = 0, r = Math.random) {
    const W = WEAPONS[wid], dist = i => Math.hypot(i % this.w - x, Math.floor(i / this.w) - y);
    let cells = this.reach(wid, x, y, dir), events = [], scan = null;
    if (W.kind === 'scan') {
      if (W.count) {
        const count = cells.filter(i => this.ship[i] >= 0).length;
        scan = { cells, count, area: W.area, x, y, dir };
        this.scans.push(scan);
      } else {
        for (const i of cells) if (!this.shot[i]) this.seen[i] = this.ship[i] >= 0 ? 2 : 1;
        scan = { cells, area: W.area, flare: true, x, y };
      }
    } else if (W.seeks) {
      const near = cells.filter(i => this.ship[i] >= 0 && !this.shot[i]).sort((a, b) => dist(a) - dist(b));
      const target = near[0] ?? cells.filter(i => this.fresh(i)).sort((a, b) => dist(a) - dist(b))[0];
      if (target !== undefined) events.push(this.strike(target, true));
      // Finding nothing is news too: the whole patch is empty.
      if (!near.length) for (const i of cells) if (!this.shot[i]) this.seen[i] = 1;
    } else if (W.stops) {
      for (const i of cells) {
        if (this.shot[i]) continue; // passes over squares already fired on
        const e = this.strike(i, true);
        events.push(e);
        if (e.t === 'hit' || e.t === 'mine') break;
      }
    } else {
      if (W.random) cells = shuffle(cells.filter(i => this.fresh(i)), r).slice(0, W.random);
      for (const i of cells) if (!this.shot[i]) events.push(this.strike(i));
    }
    const cleared = this.deduce();
    return { wid, x, y, dir, events, scan, cleared };
  }
  // A scan whose ship squares have all been found clears the rest of its patch.
  deduce() {
    const out = [];
    for (const s of this.scans) if (this.scanLeft(s) === 0) for (const i of s.cells) if (!this.shot[i] && !this.seen[i]) { this.seen[i] = 1; out.push(i); }
    return out;
  }
  // Ship squares in the scan that the shooter has not found yet.
  scanLeft(s) { return s.count - s.cells.filter(i => this.shot[i] === 2 || this.seen[i] === 2).length; }

  // What the other side is allowed to know. The bot gets this and nothing else.
  view() {
    const silent = !!this.board.rules.silent, { w, h } = this;
    const cells = this.shot.map((v, i) => !this.water(i) ? 'rock' : v === 2 ? 'hit' : v ? 'miss' : this.seen[i] === 1 ? 'clear' : this.seen[i] === 2 ? 'ship' : 'open');
    if (!silent) for (const s of this.ships) if (s.sunk) for (const i of s.cells) cells[i] = 'sunk';
    return {
      w, h, silent, cells, ice: this.ice.slice(), rock: this.terrain.rock.slice(),
      ships: this.ships.filter(s => silent || !s.sunk).map(s => s.def.shape),
      scans: this.scans.map(s => ({ cells: s.cells, left: this.scanLeft(s) })),
    };
  }
}

export class Match {
  constructor(board, terrain, fleets, r = Math.random, first = 0) {
    this.board = board; this.r = r;
    this.seas = fleets.map(f => new Sea(board, terrain, f, r));
    this.first = first; this.turn = first; this.round = 1; this.winner = -1;
    this.arms = [0, 1].map(() => Object.fromEntries(Object.values(board.arms).map(a => [a.id, a.cd ? { cd: 0 } : { n: a.n ?? Infinity }])));
    this.skip = [false, false];
    this.stats = [0, 1].map(() => ({ shots: 0, hits: 0, turns: 0, sunk: 0, specials: 0 }));
    this.shotsLeft = this.shotsFor(first);
  }
  shotsFor(p) { const s = this.board.rules.salvo; return s ? Math.min(s, this.seas[p].afloat) : 1; }
  ready(p, wid) { const a = this.arms[p][wid]; return !!a && (a.cd !== undefined ? a.cd === 0 : a.n > 0); }

  // Fire, then move the game on. Returns the shot and what followed, in order, for the screen to play back.
  shoot(wid, x, y, dir = 0) {
    const p = this.turn, sea = this.seas[1 - p];
    if (this.winner >= 0 || !this.ready(p, wid) || !sea.canAim(wid, x, y, dir)) return null;
    const a = this.arms[p][wid];
    if (a.cd !== undefined) a.cd = this.board.arms[wid].cd + 1; else a.n--;
    const shot = sea.fire(wid, x, y, dir, this.r);
    const st = this.stats[p], hits = shot.events.filter(e => e.t === 'hit').length;
    if (WEAPONS[wid].kind === 'hit') { st.shots++; if (hits) st.hits++; }
    if (wid !== 'cannon') st.specials++;
    st.sunk += shot.events.filter(e => e.sunk !== undefined && !sea.ships[e.sunk].def.decoy).length;
    const then = [];
    const mined = shot.events.some(e => e.t === 'mine');
    if (mined) { this.skip[p] = true; then.push({ t: 'mined', p }); }
    if (sea.dead) { this.winner = p; then.push({ t: 'win', p }); return { p, shot, then }; }
    // A hit costs nothing: the player goes on until a miss, or until a mine goes off.
    if (hits && !mined) { if (this.shotsLeft === 1) then.push({ t: 'again', p }); } else this.shotsLeft--;
    if (this.shotsLeft <= 0) this.pass(then);
    return { p, shot, then };
  }
  pass(then) {
    for (let guard = 0; guard < 4; guard++) {
      this.stats[this.turn].turns++;
      this.turn = 1 - this.turn;
      if (this.turn === this.first) {
        this.round++;
        if (this.board.rules.erupt && (this.round - 1) % this.board.rules.erupt === 0) then.push(this.erupt());
      }
      for (const a of Object.values(this.arms[this.turn])) if (a.cd) a.cd--;
      if (this.skip[this.turn]) { this.skip[this.turn] = false; then.push({ t: 'skip', p: this.turn }); continue; }
      break;
    }
    this.shotsLeft = this.shotsFor(this.turn);
    then.push({ t: 'turn', p: this.turn });
  }
  // Rounds until the next eruption lands.
  get eruptIn() { const e = this.board.rules.erupt; return e ? e - (this.round - 1) % e : 0; }
  erupt() {
    const hits = [];
    for (const p of [0, 1]) {
      const sea = this.seas[p];
      // The volcano never finishes a fleet off. A player has to do that.
      const free = shuffle(sea.shot.map((v, i) => i).filter(i => sea.water(i) && !sea.shot[i]), this.r);
      let n = 0;
      for (const i of free) {
        if (n === 3) break;
        const s = sea.ships[sea.ship[i]];
        if (s && s.left === 1 && sea.afloat === 1) continue;
        hits.push({ sea: p, ...sea.strike(i, true) }); n++;
      }
      sea.deduce();
    }
    return { t: 'erupt', hits };
  }
}
