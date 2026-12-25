// Match flow, controls and screens.
import { BOARDS, LEVELS, boardById, orient } from './boards.js';
import { Match, makeTerrain, randomFleet, fits } from './engine.js';
import { unpack } from './pack.js';
import { think, adaptiveSkill, adaptAfter, skillName } from './brain.js';
import { Scene } from './scene.js';
import { THEMES } from './themes.js';
import { thumb } from './art.js';
import { sfx, wake, setSound } from './audio.js';
import { box, save, keep, won as keepWin, starsFor, starsOn } from './save.js';
import { $, icon, shipIcon, pattern, sheet, closeSheet, say } from './ui.js';
import { clamp } from './util.js';

const GS = window.GS; // the site around the game

const scene = new Scene($('view'));
let screen = 'home', board = boardById(save.board), terrain, game = null, lay = null;
const upright = matchMedia('((max-width:820px) and (orientation:portrait)) or (max-width:640px)');
const pause = ms => new Promise(r => setTimeout(r, ms / scene.speed));
const pace = () => { scene.speed = save.fast ? 1.8 : 1; };
setSound(save.sound);

function show(name) { screen = name; for (const s of ['home', 'place', 'battle']) $(s).hidden = s !== name; $('say').className = ''; }
function dress() {
  const T = THEMES[board.id], root = document.documentElement;
  for (const [k, v] of Object.entries(T.css)) root.style.setProperty('--' + k, v);
  root.style.setProperty('--hurt', T.marks.plate);
  root.style.setProperty('--head', T.font ? `${T.font},"Comic Sans MS",cursive` : '"Big Shoulders Stencil","Arial Narrow",Impact,sans-serif');
  root.style.colorScheme = T.mode; document.body.className = `${T.mode} ${T.font ? 'hand' : ''}`;
  document.querySelector('meta[name=theme-color]').content = T.css.bg;
}

/* ---------- home ---------- */

function home() { game = null; lay = null; closeSheet(); show('home'); choose(board, true); tiles(); }
function choose(b, first) {
  board = b; keep({ board: b.id }); dress();
  terrain = makeTerrain(b); scene.setBoard(b, terrain);
  scene.setView(0, { places: randomFleet(b, terrain, Math.random, 1), show: true }); scene.setSlots($('slotHome'), null);
  $('bName').textContent = b.name; $('bTwist').textContent = b.twist; $('bText').textContent = b.text;
  $('bFacts').innerHTML = `<span class="size">${b.w} × ${b.h}</span><span class="kit">${Object.values(b.arms).map(a => `<span title="${a.name}">${pattern(a.id)}</span>`).join('')}</span><span class="fleet">${b.fleet.map(d => shipIcon(d, 8)).join('')}</span>`;
  for (const t of $('tiles').children) t.setAttribute('aria-current', t.dataset.board === b.id);
  if (!first) { sfx.lift(); $('tiles').querySelector('[aria-current=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  options();
}
function tiles() {
  $('tiles').innerHTML = BOARDS.map(b => {
    const n = starsOn(b), elite = save.beat.includes(`${b.id}-elite`);
    return `<button data-board="${b.id}" aria-current="${b === board}"><canvas></canvas><span>${b.name}</span>${n ? `<i aria-label="${n} of 3 stars">${stars(n)}${elite ? ' Elite' : ''}</i>` : ''}</button>`;
  }).join('');
  requestAnimationFrame(() => { [...$('tiles').children].forEach((t, i) => thumb(t.firstChild, BOARDS[i], Math.min(2, devicePixelRatio || 1))); $('tiles').querySelector('[aria-current=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); });
}
const stars = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function options() {
  if (!net && save.mode === 'net') save.mode = 'bot';
  $('modes').innerHTML = [['bot', net ? 'Bot' : 'Against the bot'], ['duo', 'Two players'], ...(net ? [['net', 'Friends online']] : [])].map(([k, t]) => `<button role="radio" data-mode="${k}" aria-checked="${save.mode === k}">${t}</button>`).join('');
  $('levels').innerHTML = LEVELS.map(l => `<button role="radio" data-level="${l.id}" aria-checked="${save.level === l.id}">${l.name}</button>`).join('');
  const duo = save.mode === 'duo', far = save.mode === 'net'; $('levels').hidden = duo || far;
  const l = LEVELS.find(l => l.id === save.level);
  $('levelText').textContent = far ? 'You and a friend, each on your own device. Send them a link.' : duo ? 'Take turns on this device. The screen hides between turns.' : (l.id === 'adaptive' ? `${l.text} Now at ${skillName(save.adapt)}. ` : `${l.text} `) + stars(starsFor(l.skill ?? save.adapt));
}

/* ---------- laying out the fleet ---------- */

const HINT = 'Drag a ship to move it. Tap it to turn it.';
function setup(player = 0, keepMap = false, far = false) {
  const mode = far ? 'net' : save.mode;
  if (!keepMap) terrain = makeTerrain(board);
  lay = { player, far, places: randomFleet(board, terrain, Math.random, 1), pick: 0, drag: null, fleets: player ? lay.fleets : [] };
  scene.setBoard(board, terrain); scene.setView(0, { places: lay.places, show: true }); scene.setSlots($('slotPlace'), null); scene.views[0].pick = 0;
  show('place');
  $('pTitle').textContent = mode === 'duo' ? `Player ${player + 1}, place your fleet` : 'Place your fleet';
  $('pHint').textContent = HINT;
  $('readyBtn').textContent = far ? 'Ready' : mode === 'duo' && !player ? 'Done' : 'Start battle';
  for (const b of $('place').querySelectorAll('aside button')) b.disabled = false;
  $('newmap').hidden = far || player > 0 || !(board.rocks || board.ice);
  list();
}
function list() { $('pShips').innerHTML = board.fleet.map((d, k) => `<button data-pick="${k}" aria-pressed="${lay.pick === k}">${d.name}${shipIcon(d, 9)}</button>`).join(''); }
function pickShip(k) { if (lay.pick !== k) { lay.pick = k; list(); } scene.views[0].pick = k; }
// Turn or mirror a ship, nudging it to the closest place it fits.
function twist(k, turn, mirror, about) {
  const old = lay.places[k], def = board.fleet[k], size = p => orient(def.shape, p.rot, p.flip);
  for (let n = turn ? 1 : 0; n < (turn ? 4 : 1); n++) {
    const p = { ...old, rot: (old.rot + n) % 4, flip: mirror ? !old.flip : old.flip };
    const span = q => { const s = size(q); return [Math.max(...s.map(v => v[0])), Math.max(...s.map(v => v[1]))]; }, [aw, ah] = span(old), [bw, bh] = span(p);
    const bx = about ? about.x - Math.round(bw / 2) : old.x + Math.round((aw - bw) / 2), by = about ? about.y - Math.round(bh / 2) : old.y + Math.round((ah - bh) / 2);
    const near = []; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) near.push([x, y]);
    near.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    for (const [x, y] of near) {
      const q = { ...p, x: bx + x, y: by + y }, all = lay.places.slice(); all[k] = q;
      if (fits(board, terrain, all, k)) { lay.places[k] = q; sfx.drop(); return true; }
    }
  }
  sfx.no(); say('No room to turn here', 'quiet', 900, $('slotPlace')); return false;
}
function shipAt(x, y) { return lay.places.findIndex((p, k) => orient(board.fleet[k].shape, p.rot, p.flip).some(([a, b]) => a + p.x === x && b + p.y === y)); }
function grab(at) {
  if (lay.sent) return;
  const k = shipAt(at.x, at.y); if (k < 0) return;
  pickShip(k); const p = lay.places[k];
  lay.drag = { k, ox: at.fx - p.x, oy: at.fy - p.y, from: at, moved: false }; sfx.lift();
}
function haul(px, py) {
  const d = lay.drag, r = scene.views[0].rect, fx = (px - r.x) / r.c, fy = (py - r.y) / r.c;
  if (!d.moved && Math.hypot(fx - d.from.fx, fy - d.from.fy) * r.c < 7) return;
  d.moved = true;
  const p = lay.places[d.k], x = fx - d.ox, y = fy - d.oy, all = lay.places.slice(), spot = { ...p, x: Math.round(x), y: Math.round(y) };
  all[d.k] = spot;
  scene.views[0].drag = { k: d.k, x, y, rot: p.rot, flip: p.flip, sx: spot.x, sy: spot.y, ok: fits(board, terrain, all, d.k) };
}
function letGo(cancel) {
  const d = lay.drag, v = scene.views[0].drag; lay.drag = null; scene.views[0].drag = null;
  if (cancel) return;
  if (!d.moved) twist(d.k, true, false, d.from);
  else if (v?.ok) { lay.places[d.k] = { ...lay.places[d.k], x: v.sx, y: v.sy }; sfx.drop(); } else sfx.no();
}
function readyUp() {
  if (lay.far) { lay.sent = true; waitForFriend(); return net.act({ fleet: lay.places }); }
  lay.fleets[lay.player] = lay.places;
  if (save.mode === 'duo' && lay.player === 0) {
    scene.clear();
    return cover('Pass to Player 2', 'Your fleet is hidden. Player 2 places their ships next.', () => setup(1, true));
  }
  if (save.mode === 'bot') lay.fleets[1] = randomFleet(board, terrain, Math.random, save.level === 'easy' ? 0 : .85);
  begin(lay.fleets);
}

/* ---------- battle ---------- */

let serial = 0, opener = 1;
const duo = () => game.mode === 'duo';
const foe = () => 1 - game.viewer;
const far = () => game.mode === 'net';
const human = () => duo() || game.m.turn === game.viewer;
const nameOf = p => duo() ? `Player ${p + 1}` : p === game.viewer ? 'You' : far() ? names[p] : 'The bot';

function begin(fleets) {
  opener = 1 - opener; // the first shot changes hands each match
  const m = new Match(board, terrain, fleets, Math.random, opener);
  GS?.level(save.mode === 'duo' ? 0 : BOARDS.indexOf(board) + 1);
  game = { id: ++serial, m, mode: save.mode, level: save.level, skill: LEVELS.find(l => l.id === save.level).skill ?? save.adapt, viewer: duoFirst(), busy: true, wid: 'cannon', dir: 0, aim: null, peak: 0, over: false };
  lay = null; scene.setBoard(board, terrain); pace();
  const start = () => { look(); show('battle'); layout(); turnStart(); };
  if (duo()) { scene.clear(); show('battle'); cover(`${nameOf(m.turn)} goes first`, 'Hand the device over, then tap when only they can see it.', start); } else start();
  function duoFirst() { return save.mode === 'duo' ? m.turn : 0; }
}
// Show the boards as one player sees them.
function look() { for (const k of [0, 1]) scene.setView(k, { sea: game.m.seas[k], show: k === game.viewer || game.over }); }
// Upright phones have one big board: whichever is being shot at.
function layout() {
  if (!game) return;
  const target = game.over ? foe() : 1 - game.m.turn, swap = upright.matches && target === game.viewer, [a, b] = [$('slotA'), $('slotB')];
  const main = swap ? game.viewer : foe(), slots = []; slots[main] = a; slots[1 - main] = b; scene.setSlots(...slots);
  scene.active = game.over ? -1 : target;
  $('capA').innerHTML = caption(main); $('capB').innerHTML = caption(1 - main);
}
function caption(k) {
  const mine = k === game.viewer, sea = game.m.seas[k], open = mine || game.over || !board.rules.silent;
  return `<b>${mine ? 'Your fleet' : duo() || far() ? `${nameOf(k)}’s fleet` : 'Enemy fleet'}</b><span class="fleet">${sea.ships.map(s => shipIcon(s.def, 7, mine && !s.sunk ? s.cells.length - s.left : 0, open && s.sunk ? 'gone' : '')).join('')}</span>`;
}
function header(note) {
  const { m } = game, r = board.rules;
  $('who').textContent = game.over ? 'Battle over' : !duo() && m.turn === game.viewer ? 'Your turn' : duo() || far() ? `${nameOf(m.turn)}’s turn` : 'Bot’s turn';
  if (note !== undefined) $('note').textContent = note;
  $('pips').innerHTML = game.over ? '' : r.salvo ? `<em>${m.shotsLeft} ${m.shotsLeft === 1 ? 'shot' : 'shots'} left</em>` : r.erupt ? `<em>${m.eruptIn === 1 ? 'Eruption after this round' : `Eruption in ${m.eruptIn} rounds`}</em>` : '';
}
function arms() {
  const { m } = game, p = game.viewer, list = Object.values(board.arms), mine = m.turn === p && human() && !game.over;
  if (!m.ready(p, game.wid)) game.wid = 'cannon';
  $('arms').classList.toggle('solo', list.length === 1);
  $('arms').innerHTML = list.map(a => {
    const s = m.arms[p][a.id], left = s.cd !== undefined ? s.cd ? `<em>${Math.min(s.cd, a.cd)}</em>` : '' : s.n === Infinity ? '' : `<em>${s.n}</em>`;
    return `<button role="radio" data-arm="${a.id}" aria-checked="${game.wid === a.id}" ${m.ready(p, a.id) ? '' : 'disabled'} title="${a.text}">${pattern(a.id)}<span>${a.name}</span>${left}</button>`;
  }).join('');
  const W = board.arms[game.wid];
  $('armText').textContent = !mine ? '' : W.cd ? `${W.text} Ready again after ${W.cd} turns.` : W.text;
  $('turnBtn').hidden = !W.dirs; triggers(); aimAt();
}
// One tap or click fires, so the Fire button is only there for players who want to aim first. Turn shows which way a shot runs.
function triggers() {
  const f = $('fireBtn'), n = board.arms[game.wid].dirs;
  f.hidden = !save.confirm && f.dataset.do === 'fire';
  if (n) $('turnBtn').textContent = `Turn ${(n === 2 ? '↔↕' : '→↓←↑')[game.dir]}`;
}
function aimAt(x, y) {
  if (!game) return;
  const { m } = game;
  if (x !== undefined) game.aim = { x, y };
  const mine = human() && !game.busy && !game.over;
  if (!mine || !game.aim) { if (mine || !game.botAim) scene.aim = null; $('fireBtn').disabled = true; return; }
  const ok = m.seas[foe()].canAim(game.wid, game.aim.x, game.aim.y, game.dir);
  scene.aim = { k: foe(), wid: game.wid, dir: game.dir, ...game.aim, ok }; $('fireBtn').disabled = !ok;
}
function arm(id) { if (!game?.m.ready(game.viewer, id)) return; game.wid = id; const n = board.arms[id].dirs || 1; if (game.dir >= n) game.dir %= n; sfx.tap(); arms(); }
function turnAim() { const n = board.arms[game.wid].dirs; if (!n) return; game.dir = (game.dir + 1) % n; sfx.tap(); triggers(); aimAt(); }

async function fire() {
  if (!game || game.busy || game.over || !human() || !game.aim) return;
  const { x, y } = game.aim, W = board.arms[game.wid];
  if (!game.m.seas[foe()].canAim(game.wid, x, y, game.dir)) { sfx.no(); say('Nothing new to hit there', 'quiet', 900, $('slotA')); return; }
  if (far()) { // the server fires, and step() shows it
    game.busy = true; scene.aim = { k: foe(), wid: game.wid, x, y, dir: W.dirs ? game.dir : 0, ok: true, locked: true }; $('fireBtn').disabled = true;
    return net.act({ wid: game.wid, x, y, dir: W.dirs ? game.dir : 0 });
  }
  const out = game.m.shoot(game.wid, x, y, W.dirs ? game.dir : 0);
  if (!out) return;
  game.wid = 'cannon'; // back to the plain gun, so a special is never spent by accident
  await play(out);
}
async function play(out) {
  const g = game, live = () => game === g, slot = $('slotA');
  g.busy = true; g.botAim = false; scene.aim = null; $('fireBtn').disabled = true;
  await scene.playShot(out.p, out.shot); if (!live()) return;
  const [text, cls] = report(out), big = cls === 'good';
  say(text, cls, big ? 1500 : 1100, slot); header(text); caps(); arms();
  await pause(big ? 1150 : duo() ? 1000 : 620); if (!live()) return;
  let turned = false;
  for (const s of out.then) {
    if (s.t === 'win') return finish(s.p);
    if (s.t === 'again') { say(out.p === g.viewer ? 'Go again' : `${nameOf(out.p)} goes again`, 'quiet', 900, slot); await pause(500); }
    if (s.t === 'mined') { await pause(300); say(`A mine! ${out.p === g.viewer ? 'You lose your' : `${nameOf(out.p)} loses the`} next turn`, '', 1700, slot); await pause(1500); }
    if (s.t === 'skip') { say(`${s.p === g.viewer && !duo() ? 'You sit' : `${nameOf(s.p)} sits`} this turn out`, 'quiet', 1300, slot); await pause(1200); }
    if (s.t === 'erupt') { say('The volcano erupts!', 'good', 1500, slot); await scene.playErupt(s.hits); const n = s.hits.filter(h => h.t === 'hit'); if (live() && n.length) { say(blast(n), 'quiet', 1600, slot); caps(); await pause(1300); } }
    if (s.t === 'turn') turned = true;
    if (!live()) return;
  }
  if (turned && duo() && g.m.turn !== g.viewer) {
    await pause(350); if (!live()) return;
    const next = g.m.turn; scene.clear(); scene.aim = null; g.viewer = next; g.aim = null; g.wid = 'cannon';
    return cover(`Pass to Player ${next + 1}`, text, () => { look(); layout(); turnStart(); });
  }
  turnStart();
}
const caps = () => layout();
function blast(hits) {
  const a = hits.filter(h => h.sea === game.viewer).length, b = hits.length - a;
  return a && b ? 'Lava hit both fleets' : a ? 'Lava hit your fleet' : 'Lava hit the enemy fleet';
}
function report({ p, shot }) {
  const me = p === game.viewer, W = board.arms[shot.wid], sea = game.m.seas[1 - p], ev = shot.events, hits = ev.filter(e => e.t === 'hit');
  if (W.kind === 'scan') {
    if (W.count) { const n = shot.scan.count; return [me ? `${n || 'No'} ship ${n === 1 ? 'square' : 'squares'} in that ${W.area === 'line' ? (shot.dir % 2 ? 'column' : 'row') : 'block'}` : `${nameOf(p)} used ${W.name}`, 'quiet']; }
    const n = shot.scan.cells.filter(i => sea.seen[i] === 2).length; return [me ? `${W.name}: ${n ? `${n} ship ${n === 1 ? 'square' : 'squares'} spotted` : 'nothing there'}` : `${nameOf(p)} used ${W.name}`, 'quiet'];
  }
  const sunk = !me || !board.rules.silent ? ev.filter(e => e.sunk !== undefined).map(e => sea.ships[e.sunk].def) : [];
  if (sunk.length) {
    if (sunk.every(d => d.decoy)) return [me ? 'Quack! That was the rubber duck' : 'Your rubber duck fooled them', 'good'];
    const names = sunk.filter(d => !d.decoy).map(d => d.name);
    return [`${me ? 'You' : nameOf(p)} sank ${names.map(n => (me ? 'the ' : 'your ') + n).join(' and ')}`, 'good'];
  }
  if (hits.length) return [hits.length > 1 ? `${hits.length} hits!` : 'Hit!', 'good'];
  if (ev.some(e => e.t === 'mine')) return ['Boom', ''];
  if (ev.length && ev.every(e => e.t === 'crack')) return ['The ice cracks', 'quiet'];
  if (W.seeks) return ['Nothing in range', 'quiet'];
  return [ev.length > 1 ? 'All missed' : 'Miss', 'quiet'];
}
async function turnStart() {
  const g = game, { m } = g; g.busy = m.turn !== g.viewer;
  layout(); header(m.turn === g.viewer ? (save.confirm ? 'Pick a square, then fire' : 'Pick a square to fire at') : 'Taking aim');
  if (g.busy && upright.matches) await pause(420);
  arms();
  if (g.busy) return far() ? undefined : bot(g);
  sfx.turn(); aimAt();
}
async function bot(g) {
  const { m } = g, level = LEVELS.find(l => l.id === g.level), sea = m.seas[0];
  await pause(450); if (game !== g) return;
  const skill = level.skill ?? adaptiveSkill(save.adapt, m.seas[1].health, sea.health);
  const ready = Object.keys(board.arms).filter(k => k !== 'cannon' && m.ready(1, k));
  const s = think(sea, sea.view(), ready, skill);
  g.botAim = true; scene.aim = { k: 0, ...s, ok: true, locked: true };
  if (s.wid !== 'cannon') header(`Using ${board.arms[s.wid].name}`);
  await pause(s.wid === 'cannon' ? 480 : 900); if (game !== g) return;
  play(m.shoot(s.wid, s.x, s.y, s.dir));
}
async function finish(p) {
  const g = game, { m } = g, won = duo() || p === g.viewer; g.over = true; g.busy = true; scene.aim = null;
  for (const v of scene.views) v.show = true;
  header('The whole sea is revealed'); layout(); $('fireBtn').disabled = true;
  await pause(500); won ? sfx.win() : sfx.lose(); await pause(1300); if (game !== g) return;
  let extra = '';
  if (g.mode === 'bot') {
    if (won) { const n = keepWin(board, g.level, g.skill); extra = `<p class="won">${stars(n)}</p>`; GS?.win(n, { moves: m.stats[0].shots }); } else GS?.fail('sunk');
    if (g.level === 'adaptive') { const was = save.adapt, now = adaptAfter(was, won, m.seas[p].health); keep({ adapt: now }); extra += `<p>${won ? 'The bot steps up' : 'The bot eases off'}: next time it plays at ${skillName(now)}, ${Math.round(now * 100)} out of 100.</p>`; }
  }
  const [a, b] = far() && g.viewer ? [m.stats[1], m.stats[0]] : m.stats, acc = s => s.shots ? Math.round(100 * s.hits / s.shots) + '%' : '0%', left = m.seas[p].afloat;
  sheet(`<h3>${duo() ? `Player ${p + 1} wins` : won ? 'You won' : far() ? `${nameOf(p)} won` : 'Your fleet is gone'}</h3>
    <p>${duo() || won ? `${left} ${left === 1 ? 'ship' : 'ships'} still afloat on ${board.name}.` : `${nameOf(p)} had ${left} ${left === 1 ? 'ship' : 'ships'} left.`}</p>${extra}
    <div class="stats"><span></span><span class="h">${duo() ? 'Player 1' : 'You'}</span><span class="h">${duo() ? 'Player 2' : far() ? nameOf(foe()) : 'Bot'}</span>
    <span>Shots fired</span><b>${a.shots}</b><b>${b.shots}</b><span>Shots that hit</span><b>${acc(a)}</b><b>${acc(b)}</b><span>Ships sunk</span><b>${a.sunk}</b><b>${b.sunk}</b></div>
    <button class="go" data-do="${far() ? 'room' : 'again'}">Play again</button><div class="row"><button data-do="peek">See the boards</button>${far() ? '<button data-do="leave">Leave</button>' : '<button data-do="home">Change board</button>'}</div>`);
}
function cover(title, text, then) { coverNext = then; sheet(`<h3>${title}</h3><p>${text}</p><button class="go" data-do="uncover">Ready</button>`, { solid: true }); }
let coverNext = null;

/* ---------- with a friend online ---------- */

// The server has both fleets and fires every shot. This page is told what it may know: the seas after each step.
let names = ['', ''];
const BOAT = '<path d="M7 19h20l-3 6H10z"/><path d="M16 17V8l8 9zM14 17h-5l5-6z"/>';
const net = window.Online?.game({
  slug: 'blind-salvo', title: 'Blind Salvo',
  options: [{ key: 'board', label: 'Board', values: BOARDS.map(b => [b.id, `${b.name}, ${b.w} × ${b.h}`]) }],
  preset: () => ({ board: save.board }),
  face: i => `<svg viewBox="0 0 34 34"><circle cx="17" cy="17" r="16" fill="var(${i ? '--ink' : '--accent'})"/><g fill="var(--panel)">${BOAT}</g></svg>`,
  async start({ me, chairs, state, fresh }) {
    names = chairs.map(c => c.name); press = null; coverNext = null; game = null; lay = null;
    closeSheet(); scene.aim = null;
    board = boardById(state.board); terrain = state.terrain; dress(); GS?.level(0);
    if (state.match) return battle(me, state.match);
    setup(0, true, true);
    lay.ready = state.placed[1 - me]; lay.friend = names[1 - me];
    if (state.fleets[me]) { lay.places = scene.views[0].places = state.fleets[me]; lay.sent = true; }
    waitForFriend();
    if (fresh && !save.met) { keep({ met: true }); help(); }
  },
  async step(s, { me }) {
    if (s.battle) { closeSheet(); return battle(me, s.match, true); }
    if (s.placed !== undefined) { if (s.placed === me) lay.sent = true; else lay.ready = true; return waitForFriend(); }
    const g = game, { p, shot } = s;
    if (p !== g.viewer) { // show where they aim, as the bot does
      g.botAim = true; scene.aim = { k: g.viewer, wid: shot.wid, x: shot.x, y: shot.y, dir: shot.dir, ok: true, locked: true };
      if (shot.wid !== 'cannon') header(`Using ${board.arms[shot.wid].name}`);
      await pause(480); if (game !== g) return;
    }
    const now = unpack(s.match, board, terrain), seas = g.m.seas;
    seas.forEach((sea, k) => Object.assign(sea, now.seas[k]));
    Object.assign(g.m, now, { seas });
    if (p === g.viewer) g.wid = 'cannon';
    await play(s);
  },
  ask(match) {
    if (game) { game.busy = false; arms(); return; }
    // The other one was ready a moment earlier, so this fleet has to be sent again.
    if (lay.sent) return void net.act({ fleet: lay.places });
    // When the time is up, the fleet goes out as it lies.
    const mine = lay; clearTimeout(timeUp);
    timeUp = setTimeout(() => { if (lay === mine && !lay.sent) { if (lay.drag) letGo(true); readyUp(); } }, Math.max(0, match.until - performance.now() - 1500));
  },
  seats({ chairs }) { names = chairs.map(c => c.name); },
  end: () => { if (game && !game.over) finish(game.m.winner); },
  home: () => { board = boardById(save.board); home(); },
});
let timeUp;
function waitForFriend() {
  $('pHint').textContent = lay.sent ? `Waiting for ${lay.friend} to place their fleet` : lay.ready ? `${lay.friend} is ready. ${HINT}` : HINT;
  if (lay.sent) for (const b of $('place').querySelectorAll('aside button')) b.disabled = true;
}
async function battle(me, data, opening) {
  const g = game = { id: ++serial, m: unpack(data, board, terrain), mode: 'net', viewer: me, busy: true, wid: 'cannon', dir: 0, aim: null, over: false };
  lay = null; scene.setBoard(board, terrain); pace(); look(); show('battle');
  $('fireBtn').textContent = 'Fire'; $('fireBtn').dataset.do = 'fire';
  if (opening) { layout(); header(''); arms(); say(g.m.turn === me ? 'You go first' : `${nameOf(g.m.turn)} goes first`, 'quiet', 1200, $('slotA')); await pause(1200); if (game !== g) return; }
  if (g.m.winner < 0) turnStart();
}

/* ---------- sheets ---------- */

function help() {
  sheet(`<h3>${board.name}</h3><p>Both fleets are hidden. Take turns firing at the other side’s grid, and sink every ship before yours are gone. Hit a ship and you fire again, until you miss.</p>
    <p><b>${board.twist}.</b> ${board.text}</p>
    <div class="key"><span><i></i>Hit</span><span><i class="m"></i>Miss</span></div>
    <ul>${Object.values(board.arms).map(a => `<li>${pattern(a.id)}<span><b>${a.name}</b>${a.n ? `, ${a.n} per match` : a.cd ? `, recharges in ${a.cd} turns` : ''}. ${a.text}</span></li>`).join('')}</ul>
    <p>${matchMedia('(pointer:coarse)').matches ? (save.confirm ? 'Tap a square to aim. Tap it again, or press Fire, to shoot.' : 'Pick a weapon and tap a square to fire. Keep your finger down to see what it will hit, and slide off the board to cancel.') : 'Click a square to fire. Or use the arrow keys and Enter, number keys for weapons, R to turn.'}</p>
    <button class="go" data-do="close">Got it</button>`);
}
function menu() {
  const friend = !!net?.match;
  sheet(`<h3>${friend ? 'Menu' : 'Paused'}</h3><label>Sound<input type="checkbox" id="optSound" ${save.sound ? 'checked' : ''}></label><label>Aim first, then press Fire<input type="checkbox" id="optConfirm" ${save.confirm ? 'checked' : ''}></label><label>Faster battles<input type="checkbox" id="optFast" ${save.fast ? 'checked' : ''}></label>
    <button class="go" data-do="close">Keep playing</button><div class="row"><button data-do="help">Rules and weapons</button><button data-do="home">${friend ? 'Room' : 'Leave match'}</button></div>`);
}
function soundIcon() { document.querySelector('[data-do=sound]').innerHTML = icon(save.sound ? 'sound' : 'mute'); }

/* ---------- controls ---------- */

const doIt = {
  play: () => { if (save.mode === 'net') return net.open(); setup(0); if (!save.met) { keep({ met: true }); help(); } },
  help, menu, fire, close: () => closeSheet(), peek: () => { closeSheet(); $('fireBtn').hidden = $('fireBtn').disabled = false; $('fireBtn').textContent = 'Again'; $('fireBtn').dataset.do = net?.match ? 'room' : 'again'; },
  // With a friend on the other side, the way out leads through the room.
  home: () => { if (net?.match) doIt.room(); else home(); },
  room: () => { closeSheet(); net.open(); }, leave: () => { closeSheet(); net.leave(); },
  sound: () => { keep({ sound: !save.sound }); setSound(save.sound); soundIcon(); sfx.tap(); },
  again: () => { closeSheet(); game = null; setup(0); },
  uncover: () => { const f = coverNext; coverNext = null; closeSheet(); f?.(); },
  turn: () => twist(lay.pick, true, false), flip: () => twist(lay.pick, false, true), aimturn: turnAim,
  shuffle: () => { lay.places = randomFleet(board, terrain, Math.random, 1); scene.views[0].places = lay.places; sfx.drop(); },
  newmap: () => { setup(0); sfx.drop(); }, ready: readyUp,
};
addEventListener('click', e => {
  wake();
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.do) { if (d.do !== 'fire') { $('fireBtn').textContent = 'Fire'; $('fireBtn').dataset.do = 'fire'; sfx.tap(); } doIt[d.do](); }
  else if (d.board) choose(boardById(d.board));
  else if (d.mode) { keep({ mode: d.mode }); options(); sfx.tap(); }
  else if (d.level) { keep({ level: d.level }); options(); sfx.tap(); }
  else if (d.pick) pickShip(+d.pick);
  else if (d.arm) arm(d.arm);
});
addEventListener('change', e => {
  if (e.target.id === 'optSound') { keep({ sound: e.target.checked }); setSound(save.sound); soundIcon(); }
  if (e.target.id === 'optConfirm') { keep({ confirm: e.target.checked }); if (game) triggers(); }
  if (e.target.id === 'optFast') { keep({ fast: e.target.checked }); pace(); }
});
const view = $('view');
let press = null;
view.addEventListener('pointerdown', e => {
  wake(); if (e.button) return;
  const at = scene.locate(e.clientX, e.clientY); if (!at) return;
  view.setPointerCapture(e.pointerId);
  if (screen === 'place') return grab(at);
  if (screen !== 'battle' || at.k !== foe() || !human() || game.busy) return;
  press = { x: at.x, y: at.y, same: game.aim?.x === at.x && game.aim?.y === at.y, mouse: e.pointerType === 'mouse' };
  aimAt(at.x, at.y); if (!press.mouse) sfx.tap();
});
view.addEventListener('pointermove', e => {
  if (lay?.drag) return haul(e.clientX, e.clientY);
  if (screen !== 'battle' || !game || game.busy || (e.pointerType !== 'mouse' && !press)) return;
  if (e.pointerType === 'mouse' && !press && save.confirm) return;
  const at = scene.locate(e.clientX, e.clientY, press ? 2 : .1);
  if (at && at.k === foe() && (game.aim?.x !== at.x || game.aim?.y !== at.y)) { aimAt(at.x, at.y); if (press) press.moved = true; }
});
view.addEventListener('pointerup', e => {
  if (lay?.drag) return letGo();
  const p = press; press = null; if (!p || !game) return;
  if (save.confirm) { if (p.same && !p.moved) fire(); return; }
  // One tap or click fires, where the finger is let go. Sliding off the board takes it back.
  if (scene.locate(e.clientX, e.clientY)?.k === foe()) fire();
  // A finger leaves no aim behind for the next shot.
  if (!p.mouse) { game.aim = null; if (!game.busy) aimAt(); }
});
view.addEventListener('pointercancel', () => { press = null; if (lay?.drag) letGo(true); });
view.addEventListener('contextmenu', e => { e.preventDefault(); if (game && !game.busy) turnAim(); });
addEventListener('keydown', e => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.key.toLowerCase(), onBtn = e.target.closest?.('button,input');
  if (document.querySelector('#onlineSheet[open]')) return;
  if (!$('veil').hidden) { if (k === 'escape' && $('veil').querySelector('[data-do=close]')) closeSheet(); return; }
  wake();
  if (screen === 'home') { if (step && !onBtn?.closest('.seg')) { const i = BOARDS.indexOf(board) + (step[0] || step[1]); e.preventDefault(); choose(BOARDS[(i + BOARDS.length) % BOARDS.length]); } return; }
  if (screen === 'place') {
    if (lay.sent) return;
    if (step) { const p = lay.places[lay.pick], all = lay.places.slice(); all[lay.pick] = { ...p, x: p.x + step[0], y: p.y + step[1] }; e.preventDefault(); if (fits(board, terrain, all, lay.pick)) { lay.places[lay.pick] = all[lay.pick]; sfx.tap(); } else sfx.no(); }
    if (k === 'r') doIt.turn(); if (k === 'f') doIt.flip(); if (k === 'n') pickShip((lay.pick + 1) % board.fleet.length);
    return;
  }
  if (k === 'escape') return menu();
  if (!game || game.busy || game.over) return;
  if (step) { e.preventDefault(); const a = game.aim || { x: board.w >> 1, y: board.h >> 1 }; aimAt(clamp(a.x + step[0], 0, board.w - 1), clamp(a.y + step[1], 0, board.h - 1)); }
  if ((k === 'enter' || k === ' ') && !onBtn) { e.preventDefault(); fire(); }
  if (k === 'r') turnAim();
  const w = Object.keys(board.arms)[+k - 1 + (k === '0' ? 10 : 0)]; if (w) arm(w);
});
addEventListener('resize', () => { layout(); if (screen === 'home') tiles(); });

for (const [d, n] of [['help', 'help'], ['menu', 'menu']]) for (const b of document.querySelectorAll(`.round[data-do=${d}]`)) b.innerHTML = icon(n);
document.querySelector('.round[data-do=home]').innerHTML = icon('back'); soundIcon();
home();
// Labels on the sea are painted once, so paint them again when the lettering arrives.
Promise.all(['600 18px "Hanken Grotesk"', '18px "Gochi Hand"', '700 18px "Baloo 2"'].map(f => document.fonts.load(f))).then(() => scene.seaArt.clear()).catch(() => {});
// Progress came in from the account.
box.onAccount(() => { if (screen === 'home') { options(); tiles(); } });
// For the checks and the clip on the home page.
if (location.hash === '#dev') window.blindSalvo = { scene, net, Match, think, makeTerrain, randomFleet, save, get screen() { return screen; }, get game() { return game; }, doIt, choose, fire, aimAt, arm, boardById };
