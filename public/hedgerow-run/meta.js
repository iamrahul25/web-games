/* Hedgerow Run: the save, the shop's stock and the missions. Nothing here draws. game.js reads and spends through window.Meta.
   Signed in on oolo.live, the save follows the player through GS.sync (public/shared/gshell.js): bests, upgrade levels and the
   mission set only go up, what was bought stays, coins are earned and spent per copy of the save, and the runner and scarf picked
   last win. */
(() => {
  'use strict';
  const { max, min, floor } = Math;
  const KEY = 'hedgerow-run-v1';

  // ------------------------------------------------------------------ what the shop sells
  const RUNNERS = [
    { id: 'hare', name: 'Hazel', kind: 'Hare', note: 'Long ears, quick feet. Born on this lane.', price: 0 },
    { id: 'fox', name: 'Rufus', kind: 'Fox', note: 'A tail like a torch and no sense of danger.', price: 2500 },
    { id: 'badger', name: 'Bramble', kind: 'Badger', note: 'Stripes made for the dusk.', price: 5000 },
    { id: 'hedgehog', name: 'Pip', kind: 'Hedgehog', note: 'Rolls better than anyone. Looks it, anyway.', price: 9000 },
  ];
  const SCARVES = [
    { id: 'red', name: 'Poppy', price: 0, cols: ['#e8452e'] },
    { id: 'sky', name: 'Sky', price: 400, cols: ['#4aa3e0'] },
    { id: 'leaf', name: 'Leaf', price: 400, cols: ['#5cb03c'] },
    { id: 'sun', name: 'Sunflower', price: 700, cols: ['#ffc93c'] },
    { id: 'plum', name: 'Plum', price: 900, cols: ['#8a4fb0'] },
    { id: 'candy', name: 'Candy', price: 1600, cols: ['#e8452e', '#fff6e6'] },
    { id: 'rainbow', name: 'Rainbow', price: 3500, cols: ['#e8452e', '#ff9b3d', '#ffd84a', '#5cb03c', '#4aa3e0', '#8a4fb0'] },
  ];
  // base: what level 0 gives, per: what each level adds
  const UPGRADES = [
    { id: 'magnet', name: 'Coin magnet', note: 'Pulls in every coin nearby', base: 8, per: 2, unit: 's' },
    { id: 'boots', name: 'Spring boots', note: 'Jump high enough for the carts', base: 8, per: 2, unit: 's' },
    { id: 'double', name: 'Double coins', note: 'Every coin counts twice', base: 10, per: 2.5, unit: 's' },
    { id: 'luck', name: 'Lucky finds', note: 'Power-ups turn up sooner', base: 480, per: -45, unit: ' m' },
  ];
  const UP_COST = [300, 800, 1600, 3000, 5000], UP_MAX = UP_COST.length, MULT_MAX = 30;

  // ------------------------------------------------------------------ missions
  // Missions come in sets of three. The set number only goes up, and each set's missions follow from its number, so every
  // device shows the same three. Finishing all three raises the score multiplier by one.
  const ZONE_NAMES = ['Clover Lane', 'Golden Fields', 'Firefly Hollow'];
  const MISSIONS = {
    coins: { text: (n) => `Collect ${n} coins in one run`, n: (k) => min(450, 50 + 25 * k), run: true },
    dist: { text: (n) => `Run ${n.toLocaleString()} m in one run`, n: (k) => min(6000, 400 + 250 * k), run: true },
    score: { text: (n) => `Score ${n.toLocaleString()} in one run`, n: (k) => min(60000, 800 + 900 * k + 120 * k * k), run: true },
    jumps: { text: (n) => `Jump ${n} times in one run`, n: (k) => min(90, 12 + 4 * k), run: true },
    rolls: { text: (n) => `Roll ${n} times in one run`, n: (k) => min(70, 8 + 3 * k), run: true },
    near: { text: (n) => `Get ${n} close calls in one run`, n: (k) => min(30, 2 + k), run: true },
    carts: { text: (n) => `Run ${n} m along the cart tops`, n: (k) => min(400, 25 + 15 * k), run: true },
    geese: { text: (n) => `Jump over ${n} geese in one run`, n: (k) => min(20, 2 + floor(k / 2)), run: true },
    powers: { text: (n) => `Pick up ${n} power-ups in one run`, n: (k) => min(10, 2 + floor(k / 3)), run: true },
    bars: { text: (n) => `Roll under ${n} bunting bars in one run`, n: (k) => min(30, 3 + k), run: true },
    zone: { text: (n) => n < 3 ? `Reach ${ZONE_NAMES[n]}` : `Reach the ${n + 1}th stretch of the lane`, n: (k) => min(8, 1 + floor(k / 3)), run: true },
    total: { text: (n) => `Collect ${n.toLocaleString()} coins in all`, n: (k) => min(5000, 300 + 200 * k), run: false },
    runs: { text: (n) => `Go for ${n} runs`, n: (k) => min(12, 3 + floor(k / 2)), run: false },
  };
  const FIRST = [['coins', 0], ['jumps', 0], ['dist', 0]];
  const hash = (n, k = 0) => { let t = Math.imul(n | 0, 374761393) + Math.imul(k + 11, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  /** The three missions of set n: [kind, tier]. Carts and geese wait until the player has met them. */
  function setOf(n) {
    if (n === 0) return FIRST;
    const pool = Object.keys(MISSIONS).filter((k) => n > 1 || (k !== 'carts' && k !== 'geese' && k !== 'zone'));
    const out = [];
    for (let i = 0; out.length < 3; i++) { const k = pool[floor(hash(n, i) * pool.length)]; if (!out.some(([x]) => x === k)) out.push([k, n]); }
    return out;
  }
  const reward = (n) => 100 + 40 * min(n, 40);

  // ------------------------------------------------------------------ the save
  const blank = () => ({ best: 0, far: 0, set: 0, done: [false, false, false], prog: { total: 0, runs: 0, best: [0, 0, 0] }, runner: 'hare', scarf: 'red', runners: ['hare'], scarves: ['red'], up: {}, music: true, at: 0 });
  const save = Object.assign(blank(), (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })());
  // Coins are kept per copy of the save (purse.l[copy] = { c: earned, cs: spent, runs }); the balance is the sum over the copies.
  const copyId = () => (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  if (!save.purse?.me) save.purse = { me: copyId(), l: {} };
  const mine = () => (save.purse.l[save.purse.me] ||= { c: 0, cs: 0, runs: 0 });
  mine();
  let coins = 0, runs = 0;
  function tally() { coins = 0; runs = 0; for (const x of Object.values(save.purse.l)) { coins += (x.c || 0) - (x.cs || 0); runs += x.runs || 0; } coins = max(0, coins); }
  tally();

  const SYNC = window.GS?.sync ? GS.sync('hedgerow-run') : null;
  function toSync() {
    const m = { best: floor(save.best), far: floor(save.far), set: save.set }, has = [];
    for (const [k, n] of Object.entries(save.up)) if (n > 0) m['up.' + k] = n;
    for (const r of save.runners) has.push('runner:' + r);
    for (const s of save.scarves) has.push('scarf:' + s);
    save.done.forEach((d, i) => { if (d) has.push(`m:${save.set}:${i}`); });
    return { max: m, has, cnt: save.purse.l, pick: save.at ? { at: save.at, v: { runner: save.runner, scarf: save.scarf } } : undefined };
  }
  /** Takes in the account's merged form. True when anything changed. */
  function fromSync(f) {
    if (!f) return false;
    const was = JSON.stringify(save), mx = f.max || {};
    save.best = max(save.best, mx.best || 0); save.far = max(save.far, mx.far || 0);
    if ((mx.set || 0) > save.set) { save.set = min(mx.set, 10000); save.done = [false, false, false]; save.prog = { total: 0, runs: 0, best: [0, 0, 0] }; }
    for (const u of UPGRADES) save.up[u.id] = min(UP_MAX, max(save.up[u.id] || 0, mx['up.' + u.id] || 0));
    for (const k of f.has || []) {
      const [kind, a, b] = k.split(':');
      if (kind === 'runner' && RUNNERS.some((r) => r.id === a) && !save.runners.includes(a)) save.runners.push(a);
      else if (kind === 'scarf' && SCARVES.some((s) => s.id === a) && !save.scarves.includes(a)) save.scarves.push(a);
      else if (kind === 'm' && +a === save.set && b >= 0 && b < 3) save.done[+b] = true;
    }
    for (const [id, c] of Object.entries(f.cnt || {})) { const x = (save.purse.l[id] ||= {}); for (const [k, n] of Object.entries(c)) x[k] = max(x[k] || 0, n); }
    const p = f.pick;
    if (p && p.at > (save.at || 0)) {
      save.at = p.at;
      if (save.runners.includes(p.v?.runner)) save.runner = p.v.runner;
      if (save.scarves.includes(p.v?.scarf)) save.scarf = p.v.scarf;
    }
    tally(); return JSON.stringify(save) !== was;
  }
  fromSync(SYNC?.get());
  /** Save. chose: the player picked a runner or scarf just now. */
  function keep(chose) {
    if (chose) save.at = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ }
    SYNC?.put(toSync());
  }

  // ------------------------------------------------------------------ the parts game.js uses
  const missions = () => setOf(save.set).map(([kind, k], i) => {
    const M = MISSIONS[kind], target = M.n(k);
    const have = M.run ? save.prog.best[i] || 0 : kind === 'total' ? save.prog.total : save.prog.runs;
    return { i, kind, text: M.text(target), target, have: min(have, target), done: save.done[i], reward: reward(save.set), run: M.run };
  });
  /** How far a run's stats go towards mission i. */
  function measure(kind, st, ending) {
    if (kind === 'total') return save.prog.total + st.coins;
    if (kind === 'runs') return save.prog.runs + (ending ? 1 : 0);
    return st[kind] || 0;
  }
  /** Checks the run so far: marks and pays any mission it finishes. Returns the missions finished just now. */
  function check(st, ending = false) {
    const out = [];
    for (const m of missions()) {
      if (m.done) continue;
      const v = measure(m.kind, st, ending);
      if (m.run) save.prog.best[m.i] = max(save.prog.best[m.i] || 0, v);
      if (v >= m.target) { save.done[m.i] = true; mine().c += m.reward; out.push(m); }
    }
    if (out.length) tally();
    return out;
  }
  /** The run is over: bank its coins, count it, check the missions once more and move to the next set when all three are done. */
  function endRun(st) {
    const finished = check(st, true);
    save.prog.total += st.coins; save.prog.runs += 1;
    const m = mine(); m.c += st.coins; m.runs += 1;
    const newBest = st.score > save.best, newFar = st.dist > save.far;
    save.best = max(save.best, st.score); save.far = max(save.far, floor(st.dist));
    let setDone = false, bonus = 0;
    if (save.done.every(Boolean)) { setDone = true; bonus = 250 + 50 * min(save.set, 40); m.c += bonus; save.set++; save.done = [false, false, false]; save.prog = { total: 0, runs: 0, best: [0, 0, 0] }; }
    tally(); keep();
    return { finished, setDone, bonus, newBest, newFar };
  }
  const upLevel = (id) => min(UP_MAX, save.up[id] || 0);
  const upValue = (id) => { const u = UPGRADES.find((x) => x.id === id); return u.base + u.per * upLevel(id); };
  function spend(n) { if (n > coins) return false; mine().cs += n; tally(); return true; }
  function buy(kind, id) {
    if (kind === 'up') { const l = upLevel(id); if (l >= UP_MAX || !spend(UP_COST[l])) return false; save.up[id] = l + 1; keep(); return true; }
    const list = kind === 'runner' ? RUNNERS : SCARVES, owned = kind === 'runner' ? save.runners : save.scarves, item = list.find((x) => x.id === id);
    if (!item || owned.includes(id) || !spend(item.price)) return false;
    owned.push(id); choose(kind, id); return true;
  }
  function choose(kind, id) { if (kind === 'runner' && save.runners.includes(id)) save.runner = id; if (kind === 'scarf' && save.scarves.includes(id)) save.scarf = id; keep(true); }
  const listeners = [];
  SYNC?.on((f) => { if (fromSync(f)) { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } listeners.forEach((fn) => fn()); } });

  window.Meta = {
    RUNNERS, SCARVES, UPGRADES, UP_COST, UP_MAX, save,
    coins: () => coins, runs: () => runs, mult: () => min(MULT_MAX, 1 + save.set),
    missions, check, endRun, upLevel, upValue, buy, choose, keep,
    owns: (kind, id) => (kind === 'runner' ? save.runners : save.scarves).includes(id),
    scarf: () => SCARVES.find((s) => s.id === save.scarf) || SCARVES[0],
    onSync: (fn) => listeners.push(fn),
  };
})();
