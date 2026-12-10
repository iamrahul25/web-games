/*
 * Mowbot engine: rules, simulation and solver. No DOM, so the game, the hint worker and the level generator
 * (scripts/gen-mowbot.mjs) all share it.
 *
 * The mower slides in a direction until something stops it, mowing every grass cell it crosses. Mow all grass.
 *
 * Map characters:
 *   #  wall (hedge)          .  grass            T  tall grass (two passes)     S  start (grass)
 *   X  saw blade (deadly)    ~  pond (deadly)    m  mud (stops the mower, no grass)
 *   ^  spikes up on even turns   v  spikes up on odd turns   (deadly while up)
 *   U D L R  arrow pad (turns the mower)        1 2 3  portals (each digit appears twice)
 *   G  gate, closed at start    g  gate, open at start    B  button (flips every gate)
 * Patrol saws: level.saws = [{ track: [[r, c], ...], at: startIndex }], moving one cell per turn and bouncing.
 * A "turn" passes after every move. Hazards hold still while the mower slides.
 */
(function () {
  const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  const ARROW = { U: 'up', D: 'down', L: 'left', R: 'right' };
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a * b) / gcd(a, b);

  function parse(level) {
    const rows = level.map;
    const H = rows.length, W = rows[0].length;
    const cell = [], need = [], portal = new Map(), byDigit = {};
    let start = -1, spikes = false;
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const ch = rows[r][c] || '#';
        const i = r * W + c;
        cell.push(ch);
        need.push(ch === '.' || ch === 'S' ? 1 : ch === 'T' ? 2 : 0);
        if (ch === 'S') start = i;
        if (ch === '^' || ch === 'v') spikes = true;
        if (ch >= '1' && ch <= '9') (byDigit[ch] = byDigit[ch] || []).push(i);
      }
    }
    for (const d in byDigit) { const [a, b] = byDigit[d]; portal.set(a, b); portal.set(b, a); }
    const saws = (level.saws || []).map((s) => ({ track: s.track.map(([r, c]) => r * W + c), at: s.at || 0 }));
    let P = spikes ? 2 : 1;
    for (const s of saws) P = lcm(P, Math.max(1, 2 * (s.track.length - 1)));
    return { W, H, cell, need, start, portal, saws, P };
  }

  function sawCell(s, tick) {
    const n = s.track.length;
    if (n < 2) return s.track[0];
    const per = 2 * (n - 1);
    const k = (((tick + s.at) % per) + per) % per;
    return s.track[k < n ? k : per - k];
  }
  const spikeUp = (ch, tick) => (ch === '^' ? tick % 2 === 0 : ch === 'v' ? tick % 2 === 1 : false);

  function init(G) {
    return { pos: G.start, tick: 0, flip: false, need: G.need.slice(), left: G.need.reduce((a, b) => a + (b > 0 ? 1 : 0), 0) };
  }

  function blocked(G, st, i) {
    const ch = G.cell[i];
    if (ch === '#') return true;
    if (ch === 'G') return !st.flip;
    if (ch === 'g') return st.flip;
    return false;
  }
  function deadly(G, st, i, tick) {
    const ch = G.cell[i];
    if (ch === 'X') return 'saw';
    if (ch === '~') return 'pond';
    if (spikeUp(ch, tick)) return 'spikes';
    for (const s of G.saws) if (sawCell(s, tick) === i) return 'saw';
    return null;
  }

  /**
   * Slide the mower. Returns { st, steps, result } where result is 'none' (could not move), 'move', 'win' or
   * 'dead', and steps lists every cell visited with what happened there, for the animation.
   */
  function move(G, st0, dirName) {
    let [dr, dc] = DIRS[dirName];
    const st = { pos: st0.pos, tick: st0.tick, flip: st0.flip, need: st0.need.slice(), left: st0.left };
    const steps = [];
    let r = Math.floor(st.pos / G.W), c = st.pos % G.W, dir = dirName;
    let guard = 0, moved = false;
    for (;;) {
      if (++guard > G.W * G.H * 4) return { st: st0, steps: [], result: 'loop' };
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= G.H || nc >= G.W || blocked(G, st, nr * G.W + nc)) {
        steps.push({ i: r * G.W + c, ev: 'bump', dir });
        break;
      }
      const i = nr * G.W + nc;
      r = nr; c = nc; moved = true;
      const why = deadly(G, st, i, st.tick);
      if (why) { steps.push({ i, ev: 'dead', why, dir }); st.pos = i; return { st, steps, result: 'dead', why }; }
      const step = { i, dir };
      if (st.need[i] > 0) { st.need[i]--; if (!st.need[i]) st.left--; step.cut = st.need[i] === 0 ? 'cut' : 'trim'; }
      const ch = G.cell[i];
      steps.push(step);
      if (ch === 'B') { st.flip = !st.flip; step.ev = 'button'; }
      if (ch === 'm') { step.ev = 'mud'; break; }
      if (ARROW[ch]) { dir = ARROW[ch]; [dr, dc] = DIRS[dir]; step.ev = 'arrow'; step.dir = dir; }
      if (G.portal.has(i)) {
        const j = G.portal.get(i);
        r = Math.floor(j / G.W); c = j % G.W;
        steps.push({ i: j, ev: 'warp', dir, from: i });
      }
    }
    if (!moved) return { st: st0, steps: [], result: 'none' };
    st.pos = r * G.W + c;
    if (st.left === 0) return { st, steps, result: 'win' };
    // the turn passes: saws step, spikes flip
    st.tick++;
    const why = deadly(G, st, st.pos, st.tick);
    if (why) { steps.push({ i: st.pos, ev: 'caught', why }); return { st, steps, result: 'dead', why }; }
    return { st, steps, result: 'move' };
  }

  const key = (G, st) => st.pos + ':' + (st.tick % G.P) + ':' + (st.flip ? 1 : 0) + ':' + st.need.join('');
  const NAMES = ['up', 'down', 'left', 'right'];

  /** Breadth-first search for the fewest moves. Returns { path: [dir, ...] | null, nodes, done }. */
  function solve(G, st0, limit = 250000) {
    if (st0.left === 0) return { path: [], nodes: 0, done: true };
    const seen = new Map([[key(G, st0), null]]);
    let frontier = [st0], nodes = 0;
    const parent = new Map();
    const k0 = key(G, st0);
    parent.set(k0, null);
    while (frontier.length) {
      const next = [];
      for (const st of frontier) {
        const ks = key(G, st);
        for (const d of NAMES) {
          const res = move(G, st, d);
          if (res.result === 'none' || res.result === 'dead' || res.result === 'loop') continue;
          const k = key(G, res.st);
          if (parent.has(k)) continue;
          parent.set(k, [ks, d]);
          if (res.result === 'win') {
            const path = [];
            let cur = k;
            while (parent.get(cur)) { const [pk, dd] = parent.get(cur); path.unshift(dd); cur = pk; }
            return { path, nodes, done: true };
          }
          if (++nodes > limit) return { path: null, nodes, done: false };
          next.push(res.st);
        }
      }
      frontier = next;
    }
    void seen;
    return { path: null, nodes, done: true };
  }

  globalThis.MowEngine = { DIRS, NAMES, parse, init, move, solve, sawCell, spikeUp, key };
})();
