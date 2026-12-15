/*
 * Chess: the rules and the engine behind the bots. Pure logic, no DOM. The page uses it for legal moves and move
 * names, worker.js uses it to think, and scripts/check-chess.mjs tests it under Node.
 *
 * Board: 0x88. A square is rank * 16 + file, so a1 = 0, h1 = 7, a8 = 112, and `sq & 0x88` means "off the board".
 * Pieces: 1-6 are white pawn, knight, bishop, rook, queen, king; black adds 8.
 * A move is one number: from | to << 7 | promotion << 14 | kind << 17 (kind 1 en passant, 2 castling, 3 double step).
 * Search: iterative deepening alpha-beta with a hash table, null move, late move reductions and a capture search.
 */
(function (root) {
  'use strict';

  const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  const P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
  const LETTERS = '.PNBRQK..pnbrqk';
  const EP = 1, CASTLE = 2, DOUBLE = 3;
  const MATE = 30000, INF = 31000, MATED = MATE - 500, MAXPLY = 100, MAXGAME = 4096;
  const KNIGHT = [33, 31, 18, 14, -14, -18, -31, -33];
  const DIAG = [17, 15, -15, -17], LINE = [16, 1, -1, -16], ALL = [17, 16, 15, 1, -1, -15, -16, -17];
  const STEPS = [null, null, KNIGHT, DIAG, LINE, ALL, ALL];

  // ---------- attack tables, by distance between two squares ----------
  const BIT = new Uint8Array(16);
  BIT[P] = 1; BIT[P | 8] = 2;
  for (const c of [0, 8]) { BIT[N | c] = 4; BIT[B | c] = 8; BIT[R | c] = 16; BIT[Q | c] = 32; BIT[K | c] = 64; }
  const REACH = new Uint8Array(240), STEP = new Int8Array(240), NEAR = new Uint8Array(240);
  REACH[119 + 15] |= 1; REACH[119 + 17] |= 1; REACH[119 - 15] |= 2; REACH[119 - 17] |= 2;
  for (const d of KNIGHT) REACH[119 + d] |= 4;
  for (const d of ALL) { REACH[119 + d] |= 64; NEAR[119 + d] = 1; }
  NEAR[119] = 1;
  for (let n = 1; n < 8; n++) {
    for (const d of DIAG) { REACH[119 + d * n] |= 8 | 32; STEP[119 + d * n] = d; }
    for (const d of LINE) { REACH[119 + d * n] |= 16 | 32; STEP[119 + d * n] = d; }
  }

  // ---------- piece values: middlegame and endgame, from the 8th rank down (the public PeSTO tables) ----------
  const MG_VAL = [0, 82, 337, 365, 477, 1025, 0], EG_VAL = [0, 94, 281, 297, 512, 936, 0];
  const VAL = [0, 100, 320, 330, 500, 950, 20000, 0, 0, 100, 320, 330, 500, 950, 20000];
  const PHASE = [0, 0, 1, 1, 2, 4, 0, 0, 0, 0, 1, 1, 2, 4, 0];
  const MG_SQ = [null,
    [0,0,0,0,0,0,0,0, 98,134,61,95,68,126,34,-11, -6,7,26,31,65,56,25,-20, -14,13,6,21,23,12,17,-23, -27,-2,-5,12,17,6,10,-25, -26,-4,-4,-10,3,3,33,-12, -35,-1,-20,-23,-15,24,38,-22, 0,0,0,0,0,0,0,0],
    [-167,-89,-34,-49,61,-97,-15,-107, -73,-41,72,36,23,62,7,-17, -47,60,37,65,84,129,73,44, -9,17,19,53,37,69,18,22, -13,4,16,13,28,19,21,-8, -23,-9,12,10,19,17,25,-16, -29,-53,-12,-3,-1,18,-14,-19, -105,-21,-58,-33,-17,-28,-19,-23],
    [-29,4,-82,-37,-25,-42,7,-8, -26,16,-18,-13,30,59,18,-47, -16,37,43,40,35,50,37,-2, -4,5,19,50,37,37,7,-2, -6,13,13,26,34,12,10,4, 0,15,15,15,14,27,18,10, 4,15,16,0,7,21,33,1, -33,-3,-14,-21,-13,-12,-39,-21],
    [32,42,32,51,63,9,31,43, 27,32,58,62,80,67,26,44, -5,19,26,36,17,45,61,16, -24,-11,7,26,24,35,-8,-20, -36,-26,-12,-1,9,-7,6,-23, -45,-25,-16,-17,3,0,-5,-33, -44,-16,-20,-9,-1,11,-6,-71, -19,-13,1,17,16,7,-37,-26],
    [-28,0,29,12,59,44,43,45, -24,-39,-5,1,-16,57,28,54, -13,-17,7,8,29,56,47,57, -27,-27,-16,-16,-1,17,-2,1, -9,-26,-9,-10,-2,-4,3,-3, -14,2,-11,-2,-5,2,14,5, -35,-8,11,2,8,15,-3,1, -1,-18,-9,10,-15,-25,-31,-50],
    [-65,23,16,-15,-56,-34,2,13, 29,-1,-20,-7,-8,-4,-38,-29, -9,24,2,-16,-20,6,22,-22, -17,-20,-12,-27,-30,-25,-14,-36, -49,-1,-27,-39,-46,-44,-33,-51, -14,-14,-22,-46,-44,-30,-15,-27, 1,7,-8,-64,-43,-16,9,8, -15,36,12,-54,8,-28,24,14],
  ];
  const EG_SQ = [null,
    [0,0,0,0,0,0,0,0, 178,173,158,134,147,132,165,187, 94,100,85,67,56,53,82,84, 32,24,13,5,-2,4,17,17, 13,9,-3,-7,-7,-8,3,-1, 4,7,-6,1,0,-5,-1,-8, 13,8,8,10,13,0,2,-7, 0,0,0,0,0,0,0,0],
    [-58,-38,-13,-28,-31,-27,-63,-99, -25,-8,-25,-2,-9,-25,-24,-52, -24,-20,10,9,-1,-9,-19,-41, -17,3,22,22,22,11,8,-18, -18,-6,16,25,16,17,4,-18, -23,-3,-1,15,10,-3,-20,-22, -42,-20,-10,-5,-2,-20,-23,-44, -29,-51,-23,-15,-22,-18,-50,-64],
    [-14,-21,-11,-8,-7,-9,-17,-24, -8,-4,7,-12,-3,-13,-4,-14, 2,-8,0,-1,-2,6,0,4, -3,9,12,9,14,10,3,2, -6,3,13,19,7,10,-3,-9, -12,-3,8,10,13,3,-7,-15, -14,-18,-7,-1,4,-9,-15,-27, -23,-9,-23,-5,-9,-16,-5,-17],
    [13,10,18,15,12,12,8,5, 11,13,13,11,-3,3,8,3, 7,7,7,5,4,-3,-5,-3, 4,3,13,1,2,1,-1,2, 3,5,8,4,-5,-6,-8,-11, -4,0,-5,-1,-7,-12,-8,-16, -6,-6,0,2,-9,-9,-11,-3, -9,2,3,-1,-5,-13,4,-20],
    [-9,22,22,27,27,19,10,20, -17,20,32,41,58,25,30,0, -20,6,9,49,47,35,19,9, 3,22,24,45,57,40,57,36, -18,28,19,47,31,34,39,23, -16,-27,15,6,9,17,10,5, -22,-23,-30,-16,-16,-23,-36,-32, -33,-28,-22,-43,-5,-32,-20,-41],
    [-74,-35,-18,-18,-11,15,4,-17, -12,17,14,17,17,38,23,11, 10,17,23,15,20,45,44,13, -8,22,24,27,26,33,26,3, -18,-4,21,24,27,23,9,-11, -19,-3,11,21,23,16,7,-9, -27,-11,4,13,14,4,-5,-17, -53,-34,-21,-11,-28,-14,-24,-43],
  ];
  // one lookup per piece and square, white minus black
  const MG = new Int16Array(16 * 128), EG = new Int16Array(16 * 128);
  // random numbers that name a position (two 32-bit halves)
  const ZLO = new Int32Array(16 * 128), ZHI = new Int32Array(16 * 128);
  const ZCLO = new Int32Array(16), ZCHI = new Int32Array(16), ZELO = new Int32Array(128), ZEHI = new Int32Array(128);
  let seed = 0x2545f491;
  const rand32 = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
  const STMLO = rand32(), STMHI = rand32();
  for (let i = 0; i < 16; i++) { ZCLO[i] = rand32(); ZCHI[i] = rand32(); }
  for (let sq = 0; sq < 128; sq++) {
    if (sq & 0x88) continue;
    ZELO[sq] = rand32(); ZEHI[sq] = rand32();
    const r = sq >> 4, f = sq & 7, w = (7 - r) * 8 + f, b = r * 8 + f;
    for (let t = P; t <= K; t++) {
      MG[t * 128 + sq] = MG_VAL[t] + MG_SQ[t][w]; EG[t * 128 + sq] = EG_VAL[t] + EG_SQ[t][w];
      MG[(t | 8) * 128 + sq] = -MG_VAL[t] - MG_SQ[t][b]; EG[(t | 8) * 128 + sq] = -EG_VAL[t] - EG_SQ[t][b];
      for (const p of [t, t | 8]) { ZLO[p * 128 + sq] = rand32(); ZHI[p * 128 + sq] = rand32(); }
    }
  }
  // which castling rights survive a move from or to a square
  const KEEP = new Uint8Array(128).fill(15);
  KEEP[0] = 13; KEEP[4] = 12; KEEP[7] = 14; KEEP[112] = 7; KEEP[116] = 3; KEEP[119] = 11;

  // ---------- the position ----------
  const board = new Uint8Array(128);
  const list = new Uint8Array(32), count = new Uint8Array(2), slot = new Uint8Array(128); // squares per side, king first
  let side = 0, castling = 0, ep = -1, half = 0, full = 1, ply = 0;
  let lo = 0, hi = 0, pawnKey = 0, mg = 0, eg = 0, phase = 0;
  const uMove = new Int32Array(MAXGAME), uCap = new Uint8Array(MAXGAME), uCastle = new Uint8Array(MAXGAME), uEp = new Int16Array(MAXGAME);
  const uHalf = new Uint16Array(MAXGAME), uLo = new Int32Array(MAXGAME), uHi = new Int32Array(MAXGAME), uPawn = new Int32Array(MAXGAME);
  const uMg = new Int32Array(MAXGAME), uEg = new Int32Array(MAXGAME), uPhase = new Int16Array(MAXGAME);

  function add(p, sq) {
    const c = p >> 3, i = p * 128 + sq;
    board[sq] = p;
    slot[sq] = count[c];
    list[(c << 4) + count[c]++] = sq;
    lo ^= ZLO[i]; hi ^= ZHI[i]; mg += MG[i]; eg += EG[i]; phase += PHASE[p];
    if ((p & 7) === P) pawnKey ^= ZLO[i];
  }
  function take(sq) {
    const p = board[sq], c = p >> 3, i = p * 128 + sq, at = slot[sq], last = list[(c << 4) + --count[c]];
    list[(c << 4) + at] = last; slot[last] = at;
    board[sq] = 0;
    lo ^= ZLO[i]; hi ^= ZHI[i]; mg -= MG[i]; eg -= EG[i]; phase -= PHASE[p];
    if ((p & 7) === P) pawnKey ^= ZLO[i];
  }
  function shift(from, to) {
    const p = board[from], a = p * 128 + from, b = p * 128 + to, at = slot[from];
    board[from] = 0; board[to] = p; slot[to] = at; list[((p >> 3) << 4) + at] = to;
    lo ^= ZLO[a] ^ ZLO[b]; hi ^= ZHI[a] ^ ZHI[b]; mg += MG[b] - MG[a]; eg += EG[b] - EG[a];
    if ((p & 7) === P) pawnKey ^= ZLO[a] ^ ZLO[b];
  }
  // the same without the sums, for taking a move back
  function slide(from, to) {
    const p = board[from], at = slot[from];
    board[from] = 0; board[to] = p; slot[to] = at; list[((p >> 3) << 4) + at] = to;
  }

  function attacked(sq, by) {
    const base = by << 4, n = base + count[by];
    for (let i = base; i < n; i++) {
      const s = list[i], d = sq - s + 119, a = REACH[d];
      if (!a) continue;
      const b = BIT[board[s]];
      if (!(a & b)) continue;
      if (b & 71) return true; // pawn, knight, king
      const step = STEP[d];
      let t = s + step;
      while (t !== sq && !board[t]) t += step;
      if (t === sq) return true;
    }
    return false;
  }
  const inCheck = () => attacked(list[side << 4], side ^ 1);

  function make(m) {
    const from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, kind = m >> 17;
    uMove[ply] = m; uCastle[ply] = castling; uEp[ply] = ep; uHalf[ply] = half; uLo[ply] = lo; uHi[ply] = hi; uPawn[ply] = pawnKey;
    uMg[ply] = mg; uEg[ply] = eg; uPhase[ply] = phase;
    const p = board[from], capSq = kind === EP ? to + (side ? 16 : -16) : to, cap = board[capSq];
    uCap[ply++] = cap;
    half++;
    if (cap) { take(capSq); half = 0; }
    if (ep >= 0) { lo ^= ZELO[ep]; hi ^= ZEHI[ep]; ep = -1; }
    if (promo) { take(from); add(promo | (side << 3), to); half = 0; }
    else {
      shift(from, to);
      if ((p & 7) === P) {
        half = 0;
        if (kind === DOUBLE) {
          // only a real chance to take en passant counts, or equal positions would look different
          const foe = P | ((side ^ 1) << 3);
          if ((!((to + 1) & 0x88) && board[to + 1] === foe) || (!((to - 1) & 0x88) && board[to - 1] === foe)) {
            ep = (from + to) >> 1;
            lo ^= ZELO[ep]; hi ^= ZEHI[ep];
          }
        }
      } else if (kind === CASTLE) {
        if (to > from) shift(from + 3, from + 1); else shift(from - 4, from - 1);
      }
    }
    const keep = castling & KEEP[from] & KEEP[to];
    if (keep !== castling) { lo ^= ZCLO[castling] ^ ZCLO[keep]; hi ^= ZCHI[castling] ^ ZCHI[keep]; castling = keep; }
    if (side) full++;
    side ^= 1; lo ^= STMLO; hi ^= STMHI;
  }

  function unmake() {
    const m = uMove[--ply], from = m & 127, to = (m >> 7) & 127, kind = m >> 17, cap = uCap[ply];
    side ^= 1;
    if (side) full--;
    if ((m >> 14) & 7) {
      // the new piece goes, and the pawn takes over its place in the list
      const at = slot[to];
      board[to] = 0; board[from] = P | (side << 3); slot[from] = at; list[(side << 4) + at] = from;
    } else {
      slide(to, from);
      if (kind === CASTLE) { if (to > from) slide(from + 1, from + 3); else slide(from - 1, from - 4); }
    }
    if (cap) {
      const sq = kind === EP ? to + (side ? 16 : -16) : to, c = cap >> 3;
      board[sq] = cap; slot[sq] = count[c]; list[(c << 4) + count[c]++] = sq;
    }
    castling = uCastle[ply]; ep = uEp[ply]; half = uHalf[ply]; lo = uLo[ply]; hi = uHi[ply]; pawnKey = uPawn[ply];
    mg = uMg[ply]; eg = uEg[ply]; phase = uPhase[ply];
  }

  function makeNull() {
    uMove[ply] = 0; uEp[ply] = ep; uHalf[ply] = half; uLo[ply] = lo; uHi[ply] = hi;
    ply++; half = 0; // nothing before a passed turn can repeat
    if (ep >= 0) { lo ^= ZELO[ep]; hi ^= ZEHI[ep]; ep = -1; }
    side ^= 1; lo ^= STMLO; hi ^= STMHI;
  }
  function unmakeNull() { ply--; side ^= 1; ep = uEp[ply]; half = uHalf[ply]; lo = uLo[ply]; hi = uHi[ply]; }

  // ---------- moves ----------
  const moves = new Int32Array((MAXPLY + 4) * 256), order = new Int32Array((MAXPLY + 4) * 256);

  /** Writes the moves of the side to play from `at` on and returns where they end. Some may leave the king in check. */
  function generate(at, loud) {
    const foe = side ^ 1, base = side << 4, end = base + count[side];
    for (let i = base; i < end; i++) {
      const from = list[i], t = board[from] & 7;
      if (t === P) {
        const up = side ? -16 : 16, last = side ? 0 : 7, home = side ? 6 : 1;
        for (let d = up - 1; d <= up + 1; d += 2) {
          const to = from + d;
          if (to & 0x88) continue;
          if (board[to]) {
            if (board[to] >> 3 !== foe) continue;
            const m = from | to << 7;
            if (to >> 4 === last) for (let q = Q; q >= N; q--) moves[at++] = m | q << 14;
            else moves[at++] = m;
          } else if (to === ep) moves[at++] = from | to << 7 | EP << 17;
        }
        const to = from + up;
        if (!board[to]) {
          if (to >> 4 === last) { for (let q = Q; q >= (loud ? Q : N); q--) moves[at++] = from | to << 7 | q << 14; }
          else if (!loud) {
            moves[at++] = from | to << 7;
            if (from >> 4 === home && !board[to + up]) moves[at++] = from | (to + up) << 7 | DOUBLE << 17;
          }
        }
        continue;
      }
      const steps = STEPS[t], ray = t >= B && t <= Q;
      for (let k = 0; k < steps.length; k++) {
        const d = steps[k];
        let to = from + d;
        while (!(to & 0x88)) {
          const q = board[to];
          if (q) { if (q >> 3 === foe) moves[at++] = from | to << 7; break; }
          if (!loud) moves[at++] = from | to << 7;
          if (!ray) break;
          to += d;
        }
      }
      if (t === K && !loud && castling) {
        const r = side ? castling >> 2 : castling & 3;
        if (r & 1 && !board[from + 1] && !board[from + 2] && !attacked(from, foe) && !attacked(from + 1, foe)) moves[at++] = from | (from + 2) << 7 | CASTLE << 17;
        if (r & 2 && !board[from - 1] && !board[from - 2] && !board[from - 3] && !attacked(from, foe) && !attacked(from - 1, foe)) moves[at++] = from | (from - 2) << 7 | CASTLE << 17;
      }
    }
    return at;
  }

  /** Every legal move in the position. */
  function legal() {
    const base = (MAXPLY + 2) * 256, end = generate(base, false), out = [];
    for (let i = base; i < end; i++) {
      const m = moves[i];
      make(m);
      if (!attacked(list[(side ^ 1) << 4], side)) out.push(m);
      unmake();
    }
    return out;
  }

  function perft(depth) {
    let n = 0;
    for (const m of legal()) {
      if (depth === 1) { n++; continue; }
      make(m); n += perft(depth - 1); unmake();
    }
    return n;
  }

  // ---------- judging a position ----------
  const PAWNS = 1 << 14, pawnTable = new Int32Array(PAWNS * 4);
  const PASS_MG = [0, 0, 2, 6, 16, 34, 48, 0], PASS_EG = [0, 8, 12, 24, 42, 66, 84, 0];
  const DANGER = new Int16Array(64);
  for (let i = 0; i < 64; i++) DANGER[i] = Math.min(420, (i * i * 0.62) | 0);
  const low = new Int8Array(20), high = new Int8Array(20), many = new Int8Array(20); // pawns per file, with a spare on each side

  /** Doubled, lone and passed pawns. They change seldom, so the answer is kept by pawn position. */
  function judgePawns(i) {
    for (let k = 0; k < 20; k++) { low[k] = 9; high[k] = -1; many[k] = 0; }
    for (let c = 0; c < 2; c++) {
      for (let k = c << 4, n = k + count[c]; k < n; k++) {
        const s = list[k];
        if ((board[s] & 7) !== P) continue;
        const f = c * 10 + (s & 7) + 1, r = s >> 4;
        many[f]++;
        if (r < low[f]) low[f] = r;
        if (r > high[f]) high[f] = r;
      }
    }
    let m = 0, e = 0, files = 0;
    for (let c = 0; c < 2; c++) {
      const own = c * 10, foe = 10 - own, sign = c ? -1 : 1;
      for (let f = 1; f <= 8; f++) if (many[own + f]) files |= 1 << (f - 1 + c * 8);
      for (let k = c << 4, n = k + count[c]; k < n; k++) {
        const s = list[k];
        if ((board[s] & 7) !== P) continue;
        const f = (s & 7) + 1, r = s >> 4;
        if (many[own + f] > 1) { m -= 5 * sign; e -= 11 * sign; }
        if (!many[own + f - 1] && !many[own + f + 1]) { m -= 11 * sign; e -= 13 * sign; }
        const free = c
          ? low[foe + f] >= r && low[foe + f - 1] >= r && low[foe + f + 1] >= r
          : high[foe + f] <= r && high[foe + f - 1] <= r && high[foe + f + 1] <= r;
        if (free && r === (c ? low : high)[own + f]) {
          const up = c ? 7 - r : r, held = many[own + f - 1] || many[own + f + 1] ? 1.25 : 1;
          m += (PASS_MG[up] * held | 0) * sign; e += (PASS_EG[up] * held | 0) * sign;
        }
      }
    }
    pawnTable[i] = pawnKey; pawnTable[i + 1] = m; pawnTable[i + 2] = e; pawnTable[i + 3] = files;
  }

  let jitter = 0, salt = 0; // for bots that judge roughly
  /** The worth of the position for the side to play, in hundredths of a pawn. */
  function evaluate(alpha, beta) {
    const i = (pawnKey & (PAWNS - 1)) << 2;
    if (pawnTable[i] !== pawnKey || !pawnKey) judgePawns(i);
    let m = mg + pawnTable[i + 1], e = eg + pawnTable[i + 2];
    const ph = phase > 24 ? 24 : phase, files = pawnTable[i + 3];
    const rough = (m * ph + e * (24 - ph)) / 24 | 0, mine = side ? -rough : rough;
    if (mine + 260 < alpha || mine - 260 > beta) return finish(rough, files);
    for (let c = 0; c < 2; c++) {
      const king = list[(c ^ 1) << 4], own = files >> (c * 8) & 255, foe = files >> ((c ^ 1) * 8) & 255, base = c << 4;
      const foePawn = P | ((c ^ 1) << 3), front = c ? -16 : 16;
      let mm = 0, ee = 0, bishops = 0, heat = 0, hunters = 0;
      for (let k = base + 1, n = base + count[c]; k < n; k++) {
        const s = list[k], t = board[s] & 7;
        if (t === P) continue;
        let free = 0, near = 0;
        if (t === N) {
          for (let j = 0; j < 8; j++) {
            const to = s + KNIGHT[j];
            if (to & 0x88) continue;
            if (NEAR[to - king + 119]) near++;
            const q = board[to];
            if (q && q >> 3 === c) continue;
            // a square a pawn guards is no use
            const a = to + front - 1, b = to + front + 1;
            if ((!(a & 0x88) && board[a] === foePawn) || (!(b & 0x88) && board[b] === foePawn)) continue;
            free++;
          }
          mm += 5 * free - 20; ee += 4 * free - 16;
          if (near) { hunters++; heat += near * 2; }
          continue;
        }
        const steps = STEPS[t];
        for (let j = 0; j < steps.length; j++) {
          const d = steps[j];
          for (let to = s + d; !(to & 0x88); to += d) {
            if (NEAR[to - king + 119]) near++;
            const q = board[to];
            if (q) { if (q >> 3 !== c) free++; break; }
            free++;
          }
        }
        if (t === B) { bishops++; mm += 5 * free - 30; ee += 5 * free - 30; if (near) { hunters++; heat += near * 2; } }
        else if (t === R) {
          const bit = 1 << (s & 7);
          mm += 2 * free - 14; ee += 4 * free - 28;
          if (!(own & bit)) mm += foe & bit ? 12 : 26;
          if (near) { hunters++; heat += near * 3; }
        } else { mm += free - 13; ee += 2 * free - 26; if (near) { hunters++; heat += near * 4; } }
      }
      if (bishops > 1) { mm += 24; ee += 44; }
      if (hunters > 1) mm += DANGER[heat > 63 ? 63 : heat];
      // pawns in front of the king
      const ks = list[base], kr = ks >> 4;
      if (c ? kr >= 6 : kr <= 1) {
        const ownPawn = P | (c << 3);
        for (let d = -1; d <= 1; d++) {
          const a = ks + front + d, b = a + front;
          if (a & 0x88) continue;
          if (board[a] === ownPawn) mm += 10; else if (!(b & 0x88) && board[b] === ownPawn) mm += 5; else mm -= 9;
        }
      }
      if (c) { m -= mm; e -= ee; } else { m += mm; e += ee; }
    }
    return finish((m * ph + e * (24 - ph)) / 24 | 0, files);
  }
  function finish(v, files) {
    // the leader without pawns needs at least a rook more to win
    const c = v > 0 ? 0 : 1;
    if (phase < 12 && !(files >> (c * 8) & 255)) {
      if ((v > 0 ? eg : -eg) < 420) v = v / 6 | 0;
      else if (count[c ^ 1] === 1) {
        // alone against pieces: drive the king to the edge and bring your own closer
        const a = list[(c ^ 1) << 4], b = list[c << 4], ar = a >> 4, af = a & 7;
        const edge = Math.max(3 - ar, ar - 4) + Math.max(3 - af, af - 4), gap = Math.abs(ar - (b >> 4)) + Math.abs(af - (b & 7));
        v += (c ? -1 : 1) * (edge * 22 + (14 - gap) * 9);
      }
    }
    if (jitter) v += (((lo ^ salt) >>> 7) % (2 * jitter + 1)) - jitter;
    return (side ? -v : v) + 12;
  }
  /** Too few pieces for either side to ever give mate. */
  function bare() {
    if (count[0] + count[1] === 2) return true;
    if (count[0] + count[1] === 3) return phase === 1;
    if (count[0] === 2 && count[1] === 2 && phase === 2) {
      const a = list[1], b = list[17];
      return (board[a] & 7) === B && (board[b] & 7) === B && ((a >> 4) + a & 1) === ((b >> 4) + b & 1);
    }
    return false;
  }

  // ---------- exchanges on one square ----------
  function cheapest(sq, by) {
    const base = by << 4, n = base + count[by];
    let best = -1, worth = 99;
    for (let i = base; i < n; i++) {
      const s = list[i], p = board[s];
      if (!p || s === sq || p >> 3 !== by || (p & 7) >= worth) continue;
      const d = sq - s + 119, b = BIT[p];
      if (!(REACH[d] & b)) continue;
      if (!(b & 71)) {
        const step = STEP[d];
        let t = s + step;
        while (t !== sq && !board[t]) t += step;
        if (t !== sq) continue;
      }
      best = s; worth = p & 7;
    }
    return best;
  }
  const gain = new Int32Array(40), gone = new Int32Array(40), was = new Uint8Array(40);
  /** What a capture wins or loses once both sides have taken back on that square. */
  function exchange(m) {
    const to = (m >> 7) & 127;
    let n = 0, by = side ^ 1, at = m & 127, on = VAL[board[at]];
    gain[0] = m >> 17 === EP ? 100 : VAL[board[to]];
    while (n < 32) {
      gone[n] = at; was[n] = board[at]; board[at] = 0; n++;
      at = cheapest(to, by);
      if (at < 0) break;
      gain[n] = on - gain[n - 1];
      on = VAL[board[at]];
      by ^= 1;
    }
    for (let i = n - 1; i >= 0; i--) board[gone[i]] = was[i];
    while (--n > 0) gain[n - 1] = -Math.max(-gain[n - 1], gain[n]);
    return gain[0];
  }

  // ---------- search ----------
  const TT = 1 << 20, tKey = new Int32Array(TT), tMove = new Int32Array(TT), tScore = new Int16Array(TT), tDepth = new Int8Array(TT), tInfo = new Uint8Array(TT);
  const EXACT = 1, LOWER = 2, UPPER = 3;
  const killers = new Int32Array(MAXPLY * 2), past = new Int32Array(16 * 128), answer = new Int32Array(16 * 128);
  const statics = new Int32Array(MAXPLY + 2), tried = new Int32Array(MAXPLY * 64);
  const REDUCE = new Uint8Array(64 * 64);
  for (let d = 1; d < 64; d++) for (let n = 1; n < 64; n++) REDUCE[d * 64 + n] = Math.max(0, 0.6 + Math.log(d) * Math.log(n) / 2.2) | 0;
  let nodes = 0, stop = false, deadline = 0, nodeLimit = 0, age = 0, bestRoot = 0;
  const now = () => performance.now();
  const tick = () => { if ((++nodes & 1023) === 0 && (now() > deadline || (nodeLimit && nodes >= nodeLimit))) stop = true; };

  /** The position happened before, within the moves that can be undone. */
  function repeated() {
    for (let i = ply - 4, end = Math.max(0, ply - half); i >= end; i -= 2) if (uLo[i] === lo && uHi[i] === hi) return true;
    return false;
  }
  function hasPiece(c) {
    for (let i = (c << 4) + 1, n = (c << 4) + count[c]; i < n; i++) if ((board[list[i]] & 7) !== P) return true;
    return false;
  }
  function pick(i, end) {
    let best = i;
    for (let k = i + 1; k < end; k++) if (order[k] > order[best]) best = k;
    if (best !== i) { const m = moves[best], s = order[best]; moves[best] = moves[i]; order[best] = order[i]; moves[i] = m; order[i] = s; }
    return moves[i];
  }

  function quiesce(alpha, beta, at, check, deep) {
    tick();
    if (stop) return 0;
    if (at >= MAXPLY - 1) return evaluate(alpha, beta);
    let best = -INF, stand = -INF;
    if (!check) {
      best = stand = evaluate(alpha, beta);
      if (best >= beta) return best;
      if (best > alpha) alpha = best;
    }
    const base = at * 256, end = generate(base, !check);
    for (let i = base; i < end; i++) {
      const m = moves[i], cap = board[(m >> 7) & 127];
      order[i] = cap ? VAL[cap] * 16 - (board[m & 127] & 7) : m >> 14 & 7 ? 9000 : 0;
    }
    let any = false;
    for (let i = base; i < end; i++) {
      const m = pick(i, end);
      if (!check) {
        const cap = board[(m >> 7) & 127], hope = stand + 160 + (cap ? VAL[cap] : 100) + (m >> 14 & 7 ? 850 : 0);
        if (hope < alpha) { if (hope > best) best = hope; continue; }
        if (cap && VAL[cap] < VAL[board[m & 127]] && exchange(m) < 0) continue;
      }
      make(m);
      if (attacked(list[(side ^ 1) << 4], side)) { unmake(); continue; }
      any = true;
      const v = -quiesce(-beta, -alpha, at + 1, deep < 3 && attacked(list[side << 4], side ^ 1), deep + 1);
      unmake();
      if (stop) return 0;
      if (v > best) { best = v; if (v > alpha) { alpha = v; if (v >= beta) break; } }
    }
    return check && !any ? at - MATE : best;
  }

  function search(depth, alpha, beta, at, check, canPass) {
    if (check) depth++;
    if (depth <= 0) return quiesce(alpha, beta, at, check, 0);
    tick();
    if (stop) return 0;
    const pv = beta - alpha > 1;
    if (at) {
      if (half >= 100 || repeated() || (phase < 3 && bare())) return 0;
      if (at >= MAXPLY - 1) return evaluate(alpha, beta);
      if (alpha < at - MATE) alpha = at - MATE;
      if (beta > MATE - at - 1) beta = MATE - at - 1;
      if (alpha >= beta) return alpha;
    }
    const cell = lo & (TT - 1);
    let hint = 0;
    if (tKey[cell] === hi && tInfo[cell]) {
      hint = tMove[cell];
      if (!pv && tDepth[cell] >= depth) {
        let v = tScore[cell];
        if (v > MATED) v -= at; else if (v < -MATED) v += at;
        const b = tInfo[cell] & 3;
        if (b === EXACT || (b === LOWER && v >= beta) || (b === UPPER && v <= alpha)) return v;
      }
    }
    let guess = -INF, better = false;
    if (!check) {
      guess = evaluate(-INF, INF);
      better = at > 1 && guess > statics[at - 2];
    }
    statics[at] = guess;
    if (!pv && !check && beta > -MATED && beta < MATED) {
      if (depth <= 7 && guess - (better ? 60 : 80) * depth >= beta) return guess;
      if (depth <= 2 && guess + 280 * depth < alpha) {
        const v = quiesce(alpha, beta, at, false, 0);
        if (v < alpha) return v;
      }
      if (canPass && depth >= 3 && guess >= beta && hasPiece(side)) {
        makeNull();
        const v = -search(depth - 4 - (depth / 5 | 0) - Math.min(2, (guess - beta) / 200 | 0), -beta, -beta + 1, at + 1, false, false);
        unmakeNull();
        if (stop) return 0;
        if (v >= beta) return v > MATED ? beta : v;
      }
    }
    if (depth >= 5 && !hint) depth--;

    const base = at * 256, end = generate(base, false), k0 = killers[at * 2], k1 = killers[at * 2 + 1];
    const prev = ply ? uMove[ply - 1] : 0, prevTo = (prev >> 7) & 127, asked = board[prevTo] * 128 + prevTo, reply = prev ? answer[asked] : 0;
    for (let i = base; i < end; i++) {
      const m = moves[i], to = (m >> 7) & 127, p = board[m & 127], cap = board[to];
      if (m === hint) order[i] = 1 << 30;
      else if (cap || m >> 17 === EP) {
        const v = cap ? VAL[cap] : 100;
        order[i] = v * 16 - (p & 7) + (v >= VAL[p] || exchange(m) >= 0 ? 1e8 : -1e8);
      } else if (m >> 14 & 7) order[i] = (m >> 14 & 7) === Q ? 9e7 : -9e7;
      else if (m === k0) order[i] = 8e7;
      else if (m === k1) order[i] = 7e7;
      else if (m === reply) order[i] = 6e7;
      else order[i] = past[p * 128 + to];
    }
    const start = alpha;
    let best = -INF, bestMove = 0, played = 0, quiets = 0;
    for (let i = base; i < end; i++) {
      const m = pick(i, end), to = (m >> 7) & 127, h = board[m & 127] * 128 + to, rank = order[i];
      const quiet = !board[to] && !(m >> 14 & 7) && m >> 17 !== EP;
      if (at && best > -MATED && !check) {
        if (quiet) {
          if (!pv && depth <= 6 && quiets > (better ? 4 : 2) + depth * depth) continue;
          if (depth <= 6 && guess + 110 + 90 * depth <= alpha && rank < 6e7) continue;
        } else if (depth <= 5 && rank < -5e7 && exchange(m) < -110 * depth) continue;
      }
      make(m);
      if (attacked(list[(side ^ 1) << 4], side)) { unmake(); continue; }
      played++;
      const gives = attacked(list[side << 4], side ^ 1);
      let v;
      if (played === 1) v = -search(depth - 1, -beta, -alpha, at + 1, gives, true);
      else {
        let r = 0;
        if (depth >= 3 && played > 3 && (quiet || rank < -5e7) && !gives) {
          r = REDUCE[(depth > 63 ? 63 : depth) * 64 + (played > 63 ? 63 : played)];
          if (pv) r--;
          if (!better) r++;
          if (rank >= 6e7) r--;
          else if (quiet) r -= Math.max(-2, Math.min(2, rank / 6000 | 0));
          if (check) r--;
          r = Math.max(0, Math.min(depth - 2, r));
        }
        v = -search(depth - 1 - r, -alpha - 1, -alpha, at + 1, gives, true);
        if (v > alpha && r) v = -search(depth - 1, -alpha - 1, -alpha, at + 1, gives, true);
        if (v > alpha && v < beta) v = -search(depth - 1, -beta, -alpha, at + 1, gives, true);
      }
      unmake();
      if (stop) return 0;
      if (v > best) {
        best = v; bestMove = m;
        if (v > alpha) {
          alpha = v;
          if (!at) bestRoot = m;
          if (v >= beta) {
            if (quiet) {
              if (k0 !== m) { killers[at * 2 + 1] = k0; killers[at * 2] = m; }
              if (prev) answer[asked] = m;
              const bonus = Math.min(1600, depth * depth * 16);
              past[h] += bonus - (past[h] * bonus / 16384 | 0);
              for (let q = 0; q < quiets && q < 64; q++) { const x = tried[at * 64 + q]; past[x] -= bonus + (past[x] * bonus / 16384 | 0); }
            }
            break;
          }
        }
      }
      if (quiet) { if (quiets < 64) tried[at * 64 + quiets] = h; quiets++; }
    }
    if (!played) return check ? at - MATE : 0;
    if (tKey[cell] !== hi || tInfo[cell] >> 2 !== age || best >= beta || alpha > start || depth + 3 > tDepth[cell]) {
      let v = best;
      if (v > MATED) v += at; else if (v < -MATED) v -= at;
      tKey[cell] = hi; tMove[cell] = best > start || !hint ? bestMove : hint; tScore[cell] = v; tDepth[cell] = depth;
      tInfo[cell] = (best >= beta ? LOWER : alpha > start ? EXACT : UPPER) | age << 2;
    }
    return best;
  }

  function prepare(o) {
    nodes = 0; stop = false; nodeLimit = o.nodes || 0; deadline = now() + (o.ms || 1e9); age = (age + 1) & 63;
    if (jitter || o.jitter) tInfo.fill(0); // scores judged with another error are no use
    jitter = o.jitter || 0; salt = Math.random() * 2 ** 32 | 0;
    killers.fill(0);
    for (let i = 0; i < past.length; i++) past[i] >>= 2;
  }
  /** Forget everything learned in earlier games. */
  function fresh() { tInfo.fill(0); past.fill(0); answer.fill(0); pawnTable.fill(0); }

  /**
   * The best move found within o.ms milliseconds, o.nodes positions or o.depth moves deep.
   * Returns { move, score (for the side to play), depth, nodes, pv }.
   */
  function think(o) {
    const all = legal();
    if (!all.length) return null;
    prepare(o);
    const t0 = now(), check = inCheck(), soft = (o.ms || 1e9) * 0.5;
    let move = all[0], score = 0, done = 0, same = 0;
    for (let d = 1; d <= Math.min(o.depth || 64, 64); d++) {
      let wide = 24, a = d > 4 ? score - wide : -INF, b = d > 4 ? score + wide : INF, v;
      bestRoot = 0;
      while (true) {
        v = search(d, a, b, 0, check, false);
        if (stop) break;
        if (v <= a) a = v - wide; else if (v >= b) b = v + wide; else break;
        wide *= 3;
        if (wide > 900) { a = -INF; b = INF; }
      }
      if (stop) { if (bestRoot) move = bestRoot; break; }
      same = bestRoot === move ? same + 1 : 0;
      move = bestRoot || move; score = v; done = d;
      if (o.ms && (all.length === 1 || now() - t0 > soft * (same > 4 ? 0.6 : 1))) break;
      if (Math.abs(v) > MATED && d > MATE - Math.abs(v) + 2) break;
    }
    return { move, score, depth: done, nodes, pv: line(move) };
  }
  /** The expected moves after `first`, read back from the hash table. */
  function line(first) {
    let m = first;
    const out = [];
    while (m && out.length < 8 && legal().includes(m)) {
      out.push(m); make(m);
      const i = lo & (TT - 1);
      m = tKey[i] === hi && tInfo[i] && !repeated() ? tMove[i] : 0;
    }
    for (let i = out.length; i > 0; i--) unmake();
    return out;
  }

  const bell = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  /**
   * A move the way a weaker player finds one. Every move is judged o.depth deep with an error of about o.blur, and
   * with the chance o.slip the player only looks at their own move and misses the answer to it.
   */
  function human(o) {
    const all = legal();
    if (!all.length) return null;
    prepare({ ms: 4000 });
    const slip = Math.random() < o.slip;
    let move = all[0], top = -Infinity, score = 0;
    for (const m of all) {
      make(m);
      const check = attacked(list[side << 4], side ^ 1);
      let v = slip ? -evaluate(-INF, INF) : -search(o.depth - 1, -INF, INF, 1, check, true);
      if (repeated()) v = 0;
      unmake();
      if (stop) { if (top === -Infinity) move = m; break; }
      // a mate in one is hard to miss; a longer one just feels like a good move
      if (v > MATED) v = v === MATE - 1 ? 3000 : 900; else if (v < -MATED) v = -1500;
      const seen = v + bell() * o.blur;
      if (seen > top) { top = seen; move = m; score = v; }
    }
    return { move, score, depth: o.depth, nodes, pv: [move] };
  }

  // ---------- reading and writing ----------
  const name = (sq) => 'abcdefgh'[sq & 7] + ((sq >> 4) + 1);
  const square = (s) => (s.charCodeAt(1) - 49) * 16 + s.charCodeAt(0) - 97;

  function load(fen) {
    const [rows, turn, rights, pass, h, n] = (fen || START).trim().split(/\s+/);
    board.fill(0); count.fill(0); list.fill(0);
    side = castling = half = ply = lo = hi = pawnKey = mg = eg = phase = 0; ep = -1;
    const found = [];
    rows.split('/').forEach((row, i) => {
      let f = 0;
      for (const ch of row) {
        if (ch >= '1' && ch <= '8') f += +ch;
        else found.push([LETTERS.indexOf(ch), (7 - i) * 16 + f++]);
      }
    });
    found.sort((a, b) => ((b[0] & 7) === K) - ((a[0] & 7) === K));
    for (const [p, sq] of found) add(p, sq);
    if (turn === 'b') { side = 1; lo ^= STMLO; hi ^= STMHI; }
    for (const ch of rights || '') castling |= { K: 1, Q: 2, k: 4, q: 8 }[ch] || 0;
    lo ^= ZCLO[castling]; hi ^= ZCHI[castling];
    if (pass && pass !== '-') {
      const sq = square(pass), pawn = P | side << 3, row = sq + (side ? 16 : -16);
      if ((!((row + 1) & 0x88) && board[row + 1] === pawn) || (!((row - 1) & 0x88) && board[row - 1] === pawn)) { ep = sq; lo ^= ZELO[sq]; hi ^= ZEHI[sq]; }
    }
    half = +h || 0; full = +n || 1;
  }
  function fen() {
    let out = '';
    for (let r = 7; r >= 0; r--) {
      let gap = 0;
      for (let f = 0; f < 8; f++) {
        const p = board[r * 16 + f];
        if (!p) { gap++; continue; }
        out += (gap || '') + LETTERS[p]; gap = 0;
      }
      out += (gap || '') + (r ? '/' : '');
    }
    const rights = [1, 2, 4, 8].map((b, i) => (castling & b ? 'KQkq'[i] : '')).join('');
    return `${out} ${side ? 'b' : 'w'} ${rights || '-'} ${ep < 0 ? '-' : name(ep)} ${half} ${full}`;
  }
  /** A legal move in the usual notation, such as Nbxd7+. */
  function san(m) {
    const from = m & 127, to = (m >> 7) & 127, t = board[from] & 7, promo = m >> 14 & 7, kind = m >> 17;
    let out;
    if (kind === CASTLE) out = to > from ? 'O-O' : 'O-O-O';
    else {
      const takes = board[to] || kind === EP;
      out = t === P ? (takes ? name(from)[0] : '') : LETTERS[t];
      if (t !== P && t !== K) {
        const twins = legal().map((x) => [x & 127, x >> 7 & 127]).filter(([a, b]) => b === to && a !== from && board[a] === board[from]).map(([a]) => a);
        if (twins.length) {
          if (twins.every((s) => (s & 7) !== (from & 7))) out += name(from)[0];
          else if (twins.every((s) => s >> 4 !== from >> 4)) out += name(from)[1];
          else out += name(from);
        }
      }
      out += (takes ? 'x' : '') + name(to) + (promo ? '=' + LETTERS[promo] : '');
    }
    make(m);
    if (inCheck()) out += legal().length ? '+' : '#';
    unmake();
    return out;
  }
  const uci = (m) => name(m & 127) + name(m >> 7 & 127) + (m >> 14 & 7 ? LETTERS[m >> 14 & 7].toLowerCase() : '');
  const fromUci = (s) => legal().find((m) => uci(m) === s) || 0;
  const plain = (s) => s.replace(/[+#!?]/g, '');
  const fromSan = (s) => legal().find((m) => (s[0] === 'O' ? m >> 17 === CASTLE : s.includes(name(m >> 7 & 127))) && plain(san(m)) === plain(s)) || 0;

  /** How the game stands: null while it goes on, or { why, winner } with winner 0, 1 or -1 for a draw. */
  function result() {
    if (!legal().length) return inCheck() ? { why: 'mate', winner: side ^ 1 } : { why: 'stalemate', winner: -1 };
    if (bare()) return { why: 'material', winner: -1 };
    if (half >= 100) return { why: 'fifty', winner: -1 };
    let seen = 1;
    for (let i = ply - 2, end = Math.max(0, ply - half); i >= end; i -= 2) if (uLo[i] === lo && uHi[i] === hi) seen++;
    return seen >= 3 ? { why: 'threefold', winner: -1 } : null;
  }
  /** A side with only a king, or a king and one knight or bishop, cannot win on time. */
  function canMate(c) {
    let minor = 0;
    for (let i = (c << 4) + 1, n = (c << 4) + count[c]; i < n; i++) {
      const t = board[list[i]] & 7;
      if (t !== N && t !== B) return true;
      minor++;
    }
    return minor > 1;
  }

  const api = {
    START, MATE, MATED, LETTERS, load, fen, legal, make, unmake, san, uci, fromUci, fromSan, result, canMate, inCheck, perft, think, human, fresh, name, square, exchange,
    evaluate: () => evaluate(-INF, INF),
    at: (sq) => board[sq],
    turn: () => side,
    ply: () => ply,
    /** The square of one side's king. */
    king: (c) => list[c << 4],
    /** A name for the position, the same however it was reached. */
    key: () => `${lo}:${hi}`,
    /** The running sums, so a test can see that taking moves back restores them. */
    sums: () => [mg, eg, phase, lo, hi, pawnKey],
  };
  load(START);
  root.Chess = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof self !== 'undefined' ? self : globalThis);
