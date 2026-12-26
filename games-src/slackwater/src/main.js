import './ui/style.css';
import BOTTLES from './levels/bottles.json' with { type: 'json' };
import { stamp } from './view/finds.js';
import { Stage } from './view/stage.js';
import { Board } from './view/board.js';
import { Title } from './view/title.js';
import { OUTFITS } from './ui/outfits.js';
import { WORLDS as LOOKS } from './view/palette.js';
import { place } from './view/stone.js';
import { compile, initial, step, topo, won, aim, keyOf, exitOpen, FLOOR, DEATHS, USE, THROW } from './core/rules.js';
import { explore } from './core/solve.js';
import * as audio from './ui/audio.js';
import { LEVELS, WORLDS, box, byId, data, finished, isOpen, save, starsOf } from './ui/save.js';
import { STORY, TIPS, DEATH } from './ui/story.js';
import { LOG } from './ui/log.js';
import { screens } from './ui/screens.js';
import { input } from './ui/input.js';

const site = window.GS; // tells the page around the game what happens (public/shared/gshell.js)
const canvas = document.getElementById('view');
const stage = new Stage(canvas);
const cause = Object.fromEntries(Object.entries(DEATHS).map(([k, v]) => [v, k]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let touch = matchMedia('(pointer: coarse)').matches;

let mode = 'title', title = null, board = null, B = null, L = null, S = null, hist = [], queue = null, settled = true, busy = false, walking = false, helped = false, know = null, armed = false, skipIt = null, tipOn = false, from = 'title', lit = 0;

// ---- progress ---------------------------------------------------------------
const doneCount = () => LEVELS.filter((b) => starsOf(b.id)).length;
const stateOf = (id) => (starsOf(id) === 3 ? 'best' : starsOf(id) ? 'ok' : isOpen(id) ? 'open' : 'shut');
const nextOpen = () => LEVELS.find((b) => !starsOf(b.id)) || LEVELS[LEVELS.length - 1];
const coat = () => { const o = OUTFITS.find((q) => q.id === data.outfit); return o && data.finds.length >= o.need ? o : OUTFITS[0]; };

// ---- building and clearing the stage -------------------------------------------
function tint(key) { const W = LOOKS[key], c = (v) => `rgb(${v.map((x) => Math.round(x * 255)).join(' ')})`; document.documentElement.style.setProperty('--a', c(W.skyTop.map((x) => 0.35 + x * 0.65))); audio.startMusic(key); }
function clear() { board?.dispose(); title?.dispose(); board = title = null; }
function put(id) {
  clear(); B = byId[id]; L = compile(B.src); S = initial(L); hist = []; queue = null; settled = true; walking = helped = armed = false; know = null;
  board = new Board(stage, L, B.key, B.seed, { outfit: coat(), sound: audio.play, find: B.find !== undefined && !data.finds.includes(id) && (BOTTLES[id]?.[0] === stamp(B) ? BOTTLES[id].slice(1) : true) });
  tint(B.key);
}
function putTitle(world) { clear(); title = new Title(stage, coat(), world); tint(world); }
// close the iris, change what is behind it, open it again
async function cut(change, { hold = 0, middle } = {}) {
  busy = true; stage.irisAt(board ? board.hero.group.position : title?.focus); stage.setIris(0, 2.4);
  while (stage.iris.open > 0.004) await wait(16);
  change(); await wait(30);
  if (middle) await middle(); else if (hold) await wait(hold);
  stage.irisAt(null); stage.setIris(1, 1.5); busy = false;
}
const skippable = (ms) => new Promise((r) => { const t = ms ? setTimeout(end, ms) : 0; function end() { clearTimeout(t); skipIt = null; r(); } skipIt = end; });

// ---- screens --------------------------------------------------------------------
const ui = screens(document.getElementById('ui'), WORLDS, {
  begin() { audio.wake(); audio.play('tap'); enter(data.last && byId[data.last] && isOpen(data.last) ? data.last : nextOpen().id); },
  map() { audio.wake(); audio.play('tap'); openMap(B ? B.id : data.last && isOpen(data.last) ? data.last : nextOpen().id); },
  bottles() { audio.wake(); audio.play('tap'); from = mode; mode = 'sheet'; ui.bottles(); ui.only('found'); stage.setPane(-0.29, 0.46); },
  settings() { audio.wake(); audio.play('tap'); if (mode !== 'sheet') from = mode; mode = 'sheet'; ui.settings(); ui.only('settings'); stage.setPane(-0.29, 0.46); },
  back() { audio.play('tap'); back(); },
  play() { audio.play('tap'); enter(B.id); },
  pick(id) { audio.play('tap'); if (id === B?.id && board) return enter(id); shown(id); },
  world(w) { audio.play('tap'); const list = WORLDS[w].boards; shown((list.find((b) => stateOf(b.id) === 'open') || (stateOf(list[0].id) === 'shut' ? null : list[0]))?.id, w); },
  pause, resume() { audio.play('tap'); mode = 'play'; ui.hidePause(); },
  undo, restart, hint, use, throwIt, skip() { skipIt?.(); },
  walk() { startWalk(); },
  coat(id) { data.outfit = id; save(); audio.play('pick'); ui.bottles(); if (from === 'title') cut(() => putTitle(title.world)); else if (board) { const s = S, hs = hist; put(B.id); S = s; hist = hs; board.sync(S, true); } },
  volume(k, v) { data.set[k] = v; save(); audio.wake(); audio.setVolume(k, v); if (k === 'sound') audio.play('tap'); },
  set(k, v) { data.set[k] = v; save(); audio.play('tap'); if (k === 'gfx') quality(); ui.settings(); },
});

function back() {
  if (from === 'pause') { mode = 'play'; stage.setPane(0, 1); ui.only('hud'); hudNow(); pause(); return; }
  if (from === 'map') { from = 'title'; mode = 'map'; ui.only('map'); shown(B.id); return; }
  mode = 'title'; stage.setPane(0, 1);
  if (!title) cut(() => { putTitle(B && doneCount() ? B.key : 'cisterns'); B = null; ui.title(); ui.only('title'); }); else { ui.title(); ui.only('title'); }
}
let showing = 0;
function shown(id, w = byId[id]?.w) {
  ui.map(w, id, stateOf);
  if (!id || (B?.id === id && board)) return;
  const me = ++showing; busy = true;
  setTimeout(() => { if (me === showing && mode === 'map') cut(() => { if (me === showing) put(id); }); else busy = false; }, 90);
}
function openMap(id) { from = 'title'; mode = 'map'; ui.hidePause(); ui.only('map'); stage.setPane(-0.29, 0.46); if (board && B?.id === id && hist.length) { hist = []; S = initial(L); board.sync(S, true); board.revive(); } shown(id); }

// ---- going in and out of boards ---------------------------------------------------
async function enter(id, was) {
  if (busy && !was) return;
  const b = byId[id], first = b.n === 0 && !starsOf(id) && !data.seen['w' + b.w];
  ui.only(); mode = 'cut'; data.last = id; save();
  const ready = board && B?.id === id && !hist.length && !was;
  if (ready && !first) { stage.setPane(0, 1); start(); return; }
  await cut(() => { stage.setPane(0, 1, true); put(id); }, { middle: async () => {
    if (first) { data.seen['w' + b.w] = 1; save(); ui.tale(STORY[b.key], WORLDS[b.w].title, touch); await skippable(0); ui.dark(null); await wait(360); }
    ui.between(b, was); await skippable(was ? 1900 : 1500); ui.dark(null); await wait(120);
  } });
  start();
}
let since = 0;
function start() {
  mode = 'play'; since = Date.now(); site?.level(B.i + 1); stage.zoom = 1.06; stage.zoomTo = 1;
  ui.only('hud'); hudNow();
  const t = TIPS[B.tip]; tipOn = !!t;
  if (t) setTimeout(() => { if (mode === 'play' && tipOn) ui.cap(typeof t === 'string' ? t : touch ? t.touch : t.keys); }, 500);
}
async function finish() {
  const n = hist.length, stars = finished(B.id, n, helped);
  site?.win(stars, { ms: Date.now() - since, ...(!helped && { moves: n }) });
  audio.play('win'); board.hero.play('wave', 0.6);
  stage.zoomTo = 0.93;
  const was = helped ? 'The way is known now.' : n <= B.par ? `${n} moves. There is no shorter way.` : `${n} moves. It can be done in ${B.par}.`;
  mode = 'cut'; ui.only(); await wait(420); stage.zoomTo = 1;
  const next = LEVELS[B.i + 1];
  if (!next) { data.done = true; save(); return ending(); }
  if (next.w !== B.w && starsOf(next.id)) { openMap(next.id); return; }
  enter(next.id, was);
}
async function ending() {
  await cut(() => { clear(); title = new Title(stage, coat(), 'landing', true); tint('landing'); }, { middle: async () => { ui.tale(STORY.end, 'High water', touch); await skippable(0); ui.dark(null); await wait(400); } });
  B = null; mode = 'end';
  const h = Math.floor(data.time / 3600), m = Math.round((data.time % 3600) / 60), best = LEVELS.filter((b) => stateOf(b.id) === 'best').length;
  await wait(7000);
  ui.dark([Object.assign(document.createElement('h2'), { textContent: 'Slackwater' }), Object.assign(document.createElement('p'), { className: 'say', textContent: `${LEVELS.length} boards in ${h ? h + ' h ' : ''}${m} min. ${best} of them by the shortest way, and ${data.finds.length} of ${ui.bottles_total} bottles.` }), Object.assign(document.createElement('div'), { className: 'was', textContent: touch ? 'Tap to go home' : 'Press any key to go home' })], 'over');
  await skippable(0); ui.dark(null); mode = 'title'; ui.title(); ui.only('title');
}

// ---- playing ------------------------------------------------------------------------
const useName = () => { const t = L.nodes[S[L.O.HERO]].act?.type; return t === 'lever' ? 'Pull' : t === 'valve' ? 'Turn' : t === 'bell' ? 'Ring' : null; };
function targets() { if (!S[L.O.ITEM]) return []; const T = topo(L, S), out = []; for (let d = 0; d < 4; d++) { const hit = aim(L, S, T, d); if (hit >= 0) out.push({ a: THROW + d, hit }); } return out; }
function hudNow() {
  ui.hud(B); ui.moves(hist.length);
  const can = !S[L.O.DEAD] && settled, th = can ? targets() : [], name = can ? useName() : null;
  ui.act(name, th.length ? 'Throw' : null);
  if (L.tide) { const left = L.tide - (S[L.O.CLOCK] % L.tide), up = S[L.O.WATER]; ui.pips(left, L.tide, up ? 'High water' : 'Low water'); } else ui.pips(0, 0);
  if (board) { if (can) board.showHelp([...(name ? [{ a: USE }] : []), ...th], S); else board.hideHelp(); }
}
const canAct = () => mode === 'play' && !busy && !S[L.O.DEAD];
function act(a, byWalk = false) {
  if (!canAct()) return;
  if (walking && !byWalk) return stopWalk();
  if (!settled) { queue = a; return; }
  const ev = [], n = step(L, S, a, ev);
  if (!n) { audio.play('no'); return; }
  armed = false; board.hideHelp(); ui.act(null, null); ui.keys([]);
  const before = S; hist.push(S); S = n; settled = false; board.play(ev, before, n);
  ui.moves(hist.length); if (hist.length > 2 || B.tip !== 'swipe') { if (tipOn && hist.length > 2) { tipOn = false; ui.cap(null); } }
  if (!tipOn) ui.cap(null);
}
function turnOver() {
  settled = true;
  if (S[L.O.DEAD]) { queue = null; walking = false; ui.cap(DEATH[cause[S[L.O.DEAD]]] || 'That did not work.', [['Take it back', undo, true], ['Start again', restart]]); hudNow(); return; }
  if (won(L, S)) return finish();
  hudNow();
  if (queue !== null) { const q = queue; queue = null; act(q); } else if (walking) walkOn();
}
function undo() {
  if (mode !== 'play' || busy || !hist.length) return false;
  walking = false; queue = null; armed = false; S = hist.pop(); settled = true; board.sync(S); board.revive(); audio.play('tap'); ui.cap(null); hudNow(); return true;
}
function restart() {
  if (mode !== 'play' || busy || !hist.length) return;
  walking = false; queue = null; hist = []; S = initial(L); settled = true; board.sync(S, true); board.revive(); audio.play('tap'); ui.cap(null); hudNow();
}
function use() { if (!useName()) return false; act(USE); return true; }
function throwIt() { const t = targets(); if (!t.length) return false; if (t.length === 1) act(t[0].a); else { armed = true; ui.cap(touch ? 'Tap the one you mean.' : 'Which one? Click it, or press the arrow towards it.'); } return true; }

// the whole board, worked out once, so hints are exact and instant
function dist(s) { know ||= explore(L, 120000); if (!know) return -1; const i = know.seen.get(keyOf(s)); return i === undefined ? -1 : know.dist[i]; }
function best(s) { const d = dist(s); if (d <= 0) return -1; for (let a = 0; a < 9; a++) { const n = step(L, s, a); if (n && !n[L.O.DEAD] && dist(n) === d - 1) return a; } return -1; }
function hint() {
  if (mode !== 'play' || busy || !settled || walking) return;
  audio.play('hint'); site?.hint?.();
  if (!S[L.O.DEAD]) { const a = best(S); if (a >= 0) { board.hint(a, S); const say = a === USE ? { Pull: 'Pull the lever.', Turn: 'Turn the valve.', Ring: 'Ring the bell.' }[useName()] : a >= THROW ? 'Throw the harpoon.' : null; ui.cap(say, [], 2600); return; } }
  let k = 1; while (k < hist.length && dist(hist[hist.length - k]) < 0) k++;
  ui.cap('There is no way out from here any more.', [[k === 1 ? 'Take back one move' : `Take back ${k} moves`, () => { for (let i = 0; i < k; i++) undo(); }, true], ['Leave it', () => ui.cap(null)]]);
}
function startWalk() { if (mode !== 'play' || busy) return; if (S[L.O.DEAD] || dist(S) < 0) restart(); helped = walking = true; ui.cap('Watch. Touch anything to take over.', [], 3000); if (settled) walkOn(); }
function walkOn() { const a = best(S); if (a < 0) { walking = false; return; } setTimeout(() => { if (walking && settled) act(a, true); }, data.set.fast ? 40 : 170); }
function stopWalk() { walking = false; ui.cap('Over to you.', [], 1500); }
function pause() { if (mode !== 'play' || busy) return; walking = false; audio.play('tap'); mode = 'pause'; from = 'pause'; ui.pause(B); }

// ---- where things are on the screen -------------------------------------------------------
const spot = (n, T) => stage.toScreen(place(L, T, n));
function links() { const T = topo(L, S), n = S[L.O.HERO], h = spot(n, T), out = []; for (let a = 0; a < 4; a++) { const t = T.link[n * 4 + a]; if (t >= 0) { const p = spot(t, T); out.push({ a, x: p[0], y: p[1], dx: p[0] - h[0], dy: p[1] - h[1] }); } } return { h, out, T }; }
const unit = () => { const T = topo(L, S), a = place(L, T, S[L.O.HERO]), b = a.clone(); b.x += 1; const p = stage.toScreen(a), q = stage.toScreen(b); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
function toward(dx, dy) { const l = Math.hypot(dx, dy); let top = 0.62, a = -1; for (const o of links().out) { const c = (o.dx * dx + o.dy * dy) / (Math.hypot(o.dx, o.dy) * l); if (c > top) { top = c; a = o.a; } } return a; }
function pointAt(x, y) {
  const u = unit(), near = (p, r) => Math.hypot(p[0] - x, p[1] - y) < u * r, { h, out, T } = links();
  if (board.find && !board.find.taken && Math.hypot(...stage.toScreen(board.find.at).map((v, i) => v - [x, y][i])) < Math.max(26, u * 0.42)) return { find: true };
  // a creature one step away is walked into, unless the harpoon was asked for
  const beside = out.map((o) => T.link[S[L.O.HERO] * 4 + o.a]);
  for (const t of targets()) if ((armed || !beside.includes(S[L.O.A + t.hit * 3])) && near(stage.toScreen(place(L, T, S[L.O.A + t.hit * 3]).setY(place(L, T, S[L.O.A + t.hit * 3]).y + 0.4)), 0.62)) return { a: t.a };
  let pick = null, d = u * 0.62; for (const o of out) { const q = Math.hypot(o.x - x, o.y - y); if (q < d) { d = q; pick = { a: o.a }; } }
  if (useName()) { const me = Math.min(Math.hypot(h[0] - x, h[1] - y), Math.hypot(h[0] - x, h[1] - u * 0.6 - y)); if (me < Math.min(d, u * 0.6)) return { a: USE }; }
  return pick;
}
function takeFind() {
  board.find.taken = true; board.find.take(); data.finds.push(B.id); save(); audio.play('find'); board.fx.push(board.burst(board.find.at.clone(), [[0.36, 0.86, 0.72], [1, 1, 1]], 12, 0.8));
  const n = data.finds.length, o = OUTFITS.find((q) => q.need === n);
  ui.toast(LOG[B.key].lines[B.find], o ? `Bottle ${n} of ${ui.bottles_total}. New coat: ${o.name}.` : `Bottle ${n} of ${ui.bottles_total}. ${LOG[B.key].by}`, 7000);
}
input(canvas, {
  device(t) { if (t !== touch) { touch = t; } document.body.classList.toggle('touch', touch); },
  hover(x, y) { canvas.style.cursor = mode === 'play' && settled && !S[L.O.DEAD] && pointAt(x, y) ? 'pointer' : ''; },
  swipe(dx, dy) { audio.wake(); if (!canAct()) return; if (walking) return stopWalk(); const a = toward(dx, dy); if (a >= 0) act(a); else if (settled) audio.play('no'); },
  tap(x, y) { audio.wake(); if (skipIt) return skipIt(); if (mode !== 'play' || busy) return; if (walking) return stopWalk(); if (S[L.O.DEAD]) return; const p = pointAt(x, y); if (!p) return; if (p.find) takeFind(); else act(p.a); },
  key(d, repeat) {
    audio.wake(); if (skipIt) { if (!repeat) skipIt(); return true; }
    if (mode !== 'play') return false; if (!canAct()) return true; if (walking) { stopWalk(); return true; }
    if (repeat && !settled) return true;
    if (armed) { const t = targets().find((q) => q.a === THROW + d); if (t) { act(t.a); return true; } armed = false; }
    const m = L.nodes[S[L.O.HERO]].surf; act(m === 1 ? [3, 0, 1, 2][d] : d); return true; // on a right-hand wall, up is up
  },
  command(c) {
    audio.wake(); if (c === 'mute') { const v = data.set.sound || data.set.music ? 0 : 1; for (const k of ['sound', 'music']) { data.set[k] = v; audio.setVolume(k, v); } save(); return true; }
    if (skipIt) { skipIt(); return true; }
    if (c === 'esc') { if (mode === 'play') pause(); else if (mode === 'pause') { mode = 'play'; ui.hidePause(); } else if (mode === 'map' || mode === 'sheet') back(); return true; }
    if (mode !== 'play') return false;
    if (S[L.O.DEAD] && c === 'use') { undo(); return true; }
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    ({ use, throwIt, undo, restart, hint })[c](); return true;
  },
  any() { audio.wake(); skipIt?.(); },
});

// ---- picture quality --------------------------------------------------------------------------
let auto = touch ? 1 : 2, slow = 0, seen = 0;
function quality() { stage.setQuality(data.set.gfx ?? auto); }
function watch(ms) { if (data.set.gfx !== null || document.hidden || busy || ms > 200) return; seen++; if (ms > 24) slow++; if (seen >= 150) { if (slow > 75 && auto > 0) { auto--; quality(); } seen = slow = 0; } }

// ---- the loop ----------------------------------------------------------------------------------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const ms = now - last; last = now; tick(Math.min(0.05, ms / 1000)); stage.render(); watch(ms);
}
function tick(dt) {
  if (mode === 'play' && !document.hidden) data.time += dt;
  const pace = (data.set.fast ? 1.55 : 1.12) * (queue !== null ? 1.5 : 1);
  if (board) { if (mode !== 'pause') board.update(dt * pace); if (!settled && board.idle) turnOver(); }
  title?.update(dt);
  stage.update(dt, board && mode === 'play' ? board.hero.group.position : null);
  lit += dt; if (lit > 0.05) { lit = 0; labels(); }
}
const ARROW = ['\u2191', '\u2192', '\u2193', '\u2190'], WALLKEY = [1, 2, 3, 0];
function labels() { // arrows on the first two boards, for people with a keyboard
  if (mode !== 'play' || touch || !B || B.w || B.n > 1 || !settled || busy || stage.iris.open < 0.99) return ui.keys([]);
  const m = L.nodes[S[L.O.HERO]].surf; ui.keys(links().out.map((o) => [o.x, o.y, ARROW[m === 1 ? WALLKEY[o.a] : o.a]]));
}
addEventListener('resize', () => stage.resize());
document.addEventListener('visibilitychange', () => { audio.hush(document.hidden); if (document.hidden) save(); });
addEventListener('pagehide', save);
box.onAccount(() => { if (mode === 'title') ui.title(); else if (mode === 'map' && B) ui.map(B.w, B.id, stateOf); });

document.body.classList.toggle('touch', touch);
for (const k of ['sound', 'music']) audio.setVolume(k, data.set[k]);
quality(); stage.setIris(0, 99); stage.iris.open = 0;
putTitle(doneCount() ? (byId[data.last]?.key || 'cisterns') : 'cisterns');
ui.title(); ui.only('title'); stage.setIris(1, 1.1);
requestAnimationFrame(frame);

// for tests: play the shortest answer through the real game
if (location.hash === '#dev') window.game = { get mode() { return mode; }, get board() { return board; }, get S() { return S; }, get L() { return L; }, get B() { return B; }, get busy() { return busy; }, get settled() { return settled; }, LEVELS, stage, data, ui, put, act, best, enter, start, tick, won: () => won(L, S), hist: () => hist, set: (s) => { S = s; }, pointAt, toward, ending, step, takeFind, stateOf, finish };
