// Works in Node (module.exports) and in the browser / Web Worker (self.WG).
(function (root) {
  'use strict';
  const N = 15, SZ = 225, CENTER = 112, RACK = 7, BINGO = 40;
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  //          A  B  C  D  E  F  G  H  I  J  K  L  M  N  O  P  Q   R  S  T  U  V  W  X  Y  Z
  const VAL = [1, 3, 3, 2, 1, 4, 3, 4, 1, 9, 5, 2, 3, 1, 1, 3, 10, 1, 1, 1, 2, 5, 4, 8, 4, 10];
  const DIST = [9, 2, 2, 4, 12, 2, 3, 2, 8, 1, 1, 4, 2, 6, 8, 2, 1, 6, 5, 6, 4, 2, 2, 1, 2, 1];
  const BLANKS = 2;
  const BLANK = 26; // rack index for a wild tile

  // Bonus squares: 0 none, 1 x2 letter, 2 x3 letter, 3 x2 word, 4 x3 word, 5 start (x2 word)
  const PREM = new Uint8Array(SZ);
  (function () {
    const O = { 4: [[0, 3]], 3: [[1, 5], [3, 3]], 2: [[2, 7], [5, 5], [1, 1]], 1: [[0, 7], [2, 4], [4, 6], [6, 6]] };
    for (const k in O) for (const [r, c] of O[k])
      for (const [a, b] of [[r, c], [c, r], [r, 14 - c], [14 - c, r], [14 - r, c], [c, 14 - r], [14 - r, 14 - c], [14 - c, 14 - r]])
        PREM[a * N + b] = +k;
    PREM[CENTER] = 5;
  })();
  const LM = [1, 2, 3, 1, 1, 1], WM = [1, 1, 1, 2, 3, 2];

  // ---------- random ----------
  function rng(seed) {
    let a = seed >>> 0;
    const f = function () {
      a = (a + 0x6D2B79F5) >>> 0; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    f.state = () => a; f.set = (s) => { a = s >>> 0; };
    return f;
  }
  function shuffle(arr, r) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }

  // ---------- dictionary (DAWG packed into Uint32 edges) ----------
  // edge bits: 0-4 letter, 5 end-of-word, 6 last edge of block, 7-31 child block start (0 = none). Root block at 1.
  function b64ToU32(s) {
    let bin;
    if (typeof atob === 'function') {
      const str = atob(s); bin = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) bin[i] = str.charCodeAt(i);
    } else bin = new Uint8Array(Buffer.from(s, 'base64'));
    return new Uint32Array(bin.buffer, bin.byteOffset, bin.byteLength >> 2);
  }
  function makeDict(edges) { return { E: typeof edges === 'string' ? b64ToU32(edges) : edges }; }
  function edgeOf(E, block, L) {
    if (!block) return -1;
    for (let i = block; ; i++) { const e = E[i]; if ((e & 31) === L) return i; if (e & 64) return -1; }
  }
  function hasCodes(d, codes) {
    const E = d.E; let block = 1, e = -1;
    for (let k = 0; k < codes.length; k++) { e = edgeOf(E, block, codes[k]); if (e < 0) return false; block = E[e] >>> 7; }
    return e >= 0 && !!(E[e] & 32);
  }
  function hasWord(d, w) { const c = []; for (const ch of w.toUpperCase()) { const k = ch.charCodeAt(0) - 65; if (k < 0 || k > 25) return false; c.push(k); } return c.length > 1 && hasCodes(d, c); }

  // ---------- game state ----------
  // board: Int8Array(225) letter 0-25 or -1; wild: Uint8Array(225) 1 if a wild tile
  function newBoard() { const b = new Int8Array(SZ); b.fill(-1); return { b, w: new Uint8Array(SZ) }; }
  function cloneBoard(B) { return { b: B.b.slice(), w: B.w.slice() }; }
  function fullBag() { const bag = []; DIST.forEach((n, L) => { for (let i = 0; i < n; i++) bag.push(L); }); for (let i = 0; i < BLANKS; i++) bag.push(BLANK); return bag; }
  function boardEmpty(B) { for (let i = 0; i < SZ; i++) if (B.b[i] >= 0) return false; return true; }
  function tileVal(L, wild) { return wild ? 0 : VAL[L]; }
  function rackCounts(rack) { const c = new Int8Array(27); for (const t of rack) c[t]++; return c; }

  // ---------- move generation ----------
  // onMove(score, n, sq[], L[], wild[], dir, start, len) is called for each legal play.
  function genMoves(d, B, rack, onMove) {
    const E = d.E, b = B.b, w = B.w;
    const rc = rackCounts(rack);
    const empty = boardEmpty(B);
    const mask = new Int32Array(SZ), csum = new Int32Array(SZ), anchor = new Uint8Array(SZ);
    for (let s = 0; s < SZ; s++) {
      if (b[s] >= 0) continue;
      const r = (s / N) | 0, c = s % N;
      if (empty) anchor[s] = s === CENTER ? 1 : 0;
      else anchor[s] = ((r > 0 && b[s - N] >= 0) || (r < 14 && b[s + N] >= 0) || (c > 0 && b[s - 1] >= 0) || (c < 14 && b[s + 1] >= 0)) ? 1 : 0;
    }
    const plSq = new Int32Array(RACK + 1), plL = new Int8Array(RACK + 1), plW = new Uint8Array(RACK + 1);
    const ALL = (1 << 26) - 1;
    for (let dir = 0; dir < 2; dir++) {
      const at = dir === 0 ? (line, pos) => line * N + pos : (line, pos) => pos * N + line;
      // cross checks: perpendicular word through each empty square
      for (let line = 0; line < N; line++) for (let pos = 0; pos < N; pos++) {
        const s = at(line, pos); if (b[s] >= 0) continue;
        let a = line - 1; while (a >= 0 && b[at(a, pos)] >= 0) a--; a++;
        let z = line + 1; while (z < N && b[at(z, pos)] >= 0) z++; z--;
        if (a === line && z === line) { mask[s] = ALL; csum[s] = -1; continue; }
        let sum = 0, blk = 1, ok = true;
        for (let k = a; k < line; k++) { const t = at(k, pos); sum += tileVal(b[t], w[t]); if (ok) { const e = edgeOf(E, blk, b[t]); if (e < 0) ok = false; else blk = E[e] >>> 7; } }
        for (let k = line + 1; k <= z; k++) { const t = at(k, pos); sum += tileVal(b[t], w[t]); }
        csum[s] = sum; let m = 0;
        if (ok && blk) for (let i = blk; ; i++) {
          const e = E[i]; const L = e & 31;
          let good;
          if (z === line) good = !!(e & 32);
          else {
            let bb = e >>> 7, ee = -1; good = true;
            for (let k = line + 1; k <= z; k++) { ee = edgeOf(E, bb, b[at(k, pos)]); if (ee < 0) { good = false; break; } bb = E[ee] >>> 7; }
            if (good) good = !!(E[ee] & 32);
          }
          if (good) m |= 1 << L;
          if (e & 64) break;
        }
        mask[s] = m;
      }
      for (let line = 0; line < N; line++) {
        let anchorPos = 0, n = 0;
        // extend right from pos with current prefix block; isWord = prefix is a full word
        const ext = (pos, blk, isWord, main, wm, cross) => {
          if (pos >= N || b[at(line, pos)] < 0) {
            if (isWord && pos > anchorPos && n > 0) {
              if (!(dir === 1 && n === 1 && csum[plSq[0]] >= 0)) {
                const sc = main * wm + cross + (n === RACK ? BINGO : 0);
                let st = pos - 1; while (st > 0 && b[at(line, st - 1)] >= 0) st--;
                // start is first letter of main word: walk back over placed + existing
                let first = pos - 1; while (first > 0 && (b[at(line, first - 1)] >= 0 || isPlaced(at(line, first - 1)))) first--;
                onMove(sc, n, plSq, plL, plW, dir, at(line, first), pos - first);
              }
            }
            if (pos >= N || !blk) return;
            const s = at(line, pos), m = mask[s];
            if (!m) return;
            const pr = PREM[s], lm = LM[pr], wmul = WM[pr], cs = csum[s];
            for (let i = blk; ; i++) {
              const e = E[i]; const L = e & 31;
              if (m & (1 << L)) {
                if (rc[L] > 0) {
                  rc[L]--; plSq[n] = s; plL[n] = L; plW[n] = 0; n++;
                  const v = VAL[L] * lm;
                  ext(pos + 1, e >>> 7, !!(e & 32), main + v, wm * wmul, cs >= 0 ? cross + (cs + v) * wmul : cross);
                  n--; rc[L]++;
                }
                if (rc[BLANK] > 0) {
                  rc[BLANK]--; plSq[n] = s; plL[n] = L; plW[n] = 1; n++;
                  ext(pos + 1, e >>> 7, !!(e & 32), main, wm * wmul, cs >= 0 ? cross + cs * wmul : cross);
                  n--; rc[BLANK]++;
                }
              }
              if (e & 64) break;
            }
          } else {
            const s = at(line, pos);
            const ei = edgeOf(E, blk, b[s]); if (ei < 0) return;
            ext(pos + 1, E[ei] >>> 7, !!(E[ei] & 32), main + tileVal(b[s], w[s]), wm, cross);
          }
        };
        const isPlaced = (s) => { for (let k = 0; k < n; k++) if (plSq[k] === s) return true; return false; };
        const left = (blk, m, limit) => {
          // place left part (n == m tiles) on squares anchorPos-m .. anchorPos-1
          let main = 0, wm = 1;
          for (let j = 0; j < m; j++) { const s = at(line, anchorPos - m + j); plSq[j] = s; const pr = PREM[s]; main += (plW[j] ? 0 : VAL[plL[j]]) * LM[pr]; wm *= WM[pr]; }
          ext(anchorPos, blk, false, main, wm, 0);
          if (limit <= 0 || !blk) return;
          for (let i = blk; ; i++) {
            const e = E[i]; const L = e & 31;
            if (rc[L] > 0) { rc[L]--; plL[n] = L; plW[n] = 0; n++; left(e >>> 7, m + 1, limit - 1); n--; rc[L]++; }
            if (rc[BLANK] > 0) { rc[BLANK]--; plL[n] = L; plW[n] = 1; n++; left(e >>> 7, m + 1, limit - 1); n--; rc[BLANK]++; }
            if (e & 64) break;
          }
        };
        for (let pos = 0; pos < N; pos++) {
          const s = at(line, pos); if (!anchor[s]) continue;
          anchorPos = pos; n = 0;
          if (pos > 0 && b[at(line, pos - 1)] >= 0) {
            let st = pos - 1; while (st > 0 && b[at(line, st - 1)] >= 0) st--;
            let blk = 1, main = 0, ok = true;
            for (let k = st; k < pos; k++) { const t = at(line, k); main += tileVal(b[t], w[t]); const e = edgeOf(E, blk, b[t]); if (e < 0) { ok = false; break; } blk = E[e] >>> 7; }
            if (ok && blk) ext(pos, blk, false, main, 1, 0);
          } else {
            let limit = 0, p = pos - 1;
            while (p >= 0 && b[at(line, p)] < 0 && !anchor[at(line, p)]) { limit++; p--; }
            left(1, 0, Math.min(limit, RACK - 1));
          }
        }
      }
    }
  }

  function collectMoves(d, B, rack, keep) {
    const out = [];
    genMoves(d, B, rack, (sc, n, sq, L, W, dir, start, len) => {
      if (keep && !keep(sc, n, len)) return;
      const tiles = []; for (let k = 0; k < n; k++) tiles.push([sq[k], L[k], W[k]]);
      out.push({ score: sc, tiles, dir, start, len });
    });
    return out;
  }

  // ---------- checking and scoring a placement (player moves) ----------
  // tiles: [[sq, L, wild]]. Returns {ok, err, words:[{word, score, cells}], score, bingo, dir}
  function evaluate(d, B, tiles) {
    const b = B.b, w = B.w;
    if (!tiles.length) return { ok: false, err: 'Place some tiles' };
    const tmp = new Int8Array(SZ); tmp.fill(-1);
    const tw = new Uint8Array(SZ), isNew = new Uint8Array(SZ);
    for (const [s, L, x] of tiles) { if (b[s] >= 0 || tmp[s] >= 0) return { ok: false, err: 'Square taken' }; tmp[s] = L; tw[s] = x ? 1 : 0; isNew[s] = 1; }
    const get = (s) => b[s] >= 0 ? b[s] : tmp[s];
    const wild = (s) => b[s] >= 0 ? w[s] : tw[s];
    const rows = new Set(tiles.map(t => (t[0] / N) | 0)), cols = new Set(tiles.map(t => t[0] % N));
    let dir;
    if (rows.size === 1 && cols.size === 1) dir = -1; else if (rows.size === 1) dir = 0; else if (cols.size === 1) dir = 1;
    else return { ok: false, err: 'Tiles must be in one line' };
    const empty = boardEmpty(B);
    // contiguity
    if (dir >= 0) {
      const step = dir === 0 ? 1 : N; const ss = tiles.map(t => t[0]).sort((a, c) => a - c);
      for (let s = ss[0]; s <= ss[ss.length - 1]; s += step) if (get(s) < 0) return { ok: false, err: 'Leave no gaps' };
    }
    if (empty) { if (!tiles.some(t => t[0] === CENTER)) return { ok: false, err: 'First word must cover the centre leaf' }; if (tiles.length < 2) return { ok: false, err: 'Words need 2+ letters' }; }
    else {
      let touch = false;
      for (const [s] of tiles) { const r = (s / N) | 0, c = s % N; if ((r > 0 && b[s - N] >= 0) || (r < 14 && b[s + N] >= 0) || (c > 0 && b[s - 1] >= 0) || (c < 14 && b[s + 1] >= 0)) { touch = true; break; } }
      if (!touch) return { ok: false, err: 'Connect to the tiles on the board' };
    }
    const words = [];
    const wordAt = (s0, step) => {
      // step 1 across, 15 down
      const r0 = (s0 / N) | 0;
      const valid = (s) => s >= 0 && s < SZ && (step === N || ((s / N) | 0) === r0);
      let a = s0; while (valid(a - step) && get(a - step) >= 0) a -= step;
      let z = s0; while (valid(z + step) && get(z + step) >= 0) z += step;
      if (a === z) return null;
      let main = 0, wm = 1, str = ''; const cells = []; const codes = [];
      for (let s = a; s <= z; s += step) {
        const L = get(s); codes.push(L); str += ABC[L]; cells.push(s);
        const v = wild(s) ? 0 : VAL[L];
        if (isNew[s]) { const pr = PREM[s]; main += v * LM[pr]; wm *= WM[pr]; } else main += v;
      }
      return { word: str, score: main * wm, cells, codes };
    };
    if (dir === -1) {
      const s = tiles[0][0];
      for (const st of [1, N]) { const x = wordAt(s, st); if (x) words.push(x); }
      if (!words.length) return { ok: false, err: 'Words need 2+ letters' };
    } else {
      const mainStep = dir === 0 ? 1 : N, cross = dir === 0 ? N : 1;
      const m = wordAt(tiles[0][0], mainStep); if (m) words.push(m);
      for (const [s] of tiles) { const x = wordAt(s, cross); if (x) words.push(x); }
    }
    const bad = words.filter(x => !hasCodes(d, x.codes)).map(x => x.word);
    let score = words.reduce((t, x) => t + x.score, 0);
    const bingo = tiles.length === RACK;
    if (bingo) score += BINGO;
    for (const x of words) delete x.codes;
    return { ok: bad.length === 0, err: bad.length ? 'Not in the word list: ' + bad.join(', ') : '', bad, words, score, bingo, dir };
  }

  function applyTiles(B, tiles) { for (const [s, L, x] of tiles) { B.b[s] = L; B.w[s] = x ? 1 : 0; } }

  // ---------- bots ----------
  const VOWEL = new Set([0, 4, 8, 14, 20]);
  function leaveValue(rack, used) {
    const c = rackCounts(rack); for (const t of used) c[t]--;
    let v = 0, vow = 0, n = 0, dup = 0;
    for (let L = 0; L < 27; L++) {
      const k = c[L]; if (!k) continue; n += k;
      if (L === BLANK) { v += 9 * k; continue; }
      if (VOWEL.has(L)) vow += k;
      if (k > 1) dup += k - 1;
      if (L === 18) v += 3 * Math.min(k, 2); // S
      if (L === 16 && !c[20]) v -= 7; // Q without U
      if ([9, 23, 25].includes(L)) v -= 2; // J X Z are clumsy to keep
      if ([21, 22, 10].includes(L)) v -= 1.5;
      if ([4, 17, 19, 13, 11, 0, 8].includes(L) && k === 1) v += 1; // friendly letters
    }
    v -= dup * 2.2;
    if (n) { const ideal = n * 0.42; v -= Math.abs(vow - ideal) * 2.4; }
    return v;
  }
  function usedRackTiles(m) { return m.tiles.map(t => t[2] ? BLANK : t[1]); }

  const BOT_LEVELS = {
    easy: { dict: 'v20', name: 'Easy' },
    medium: { dict: 'v35', name: 'Medium' },
    hard: { dict: 'full', name: 'Hard' },
    elite: { dict: 'full', name: 'Elite' },
  };
  // dicts: {full, v35, v20}. Returns {type:'play', tiles, score} | {type:'swap', tiles:[rack tiles]} | {type:'pass'}
  function botMove(dicts, B, rack, level, r, bagLeft) {
    const cfg = BOT_LEVELS[level] || BOT_LEVELS.medium;
    const d = dicts[cfg.dict] || dicts.full;
    const moves = collectMoves(d, B, rack);
    const swapOk = bagLeft >= RACK;
    if (!moves.length) return swapOk ? { type: 'swap', tiles: pickSwap(rack, r) } : { type: 'pass' };
    const useLeave = bagLeft > 0;
    for (const m of moves) m.eq = m.score + (useLeave ? leaveValue(rack, usedRackTiles(m)) : 0);
    moves.sort((a, c) => c.eq - a.eq);
    let pick;
    if (level === 'elite') pick = moves[0];
    else if (level === 'hard') pick = moves[Math.min(moves.length - 1, Math.floor(r() * 3))];
    else if (level === 'medium') {
      const byScore = moves.slice().sort((a, c) => c.score - a.score);
      const top = byScore[0].score; const pool = byScore.filter(m => m.score >= top * 0.55 && m.score <= top * 0.9);
      pick = pool.length ? pool[Math.floor(r() * pool.length)] : byScore[Math.min(byScore.length - 1, 1 + Math.floor(r() * 3))];
    } else {
      const byScore = moves.slice().sort((a, c) => c.score - a.score);
      const top = byScore[0].score; const pool = byScore.filter(m => m.score >= top * 0.3 && m.score <= top * 0.65 && m.tiles.length <= 4);
      pick = pool.length ? pool[Math.floor(r() * pool.length)] : byScore[Math.floor(byScore.length * (0.4 + r() * 0.3))];
    }
    if ((level === 'elite' || level === 'hard') && swapOk && pick.score < 9 && leaveValue(rack, usedRackTiles(pick)) < -6) return { type: 'swap', tiles: pickSwap(rack, r) };
    return { type: 'play', tiles: pick.tiles, score: pick.score };
  }
  function pickSwap(rack, r) {
    // keep a friendly core (one each of E A R S T N I, blanks), swap the rest
    const keep = new Set([BLANK]); const out = []; const seen = {};
    for (const t of rack) {
      if (t === BLANK) continue;
      const good = [4, 0, 17, 18, 19, 13, 8, 11, 14].includes(t) && !seen[t];
      if (good) seen[t] = 1; else out.push(t);
    }
    if (!out.length) out.push(...rack.filter(t => t !== BLANK).slice(0, 3));
    return out;
  }
  function bestMoves(d, B, rack, k, withLeave, bagLeft) {
    const moves = collectMoves(d, B, rack);
    for (const m of moves) m.eq = m.score + (withLeave && bagLeft > 0 ? leaveValue(rack, usedRackTiles(m)) : 0);
    moves.sort((a, c) => c.eq - a.eq);
    return moves.slice(0, k);
  }
  function wordOf(B, m) {
    const tmp = cloneBoard(B); applyTiles(tmp, m.tiles);
    const step = m.dir === 0 ? 1 : N; let s = m.start, str = '';
    for (let k = 0; k < m.len; k++, s += step) str += ABC[tmp.b[s]];
    return str;
  }

  const WG = { N, SZ, CENTER, RACK, BINGO, ABC, VAL, DIST, BLANKS, BLANK, PREM, LM, WM, rng, shuffle, makeDict, b64ToU32, hasWord, hasCodes,
    newBoard, cloneBoard, fullBag, boardEmpty, rackCounts, genMoves, collectMoves, evaluate, applyTiles, leaveValue, botMove, bestMoves, pickSwap, usedRackTiles, wordOf, BOT_LEVELS };
  if (typeof module !== 'undefined' && module.exports) module.exports = WG; else root.WG = WG;
})(typeof self !== 'undefined' ? self : this);
