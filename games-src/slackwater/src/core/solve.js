// Breadth-first search over the rules. Used for live hints in the game and to
// check and rate boards in the tools.
import { step, won, keyOf, initial, ACTIONS } from './rules.js';

// Shortest list of actions that wins from s, or null. limit caps the states looked at.
export function solve(L, s = initial(L), limit = 400000) {
  if (won(L, s)) return [];
  const states = [s], from = [-1], act = [-1];
  const seen = new Set([keyOf(s)]);
  for (let i = 0; i < states.length; i++) {
    for (let a = 0; a < ACTIONS; a++) {
      if (a > 4 && !states[i][1]) break;
      const n = step(L, states[i], a);
      if (!n || n[11]) continue;
      if (won(L, n)) {
        const path = [a];
        for (let j = i; from[j] >= 0; j = from[j]) path.push(act[j]);
        return path.reverse();
      }
      const k = keyOf(n);
      if (seen.has(k)) continue;
      seen.add(k);
      states.push(n); from.push(i); act.push(a);
    }
    if (states.length > limit) return undefined; // gave up, not the same as "impossible"
  }
  return null;
}

// Everything there is to know about a board: the full state graph.
export function explore(L, limit = 60000) {
  const states = [initial(L)], depth = [0], from = [-1], act = [-1];
  const seen = new Map([[keyOf(states[0]), 0]]);
  const back = [[]];
  const wins = [];
  let deaths = 0, best = Infinity;
  for (let i = 0; i < states.length; i++) {
    if (won(L, states[i])) { if (depth[i] < best) best = depth[i]; wins.push(i); continue; }
    for (let a = 0; a < ACTIONS; a++) {
      if (a > 4 && !states[i][1]) break;
      const n = step(L, states[i], a);
      if (!n) continue;
      if (n[11]) { deaths++; continue; }
      const k = keyOf(n);
      let j = seen.get(k);
      if (j === undefined) {
        j = states.length;
        seen.set(k, j);
        states.push(n); depth.push(depth[i] + 1); from.push(i); act.push(a); back.push([]);
        if (j > limit) return null;
      }
      back[j].push(i);
    }
  }
  // distance to the nearest win, backwards from every win
  const dist = new Int32Array(states.length).fill(-1);
  let q = wins.slice();
  for (const w of q) dist[w] = 0;
  while (q.length) {
    const nq = [];
    for (const j of q) for (const i of back[j]) if (dist[i] < 0) { dist[i] = dist[j] + 1; nq.push(i); }
    q = nq;
  }
  return { states, depth, dist, seen, deaths, best: wins.length ? best : -1 };
}
