/* Broadside: rules engine and bots. Pure logic, no DOM, so it also runs under Node for the bot check
   (scripts/check-broadside.mjs). Rules follow the classic two-player sea battle: each side hides a fleet on its own
   grid and the sides take turns calling squares on the other's grid until one fleet is gone. */
(function (root) {
  'use strict';

  const TYPES = {
    carrier: { name: 'Carrier', len: 5 },
    battleship: { name: 'Battleship', len: 4 },
    cruiser: { name: 'Cruiser', len: 3 },
    submarine: { name: 'Submarine', len: 3 },
    destroyer: { name: 'Destroyer', len: 2 },
  };

  const FLEET_BY_SIZE = {
    8: ['battleship', 'cruiser', 'submarine', 'destroyer'],
    10: ['carrier', 'battleship', 'cruiser', 'submarine', 'destroyer'],
    12: ['carrier', 'battleship', 'cruiser', 'cruiser', 'submarine', 'destroyer'],
    14: ['carrier', 'battleship', 'battleship', 'cruiser', 'cruiser', 'submarine', 'destroyer', 'destroyer'],
  };
  const SIZES = [8, 10, 12, 14];

  /** Tactical mode weapons. Charge comes from hits, sinks and runs of misses. */
  const WEAPONS = {
    sonar: { name: 'Sonar', cost: 35, uses: Infinity, key: '1' },
    torpedo: { name: 'Torpedo', cost: 60, uses: 2, key: '2' },
    artillery: { name: 'Artillery', cost: 100, uses: 2, key: '3' },
  };
  const CHARGE = { hit: 15, sunk: 25, missRun: 10, max: 100 };
  const usesFor = (n) => ({ torpedo: n >= 13 ? 3 : 2, artillery: n >= 13 ? 3 : 2 });

  const ROMAN = ['I', 'II', 'III', 'IV'];
  function fleetFor(n) {
    const list = FLEET_BY_SIZE[n] || FLEET_BY_SIZE[10];
    const seen = {};
    return list.map((type, id) => {
      seen[type] = (seen[type] || 0) + 1;
      const dup = list.filter((t) => t === type).length > 1;
      return { id, type, len: TYPES[type].len, name: TYPES[type].name + (dup ? ' ' + ROMAN[seen[type] - 1] : '') };
    });
  }

  const colName = (x) => String.fromCharCode(65 + x);
  const coord = (x, y) => colName(x) + (y + 1);

  class Board {
    constructor(n, fleet, allowTouch) {
      this.n = n;
      this.allowTouch = !!allowTouch;
      this.ships = fleet.map((f) => ({ ...f, x: -1, y: -1, v: false, placed: false, hits: new Array(f.len).fill(false), sunk: false }));
      this.occ = new Int16Array(n * n).fill(-1);
      this.shot = new Uint8Array(n * n); // 0 not fired, 1 miss, 2 hit
      this.mark = new Uint8Array(n * n); // 1: known empty (beside a sunk ship when ships may not touch)
      this.sonar = []; // { x, y, count } readings the attacker took on this board
    }
    idx(x, y) { return y * this.n + x; }
    inside(x, y) { return x >= 0 && y >= 0 && x < this.n && y < this.n; }
    cells(x, y, len, v) {
      const out = [];
      for (let k = 0; k < len; k++) out.push(v ? [x, y + k] : [x + k, y]);
      return out;
    }
    shipCells(s) { return this.cells(s.x, s.y, s.len, s.v); }

    canPlace(id, x, y, v) {
      const s = this.ships[id];
      for (const [cx, cy] of this.cells(x, y, s.len, v)) {
        if (!this.inside(cx, cy)) return false;
        const o = this.occ[this.idx(cx, cy)];
        if (o >= 0 && o !== id) return false;
        if (!this.allowTouch) {
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (!this.inside(nx, ny)) continue;
            const on = this.occ[this.idx(nx, ny)];
            if (on >= 0 && on !== id) return false;
          }
        }
      }
      return true;
    }
    /** Cells the ship would cover, clipped to the grid, for drawing a preview. */
    previewCells(id, x, y, v) {
      return this.cells(x, y, this.ships[id].len, v).filter(([cx, cy]) => this.inside(cx, cy));
    }
    place(id, x, y, v) {
      if (!this.canPlace(id, x, y, v)) return false;
      this.unplace(id);
      const s = this.ships[id];
      Object.assign(s, { x, y, v, placed: true });
      for (const [cx, cy] of this.shipCells(s)) this.occ[this.idx(cx, cy)] = id;
      return true;
    }
    unplace(id) {
      const s = this.ships[id];
      if (!s.placed) return;
      for (const [cx, cy] of this.shipCells(s)) this.occ[this.idx(cx, cy)] = -1;
      s.placed = false;
    }
    clear() { for (const s of this.ships) this.unplace(s.id); }
    allPlaced() { return this.ships.every((s) => s.placed); }

    /** Random legal fleet. 'spread' keeps ships apart and off the middle, which is harder for a hunter to find. */
    randomize(style) {
      const tryOnce = () => {
        this.clear();
        const order = [...this.ships].sort((a, b) => b.len - a.len);
        for (const s of order) {
          let ok = false;
          for (let t = 0; t < 400 && !ok; t++) {
            const v = Math.random() < 0.5;
            const x = Math.floor(Math.random() * (this.n - (v ? 0 : s.len - 1)));
            const y = Math.floor(Math.random() * (this.n - (v ? s.len - 1 : 0)));
            ok = this.place(s.id, x, y, v);
          }
          if (!ok) return false;
        }
        return true;
      };
      if (style !== 'spread') {
        while (!tryOnce());
        return;
      }
      let best = null, bestScore = -Infinity;
      for (let k = 0; k < 24; k++) {
        while (!tryOnce());
        const score = this.spreadScore() + Math.random() * 1.5;
        if (score > bestScore) { bestScore = score; best = this.ships.map((s) => [s.x, s.y, s.v]); }
      }
      this.clear();
      best.forEach(([x, y, v], id) => this.place(id, x, y, v));
    }
    spreadScore() {
      const c = (this.n - 1) / 2;
      let edge = 0, near = 0;
      const centers = this.ships.map((s) => [s.x + (s.v ? 0 : (s.len - 1) / 2), s.y + (s.v ? (s.len - 1) / 2 : 0)]);
      for (const [x, y] of centers) edge += Math.max(Math.abs(x - c), Math.abs(y - c)) / c;
      for (let i = 0; i < centers.length; i++) for (let j = i + 1; j < centers.length; j++) {
        const d = Math.hypot(centers[i][0] - centers[j][0], centers[i][1] - centers[j][1]);
        near += Math.min(d, this.n / 2);
      }
      return edge * 2 + near / centers.length;
    }

    canFire(x, y) { return this.inside(x, y) && !this.shot[this.idx(x, y)] && !this.mark[this.idx(x, y)]; }

    fire(x, y) {
      const i = this.idx(x, y);
      if (!this.canFire(x, y)) return { x, y, result: 'repeat' };
      const id = this.occ[i];
      if (id < 0) { this.shot[i] = 1; return { x, y, result: 'miss' }; }
      this.shot[i] = 2;
      const s = this.ships[id];
      s.hits[s.v ? y - s.y : x - s.x] = true;
      if (s.hits.every(Boolean)) {
        s.sunk = true;
        return { x, y, result: 'sunk', ship: s, marked: this.allowTouch ? [] : this.markAround(s) };
      }
      return { x, y, result: 'hit', ship: s };
    }
    markAround(s) {
      const out = [];
      for (const [cx, cy] of this.shipCells(s)) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = cx + dx, ny = cy + dy;
          if (!this.inside(nx, ny)) continue;
          const i = this.idx(nx, ny);
          if (this.occ[i] < 0 && !this.shot[i] && !this.mark[i]) { this.mark[i] = 1; out.push([nx, ny]); }
        }
      }
      return out;
    }
    allSunk() { return this.ships.every((s) => s.sunk); }
    afloat() { return this.ships.filter((s) => !s.sunk).length; }

    /** Artillery: the centre and its four neighbours, skipping squares already known. */
    artilleryCells(x, y) {
      return [[0, 0], [0, -1], [1, 0], [0, 1], [-1, 0]].map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy]) => this.canFire(cx, cy));
    }
    /** Sonar reads a 3x3 block; the centre is pulled in so the block stays on the grid. */
    sonarBox(x, y) {
      const cx = Math.max(1, Math.min(this.n - 2, x)), cy = Math.max(1, Math.min(this.n - 2, y));
      const cells = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) cells.push([cx + dx, cy + dy]);
      return { x: cx, y: cy, cells };
    }
    sonarRead(x, y) {
      const box = this.sonarBox(x, y);
      let count = 0;
      for (const [cx, cy] of box.cells) {
        const i = this.idx(cx, cy);
        if (this.occ[i] >= 0 && this.shot[i] !== 2) count++;
      }
      const reading = { x: box.x, y: box.y, count };
      this.sonar.push(reading);
      return { ...reading, cells: box.cells };
    }
    /** Torpedo: runs along a row from the left edge (or a column from the top) until it strikes an undamaged hull. */
    torpedoRun(x, y, dir) {
      const path = [];
      for (let k = 0; k < this.n; k++) {
        const cx = dir === 'v' ? x : k, cy = dir === 'v' ? k : y;
        const i = this.idx(cx, cy);
        path.push([cx, cy]);
        if (this.occ[i] >= 0 && this.shot[i] !== 2) return { path, impact: [cx, cy] };
      }
      return { path, impact: null };
    }
    torpedoUseful(x, y, dir) {
      for (let k = 0; k < this.n; k++) {
        const cx = dir === 'v' ? x : k, cy = dir === 'v' ? k : y;
        if (this.canFire(cx, cy)) return true;
      }
      return false;
    }
  }

  /** What the attacker knows about a board: 0 unknown, 1 miss, 2 hit (ship still afloat), 3 sunk ship, 4 known empty. */
  function viewOf(board) {
    const v = new Uint8Array(board.n * board.n);
    for (let i = 0; i < v.length; i++) {
      if (board.shot[i] === 1) v[i] = 1;
      else if (board.shot[i] === 2) v[i] = board.ships[board.occ[i]].sunk ? 3 : 2;
      else if (board.mark[i]) v[i] = 4;
    }
    return v;
  }
  const remainingLens = (board) => board.ships.filter((s) => !s.sunk).map((s) => s.len);

  // ---------------------------------------------------------------- bots
  const LEVELS = ['recruit', 'officer', 'captain', 'admiral'];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  /** Probability map: every way each remaining ship could still lie, weighted toward ones through unresolved hits. */
  function density(n, view, lens, opts) {
    const zero = opts.zero;
    const blocked = (i) => view[i] === 1 || view[i] === 3 || view[i] === 4 || (zero && zero[i]);
    let anyHit = false;
    for (let i = 0; i < view.length; i++) if (view[i] === 2) { anyHit = true; break; }
    const touchesHit = (x, y, len, v) => {
      const x1 = v ? x : x + len - 1, y1 = v ? y + len - 1 : y;
      for (let cy = y - 1; cy <= y1 + 1; cy++) for (let cx = x - 1; cx <= x1 + 1; cx++) {
        if (cx < 0 || cy < 0 || cx >= n || cy >= n) continue;
        if (cx >= x && cx <= x1 && cy >= y && cy <= y1) continue;
        if (view[cy * n + cx] === 2) return true;
      }
      return false;
    };
    const run = (target) => {
      const d = new Float64Array(n * n);
      let total = 0;
      for (const len of lens) {
        for (let v = 0; v < 2; v++) {
          const maxX = v ? n : n - len + 1, maxY = v ? n - len + 1 : n;
          for (let y = 0; y < maxY; y++) for (let x = 0; x < maxX; x++) {
            let ok = true, h = 0;
            for (let k = 0; k < len; k++) {
              const i = v ? (y + k) * n + x : y * n + x + k;
              if (blocked(i)) { ok = false; break; }
              if (view[i] === 2) h++;
            }
            if (!ok || (target && h === 0) || h === len) continue;
            // when ships may not touch, a hull can't lie beside a hit that isn't its own
            if (opts.noTouch && h && touchesHit(x, y, len, v)) continue;
            const w = target ? Math.pow(opts.hitW, h) : 1;
            for (let k = 0; k < len; k++) {
              const i = v ? (y + k) * n + x : y * n + x + k;
              if (view[i] === 0) { d[i] += w; total += w; }
            }
          }
        }
      }
      return { d, total };
    };
    let { d, total } = run(anyHit);
    if (anyHit && total === 0) d = run(false).d;
    if (opts.boost) for (let i = 0; i < d.length; i++) d[i] *= opts.boost[i];
    return { d, target: anyHit };
  }

  function bestCells(n, d, view) {
    let max = 0;
    for (let i = 0; i < d.length; i++) if (view[i] === 0 && d[i] > max) max = d[i];
    const out = [];
    if (max <= 0) return out;
    for (let i = 0; i < d.length; i++) if (view[i] === 0 && d[i] >= max * 0.999) out.push(i);
    return out;
  }

  class Bot {
    constructor(level) {
      this.level = LEVELS.indexOf(level) < 0 ? 1 : LEVELS.indexOf(level);
    }
    /**
     * ctx: { board (the enemy board: only its public view and sonar readings are used), mode, charge, uses }
     * Returns { kind: 'shot' | 'sonar' | 'torpedo' | 'artillery', x, y, dir? }
     */
    choose(ctx) {
      const b = ctx.board, n = b.n, view = viewOf(b), lens = remainingLens(b);
      const unknown = [];
      const hits = [];
      for (let i = 0; i < view.length; i++) {
        if (view[i] === 0) unknown.push(i);
        else if (view[i] === 2) hits.push(i);
      }
      const at = (i) => ({ x: i % n, y: Math.floor(i / n) });
      const shot = (i) => ({ kind: 'shot', ...at(i) });

      // sonar knowledge (only the two strongest ranks read it)
      let zero = null, boost = null;
      if (this.level >= 2 && b.sonar.length) {
        zero = new Uint8Array(n * n);
        boost = new Float64Array(n * n).fill(1);
        for (const r of b.sonar) {
          const box = b.sonarBox(r.x, r.y).cells.map(([x, y]) => y * n + x);
          const open = box.filter((i) => view[i] === 0).length;
          if (r.count === 0) box.forEach((i) => { zero[i] = 1; });
          // the reading counts undamaged hull squares, so they all sit among the block's unknown squares
          else if (open) box.forEach((i) => { boost[i] *= 1 + (r.count / open) * 2.2; });
        }
      }
      const tactical = ctx.mode === 'tactical';
      const can = (w) => tactical && ctx.charge >= WEAPONS[w].cost && (ctx.uses[w] === undefined || ctx.uses[w] > 0);

      // ---------------- Recruit: random fire, follows up on a hit half the time
      if (this.level === 0) {
        if (tactical && Math.random() < 0.3) {
          for (const w of ['artillery', 'torpedo', 'sonar']) {
            if (!can(w)) continue;
            const c = at(pick(unknown));
            if (w === 'torpedo') {
              const dir = Math.random() < 0.5 ? 'h' : 'v';
              if (b.torpedoUseful(c.x, c.y, dir)) return { kind: w, ...c, dir };
            } else return { kind: w, ...c };
          }
        }
        if (hits.length && Math.random() < 0.45) {
          const near = this.neighbours(n, view, hits);
          if (near.length) return shot(pick(near));
        }
        return shot(pick(unknown));
      }

      // ---------------- Officer: hunt on a checkerboard, then finish what it found
      if (this.level === 1) {
        if (tactical && hits.length && can('artillery')) {
          let best = hits[0], bestN = -1;
          for (const i of hits) {
            const p = at(i), k = b.artilleryCells(p.x, p.y).length;
            if (k > bestN) { bestN = k; best = i; }
          }
          if (bestN >= 2) return { kind: 'artillery', ...at(best) };
        }
        if (hits.length) {
          const line = this.lineEnds(n, view, hits);
          if (line.length) return shot(pick(line));
          const near = this.neighbours(n, view, hits);
          if (near.length) return shot(pick(near));
        }
        if (tactical && Math.random() < 0.25) {
          if (can('torpedo')) {
            const c = at(pick(unknown)), dir = Math.random() < 0.5 ? 'h' : 'v';
            if (b.torpedoUseful(c.x, c.y, dir)) return { kind: 'torpedo', ...c, dir };
          }
          if (can('sonar') && ctx.charge < 60) return { kind: 'sonar', ...at(pick(unknown)) };
        }
        const minLen = Math.min(...lens);
        const par = unknown.filter((i) => { const p = at(i); return (p.x + p.y) % Math.max(2, minLen) === 0; });
        return shot(pick(par.length ? par : unknown));
      }

      // ---------------- Captain / Admiral: probability plot
      const admiral = this.level === 3;
      const { d, target } = density(n, view, lens, { hitW: admiral ? 30 : 5, zero, boost, noTouch: admiral && !b.allowTouch });
      const singleMax = Math.max(...unknown.map((i) => d[i]));

      if (tactical) {
        // Artillery when five shells are worth clearly more than one
        if (can('artillery')) {
          let bestSum = 0, bestC = null;
          for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const cells = b.artilleryCells(x, y);
            if (cells.length < 3) continue;
            let sum = 0;
            for (const [cx, cy] of cells) sum += d[cy * n + cx];
            if (sum > bestSum) { bestSum = sum; bestC = { x, y }; }
          }
          if (bestC && bestSum >= singleMax * (admiral ? 2.3 : 2.8)) return { kind: 'artillery', ...bestC };
        }
        if (!target && can('torpedo') && (admiral || Math.random() < 0.5)) {
          // the line whose first likely hull lies early along the run
          let best = null, bestV = 0;
          for (let k = 0; k < n; k++) for (const dir of ['h', 'v']) {
            let v = 0, keep = 1;
            for (let s = 0; s < n; s++) {
              const i = dir === 'h' ? k * n + s : s * n + k;
              if (view[i] === 0) { const p = Math.min(0.95, d[i] / (singleMax || 1) * 0.6); v += keep * p; keep *= 1 - p; }
              else if (view[i] === 4 || view[i] === 1) v += keep * 0.12; // free scouting of empty water
            }
            if (v > bestV && b.torpedoUseful(dir === 'v' ? k : 0, dir === 'h' ? k : 0, dir)) { bestV = v; best = { x: dir === 'v' ? k : 0, y: dir === 'h' ? k : 0, dir }; }
          }
          if (best && bestV > 1.05 && (!can('artillery') || ctx.uses.artillery === 0)) return { kind: 'torpedo', ...best };
        }
        if (admiral && !target && can('sonar') && ctx.charge < 60 && Math.random() < 0.45) {
          let bestSum = 0, bestC = null;
          for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
            let sum = 0, open = 0;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
              const i = (y + dy) * n + x + dx;
              if (view[i] === 0) { sum += d[i]; open++; }
            }
            if (open >= 7 && sum > bestSum) { bestSum = sum; bestC = { x, y }; }
          }
          if (bestC) return { kind: 'sonar', ...bestC };
        }
      }

      // the Captain finishes a wounded ship by following the line, not the plot
      if (!admiral && target) {
        const line = this.lineEnds(n, view, hits);
        const near = line.length ? line : this.neighbours(n, view, hits);
        if (near.length) return shot(pick(near));
      }
      let pool = bestCells(n, d, view);
      // the Captain plots well but doesn't always trust the plot
      if (!admiral && Math.random() < 0.3) {
        const ranked = unknown.slice().sort((a, b2) => d[b2] - d[a]).slice(0, 6).filter((i) => d[i] > 0);
        if (ranked.length) pool = [pick(ranked)];
      }
      return shot(pool.length ? pick(pool) : pick(unknown));
    }

    neighbours(n, view, hits) {
      const out = new Set();
      for (const i of hits) {
        const x = i % n, y = Math.floor(i / n);
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < n && ny < n && view[ny * n + nx] === 0) out.add(ny * n + nx);
        }
      }
      return [...out];
    }
    /** Two or more hits in a row: the open squares at either end of that run. */
    lineEnds(n, view, hits) {
      const out = new Set();
      const isHit = (x, y) => x >= 0 && y >= 0 && x < n && y < n && view[y * n + x] === 2;
      const open = (x, y) => x >= 0 && y >= 0 && x < n && y < n && view[y * n + x] === 0;
      for (const i of hits) {
        const x = i % n, y = Math.floor(i / n);
        for (const [dx, dy] of [[1, 0], [0, 1]]) {
          if (!isHit(x + dx, y + dy) && !isHit(x - dx, y - dy)) continue;
          let a = 0; while (isHit(x - dx * (a + 1), y - dy * (a + 1))) a++;
          let c = 0; while (isHit(x + dx * (c + 1), y + dy * (c + 1))) c++;
          const s = [x - dx * (a + 1), y - dy * (a + 1)], e = [x + dx * (c + 1), y + dy * (c + 1)];
          if (open(...s)) out.add(s[1] * n + s[0]);
          if (open(...e)) out.add(e[1] * n + e[0]);
        }
      }
      return [...out];
    }
  }

  const api = { TYPES, SIZES, WEAPONS, CHARGE, LEVELS, usesFor, fleetFor, Board, Bot, viewOf, remainingLens, density, coord, colName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BSE = api;
})(typeof window !== 'undefined' ? window : globalThis);
