// Looks at a board the way a designer would: can it be finished, is anything
// hidden, does every piece matter, how lost would a player get?
import { compile, initial, step, won, keyOf, topo, ACTIONS, FLOOR } from '../src/core/rules.js';
import { DX, DY, WALLX } from '../src/core/level.js';

export function graph(L, limit = 20000) {
  const first = initial(L);
  const states = [first], depth = [0], next = [], acts = [], deaths = [];
  const seen = new Map([[keyOf(first), 0]]);
  const back = [[]], win = [];
  for (let i = 0; i < states.length; i++) {
    next.push([]); acts.push([]); deaths.push(0);
    win.push(won(L, states[i]));
    if (win[i]) continue;
    for (let a = 0; a < ACTIONS; a++) {
      if (a > 4 && !states[i][1]) break;
      const n = step(L, states[i], a);
      if (!n) continue;
      if (n[11]) { deaths[i]++; continue; }
      const k = keyOf(n);
      let j = seen.get(k);
      if (j === undefined) {
        j = states.length;
        if (j > limit) return null;
        seen.set(k, j); states.push(n); depth.push(depth[i] + 1); back.push([]);
      }
      next[i].push(j); acts[i].push(a); back[j].push(i);
    }
  }
  const dist = new Int32Array(states.length).fill(-1);
  let q = [];
  for (let i = 0; i < states.length; i++) if (win[i]) { dist[i] = 0; q.push(i); }
  while (q.length) {
    const nq = [];
    for (const j of q) for (const i of back[j]) if (dist[i] < 0) { dist[i] = dist[j] + 1; nq.push(i); }
    q = nq;
  }
  return { states, next, acts, deaths, dist, best: dist[0] };
}

// how many different shortest answers there are
export function ways(g) {
  if (g.best < 0) return 0;
  const memo = new Map();
  const f = (i) => {
    if (g.dist[i] === 0) return 1;
    if (memo.has(i)) return memo.get(i);
    let c = 0;
    for (const j of g.next[i]) if (g.dist[j] === g.dist[i] - 1) c += f(j);
    memo.set(i, c);
    return c;
  };
  return f(0);
}

export function answer(g) {
  const path = [];
  let i = 0;
  while (g.dist[i] > 0) {
    const k = g.next[i].findIndex((j) => g.dist[j] === g.dist[i] - 1);
    path.push(g.acts[i][k]); i = g.next[i][k];
  }
  return path;
}

export function rng(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

// A pretend player. Sees danger one step ahead, sees the end when it is close,
// likes new places, dislikes turning straight back, and undoes when stuck.
// Returns the average number of moves made before finishing.
export function wander(g, runs = 24, cap = 500, seed = 7) {
  if (g.best < 0) return cap;
  const R = rng(seed);
  let total = 0;
  for (let r = 0; r < runs; r++) {
    const seen = new Map();
    let i = 0, prev = -1, moves = 0, lost = 0, safe = 0;
    while (g.dist[i] !== 0 && moves < cap) {
      if (g.dist[i] >= 0) { safe = i; lost = 0; } else if (++lost > 7 || !g.next[i].length) { i = safe; prev = -1; lost = 0; moves += 2; }
      const nx = g.next[i];
      if (!nx.length) { i = 0; moves += 2; continue; }
      let sum = 0;
      const w = nx.map((j) => {
        let v = 1 / (1 + 1.5 * (seen.get(j) || 0));
        if (j === prev) v *= 0.25;
        if (g.dist[j] >= 0 && g.dist[i] >= 0 && g.dist[j] < g.dist[i]) v *= g.dist[i] <= 4 ? 12 : 1.5;
        sum += v;
        return v;
      });
      let x = R() * sum, k = 0;
      while (k < w.length - 1 && (x -= w[k]) > 0) k++;
      if (g.deaths[i] && R() < 0.06) { moves += 2; continue; }
      prev = i; i = nx[k]; seen.set(i, (seen.get(i) || 0) + 1); moves++;
    }
    total += moves;
  }
  return total / runs;
}

// is some node behind higher stone, in any arrangement of the platforms?
export function hidden(L) {
  const s = initial(L), combos = [];
  const walk = (g) => {
    if (g === L.groups.length) { combos.push(s.slice()); return; }
    for (let k = 0; k < L.groups[g].n; k++) { s[L.O.G + g] = k; walk(g + 1); }
    s[L.O.G + g] = L.groups[g].start;
  };
  walk(0);
  for (const c of combos) {
    for (const w of L.water ? [0, 1] : [0]) {
      c[L.O.WATER] = w;
      const T = topo(L, c);
      const top = new Map();
      const spot = new Set();
      for (const n of L.nodes) {
        if (n.surf !== FLOOR || T.dead[n.id] || n.pilTop || n.under) continue;
        const k = T.CK(T.X[n.id], T.Y[n.id]);
        if (spot.has(k)) return `two floors at ${T.X[n.id]},${T.Y[n.id]}`;
        spot.add(k);
        if (!n.thin) top.set(k, T.Z[n.id]);
      }
      for (const n of L.nodes) {
        if (T.dead[n.id] || n.pilTop || n.under) continue;
        let x = T.X[n.id], y = T.Y[n.id];
        const z = T.Z[n.id];
        if (n.surf !== FLOOR) {
          const k = T.CK(x + (n.surf === WALLX ? 1 : 0), y + (n.surf === WALLX ? 0 : 1));
          if (top.has(k) && top.get(k) > z) continue; // inside stone, does not exist
          if (n.surf === WALLX) x++; else y++;
        }
        for (let k = 1; k <= 5; k++) {
          for (const [a, b] of [[k, k], [k, k - 1], [k - 1, k]]) {
            const h = top.get(T.CK(x + a, y + b));
            if (h !== undefined && h - z >= (a === b ? k : k + 1)) return `${n.x},${n.y},${n.z} is behind ${x + a},${y + b}`;
          }
        }
      }
    }
  }
  return null;
}

// Things that can be made unavoidable. Each looks at the events of one step.
const foeOn = (type) => (L, n) => L.plates.some((p) => {
  for (let i = 0; i < L.actors.length; i++) if (n[L.O.A + i * 3] === p.node && L.actors[i].type === type) return true;
  return false;
});
const killBy = (by, type) => (L, n, ev) => ev.some((e) => e.t === 'kill' && e.by === by && (!type || L.actors[e.actor].type === type));
export const AHA = {
  heronHolds: foeOn('H'), crabHolds: foeOn('C'), houndHolds: foeOn('K'), stoneHolds: foeOn('M'),
  echoHolds: (L, n) => L.plates.some((p) => n[L.O.ECHO] === p.node),
  pillarHolds: (L, n) => L.plates.some((p) => L.pillars.some((_, i) => n[L.O.P + i] === p.node)),
  crabFalls: killBy('fall', 'C'), houndFalls: killBy('fall', 'K'),
  stoneKills: killBy('stone'), jetKills: killBy('jet'), drowns: killBy('water'), levKills: killBy('lev'),
  pillarKills: killBy('pillar'), harpoonKills: killBy('harpoon'), echoKills: killBy('echo'),
  heroFalls: (L, n, ev) => ev.some((e) => e.t === 'fall' && e.who === 'hero' && e.to >= 0),
  pillarStep: (L, n, ev) => ev.some((e) => e.t === 'push' && e.fall > 0) && !ev.some((e) => e.t === 'fill'),
  pillarFill: (L, n, ev) => ev.some((e) => e.t === 'fill'),
  lure: (L, n, ev) => ev.some((e) => e.t === 'wake'),
  strikeHound: (L, n, ev) => ev.some((e) => e.t === 'kill' && e.by === 'hero' && L.actors[e.actor].type === 'K'),
  valve: (L, n, ev) => ev.some((e) => e.t === 'valve'),
  bell: (L, n, ev) => ev.some((e) => e.t === 'bell'),
  lever: (L, n, ev) => ev.some((e) => e.t === 'lever'),
};

// shortest answer that never does the named thing. null means it cannot be avoided
export function without(L, name, limit = 20000) {
  const test = AHA[name];
  let layer = [initial(L)];
  if (test(L, layer[0], []) && /Holds/.test(name)) return null;
  const seen = new Set([keyOf(layer[0])]);
  for (let d = 1; layer.length; d++) {
    const out = [];
    for (const s of layer) for (let a = 0; a < ACTIONS; a++) {
      if (a > 4 && !s[1]) break;
      const ev = [];
      const n = step(L, s, a, ev);
      if (!n || n[11] || test(L, n, ev)) continue;
      if (won(L, n)) return d;
      const k = keyOf(n);
      if (!seen.has(k)) { seen.add(k); out.push(n); }
    }
    layer = out;
    if (seen.size > limit) return undefined;
  }
  return null;
}
export { compile, initial, step, won, topo };
