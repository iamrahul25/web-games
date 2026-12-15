/*
 * Jigsaw rules, without any drawing: how a picture is cut, where every piece is, and what snaps together.
 *
 * Lengths are in picture pixels. A piece's place is stored as its offset from home, so a piece is solved at (0, 0) and
 * two neighbours fit when their offsets are equal. Pieces that have been joined share one group, and so one offset.
 */
(function (root) {
  /** The difficulty levels. `cols` by `rows` is for a wide picture; an upright one is turned. */
  const SIZES = [
    { n: 12, name: 'Starter', cols: 4, rows: 3, stars: 1 },
    { n: 24, name: 'Easy', cols: 6, rows: 4, stars: 1 },
    { n: 48, name: 'Medium', cols: 8, rows: 6, stars: 2 },
    { n: 108, name: 'Hard', cols: 12, rows: 9, stars: 3 },
    { n: 192, name: 'Expert', cols: 16, rows: 12, stars: 3 },
    { n: 300, name: 'Master', cols: 20, rows: 15, stars: 3 },
  ];
  /** How far a tab can reach past its piece, in parts of the shorter side. */
  const PAD = 0.32;
  const TRAY = 0, TABLE = 1, HOME = 2;

  /** Repeatable random numbers, so a saved puzzle is cut the same way again. */
  function seeded(a) {
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rnd) {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }

  const sizeOf = (n) => SIZES.find((s) => s.n === n) || SIZES[1];

  /**
   * One cut between two pieces: ten points of three joined curves, along the side (0 to 1) and away from it. The tab
   * bends to a random side and is never quite the same twice.
   */
  function cut(rnd) {
    const t = 0.1, j = () => (rnd() - 0.5) * 0.08;
    const side = rnd() < 0.5 ? -1 : 1;
    const a = j(), b = j(), c = j(), d = j(), e = j();
    return [
      [0, 0], [0.2, a], [0.5 + b + d, -t + c], [0.5 - t + b, t + c], [0.5 - 2 * t + b - d, 3 * t + c],
      [0.5 + 2 * t + b - d, 3 * t + c], [0.5 + t + b, t + c], [0.5 + b + d, -t + c], [0.8, e], [1, 0],
    ].map(([u, v]) => [u, v * side]);
  }

  /** A new puzzle of `n` pieces for a picture of w by h. */
  function create(n, w, h, seed) {
    const size = sizeOf(n);
    const [cols, rows] = w >= h ? [size.cols, size.rows] : [size.rows, size.cols];
    const rnd = seeded(seed);
    const count = cols * rows;
    const game = {
      n: count, seed, w, h, cols, rows, cw: w / cols, ch: h / rows,
      right: [], below: [], // the cut on that side of each piece, null on the border
      at: new Array(count).fill(TRAY), group: new Array(count).fill(null),
      tray: [], groups: [], // groups: bottom to top
      home: 0,
    };
    for (let i = 0; i < count; i++) {
      game.right.push(i % cols < cols - 1 ? cut(rnd) : null);
      game.below.push(i < count - cols ? cut(rnd) : null);
    }
    game.tray = shuffle(Array.from({ length: count }, (_, i) => i), rnd);
    return game;
  }

  const col = (g, i) => i % g.cols;
  const row = (g, i) => Math.floor(i / g.cols);
  const isEdge = (g, i) => col(g, i) === 0 || row(g, i) === 0 || col(g, i) === g.cols - 1 || row(g, i) === g.rows - 1;
  function neighbours(g, i) {
    const out = [];
    if (col(g, i) > 0) out.push(i - 1);
    if (col(g, i) < g.cols - 1) out.push(i + 1);
    if (row(g, i) > 0) out.push(i - g.cols);
    if (row(g, i) < g.rows - 1) out.push(i + g.cols);
    return out;
  }

  /** Draws the outline of piece i into `path` (a Path2D or a canvas context), from its own top left corner. */
  function outline(g, i, path, scale = 1) {
    const w = g.cw * scale, h = g.ch * scale, m = Math.min(w, h);
    const curves = (pts) => { for (let k = 1; k < 10; k += 3) path.bezierCurveTo(...pts[k], ...pts[k + 1], ...pts[k + 2]); };
    const across = (c, y) => c.map(([u, v]) => [u * w, y + v * m]);
    const down = (c, x) => c.map(([u, v]) => [x + v * m, u * h]);
    const top = row(g, i) ? g.below[i - g.cols] : null, left = col(g, i) ? g.right[i - 1] : null;
    path.moveTo(0, 0);
    if (top) curves(across(top, 0)); else path.lineTo(w, 0);
    if (g.right[i]) curves(down(g.right[i], w)); else path.lineTo(w, h);
    if (g.below[i]) curves(across(g.below[i], h).reverse()); else path.lineTo(0, h);
    if (left) curves(down(left, 0).reverse()); else path.lineTo(0, 0);
    path.closePath();
  }

  /** Lifts a piece out of the tray onto the table. Returns its group, which is on top. */
  function take(g, i, dx, dy) {
    if (g.at[i] !== TRAY) return null;
    g.tray.splice(g.tray.indexOf(i), 1);
    const group = { dx, dy, ids: [i] };
    g.at[i] = TABLE;
    g.group[i] = group;
    g.groups.push(group);
    return group;
  }
  /** Puts a single loose piece back into the tray, before position `slot` of the tray list. */
  function stow(g, group, slot = g.tray.length) {
    if (group.ids.length !== 1) return false;
    const i = group.ids[0];
    g.groups.splice(g.groups.indexOf(group), 1);
    g.group[i] = null;
    g.at[i] = TRAY;
    g.tray.splice(Math.max(0, Math.min(g.tray.length, slot)), 0, i);
    return true;
  }
  function raise(g, group) {
    g.groups.splice(g.groups.indexOf(group), 1);
    g.groups.push(group);
  }

  /**
   * Lets go of a group. Within `reach` of its place it locks into the picture, and next to a matching loose piece it
   * joins that. Returns { home: ids that locked in, joined: how many groups were joined, group: what is left loose }.
   */
  function drop(g, group, reach) {
    const near = (dx, dy) => Math.abs(dx) <= reach && Math.abs(dy) <= reach;
    let joined = 0;
    if (!near(group.dx, group.dy)) {
      for (let more = true; more;) {
        more = false;
        for (const i of group.ids) {
          const other = neighbours(g, i).map((k) => g.group[k]).find((o) => o && o !== group && near(o.dx - group.dx, o.dy - group.dy));
          if (!other) continue;
          // the dropped group moves to the one that was already lying there
          group.dx = other.dx;
          group.dy = other.dy;
          for (const k of other.ids) g.group[k] = group;
          group.ids = group.ids.concat(other.ids);
          g.groups.splice(g.groups.indexOf(other), 1);
          joined++;
          more = true;
          break;
        }
      }
    }
    if (!near(group.dx, group.dy)) return { home: [], joined, group };
    g.groups.splice(g.groups.indexOf(group), 1);
    for (const i of group.ids) { g.at[i] = HOME; g.group[i] = null; }
    g.home += group.ids.length;
    return { home: group.ids, joined, group: null };
  }

  const solved = (g) => g.home === g.n;
  /** True when every piece of the border is in place. */
  const framed = (g) => g.at.every((a, i) => a === HOME || !isEdge(g, i));

  /** A good piece to place next: one that touches the most finished border and pieces. Null when solved. */
  function suggest(g) {
    let best = null, top = -1;
    for (let i = 0; i < g.n; i++) {
      if (g.at[i] === HOME) continue;
      const near = neighbours(g, i);
      // a corner has two sides to line up with, an edge one, and every finished neighbour helps
      const score = (4 - near.length) * 1.5 + near.filter((k) => g.at[k] === HOME).length * 2 + (g.at[i] === TABLE ? 0.5 : 0);
      if (score > top) { top = score; best = i; }
    }
    return best;
  }

  /** A puzzle as plain data for saving, and back. `unpack` returns null when the data doesn't add up. */
  function pack(g) {
    return { n: g.n, seed: g.seed, tray: g.tray.slice(), loose: g.groups.map((o) => [Math.round(o.dx), Math.round(o.dy), o.ids.slice()]) };
  }
  function unpack(data, w, h) {
    try {
      if (!SIZES.some((s) => s.n === data.n)) return null;
      const g = create(data.n, w, h, data.seed);
      const seen = new Set();
      const claim = (i) => {
        if (!Number.isInteger(i) || i < 0 || i >= g.n || seen.has(i)) throw new Error('bad piece');
        seen.add(i);
      };
      data.tray.forEach(claim);
      for (const [dx, dy, ids] of data.loose) {
        if (!Number.isFinite(dx) || !Number.isFinite(dy) || !ids.length) return null;
        ids.forEach(claim);
      }
      g.tray = data.tray.slice();
      g.at.fill(HOME);
      for (const i of g.tray) g.at[i] = TRAY;
      for (const [dx, dy, ids] of data.loose) {
        const group = { dx, dy, ids: ids.slice() };
        g.groups.push(group);
        for (const i of ids) { g.at[i] = TABLE; g.group[i] = group; }
      }
      g.home = g.n - seen.size;
      return g;
    } catch (e) {
      return null;
    }
  }

  const api = { SIZES, PAD, TRAY, TABLE, HOME, seeded, sizeOf, create, col, row, isEdge, neighbours, outline, take, stow, raise, drop, solved, framed, suggest, pack, unpack };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.JigsawEngine = api;
})(this);
