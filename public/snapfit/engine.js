/*
 * Snapfit engine: rules and a breadth-first solver. No DOM, so the game and the level generator
 * (scripts/gen-snapfit.mjs) share it.
 *
 * The board is a W x H grid; '#' cells in `mask` are walls. Blocks are rigid polyominoes. Every block cell is either
 * blank or carries one piece of a picture: picture p is an n x n image cut into n*n pieces, piece (pr, pc).
 * A move drags one block through empty cells (unit steps, around corners) to any spot it can reach.
 * A picture snaps when all its pieces sit in the right formation relative to each other, anywhere on the board.
 * Its cells then leave the board; what is left of each block splits into its connected parts.
 * Clear every picture to win.
 *
 * Block flags: 'h' slides left/right only, 'v' up/down only, 'p' pinned (never moves),
 *              'i<k>' frozen until k pictures have snapped.
 * Level block: { r, c, f, cells: [[dr, dc, pic, pr, pc], ...] }   (pic -1 = blank cell)
 */
(function () {
  const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
  const bits = (m) => { let n = 0; while (m) { n += m & 1; m >>= 1; } return n; };

  function parse(level) {
    const W = level.w, H = level.h;
    const wall = new Uint8Array(W * H);
    if (level.mask) level.mask.forEach((row, r) => { for (let c = 0; c < W; c++) if (row[c] === '#') wall[r * W + c] = 1; });
    const pics = level.pics.map((p) => ({ n: p.n, art: p.art }));
    return { W, H, wall, pics, nPics: pics.length, all: (1 << pics.length) - 1 };
  }

  function flagsOf(f) {
    f = f || '';
    const m = /i(\d)/.exec(f);
    return { axis: f.includes('h') ? 'h' : f.includes('v') ? 'v' : '', pin: f.includes('p'), ice: m ? +m[1] : 0 };
  }

  function init(G, level) {
    const B = level.blocks.map((b, i) => {
      const fl = flagsOf(b.f);
      return { id: i, r: b.r, c: b.c, axis: fl.axis, pin: fl.pin, ice: fl.ice, cells: b.cells.map((x) => x.slice()) };
    });
    return { B, done: 0, moves: 0 };
  }

  const clone = (st) => ({ B: st.B.map((b) => Object.assign({}, b, { cells: b.cells })), done: st.done, moves: st.moves });
  const frozen = (st, b) => b.ice > 0 && bits(st.done) < b.ice;
  const movable = (st, b) => !b.pin && !frozen(st, b);

  function occ(G, st) {
    const o = new Int16Array(G.W * G.H).fill(-1);
    for (let i = 0; i < G.W * G.H; i++) if (G.wall[i]) o[i] = -2;
    st.B.forEach((b, bi) => { for (const x of b.cells) o[(b.r + x[0]) * G.W + b.c + x[1]] = bi; });
    return o;
  }

  function fits(G, o, b, bi, r, c) {
    for (const x of b.cells) {
      const rr = r + x[0], cc = c + x[1];
      if (rr < 0 || cc < 0 || rr >= G.H || cc >= G.W) return false;
      const v = o[rr * G.W + cc];
      if (v !== -1 && v !== bi) return false;
    }
    return true;
  }

  /** Every spot block bi can slide to, as [r, c, steps]. The block's own spot is left out. */
  function reach(G, st, bi, o) {
    const b = st.B[bi];
    if (!movable(st, b)) return [];
    o = o || occ(G, st);
    const seen = new Set([b.r * 64 + b.c]);
    const q = [[b.r, b.c, 0]], out = [];
    for (let k = 0; k < q.length; k++) {
      const [r, c, s] = q[k];
      for (let d = 0; d < 4; d++) {
        if (b.axis === 'h' && DR[d]) continue;
        if (b.axis === 'v' && DC[d]) continue;
        const nr = r + DR[d], nc = c + DC[d], key = nr * 64 + nc;
        if (nr < -8 || nc < -8 || seen.has(key)) continue;
        if (!fits(G, o, b, bi, nr, nc)) continue;
        seen.add(key);
        q.push([nr, nc, s + 1]);
        out.push([nr, nc, s + 1]);
      }
    }
    return out;
  }

  /** Can block bi take one unit step in direction d from its current spot? */
  function canStep(G, st, bi, d, o) {
    const b = st.B[bi];
    if (!movable(st, b)) return false;
    if (b.axis === 'h' && DR[d]) return false;
    if (b.axis === 'v' && DC[d]) return false;
    return fits(G, o || occ(G, st), b, bi, b.r + DR[d], b.c + DC[d]);
  }

  /** Pictures whose pieces are all in formation right now (not yet cleared). */
  function snapped(G, st) {
    let m = 0;
    for (let p = 0; p < G.nPics; p++) {
      if (st.done & (1 << p)) continue;
      let ar = null, ac = null, ok = true, cnt = 0;
      for (const b of st.B) {
        for (const x of b.cells) {
          if (x[2] !== p) continue;
          cnt++;
          const r0 = b.r + x[0] - x[3], c0 = b.c + x[1] - x[4];
          if (ar === null) { ar = r0; ac = c0; } else if (r0 !== ar || c0 !== ac) { ok = false; break; }
        }
        if (!ok) break;
      }
      if (ok && cnt === G.pics[p].n * G.pics[p].n) m |= 1 << p;
    }
    return m;
  }

  /** Remove the cells of the pictures in mask `m` and split what is left of each block into connected parts. */
  function clear(st, m) {
    const B = [];
    for (const b of st.B) {
      const keep = b.cells.filter((x) => x[2] < 0 || !(m & (1 << x[2])));
      if (keep.length === b.cells.length) { B.push(b); continue; }
      const left = new Set(keep.map((_, k) => k));
      while (left.size) {
        const first = left.values().next().value;
        const comp = [first]; left.delete(first);
        for (let q = 0; q < comp.length; q++) {
          const a = keep[comp[q]];
          for (const k of [...left]) {
            const x = keep[k];
            if (Math.abs(x[0] - a[0]) + Math.abs(x[1] - a[1]) === 1) { comp.push(k); left.delete(k); }
          }
        }
        comp.sort((a, b2) => a - b2);
        B.push(Object.assign({}, b, { cells: comp.map((k) => keep[k]) }));
      }
    }
    return { B, done: st.done | m, moves: st.moves };
  }

  /** Move block bi to (r, c). Returns { st, snapped: mask of pictures that snapped }. */
  function move(G, st, bi, r, c) {
    let s = clone(st);
    s.B[bi] = Object.assign({}, s.B[bi], { r, c });
    s.moves++;
    const m = snapped(G, s);
    if (m) s = clear(s, m);
    return { st: s, snapped: m };
  }

  const won = (G, st) => st.done === G.all;
  const key = (st) => st.done + ':' + st.B.map((b) => b.r + ',' + b.c).join(';');

  /** How far from done: for each picture still in pieces, how many separate formations its pieces sit in, minus one. */
  function spread(G, st) {
    let h = 0;
    for (let p = 0; p < G.nPics; p++) {
      if (st.done & (1 << p)) continue;
      const offs = new Set();
      for (const b of st.B) for (const x of b.cells) if (x[2] === p) offs.add((b.r + x[0] - x[3]) * 256 + (b.c + x[1] - x[4]));
      h += offs.size - 1;
    }
    return h;
  }

  /** Small binary heap keyed by .f then .h */
  function heap() {
    const a = [];
    const less = (x, y) => x.f < y.f || (x.f === y.f && x.h < y.h);
    return {
      get size() { return a.length; },
      push(n) { a.push(n); let i = a.length - 1; while (i) { const p = (i - 1) >> 1; if (!less(a[i], a[p])) break; [a[i], a[p]] = [a[p], a[i]]; i = p; } },
      pop() {
        const top = a[0], last = a.pop();
        if (a.length) {
          a[0] = last; let i = 0;
          for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && less(a[l], a[m])) m = l; if (r < a.length && less(a[r], a[m])) m = r; if (m === i) break; [a[i], a[m]] = [a[m], a[i]]; i = m; }
        }
        return top;
      },
    };
  }

  /**
   * A short clearing from st. With opt.optimal it searches breadth first (fewest moves, small boards only); otherwise
   * best first, guided by `spread`, which finds a short (not always shortest) clearing quickly.
   * Returns { moves, path: [[bi, r, c], ...], states } or null when there is no way or the search passed `cap` states.
   */
  function solve(G, st, opt) {
    opt = opt || {};
    if (opt.optimal) return bfs(G, st, opt);
    const cap = opt.cap || 200000, w = opt.weight || 1.4;
    const start = clone(st);
    if (won(G, start)) return { moves: 0, path: [] };
    const seen = new Map([[key(start), { g: 0, from: null, mv: null }]]);
    const open = heap();
    const h0 = spread(G, start);
    open.push({ s: start, k: key(start), g: 0, h: h0, f: h0 * w });
    while (open.size) {
      const n = open.pop();
      const rec = seen.get(n.k);
      if (rec.g < n.g) continue;
      const o = occ(G, n.s);
      for (let bi = 0; bi < n.s.B.length; bi++) {
        for (const [r, c] of reach(G, n.s, bi, o)) {
          const res = move(G, n.s, bi, r, c);
          const k = key(res.st), g = n.g + 1;
          const old = seen.get(k);
          if (old && old.g <= g) continue;
          seen.set(k, { g, from: n.k, mv: [bi, r, c] });
          if (won(G, res.st)) {
            const path = [];
            let cur = k;
            while (seen.get(cur).from !== null) { const e = seen.get(cur); path.unshift(e.mv); cur = e.from; }
            return { moves: path.length, path, states: seen.size };
          }
          const h = spread(G, res.st);
          open.push({ s: res.st, k, g, h, f: g + h * w });
        }
      }
      if (seen.size > cap) return null;
    }
    return null;
  }

  function bfs(G, st, opt) {
    const cap = (opt && opt.cap) || 250000;
    const start = clone(st);
    if (won(G, start)) return { moves: 0, path: [] };
    const seen = new Map([[key(start), null]]);
    let front = [start];
    while (front.length) {
      const next = [];
      for (const s of front) {
        const o = occ(G, s);
        for (let bi = 0; bi < s.B.length; bi++) {
          for (const [r, c] of reach(G, s, bi, o)) {
            const res = move(G, s, bi, r, c);
            const k = key(res.st);
            if (seen.has(k)) continue;
            seen.set(k, { from: key(s), mv: [bi, r, c] });
            if (won(G, res.st)) {
              const path = [];
              let cur = k;
              while (seen.get(cur)) { const e = seen.get(cur); path.unshift(e.mv); cur = e.from; }
              return { moves: path.length, path, states: seen.size };
            }
            next.push(res.st);
            if (seen.size > cap) return null;
          }
        }
      }
      front = next;
    }
    return null;
  }

  globalThis.SnapEngine = { DR, DC, bits, parse, init, clone, occ, reach, canStep, fits, snapped, clear, move, won, key, solve, spread, frozen, movable };
})();
