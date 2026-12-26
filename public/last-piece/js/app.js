// Screens, fingers and turns: everything between the player and the table.
import { PICTURES, picture } from './pictures.js';
import { PEOPLE, person } from './people.js';
import { cut, seams, SHAPES } from './cut.js';
import { Table, LEVELS, count } from './table.js';
import { Player, study, BRAINS } from './brain.js';
import { View, surface } from './view.js';
import { play as fx, wake, sound } from './audio.js';
import { finish, levelOf, onAccount, save as store, starsOf, store as write } from './save.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter((k) => k != null)); return n; };
const icon = (id) => { const t = document.createElement('template'); t.innerHTML = `<svg><use href="#i-${id}"/></svg>`; return t.content.firstChild; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const time = (s) => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
const imgCache = new Map();
const load = (src) => { if (!imgCache.has(src)) imgCache.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { imgCache.delete(src); no(new Error('Could not load ' + src)); }; i.src = src; })); return imgCache.get(src); };

const site = window.GS; // tells the page around the game what happens (/shared/gshell.js)
const doneAt = (pic) => Object.keys(LEVELS).filter((l) => store.done[`${pic}.${l}`]);
sound.on = store.sound;

const MODES = {
  solo: ['On my own', 'Just you, the table and no hurry. You can stop and carry on later.'],
  table: ['Same table', 'Everyone works on one puzzle. Fit the most pieces, or just enjoy the company.'],
  race: ['Race', 'Everyone has the same puzzle on their own table. First to finish wins.'],
};
const LEVEL_ART = { easy: [3, 2], medium: [5, 4], hard: [8, 6] };
const LEVEL_NOTE = { easy: 'Picture on the mat', medium: 'Edges first', hard: 'Pieces are turned' };

// ===== home ================================================================================================
let seed = 1 + Math.floor(Math.random() * 1e9);

function drawHome(swap) {
  const p = picture(store.pic), n = count(store.level, p.shape), lid = $('#lid');
  document.documentElement.style.setProperty('--tone', p.tone); lid.style.setProperty('--tone', p.tone);
  $('#lid-name').textContent = p.name; $('#lid-img').alt = p.name; lid.setAttribute('data-shape', p.shape);
  const b = store.best[p.id + '.' + store.level]; $('#lid-best').textContent = b ? `Your best: ${time(b)}` : doneAt(p.id).length ? 'Finished before' : 'Not opened yet';
  $('#lid-count').replaceChildren(String(n), el('small', { textContent: 'pieces' }));
  if (swap) {
    $('.lid-pic').style.setProperty('--pic', `url(pictures/${p.id}-small.webp)`);
    $('#lid-img').src = `pictures/${p.id}-small.webp`;
    load(`pictures/${p.id}.webp`).then((i) => { if (store.pic === p.id) $('#lid-img').src = i.src; }).catch(() => {});
    const box = $('.lid-pic'); box.classList.remove('swap'); void box.offsetWidth; box.classList.add('swap');
  }
  const c = $('#lid-count'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
  drawCut();
  $('#levels').replaceChildren(...Object.values(LEVELS).map((L) => {
    const [a, d] = LEVEL_ART[L.key], t = document.createElement('template');
    let g = ''; for (let i = 1; i < a; i++) g += `M${2 + (40 * i) / a} 2v30`; for (let i = 1; i < d; i++) g += `M2 ${2 + (30 * i) / d}h40`;
    t.innerHTML = `<svg viewBox="0 0 44 34"><rect x="2" y="2" width="40" height="30" rx="2"/><path d="${g}"/></svg>`;
    return option(L.key === store.level, () => { store.level = L.key; drawHome(); }, t.content.firstChild, L.name, `${count(L.key, p.shape)} pieces`, LEVEL_NOTE[L.key]);
  }));
  $('#modes').replaceChildren(...Object.entries(MODES).map(([k, m]) => option(k === store.mode, () => { store.mode = k; drawHome(); }, null, m[0])));
  $('#mode-note').textContent = MODES[store.mode][1];
  $('#bots').hidden = store.mode === 'solo'; drawSeats();
  const s = store.save, r = $('#resume'); r.hidden = !s;
  if (s) { const q = picture(s.pic); $('img', r).src = `pictures/${q.id}-small.webp`; $('small', r).textContent = `${q.name}, ${LEVELS[s.table.level].name.toLowerCase()}, ${Math.round((100 * (s.total - s.table.groups.length)) / s.total)}% done`; }
  const done = PICTURES.filter((x) => doneAt(x.id).length).length; $('#tally').textContent = `${done} of ${PICTURES.length} finished`;
  $('#home-sound use').setAttribute('href', store.sound ? '#i-sound' : '#i-mute'); $('#home-sound').setAttribute('aria-label', store.sound ? 'Turn sound off' : 'Turn sound on');
  for (const x of document.querySelectorAll('.box')) x.setAttribute('aria-pressed', x.dataset.id === store.pic);
  write();
}
function option(on, go, art, name, ...notes) {
  const b = el('button', { type: 'button', className: 'opt', onclick: () => { wake(); fx.tap(); go(); } }, art, el('span', { textContent: name }), ...notes.map((t) => el('small', { textContent: t })));
  b.setAttribute('aria-pressed', on); return b;
}
// The lines on the box are the lines the puzzle will really be cut along.
function drawCut() {
  const p = picture(store.pic), c = $('#lid-cut'), r = c.parentElement.getBoundingClientRect(); if (!r.width) return;
  const d = Math.min(devicePixelRatio || 1, 2), B = SHAPES[p.shape], x = c.getContext('2d');
  c.width = r.width * d; c.height = r.height * d;
  const s = Math.min(c.width / B.w, c.height / B.h); x.setTransform(s, 0, 0, s, (c.width - B.w * s) / 2, (c.height - B.h * s) / 2);
  const [cols, rows] = LEVELS[store.level].grid[p.shape];
  x.beginPath(); seams(x, cut(cols, rows, seed, B)); x.lineJoin = 'round';
  x.lineWidth = 3.4; x.strokeStyle = 'rgba(10,10,30,.42)'; x.stroke(); x.translate(-1.1, -1.1); x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.62)'; x.stroke();
}
const seatName = { any: 'Surprise me', ...Object.fromEntries(Object.entries(BRAINS).map(([k, b]) => [k, b.name])) };
function drawSeats() {
  const n = store.seats.length;
  $('#howmany').textContent = n === 1 ? '1 player' : `${n} players`; $('#fewer').disabled = n <= 1; $('#more').disabled = n >= 4;
  $('#seats').replaceChildren(...store.seats.map((s, i) => {
    const w = person(s.who), sel = el('select', { onchange: () => { s.brain = sel.value; write(); } }, ...Object.entries(seatName).map(([v, t]) => el('option', { value: v, textContent: t, selected: v === s.brain })));
    sel.setAttribute('aria-label', `How good is ${w.name}?`);
    const f = el('button', { type: 'button', className: 'face', title: 'Swap for someone else', onclick: () => { swapSeat(i); fx.tap(); drawSeats(); write(); } }); dress(f, w); f.setAttribute('aria-label', `Swap ${w.name} for someone else`);
    return el('div', { className: 'seat' }, f, el('div', {}, el('b', { textContent: w.name }), el('small', { textContent: w.habit })), sel);
  }));
}
function dress(f, w) { f.style.setProperty('--c', w.sleeve); f.style.backgroundImage = `url(people/${w.id}.webp)`; }
function swapSeat(i) { const used = store.seats.map((s) => s.who); let k = PEOPLE.findIndex((p) => p.id === used[i]); do k = (k + 1) % PEOPLE.length; while (used.includes(PEOPLE[k].id)); store.seats[i].who = PEOPLE[k].id; }

function setUpHome() {
  $('#shelf').replaceChildren(...PICTURES.map((p) => {
    const ticks = el('i', { className: 'ticks' }, ...Object.keys(LEVELS).map((l) => el('i', { className: doneAt(p.id).includes(l) ? 'on' : '' })));
    const b = el('button', { className: 'box', onclick: () => { choose(p.id); $('#home').scrollIntoView({ behavior: 'smooth' }); } }, el('img', { src: `pictures/${p.id}-small.webp`, alt: '', loading: 'lazy' }), el('span', {}, p.name, ticks));
    b.style.setProperty('--tone', p.tone); b.dataset.id = p.id; b.setAttribute('aria-label', `${p.name}${doneAt(p.id).length ? ', finished on ' + doneAt(p.id).join(', ') : ''}`); return b;
  }));
}
function choose(id) { wake(); fx.pick(); store.pic = id; drawHome(true); }
const stepPic = (d) => choose(PICTURES[(PICTURES.findIndex((p) => p.id === store.pic) + d + PICTURES.length) % PICTURES.length].id);
$('#prev').onclick = () => stepPic(-1); $('#next').onclick = () => stepPic(1);
{ let x0 = null; const l = $('#lid'); l.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true }); l.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) stepPic(d > 0 ? -1 : 1); }); }
$('#fewer').onclick = () => { store.seats.pop(); fx.tap(); drawHome(); };
$('#more').onclick = () => { const free = PEOPLE.filter((p) => !store.seats.some((s) => s.who === p.id)); store.seats.push({ who: pick(free).id, brain: 'any' }); fx.tap(); drawHome(); };
$('#shuffle').onclick = () => { const all = [...PEOPLE].sort(() => Math.random() - 0.5); store.seats.forEach((s, i) => (s.who = all[i].id)); fx.tap(); drawHome(); };
$('#home-sound').onclick = () => { setSound(!store.sound); drawHome(); };
$('#start').onclick = () => { wake(); begin({ pic: store.pic, level: store.level, mode: store.mode, seats: store.seats.map((s) => ({ ...s })), seed }); };
$('#resume').onclick = () => { wake(); begin({ ...store.save, level: store.save.table.level, resume: store.save }); };
function setSound(on) { store.sound = sound.on = on; if (on) wake(); write(); }

// ===== the screen ==========================================================================================
const vw = () => window.innerWidth, vh = () => window.innerHeight, size = () => ({ w: vw(), h: vh() });
const local = (e) => [e.clientX, e.clientY];

// ===== a game ==============================================================================================
let G = null;

async function begin(cfg) {
  const p = picture(cfg.pic); $('#loading').hidden = false;
  try {
    const [image, wood] = await Promise.all([load(`pictures/${p.id}.webp`), ['walnut', 'oak'].includes(store.top) ? load(`table/${store.top}.webp`).catch(() => null) : null]);
    await new Promise((r) => setTimeout(r, 30));
    openTable(cfg, p, image, wood);
  } catch (e) { G = null; $('#home').hidden = false; $('#play').hidden = true; document.body.classList.remove('playing'); alertHome(e.message); console.error(e); }
  $('#loading').hidden = true;
}
function alertHome(t) { const n = $('#mode-note'); n.textContent = `${t}. Check the connection and try again.`; }

function insets(w, h) {
  const short = h < 520 && w > h, tall = h > w * 1.05, css = getComputedStyle(document.documentElement);
  $('#play').classList.toggle('short', short); $('#play').classList.toggle('tall', tall);
  const s = (k) => parseFloat(css.getPropertyValue(k)) || 0;
  if (tall) return { l: 4, r: 4, t: G?.mode === 'race' ? 124 : 96, b: 70 };
  const side = short ? 56 : 68, race = G?.mode === 'race' ? (short ? 62 : 82) : 0;
  return { l: side + race + s('--sl'), r: side, t: short ? 6 : 10, b: short ? 6 : 10 };
}

function openTable(cfg, p, image, wood) {
  const level = LEVELS[cfg.level], old = cfg.resume;
  G = { cfg, p, image, mode: cfg.mode, level, players: [], tables: [], clock: old?.clock || 0, idle: 0, run: old?.run || 0, bestRun: old?.bestRun || 0, lastJoin: -99, hints: old ? (old.hints ?? Infinity) : level.hints, order: [], flags: old?.flags || {}, lastPiece: null, lastSay: -9, moves: 0, paused: false, over: false, rate: 0 };
  $('#home').hidden = true; $('#play').hidden = false; $('#play').classList.remove('done'); document.body.classList.add('playing');
  window.scrollTo(0, 0);
  sizeRoot();
  const { w, h } = size(), ins = insets(w, h), a = (w - ins.l - ins.r) / (h - ins.t - ins.b), B = SHAPES[p.shape];
  // The table takes the shape of the screen, with enough bare wood around the mat for every loose piece.
  const area = 4.9e6; let W = Math.max(B.w * 1.1, Math.sqrt(area * a)), H = W / a; if (H < B.h * 1.12) { H = B.h * 1.12; W = H * a; }
  const table = old ? Table.load(old.table) : new Table(level, cfg.seed, p.shape, { w: W, h: H });
  G.table = table; site?.level(levelOf(p.id));
  const view = (G.view = new View($('#table'), table, image, { top: surface(store.top, wood), calm: matchMedia('(prefers-reduced-motion: reduce)').matches }));
  view.resize(w, h, ins); view.wantRes(); view.build(true);
  if (!old && !view.calm) { view.pour(); fx.pour(); }

  if (cfg.mode !== 'solo') {
    const small = document.createElement('canvas'); small.width = 960; small.height = Math.round((960 * B.h) / B.w);
    const sx = small.getContext('2d', { willReadFrequently: true }); sx.drawImage(image, 0, 0, small.width, small.height);
    const img = { data: sx.getImageData(0, 0, small.width, small.height).data, w: small.width, h: small.height }, claims = new Map();
    const T = table.size, seats = [[B.w * 0.3, table.top - 260], [B.w + (T.w - B.w) / 2 + 260, B.h * 0.4], [table.left - 260, B.h * 0.55], [B.w * 0.78, table.top - 260]];
    const seen = study(table, img);
    cfg.seats.forEach((s, i) => {
      const own = cfg.mode === 'race' ? new Table(level, cfg.seed, p.shape, table.size) : table;
      const brain = s.real || (s.real = s.brain === 'any' ? pick(['learner', 'handy', 'handy', 'handy', 'sharp', 'sharp', 'match', 'match', 'match', 'genius']) : s.brain);
      const b = new Player({ id: i + 1, who: person(s.who), brain, table: own, seen, rand: Math.random, seat: { x: seats[i][0], y: seats[i][1] }, shared: cfg.mode === 'table', claims: cfg.mode === 'race' ? new Map() : claims, on: cfg.mode === 'table' ? tableEvents() : raceEvents() });
      b.hidOnce = !!G.flags.hid; if (cfg.mode === 'table') b.b.think *= 1.25;
      G.players.push(b); if (own !== table) G.tables.push(own);
    });
    if (cfg.mode === 'table') view.hands = G.players;
    keepUp();
  }
  drawPeople(); drawTools(); drawClock(true); $('#boxlid').hidden = true; $('#boxlid img').src = image.src; $('#boxlid').classList.remove('big'); $('#chat').hidden = true; $('#missing').hidden = true; $('#sheet').hidden = true;
  $('#play').style.setProperty('--ar', B.w / B.h);
  if (G.players.length) setTimeout(() => { const g = G; if (g && !g.over) talk(pick(g.players), 'hello', true); }, 1700);
  last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  if (!store.taught) { store.taught = true; write(); toast(level.turn ? 'Drag pieces together. Tap a piece to turn it.' : 'Drag pieces together. They click when they fit.', 5200); }
  else if (level.turn && !old) toast('Tap a piece to turn it. While holding one, press R or tap with another finger.', 4800);
}

function tableEvents() {
  return {
    join: (b, joins, p) => joined(joins, p, b), say: (b, k) => talk(b, k),
    grab: (b, g) => { fx.pick(0.25); if (G.players.length < 3 || g.pieces.length > 1) return; }, drop: () => fx.drop(0.25),
    turn: (b, g, dir) => { for (const p of g.pieces) G.view.slide(p, 0, 0, (-dir * Math.PI) / 2); fx.turn(0.3); },
    gift: (b, p) => { G.view.glow.push({ p, t: 4 }); G.view.raiseHint?.(); },
  };
}
function raceEvents() { return { join: (b) => { drawCounts(b.id); b.mini = true; if (b.table.done) finished(b); }, say: (b, k) => { if (['streak', 'wrong'].includes(k)) talk(b, k); } }; }

// --- everybody at the table -------------------------------------------------------------------------------
function drawPeople() {
  const root = $('#people'); for (const n of root.querySelectorAll('.who')) n.remove();
  if (G.mode === 'solo') return;
  const chip = (id, name, w) => { const f = el('span', { className: 'face', textContent: w ? '' : 'You' }); if (w) dress(f, w); const n = el('div', { className: 'who' + (w ? '' : ' me'), title: name }, f, el('em', { textContent: '0' })); n.dataset.id = id; return n; };
  root.append(chip('me', 'You'));
  for (const b of G.players) {
    const n = chip(b.id, b.who.name, b.who);
    if (G.mode === 'race') { const c = el('canvas', { width: 156, height: Math.round((156 * b.table.B.h) / b.table.B.w) }); $('.face', n).after(c); n.classList.add('race'); b.canvas = c; b.mini = true; }
    root.append(n);
  }
  drawCounts();
}
const joinsOf = (id) => (G.mode === 'race' ? (id === 'me' ? G.table.joins : G.players[id - 1].table.joins) : G.table.credit[id] || 0);
function drawCounts(bump) {
  if (G.mode === 'solo') return;
  const ids = ['me', ...G.players.map((b) => b.id)], top = Math.max(...ids.map(joinsOf));
  for (const id of ids) {
    const n = $(`.who[data-id="${id}"]`), v = joinsOf(id); if (!n) continue;
    $('em', n).textContent = G.mode === 'race' ? Math.round((100 * v) / G.table.total) + '%' : v; n.classList.toggle('lead', v > 0 && v === top);
    if (id === bump) { n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }
  }
}
function drawMini(b) {
  b.mini = false; const c = b.canvas; if (!c) return; const x = c.getContext('2d'), s = c.width / b.table.B.w;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#19243d'; x.fillRect(0, 0, c.width, c.height); x.save(); x.scale(s, s); x.beginPath();
  const { cw, ch } = b.table.die; for (const p of b.table.pieces) if (p.g.locked || p.g.pieces.length > 1) x.rect(p.hx - cw / 2 - 1, p.hy - ch / 2 - 1, cw + 2, ch + 2);
  x.clip(); x.drawImage(G.image, 0, 0, b.table.B.w, b.table.B.h); x.restore();
}
const ALWAYS = new Set(['caught', 'reveal', 'gift', 'win', 'thanks', 'slow', 'race', 'deny', 'hello', 'taken']);
function talk(b, kind, sure) {
  if (!G || G.over && kind !== 'win' || !b) return;
  const lines = b.who.lines[kind]; if (!lines) return;
  const must = sure || ALWAYS.has(kind);
  if (!must && (G.clock - G.lastSay < 6 || Math.random() > b.who.chat)) return;
  G.lastSay = G.clock;
  const n = $(`.who[data-id="${b.id}"]`); if (!n) return;
  for (const o of document.querySelectorAll('.bubble')) o.remove();
  const m = el('div', { className: 'bubble', textContent: pick(lines) }); n.append(m); fx.say(); setTimeout(() => m.remove(), 3400);
}
const anyone = () => pick(G.players);

const SAY = [
  ['Nice one!', () => { const b = [...G.players].sort((a, c) => (c.lastJoin || 0) - (a.lastJoin || 0))[0]; talk(b, 'thanks'); }],
  ['Help me here', () => { const b = G.players.find((q) => q.who.helper) || anyone(); if (G.mode === 'race') return talk(anyone(), 'race'); b.want = { kind: 'help', at: G.lastPiece }; toast(`${b.who.name} is looking for a piece for you.`); }],
  ['Slow down a bit', () => { for (const b of G.players) { b.boost = 0.55; b.boostLeft = 60; } talk(anyone(), 'slow'); }],
  ['Race you!', () => { for (const b of G.players) { b.boost = 1.3; b.boostLeft = 60; } talk(anyone(), 'race'); }],
  ['Did you take a piece?', () => askPocket(), 'table'],
];
function askPocket() {
  const b = G.players.find((q) => q.pocketed); $('#missing').hidden = true;
  if (b) b.want = { kind: 'confess' }; else talk(G.players.find((q) => q.who.pocket) || anyone(), 'deny');
}

// --- things that happen -----------------------------------------------------------------------------------
function joined(joins, p, b) {
  if (!joins.length) return false;
  const t = G.table, v = G.view, me = !b;
  for (const j of joins) for (const q of j.moved) { v.slide(q, j.dx, j.dy); v.spark(q); }
  for (let s = 0; s < 4; s++) { const n = t.beside(p, s); if (n && n.g === p.g) v.spark(n); }
  const [x, y] = t.pos(p);
  if (me) {
    G.run = G.clock - G.lastJoin < 12 ? G.run + 1 : 0; G.bestRun = Math.max(G.bestRun, G.run + 1); G.lastJoin = G.clock; G.lastPiece = p; G.idle = 0;
    fx.snap(G.run); navigator.vibrate?.(joins.length > 1 ? [9, 30, 9] : 9); v.burst(x, y, 5 + Math.min(10, G.run * 2), ['#ffd678', '#fff', '#ff5f3d'], 0.55);
    if (G.run === 4 && G.players.length) talk(anyone(), 'you');
  } else fx.snap(0, 0.4);
  G.lastBy = b || null;
  milestones(); drawCounts(me ? 'me' : b.id); drawClock(true);
  if (t.done) finished(b);
  return true;
}
function milestones() {
  const t = G.table, F = G.flags, f = t.joins / t.total;
  const say = (k) => G.mode === 'table' && talk(anyone(), k, true);
  if (!F.edge && t.edgesLeft === 0 && !t.done) { F.edge = true; fx.edge(); for (const p of t.pieces) if (p.flats) { p.fx = { kind: 'wave', t: -Math.abs(Math.atan2(p.hy - t.B.h / 2, p.hx - t.B.w / 2) + Math.PI) * 0.12, dur: 0.5 }; p.moving = true; } if (G.view.edgesOnly) toggleEdges(); toast('The edge is done.'); say('edge'); }
  else if (!F.half && f >= 0.5) { F.half = true; say('half'); }
  else if (!F.near && f >= 0.9) { F.near = true; say('near'); }
  if (G.players.some((b) => b.hidOnce)) F.hid = true;
}
function finished(b) {
  const id = b ? b.id : 'me';
  if (G.mode === 'race') {
    if (G.order.some((o) => o.id === id)) return;
    G.order.push({ id, t: G.clock });
    if (b) { toast(`${b.who.name} has finished${G.order.length === 1 ? ' first' : ''}. Keep going!`, 3500); talk(b, 'win', true); return; }
  }
  if (G.over) return;
  G.over = true; dropHeld(); if (store.save && G.mode !== 'race') store.save = null;
  G.newBest = finish(store, G.p.id, G.level.key, G.mode === 'table' ? 0 : G.clock); // with company at the table the time is not yours alone
  write(); site?.win(starsOf(G.level.key), G.mode === 'table' ? {} : { ms: Math.round(G.clock * 1000) }); const v = G.view; v.edgesOnly = false; v.glow = []; $('#boxlid').hidden = true; $('#chat').hidden = true; $('#missing').hidden = true;
  setTimeout(() => { if (G?.view !== v) return; v.wave(); fx.win(); frameResult(); const B = G.table.B, c = ['#ffd678', '#ff5f3d', '#fff', '#2fae83', '#6aa8ff']; v.burst(B.w * 0.2, B.h * 0.35, 50, c, 2.4); v.burst(B.w * 0.8, B.h * 0.35, 50, c, 2.4); if (G.players.length) talk(anyone(), 'win', true); }, 420);
  setTimeout(() => { if (G?.view === v) results(); }, 3300);
}

// --- fingers and mouse ------------------------------------------------------------------------------------
const cv = $('#table'), fingers = new Map(); let hold = null, pinch = null, panning = null;

cv.addEventListener('pointerdown', (e) => {
  if (!G || G.paused || G.over) return; wake(); closePanels();
  const [x, y] = local(e); fingers.set(e.pointerId, { x, y }); try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ }
  if (hold && fingers.size === 2) {
    if (hold.moved) { spinHeld(1); return; }
    const g = hold.g; hold = null; g.held = null; panning = null; startPinch(); return;
  }
  if (fingers.size === 2) { panning = null; startPinch(); return; }
  if (fingers.size > 2) return;
  if (e.button === 2) { const p = G.view.hit(x, y); if (p && G.level.turn && canTake(p.g)) turnPiece(p, 1); fingers.delete(e.pointerId); return; }
  const p = G.view.hit(x, y, e.pointerType === 'touch' ? 16 : 4);
  if (!p || !canTake(p.g)) { panning = { x, y }; return; }
  const g = p.g; if (g.held && g.held !== 'me') fx.pick(); // taking it out of someone's hand is allowed
  g.held = 'me'; g.gift = 0; G.table.raise(g); G.table.version++;
  const [wx, wy] = G.view.toWorld(x, y);
  hold = { g, p, id: e.pointerId, ox: g.x - wx, oy: g.y - wy, x, y, sx: x, sy: y, moved: false, touch: e.pointerType === 'touch' && g.pieces.length < 3, lift: 0, t: performance.now() };
  G.view.glow = G.view.glow.filter((o) => o.p.g !== g); fx.pick(); cv.classList.add('hold');
});
const canTake = (g) => !g.locked && g.pocket == null;
cv.addEventListener('pointermove', (e) => {
  if (!G) return; const [x, y] = local(e), f = fingers.get(e.pointerId);
  if (!f) { if (e.pointerType === 'mouse' && !G.paused) cv.classList.toggle('over', !!G.view.hit(x, y, 4)); return; }
  f.x = x; f.y = y;
  if (pinch) return movePinch();
  if (hold && hold.id === e.pointerId) {
    hold.x = x; hold.y = y; if (!hold.moved && Math.hypot(x - hold.sx, y - hold.sy) > (hold.touch ? 8 : 4)) hold.moved = true;
    if (hold.moved) follow(); return;
  }
  if (panning) { G.view.pan(x - panning.x, y - panning.y); panning = { x, y }; showFit(); }
});
function follow() {
  const h = hold, [wx, wy] = G.view.toWorld(h.x, h.y - h.lift); h.g.x = wx + h.ox; h.g.y = wy + h.oy;
}
const up = (e) => {
  if (!G) return; fingers.delete(e.pointerId);
  if (pinch) { if (fingers.size < 2) { pinch = null; const f = [...fingers.values()][0]; panning = f ? { ...f } : null; } return; }
  panning = null;
  if (hold && hold.id === e.pointerId) letGo();
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', (e) => e.preventDefault());
function letGo() {
  const h = hold; hold = null; cv.classList.remove('hold'); if (h.g.held !== 'me') return;
  if (!h.moved && G.level.turn && performance.now() - h.t < 400) { h.g.held = null; turnPiece(h.p, 1); return; }
  G.moves++; G.table.clamp(h.g); const joins = G.table.settle(h.g, 'me');
  if (!joined(joins, h.p, null)) { fx.drop(); if (h.moved) G.lastPiece ||= h.p; }
}
function dropHeld() { if (hold) { const g = hold.g; hold = null; if (g.held === 'me') { g.held = null; G.table.clamp(g); } } fingers.clear(); pinch = panning = null; cv.classList.remove('hold'); }
function turnGroup(g, x, y, dir) {
  const was = g.pieces.map((p) => G.table.pos(p)); G.table.turn(g, x, y, dir);
  g.pieces.forEach((p, i) => { const [nx, ny] = G.table.pos(p); G.view.slide(p, was[i][0] - nx, was[i][1] - ny, (-dir * Math.PI) / 2); }); fx.turn();
}
function turnPiece(p, dir) { const [x, y] = G.table.pos(p), g = p.g; G.table.raise(g); turnGroup(g, x, y, dir); joined(G.table.settle(g, 'me'), p, null); G.table.version++; }
function spinHeld(dir) { if (!hold || !G.level.turn) return; const [wx, wy] = G.view.toWorld(hold.x, hold.y - hold.lift); turnGroup(hold.g, wx, wy, dir); hold.ox = hold.g.x - wx; hold.oy = hold.g.y - wy; hold.moved = true; }
function startPinch() { const [a, b] = [...fingers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; cv.classList.remove('hold'); }
function movePinch() { const [a, b] = [...fingers.values()]; if (!b) return; const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; G.view.pan(x - pinch.x, y - pinch.y); G.view.zoom(d / pinch.d, x, y); pinch = { d, x, y }; showFit(); }
cv.addEventListener('wheel', (e) => { if (!G || G.paused) return; e.preventDefault(); const [x, y] = local(e); if (hold && G.level.turn && !e.ctrlKey) { if (performance.now() - (hold.w || 0) > 160) { hold.w = performance.now(); spinHeld(e.deltaY > 0 ? 1 : -1); } return; } G.view.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0014)), x, y); if (hold?.moved) follow(); showFit(); }, { passive: false });
cv.addEventListener('dblclick', (e) => { if (!G || G.level.turn) return; const [x, y] = local(e); if (!G.view.hit(x, y, 4)) { if (G.view.zoomed) G.view.fit(); else G.view.zoom(2, x, y); showFit(); } });
function showFit() { $('#t-fit').hidden = !G.view.zoomed; }

// --- tools ------------------------------------------------------------------------------------------------
function drawTools() {
  const h = $('#t-hint em'); h.textContent = G.hints === Infinity ? '' : G.hints; $('#t-hint').disabled = G.hints <= 0;
  $('#t-chat').hidden = G.mode === 'solo'; $('#t-edges').setAttribute('aria-pressed', G.view.edgesOnly); $('#t-lid').setAttribute('aria-pressed', !$('#boxlid').hidden); showFit();
}
function closePanels() { $('#chat').hidden = true; const b = $('#boxlid'); if (b.classList.contains('big')) { b.classList.remove('big'); } }
$('#t-lid').onclick = () => { const b = $('#boxlid'); b.hidden = !b.hidden; b.classList.remove('big'); $('#chat').hidden = true; fx.tap(); drawTools(); };
$('#boxlid').onclick = () => { $('#boxlid').classList.toggle('big'); fx.tap(); };
function toggleEdges() { G.view.edgesOnly = !G.view.edgesOnly; drawTools(); }
$('#t-edges').onclick = () => { fx.tap(); toggleEdges(); };
$('#t-tidy').onclick = () => {
  const was = new Map(); for (const g of G.table.groups) if (g.pieces.length === 1) was.set(g.pieces[0], G.table.pos(g.pieces[0]));
  for (const g of G.table.tidy()) { const p = g.pieces[0], [x, y] = G.table.pos(p), o = was.get(p); if (Math.hypot(o[0] - x, o[1] - y) > 1) G.view.slide(p, o[0] - x, o[1] - y); }
  fx.pour(); G.view.stale = true;
};
$('#t-hint').onclick = () => {
  if (G.hints <= 0 || G.over) return; const near = G.lastPiece ? G.table.pos(G.lastPiece) : null, h = G.table.hint(near); if (!h) return;
  G.hints--; site?.hint(); fx.hint(); const v = G.view; v.glow = [{ p: h.a, t: 5 }]; if (h.b) v.glow.push({ p: h.b, t: 5 });
  G.table.raise(h.a.g); if (h.b) G.table.raise(h.b.g); G.table.version++;
  if (!h.b) { const { cw, ch } = G.table.die; v.ring = [h.a.hx - cw / 2, h.a.hy - ch / 2, cw, ch]; setTimeout(() => { v.ring = null; v.stale = true; }, 5000); }
  if (v.zoomed) { v.fit(); showFit(); }
  toast(h.b ? 'These two go together.' : 'This corner goes here.'); drawTools();
};
$('#t-chat').onclick = () => { const c = $('#chat'); if (c.hidden) c.replaceChildren(...SAY.filter((s) => !s[2] || s[2] === G.mode).map(([t, go]) => el('button', { textContent: t, onclick: () => { c.hidden = true; go(); } }))); c.hidden = !c.hidden; $('#boxlid').hidden = true; drawTools(); fx.tap(); };
$('#t-fit').onclick = () => { G.view.fit(); showFit(); fx.tap(); };
$('#missing button').onclick = askPocket;
$('#pause').onclick = () => pauseSheet();
let toastT; function toast(t, ms = 2600) { const n = $('#toast'); n.textContent = t; n.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => n.classList.remove('on'), ms); }

// --- pause and results ------------------------------------------------------------------------------------
function sheet(cls, ...kids) { const s = $('#sheet'), c = $('.card', s); s.className = 'sheet ' + cls; c.className = 'card' + (cls === 'end' ? ' result' : ''); c.replaceChildren(...kids); s.hidden = false; ($('.start', c) || c).focus?.({ preventScroll: true }); }
function pauseSheet() {
  if (!G || G.over) return; dropHeld(); G.paused = true; save();
  const again = () => { $('#sheet').hidden = true; G.paused = false; last = performance.now(); };
  const snd = el('button', { className: 'ghost', textContent: store.sound ? 'Sound is on' : 'Sound is off', onclick: () => { setSound(!store.sound); snd.textContent = store.sound ? 'Sound is on' : 'Sound is off'; } });
  const tops = el('div', { className: 'tops' }, ...Object.entries({ walnut: 'Walnut', oak: 'Oak', felt: 'Green felt', slate: 'Slate' }).map(([k, n]) => {
    const b = el('button', { title: n, onclick: async () => { store.top = k; write(); for (const o of tops.children) o.setAttribute('aria-pressed', o === b); const im = ['walnut', 'oak'].includes(k) ? await load(`table/${k}.webp`).catch(() => null) : null; if (G) { G.view.top = surface(k, im); G.view.pattern = null; G.view.stale = true; G.view.draw(); } } });
    b.setAttribute('aria-label', n); b.setAttribute('aria-pressed', k === store.top); b.style.background = { felt: '#1e5c4a', slate: '#425060' }[k] || `url(table/${k}.webp) center/220px`; return b;
  }));
  const kids = [el('h2', { id: 'sheet-h', textContent: 'Paused' }), el('button', { className: 'start', textContent: 'Keep going', onclick: again }), el('div', { className: 'row' }, el('b', { textContent: 'Table top' }), tops), el('div', { className: 'row' }, snd, el('button', { className: 'ghost', textContent: 'Start over', onclick: () => { const c = G.cfg; stop(); store.save = null; begin({ ...c, resume: null, seed: fresh() }); } })),
    el('button', { className: 'ghost', textContent: G.mode === 'race' ? 'Leave the race' : 'Leave and carry on later', onclick: goHome })];
  sheet('', ...kids);
}
const fresh = () => (seed = 1 + Math.floor(Math.random() * 1e9));
// The finished picture gets the screen; the card sits beside it (or under it when upright).
function frameResult() {
  const { w, h } = size(), tall = h > w * 1.05, short = h < 520 && !tall;
  $('#play').classList.add('done');
  G.view.admire(tall ? { l: 0, r: 0, t: 70, b: $('#sheet').hidden ? Math.min(h * 0.5, 400) : $('#sheet .card').offsetHeight + 24 } : { l: short ? 48 : 66, r: short ? 296 : 390, t: 0, b: 0 });
}
function results() {
  const g = G, next = PICTURES[(PICTURES.findIndex((p) => p.id === g.p.id) + 1) % PICTURES.length];
  const l = el('div', { className: 'l' });
  const ids = ['me', ...g.players.map((b) => b.id)], who = (id) => (id === 'me' ? { name: 'You' } : g.players[id - 1].who);
  let title = 'Finished', list = null, r = null;
  if (g.mode === 'race') {
    const place = g.order.findIndex((o) => o.id === 'me') + 1; title = ['You won the race', 'Second place', 'Third place', 'Fourth place', 'Fifth place'][place - 1];
    list = [...g.order.map((o) => [o.id, time(o.t), '']), ...ids.filter((i) => !g.order.some((o) => o.id === i)).sort((a, b) => joinsOf(b) - joinsOf(a)).map((i) => [i, Math.round((100 * joinsOf(i)) / g.table.total) + '%', ''])];
  } else if (g.mode === 'table') {
    list = ids.sort((a, b) => joinsOf(b) - joinsOf(a)).map((i) => [i, joinsOf(i)]);
    const top = joinsOf(list[0][0]), tie = list.filter((x) => x[1] === top).length > 1; title = joinsOf('me') === top ? (tie ? 'Shared first' : 'You placed the most') : 'Finished together';
  }
  const note = (id) => { if (g.mode === 'solo') return ''; const n = []; if (g.mode === 'table' && (g.lastBy ? g.lastBy.id : 'me') === id) n.push('Put in the last piece'); if (id !== 'me') { const b = g.players[id - 1]; n.push(BRAINS[b.brain].name + (b.misses ? `, ${b.misses} wrong ${b.misses === 1 ? 'try' : 'tries'}` : ', no wrong tries')); } else if (g.bestRun > 2) n.push(`Best run: ${g.bestRun} in a row`); return n.join('. '); };
  l.append(el('h2', { id: 'sheet-h', textContent: title }), el('div', { className: 'big-time', textContent: time(g.clock) }), el('p', { textContent: `${g.p.name}, ${g.table.total} pieces.${g.newBest ? ' Your best time yet.' : ''}${g.mode === 'solo' && g.bestRun > 2 ? ` Best run: ${g.bestRun} in a row.` : ''}` }));
  const btns = [el('button', { className: 'start', textContent: `Next: ${next.name}`, onclick: () => { store.pic = next.id; write(); const c = g.cfg; stop(); begin({ ...c, pic: next.id, resume: null, seed: fresh(), seats: c.seats?.map((s) => ({ who: s.who, brain: s.brain })) }); } }), el('div', { className: 'row' }, el('button', { className: 'ghost', textContent: 'Play again', onclick: () => { const c = g.cfg; stop(); begin({ ...c, resume: null, seed: fresh() }); } }), el('button', { className: 'ghost', textContent: 'Home', onclick: goHome }), el('button', { className: 'ghost', textContent: 'Look at it', onclick: () => { $('#sheet').hidden = true; toast('Tap the table to come back.'); cv.addEventListener('pointerup', () => { if (G === g) $('#sheet').hidden = false; }, { once: true }); } }))];
  if (list) { r = el('div', { className: 'r' }, el('ol', { className: 'ranks' }, ...list.map(([id, v]) => { const f = el('span', { className: 'face', textContent: id === 'me' ? 'You' : '' }); if (id !== 'me') dress(f, who(id)); else f.style.cssText = '--c:#ff5f3d;color:#2b0a02'; return el('li', {}, f, el('div', {}, el('b', { textContent: who(id).name }), el('small', { textContent: note(id) })), el('strong', { textContent: v })); }))); }
  if (r) l.append(r); l.append(...btns); sheet('end', l); frameResult();
}
function save() {
  if (!G || G.over || G.mode === 'race' || G.table.joins === 0) return;
  const t = G.table.save(); // a pocketed piece is simply back on the table next time
  store.save = { pic: G.p.id, mode: G.mode, seats: G.cfg.seats, table: t, total: G.table.total, clock: G.clock, hints: G.hints === Infinity ? null : G.hints, flags: G.flags, bestRun: G.bestRun }; write();
}
function stop() { cancelAnimationFrame(raf); dropHeld(); G = null; $('#sheet').hidden = true; }
function goHome() { save(); stop(); $('#play').hidden = true; $('#home').hidden = false; document.body.classList.remove('playing'); fresh(); setUpHome(); drawHome(true); }

// --- every frame ------------------------------------------------------------------------------------------
let last = 0, raf = 0, second = 0;
function drawClock(force) { if (!G) return; const s = time(G.clock); if (!force && s === $('#time').textContent) return; $('#time').textContent = s; $('#bar i').style.width = (100 * G.table.joins) / G.table.total + '%'; $('#left').textContent = `${G.table.joins}/${G.table.total}`; }
function keepUp() { // "Keeps up with you" speeds up or eases off to stay near your score
  const n = G.players.length, share = G.mode === 'table' ? (G.level.key === 'easy' ? 0.55 : 0.72) / (1 + 0.32 * (n - 1)) : 1, mine = joinsOf('me');
  for (const b of G.players) b.pace = share * (b.brain !== 'match' ? 1 : Math.max(0.3, Math.min(2.1, 1 + (mine + 1.5 - joinsOf(b.id)) * (G.mode === 'race' ? 0.1 : 0.16))));
}
function tick(dt) {
  if (G.over) { for (const b of G.players) b.idleOut(dt); return; }
  if (!G.paused) {
    G.clock += dt; G.idle += dt; G.table.clock = G.clock; for (const t of G.tables) t.clock = G.clock;
    const user = { idle: G.idle, lastPiece: G.lastPiece }; for (const b of G.players) { if (!G || G.over) break; b.update(dt, G.mode === 'table' ? user : null); } if (!G) return;
    if (G.mode === 'table') G.idle = user.idle;
    if (hold && hold.g.held !== 'me') dropHeld();
    if (hold?.moved) {
      if (hold.touch && hold.lift < 34) { hold.lift = Math.min(34, hold.lift + dt * 220); follow(); }
      if (G.view.zoomed) { // carry a piece to the rim of the screen and the table slides along
        const { w, h } = size(), m = 46, sp = 520 * dt, dx = hold.x < m ? sp : hold.x > w - m ? -sp : 0, dy = hold.y < m ? sp : hold.y > h - m ? -sp : 0; if (dx || dy) { G.view.pan(dx, dy); follow(); }
      }
    }
    if ((second += dt) > 1) {
      second = 0; keepUp(); for (const b of G.players) if (b.mini) drawMini(b);
      if (Math.floor(G.clock) % 10 === 0) save();
      const out = G.players.some((b) => b.pocketed); $('#missing').hidden = !(out && G.table.groups.size <= 2);
      if (G.players.length && G.idle > 45 && G.mode === 'table') { G.idle = 20; talk(anyone(), 'idle', true); }
    }
    drawClock();
  }
}
function frame(now) {
  if (!G) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
  tick(dt); if (!G) return;
  G.view.step(dt); G.view.draw(); raf = requestAnimationFrame(frame);
}
function sizeRoot() { const r = document.documentElement.style; r.setProperty('--vw', vw() + 'px'); r.setProperty('--vh', vh() + 'px'); $('#play').style.setProperty('--ph', vh() + 'px'); }
function resized() {
  sizeRoot(); if (G) { const { w, h } = size(); G.view.resize(w, h, insets(w, h)); if (G.over) frameResult(); if (hold) dropHeld(); showFit(); } else drawCut();
}
window.addEventListener('resize', resized);
document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.paused && !G.over) pauseSheet(); });
window.addEventListener('pagehide', save);
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.toLowerCase();
  if (!G) return;
  if (k === 'escape') { if (!$('#sheet').hidden && G.paused) $('#sheet .start').click(); else pauseSheet(); return; }
  if (G.paused || G.over) return;
  if (k === 'r') { if (hold) spinHeld(e.shiftKey ? -1 : 1); } else if (k === 'b') $('#t-lid').click(); else if (k === 'e') $('#t-edges').click(); else if (k === 't') $('#t-tidy').click(); else if (k === 'h') $('#t-hint').click(); else if (k === 'm') { setSound(!store.sound); toast(store.sound ? 'Sound on' : 'Sound off'); }
  else if (k === '0') $('#t-fit').click(); else if (k === '+' || k === '=' || k === '-') { const { w, h } = size(); G.view.zoom(k === '-' ? 0.8 : 1.25, w / 2, h / 2); showFit(); }
});

setUpHome(); drawHome(true); document.fonts?.ready.then(drawCut);
onAccount(() => { if (!G) { setUpHome(); drawHome(); } });
// For tests and tinkering from the console: #dev in the address.
if (location.hash === '#dev') window.lastPiece = { get game() { return G; }, begin, tick: (s) => { for (let t = 0; t < s && G && !G.over; t += 0.05) tick(0.05); } };
