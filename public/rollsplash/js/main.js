import { getLevel, nextMoves, slide, solve } from './levels.js';
import { TABS, FIGURES, TRAILS, find, PRICE_GUN, PRICE_HINT } from './data.js';
import { Renderer } from './render.js';
import { Scene } from './scene.js';
import { ICON, figure } from './icons.js';
import { play, wake, sound } from './audio.js';
import { box, me, coins, save, earn, spend, owns, unlock, gift, weekInfo, CUP } from './save.js';

const $ = id => document.getElementById(id), GS = window.GS || {};
const layer = $('layer'), board = $('board');
sound.on = me().sound; sound.buzz = me().buzz;

let R;
try { R = new Renderer(board); } catch (e) {
  console.error(e);
  layer.innerHTML = '<div class="veil"><div class="card"><h2>Graphics are off</h2><p>Rollsplash needs WebGL 2. Turn on hardware acceleration in this browser, or open the game in another one.</p></div></div>';
  throw e;
}
board.addEventListener('webglcontextlost', e => { e.preventDefault(); });
board.addEventListener('webglcontextrestored', () => location.reload());

const look = () => { const e = me().eq; return { ball: find('ball', e.ball), liquid: find('liquid', e.liquid), theme: find('theme', e.theme), trail: find('trail', e.trail) }; };
const S = new Scene(look(), {
  roll: n => play.roll(n, S.look.liquid.kind), stop: n => { play.stop(n, S.look.liquid.kind); keep(); }, bump: () => play.bump(), pad: () => play.pad(), splat: () => { play.splat(); keep(); },
  key() { play.key(); me().keys = Math.min(3, me().keys + 1); save(); hud(); pop('keys'); }, win: won,
  offHint() { S.hint = nextMoves(S.L, S.pos, S.painted)?.slice(0, 8) || null; },
});

// ---------- Layout ----------
let dpr = 1, scaleDown = 1, col = null;
function layout() {
  const W = innerWidth, H = innerHeight;
  // A wide window: the buttons stand left and right of the board instead of above and below it.
  const wide = W > H * 1.2, cw = wide ? Math.min(H * 1.216, W * .514, 620) : Math.min(W, H * .62, 620); col = { w: cw, u: cw / 720 };
  document.body.classList.toggle('wide', wide);
  document.documentElement.style.setProperty('--u', col.u + 'px');
  dpr = Math.min(devicePixelRatio || 1, 2) * scaleDown;
  if (W * H * dpr * dpr > 3.2e6) dpr = Math.sqrt(3.2e6 / (W * H));
  const w = Math.round(W * dpr), h = Math.round(H * dpr);
  if (board.width !== w || board.height !== h) { board.width = w; board.height = h; }
  if (!S.L) return;
  const u = col.u, top = wide ? 16 : 222 * u, bottom = wide ? H - 16 : H - 178 * u, room = wide ? W - 580 * u : Math.min(W, cw * 1.25) * .83;
  // The bottom left corner belongs to the power cell, so tall boards end above it.
  const low = wide ? bottom : H - 252 * u, cell = Math.min(room / S.L.w, (low - top) / S.L.h, 92 * u);
  const c = Math.round(cell * dpr), mid = (top + Math.min(low, bottom)) / 2;
  R.place(R.main, w, h, [Math.round((w - c * S.L.w) / 2), Math.round(mid * dpr - c * S.L.h / 2)], c);
  const o = R.main.org; S.area = [-o[0] / c, -o[1] / c, (w - o[0]) / c, (h - o[1]) / c];
}
addEventListener('resize', layout);

// ---------- HUD ----------
$('bRestart').innerHTML = ICON.restart; $('bShop').innerHTML = ICON.bucket; $('bSet').innerHTML = ICON.nut; $('cupIcon').innerHTML = ICON.cup;
$('coins').firstElementChild.innerHTML = ICON.coin; $('bCell').firstElementChild.innerHTML = ICON.cell; $('bGun').firstElementChild.innerHTML = ICON.gun; $('bHint').firstElementChild.innerHTML = ICON.bulb;
const stageOf = n => ({ fig: FIGURES[Math.floor((n - 1) / 5) % FIGURES.length], step: (n - 1) % 5 });
function dots(step, done) {
  const x = i => 15 + i * 37.5;
  let d = 'M15 1';
  for (let i = 0; i < 4; i++) d += `C${x(i) + 13} 1 ${x(i) + 12} 7 ${x(i) + 18.75} 7S${x(i + 1) - 13} 1 ${x(i + 1)} 1`;
  d += 'A14 14 0 0 1 165 29'; for (let i = 4; i > 0; i--) d += `C${x(i) - 13} 29 ${x(i) - 12} 23 ${x(i) - 18.75} 23S${x(i - 1) + 13} 29 ${x(i - 1)} 29`; d += 'A14 14 0 0 1 15 1z';
  let g = `<path d="${d}" fill="#fff"/>`;
  const full = done ? step + 1 : step;
  for (let i = 0; i < 5; i++) g += `<circle cx="${x(i)}" cy="15" r="${i < full ? 8.5 : 6}" fill="${i <= full ? 'var(--ui)' : '#c4bfc2'}"/>`;
  if (full > 0) g += `<path d="M15 15H${x(Math.min(4, full))}" stroke="var(--ui)" stroke-width="${done || full ? 5 : 0}"/>`;
  return `<svg viewBox="0 0 180 30">${g}</svg>`;
}
let shown = null;
function setCoins(n) { shown = n; $('coinNum').textContent = n; $('coinNum').style.fontSize = String(n).length > 5 ? '.86em' : ''; }
function hud(done = false) {
  const p = me(), st = stageOf(p.level), t = S.look.theme, root = document.documentElement.style;
  root.setProperty('--ui', t.ui); root.setProperty('--ink', t.ink); root.setProperty('--sky', t.sky);
  $('level').textContent = `Level ${p.level}`; $('bFig').innerHTML = figure(st.fig, (st.step + (done ? 1 : 0)) / 5 * .94 + .06); $('dots').innerHTML = dots(st.step, done);
  $('keys').innerHTML = [0, 1, 2].map(i => ICON.key.replace('class=""', i < p.keys ? 'class="on"' : '')).join(''); $('keys').ariaLabel = `${p.keys} of 3 keys`;
  setCoins(coins()); $('cellNum').textContent = p.cells; $('cupTime').textContent = weekInfo().left;
  $('bGun').lastElementChild.innerHTML = p.guns ? `Free ${p.guns}` : ICON.coin + PRICE_GUN; $('bHint').lastElementChild.innerHTML = p.hints ? `Free ${p.hints}` : ICON.coin + PRICE_HINT;
}
const pop = id => { const e = $(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); };
let toastT; function toast(m) { const e = $('toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1900); }
let tipT; function tip(m, ms = 0) { const e = $('tip'); clearTimeout(tipT); if (m) e.textContent = m; e.classList.toggle('on', !!m); if (ms) tipT = setTimeout(() => e.classList.remove('on'), ms); }
setInterval(() => { $('cupTime').textContent = weekInfo().left; }, 30000);

// ---------- Level flow ----------
function keep() { if (S.won) return; me().run = { level: me().level, painted: [...S.painted], pos: S.pos, key: S.key }; save(); }
function start(useRun = false) {
  GS.level?.(1); const p = me(), L = getLevel(p.level), r = useRun && p.run?.level === p.level && p.run.painted.length === L.wall.length && !L.wall[p.run.pos] ? p.run : null;
  S.look = look(); S.load(L, r); if (!r) { p.run = null; if (S.key >= 0 && p.keys >= 3) S.key = -1; }
  at0 = p.level; save(); layout(); hud(); started = false;
  tip(p.level === 1 ? 'Swipe to roll. Paint every tile!' : p.level === 2 ? 'The ball rolls until it hits a wall' : L.pad.some((v, i) => v && !L.wall[i]) && p.level < 14 ? 'Studs catch a rolling ball' : '');
}
let started = false, winTimer, at0 = 0; // at0: the level on the board
function won(x, y) {
  const p = me(), L = S.L, reward = 25 + Math.round(L.floor / 2), st = stageOf(p.level);
  p.run = null; p.cells++; weekInfo(); p.week.wins++;
  const power = p.cells % 10 === 0; if (power) { p.guns++; p.hints++; }
  const boxed = st.step === 4; let prize = null;
  if (boxed) { prize = gift(300 + p.level * 40); if (prize) unlock(prize.slot, prize.item.id); }
  const bonus = boxed ? (prize ? 100 : 400) : 0, doneLevel = p.level, from = coins();
  p.best = p.level; p.level++; earn(reward + bonus); GS.score?.(p.best);
  play.win(); S.burst(x, y); S.coins(x, y, 7); tip('');
  $('cellNum').textContent = p.cells; $('bCell').classList.remove('zap'); void $('bCell').offsetWidth; $('bCell').classList.add('zap'); play.zap();
  $('dots').innerHTML = dots(st.step, true);
  const r = $('bFig').querySelector('.fill'); requestAnimationFrame(() => { const v = (st.step + 1) / 5; r?.setAttribute('y', 92 * (1 - v)); if (r) r.style.y = 92 * (1 - v) + 'px'; });
  setTimeout(() => S.burst(L.w / 2, L.h / 2, true), 260);
  clearTimeout(winTimer); winTimer = setTimeout(() => winCard({ doneLevel, reward: reward + bonus, st, boxed, prize, power, from }), 1050);
}
function flyCoins(el, from, to) {
  const a = el.getBoundingClientRect(), b = $('coins').getBoundingClientRect(), n = 9;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'); c.className = 'fly'; c.innerHTML = ICON.coin; document.body.append(c);
    const x0 = a.left + a.width / 2 - 13, y0 = a.top + a.height / 2 - 13, x1 = b.left + 8, y1 = b.top + 2, jx = (Math.random() - .5) * 150, jy = (Math.random() - .5) * 90;
    c.animate([{ transform: `translate(${x0}px,${y0}px) scale(.4)` }, { transform: `translate(${x0 + jx}px,${y0 + jy}px) scale(1.25)`, offset: .35, easing: 'ease-in' }, { transform: `translate(${x1}px,${y1}px) scale(.85)` }], { duration: 620 + i * 45, easing: 'ease-out', fill: 'both' }).onfinish = () => { c.remove(); play.coin(i); setCoins(Math.round(from + (to - from) * (i + 1) / n)); pop('coins'); };
  }
}
// Pictures for the shop. A look's first picture has to compile its shader, so they come one per frame and the shop opens at once.
const toDraw = [];
function drawNext() { toDraw.shift()(); if (toDraw.length) requestAnimationFrame(drawNext); }
const thumb = (slot, item, size = 136) => {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  [c.width, c.height] = slot === 'theme' ? [160, 136] : [size, size];
  if (slot === 'trail') { drawTrail(g, item, size); return c; }
  toDraw.push(() => g.putImageData(slot === 'theme' ? R.sceneShot(thumbView ||= R.view(), mini(item), 160, 136, 32) : slot === 'ball' ? R.ballThumb(item, size) : R.liquidThumb(item, size), 0, 0));
  if (toDraw.length === 1) requestAnimationFrame(drawNext);
  return c;
};
let thumbView, miniScene;
function mini(theme) {
  miniScene ||= (() => { const s = new Scene(look()); s.load({ w: 5, h: 4, wall: Uint8Array.from([0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]), pad: new Uint8Array(20), start: 15, key: -1 }); for (const i of [15, 16, 17, 18, 10, 5]) s.paint(i, 0); s.bx = 3.5; s.hot = 0; return s; })();
  miniScene.look = { ...look(), theme }; return miniScene;
}
import { drawAtlas, TILE } from './atlas.js';
let sheet;
function drawTrail(g, T, s) {
  sheet ||= drawAtlas();
  g.save(); g.translate(s * .1, s * .9); g.rotate(-Math.PI / 4);
  const gr = g.createLinearGradient(0, 0, s, 0), cone = T.cols[0]; const css = (c, a) => `rgba(${c.map(v => v * 255 | 0)},${a})`;
  gr.addColorStop(0, css(cone, 0)); gr.addColorStop(1, css(T.id === 'comet' ? [.62, .55, .8] : cone, .85)); g.fillStyle = gr;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(s * .86, -s * .15); g.lineTo(s * .86, s * .15); g.fill(); g.restore();
  g.fillStyle = '#4a3a78'; g.beginPath(); g.arc(s * .74, s * .26, s * .17, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(s * .69, s * .2, s * .045, 0, 7); g.fill();
  const spots = [[.16, .62, .15], [.42, .8, .2], [.36, .42, .22], [.6, .6, .17], [.2, .84, .12], [.62, .86, .12]], k = T.shapes.find(x => x !== 'glow');
  if (k) spots.forEach(([x, y, r], i) => {
    const t = document.createElement('canvas'); t.width = t.height = 64; const q = t.getContext('2d'), c = T.cols[i % T.cols.length], dark = c[0] + c[1] + c[2] > 2.55 ? [.6, .6, .86] : c; q.fillStyle = css(dark, 1);
    const id = TILE[k]; if (id >= 0) { q.drawImage(sheet, id % 4 * 128, (id >> 2) * 128, 128, 128, 0, 0, 64, 64); q.globalCompositeOperation = 'source-in'; q.fillRect(0, 0, 64, 64); } else if (k === 'bubble') { q.strokeStyle = '#4bb4e6'; q.lineWidth = 6; q.beginPath(); q.arc(32, 32, 26, 0, 7); q.stroke(); q.fillStyle = '#4bb4e6'; q.beginPath(); q.arc(23, 23, 5, 0, 7); q.fill(); } else { q.beginPath(); q.arc(32, 32, 28, 0, 7); q.fill(); }
    g.drawImage(t, (x - r / 2) * s, (y - r / 2) * s, r * s * 1.25, r * s * 1.25);
  });
}

// ---------- Dialogs ----------
let onClose = null;
function open(html, close = null) { layer.innerHTML = html; onClose = close; layer.querySelector('.btn,.x')?.focus({ preventScroll: true }); return layer; }
function shut() { const f = onClose; onClose = null; layer.innerHTML = ''; f?.(); }
const card = (title, body, x = true) => `<div class="veil"><section class="card" role="dialog" aria-modal="true" aria-label="${title}">${x ? `<button class="x" data-shut aria-label="Close">${ICON.close}</button>` : ''}<h2>${title}</h2>${body}</section></div>`;
layer.addEventListener('click', e => { if (e.target.closest('[data-shut]') || (e.target.classList.contains('veil') && layer.querySelector('[data-shut]'))) { play.tap(); shut(); } });

function winCard({ doneLevel, reward, st, boxed, prize, power, from }) {
  const el = open(card(boxed ? `${st.fig.name} found!` : `Level ${doneLevel} complete!`, `
    <div class="bigfig">${figure(st.fig, st.step / 5 * .94 + .06)}</div>
    <div class="big5">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= st.step ? 'on' : ''}"></i>`).join('')}</div>
    ${prize ? `<p>You unlocked <b>${prize.item.name}</b></p><div class="prize"></div>` : ''}${power ? '<p>Power cell charged: 1 free blast and 1 free hint</p>' : ''}
    <div class="sum">${ICON.coin}+${reward}</div><button class="btn wide" id="next">Next level</button>`, false));
  if (prize) el.querySelector('.prize').append(thumb(prize.slot, prize.item, 200));
  setTimeout(() => { const r = el.querySelector('.bigfig .fill'); if (r) r.style.y = 92 * (1 - (st.step + 1) / 5) + 'px'; }, 60);
  setCoins(from); setTimeout(() => { const s = el.querySelector('.sum'); if (s) flyCoins(s, from, coins()); }, 380);
  $('next').onclick = () => { play.tap(); shut(); if (me().keys >= 3) chestRoom(); else start(); };
}
function chestRoom() {
  const p = me(); let left = 3; p.keys = 0; save();
  const pool = [25, 40, 60, 80, 100, 150, 250, 'gift', 50].sort(() => Math.random() - .5);
  const keys = () => [0, 1, 2].map(i => ICON.key.replace('class=""', i < left ? 'class="on"' : '')).join('');
  const el = open(card('Treasure room', `<p>Three keys, three chests. Take your pick.</p><div class="keyrow">${keys()}</div><div class="chests">${pool.map((_, i) => `<button data-i="${i}" aria-label="Chest ${i + 1}">${ICON.chest}</button>`).join('')}</div><button class="btn wide" id="next" hidden>Next level</button>`, false));
  el.querySelector('.chests').onclick = e => {
    const b = e.target.closest('[data-i]'); if (!b || !left || b.classList.contains('open')) return;
    left--; play.chest(); b.classList.add('open'); let v = pool[b.dataset.i];
    if (v === 'gift') { const g = gift(1200); if (g) { unlock(g.slot, g.item.id); b.innerHTML = ''; b.append(thumb(g.slot, g.item)); b.insertAdjacentHTML('beforeend', `<small>${g.item.name}</small>`); } else v = 300; }
    if (typeof v === 'number') { earn(v); b.innerHTML = `<div>${ICON.coin}${v}</div>`; setCoins(coins()); play.coin(2); }
    el.querySelector('.keyrow').innerHTML = keys(); if (!left) $('next').hidden = false;
  };
  $('next').onclick = () => { play.tap(); shut(); start(); };
}
function cupCard() {
  const w = weekInfo();
  open(card('Weekly cup', `<div class="cupbig">${ICON.cup}</div><p>${w.wins} ${w.wins === 1 ? 'level' : 'levels'} finished this week. New cup in ${w.left}.</p>${CUP.map((c, i) => `<div class="tier"><span>${c.at} levels: ${c.coins} coins</span><div class="bar"><i style="width:${Math.min(100, w.wins / c.at * 100)}%"></i></div>${w.claimed & 1 << i ? '<em>Claimed</em>' : w.wins >= c.at ? `<button class="btn small" data-tier="${i}">Claim</button>` : `<em>${w.wins}/${c.at}</em>`}</div>`).join('')}`));
  layer.querySelectorAll('[data-tier]').forEach(b => { b.onclick = () => { const i = +b.dataset.tier, a = coins(); me().week.claimed |= 1 << i; earn(CUP[i].coins); play.buy(); flyCoins(b, a, coins()); setTimeout(cupCard, 60); }; });
}
function treasureCard() {
  const p = me(), st = stageOf(p.level), left = 5 - st.step, found = FIGURES.slice(0, Math.floor(p.best / 5)).map(f => f.name);
  open(card('Hidden treasure', `<div class="bigfig">${figure(st.fig, st.step / 5 * .94 + .06)}</div><p>Finish ${left} more ${left === 1 ? 'level' : 'levels'} to uncover it. Every treasure unlocks something new.</p>${found.length ? `<p><b>Found so far:</b> ${found.join(', ')}</p>` : ''}`));
}
function settings() {
  const sw = (id, on, cls = '') => `<button class="sw ${cls}" role="switch" id="${id}" aria-checked="${on}" aria-label="${id.slice(1)}"></button>`;
  open(card('Settings', `<div class="row"><span>Sound</span>${sw('sSound', me().sound)}</div><div class="row"><span>Vibration</span>${sw('sBuzz', me().buzz)}</div>
    <p>Swipe or use the arrow keys. R restarts the level.</p>`));
  $('sSound').onclick = () => { me().sound = sound.on = !me().sound; save(); wake(); play.tap(); $('sSound').ariaChecked = me().sound; };
  $('sBuzz').onclick = () => { me().buzz = sound.buzz = !me().buzz; save(); play.tap(); $('sBuzz').ariaChecked = me().buzz; };
}

// ---------- Shop ----------
let shop = null;
const thumbs = new Map();
function openShop(tabId = shop?.tab || 'ball') {
  if (S.won) return;
  const demo = new Scene(look(), { stop: () => {} });
  demo.load({ w: 7, h: 3, wall: Uint8Array.from([0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]), pad: Uint8Array.from({ length: 21 }, (_, i) => +(i === 17)), start: 14, key: -1 });
  open(`<div class="shop" role="dialog" aria-modal="true" aria-label="Shop"><div><header><button class="sqb" data-shut aria-label="Back to the game">${ICON.back}</button><h2>Shop</h2><div class="wallet">${ICON.coin}<b id="wal"></b></div></header>
    <div class="demo"><canvas id="demo"></canvas><b id="dName"></b></div><div class="tabs" role="tablist">${TABS.map(t => `<button role="tab" data-tab="${t.id}">${t.name}</button>`).join('')}</div><div class="grid" id="grid"></div><footer><button class="btn" id="buy"></button></footer></div></div>`,
    () => { shop = null; S.look = look(); hud(); layout(); });
  shop = { tab: tabId, sel: null, demo, view: R.view(), wait: .5, step: 0, cv: $('demo'), t: 0 };
  layer.querySelector('.tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { play.tap(); showTab(b.dataset.tab); } };
  $('grid').onclick = e => { const b = e.target.closest('[data-id]'); if (b) select(b.dataset.id); };
  $('buy').onclick = buy; showTab(tabId);
}
const tabNow = () => TABS.find(t => t.id === shop.tab), slotNow = () => tabNow().slot || tabNow().id;
function showTab(id) {
  shop.tab = id; const t = tabNow(), slot = slotNow();
  layer.querySelectorAll('[data-tab]').forEach(b => { b.ariaSelected = b.dataset.tab === id; if (b.dataset.tab === id) b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  $('grid').innerHTML = t.items.map(x => `<button class="item ${slot}" data-id="${x.id}"><i></i><span>${x.name}</span><em></em></button>`).join(''); $('grid').scrollTop = 0;
  t.items.forEach(x => { const k = slot + x.id; if (!thumbs.has(k)) thumbs.set(k, thumb(slot, x)); $('grid').querySelector(`[data-id="${x.id}"] i`).append(thumbs.get(k)); });
  shop.sel = t.items.some(x => x.id === me().eq[slot]) ? me().eq[slot] : null; shop.demo.look = look(); mark();
}
function mark() {
  const slot = slotNow(), eq = me().eq[slot], sel = shop.sel && find(slot, shop.sel), b = $('buy'); $('wal').textContent = coins();
  for (const x of tabNow().items) {
    const e = $('grid').querySelector(`[data-id="${x.id}"]`), have = owns(slot, x.id);
    e.classList.toggle('on', eq === x.id); e.classList.toggle('sel', shop.sel === x.id); e.lastElementChild.className = have ? 'have' : ''; e.lastElementChild.innerHTML = have ? (eq === x.id ? 'In use' : 'Owned') : ICON.coin + x.price;
  }
  $('dName').textContent = sel ? sel.name : tabNow().name;
  const can = sel && !owns(slot, sel.id); b.className = 'btn' + (can ? (coins() < sel.price ? ' poor' : '') : ' alt'); b.innerHTML = can ? `Unlock for ${ICON.coin}${sel.price}` : 'Back to the game';
}
function select(id) {
  const slot = slotNow(); shop.sel = id; shop.demo.look = { ...shop.demo.look, [slot]: find(slot, id) };
  if (owns(slot, id)) { me().eq[slot] = id; save(); } play.tap(); mark();
}
function buy() {
  const slot = slotNow(), x = shop.sel && find(slot, shop.sel);
  if (!x || owns(slot, x.id)) { play.tap(); shut(); return; }
  if (!spend(x.price)) { play.no(); toast(`You need ${x.price - coins()} more coins`); return; }
  unlock(slot, x.id); me().eq[slot] = x.id; save(); play.buy(); shop.demo.burst(3.5, 1.5, true); mark(); toast(`${x.name} unlocked!`);
}
const TOUR = ['right', 'up', 'left', 'right', 'down', 'left', 'up', 'right', 'down', 'left', 'up', 'down'];
function demoFrame(dt) {
  const d = shop.demo, cv = shop.cv, box = cv.clientWidth; if (!box) return;
  shop.t += dt; d.update(dt); if (!d.move && (shop.wait -= dt) < 0) { shop.wait = .34; d.push(TOUR[shop.step++ % TOUR.length]); if (shop.step % 24 === 0) { d.painted.fill(0); d.painted[d.pos] = 1; d.left = d.total - 1; d.paintV++; } }
  d.won = false; if (d.left <= 0) d.left = 1;
  if ((shop.skip = !shop.skip) && shop.drawn) return; shop.drawn = true;
  const k = Math.min(1.5, devicePixelRatio || 1), w = Math.round(Math.min(560, box) * k), h = Math.round(cv.clientHeight * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const cell = Math.floor(Math.min(w * .86 / 7, h * .76 / 3)); d.area = [-w / cell, -1, w / cell, 5];
  cv.getContext('2d').putImageData(R.sceneShot(shop.view, d, w, h, cell), 0, 0);
}

// ---------- Tools ----------
$('bGun').onclick = () => {
  if (S.won || S.move || S.shots.length || !S.left) return;
  const p = me(); if (p.guns) { p.guns--; save(); } else if (!spend(PRICE_GUN)) { play.no(); toast(`The blaster costs ${PRICE_GUN} coins`); return; }
  // Six tiles in a clump, starting from a random dry one.
  const dry = []; S.L.wall.forEach((w, i) => { if (!w && !S.painted[i]) dry.push(i); });
  const a = dry[Math.random() * dry.length | 0], X = i => i % S.L.w, Y = i => i / S.L.w | 0; dry.sort((i, j) => Math.hypot(X(i) - X(a), Y(i) - Y(a)) - Math.hypot(X(j) - X(a), Y(j) - Y(a)));
  const b = $('bGun').getBoundingClientRect(), o = R.main.org, c = R.main.cell; S.shoot(((b.right - 14) * dpr - o[0]) / c, ((b.top + 16) * dpr - o[1]) / c, dry.slice(0, 6)); play.gun(); hud();
};
$('bHint').onclick = () => {
  if (S.won || S.move || S.hint || S.shots.length) return;
  const m = nextMoves(S.L, S.pos, S.painted); if (!m) return;
  const p = me(); if (p.hints) { p.hints--; save(); } else if (!spend(PRICE_HINT)) { play.no(); toast(`A hint costs ${PRICE_HINT} coins`); return; }
  S.hint = (solve(S.L, S.pos, S.painted) || m).slice(0, 8); play.key(); hud(); tip('Follow the arrows', 2600);
};
const press = (id, f) => { $(id).onclick = () => { play.tap(); f(); }; };
press('bRestart', () => { if (!S.won) start(); }); press('bShop', () => openShop()); press('bSet', () => { if (!S.won) settings(); }); press('bCup', () => { if (!S.won) cupCard(); }); press('bFig', () => { if (!S.won) treasureCard(); }); press('coins', () => openShop());
press('keys', () => toast(me().keys >= 3 ? 'Finish the level to open the chests' : 'Roll over keys. Three open the treasure room')); press('bCell', () => toast(`${10 - me().cells % 10} more levels for a free blast and hint`));

// ---------- Input ----------
let at = null;
const go = d => { wake(); if (layer.firstChild) return; if (S.push(d) && !started) { started = true; clearTimeout(tipT); tipT = setTimeout(() => tip(''), 1600); } };
board.addEventListener('pointerdown', e => { wake(); at = [e.clientX, e.clientY]; try { board.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } });
board.addEventListener('pointermove', e => {
  if (!at) return; const dx = e.clientX - at[0], dy = e.clientY - at[1];
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  at = [e.clientX, e.clientY]; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
  // One long drag is one push; turning the finger starts another.
  if (d !== at.last && d !== lastDrag) { lastDrag = d; go(d); }
});
let lastDrag = null;
for (const k of ['pointerup', 'pointercancel']) board.addEventListener(k, () => { at = null; lastDrag = null; });
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right' };
addEventListener('keydown', e => {
  if (e.code === 'Escape' && layer.querySelector('[data-shut]')) { shut(); return; }
  if (layer.firstChild || e.ctrlKey || e.metaKey || e.altKey) return;
  if (KEYS[e.code]) { e.preventDefault(); if (!e.repeat) go(KEYS[e.code]); } else if (e.code === 'KeyR' && !S.won) { play.tap(); start(); }
});
addEventListener('pointerdown', wake, { capture: true });

// ---------- Loop ----------
let last = performance.now(), slow = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const raw = (now - last) / 1000; last = now; const dt = Math.min(.04, Math.max(.001, raw));
  if (shop) { demoFrame(dt); return; }
  S.update(dt); R.render(R.main, S);
  if (raw < .2) { slow += raw; if (++frames === 90) { const avg = slow / 90; if (avg > .026 && scaleDown > .5) { scaleDown *= .8; S.quality = Math.max(.4, S.quality * .8); layout(); } frames = slow = 0; } }
}
start(true); requestAnimationFrame(frame);
// Progress came in from the account: on to the level that is next now.
box.onAccount(() => { if (S.won || shop) return; if (me().level !== at0) start(); else { S.look = look(); hud(); } });
if (location.hash === '#dev') window.rollsplash = { S, R, me, save, start, solve, openShop, chestRoom, settings, frame, look };
