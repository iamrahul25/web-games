/* 2048 rules, without any drawing. Shared by the game and scripts/check-2048.mjs. */
(function (root) {
  const N = 4;
  /** One step per direction: [column, row]. */
  const DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

  /** A board is 16 cells, row by row: null or { id, v }. */
  const empty = () => Array(N * N).fill(null);

  /** The four lines of a move, each listed from the wall the tiles slide towards. */
  function lines(dir) {
    const [dx, dy] = DIRS[dir];
    return Array.from({ length: N }, (_, a) =>
      Array.from({ length: N }, (_, b) => {
        const k = dx + dy < 0 ? b : N - 1 - b;
        return dx ? a * N + k : k * N + a;
      })
    );
  }

  /**
   * Slides the board. Returns null when nothing can move that way, otherwise
   *   cells   the new board (no new tile added yet)
   *   slides  { id, from, to } for every tile that was on the board
   *   merges  { id, v, at, from: [id, id] } for every pair that joined, v being the new value
   *   gained  points: the sum of the new values
   * Each tile merges at most once per move, and pairs nearest the wall go first. `nextId` names the merged tiles.
   */
  function move(cells, dir, nextId) {
    const out = empty();
    const slides = [];
    const merges = [];
    let gained = 0;
    let moved = false;
    for (const line of lines(dir)) {
      let k = 0;
      let open = null; // the last tile placed on this line, while it can still merge
      for (const i of line) {
        const t = cells[i];
        if (!t) continue;
        if (open && open.tile.v === t.v) {
          const m = { id: nextId(), v: t.v * 2 };
          out[open.at] = m;
          slides.push({ id: t.id, from: i, to: open.at });
          merges.push({ id: m.id, v: m.v, at: open.at, from: [open.tile.id, t.id] });
          gained += m.v;
          moved = true;
          open = null;
        } else {
          const at = line[k++];
          out[at] = t;
          slides.push({ id: t.id, from: i, to: at });
          if (at !== i) moved = true;
          open = { at, tile: t };
        }
      }
    }
    return moved ? { cells: out, slides, merges, gained } : null;
  }

  /** Adds a 2 (nine times in ten) or a 4 on a random empty cell. Returns { tile, at }, or null on a full board. */
  function spawn(cells, nextId, rnd = Math.random) {
    const free = [];
    for (let i = 0; i < cells.length; i++) if (!cells[i]) free.push(i);
    if (!free.length) return null;
    const at = free[Math.floor(rnd() * free.length)];
    const tile = { id: nextId(), v: rnd() < 0.9 ? 2 : 4 };
    cells[at] = tile;
    return { tile, at };
  }

  function canMove(cells) {
    for (let i = 0; i < cells.length; i++) {
      if (!cells[i]) return true;
      const v = cells[i].v;
      if (i % N < N - 1 && cells[i + 1] && cells[i + 1].v === v) return true;
      if (i + N < cells.length && cells[i + N] && cells[i + N].v === v) return true;
    }
    return false;
  }

  const highest = (cells) => cells.reduce((m, t) => (t && t.v > m ? t.v : m), 0);

  const api = { N, DIRS, empty, move, spawn, canMove, highest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Engine2048 = api;
})(this);
