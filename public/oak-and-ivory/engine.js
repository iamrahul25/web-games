// Oak & Ivory — backgammon rules engine and bots. No DOM: scripts/check-oak-and-ivory.mjs loads it in Node.
// A position is [p0, p1]. Each side's array has 26 counts in that side's own numbering:
// index 1..24 = points (1 = deepest home point, 24 = start), 25 = bar, 0 = borne off.
// A side's point i is the other side's point 25 - i.
var Engine = (function () {
  'use strict';
  var BAR = 25, OFF = 0;
  var ROLLS = [];
  for (var a = 1; a <= 6; a++) for (var b = a; b <= 6; b++) ROLLS.push([a, b, a === b ? 1 : 2]);

  function initialPos() {
    var a = []; for (var i = 0; i < 26; i++) a.push(0);
    a[24] = 2; a[13] = 5; a[8] = 3; a[6] = 5;
    return [a.slice(), a.slice()];
  }
  function clone(pos) { return [pos[0].slice(), pos[1].slice()]; }
  function key(pos) { return pos[0].join(',') + '|' + pos[1].join(','); }
  function allHome(me) { if (me[BAR]) return false; for (var i = 7; i <= 24; i++) if (me[i]) return false; return true; }
  function pips(me) { var t = 0; for (var i = 1; i <= 25; i++) t += i * me[i]; return t; }
  function diceList(d) { return d[0] === d[1] ? [d[0], d[0], d[0], d[0]] : [d[0], d[1]]; }

  // Where a checker of side s on `from` lands with die d: 1..24, 0 = off, -1 = illegal.
  function target(pos, s, from, d) {
    var me = pos[s], op = pos[1 - s];
    if (!me[from]) return -1;
    if (me[BAR] && from !== BAR) return -1;
    var to = from - d;
    if (to >= 1) return op[25 - to] >= 2 ? -1 : to;
    if (!allHome(me)) return -1;
    if (to === 0) return 0;
    for (var i = from + 1; i <= 6; i++) if (me[i]) return -1;
    return 0;
  }
  // Mutates pos. Returns true if it hit a blot.
  function apply(pos, s, from, to) {
    var me = pos[s], op = pos[1 - s];
    me[from]--;
    if (to === OFF) { me[OFF]++; return false; }
    var hit = false;
    if (op[25 - to] === 1) { op[25 - to] = 0; op[BAR]++; hit = true; }
    me[to]++;
    return hit;
  }

  // All legal full moves for a roll, de-duplicated by final position.
  // Enforces: use as many dice as possible; if only one die can be used, the higher one when possible.
  function genMoves(pos, s, dice) {
    var list = diceList(dice), dbl = dice[0] === dice[1];
    var out = [], seen = {}, max = 0, steps = [];
    function rec(p, rem, minFrom) {
      var any = false, tried = {};
      for (var k = 0; k < rem.length; k++) {
        var d = rem[k];
        if (tried[d]) continue; tried[d] = 1;
        var rest = rem.slice(0, k).concat(rem.slice(k + 1));
        var me = p[s];
        // With doubles every legal play can be ordered from the highest point down, which avoids permutations.
        for (var from = dbl ? minFrom : 25; from >= 1; from--) {
          if (!me[from]) continue;
          var to = target(p, s, from, d);
          if (to < 0) continue;
          any = true;
          var q = clone(p), hit = apply(q, s, from, to);
          steps.push({ from: from, to: to, die: d, hit: hit });
          rec(q, rest, from);
          steps.pop();
        }
      }
      if (!any) {
        var n = steps.length;
        if (n < max) return;
        if (n > max) { max = n; out = []; seen = {}; }
        var kk = key(p);
        if (seen[kk]) return;
        seen[kk] = 1;
        out.push({ steps: steps.slice(), pos: p, key: kk });
      }
    }
    rec(pos, list, 25);
    if (!dbl && max === 1) {
      var hi = Math.max(dice[0], dice[1]);
      var withHi = out.filter(function (m) { return m.steps[0].die === hi; });
      if (withHi.length) out = withHi;
    }
    return { moves: out, max: max };
  }

  function finalSet(gm) { var f = {}; gm.moves.forEach(function (m) { f[m.key] = 1; }); return f; }
  function canReach(p, s, rem, finals) {
    if (finals[key(p)]) return true;
    var tried = {};
    for (var k = 0; k < rem.length; k++) {
      var d = rem[k];
      if (tried[d]) continue; tried[d] = 1;
      var rest = rem.slice(0, k).concat(rem.slice(k + 1));
      for (var from = 25; from >= 1; from--) {
        if (!p[s][from]) continue;
        var to = target(p, s, from, d);
        if (to < 0) continue;
        var q = clone(p); apply(q, s, from, to);
        if (canReach(q, s, rest, finals)) return true;
      }
    }
    return false;
  }
  // Single steps the player may take now, given the dice left and the legal final positions for the turn.
  function allowedSteps(pos, s, rem, finals) {
    var out = [], tried = {};
    for (var k = 0; k < rem.length; k++) {
      var d = rem[k];
      if (tried[d]) continue; tried[d] = 1;
      var rest = rem.slice(0, k).concat(rem.slice(k + 1));
      for (var from = 25; from >= 1; from--) {
        if (!pos[s][from]) continue;
        var to = target(pos, s, from, d);
        if (to < 0) continue;
        var q = clone(pos), hit = apply(q, s, from, to);
        if (canReach(q, s, rest, finals)) out.push({ from: from, to: to, die: d, hit: hit });
      }
    }
    return out;
  }

  // null, or { winner, points: 1 single / 2 gammon / 3 backgammon }
  function result(pos) {
    for (var s = 0; s < 2; s++) {
      if (pos[s][OFF] === 15) {
        var lo = pos[1 - s], pts = 1;
        if (!lo[OFF]) {
          pts = 2;
          if (lo[BAR]) pts = 3;
          for (var i = 19; i <= 24; i++) if (lo[i]) pts = 3;
        }
        return { winner: s, points: pts };
      }
    }
    return null;
  }

  // ---------- evaluation ----------
  var PV = [0, 1.2, 2.2, 3.4, 5.6, 7.4, 6.8, 5.6, 3.0, 1.6, 1.2, 0.8, 0.6, 0.6, 0.4, 0.4, 0.4, 0.4, 2.0, 2.6, 4.2, 4.0, 2.6, 2.0, 1.6];
  var PRIME = [0, 0, 1, 3, 6, 10, 16];

  function reach(me, q, dist, d1, d2) {
    if (d1 !== d2) {
      if (dist === d1 || dist === d2) return true;
      if (dist === d1 + d2) return me[q + d1] < 2 || me[q + d2] < 2;
      return false;
    }
    for (var k = 1; k <= 4; k++) {
      var t = q + k * d1;
      if (t === q + dist) return true;
      if (t > q + dist || me[t] >= 2) return false;
    }
    return false;
  }
  // Expected pip-equivalent loss from the opponent (on roll) hitting side s's blots.
  function blotRisk(pos, s, opHome) {
    var me = pos[s], op = pos[1 - s], hitters = [], blots = [], i;
    if (op[BAR]) hitters.push(0);
    else for (i = 1; i <= 24; i++) if (op[i]) hitters.push(25 - i);
    for (i = 1; i <= 24; i++) if (me[i] === 1) blots.push(i);
    if (!blots.length || !hitters.length) return 0;
    var tot = 0, cnt = 0;
    for (var r = 0; r < 21; r++) {
      var d1 = ROLLS[r][0], d2 = ROLLS[r][1], w = ROLLS[r][2], best = 0;
      for (var b = 0; b < blots.length; b++) {
        var p = blots[b], dmg = 25 - p + 4 + 2.2 * opHome;
        if (dmg <= best) continue;
        for (var h = 0; h < hitters.length; h++) {
          var q = hitters[h];
          if (q >= p) break;
          if (reach(me, q, p - q, d1, d2)) { best = dmg; break; }
        }
      }
      tot += w * best; if (best) cnt += w;
    }
    return tot / 36 + 3 * cnt / 36;
  }

  function sideScore(me, op, myBack, opBack) {
    var sc = 0, i, home = 0, opHome = 0;
    for (i = 1; i <= 6; i++) { if (me[i] >= 2) home++; if (op[i] >= 2) opHome++; }
    var opLow = 25 - opBack; // lowest of my point numbers that holds an opponent checker
    for (i = 1; i <= 24; i++) {
      var c = me[i];
      if (c >= 2) {
        var v = PV[i];
        if (i < 18 && opLow >= i) v *= 0.2;            // nothing left to block behind this point
        if (i >= 18) v *= opBack > 6 ? 1 : 0.3;          // anchors matter while the opponent still must come home
        sc += v;
      }
      if (c > 3) sc -= 0.4 * (c - 3);
    }
    var run = 0, best = 0, end = 0;
    for (i = 1; i <= 24; i++) { if (me[i] >= 2) { if (++run > best) { best = run; end = i; } } else run = 0; }
    if (best >= 2) sc += PRIME[Math.min(6, best)] * (opLow < end - best + 1 ? 1 : 0.25);
    sc += op[BAR] * (1.5 + 1.7 * home);
    var back = me[BAR]; for (i = 19; i <= 24; i++) back += me[i];
    sc -= back * opHome * 0.35;
    if (me[1] + me[2] > 2) sc -= 0.6 * (me[1] + me[2] - 2);
    return sc;
  }

  // Score for side s, which has just moved; the opponent is on roll. Higher is better for s.
  function evaluate(pos, s) {
    var me = pos[s], op = pos[1 - s], i;
    if (me[OFF] === 15) return 10000 + (op[OFF] ? 0 : 500);
    if (op[OFF] === 15) return -10000 - (me[OFF] ? 0 : 500);
    var sc = pips(op) - pips(me) - 4;
    var myBack = 0, opBack = 0;
    for (i = 25; i >= 1; i--) if (me[i]) { myBack = i; break; }
    for (i = 25; i >= 1; i--) if (op[i]) { opBack = i; break; }
    if (myBack + opBack <= 25) {
      // pure race: pips plus bear-off efficiency
      sc += (me[OFF] - op[OFF]) * 1.1;
      for (i = 1; i <= 6; i++) { if (me[i] > 3) sc -= 0.3 * (me[i] - 3); if (op[i] > 3) sc += 0.3 * (op[i] - 3); }
      for (i = 7; i <= 24; i++) { sc -= me[i] * 0.4; sc += op[i] * 0.4; }
      return sc;
    }
    var opHome = 0; for (i = 1; i <= 6; i++) if (op[i] >= 2) opHome++;
    sc += sideScore(me, op, myBack, opBack) - sideScore(op, me, opBack, myBack);
    sc -= blotRisk(pos, s, opHome);
    return sc;
  }

  function ply2(pos, s) {
    var o = 1 - s, tot = 0;
    for (var r = 0; r < 21; r++) {
      var gm = genMoves(pos, o, [ROLLS[r][0], ROLLS[r][1]]), best = -Infinity;
      for (var k = 0; k < gm.moves.length; k++) { var v = evaluate(gm.moves[k].pos, o); if (v > best) best = v; }
      tot += ROLLS[r][2] * best;
    }
    return -tot / 36;
  }

  // Adaptive bot: skill 0..1 maps to noise, blunder rate and look-ahead.
  function adaptiveParams(skill) {
    var k = Math.max(0, Math.min(1, skill));
    return { rand: 0.3 * (1 - k) * (1 - k), noise: 16 * Math.pow(1 - k, 1.4), deep: k >= 0.8 ? 5 : 0 };
  }
  var LEVELS = {
    easy: { rand: 0.3, noise: 14, deep: 0 },
    medium: { rand: 0.04, noise: 4, deep: 0 },
    hard: { rand: 0, noise: 0.6, deep: 0 },
    elite: { rand: 0, noise: 0, deep: 8 }
  };
  // level: 'easy' | 'medium' | 'hard' | 'elite' | 'adaptive'; opts.skill for adaptive.
  // Returns one entry of genMoves(...).moves.
  function chooseMove(pos, s, dice, level, rng, opts) {
    rng = rng || Math.random;
    var P = level === 'adaptive' ? adaptiveParams(opts && opts.skill != null ? opts.skill : 0.4) : (LEVELS[level] || LEVELS.medium);
    var moves = genMoves(pos, s, dice).moves;
    if (moves.length === 1) return moves[0];
    if (P.rand && rng() < P.rand) return moves[(rng() * moves.length) | 0];
    var sc = moves.map(function (m) { return { m: m, v: evaluate(m.pos, s) }; });
    if (P.noise) sc.forEach(function (x) { x.v += (rng() + rng() + rng() - 1.5) * P.noise; });
    sc.sort(function (a, b) { return b.v - a.v; });
    if (!P.deep) return sc[0].m;
    var best = null, bv = -Infinity;
    for (var i = 0; i < Math.min(P.deep, sc.length); i++) {
      if (sc[i].v > 5000) return sc[i].m;
      var v = ply2(sc[i].m.pos, s);
      if (v > bv) { bv = v; best = sc[i].m; }
    }
    return best;
  }
  // How much worse (in eval points) the chosen final position is than the best one available. Used to read the player's level.
  function regret(pos, s, dice, chosenKey) {
    var moves = genMoves(pos, s, dice).moves;
    if (moves.length < 2) return null;
    var best = -Infinity, mine = null;
    moves.forEach(function (m) { var v = evaluate(m.pos, s); if (v > best) best = v; if (m.key === chosenKey) mine = v; });
    return mine == null ? null : Math.min(30, best - mine);
  }

  function roll(rng) { rng = rng || Math.random; return [1 + ((rng() * 6) | 0), 1 + ((rng() * 6) | 0)]; }

  return {
    BAR: BAR, OFF: OFF, ROLLS: ROLLS, initialPos: initialPos, clone: clone, key: key, pips: pips, allHome: allHome,
    target: target, apply: apply, diceList: diceList, genMoves: genMoves, finalSet: finalSet,
    allowedSteps: allowedSteps, result: result, evaluate: evaluate, chooseMove: chooseMove, roll: roll,
    adaptiveParams: adaptiveParams, regret: regret, ply2: ply2
  };
})();
if (typeof module !== 'undefined') module.exports = Engine;
