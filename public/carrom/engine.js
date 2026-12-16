/*
 * Carrom: the physics, the rules and the bots, with no drawing in it. Used by the page, and by scripts/check-carrom.mjs in Node.
 *
 * Lengths are centimetres on a 74 by 74 board, as in the laws of the game; x runs right and y down. Seat 0 sits at the
 * bottom, 1 on the right, 2 at the top and 3 on the left, so turns go round to the right. A shot is given from the
 * player's own chair: { x: how far along the base line, a: angle from straight ahead (right is positive), p: power 0 to 1 }.
 *
 * The same shot on the same board always ends the same way, down to the last digit. That is why shoot() can work out the
 * result at once (and the page can save it) while the page shows the stroke in its own time, and why bots can try shots
 * before they play one.
 *
 * Coins are numbered: 0 is the queen, 1 to 9 are white and 10 to 18 are black.
 */
(function (root) {
  'use strict';
  const SIZE = 74, COIN = 1.59, STRIKER = 2.065, POCKET = 2.5, COINS = 19;
  /** The middle of the base line, measured from the player's edge, and how far the striker may go along it. */
  const BASE = 11.74, X0 = 15.09, X1 = SIZE - X0;
  const MAX_ANGLE = 80 * Math.PI / 180;
  const POCKETS = [[POCKET, POCKET], [SIZE - POCKET, POCKET], [SIZE - POCKET, SIZE - POCKET], [POCKET, SIZE - POCKET]];
  const LEVELS = ['easy', 'medium', 'hard', 'elite', 'adaptive'];
  const MODES = ['classic', 'points'];
  const VALUE = [50, 20, 10]; // queen, white, black in a game for points
  const kind = (c) => (c === 0 ? 0 : c < 10 ? 1 : 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- physics ----------
  const SLOW = 118;           // how much speed sliding on the powdered board costs, cm/s per second
  const MASS = 15 / 5.3;      // the striker against a coin
  const BOUNCE = 0.93, FRAME = 0.74, GRIP = 0.07, FRAME_GRIP = 0.13;
  const STRIDE = 0.45, LONGEST = 1 / 120; // a step moves nothing further than STRIDE
  const V0 = 45, V1 = 640;
  const speedOf = (p) => V0 + (V1 - V0) * Math.pow(clamp(p, 0, 1), 1.55);
  const powerOf = (v) => Math.pow(clamp((v - V0) / (V1 - V0), 0, 1), 1 / 1.55);

  /** Disc 0 is the striker and disc c + 1 is coin c. s is the spin and a the angle a disc has turned. */
  function world(n = COINS + 1) {
    const f = () => new Float64Array(n);
    return { n, x: f(), y: f(), vx: f(), vy: f(), s: f(), a: f(), on: new Uint8Array(n), t: 0, fell: [], when: [], log: null };
  }
  const copyWorld = (w) => ({ n: w.n, x: w.x.slice(), y: w.y.slice(), vx: w.vx.slice(), vy: w.vy.slice(), s: w.s.slice(), a: w.a.slice(), on: w.on.slice(), t: w.t, fell: w.fell.slice(), when: w.when.slice(), log: null });
  const rad = (i) => (i ? COIN : STRIKER), mass = (i) => (i ? 1 : MASS);

  /** Lets two discs that touch and move towards each other bounce. Returns the speed they met at. */
  function bump(w, i, j, nx, ny) {
    const { vx, vy, s } = w, ri = rad(i), rj = rad(j), ii = 1 / mass(i), ij = 1 / mass(j), inv = ii + ij;
    const rx = vx[j] - vx[i], ry = vy[j] - vy[i], vn = rx * nx + ry * ny;
    if (vn >= 0) return 0;
    const e = vn < -8 ? BOUNCE : vn < -1 ? 0.6 : 0, jn = -(1 + e) * vn / inv;
    const tx = -ny, ty = nx, vt = rx * tx + ry * ty - s[i] * ri - s[j] * rj;
    const jt = clamp(-vt / (3 * inv), -GRIP * jn, GRIP * jn);
    const px = jn * nx + jt * tx, py = jn * ny + jt * ty;
    vx[i] -= px * ii; vy[i] -= py * ii; vx[j] += px * ij; vy[j] += py * ij;
    s[i] -= 2 * jt * ii / ri; s[j] -= 2 * jt * ij / rj;
    return -vn;
  }
  function frame(w, i, nx, ny) {
    const { vx, vy, s } = w, r = rad(i), vn = vx[i] * nx + vy[i] * ny;
    if (vn >= 0) return;
    const e = vn < -6 ? FRAME : 0.3, jn = -(1 + e) * vn, tx = -ny, ty = nx;
    const vt = vx[i] * tx + vy[i] * ty - s[i] * r, jt = clamp(-vt / 3, -FRAME_GRIP * jn, FRAME_GRIP * jn);
    vx[i] += jn * nx + jt * tx; vy[i] += jn * ny + jt * ty; s[i] -= 2 * jt / r;
    if (w.log) w.log.push({ type: 'frame', i, x: w.x[i] - nx * r, y: w.y[i] - ny * r, v: -vn });
  }

  const pairI = new Int16Array(400), pairJ = new Int16Array(400), pairX = new Float64Array(400), pairY = new Float64Array(400);
  /** Moves everything on by one small step. Returns how long the step was, or 0 when all discs lie still. */
  function step(w) {
    const { n, x, y, vx, vy, s, a, on } = w;
    let top = 0;
    for (let i = 0; i < n; i++) if (on[i]) { const v = vx[i] * vx[i] + vy[i] * vy[i]; if (v > top) top = v; }
    if (top === 0) return 0;
    const dt = Math.min(LONGEST, STRIDE / Math.sqrt(top)), lose = SLOW * dt;
    for (let i = 0; i < n; i++) {
      if (!on[i]) continue;
      const v = Math.hypot(vx[i], vy[i]);
      if (v > 0) {
        const k = v > lose ? (v - lose) / v : 0, m = (1 + k) / 2 * dt;
        x[i] += vx[i] * m; y[i] += vy[i] * m;
        vx[i] *= k; vy[i] *= k;
      }
      if (s[i]) { const d = lose * 1.33 / rad(i); a[i] += s[i] * dt; s[i] = Math.abs(s[i]) > d ? s[i] - Math.sign(s[i]) * d : 0; }
    }
    // Who touches whom. The direction of a hit is taken at the moment the discs met, not where the step left them.
    let m = 0;
    for (let i = 0; i < n; i++) {
      if (!on[i]) continue;
      const mi = vx[i] !== 0 || vy[i] !== 0;
      for (let j = i + 1; j < n; j++) {
        if (!on[j] || !(mi || vx[j] !== 0 || vy[j] !== 0)) continue;
        const R = rad(i) + COIN + 0.004, dx = x[j] - x[i], dy = y[j] - y[i];
        if (dx > R || dx < -R || dy > R || dy < -R) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= R * R) continue;
        let nx = dx, ny = dy;
        const rx = vx[j] - vx[i], ry = vy[j] - vy[i], vv = rx * rx + ry * ry, dot = dx * rx + dy * ry, r0 = R - 0.004;
        if (vv > 1 && d2 < r0 * r0 && dot < 0) {
          const back = (dot + Math.sqrt(Math.max(0, dot * dot - vv * (d2 - r0 * r0)))) / vv; // time since they met
          if (back > 0 && back < dt * 1.5) { nx = dx - rx * back; ny = dy - ry * back; }
        }
        const d = Math.hypot(nx, ny) || 1;
        pairI[m] = i; pairJ[m] = j; pairX[m] = nx / d; pairY[m] = ny / d; m++;
      }
    }
    // In a heap one hit passes on to the next coin, so go round a few times.
    for (let round = 0, busy = m > 0; busy && round < 12; round++) {
      busy = false;
      for (let k = 0; k < m; k++) {
        const i = pairI[k], j = pairJ[k], v = bump(w, i, j, pairX[k], pairY[k]);
        if (v > 0.01) busy = true;
        if (v > 1.5 && w.log) w.log.push({ type: 'hit', i, j, x: x[i] + pairX[k] * rad(i), y: y[i] + pairY[k] * rad(i), nx: pairX[k], ny: pairY[k], v });
      }
    }
    for (let k = 0; k < m; k++) {
      const i = pairI[k], j = pairJ[k], R = rad(i) + COIN, dx = x[j] - x[i], dy = y[j] - y[i], d = Math.hypot(dx, dy) || 1e-6;
      if (d >= R) continue;
      const push = (R - d) / d / (1 / mass(i) + 1), pi = push / mass(i);
      x[i] -= dx * pi; y[i] -= dy * pi; x[j] += dx * push; y[j] += dy * push;
    }
    for (let i = 0; i < n; i++) {
      if (!on[i]) continue;
      const r = rad(i), far = SIZE - r;
      // a disc whose middle is over a hole has nothing under it and falls
      const cx = x[i] < SIZE / 2 ? POCKET : SIZE - POCKET, cy = y[i] < SIZE / 2 ? POCKET : SIZE - POCKET;
      if ((x[i] - cx) * (x[i] - cx) + (y[i] - cy) * (y[i] - cy) < POCKET * POCKET) {
        on[i] = 0;
        w.fell.push(i);
        w.when.push(w.t);
        if (w.log) w.log.push({ type: 'fall', i, x: x[i], y: y[i], vx: vx[i], vy: vy[i], hole: [cx, cy], v: Math.hypot(vx[i], vy[i]) });
        vx[i] = vy[i] = s[i] = 0;
        continue;
      }
      if (x[i] < r) { x[i] = r + (r - x[i]) * FRAME; frame(w, i, 1, 0); } else if (x[i] > far) { x[i] = far - (x[i] - far) * FRAME; frame(w, i, -1, 0); }
      if (y[i] < r) { y[i] = r + (r - y[i]) * FRAME; frame(w, i, 0, 1); } else if (y[i] > far) { y[i] = far - (y[i] - far) * FRAME; frame(w, i, 0, -1); }
    }
    w.t += dt;
    return dt;
  }
  function run(w) { for (let k = 0; k < 20000 && step(w); k++); return w; }

  // ---------- from a chair to the board and back ----------
  /** A direction seen from a seat, as a direction on the board. */
  const turnOut = (seat, dx, dy) => (seat === 0 ? [dx, dy] : seat === 1 ? [dy, -dx] : seat === 2 ? [-dx, -dy] : [-dy, dx]);
  const turnIn = (seat, dx, dy) => turnOut((4 - seat) % 4, dx, dy);
  const H = SIZE / 2;
  const toBoard = (seat, x, y) => { const [dx, dy] = turnOut(seat, x - H, y - H); return [dx + H, dy + H]; };
  const toSeat = (seat, x, y) => { const [dx, dy] = turnIn(seat, x - H, y - H); return [dx + H, dy + H]; };

  // ---------- the game ----------
  /** The opening ring: queen in the middle, six coins round her, twelve round those. */
  function rack(rnd) {
    const cx = new Array(COINS).fill(H), cy = new Array(COINS).fill(H), d = 2 * COIN + 0.012, tilt = (rnd() - 0.5) * 0.14;
    let w = 1, b = 10;
    const put = (c, r, ang) => { cx[c] = H + Math.cos(ang) * r; cy[c] = H + Math.sin(ang) * r; };
    for (let i = 0; i < 6; i++) {
      const ang = tilt + Math.PI / 6 + i * Math.PI / 3;
      put(i % 2 ? b++ : w++, d, ang);
      put(w++, 2 * d, ang);
      put(b++, Math.sqrt(3) * d, ang + Math.PI / 6);
    }
    return { cx, cy };
  }

  /**
   * A new board. `seats` play in this order; `start` is the index of who breaks.
   * In a classic game the sides are the first, third... seat against the second, fourth..., and whoever breaks has white.
   */
  function fresh({ mode = 'classic', seats = [0, 2], start = 0 } = {}, rnd = Math.random) {
    if (mode === 'classic' && seats.length === 3) mode = 'points';
    const first = ((start % seats.length) + seats.length) % seats.length;
    return {
      mode, seats: seats.slice(), turn: seats[first], white: first % 2, ...rack(rnd), in: new Array(COINS).fill(-1),
      queen: -1, pend: false, score: [0, 0, 0, 0], got: [0, 0, 0, 0], best: [0, 0, 0, 0], fouls: [0, 0, 0, 0], shots: [0, 0, 0, 0],
      run: 0, strokes: 0, over: false, win: [], points: 0,
    };
  }
  const copy = (g) => ({
    ...g, cx: g.cx.slice(), cy: g.cy.slice(), in: g.in.slice(), score: g.score.slice(), got: g.got.slice(), best: g.best.slice(), fouls: g.fouls.slice(), shots: g.shots.slice(), win: g.win.slice(),
  });
  /** The side of a seat: 0 or 1 in a classic game, the seat's place round the table in a game for points. */
  const sideOf = (g, seat) => (g.mode === 'classic' ? g.seats.indexOf(seat) % 2 : g.seats.indexOf(seat));
  /** The kind of coin a side plays: 1 is white and 2 is black. */
  const kindOf = (g, side) => (side === g.white ? 1 : 2);
  const left = (g, k) => { let n = 0; for (let c = 0; c < COINS; c++) if (g.in[c] < 0 && (k === undefined || kind(c) === k)) n++; return n; };
  const nextSeat = (g, s) => g.seats[(g.seats.indexOf(s) + 1) % g.seats.length];
  /** Who won, or who leads, best first. */
  const standings = (g) => g.seats.slice().sort((p, q) => (g.mode === 'points' ? g.score[q] - g.score[p] : g.win.includes(q) - g.win.includes(p)) || g.got[q] - g.got[p]);

  function setWorld(g) {
    const w = world();
    for (let c = 0; c < COINS; c++) { w.x[c + 1] = g.cx[c]; w.y[c + 1] = g.cy[c]; w.on[c + 1] = g.in[c] < 0 ? 1 : 0; }
    return w;
  }
  /** Is the striker clear of every coin at this place on the base line? */
  function free(g, seat, x) {
    const [bx, by] = toBoard(seat, x, SIZE - BASE), R = STRIKER + COIN + 0.02;
    for (let c = 0; c < COINS; c++) if (g.in[c] < 0 && (g.cx[c] - bx) ** 2 + (g.cy[c] - by) ** 2 < R * R) return false;
    return true;
  }
  /** The nearest place to x where the striker can stand. */
  function seatX(g, seat, x) {
    x = clamp(x, X0, X1);
    for (let d = 0; d < X1 - X0; d += 0.1) {
      if (x - d >= X0 && free(g, seat, x - d)) return x - d;
      if (x + d <= X1 && free(g, seat, x + d)) return x + d;
    }
    return x;
  }
  /** The board with the striker on its way. */
  function ready(g, shot) {
    const w = setWorld(g), seat = g.turn, [x, y] = toBoard(seat, shot.x, SIZE - BASE), a = clamp(shot.a, -MAX_ANGLE, MAX_ANGLE), v = speedOf(shot.p);
    const [dx, dy] = turnOut(seat, Math.sin(a), -Math.cos(a));
    w.on[0] = 1; w.x[0] = x; w.y[0] = y; w.vx[0] = dx * v; w.vy[0] = dy * v;
    return w;
  }

  /** Puts a coin back: on the middle spot, or as near to it as there is room. */
  function putBack(g, c) {
    const ok = (x, y) => { for (let o = 0; o < COINS; o++) if (o !== c && g.in[o] < 0 && (g.cx[o] - x) ** 2 + (g.cy[o] - y) ** 2 < (2 * COIN + 0.01) ** 2) return false; return true; };
    let x = H, y = H;
    find: if (!ok(x, y)) for (let r = 0.6; r < 34; r += 0.6) for (let k = 0, n = Math.ceil(r * 5); k < n; k++) {
      x = H + Math.cos(k / n * Math.PI * 2) * r; y = H + Math.sin(k / n * Math.PI * 2) * r;
      if (ok(x, y)) break find;
    }
    g.in[c] = -1; g.cx[c] = x; g.cy[c] = y;
  }

  /**
   * Plays a stroke: changes g to how the board stands afterwards, with the turn given to whoever is next, and returns
   * { seat, start: the moving board to show, when: the times discs fell, out: what happened }. out has
   *   fell   the discs that fell, in order (0 is the striker, c + 1 a coin)   back   coins put back on the board
   *   gain   coins the player keeps     foul   the striker fell        again  the player goes on
   *   queen  'taken', 'covered' or 'back'        early  the last coin came back because the queen was still out
   */
  function shoot(g, shot, quick) {
    if (g.over) throw new Error('the board is over');
    const w = ready(g, shot), start = quick ? null : copyWorld(w);
    run(w);
    for (let c = 0; c < COINS; c++) if (w.on[c + 1]) { g.cx[c] = w.x[c + 1]; g.cy[c] = w.y[c + 1]; }
    return { seat: g.turn, start, when: w.when.slice(), out: settle(g, w.fell) };
  }

  function settle(g, fell) {
    const seat = g.turn, side = sideOf(g, seat), foul = fell.includes(0), list = fell.filter((i) => i).map((i) => i - 1);
    const out = { fell: fell.slice(), back: [], gain: 0, points: 0, foul, again: false, queen: null, early: false, over: false };
    for (const c of list) g.in[c] = side;
    const back = (c) => { putBack(g, c); out.back.push(c); };
    const queenBack = () => { if (g.in[0] >= 0 && g.queen < 0) { back(0); out.queen = 'back'; } g.pend = false; };
    const others = list.filter((c) => c);
    g.strokes++; g.shots[seat]++;
    if (foul) g.fouls[seat]++;

    if (g.mode === 'points') {
      if (foul) {
        others.forEach(back);
        queenBack();
        out.points = -Math.min(10, g.score[seat]);
      } else {
        for (const c of others) out.points += VALUE[kind(c)];
        out.gain = others.length;
        if (list.includes(0) || g.pend) {
          if (others.length || !left(g)) { out.points += VALUE[0]; out.gain++; g.queen = side; g.pend = false; out.queen = 'covered'; } else if (g.pend) queenBack();
          else { g.pend = true; out.queen = 'taken'; }
        }
        out.again = list.length > 0;
      }
      g.score[seat] += out.points;
      const top = g.seats.map((s) => g.score[s]).sort((a, b) => b - a);
      let rest = 0;
      for (let c = 0; c < COINS; c++) if (g.in[c] < 0 || (c === 0 && g.pend)) rest += VALUE[kind(c)];
      if (!rest || top[0] - top[1] > rest) { g.over = true; g.win = g.seats.filter((s) => g.score[s] === top[0]); g.points = top[0]; }
    } else {
      const mine = kindOf(g, side), theirs = 3 - mine, own = others.filter((c) => kind(c) === mine);
      for (const c of others) if (kind(c) === theirs) g.in[c] = 1 - side;
      if (foul) {
        own.forEach(back);
        queenBack();
        for (let c = COINS - 1; c > 0; c--) if (kind(c) === mine && g.in[c] >= 0) { back(c); break; } // and one more as the price
      } else {
        out.gain = own.length;
        if (list.includes(0) || g.pend) {
          if (own.length) { g.queen = side; g.pend = false; out.queen = 'covered'; } else if (g.pend) queenBack();
          else { g.pend = true; out.queen = 'taken'; }
        }
        out.again = own.length > 0 || out.queen === 'taken';
      }
      // nobody can finish while the queen is still to be covered: the last coin comes back
      if (g.queen < 0) for (const k of [mine, theirs]) if (!left(g, k)) {
        back(others.filter((c) => kind(c) === k).pop());
        if (k === mine) { out.early = true; out.again = false; out.gain--; queenBack(); }
      }
      const s = !left(g, mine) ? side : !left(g, theirs) ? 1 - side : -1;
      if (s >= 0) {
        g.over = true;
        g.win = g.seats.filter((_, i) => i % 2 === s);
        g.points = left(g, kindOf(g, 1 - s)) + (g.queen === s ? 3 : 0);
      }
    }
    g.got[seat] += out.gain;
    g.run = out.again ? g.run + out.gain : 0;
    g.best[seat] = Math.max(g.best[seat], out.gain + (out.again ? g.run - out.gain : 0));
    out.over = g.over;
    if (!g.over && !out.again) { g.turn = nextSeat(g, seat); g.pend = false; }
    return out;
  }

  /** Is this a board that can be carried on with? (Saved games come from the browser's storage.) */
  function valid(g) {
    const nums = (a, n) => Array.isArray(a) && a.length === n && a.every((v) => Number.isFinite(v));
    if (!g || !MODES.includes(g.mode) || !Array.isArray(g.seats) || g.seats.length < 2 || g.seats.length > 4 || !g.seats.every((s, i) => [0, 1, 2, 3].includes(s) && g.seats.indexOf(s) === i)) return false;
    if (!g.seats.includes(g.turn) || g.over || !nums(g.cx, COINS) || !nums(g.cy, COINS) || !nums(g.in, COINS) || !Array.isArray(g.win)) return false;
    if (g.mode === 'classic' && g.seats.length === 3) return false;
    if (![0, 1].includes(g.white) || typeof g.pend !== 'boolean' || ![g.run, g.strokes, g.queen].every(Number.isFinite)) return false;
    if (!['score', 'got', 'best', 'fouls', 'shots'].every((k) => nums(g[k], 4))) return false;
    return g.in.some((v) => v < 0) && g.in.every((v, c) => v >= 0 || (g.cx[c] > 0 && g.cx[c] < SIZE && g.cy[c] > 0 && g.cy[c] < SIZE));
  }

  // ---------- aiming ----------
  /**
   * Where a shot leads: the striker's way up to the first coin it meets, over the frame if need be, and how both go on.
   * { path: [[x, y]...], hit: null | { coin, x, y: the striker there, coinX, coinY, to: the coin's way, on: the striker's } }
   */
  function aim(g, shot, reach = 150) {
    const w = ready(g, shot), path = [[w.x[0], w.y[0]]];
    w.vx[0] = w.vx[0] / speedOf(shot.p) * 420; w.vy[0] = w.vy[0] / speedOf(shot.p) * 420;
    w.log = [];
    let gone = 0;
    for (let k = 0; k < 600; k++) {
      const px = w.x[0], py = w.y[0];
      if (!step(w)) break;
      for (const e of w.log) {
        if (e.type === 'hit') {
          const coin = e.j - 1, sx = w.on[0] ? e.x - e.nx * STRIKER : px, sy = w.on[0] ? e.y - e.ny * STRIKER : py;
          const len = (a, b) => { const d = Math.hypot(a, b) || 1; return [a / d, b / d, d]; };
          path.push([sx, sy]);
          return { path, hit: { coin, x: sx, y: sy, coinX: g.cx[coin], coinY: g.cy[coin], to: len(w.vx[e.j], w.vy[e.j]), on: len(w.vx[0], w.vy[0]) } };
        }
        if (e.type === 'fall') { path.push([e.x, e.y]); return { path, hit: null, lost: true }; }
        path.push([w.x[0], w.y[0]]);
      }
      w.log.length = 0;
      gone += Math.hypot(w.x[0] - px, w.y[0] - py);
      if (gone > reach || path.length > 3) break;
    }
    if (path.length < 4) path.push([w.x[0], w.y[0]]);
    return { path, hit: null };
  }

  // ---------- the bots ----------
  /** How steady a bot's hand is and how hard it thinks, for skills 0 (Easy), 1 (Medium), 2 (Hard) and 3 (Elite). */
  const HAND = {
    angle: [0.047, 0.024, 0.0125, 0.0062],  // the error in its aim, radians
    power: [0.14, 0.09, 0.05, 0.02],
    tries: [7, 14, 34, 64],                  // shots it plays out in its head
    again: [0, 1, 3, 5],                     // how often it checks the best ones for a wobble
    whim: [9, 4, 1, 0],                      // how far it is off when it compares two shots
  };
  /** Reads a row of HAND for any skill in between. Below 0, where only the adaptive bot goes, the hand gets shakier still. */
  const mix = (row, s) => { const i = Math.min(2, Math.floor(clamp(s, 0, 3))), t = clamp(s, 0, 3) - i; return row[i] + (row[i + 1] - row[i]) * t; };
  const skillOf = (level) => ({ easy: 0, medium: 1, hard: 2, elite: 3 })[level];
  const shaky = (s) => (s < 0 ? 1 - s * 1.5 : 1);
  const bell = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());

  const nearPocket = (x, y) => { let d = 1e9; for (const [a, b] of POCKETS) d = Math.min(d, Math.hypot(x - a, y - b)); return d; };
  /** What a stroke was worth to the player who made it. */
  function worth(before, after, out, seat) {
    let v = (out.again ? 6 : 0) - (out.foul ? 16 : 0) - (out.early ? 18 : 0);
    if (after.mode === 'points') {
      v += out.points * 0.7 + (out.queen === 'taken' ? 9 : 0);
      if (after.over) v += after.win.includes(seat) ? 60 : -60;
      return v;
    }
    const side = sideOf(after, seat), mine = kindOf(after, side);
    v += (left(before, mine) - left(after, mine)) * 12 - (left(before, 3 - mine) - left(after, 3 - mine)) * 10;
    if (out.queen === 'covered') v += 22;
    if (out.queen === 'taken') v += 9;
    if (after.over) v += after.win.includes(seat) ? 200 : -200;
    for (let c = 1; c < COINS; c++) if (after.in[c] < 0) v += Math.exp(-nearPocket(after.cx[c], after.cy[c]) / 9) * (kind(c) === mine ? 2 : -1.6);
    return v;
  }
  const wobble = (shot, s, rnd) => ({
    x: shot.x, a: clamp(shot.a + bell(rnd) * mix(HAND.angle, s) * shaky(s), -MAX_ANGLE, MAX_ANGLE), p: clamp(shot.p * (1 + bell(rnd) * mix(HAND.power, s) * shaky(s)), 0.04, 1),
  });

  /**
   * Finds a shot for the player whose turn it is. A generator, so a page can let it think a little in every frame; the
   * shot it returns has the wobble of the bot's hand in it. `skill` goes from 0 to 3.
   */
  function* plan(g, skill, rnd = Math.random) {
    const seat = g.turn, side = sideOf(g, seat), mine = g.mode === 'classic' ? kindOf(g, side) : 0;
    const coins = [], spots = [];
    for (let c = 0; c < COINS; c++) if (g.in[c] < 0) { const [x, y] = toSeat(seat, g.cx[c], g.cy[c]); coins.push({ c, x, y }); }
    const places = 13;
    for (let i = 0; i < places; i++) { const x = clamp(X0 + (X1 - X0) * (i + (rnd() - 0.5) * 0.7) / (places - 1), X0, X1); if (free(g, seat, x)) spots.push(x); }
    if (!spots.length) spots.push(seatX(g, seat, H));
    const sy = SIZE - BASE, wish = (c) => {
      if (g.mode === 'points') return c ? (g.pend ? 50 : 0) + VALUE[kind(c)] : left(g) > 1 ? 45 : 60;
      if (!c) return left(g, mine) > 1 || g.pend ? 18 + 2 * (9 - left(g, mine)) : 60;
      if (kind(c) !== mine) return 0;
      return left(g, mine) === 1 && g.queen < 0 && !g.pend ? 0 : 20;
    };
    const clear = (x0, y0, x1, y1, R, ...skip) => {
      const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
      for (const o of coins) {
        if (skip.includes(o)) continue;
        const t = clamp(((o.x - x0) * dx + (o.y - y0) * dy) / l2, 0, 1);
        if ((x0 + dx * t - o.x) ** 2 + (y0 + dy * t - o.y) ** 2 < R * R) return false;
      }
      return true;
    };

    // every straight way to send a wanted coin to a pocket, with how much room for error it leaves
    const ideas = [], R = STRIKER + COIN, hand = Math.max(0.006, mix(HAND.angle, skill));
    for (const o of coins) {
      const w = wish(o.c);
      if (!w) continue;
      for (const [px, py] of POCKETS) {
        const dcp = Math.hypot(px - o.x, py - o.y) || 0.01, dx = (px - o.x) / dcp, dy = (py - o.y) / dcp, gx = o.x - dx * R, gy = o.y - dy * R;
        if (gx < STRIKER || gx > SIZE - STRIKER || gy < STRIKER || gy > SIZE - STRIKER) continue;
        if (!clear(o.x, o.y, px, py, 2 * COIN - 0.15, o)) continue;
        for (const sx of spots) {
          // straight at it, or over one of three sides of the frame (which gives back only part of the speed)
          const ways = [[gx - sx, gy - sy, 0]];
          if (skill > 0.8) ways.push([gx - sx, -(sy - STRIKER) - (gy - STRIKER) / FRAME, 1], [-(sx - STRIKER) - (gx - STRIKER) / FRAME, gy - sy, 2], [(SIZE - STRIKER - sx) + (SIZE - STRIKER - gx) / FRAME, gy - sy, 3]);
          for (const [wx, wy, via] of ways) {
            const dsg = Math.hypot(wx, wy), a = Math.atan2(wx, -wy);
            if (Math.abs(a) > MAX_ANGLE) continue;
            let ux = wx / dsg, uy = wy / dsg;
            if (via) {
              let hx, hy;
              if (via === 1) { const t = (sy - STRIKER) / -wy; hx = sx + wx * t; hy = STRIKER; uy = -uy * FRAME; } else { const at = via === 2 ? STRIKER : SIZE - STRIKER, t = (at - sx) / wx; hx = at; hy = sy + wy * t; ux = -ux * FRAME; }
              const l = Math.hypot(ux, uy); ux /= l; uy /= l;
              if (!clear(sx, sy, hx, hy, R - 0.05) || !clear(hx, hy, gx, gy, R - 0.05, o)) continue;
            } else if (!clear(sx, sy, gx, gy, R - 0.05, o)) continue;
            const cos = ux * dx + uy * dy;
            if (cos < 0.22) continue;
            const room = (POCKET * 0.85 / dcp) * (R * cos / dsg), sure = 1 - Math.exp(-Math.pow(room / hand, 1.2)), need = Math.sqrt(2 * SLOW * dcp + 1600) / (1.4 * cos);
            let v = Math.sqrt(need * need + 2 * SLOW * dsg);
            if (via) v *= 1.25;
            ideas.push({ shot: { x: sx, a, p: powerOf(v * 1.18) }, v: v * 1.18, rank: sure * w * (via ? 0.5 : 1) * (v > V1 ? 0.3 : 1) });
          }
        }
      }
    }
    ideas.sort((p, q) => q.rank - p.rank);
    const tries = Math.round(mix(HAND.tries, skill)), whim = mix(HAND.whim, skill), list = [];
    // a few from each idea's neighbourhood, so the whole list isn't one coin from thirteen places
    for (const o of ideas) {
      if (list.length >= tries) break;
      if (list.some((l) => l.idea && Math.abs(l.shot.x - o.shot.x) < 2 && Math.abs(l.shot.a - o.shot.a) < 0.02)) continue;
      list.push({ shot: o.shot, idea: true });
      if (skill > 1.5 && list.length < tries && rnd() < 0.5) list.push({ shot: { ...o.shot, p: powerOf(o.v * 1.55) } });
    }
    // nothing clear (or the break): hit the coins it wants, or the heap, hard
    const wanted = coins.filter((o) => wish(o.c)), breaking = g.strokes === 0;
    const loose = breaking ? Math.max(4, tries / 2) : Math.max(list.length ? 0 : 4, Math.min(tries * 0.4, tries - list.length));
    for (let i = 0; i < loose; i++) {
      const o = (wanted.length ? wanted : coins)[Math.floor(rnd() * (wanted.length || coins.length))], sx = spots[Math.floor(rnd() * spots.length)];
      const wall = !breaking && o.y > sy - 3, tx = breaking ? H + (rnd() - 0.5) * 5 : o.x + (rnd() - 0.5) * 2.4, ty = breaking ? H : wall ? -o.y / FRAME : o.y;
      list.push({ shot: { x: sx, a: clamp(Math.atan2(tx - sx, sy - ty), -MAX_ANGLE, MAX_ANGLE), p: breaking ? 0.82 + rnd() * 0.18 : 0.42 + rnd() * 0.5 } });
    }

    const test = (shot) => { const t = copy(g), { out } = shoot(t, shot, true); return worth(g, t, out, seat); };
    for (const o of list) {
      o.score = test(o.shot) + bell(rnd) * whim;
      yield;
    }
    list.sort((p, q) => q.score - p.score);
    const again = Math.round(mix(HAND.again, skill)), best = list.slice(0, again ? 6 : 1);
    if (again) for (const o of best) {
      // it looks good on paper: does it still, with a hand like this one's?
      let sum = o.score * 0.6;
      for (let i = 0; i < again; i++) { sum += test(wobble(o.shot, skill, rnd)); yield; }
      o.score = sum / (again + 0.6);
    }
    best.sort((p, q) => q.score - p.score);
    return wobble(best[0].shot, skill, rnd);
  }
  function think(g, skill, rnd) { const it = plan(g, skill, rnd); for (;;) { const r = it.next(); if (r.done) return r.value; } }

  // ---------- the adaptive level ----------
  /** How far a side or player has come, 0 to about 1. */
  function progress(g, seat) {
    if (g.mode === 'points') return clamp(g.score[seat] / (320 / g.seats.length + 40), 0, 1.2);
    const side = sideOf(g, seat);
    return (9 - left(g, kindOf(g, side))) / 9 + (g.queen === side ? 0.12 : 0);
  }
  /**
   * The skill an adaptive bot plays its next stroke with. `base` is what is known of the player (-0.9 to 3), `form` how the
   * player has been doing lately (-1 to 1). A player who falls behind meets a shakier hand, one who runs away a steadier
   * one, and the closer a board is to its end the more it counts, so most boards stay open to the last coins.
   */
  function adapt(g, seat, human, base, form = 0) {
    const mine = g.seats.filter((s) => human[s]), friend = g.mode === 'classic' && mine.some((s) => sideOf(g, s) === sideOf(g, seat));
    const rivals = g.seats.filter((s) => !human[s] && !(g.mode === 'classic' && mine.some((m) => sideOf(g, m) === sideOf(g, s))));
    const best = Math.max(...mine.map((s) => progress(g, s))), them = rivals.length ? Math.max(...rivals.map((s) => progress(g, s))) : best;
    const gap = best - them, late = 1 + Math.max(best, them) * 1.4;
    const push = clamp(gap * 2.6 * late + form * 0.35, -2.2, 2.2);
    return clamp(base + (friend ? -push * 0.6 : push), -1.3, 3);
  }
  /** What a finished board says about the player. `margin` is the player's progress less the best rival's. */
  const learn = (base, won, margin) => clamp(base + (won ? 0.22 : -0.26) + clamp(margin, -0.6, 0.6) * 0.5, -0.9, 3);

  const api = {
    SIZE, COIN, STRIKER, POCKET, POCKETS, BASE, X0, X1, COINS, MAX_ANGLE, LEVELS, MODES, VALUE, SLOW, V1, kind, speedOf, powerOf,
    fresh, copy, valid, shoot, settle, ready, free, seatX, aim, left, sideOf, kindOf, nextSeat, standings, toBoard, toSeat, turnOut, turnIn,
    world, setWorld, copyWorld, step, run, plan, think, skillOf, progress, adapt, learn, nearPocket,
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CarromEngine = api;
})(typeof window === 'undefined' ? globalThis : window);
