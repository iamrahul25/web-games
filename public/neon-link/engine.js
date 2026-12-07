/* Neon Link rules, shared by the game and the level generator. */
(function (root) {
  'use strict';
  const COLORS = ['#ff3b5c', '#2f6bff', '#ffe14d', '#1fd46a', '#ff8a1f', '#a64dff', '#22d3ee', '#ff3df2', '#b8f23a', '#f5f5f5', '#a86a3c', '#8d9ab4', '#0f9f8f', '#8f8a1e'];
  const NAMES = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'cyan', 'magenta', 'lime', 'white', 'brown', 'grey', 'teal', 'olive'];

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  /** Expand the compact level into lookup tables. */
  function prepare(lv) {
    const N = lv.w * lv.h;
    const L = {
      ...lv, N,
      blocked: new Uint8Array(N), bridge: new Uint8Array(N), tint: new Int8Array(N).fill(-1), dot: new Int8Array(N).fill(-1),
      walls: new Set(), slots: 0,
    };
    for (const i of lv.blocks || []) L.blocked[i] = 1;
    for (const i of lv.bridges || []) L.bridge[i] = 1;
    for (const [i, c] of lv.tints || []) L.tint[i] = c;
    lv.dots.forEach(([a, b], c) => { L.dot[a] = c; L.dot[b] = c; });
    for (const [a, b] of lv.walls || []) L.walls.add(a < b ? a * N + b : b * N + a);
    for (let i = 0; i < N; i++) if (!L.blocked[i]) L.slots += L.bridge[i] ? 2 : 1;
    return L;
  }

  const adjacent = (L, a, b) => {
    const ax = a % L.w, ay = (a / L.w) | 0, bx = b % L.w, by = (b / L.w) | 0;
    return Math.abs(ax - bx) + Math.abs(ay - by) === 1;
  };
  const wall = (L, a, b) => L.walls.has(a < b ? a * L.N + b : b * L.N + a);
  /** 'h' or 'v' for a step between two neighbouring cells. */
  const axis = (L, a, b) => (Math.abs(a - b) === 1 ? 'h' : 'v');

  /** Can colour c step from a to b, given the cell before a (for bridges)? */
  function canStep(L, prev, a, b, c, start) {
    if (b < 0 || b >= L.N || !adjacent(L, a, b) || L.blocked[b] || wall(L, a, b)) return false;
    if (L.tint[b] >= 0 && L.tint[b] !== c) return false;
    if (L.dot[b] >= 0 && (L.dot[b] !== c || b === start)) return false;
    if (L.bridge[a] && prev >= 0 && axis(L, prev, a) !== axis(L, a, b)) return false;
    if (L.bridge[a] && prev < 0) return false;
    return true;
  }

  /** Orientation in which path p uses cell index k (only matters on bridges). */
  function useAxis(L, p, k) {
    if (k > 0) return axis(L, p[k - 1], p[k]);
    if (k + 1 < p.length) return axis(L, p[k], p[k + 1]);
    return 'h';
  }

  function connected(L, p, c) {
    if (!p || p.length < 2) return false;
    const [a, b] = L.dots[c];
    return (p[0] === a && p[p.length - 1] === b) || (p[0] === b && p[p.length - 1] === a);
  }

  /** Filled slots: ordinary cells once, bridges once per direction used. */
  function filled(L, paths) {
    const seen = new Set();
    paths.forEach((p) => {
      if (!p) return;
      for (let k = 0; k < p.length; k++) seen.add(L.bridge[p[k]] ? p[k] + (useAxis(L, p, k) === 'h' ? 0.25 : 0.5) : p[k]);
    });
    // a lone dot counts as filled even without a line
    L.dots.forEach(([a, b]) => { seen.add(a); seen.add(b); });
    return seen.size;
  }

  /** Full check of a set of paths against every rule. */
  function verify(L, paths) {
    const used = new Map();
    for (let c = 0; c < L.dots.length; c++) {
      const p = paths[c];
      if (!connected(L, p, c)) return `colour ${c} not connected`;
      for (let k = 1; k < p.length; k++) if (!canStep(L, k > 1 ? p[k - 2] : -1, p[k - 1], p[k], c, p[0])) return `colour ${c} bad step ${k}`;
      for (let k = 0; k < p.length; k++) {
        const key = L.bridge[p[k]] ? `${p[k]}${useAxis(L, p, k)}` : `${p[k]}`;
        if (used.has(key)) return `overlap at ${p[k]}`;
        used.set(key, c);
      }
    }
    if (filled(L, paths) !== L.slots) return 'not all cells filled';
    return null;
  }

  const api = { COLORS, NAMES, rng, prepare, adjacent, wall, axis, canStep, useAxis, connected, filled, verify };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NeonEngine = api;
})(this);
