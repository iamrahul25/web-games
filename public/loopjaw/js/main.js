// Screens, input, HUD and the main loop.
import { BOARDS, SNAKES, THEMES, POWERS, MISSIONS, REVIVE_COST, W, H } from './data.js';
import { Game } from './game.js';
import { View, drawSnake } from './render.js';
import { C, BW, BH, canvas, sprite, floor, foodSprite, stamp, noise, disc, brick } from './art.js';
import { box, save, store, newMission, openFree } from './save.js';
import * as snd from './audio.js';

const GS = window.GS; // the site around the game

const $ = (id) => document.getElementById(id);
const by = (list, id) => list.find((x) => x.id === id) || list[0];
const DIFF = ['', '#8fc241', '#cfd046', '#eab02e', '#ee7a35', '#e2473c', '#c0307a'];
const boardOf = () => by(BOARDS, save.board), skinOf = () => by(SNAKES, save.snake), themeOf = () => by(THEMES, save.theme);

const view = new View(), out = $('view');
let G = null, demo = null, mode = 'home', scale = 1, overT = 0, countdown = 0, hudKey = '', runBest = 0, sheetName = '', settled = null;

// --- layout ---------------------------------------------------------------
function layout() {
  const pad = save.opt.pad ? 128 : 0, vw = document.documentElement.clientWidth, vh = innerHeight;
  // A low, wide window (a phone on its side) gets the score and the arrows beside the board, so that the board has the full height.
  const wide = vh < 560 && vw > vh * 1.2;
  document.documentElement.classList.toggle('wide', wide);
  const u = wide ? Math.max(0.3, Math.min((vh - 14) / 703, (vw - 340) / 456)) : Math.max(0.3, Math.min((vw - 20) / 456, (vh - 14 - pad) / 830, 1.6));
  document.documentElement.style.setProperty('--u', u + 'px');
  // Draw at a whole multiple of the art size, then let the browser fit it: even pixels at any window size.
  scale = Math.max(1, Math.min(4, Math.ceil(u * (window.devicePixelRatio || 1))));
  out.width = view.cv.width * scale; out.height = view.cv.height * scale;
  $('pad').hidden = !save.opt.pad;
  document.querySelectorAll('.coin').forEach((c) => { const s = sprite('coin', 1); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); });
}
function backdrop() {
  const c = canvas(300, 300), g = c.getContext('2d'), r = noise(7);
  g.fillStyle = '#150c14'; g.fillRect(0, 0, 300, 300);
  for (let i = 0; i < 9; i++) disc(g, r() * 300, r() * 300, 18 + r() * 24, i % 2 ? '#1a1018' : '#190e17');
  for (let i = 0; i < 150; i++) { const s = 2 + Math.floor(r() * 3) * 2, x = Math.floor(r() * 150) * 2, y = Math.floor(r() * 150) * 2; g.fillStyle = r() < 0.5 ? '#1f141d' : '#241720'; g.fillRect(x, y, s, s); }
  document.body.style.background = `#150c14 url(${c.toDataURL()}) 0 0/600px`;
  document.body.style.imageRendering = 'pixelated';
}

// --- runs -----------------------------------------------------------------
function onEvent(e, d) {
  view.on(e, d, skinOf());
  const s = { eat: d?.kind === 'gold' ? 'gold' : 'eat', rivalDown: 'gold' }[e] || e;
  if (e !== 'brick' || !d.quiet) snd.play(s, d?.combo);
  if (save.opt.buzz && ['die', 'shield', 'level'].includes(e)) { try { navigator.vibrate?.(e === 'die' ? 120 : 30); } catch { /* not available */ } }
  if (e === 'eat') { const el = $('score'); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
  if (e === 'level') snd.setTempo(1 + Math.min(0.35, d.level * 0.03));
  if (e === 'die') overT = 1.25;
}
function start(id) {
  if (G && G.score > 0 && ['play', 'count', 'paused'].includes(mode)) settle(); // starting again keeps what the run was worth
  if (id) { save.board = id; store(); }
  GS?.level(1);
  const b = boardOf();
  G = new Game(b, { emit: onEvent }); view.reset(); settled = null;
  runBest = save.best[b.id];
  show('play'); hudKey = ''; count();
  $('hint').innerHTML = ''; const h = document.createElement('span');
  h.textContent = save.seenHelp ? b.rule : (matchMedia('(pointer:coarse)').matches ? 'Swipe to steer. ' : 'Arrow keys or WASD to steer. ') + b.rule;
  $('hint').append(h); save.seenHelp = true;
  snd.music(save.opt.music, 1); side();
}
function count() { countdown = 2.1; mode = 'count'; }
function pause() { if (mode !== 'play' && mode !== 'count') return; mode = 'paused'; $('pausedRule').textContent = `${G.board.name}: ${G.board.rule}`; toggles(); $('paused').hidden = false; snd.music(false); $('resume').focus({ preventScroll: true }); }
function resume() { $('paused').hidden = true; count(); snd.music(save.opt.music, 1 + Math.min(0.35, G.level * 0.03)); }

// Banks a run once. A revived run continues from what was already banked.
function settle() {
  const b = G.board, prev = settled || { score: 0, coins: 0, stats: {} };
  const earned = G.coins + Math.floor(G.score * b.pay / 60);
  const best = G.score > (save.best[b.id] || 0) && G.score > 0;
  save.coins += earned - prev.coins; save.points += G.score - prev.score;
  if (best) save.best[b.id] = G.score;
  if (!settled) save.runs++;
  const now = { ...G.stats, level: G.level, score: G.score, boards: 1, hard: b.diff >= 4 ? G.score : 0 }, done = [];
  save.missions = save.missions.map((m) => {
    const def = MISSIONS[m.i];
    m.p = def.how === 'sum' ? m.p + (now[def.k] || 0) - (prev.stats[def.k] || 0) : Math.max(m.p, now[def.k] || 0);
    if (m.p < m.n) return m;
    save.coins += m.r; done.push(`${def.t.replace('{n}', m.n)}: +${m.r} coins`);
    return newMission(save);
  });
  const opened = openFree(save);
  settled = { score: G.score, coins: earned, stats: now, picked: G.coins };
  store(); GS?.score(G.score);
  return { earned, best, done, opened };
}
const WHY = { edge: 'You hit the edge.', wall: 'You hit a brick.', self: 'You bit yourself.', gate: 'The laser got you.', saw: 'The saw got you.', rival: 'You ran into the rival.' };
function gameOver() {
  mode = 'over'; snd.music(false);
  const r = settle();
  $('overTitle').textContent = r.best ? 'New best!' : 'Game over';
  $('overWhy').textContent = `${G.board.name}. ${WHY[G.why] || ''}`;
  $('overScore').textContent = G.score;
  $('overBest').textContent = r.best && runBest ? `Old best ${runBest}` : `Best ${save.best[G.board.id] || 0}`;
  $('overStats').innerHTML = [['Level', G.level], ['Food', G.stats.food], ['Length', G.stats.length], ['Coins', '+' + r.earned]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  $('overMissions').innerHTML = [...r.done.map((d) => `Mission done. ${d}`), ...r.opened.map((o) => `${o.name} is now open!`)].map((t) => `<p>${t}</p>`).join('');
  $('revive').hidden = G.revived; $('revive').textContent = `Continue: ${REVIVE_COST} coins`; $('revive').disabled = save.coins < REVIVE_COST;
  $('over').hidden = false; $('again').focus({ preventScroll: true });
  if (r.best) snd.play('best');
  coins(); side();
}

// --- screens --------------------------------------------------------------
function show(name) {
  for (const id of ['home', 'sheet', 'paused', 'over']) $(id).hidden = id !== name;
  document.body.className = name === 'play' ? 'play' : 'menu';
  $('count').textContent = '';
}
function home() {
  mode = 'home'; G = null; show('home'); snd.music(save.opt.music, 0.85); newDemo();
  $('pick').textContent = `${boardOf().name}, best ${save.best[save.board] || 0}`; $('hint').textContent = ''; $('fx').textContent = ''; coins();
}
function newDemo() { view.reset(); demo = new Game(boardOf(), { emit: (e, d) => { if (e !== 'die') view.on(e, d, skinOf()); } }); for (let i = 0; i < 540 && !demo.dead; i++) { demo.autopilot(); demo.update(1 / 60); } view.reset(); }
const coins = () => document.querySelectorAll('[data-coins]').forEach((e) => { e.textContent = save.coins; });
function toast(t) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2200); }

const missionHTML = () => save.missions.map((m) => { const d = MISSIONS[m.i]; return `<div class="mission"><div><span>${d.t.replace('{n}', m.n)}</span><em>+${m.r}</em></div><span class="track"><i style="width:${Math.min(100, m.p / m.n * 100)}%"></i></span><small>${Math.min(m.p, m.n)} of ${m.n}</small></div>`; }).join('');
function side() {
  $('sideMissions').innerHTML = missionHTML();
  $('sideScores').innerHTML = BOARDS.map((b) => `<div class="score-row${b.id === save.board ? ' on' : ''}"><span>${b.name}</span><b>${save.best[b.id] || 0}</b></div>`).join('');
}

function miniBoard(b) {
  const s = 6, c = canvas(W * s + 6, H * s + 6), g = c.getContext('2d');
  const box = (x, y, col) => { g.fillStyle = col; g.fillRect(3 + x * s, 3 + y * s, s, s); };
  g.fillStyle = b.wrap ? '#3f6b4a' : '#7b4a8a'; g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) box(x, y, b.dark ? ((x - 6) ** 2 + (y - 13) ** 2 < 16 ? '#4a3c80' : '#0d0a16') : (x + y) % 2 ? '#33285c' : '#2c2252');
  for (const [x, y] of b.ice || []) box(x, y, '#bfe9fb');
  for (const q of b.gates || []) { g.fillStyle = q.g ? '#7d2a3a' : '#ff3b4a'; g.fillRect(3 + q.x0 * s, 3 + q.y * s + 2, (q.x1 - q.x0 + 1) * s, 2); }
  for (const [x, y] of [...(b.walls || []), ...(b.drops || [])]) { box(x, y, '#170f19'); g.fillStyle = '#7c5563'; g.fillRect(4 + x * s, 4 + y * s, s - 2, s - 2); }
  (b.portals || []).forEach((p, i) => p.forEach(([x, y]) => disc(g, 6 + x * s, 6 + y * s, 4, i ? '#f58b26' : '#b98af0')));
  for (const w of b.saws || []) { g.fillStyle = '#0f1c30'; g.fillRect(6, 5 + w.y * s, W * s - 6, 2); disc(g, 6 + (w.v > 0 ? 4 : 8) * s, 6 + w.y * s, 5, '#d5dce6'); disc(g, 6 + (w.v > 0 ? 4 : 8) * s, 6 + w.y * s, 2, '#a3262e'); }
  if (b.squeeze) { g.fillStyle = '#7c5563'; g.fillRect(3, 3, W * s, s); g.fillRect(3, 3 + (H - 1) * s, W * s, s); g.fillRect(3, 3, s, H * s); g.fillRect(3 + (W - 1) * s, 3, s, H * s); }
  g.fillStyle = '#f7a3ba'; for (const [x, y] of [[5, 16], [6, 16], [7, 16], [7, 15]]) g.fillRect(3 + x * s, 3 + y * s, s, s);
  if (b.rival) { g.fillStyle = '#e2473c'; for (const [x, y] of [[4, 3], [5, 3], [6, 3], [6, 4]]) g.fillRect(3 + x * s, 3 + y * s, s, s); }
  return c;
}
const PREVIEW = [[4, 0], [3, 0], [2, 0], [1, 0], [0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [3, 2], [4, 2]].map(([x, y]) => ({ x: x + 0.2, y: y + 0.75, via: null }));
function snakeArt(sk) { const c = canvas(196, 142), g = c.getContext('2d'); g.drawImage(floor(themeOf()), 0, 0); drawSnake(g, sk, PREVIEW, null, 1, { dir: 'right', look: { x: 400, y: 60 } }); return c; }
function themeArt(t) { const c = canvas(196, 142), g = c.getContext('2d'); g.drawImage(floor(t), 0, 0); brick(g, 68, 68, t); brick(g, 102, 68, t); stamp(g, foodSprite(t), 51, 51, 2); stamp(g, foodSprite(t), 153, 85, 2); return c; }

const SHEETS = {
  boards(el) {
    const g = document.createElement('div'); g.className = 'grid wide';
    for (const b of BOARDS) {
      const c = document.createElement('button'); c.className = 'card board' + (b.id === save.board ? ' on' : '');
      c.append(miniBoard(b));
      const s = document.createElement('span');
      s.innerHTML = `<strong>${b.name}</strong><span class="pips" style="--c:${DIFF[b.diff]}">${[1, 2, 3, 4, 5, 6].map((i) => `<i class="${i <= b.diff ? 'on' : ''}"></i>`).join('')} ${b.label}</span><small>${b.rule}</small><span class="foot best">Best ${save.best[b.id] || 0}</span>`;
      c.append(s); c.onclick = () => { snd.play('click'); start(b.id); }; g.append(c);
    }
    el.append(g);
  },
  snakes: (el) => shop(el, SNAKES, 'snake', snakeArt),
  themes: (el) => shop(el, THEMES, 'theme', themeArt),
  missions(el) { el.innerHTML = `<div class="help"><p>Finish a mission to earn coins. A new one takes its place.</p>${missionHTML()}<h3>Lifetime</h3><p>${save.points} points over ${save.runs} runs. Points open snakes and themes for free.</p></div>`; },
  settings(el) {
    const rows = [['music', 'Music', ''], ['sfx', 'Sound effects', ''], ['pad', 'On-screen arrows', 'Swiping always works too'], ['scan', 'Screen lines', 'The old TV look'], ['buzz', 'Vibration', 'On phones that support it'], ['calm', 'Less motion', 'No shake, still background']];
    for (const [k, n, d] of rows) {
      const r = document.createElement('div'); r.className = 'set'; r.innerHTML = `<span>${n}${d ? `<small>${d}</small>` : ''}</span>`;
      const b = document.createElement('button'), draw = () => { b.textContent = save.opt[k] ? 'On' : 'Off'; b.className = save.opt[k] ? 'go' : ''; b.setAttribute('aria-pressed', save.opt[k]); b.setAttribute('aria-label', n); };
      b.onclick = () => { save.opt[k] = !save.opt[k]; draw(); apply(); snd.play('click'); }; draw(); r.append(b); el.append(r);
    }
  },
  help(el) {
    el.innerHTML = `<div class="help"><h3>Controls</h3><p>Phone: swipe anywhere, or turn on arrows in Settings. Keyboard: arrow keys or WASD, Space to pause, R to restart.</p><h3>Scoring</h3><p>A bite is worth 10 points times your level. Five bites make a level, and each level is faster. Eat again quickly to build a combo. A golden star after each level is worth five bites.</p><h3>Coins</h3><p>Pick up coins on the board, score well and finish missions. Harder boards pay more. Spend coins on snakes and themes, or open them free with lifetime points.</p><h3>Power-ups</h3><ul></ul></div>`;
    const ul = el.querySelector('ul');
    for (const [k, p] of Object.entries(POWERS)) { const li = document.createElement('li'), s = sprite(k, 2), c = canvas(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); li.append(c); const t = document.createElement('span'); t.innerHTML = `<b>${p.name}</b>${p.text}${p.secs ? ` for ${p.secs} seconds` : ''}.`; li.append(t); ul.append(li); }
  },
};
function shop(el, list, slot, art) {
  const g = document.createElement('div'); g.className = 'grid'; let asking = null;
  for (const it of list) {
    const c = document.createElement('button'), pic = art(it); pic.className = 'art'; c.append(pic);
    const n = document.createElement('strong'); n.textContent = it.name; c.append(n);
    const foot = document.createElement('span'); foot.className = 'foot'; const sub = document.createElement('small'); c.append(sub, foot);
    const draw = () => {
      const own = save.own.includes(it.id), on = save[slot] === it.id;
      c.className = 'card' + (on ? ' on' : '') + (own ? '' : ' locked') + (asking === it.id ? ' ask' : '');
      foot.textContent = ''; sub.textContent = '';
      if (own) foot.textContent = on ? 'In use' : 'Use';
      else { const k = canvas(20, 20); k.getContext('2d').drawImage(sprite('coin', 1), 4, 4); foot.append(sprite2('lock'), asking === it.id ? ` Buy for ${it.coins}?` : ` ${it.coins} coins`); sub.textContent = `or ${it.pts.toLocaleString('en')} points`; }
    };
    c.draw = draw; draw();
    c.onclick = () => {
      if (save.own.includes(it.id)) { save[slot] = it.id; asking = null; snd.play('click'); }
      else if (save.coins < it.coins) { snd.play('no'); toast(`${it.coins - save.coins} more coins needed`); asking = null; g.querySelectorAll('.card').forEach((e) => e.draw()); c.classList.add('shake'); return; }
      else if (asking !== it.id) { asking = it.id; snd.play('click'); }
      else { save.coins -= it.coins; save.own.push(it.id); save[slot] = it.id; asking = null; snd.play('buy'); toast(`${it.name} is yours!`); coins(); }
      store(); g.querySelectorAll('.card').forEach((e) => e.draw());
    };
    g.append(c);
  }
  const lead = document.createElement('p'); lead.className = 'lead'; lead.textContent = `Buy with coins, or play until your lifetime points open it for free. You have ${save.points.toLocaleString('en')} points.`;
  el.append(lead, g);
}
function sprite2(n) { const s = sprite(n, 1), c = canvas(s.width, s.height); c.getContext('2d').drawImage(s, 0, 0); return c; }
function sheet(name) { mode = 'sheet'; sheetName = name; show('sheet'); $('sheetTitle').textContent = { help: 'How to play' }[name] || name[0].toUpperCase() + name.slice(1); const b = $('sheetBody'); b.textContent = ''; b.scrollTop = 0; SHEETS[name](b); coins(); }

function apply() {
  snd.set({ sfx: save.opt.sfx, music: save.opt.music }); if (mode !== 'paused') snd.music(save.opt.music, 0.85);
  $('scan').hidden = !save.opt.scan; view.calm = save.opt.calm || matchMedia('(prefers-reduced-motion:reduce)').matches; layout(); store();
}
function toggles() { $('pMusic').textContent = 'Music ' + (save.opt.music ? 'on' : 'off'); $('pSfx').textContent = 'Sound ' + (save.opt.sfx ? 'on' : 'off'); }

// --- input ----------------------------------------------------------------
const KEYS = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
const steer = (d) => { if (mode === 'play' || mode === 'count') G.turn(d); };
addEventListener('keydown', (e) => {
  snd.wake();
  const d = KEYS[e.code];
  if (d && (mode === 'play' || mode === 'count')) { e.preventDefault(); if (!e.repeat) steer(d); return; }
  if (e.repeat) return;
  if (e.code === 'Space' || e.code === 'Escape' || e.code === 'KeyP') {
    if (mode === 'play' || mode === 'count') { e.preventDefault(); pause(); }
    else if (mode === 'paused' && e.code !== 'Space') { e.preventDefault(); resume(); }
    else if (mode === 'sheet' && e.code === 'Escape') home();
  }
  if (e.code === 'KeyR' && ['play', 'count', 'paused', 'over'].includes(mode)) start();
});
let touch = null;
addEventListener('pointerdown', (e) => { snd.wake(); if (mode === 'home' && !music1) { music1 = true; snd.music(save.opt.music, 0.85); } if ((mode === 'play' || mode === 'count') && !e.target.closest('button')) touch = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
let music1 = false;
addEventListener('pointermove', (e) => {
  if (!touch || e.pointerId !== touch.id) return;
  const dx = e.clientX - touch.x, dy = e.clientY - touch.y, a = Math.abs(dx), b = Math.abs(dy);
  if (Math.max(a, b) < 22 || Math.max(a, b) < Math.min(a, b) * 1.25) return;
  steer(a > b ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  touch.x = e.clientX; touch.y = e.clientY; // keep steering without lifting the finger
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => { if (touch?.id === e.pointerId) touch = null; });
document.addEventListener('touchmove', (e) => { if (mode === 'play' || mode === 'count') e.preventDefault(); }, { passive: false });
$('pad').addEventListener('pointerdown', (e) => { const d = e.target.closest('button')?.dataset.d; if (d) steer(d); });

const click = (id, fn) => { $(id).onclick = () => { snd.play('click'); fn(); }; };
click('pause', pause); click('resume', resume); click('restart', () => start()); click('again', () => start()); click('play', () => start());
click('quit', () => { settle(); home(); }); click('oHome', home); click('oBoards', () => sheet('boards')); click('back', home);
click('pMusic', () => { save.opt.music = !save.opt.music; snd.set({ music: save.opt.music }); toggles(); store(); });
click('pSfx', () => { save.opt.sfx = !save.opt.sfx; snd.set({ sfx: save.opt.sfx }); toggles(); store(); });
click('revive', () => { if (save.coins < REVIVE_COST) return; save.coins -= REVIVE_COST; store(); G.revive(); view.reset(); $('over').hidden = true; count(); snd.music(save.opt.music, 1.1); coins(); });
document.querySelectorAll('[data-open]').forEach((b) => { b.onclick = () => { snd.play('click'); sheet(b.dataset.open); }; });
addEventListener('resize', layout);
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); snd.sleep(); } else snd.wake(); });
addEventListener('blur', () => pause());

// --- loop -----------------------------------------------------------------
function hud() {
  const k = [G.score, G.level, G.eaten, save.coins + G.coins - (settled?.picked || 0)].join();
  if (k !== hudKey) {
    const more = hudKey && G.eaten > +hudKey.split(',')[2];
    hudKey = k;
    $('score').textContent = G.score; $('best').textContent = Math.max(runBest, G.score); $('lv').textContent = 'LV ' + G.level; $('tag').textContent = G.board.tag;
    $('todo').textContent = `${5 - G.eaten} to level up`;
    [...$('segs').children].forEach((s, i) => { s.className = i < G.eaten ? 'on' + (more && i === G.eaten - 1 ? ' new' : '') : ''; });
    document.querySelector('#bestBox [data-coins]').textContent = save.coins + G.coins - (settled?.picked || 0);
  }
  const chips = Object.entries(G.fx).map(([n, t]) => [POWERS[n].name, t / POWERS[n].secs * 100]);
  if (G.shield) chips.push(['Shield', 100]);
  if (G.squeeze && G.squeeze.ring < 3) chips.push([`Walls in ${Math.ceil(G.squeeze.t)}`, G.squeeze.t / 16 * 100]);
  if (G.ice.has(G.head.y * W + G.head.x)) chips.push(['On ice', 100]);
  const f = $('fx'); while (f.children.length > chips.length) f.lastChild.remove(); while (f.children.length < chips.length) f.append(document.createElement('span'));
  chips.forEach(([n, p], i) => { const e = f.children[i]; if (e.textContent !== n) e.textContent = n; e.style.setProperty('--p', p.toFixed(0) + '%'); });
}
let last = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
  tick(dt);
}
function tick(dt) {
  if (mode === 'sheet') return;
  let g = G;
  if (mode === 'home') {
    demo.autopilot(); demo.update(dt); g = demo;
    if (demo.dead || demo.time > 90) newDemo();
  } else if (mode === 'count') {
    const a = Math.ceil(countdown / 0.7); countdown -= dt; const b = Math.ceil(countdown / 0.7);
    if (a !== b || !$('count').textContent) { $('count').textContent = b > 0 ? b : ''; snd.play(b > 0 ? 'tick' : 'go'); }
    if (countdown <= 0) { mode = 'play'; $('count').textContent = ''; $('hint').textContent = ''; }
  } else if (mode === 'play') {
    G.update(dt);
    if (G.dead && (overT -= dt) <= 0) gameOver();
  }
  if (!g) return;
  view.draw(g, themeOf(), skinOf(), mode === 'paused' ? 0 : dt);
  if (g === G) hud();
  const c = out.getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(view.cv, 0, 0, out.width, out.height);
}
backdrop(); layout(); apply(); home();
requestAnimationFrame(frame);
box.onAccount(() => {
  if (openFree(save).length) store();
  if (G) runBest = Math.max(runBest, save.best[G.board.id]);
  hudKey = ''; coins(); side();
  if (mode === 'home') $('pick').textContent = `${boardOf().name}, best ${save.best[save.board]}`;
  if (mode === 'sheet') sheet(sheetName);
});
// For the checks and the clip on the home page.
if (location.hash === '#dev') window.loopjaw = { Game, get G() { return G; }, get mode() { return mode; }, view, save, start, tick, home, sheet };
