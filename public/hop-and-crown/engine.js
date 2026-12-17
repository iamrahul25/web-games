// Hop & Crown: the checkers rules and the bots, with no drawing in them.
// Board: 32 dark squares, index 0 = top row. Values: 0 empty, 1 = side A man (moves up), 2 = side A king,
// -1 = side B man (moves down), -2 = side B king. Side A is the human at the bottom.
(function (root) {
  'use strict';
  var NB = [], RAY = [], RC = [];
  // dirs: 0 up-left, 1 up-right, 2 down-left, 3 down-right
  var DR = [-1, -1, 1, 1], DC = [-1, 1, -1, 1];
  function sqAt(r, c) { if (r < 0 || r > 7 || c < 0 || c > 7 || ((r + c) & 1) === 0) return -1; return r * 4 + (c >> 1); }
  for (var i = 0; i < 32; i++) {
    var r = i >> 2, c = (i & 3) * 2 + (r % 2 === 0 ? 1 : 0);
    RC.push([r, c]); NB.push([]); RAY.push([]);
    for (var d = 0; d < 4; d++) {
      NB[i].push(sqAt(r + DR[d], c + DC[d]));
      var ray = [], rr = r + DR[d], cc = c + DC[d];
      while (sqAt(rr, cc) >= 0) { ray.push(sqAt(rr, cc)); rr += DR[d]; cc += DC[d]; }
      RAY[i].push(ray);
    }
  }

  function initial() {
    var b = new Int8Array(32);
    for (var i = 0; i < 12; i++) b[i] = -1;
    for (i = 20; i < 32; i++) b[i] = 1;
    return b;
  }

  function crownRow(side) { return side > 0 ? 0 : 7; }

  // rules: { flying: bool } flying = kings move/capture any distance, men may capture backwards.
  function genCaptures(b, side, flying) {
    var out = [];
    for (var s = 0; s < 32; s++) {
      var p = b[s];
      if (p * side <= 0) continue;
      var king = p === 2 || p === -2;
      b[s] = 0;
      var capped = [];
      capDFS(b, side, flying, king, s, s, [], capped, out);
      b[s] = p;
    }
    return out;
  }
  function capDFS(b, side, flying, king, from, at, path, capped, out) {
    var found = false;
    for (var d = 0; d < 4; d++) {
      if (!king && !flying) { if (side > 0 ? d > 1 : d < 2) continue; }
      if (king && flying) {
        var ray = RAY[at][d], k = 0;
        while (k < ray.length && b[ray[k]] === 0) k++;
        if (k >= ray.length) continue;
        var victim = ray[k];
        if (b[victim] * side >= 0 || capped.indexOf(victim) >= 0) continue;
        k++;
        while (k < ray.length && b[ray[k]] === 0) {
          var land = ray[k];
          found = true;
          capped.push(victim); path.push(land);
          capDFS(b, side, flying, king, from, land, path, capped, out);
          capped.pop(); path.pop();
          k++;
        }
      } else {
        var n = NB[at][d];
        if (n < 0 || b[n] * side >= 0 || capped.indexOf(n) >= 0) continue;
        var l = NB[n][d];
        if (l < 0 || b[l] !== 0) continue;
        found = true;
        capped.push(n); path.push(l);
        if (!king && (l >> 2) === crownRow(side)) {
          out.push({ from: from, path: path.slice(), caps: capped.slice(), crown: true });
        } else {
          capDFS(b, side, flying, king, from, l, path, capped, out);
        }
        capped.pop(); path.pop();
      }
    }
    if (!found && path.length) out.push({ from: from, path: path.slice(), caps: capped.slice(), crown: false });
  }

  function genMoves(b, side, rules) {
    var flying = !!(rules && rules.flying);
    var caps = genCaptures(b, side, flying);
    if (caps.length) return caps;
    var out = [];
    for (var s = 0; s < 32; s++) {
      var p = b[s];
      if (p * side <= 0) continue;
      var king = p === 2 || p === -2;
      for (var d = 0; d < 4; d++) {
        if (!king && (side > 0 ? d > 1 : d < 2)) continue;
        if (king && flying) {
          var ray = RAY[s][d];
          for (var k = 0; k < ray.length && b[ray[k]] === 0; k++) out.push({ from: s, path: [ray[k]], caps: [], crown: false });
        } else {
          var n = NB[s][d];
          if (n >= 0 && b[n] === 0) out.push({ from: s, path: [n], caps: [], crown: !king && (n >> 2) === crownRow(side) });
        }
      }
    }
    return out;
  }

  function apply(b, m) {
    var nb = b.slice();
    var p = nb[m.from];
    nb[m.from] = 0;
    for (var i = 0; i < m.caps.length; i++) nb[m.caps[i]] = 0;
    var to = m.path[m.path.length - 1];
    if (m.crown || ((p === 1 || p === -1) && (to >> 2) === crownRow(p))) p = p * 2;
    nb[to] = p;
    return nb;
  }

  function sameMove(a, b) {
    if (a.from !== b.from || a.path.length !== b.path.length) return false;
    for (var i = 0; i < a.path.length; i++) if (a.path[i] !== b.path[i]) return false;
    return true;
  }

  function count(b) {
    var o = { am: 0, ak: 0, bm: 0, bk: 0 };
    for (var i = 0; i < 32; i++) { var p = b[i]; if (p === 1) o.am++; else if (p === 2) o.ak++; else if (p === -1) o.bm++; else if (p === -2) o.bk++; }
    return o;
  }

  // ---------- evaluation (from side A's view) ----------
  var CENTER = [];
  for (i = 0; i < 32; i++) { var cc2 = RC[i][1], rr2 = RC[i][0]; CENTER.push((cc2 >= 2 && cc2 <= 5 ? 1 : 0) + (rr2 >= 3 && rr2 <= 4 ? 1 : 0)); }
  function evaluate(b, flying) {
    var KV = flying ? 260 : 150;
    var a = 0, bm = 0, ak = 0, bk = 0, am = 0, s = 0;
    var aK = [], bK = [], aAll = [], bAll = [];
    for (var i = 0; i < 32; i++) {
      var p = b[i]; if (!p) continue;
      var r = RC[i][0];
      if (p === 1) { am++; s += 100 + (7 - r) * 3 + CENTER[i] * 3 + (r === 7 ? 8 : 0) + (r === 1 ? 10 : 0); aAll.push(i); }
      else if (p === -1) { bm++; s -= 100 + r * 3 + CENTER[i] * 3 + (r === 0 ? 8 : 0) + (r === 6 ? 10 : 0); bAll.push(i); }
      else if (p === 2) { ak++; s += KV + CENTER[i] * 5; aK.push(i); aAll.push(i); }
      else { bk++; s -= KV + CENTER[i] * 5; bK.push(i); bAll.push(i); }
    }
    var aMat = am * 100 + ak * KV, bMat = bm * 100 + bk * KV, tot = am + ak + bm + bk;
    // trade down when ahead
    if (aMat !== bMat) {
      var lead = aMat - bMat;
      s += Math.round(lead * (24 - tot) / 60);
    }
    // endgame: the side ahead hunts with its kings, the side behind runs to double corners
    if (tot <= 10) {
      var hunter = aMat > bMat ? aK : (bMat > aMat ? bK : null), prey = aMat > bMat ? bAll : bMat > aMat ? aAll : null;
      if (hunter && prey && prey.length) {
        var dist = 0;
        for (var h = 0; h < hunter.length; h++) {
          var best = 99;
          for (var q = 0; q < prey.length; q++) {
            var dd = Math.max(Math.abs(RC[hunter[h]][0] - RC[prey[q]][0]), Math.abs(RC[hunter[h]][1] - RC[prey[q]][1]));
            if (dd < best) best = dd;
          }
          dist += best;
        }
        s += (aMat > bMat ? -1 : 1) * dist * 4;
      }
    }
    return s;
  }

  // ---------- search ----------
  var WIN = 100000;
  function Searcher(rules) {
    this.flying = !!(rules && rules.flying);
    this.rules = rules || {};
    this.tt = new Map();
    this.hist = new Int32Array(32 * 32);
    this.nodes = 0;
    this.deadline = Infinity;
    this.stopped = false;
  }
  function key(b, side) {
    var h1 = side > 0 ? 7 : 13, h2 = 0;
    for (var i = 0; i < 32; i++) { h1 = (Math.imul(h1, 31) + b[i] + 3) | 0; h2 = (Math.imul(h2, 131) + (b[i] + 3) * (i + 1)) | 0; }
    return h1 + ':' + h2;
  }
  Searcher.prototype.order = function (moves, ttMove) {
    var hist = this.hist;
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      m._o = m.caps.length * 1000 + (m.crown ? 500 : 0) + hist[m.from * 32 + m.path[m.path.length - 1]];
      if (ttMove && sameMove(m, ttMove)) m._o = 1e9;
    }
    moves.sort(function (a, b) { return b._o - a._o; });
  };
  Searcher.prototype.negamax = function (b, side, depth, alpha, beta, ply) {
    this.nodes++;
    if ((this.nodes & 1023) === 0 && Date.now() > this.deadline) this.stopped = true;
    if (this.stopped) return 0;
    var moves = genMoves(b, side, this.rules);
    if (!moves.length) return -WIN + ply;
    var isCap = moves[0].caps.length > 0;
    if (depth <= 0 && (!isCap || ply > 40)) return side * evaluate(b, this.flying);
    if (moves.length === 1 && ply > 0 && depth > 0) depth++; // forced move extension (capped by ply)
    if (ply > 60) return side * evaluate(b, this.flying);
    var k = key(b, side), e = this.tt.get(k), ttMove = null;
    if (e) {
      ttMove = e.m;
      if (e.d >= depth) {
        if (e.f === 0) return e.v;
        if (e.f === 1 && e.v >= beta) return e.v;
        if (e.f === -1 && e.v <= alpha) return e.v;
      }
    }
    this.order(moves, ttMove);
    var a0 = alpha, best = -Infinity, bm = moves[0];
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i];
      var v = -this.negamax(apply(b, m), -side, depth - 1, -beta, -alpha, ply + 1);
      if (this.stopped) return 0;
      if (v > best) { best = v; bm = m; }
      if (v > alpha) alpha = v;
      if (alpha >= beta) { if (!m.caps.length) this.hist[m.from * 32 + m.path[m.path.length - 1]] += depth * depth; break; }
    }
    this.tt.set(k, { d: depth, v: best, f: best <= a0 ? -1 : best >= beta ? 1 : 0, m: bm });
    return best;
  };
  // Scores every root move (full window) at increasing depth until maxDepth or time runs out.
  Searcher.prototype.rootScores = function (b, side, maxDepth, timeMs, exact) {
    var moves = genMoves(b, side, this.rules);
    if (!moves.length) return { moves: [], scores: [], depth: 0 };
    var t0 = Date.now();
    this.deadline = t0 + (timeMs || 1e9);
    var scores = moves.map(function () { return 0; }), done = 0;
    if (moves.length === 1) return { moves: moves, scores: [0], depth: 0 };
    for (var d = 1; d <= maxDepth; d++) {
      this.stopped = false;
      var cur = [], alpha = -Infinity, bestSoFar = -Infinity;
      // order root by previous scores
      var idx = moves.map(function (_, i) { return i; });
      if (d > 1) idx.sort(function (x, y) { return scores[y] - scores[x]; });
      var tmp = moves.map(function () { return -Infinity; });
      for (var j = 0; j < idx.length; j++) {
        var i = idx[j];
        var v;
        if (exact) v = -this.negamax(apply(b, moves[i]), -side, d - 1, -Infinity, Infinity, 1);
        else {
          v = -this.negamax(apply(b, moves[i]), -side, d - 1, -Infinity, -alpha, 1);
          if (v > alpha) alpha = v; else v -= 1;
        }
        if (this.stopped) break;
        tmp[i] = v;
      }
      if (this.stopped) {
        // keep partial results only if best move of partial beats previous best
        break;
      }
      scores = tmp; done = d;
      var mx = Math.max.apply(null, scores);
      if (Math.abs(mx) > WIN - 200) break; // forced win/loss found
      if (Date.now() - t0 > (timeMs || 1e9) * 0.45) break;
    }
    return { moves: moves, scores: scores, depth: done, nodes: this.nodes, ms: Date.now() - t0 };
  };

  // ---------- bot levels ----------
  var LEVELS = {
    easy: { depth: 2, time: 200, temp: 70, exact: true },
    medium: { depth: 4, time: 300, temp: 22, exact: true },
    hard: { depth: 8, time: 450, temp: 4, exact: true },
    elite: { depth: 30, time: 1100, temp: 0, exact: false }
  };
  function adaptiveParams(skill) {
    var s = Math.max(0, Math.min(1, skill));
    return { depth: Math.round(1 + s * 8), time: 250 + s * 650, temp: Math.max(0, 85 * Math.pow(1 - s, 1.6)), exact: true, cap: 120 + s * s * 2500 };
  }

  function softPick(moves, scores, temp, rng, cap) {
    var best = -Infinity, i;
    var u = scores.map(function (s) { return cap != null && s < WIN - 200 ? Math.min(s, cap) : s; });
    for (i = 0; i < u.length; i++) if (u[i] > best) best = u[i];
    if (!temp) {
      var top = []; for (i = 0; i < u.length; i++) if (u[i] === best) top.push(i);
      return top[Math.floor(rng() * top.length)];
    }
    var w = u.map(function (s) {
      if (s < -WIN + 200 && best > -WIN + 200) return 0; // never walk into a forced loss when avoidable
      return Math.exp((Math.max(s, best - 6 * temp) - best) / temp);
    });
    var sum = w.reduce(function (a, b) { return a + b; }, 0), x = rng() * sum;
    for (i = 0; i < w.length; i++) { x -= w[i]; if (x <= 0) return i; }
    return w.length - 1;
  }

  // level: 'easy'|'medium'|'hard'|'elite'|'adaptive'; opts: {skill, rules, rng, timeScale}
  function chooseMove(b, side, level, opts) {
    opts = opts || {};
    var rng = opts.rng || Math.random;
    var P = level === 'adaptive' ? adaptiveParams(opts.skill == null ? 0.4 : opts.skill) : LEVELS[level] || LEVELS.medium;
    var S = new Searcher(opts.rules);
    var res = S.rootScores(b, side, P.depth, P.time * (opts.timeScale || 1), P.exact);
    if (!res.moves.length) return null;
    var cap = null;
    if (level === 'adaptive') {
      // rubber band: once comfortably ahead the bot stops pressing, so games stay close
      var mat = evaluate(b, S.flying) * side;
      cap = Math.max(P.cap, mat + 40);
    }
    var i = softPick(res.moves, res.scores, P.temp, rng, cap);
    return { move: res.moves[i], score: res.scores[i], best: Math.max.apply(null, res.scores), depth: res.depth, ms: res.ms };
  }

  // Grades a move: returns regret (centipawn-like loss vs best) at a fixed shallow depth.
  function grade(b, side, move, rules, depth) {
    var S = new Searcher(rules);
    var res = S.rootScores(b, side, depth || 4, 250, true);
    if (res.moves.length <= 1) return null;
    var best = Math.max.apply(null, res.scores), mine = null;
    for (var i = 0; i < res.moves.length; i++) if (sameMove(res.moves[i], move)) mine = res.scores[i];
    if (mine == null) return null;
    return Math.min(300, Math.max(0, best - mine));
  }

  function hint(b, side, rules) {
    var S = new Searcher(rules);
    var res = S.rootScores(b, side, 12, 500, false);
    if (!res.moves.length) return null;
    var bi = 0; for (var i = 1; i < res.scores.length; i++) if (res.scores[i] > res.scores[bi]) bi = i;
    return res.moves[bi];
  }

  function notation(m) {
    var sep = m.caps.length ? 'x' : '-';
    return [m.from].concat(m.path).map(function (s) { return s + 1; }).join(sep);
  }

  // ---------- game record ----------
  // A draw is declared after 40 moves each (80 plies) with no capture and no man moved, or on a third repetition.
  function newGame(rules, first) {
    var g = { rules: rules || {}, b: initial(), side: first || 1, plies: [], quiet: 0, reps: {}, over: null };
    g.reps[posKey(g.b, g.side)] = 1;
    g.moves = genMoves(g.b, g.side, g.rules);
    return g;
  }
  function play(g, m) {
    var p = g.b[m.from];
    var man = p === 1 || p === -1;
    g.plies.push({ b: g.b, side: g.side, quiet: g.quiet, reps: Object.assign({}, g.reps), move: m, piece: p });
    g.b = apply(g.b, m);
    g.quiet = (m.caps.length || man) ? 0 : g.quiet + 1;
    if (m.caps.length || man) g.reps = {};
    g.side = -g.side;
    var k = posKey(g.b, g.side);
    g.reps[k] = (g.reps[k] || 0) + 1;
    g.moves = genMoves(g.b, g.side, g.rules);
    g.over = null;
    if (!g.moves.length) g.over = { winner: -g.side, reason: count(g.b)[g.side > 0 ? 'am' : 'bm'] + count(g.b)[g.side > 0 ? 'ak' : 'bk'] ? 'blocked' : 'captured' };
    else if (g.quiet >= 80) g.over = { winner: 0, reason: 'quiet' };
    else if (g.reps[k] >= 3) g.over = { winner: 0, reason: 'repeat' };
    return g;
  }
  function undo(g) {
    var u = g.plies.pop(); if (!u) return null;
    g.b = u.b; g.side = u.side; g.quiet = u.quiet; g.reps = u.reps; g.over = null;
    g.moves = genMoves(g.b, g.side, g.rules);
    return u;
  }

  function posKey(b, side) { return Array.prototype.join.call(b, ',') + '|' + side; }

  var api = {
    RC: RC, NB: NB, initial: initial, genMoves: genMoves, apply: apply, sameMove: sameMove, count: count,
    evaluate: evaluate, chooseMove: chooseMove, grade: grade, hint: hint, notation: notation, posKey: posKey,
    adaptiveParams: adaptiveParams, newGame: newGame, play: play, undo: undo, WIN: WIN, Searcher: Searcher
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CheckersEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
