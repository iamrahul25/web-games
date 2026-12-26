// The whole game as one function: step(level, state, action) -> new state.
// No drawing, no clock, no randomness. The view, the hints, the level tools
// and the tests all run this same code.
//
// Actions: 0-3 step that way (or push), 4 use what is on your node,
// 5-8 throw the harpoon towards 0-3.

import { compile, topo, waterLevel, groupState, DX, DY, FLOOR, TRAIL } from './level.js';

export { compile, topo, waterLevel, groupState, DX, DY, FLOOR };
export const USE = 4, THROW = 5, ACTIONS = 9;
export const DEATHS = { heron: 1, crab: 2, hound: 3, stone: 4, fall: 5, water: 6, jet: 7, surge: 8, lev: 9, echo: 10 };
const SIGHT = 3;
const ECHO_DIR = [[0, 3, 2, 1], [2, 1, 0, 3], [2, 3, 0, 1], [0, 1, 2, 3]];

export function initial(L) {
  const s = new Int16Array(L.size), O = L.O;
  s[O.HERO] = L.start;
  s[O.MARK] = -1;
  s[O.ECHO] = L.echo ? L.echo.node : -1;
  s[O.WATER] = L.water ? L.water.start : 0;
  if (L.lev) s[O.LEVT] = -(L.lev.delay || 0);
  L.groups.forEach((g, i) => { s[O.G + i] = g.start; });
  L.actors.forEach((a, i) => {
    s[O.A + i * 3] = a.node; s[O.A + i * 3 + 1] = a.dir; s[O.A + i * 3 + 2] = 0;
    if (a.trail) for (let k = 0; k < TRAIL; k++) s[a.trail + k] = -1;
  });
  L.pillars.forEach((p, i) => { s[O.P + i] = p.node; });
  // plates that start with something on them are already down
  for (const p of L.plates) if (occupied(L, s, p.node)) s[O.GP + p.g] = 1;
  return s;
}

export const keyOf = (s) => String.fromCharCode.apply(null, s);

export function exitOpen(L, s) {
  return s[L.O.KEYS] === L.allKeys && s[L.O.CHAINS] === L.allChains;
}
export const won = (L, s) => !s[L.O.DEAD] && s[L.O.HERO] === L.exit && exitOpen(L, s);

function actorAt(L, s, n) {
  for (let i = 0, p = L.O.A; i < L.actors.length; i++, p += 3) if (s[p] === n) return i;
  return -1;
}
function pillarAt(L, s, n) {
  for (let i = 0; i < L.pillars.length; i++) if (s[L.O.P + i] === n) return i;
  return -1;
}
function occupied(L, s, n) {
  return s[L.O.HERO] === n || s[L.O.ECHO] === n || actorAt(L, s, n) >= 0 || pillarAt(L, s, n) >= 0;
}
function lost(L, s, T, n) {
  if (!L.surge) return false;
  const f = surgeFront(L, s), d = L.surge.dir;
  if (f === null) return false;
  return d === 3 ? T.X[n] >= f : d === 1 ? T.X[n] <= f : d === 0 ? T.Y[n] >= f : T.Y[n] <= f;
}
// first row or column that is under the surge, or null before it starts
export function surgeFront(L, s) {
  const S = L.surge, t = s[L.O.SURGE] - (S.delay || 0);
  if (t <= 0) return null;
  const k = Math.floor((t - 1) / (S.every || 1));
  return S.dir === 3 || S.dir === 0 ? S.from - k : S.from + k;
}
export function submerged(L, s, T, n) {
  return L.water !== null && T.Z[n] < waterLevel(L, s) && !L.nodes[n].raft;
}
// can anything stand on this node at all?
function stands(L, s, n) {
  const m = L.nodes[n];
  if (m.crack >= 0 && s[L.O.CR + m.crack] >= 2) return false;
  if (m.hole >= 0 && !(s[L.O.HOLES] & (1 << m.hole))) return false;
  if (m.chain >= 0 && !(s[L.O.CHAINS] & (1 << m.chain))) return false;
  return true;
}

export function step(L, s0, a, ev = null) {
  const O = L.O;
  if (s0[O.DEAD] || won(L, s0)) return null;
  let T = topo(L, s0);
  const hero = s0[O.HERO];
  if (a < 4 ? T.link[hero * 4 + a] < 0 : a === USE ? !L.nodes[hero].act : !s0[O.ITEM]) return null;
  const s = s0.slice();

  // --- 1. Tamsin acts ---------------------------------------------------
  if (a < 4) {
    const t = T.link[hero * 4 + a];
    if (t < 0 || !stands(L, s, t) || submerged(L, s, T, t) || lost(L, s, T, t)) return null;
    if (s[O.ECHO] === t) return null;
    const p = pillarAt(L, s, t);
    if (p >= 0) {
      if (L.nodes[hero].surf !== FLOOR || T.Z[hero] !== T.Z[t]) return null;
      if (!push(L, s, T, p, a, ev)) return null;
      T = topo(L, s);
    }
    const foe = actorAt(L, s, t);
    if (foe >= 0) {
      if (L.actors[foe].type === 'M') return null;
      kill(L, s, foe, 'hero', ev);
    }
    if (ev) ev.push({ t: 'move', who: 'hero', from: hero, to: t, dir: a, foe, push: p >= 0, drop: L.nodes[hero].surf === FLOOR && L.nodes[t].surf === FLOOR && T.Z[t] < T.Z[hero] });
    s[O.HERO] = t;
    arrive(L, s, T, 'hero', t, ev);
    if (!s[O.DEAD]) pick(L, s, s[O.HERO], ev, 'hero');
    if (s[O.ECHO] >= 0 && !s[O.DEAD]) echoStep(L, s, T, ECHO_DIR[L.echo.kind][a], ev);
  } else if (a === USE) {
    const act = L.nodes[hero].act;
    if (!act) return null;
    if (act.type === 'lever') {
      const g = L.groups[act.g];
      if (ev) ev.push({ t: 'lever', node: hero, g: act.g });
      const before = groupState(L, s, act.g);
      s[O.G + act.g] = (s[O.G + act.g] + 1) % g.n;
      moved(L, s, act.g, before, ev);
    } else if (act.type === 'valve') {
      s[O.WATER] ^= 1;
      if (ev) ev.push({ t: 'valve', node: hero }, { t: 'water', to: s[O.WATER] });
      drown(L, s, ev);
    } else if (act.type === 'bell') {
      if (ev) ev.push({ t: 'bell', node: hero });
      for (let i = 0, p = O.A; i < L.actors.length; i++, p += 3) {
        if (s[p] < 0 || L.actors[i].type === 'M') continue;
        const d = facingTo(T, s[p], hero, s[p + 1]);
        if (L.actors[i].type === 'K' && s[p + 2]) { s[p + 2] = 0; clearTrail(L, s, i); if (ev) ev.push({ t: 'lose', actor: i }); }
        if (d !== s[p + 1]) { s[p + 1] = d; if (ev) ev.push({ t: 'turn', actor: i, dir: d }); }
      }
    }
  } else {
    if (!s[O.ITEM]) return null;
    const hit = aim(L, s, T, a - THROW);
    if (hit < 0) return null;
    s[O.ITEM] = 0;
    if (ev) ev.push({ t: 'throw', dir: a - THROW, actor: hit, node: s[O.A + hit * 3] });
    kill(L, s, hit, 'harpoon', ev);
  }
  if (won(L, s)) { if (ev) ev.push({ t: 'win' }); return s; }
  settle(L, s, ev);
  if (s[O.DEAD]) return s;

  // --- 2. creatures act -------------------------------------------------
  if (ev) ev.push({ t: 'phase', n: 2 });
  T = topo(L, s);
  for (let i = 0; i < L.actors.length; i++) {
    if (s[O.A + i * 3] < 0) continue;
    creature(L, s, T, i, ev);
    if (s[O.DEAD]) return s;
  }
  settle(L, s, ev);
  if (s[O.DEAD]) return s;

  // --- 3. the city acts -------------------------------------------------
  if (ev) ev.push({ t: 'phase', n: 3 });
  city(L, s, ev);
  if (!s[O.DEAD]) settle(L, s, ev);
  return s;
}

function die(L, s, cause, ev, by = -1, who = 'hero') {
  if (s[L.O.DEAD]) return;
  s[L.O.DEAD] = DEATHS[cause];
  if (ev) ev.push({ t: 'die', cause, by, who });
}
function kill(L, s, i, by, ev) {
  if (ev) ev.push({ t: 'kill', actor: i, by, node: s[L.O.A + i * 3] });
  s[L.O.A + i * 3] = -1;
  s[L.O.A + i * 3 + 2] = 0;
  clearTrail(L, s, i);
}
function clearTrail(L, s, i) {
  const t = L.actors[i].trail;
  if (t) for (let k = 0; k < TRAIL; k++) s[t + k] = -1;
}

// a weight lands on node n: cracked slabs give way on the second visit
function arrive(L, s, T, who, n, ev) {
  const c = L.nodes[n].crack;
  if (c < 0) return true;
  const st = ++s[L.O.CR + c];
  if (ev) ev.push({ t: 'crack', node: n, state: st, who });
  if (st < 2) return true;
  if (who === 'hero' || who === 'echo') {
    const u = T.highestBelow(T.X[n], T.Y[n], T.Z[n]);
    if (u >= 0 && stands(L, s, u) && !submerged(L, s, T, u) && who === 'hero' && actorAt(L, s, u) < 0 && pillarAt(L, s, u) < 0) {
      s[L.O.HERO] = u;
      if (ev) ev.push({ t: 'fall', who, from: n, to: u });
    } else {
      if (ev) ev.push({ t: 'fall', who, from: n, to: -1 });
      die(L, s, who === 'echo' ? 'echo' : 'fall', ev, -1, who);
    }
  }
  return false;
}

function pick(L, s, n, ev, who) {
  const m = L.nodes[n], O = L.O;
  if (m.key >= 0 && !(s[O.KEYS] & (1 << m.key))) {
    s[O.KEYS] |= 1 << m.key;
    if (ev) ev.push({ t: 'key', i: m.key, node: n, open: exitOpen(L, s) });
  }
  if (who === 'hero' && m.harp >= 0 && !(s[O.HARP] & (1 << m.harp)) && !s[O.ITEM]) {
    s[O.HARP] |= 1 << m.harp; s[O.ITEM] = 1;
    if (ev) ev.push({ t: 'harpoon', i: m.harp, node: n });
  }
}

function push(L, s, T, p, d, ev) {
  const O = L.O, from = s[O.P + p];
  const x = T.X[from], y = T.Y[from], z = T.Z[from];
  if (L.bars.has(x + ',' + y + ',' + d)) return false;
  // nobody may be standing on top
  const top = L.pillars[p].top;
  if (s[O.HERO] === top || s[O.ECHO] === top || actorAt(L, s, top) >= 0) return false;
  let t = -1, fall = 0;
  const col = T.cols.get(T.CK(x + DX[d], y + DY[d])) || [];
  for (const j of col) {
    if (T.Z[j] > z && !L.nodes[j].thin) return false;
    if (T.Z[j] === z) { if (L.nodes[j].pilTop) return false; t = j; }
  }
  if (t < 0) {
    t = T.highestBelow(x + DX[d], y + DY[d], z);
    if (t < 0 || L.nodes[t].pilTop) return false;
    fall = z - T.Z[t];
  }
  const m = L.nodes[t];
  if (m.act || t === L.exit || pillarAt(L, s, t) >= 0 || s[O.ECHO] === t) return false;
  if (m.crack >= 0 && s[O.CR + m.crack] >= 2) return false;
  if (m.chain >= 0 && !(s[O.CHAINS] & (1 << m.chain))) return false;
  if (lost(L, s, T, t)) return false;
  const foe = actorAt(L, s, t);
  if (foe >= 0 && L.actors[foe].type === 'M') return false;
  if (ev) ev.push({ t: 'push', pillar: p, from, to: t, dir: d, fall, foe });
  if (foe >= 0) kill(L, s, foe, 'pillar', ev);
  if (m.hole >= 0 && !(s[O.HOLES] & (1 << m.hole))) {
    s[O.HOLES] |= 1 << m.hole;
    s[O.P + p] = -1;
    if (ev) ev.push({ t: 'fill', pillar: p, node: t, hole: m.hole });
    return true;
  }
  s[O.P + p] = t;
  if (m.crack >= 0) {
    const st = ++s[O.CR + m.crack];
    if (ev) ev.push({ t: 'crack', node: t, state: st, who: 'pillar' });
    if (st >= 2) { s[O.P + p] = -1; if (ev) ev.push({ t: 'sink', pillar: p }); }
  }
  return true;
}

// which creature would the harpoon hit?
export function aim(L, s, T, d) {
  const h = s[L.O.HERO];
  if (L.nodes[h].surf !== FLOOR) return -1;
  const z = T.Z[h];
  let x = T.X[h], y = T.Y[h];
  for (let k = 0; k < 10; k++) {
    x += DX[d]; y += DY[d];
    const col = T.cols.get(T.CK(x, y));
    if (!col) continue;
    for (const j of col) {
      if (T.Z[j] > z && !L.nodes[j].thin) return -1;
      if (T.Z[j] !== z) continue;
      if (pillarAt(L, s, j) >= 0) return -1;
      const m = L.nodes[j];
      if (m.chain >= 0 && !(s[L.O.CHAINS] & (1 << m.chain))) return -1;
      const f = actorAt(L, s, j);
      if (f >= 0) return L.actors[f].type === 'M' ? -1 : f;
    }
  }
  return -1;
}

export function facingTo(T, from, to, cur) {
  const dx = T.X[to] - T.X[from], dy = T.Y[to] - T.Y[from];
  if (!dx && !dy) return cur;
  if (Math.abs(dx) === Math.abs(dy)) {
    // exactly diagonal: turn as little as possible
    const a = dx > 0 ? 1 : 3, b = dy > 0 ? 2 : 0;
    return cur === a || cur === b ? cur : ((cur + 1) & 3) === a || ((cur + 1) & 3) === b ? (cur + 1) & 3 : (cur + 3) & 3;
  }
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0);
}

// a platform changed: spin the facing of whatever rides a turntable
function moved(L, s, g, before, ev) {
  const G = L.groups[g], now = groupState(L, s, g);
  if (now === before) return;
  if (ev) ev.push({ t: 'group', g, from: before, to: now });
  if (!G.rot) return;
  const turn = (now - before + G.n * 4) % 4;
  for (let i = 0, p = L.O.A; i < L.actors.length; i++, p += 3) {
    if (s[p] < 0 || !rides(L, s, s[p], g)) continue;
    s[p + 1] = (s[p + 1] + turn) & 3;
    if (ev) ev.push({ t: 'turn', actor: i, dir: s[p + 1], ride: true });
  }
}
function rides(L, s, n, g) {
  const m = L.nodes[n];
  if (m.pilTop) return s[L.O.P + m.pil] >= 0 && L.nodes[s[L.O.P + m.pil]].g === g;
  return m.g === g;
}

function settle(L, s, ev) {
  for (let g = 0; g < L.groups.length; g++) {
    let on = 0, any = false;
    for (const p of L.plates) if (p.g === g) { any = true; if (occupied(L, s, p.node)) on = 1; }
    if (!any || on === s[L.O.GP + g]) continue;
    const before = groupState(L, s, g);
    s[L.O.GP + g] = on;
    if (ev) ev.push({ t: 'plate', g, on });
    moved(L, s, g, before, ev);
  }
}

function echoStep(L, s, T, d, ev) {
  const O = L.O, from = s[O.ECHO], t = T.link[from * 4 + d];
  if (t < 0 || !stands(L, s, t) || submerged(L, s, T, t) || lost(L, s, T, t) || t === s[O.HERO] || pillarAt(L, s, t) >= 0) {
    if (ev) ev.push({ t: 'bump', who: 'echo', dir: d });
    return;
  }
  const foe = actorAt(L, s, t);
  if (foe >= 0) {
    if (L.actors[foe].type === 'M') return;
    kill(L, s, foe, 'echo', ev);
  }
  s[O.ECHO] = t;
  if (ev) ev.push({ t: 'move', who: 'echo', from, to: t, dir: d, foe, drop: L.nodes[from].surf === FLOOR && L.nodes[t].surf === FLOOR && T.Z[t] < T.Z[from] });
  arrive(L, s, T, 'echo', t, ev);
  if (!s[O.DEAD]) pick(L, s, t, ev, 'echo');
}

const prey = (L, s, n) => n >= 0 && (s[L.O.HERO] === n || s[L.O.ECHO] === n);

function strike(L, s, i, cause, n, ev) {
  const who = s[L.O.HERO] === n ? 'hero' : 'echo';
  if (ev) ev.push({ t: 'attack', actor: i, node: n });
  die(L, s, who === 'echo' ? 'echo' : cause, ev, i, who);
}

function creature(L, s, T, i, ev) {
  const A = L.actors[i], p = L.O.A + i * 3;
  const n = s[p], d = s[p + 1], f = T.link[n * 4 + d];
  if (A.type === 'H') {
    if (prey(L, s, f)) strike(L, s, i, 'heron', f, ev);
    return;
  }
  if (A.type === 'C' || A.type === 'M') {
    const stone = A.type === 'M';
    const ok = (t) => t >= 0 && stands(L, s, t) && pillarAt(L, s, t) < 0 && !lost(L, s, T, t)
      && (stone ? L.nodes[t].surf === FLOOR && T.Z[t] === T.Z[n] : true);
    if (prey(L, s, f) && ok(f)) {
      if (ev) ev.push({ t: 'step', actor: i, from: n, to: f, dir: d });
      s[p] = f;
      strike(L, s, i, stone ? 'stone' : 'crab', f, ev);
      return;
    }
    let go = ok(f);
    if (go) {
      const o = actorAt(L, s, f);
      if (o >= 0) { if (stone && L.actors[o].type !== 'M') kill(L, s, o, 'stone', ev); else go = false; }
    }
    if (!go) {
      s[p + 1] = d ^ 2;
      if (ev) ev.push({ t: 'turn', actor: i, dir: d ^ 2 });
      return;
    }
    s[p] = f;
    if (ev) ev.push({ t: 'step', actor: i, from: n, to: f, dir: d });
    if (!arrive(L, s, T, i, f, ev)) { kill(L, s, i, 'fall', ev); return; }
    if (!ok(T.link[f * 4 + d])) {
      s[p + 1] = d ^ 2;
      if (ev) ev.push({ t: 'turn', actor: i, dir: d ^ 2, end: true });
    }
    return;
  }
  // tidehound
  const tr = A.trail, hero = s[L.O.HERO];
  if (!s[p + 2]) {
    let c = n, k = 0;
    const path = [];
    while (k < SIGHT) {
      const t = T.link[c * 4 + d];
      if (t < 0 || L.nodes[t].surf !== FLOOR || T.Z[t] !== T.Z[n] || !stands(L, s, t) || pillarAt(L, s, t) >= 0) return;
      if (actorAt(L, s, t) >= 0) return;
      path.push(t); k++;
      if (prey(L, s, t)) {
        if (k === 1) { strike(L, s, i, 'hound', t, ev); return; }
        if (t !== hero) return;
        s[p + 2] = 1;
        for (let q = 0; q < path.length; q++) s[tr + q] = path[q];
        if (ev) ev.push({ t: 'wake', actor: i });
        return;
      }
      c = t;
    }
    return;
  }
  // follow the footsteps
  let len = 0;
  while (len < TRAIL && s[tr + len] >= 0) len++;
  const giveUp = () => { s[p + 2] = 0; clearTrail(L, s, i); if (ev) ev.push({ t: 'lose', actor: i }); };
  if (!len || s[tr + len - 1] !== hero) {
    if (len === TRAIL) { giveUp(); return; }
    s[tr + len] = hero; len++;
  }
  const t = s[tr];
  let dir = -1;
  for (let k = 0; k < 4; k++) if (T.link[n * 4 + k] === t) dir = k;
  if (dir < 0 || !stands(L, s, t) || pillarAt(L, s, t) >= 0 || submerged(L, s, T, t) || lost(L, s, T, t)) { giveUp(); return; }
  if (prey(L, s, t)) {
    s[p] = t; s[p + 1] = dir;
    if (ev) ev.push({ t: 'step', actor: i, from: n, to: t, dir });
    strike(L, s, i, 'hound', t, ev);
    return;
  }
  if (actorAt(L, s, t) >= 0) return; // someone is in the way: wait
  for (let k = 0; k < TRAIL - 1; k++) s[tr + k] = s[tr + k + 1];
  s[tr + TRAIL - 1] = -1;
  s[p] = t; s[p + 1] = dir;
  if (ev) ev.push({ t: 'step', actor: i, from: n, to: t, dir });
  if (!arrive(L, s, T, i, t, ev)) kill(L, s, i, 'fall', ev);
}

function drown(L, s, ev) {
  const T = topo(L, s), O = L.O;
  for (let i = 0, p = O.A; i < L.actors.length; i++, p += 3) {
    const y = L.actors[i].type;
    if (s[p] >= 0 && (y === 'H' || y === 'K') && submerged(L, s, T, s[p])) kill(L, s, i, 'water', ev);
  }
  if (submerged(L, s, T, s[O.HERO])) die(L, s, 'water', ev);
  else if (s[O.ECHO] >= 0 && submerged(L, s, T, s[O.ECHO])) die(L, s, 'echo', ev, -1, 'echo');
}

// kill everyone for whom test(node) is true
function sweep(L, s, test, cause, ev) {
  for (let i = 0, p = L.O.A; i < L.actors.length; i++, p += 3) {
    if (s[p] >= 0 && L.actors[i].type !== 'M' && test(s[p])) kill(L, s, i, cause, ev);
  }
  if (test(s[L.O.HERO])) die(L, s, cause, ev);
  else if (s[L.O.ECHO] >= 0 && test(s[L.O.ECHO])) die(L, s, 'echo', ev, -1, 'echo');
}

// nodes a jet reaches right now
export function jetLine(L, s, T, j) {
  const out = [];
  let x = j.x, y = j.y;
  for (let k = 0; k < 12; k++) {
    x += DX[j.dir]; y += DY[j.dir];
    const col = T.cols.get(T.CK(x, y));
    if (!col) continue;
    let stop = false;
    for (const n of col) {
      if (T.Z[n] > j.z && !L.nodes[n].thin && !L.nodes[n].pilTop) stop = true;
      if (T.Z[n] === j.z) { if (pillarAt(L, s, n) >= 0) stop = true; else out.push(n); }
    }
    if (stop) break;
  }
  return out;
}

function city(L, s, ev) {
  const O = L.O;
  let T = topo(L, s);
  if (L.mod > 1) s[O.CLOCK] = (s[O.CLOCK] + 1) % L.mod;
  for (let i = 0; i < L.jets.length; i++) {
    const j = L.jets[i];
    if (s[O.CLOCK] % j.period !== j.phase % j.period) continue;
    const line = jetLine(L, s, T, j);
    if (ev) ev.push({ t: 'jet', i, line });
    sweep(L, s, (n) => line.includes(n), 'jet', ev);
    if (s[O.DEAD]) return;
  }
  if (L.tide && s[O.CLOCK] % L.tide === 0) {
    s[O.WATER] ^= 1;
    if (ev) ev.push({ t: 'water', to: s[O.WATER], clock: true });
    drown(L, s, ev);
    if (s[O.DEAD]) return;
    T = topo(L, s);
  }
  if (L.surge) {
    const before = surgeFront(L, s);
    if (s[O.SURGE] < L.surgeMax) s[O.SURGE]++;
    const now = surgeFront(L, s);
    if (now !== before) {
      if (ev) ev.push({ t: 'surge', front: now });
      sweep(L, s, (n) => lost(L, s, T, n), 'surge', ev);
      if (s[O.DEAD]) return;
    }
  }
  if (L.lev) {
    const lane = L.lev.lane === 'x' ? T.X : T.Y;
    const t = ++s[O.LEVT];
    if (t === 1) {
      s[O.MARK] = lane[s[O.HERO]];
      if (ev) ev.push({ t: 'mark', lane: s[O.MARK] });
    } else if (t === L.lev.period) {
      const m = s[O.MARK];
      s[O.LEVT] = 0; s[O.MARK] = -1;
      if (ev) ev.push({ t: 'strike', lane: m });
      for (const c of L.chains) if (lane[c] === m && !(s[O.CHAINS] & (1 << L.nodes[c].chain))) {
        s[O.CHAINS] |= 1 << L.nodes[c].chain;
        if (ev) ev.push({ t: 'chain', node: c, i: L.nodes[c].chain, open: exitOpen(L, s) });
      }
      sweep(L, s, (n) => lane[n] === m, 'lev', ev);
      for (const c of L.cracks) if (lane[c] === m && s[O.CR + L.nodes[c].crack] < 2) {
        const st = ++s[O.CR + L.nodes[c].crack];
        if (ev) ev.push({ t: 'crack', node: c, state: st, who: 'lev' });
        const pi = st >= 2 ? pillarAt(L, s, c) : -1;
        if (pi >= 0) { s[O.P + pi] = -1; if (ev) ev.push({ t: 'sink', pillar: pi }); }
      }
    } else if (t > 1 && ev) ev.push({ t: 'rear', lane: s[O.MARK] });
  }
}

export function legal(L, s) {
  const out = [];
  for (let a = 0; a < ACTIONS; a++) if (step(L, s, a)) out.push(a);
  return out;
}
