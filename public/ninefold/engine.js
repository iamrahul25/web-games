// Ninefold engine: sudoku solving, counting and human-style grading. Used by the page and scripts/check-ninefold.mjs.
var NF = (function () {
  var ROW = [], COL = [], BOX = [], UNITS = [], PEERS = [];
  for (var i = 0; i < 81; i++) { ROW[i] = (i / 9) | 0; COL[i] = i % 9; BOX[i] = ((ROW[i] / 3) | 0) * 3 + ((COL[i] / 3) | 0); }
  for (var u = 0; u < 9; u++) {
    var r = [], c = [], b = [];
    for (var k = 0; k < 9; k++) {
      r.push(u * 9 + k); c.push(k * 9 + u);
      b.push(((u / 3) | 0) * 27 + (u % 3) * 3 + ((k / 3) | 0) * 9 + (k % 3));
    }
    UNITS.push(r); UNITS.push(c); UNITS.push(b);
  }
  // UNITS: index 3u = row u, 3u+1 = col u, 3u+2 = box u
  for (i = 0; i < 81; i++) {
    var s = {};
    for (k = 0; k < 9; k++) { s[ROW[i] * 9 + k] = 1; s[k * 9 + COL[i]] = 1; }
    var br = ((ROW[i] / 3) | 0) * 3, bc0 = ((COL[i] / 3) | 0) * 3;
    for (var a = 0; a < 3; a++) for (var d = 0; d < 3; d++) s[(br + a) * 9 + bc0 + d] = 1;
    delete s[i];
    PEERS[i] = Object.keys(s).map(Number);
  }
  var ALL = 511;
  function bc(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
  function low(m) { for (var v = 1; v <= 9; v++) if (m & (1 << (v - 1))) return v; return 0; }
  function digits(m) { var o = []; for (var v = 1; v <= 9; v++) if (m & (1 << (v - 1))) o.push(v); return o; }

  function parse(str) { var g = []; for (var i = 0; i < 81; i++) { var ch = str[i]; g.push(ch >= '1' && ch <= '9' ? +ch : 0); } return g; }

  // Count solutions up to limit with MRV backtracking. Returns {count, sol}.
  function solve(grid, limit) {
    limit = limit || 2;
    var g = grid.slice(), rows = [0,0,0,0,0,0,0,0,0], cols = rows.slice(), boxes = rows.slice();
    for (var i = 0; i < 81; i++) if (g[i]) {
      var b = 1 << (g[i] - 1);
      if (rows[ROW[i]] & b || cols[COL[i]] & b || boxes[BOX[i]] & b) return { count: 0, sol: null };
      rows[ROW[i]] |= b; cols[COL[i]] |= b; boxes[BOX[i]] |= b;
    }
    var count = 0, sol = null;
    function rec() {
      var best = -1, bm = 0, bn = 10;
      for (var i = 0; i < 81; i++) if (!g[i]) {
        var m = ALL & ~(rows[ROW[i]] | cols[COL[i]] | boxes[BOX[i]]), n = bc(m);
        if (n < bn) { bn = n; best = i; bm = m; if (n <= 1) break; }
      }
      if (best < 0) { count++; if (!sol) sol = g.slice(); return count >= limit; }
      if (bn === 0) return false;
      while (bm) {
        var bit = bm & -bm; bm ^= bit;
        g[best] = low(bit); rows[ROW[best]] |= bit; cols[COL[best]] |= bit; boxes[BOX[best]] |= bit;
        if (rec()) return true;
        rows[ROW[best]] ^= bit; cols[COL[best]] ^= bit; boxes[BOX[best]] ^= bit; g[best] = 0;
      }
      return false;
    }
    rec();
    return { count: count, sol: sol };
  }

  function candidates(g) {
    var c = [];
    for (var i = 0; i < 81; i++) {
      if (g[i]) { c.push(0); continue; }
      var m = ALL;
      for (var k = 0; k < 20; k++) { var p = PEERS[i][k]; if (g[p]) m &= ~(1 << (g[p] - 1)); }
      c.push(m);
    }
    return c;
  }

  var UNAME = ['row', 'column', 'box'];
  function unitName(ui) { return UNAME[ui % 3] + ' ' + (((ui / 3) | 0) + 1); }

  // One logical step on (g, cand). Returns a step object or null. maxTier limits techniques.
  // Placement steps: {type, tier, cell, value, unit}. Elimination steps: {type, tier, elim:[[cell,mask]...]}
  function step(g, cand, maxTier) {
    var i, u, v, k;
    // Tier 1: naked single, hidden single
    for (u = 0; u < 27; u++) {
      var cells = UNITS[u], empties = cells.filter(function (x) { return !g[x]; });
      if (empties.length === 1) { var x = empties[0]; if (bc(cand[x]) === 1) return { type: 'full', tier: 1, cell: x, value: low(cand[x]), unit: u }; }
    }
    for (u of [2,5,8,11,14,17,20,23,26, 0,3,6,9,12,15,18,21,24, 1,4,7,10,13,16,19,22,25]) {
      for (v = 1; v <= 9; v++) {
        var bit = 1 << (v - 1), spot = -1, n = 0, placed = false;
        for (k = 0; k < 9; k++) { var cc = UNITS[u][k]; if (g[cc] === v) { placed = true; break; } if (cand[cc] & bit) { n++; spot = cc; } }
        if (!placed && n === 1) return { type: 'hidden', tier: 1, cell: spot, value: v, unit: u };
      }
    }
    for (i = 0; i < 81; i++) if (!g[i] && bc(cand[i]) === 1) return { type: 'naked', tier: 1, cell: i, value: low(cand[i]) };
    if (maxTier < 2) return null;
    // Tier 2: locked candidates
    var el;
    for (var b = 0; b < 9; b++) {
      var bu = UNITS[b * 3 + 2];
      for (v = 1; v <= 9; v++) {
        bit = 1 << (v - 1);
        var where = bu.filter(function (x) { return cand[x] & bit; });
        if (where.length < 2) continue;
        var r0 = ROW[where[0]], c0 = COL[where[0]];
        var line = null;
        if (where.every(function (x) { return ROW[x] === r0; })) line = UNITS[r0 * 3];
        else if (where.every(function (x) { return COL[x] === c0; })) line = UNITS[c0 * 3 + 1];
        if (line) {
          el = line.filter(function (x) { return BOX[x] !== b && (cand[x] & bit); });
          if (el.length) return { type: 'pointing', tier: 2, elim: el.map(function (x) { return [x, bit]; }), value: v };
        }
      }
    }
    for (u = 0; u < 27; u++) {
      if (u % 3 === 2) continue;
      for (v = 1; v <= 9; v++) {
        bit = 1 << (v - 1);
        where = UNITS[u].filter(function (x) { return cand[x] & bit; });
        if (where.length < 2) continue;
        var bx = BOX[where[0]];
        if (where.every(function (x) { return BOX[x] === bx; })) {
          el = UNITS[bx * 3 + 2].filter(function (x) { return where.indexOf(x) < 0 && (cand[x] & bit); });
          if (el.length) return { type: 'claiming', tier: 2, elim: el.map(function (x) { return [x, bit]; }), value: v };
        }
      }
    }
    if (maxTier < 3) return null;
    // Tier 3: naked and hidden subsets (pairs, triples)
    for (var size = 2; size <= 3; size++) {
      for (u = 0; u < 27; u++) {
        var emp = UNITS[u].filter(function (x) { return !g[x]; });
        if (emp.length <= size) continue;
        var res = combos(emp, size, function (set) {
          var m = 0; set.forEach(function (x) { m |= cand[x]; });
          if (bc(m) !== size) return null;
          var e = emp.filter(function (x) { return set.indexOf(x) < 0 && (cand[x] & m); });
          return e.length ? { type: 'nakedSubset', tier: 3, size: size, elim: e.map(function (x) { return [x, m]; }) } : null;
        });
        if (res) return res;
        // hidden subset
        var free = [];
        for (v = 1; v <= 9; v++) { bit = 1 << (v - 1); if (!UNITS[u].some(function (x) { return g[x] === v; })) free.push(v); }
        if (free.length <= size) continue;
        res = combos(free, size, function (vs) {
          var m = 0; vs.forEach(function (vv) { m |= 1 << (vv - 1); });
          var spots = emp.filter(function (x) { return cand[x] & m; });
          if (spots.length !== size) return null;
          if (!vs.every(function (vv) { return spots.some(function (x) { return cand[x] & (1 << (vv - 1)); }); })) return null;
          var e = spots.filter(function (x) { return cand[x] & ~m; });
          return e.length ? { type: 'hiddenSubset', tier: 3, size: size, elim: e.map(function (x) { return [x, ALL & ~m]; }) } : null;
        });
        if (res) return res;
      }
    }
    if (maxTier < 4) return null;
    // Tier 4: X-wing / swordfish (rows and cols), Y-wing
    for (size = 2; size <= 3; size++) {
      for (var orient = 0; orient < 2; orient++) {
        for (v = 1; v <= 9; v++) {
          bit = 1 << (v - 1);
          var lines = [];
          for (k = 0; k < 9; k++) {
            var L = UNITS[k * 3 + orient], pos = [];
            for (var j = 0; j < 9; j++) if (cand[L[j]] & bit) pos.push(j);
            if (pos.length >= 2 && pos.length <= size) lines.push({ k: k, pos: pos });
          }
          res = combos(lines, size, function (set) {
            var pm = {}; set.forEach(function (l) { l.pos.forEach(function (p) { pm[p] = 1; }); });
            var ps = Object.keys(pm).map(Number);
            if (ps.length !== size) return null;
            var ks = set.map(function (l) { return l.k; }), e = [];
            ps.forEach(function (p) {
              var cross = UNITS[p * 3 + (1 - orient)];
              for (var q = 0; q < 9; q++) if (ks.indexOf(q) < 0 && (cand[cross[q]] & bit)) e.push([cross[q], bit]);
            });
            return e.length ? { type: size === 2 ? 'xwing' : 'swordfish', tier: 4, elim: e, value: v } : null;
          });
          if (res) return res;
        }
      }
    }
    var e;
    for (i = 0; i < 81; i++) {
      if (g[i] || bc(cand[i]) !== 2) continue;
      var pv = PEERS[i].filter(function (x) { return !g[x] && bc(cand[x]) === 2 && bc(cand[x] & cand[i]) === 1; });
      for (var a = 0; a < pv.length; a++) for (var d = a + 1; d < pv.length; d++) {
        var p1 = pv[a], p2 = pv[d];
        var sa = cand[p1] & cand[i], sb = cand[p2] & cand[i];
        if (sa === sb) continue;
        var z = cand[p1] & cand[p2] & ~cand[i];
        if (!z || bc(z) !== 1) continue;
        if ((cand[p1] | cand[p2] | cand[i]) !== (cand[i] | z)) continue;
        e = PEERS[p1].filter(function (x) { return x !== i && x !== p2 && PEERS[p2].indexOf(x) >= 0 && (cand[x] & z); });
        if (e.length) return { type: 'ywing', tier: 4, elim: e.map(function (x) { return [x, z]; }) };
      }
    }
    return null;
  }
  function combos(arr, n, fn) {
    var idx = [];
    function rec(start) {
      if (idx.length === n) return fn(idx.map(function (q) { return arr[q]; }));
      for (var q = start; q < arr.length; q++) { idx.push(q); var r = rec(q + 1); idx.pop(); if (r) return r; }
      return null;
    }
    return rec(0);
  }
  function apply(g, cand, s) {
    if (s.cell !== undefined && s.value) {
      g[s.cell] = s.value; cand[s.cell] = 0;
      var bit = 1 << (s.value - 1);
      PEERS[s.cell].forEach(function (p) { cand[p] &= ~bit; });
    } else s.elim.forEach(function (e) { cand[e[0]] &= ~e[1]; });
  }
  // Grade: run human techniques; returns {solved, maxTier, counts, steps}
  function grade(grid) {
    var g = grid.slice(), cand = candidates(g), counts = { 1: 0, 2: 0, 3: 0, 4: 0 }, maxTier = 0, n = 0, singles = 0;
    while (true) {
      if (g.every(function (x) { return x; })) return { solved: true, maxTier: maxTier, counts: counts, steps: n };
      var s = step(g, cand, 4);
      if (!s) return { solved: false, maxTier: 5, counts: counts, steps: n };
      counts[s.tier]++; if (s.tier > maxTier) maxTier = s.tier; n++;
      apply(g, cand, s);
    }
  }
  return { ROW: ROW, COL: COL, BOX: BOX, UNITS: UNITS, PEERS: PEERS, parse: parse, solve: solve, candidates: candidates, step: step, apply: apply, grade: grade, bc: bc, low: low, digits: digits, unitName: unitName };
})();
if (typeof module !== 'undefined') module.exports = NF;
