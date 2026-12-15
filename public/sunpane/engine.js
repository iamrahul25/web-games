/* Sunpane rules, without any drawing. Shared by the game and scripts/check-sunpane.mjs. */
(function (root) {
  const N = 8;
  const COLORS = 7; // glass colours are 1 to 7, 0 is an empty pane
  const GLOW = 3; // a streak goes out after this many pieces in a row without a full line
  const CHARGES = 3; // the most Reglazes a player can hold
  const TOP_STREAK = 10; // the highest multiplier
  const SKIES = 7;

  // ---------- the pieces: rows of a drawing, how often it comes early in a run and how often late ----------
  const DRAWN = [
    ['#', 3, 2], ['##', 5, 3], ['#/#', 5, 3], ['###', 7, 5], ['#/#/#', 7, 5], ['####', 6, 6], ['#/#/#/#', 6, 6],
    ['#####', 3, 5], ['#/#/#/#/#', 3, 5], ['##/##', 9, 6], ['###/###', 5, 6], ['##/##/##', 5, 6], ['###/###/###', 3, 6],
    ['##/#.', 4, 3], ['##/.#', 4, 3], ['#./##', 4, 3], ['.#/##', 4, 3],
    ['###/#..', 2, 3], ['###/..#', 2, 3], ['#../###', 2, 3], ['..#/###', 2, 3],
    ['##/#./#.', 2, 3], ['##/.#/.#', 2, 3], ['#./#./##', 2, 3], ['.#/.#/##', 2, 3],
    ['###/.#.', 2, 3], ['.#./###', 2, 3], ['#./##/#.', 2, 3], ['.#/##/.#', 2, 3],
    ['##./.##', 1.5, 3], ['.##/##.', 1.5, 3], ['#./##/.#', 1.5, 3], ['.#/##/#.', 1.5, 3],
    ['###/#../#..', 1.5, 3], ['###/..#/..#', 1.5, 3], ['#../#../###', 1.5, 3], ['..#/..#/###', 1.5, 3],
    ['#./.#', 0, 1.5], ['.#/#.', 0, 1.5],
  ];

  // Boards are also kept as two 32-bit numbers (rows 0-3 and 4-7), so whole hands can be tried out quickly.
  const bit = (i) => (i < 32 ? [(1 << i) >>> 0, 0] : [0, (1 << (i - 32)) >>> 0]);
  const maskOf = (list) => list.reduce(([a, b], i) => { const [c, d] = bit(i); return [(a | c) >>> 0, (b | d) >>> 0]; }, [0, 0]);

  const SHAPES = DRAWN.map(([rows, early, late], id) => {
    const cells = [];
    rows.split('/').forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && cells.push([x, y])));
    const w = Math.max(...cells.map((c) => c[0])) + 1, h = Math.max(...cells.map((c) => c[1])) + 1;
    const spots = [];
    for (let y = 0; y + h <= N; y++)
      for (let x = 0; x + w <= N; x++) spots.push(maskOf(cells.map(([cx, cy]) => (y + cy) * N + x + cx)));
    return { id, cells, w, h, early, late, spots };
  });

  const LINES = []; // rows 0-7, then columns 0-7, each a list of eight cells
  for (let a = 0; a < N; a++) LINES.push(Array.from({ length: N }, (_, k) => a * N + k));
  for (let a = 0; a < N; a++) LINES.push(Array.from({ length: N }, (_, k) => k * N + a));
  const LINE_MASKS = LINES.map(maskOf);

  const bitsOf = (board) => { const l = []; board.forEach((c, i) => c && l.push(i)); return maskOf(l); };

  /** Takes the full lines off a bit board. Returns [a, b, how many]. */
  function wipe(a, b) {
    let ca = 0, cb = 0, n = 0;
    for (const [ma, mb] of LINE_MASKS)
      if ((a & ma) >>> 0 === ma && (b & mb) >>> 0 === mb) { ca |= ma; cb |= mb; n++; }
    return [(a & ~ca) >>> 0, (b & ~cb) >>> 0, n];
  }

  /** Whether all the shapes can go down in some order. Stops looking after `budget.n` placements. */
  function solvable(a, b, shapes, budget) {
    if (!shapes.length) return true;
    const tried = new Set();
    for (let k = 0; k < shapes.length; k++) {
      if (tried.has(shapes[k])) continue;
      tried.add(shapes[k]);
      const rest = shapes.filter((_, j) => j !== k);
      for (const [ma, mb] of SHAPES[shapes[k]].spots) {
        if (a & ma || b & mb) continue;
        if (--budget.n < 0) return false;
        const [na, nb] = wipe((a | ma) >>> 0, (b | mb) >>> 0);
        if (solvable(na, nb, rest, budget)) return true;
      }
    }
    return false;
  }

  /** The most lines one of these shapes could fill right now. */
  function promise(a, b, shapes) {
    let best = 0;
    for (const s of shapes)
      for (const [ma, mb] of SHAPES[s].spots)
        if (!(a & ma || b & mb)) best = Math.max(best, wipe((a | ma) >>> 0, (b | mb) >>> 0)[2]);
    return best;
  }

  function pick(late, rnd) {
    const weight = (s) => Math.max(0.5 * late, s.early + (s.late - s.early) * late); // late: 0 to 1.5
    let r = rnd() * SHAPES.reduce((sum, s) => sum + weight(s), 0);
    for (const s of SHAPES) if ((r -= weight(s)) < 0) return s.id;
    return 0;
  }

  /**
   * Three new pieces. The draw is random, with a helping hand that fades as the skies go by: at first the three pieces
   * can always all be placed in some order, and a hand that can fill a line is preferred. Later more and more hands are
   * pure luck. A Reglaze always gets the full help.
   */
  function deal(board, hour, rnd = Math.random, helped = false) {
    const [a, b] = bitsOf(board);
    const late = Math.min(1.5, hour / 8);
    const want = helped || rnd() < 0.65 - hour * 0.07 ? 4 : 1;
    const fair = helped || rnd() < 1 - Math.max(0, hour - 3) * 0.1;
    let hand = null, top = -1, found = 0;
    for (let t = 0; t < 60 && found < want; t++) {
      const ids = [pick(late, rnd), pick(late, rnd), pick(late, rnd)];
      if (ids[0] === ids[1] && ids[1] === ids[2]) continue;
      if (fair ? !solvable(a, b, ids, { n: 4000 }) : !ids.some((s) => fitsAnywhere(board, s))) continue;
      found++;
      const p = promise(a, b, ids);
      if (p > top) { top = p; hand = ids; }
    }
    if (!hand) {
      // a nearly full window: at least one piece that fits, as long as there is an empty pane
      const fit = SHAPES.filter((s) => fitsAnywhere(board, s.id)).map((s) => s.id);
      hand = [fit.length ? fit[Math.floor(rnd() * fit.length)] : 0, pick(late, rnd), pick(late, rnd)];
    }
    const bag = Array.from({ length: COLORS }, (_, i) => i + 1);
    return hand.map((s) => ({ s, c: bag.splice(Math.floor(rnd() * bag.length), 1)[0] }));
  }

  function fits(board, s, x, y) {
    const sh = SHAPES[s];
    if (x < 0 || y < 0 || x + sh.w > N || y + sh.h > N) return false;
    return sh.cells.every(([cx, cy]) => !board[(y + cy) * N + x + cx]);
  }
  function fitsAnywhere(board, s) {
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (fits(board, s, x, y)) return true;
    return false;
  }

  /** The lines (numbers into LINES) a piece would fill at this spot. */
  function wouldFill(board, s, x, y) {
    const mine = new Set(SHAPES[s].cells.map(([cx, cy]) => (y + cy) * N + x + cx));
    const out = [];
    LINES.forEach((l, i) => l.every((c) => board[c] || mine.has(c)) && out.push(i));
    return out;
  }

  /** Lines needed to bring on the next sky. */
  const need = (hour) => Math.min(18, 8 + hour * 2);
  /** Points for n lines at once, before the streak: 10, 30, 60, 100, ... */
  const linePoints = (n) => 5 * n * (n + 1);

  function fresh(rnd = Math.random) {
    const board = Array(N * N).fill(0);
    return { board, hand: deal(board, 0, rnd), score: 0, streak: 0, idle: 0, hour: 0, toward: 0, lines: 0, placed: 0, topStreak: 0, charges: 1 };
  }

  const stuck = (run) => run.hand.every((p) => !p || !fitsAnywhere(run.board, p.s));
  const over = (run) => stuck(run) && !run.charges;

  /**
   * Puts piece `slot` with its top left corner at x, y and changes the run. Returns null when it does not fit,
   * otherwise { cells, lines, cleared: [{ i, c }], pure, sky, gained, lost, hours, dealt }:
   *   pure   full lines of a single colour     sky    the window is empty again
   *   lost   the streak that just went out     hours  new skies reached     dealt  three new pieces came
   */
  function place(run, slot, x, y, rnd = Math.random) {
    const p = run.hand[slot];
    if (!p || !fits(run.board, p.s, x, y)) return null;
    const cells = SHAPES[p.s].cells.map(([cx, cy]) => (y + cy) * N + x + cx);
    for (const i of cells) run.board[i] = p.c;
    run.hand[slot] = null;
    run.placed++;
    let gained = cells.length, lost = 0, hours = 0, pure = 0;

    const lines = LINES.map((_, i) => i).filter((i) => LINES[i].every((c) => run.board[c]));
    pure = lines.filter((i) => LINES[i].every((c) => run.board[c] === run.board[LINES[i][0]])).length;
    const cleared = [...new Set(lines.flatMap((i) => LINES[i]))].map((i) => ({ i, c: run.board[i] }));
    for (const { i } of cleared) run.board[i] = 0;
    const sky = cleared.length > 0 && run.board.every((c) => !c);

    if (lines.length) {
      run.streak++;
      run.idle = 0;
      run.topStreak = Math.max(run.topStreak, run.streak);
      gained += (linePoints(lines.length) + pure * 50) * Math.min(TOP_STREAK, run.streak) + (sky ? 300 : 0);
      run.lines += lines.length;
      run.toward += lines.length;
      while (run.toward >= need(run.hour)) {
        run.toward -= need(run.hour);
        run.hour++;
        hours++;
        run.charges = Math.min(CHARGES, run.charges + 1);
      }
    } else if (run.streak && ++run.idle >= GLOW) {
      lost = run.streak;
      run.streak = run.idle = 0;
    }
    run.score += gained;
    const dealt = run.hand.every((h) => !h);
    if (dealt) run.hand = deal(run.board, run.hour, rnd);
    return { cells, color: p.c, lines, cleared, pure, sky, gained, lost, hours, dealt };
  }

  /** Spends a charge on three new pieces. */
  function reglaze(run, rnd = Math.random) {
    if (!run.charges) return false;
    run.charges--;
    run.hand = deal(run.board, run.hour, rnd, true);
    return true;
  }

  const api = { N, COLORS, GLOW, CHARGES, TOP_STREAK, SKIES, SHAPES, LINES, need, linePoints, fresh, deal, fits, fitsAnywhere, wouldFill, place, reglaze, stuck, over, bitsOf, solvable };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SunpaneEngine = api;
})(this);
