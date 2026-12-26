/**
 * Checks Pen Fight (public/pen-fight) without a browser: physics, the order of the bot levels, the adaptive bot, the balance of the pens, and
 * the save with its account sync. All parts run side by side, a few at a time.
 *
 *   npm run check:pen-fight                 everything
 *   npm run check:pen-fight -- bots:0       one part: physics, bots:0..2, mirror, adaptive:0..2, pens:0..5, save, speed
 *   npm run check:pen-fight -- pens:0 7     the same with other random numbers. The seed is 1 otherwise, so a run always says the same.
 */
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { makeWorld, flick, settle, step } from '../public/pen-fight/js/physics.js';
import { thinkNow, adapt, LEVEL_SKILL } from '../public/pen-fight/js/ai.js';
import { PENS, penBody, propBody, opponentAt } from '../public/pen-fight/js/data.js';

if (!process.argv[2]) {
  const queue = ['adaptive:2', 'adaptive:1', 'bots:2', 'pens:0', 'pens:1', 'pens:2', 'pens:3', 'pens:4', 'pens:5', 'bots:1', 'mirror', 'adaptive:0', 'bots:0', 'physics', 'save'];
  const run = (part) => new Promise((done) => {
    const p = spawn(process.execPath, ['--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', fileURLToPath(import.meta.url), part]); let out = '';
    p.stdout.on('data', (d) => { out += d; }); p.stderr.on('data', (d) => { out += d; });
    p.on('close', (code) => { process.stdout.write(out); done(code ? 1 : 0); });
  });
  let failed = 0;
  await Promise.all(Array.from({ length: Math.max(1, Math.min(6, availableParallelism() - 2)) }, async () => { while (queue.length) failed += await run(queue.shift()); }));
  failed += await run('speed'); // timing only means something when nothing else is running
  console.log(failed ? `\n${failed} part(s) failed` : '\nPASS  pen-fight');
  process.exit(failed ? 1 : 0);
}
const [part, idx] = process.argv[2].split(':');
/** Repeatable random numbers, for the bots too. */
function seeded(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
Math.random = seeded(Number(process.argv[3]) || 1);
const on = (name) => part === name;
const slice = (list, of) => (idx === undefined ? list : list.filter((_, i) => i % of === +idx));

let failed = 0;
const check = (name, ok, info = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${info}`); };
const nila = PENS[0], look = { capPos: 'tail' };
const at = (pen, id, x, y, a) => penBody(pen, look, { id, x, y, a });

function start(p0 = nila, p1 = nila, mu = 1) {
  const j = () => Math.random() - 0.5;
  return makeWorld([at(p0, 0, 230, 300 + j() * 160, Math.PI / 2 + j() * 1.2), at(p1, 1, 730, 300 + j() * 160, Math.PI / 2 + j() * 1.2)], mu);
}
/** Returns winner index, or -1 for a draw, plus shots taken. */
function round(s0, s1, first, p0, p1) {
  const w = start(p0, p1);
  let turn = first, shots = 0;
  while (shots < 60) {
    if (shots === 12) w.mu = 0.75;
    const s = thinkNow(w, turn, 1 - turn, turn ? s1 : s0);
    flick(w.bodies[turn], s.dir, s.power, s.c);
    settle(w); shots++;
    const [a, b] = w.bodies;
    if (!a.alive || !b.alive) return { win: a.alive ? 0 : b.alive ? 1 : -1, shots };
    turn = 1 - turn;
  }
  return { win: -1, shots };
}
function series(s0, s1, n, p0, p1) {
  let a = 0, b = 0, shots = 0;
  for (let i = 0; i < n; i++) { const r = round(s0, s1, i % 2, p0, p1); if (r.win === 0) a++; if (r.win === 1) b++; shots += r.shots; }
  return { rate: a / (a + b || 1), shots: shots / n, draws: n - a - b };
}

// --- physics
if (on('physics')) {
  const w = makeWorld([at(nila, 0, 100, 300, 0)]);
  flick(w.bodies[0], 0, 1, 0); settle(w);
  check('full flick slides most of the desk but stays finite', w.bodies[0].x > 600 || !w.bodies[0].alive, `x=${w.bodies[0].x.toFixed(0)}`);
  const w2 = makeWorld([at(nila, 0, 300, 300, 0), at(nila, 1, 560, 300, Math.PI / 2)]);
  flick(w2.bodies[0], 0, 0.7, 0); settle(w2);
  check('a hit moves the other pen', w2.bodies[1].x > 580, `x=${w2.bodies[1].x.toFixed(0)}`);
  let bad = 0, sunk = 0;
  for (let i = 0; i < 400; i++) {
    const p = PENS[i % PENS.length], q = PENS[(i * 5 + 1) % PENS.length];
    const w3 = start(p, q, 0.74);
    w3.bodies.push(propBody('eraser', 2, 480, 200, 1), propBody('box', 3, 480, 420, 0));
    const d = Math.atan2(w3.bodies[1].y - w3.bodies[0].y, 500);
    flick(w3.bodies[0], d + (Math.random() - 0.5) * 0.4, 1, Math.random() * 2 - 1);
    let e0 = Infinity;
    for (let k = 0; k < 900; k++) {
      step(w3);
      let e = 0;
      for (const b of w3.bodies) { if (!Number.isFinite(b.x + b.y + b.a + b.vx + b.w)) bad++; e += b.m * (b.vx ** 2 + b.vy ** 2) + b.I * b.w ** 2; }
      if (e > e0 * 1.02 + 50) sunk++;
      e0 = e;
    }
    if (w3.bodies.some((b) => b.alive && (b.vx || b.vy || b.w))) bad++;
  }
  check('400 messy shots: no NaN, all come to rest', bad === 0, `bad=${bad}`);
  check('collisions never create energy', sunk === 0, `violations=${sunk}`);
}

// --- bots
const S = LEVEL_SKILL, N = 120;
if (on('bots')) for (const [hi, lo] of slice([['medium', 'easy'], ['hard', 'medium'], ['elite', 'hard']], 3)) {
  const r = series(S[hi], S[lo], N);
  check(`${hi} beats ${lo}`, r.rate > 0.58, `${(r.rate * 100).toFixed(0)}%  avg flicks ${r.shots.toFixed(1)}  draws ${r.draws}`);
}
if (on('mirror')) for (const k of ['easy', 'medium', 'hard', 'elite']) {
  const r = series(S[k], S[k], 80);
  console.log(`info  ${k} mirror: avg flicks per round ${r.shots.toFixed(1)}, draws ${r.draws}/80`);
}

// --- adaptive settles near a fair fight for players of very different ability
if (on('adaptive')) for (const player of slice([0.15, 0.4, 0.7], 3)) {
  let st = { skill: 0.3 }, wins = 0, n = 0, sum = 0;
  for (let i = 0; i < 260; i++) {
    const r = round(player, st.skill, i % 2);
    if (r.win < 0) continue;
    st = adapt(st, r.win === 0);
    if (i >= 60) { n++; wins += r.win === 0; sum += st.skill; }
  }
  check(`adaptive vs player of skill ${player}`, wins / n > 0.44 && wins / n < 0.68, `player wins ${(wins / n * 100).toFixed(0)}%, bot settled at ${(sum / n).toFixed(2)}`);
}

// --- pens: later ones may be better, none should be hopeless or unbeatable
// (with 100 rounds, chance alone sometimes puts a pen that wins two in three over the limit)
if (on('pens')) for (const p of slice(PENS.slice(1), 6)) {
  const r = series(0.6, 0.6, 300, p, nila);
  check(`pen ${p.id} vs starter`, r.rate > 0.33 && r.rate < 0.75, `${(r.rate * 100).toFixed(0)}%`);
}
if (on('speed')) console.log('info  ladder skill:', [1, 2, 3, 5, 8, 10, 15, 20, 30, 50].map((n) => `${n}:${opponentAt(n).skill.toFixed(2)}`).join(' '));

// --- speed
if (on('speed')) {
  const t = performance.now(); let max = 0;
  for (let i = 0; i < 20; i++) { const q = performance.now(); thinkNow(start(), 0, 1, 1); max = Math.max(max, performance.now() - q); }
  console.log(`info  elite think: avg ${((performance.now() - t) / 20).toFixed(0)} ms, worst ${max.toFixed(0)} ms (spread over many frames in game)`);
}

// --- save: every device is a fresh copy of save.js with its own storage, with the server's own limits and merge rules
if (on('save')) {
  const { sanitizeSave } = await import('../backend/src/lib/game-save.js'), { default: assert } = await import('node:assert/strict');
  const { PATTERNS, TRAILS, DESKS } = await import('../public/pen-fight/js/data.js');
  const KEY = 'pen-fight-v1', J = (x) => JSON.parse(JSON.stringify(x));
  let n = 0, box;
  globalThis.localStorage = { getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v) };
  const open = async (b = new Map()) => {
    box = b;
    const m = await import('../public/pen-fight/js/save.js?' + ++n), bound = (f) => (...a) => { box = b; return f(...a); };
    return { d: m.save, b, store: bound(m.store), absorb: bound(m.absorb), xp: bound(m.addXp), starsFor: m.starsFor, form: () => { box = b; m.store(); return J(m.form()); } };
  };
  const merge = (a, b) => {
    const o = { max: { ...a.max }, has: [...new Set([...a.has, ...b.has])], cnt: { ...a.cnt } };
    for (const [k, v] of Object.entries(b.max)) o.max[k] = Math.max(o.max[k] || 0, v);
    for (const [k, c] of Object.entries(b.cnt)) o.cnt[k] = { ...o.cnt[k], ...c };
    o.pick = !a.pick || (b.pick && b.pick.at > a.pick.at) ? b.pick : a.pick;
    return J(o);
  };
  const t = async (name, fn) => { try { await fn(); check('save: ' + name, true); } catch (e) { check('save: ' + name, false, e.message); } };
  await t('a new device sends nothing that could undo the account', async () => {
    const f = (await open()).form();
    assert.deepEqual([f.max, f.has, f.cnt, f.pick], [{}, [], {}, undefined]);
  });
  await t('two devices add up', async () => {
    const a = await open(), b = await open();
    a.d.coins += 500; a.xp(300); a.d.rung = 6; a.d.pens.push('marker', 'butter'); a.d.coins -= 120; a.d.stats.wins = 5;
    b.d.coins += 90; b.xp(100); b.d.rung = 4; b.d.bestSurvival = 7; b.d.trails.push('chalk'); b.d.stats.wins = 2;
    const coins = a.d.coins + b.d.coins - 60, m = merge(a.form(), b.form()); a.absorb(J(m)); b.absorb(J(m));
    for (const { d } of [a, b]) {
      assert.deepEqual([d.coins, d.rung, d.bestSurvival, d.stats.wins], [coins, 6, 7, 7]);
      assert.ok(d.pens.includes('marker') && d.pens.includes('butter') && d.trails.includes('chalk'));
    }
    assert.deepEqual([a.d.level, a.d.xp], [b.d.level, b.d.xp]);
    a.absorb(J(m)); a.absorb(a.form()); assert.equal(a.d.coins, coins);
    assert.equal((await open(a.b)).d.coins, coins);
  });
  await t('the newest choices win, and only what is owned is used', async () => {
    const a = await open(), b = await open();
    a.d.looks.nila = { body: '#cf2e2e', capPos: 'tip', pattern: 'name' }; a.d.name = 'Asha'; a.d.bestOf = 5; b.absorb(a.form());
    assert.deepEqual([b.d.looks.nila, b.d.name, b.d.bestOf], [{ capPos: 'tip', pattern: 'name', body: '#cf2e2e' }, 'Asha', 5]);
    const c = await open(); c.absorb({ pick: { at: 9, v: { pen: 'principal', trail: 'holi', desk: 'steel', bestOf: 4, 'look.nila': 'x,holi,red;,zz' } } });
    assert.deepEqual([c.d.pen, c.d.trail, c.d.desk, c.d.bestOf, c.d.looks.nila], ['nila', 'blue', 'bench', 3, {}]);
  });
  await t('keeps the stars the site put in the save', async () => {
    const a = await open(); a.store();
    const s = JSON.parse(a.b.get(KEY)); s.stars = { 1: 3, 2: 1 }; a.b.set(KEY, JSON.stringify(s)); a.d.stars[2] = 2; a.store();
    assert.deepEqual(JSON.parse(a.b.get(KEY)).stars, { 1: 3, 2: 2 });
  });
  await t('starts again from a broken save', async () => {
    for (const bad of ['{', 'null', '7', '[]', '{"pens":null,"missions":5,"stats":null,"pen":"x"}']) {
      const a = await open(new Map([[KEY, bad]])); a.store();
      assert.deepEqual([a.d.pen, a.d.missions.length, a.d.coins], ['nila', 3, 60]);
    }
  });
  await t("fits the server's limits with everything won", async () => {
    const a = await open(), { d } = a;
    d.coins = 1e6; a.xp(1e6); d.rung = 900; d.bestSurvival = 80; d.bestStreak = 40;
    for (const [k, list] of [['pens', PENS], ['patterns', PATTERNS], ['trails', TRAILS], ['desks', DESKS]]) d[k] = list.map((x) => x.id);
    for (const p of PENS) d.looks[p.id] = { body: '#123456', cap: '#654321', capPos: 'tail', pattern: 'tiranga' };
    const f = a.form(); assert.deepEqual(sanitizeSave(J(f)), { ...f, has: f.has.toSorted() });
    assert.ok(Object.values(f.pick.v).every((v) => typeof v === 'number' || v.length <= 48));
  });
  await t('one star for a win, up to three', async () => { const { starsFor } = await open(); assert.deepEqual([starsFor(1, 9), starsFor(0, 9), starsFor(1, 7), starsFor(0, 7)], [1, 2, 2, 3]); });
  await t('every fifth rung to 25 has a pen to win, and rungs never change', async () => {
    assert.deepEqual(PENS.filter((p) => p.rung).map((p) => [p.rung, opponentAt(p.rung).pen]), PENS.filter((p) => p.rung).map((p) => [p.rung, p.id]));
    for (let i = 1; i <= 50; i++) assert.deepEqual(opponentAt(i), opponentAt(i));
  });
}
process.exit(failed ? 1 : 0);
