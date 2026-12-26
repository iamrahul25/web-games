// Screens, saving, rewards and the flow of a level.
import { Game, K, S, HUMBUG_NEED } from './engine.js';
import { LEVELS, UNLOCK } from './levels.js';
import { Board, NAMES } from './board.js';
import { Sound } from './audio.js';
import { WORLDS, worldOf, stopOf, TIERS, NEWS } from './worlds.js';
import { box, COUNT, dayOf, isOpen, upAfter as upFrom } from './save.js';

const $ = s => document.querySelector(s), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const fmt = n => n.toLocaleString('en-US'), wait = ms => new Promise(r => setTimeout(r, ms));

// ---- save ----
const me = box.save, save = box.store, site = window.GS; // site: tells the page around the game what happens (/shared/gshell.js)
const starsTotal = () => Object.values(me.stars).reduce((a, b) => a + b, 0);
const open = n => isOpen(me, n), upAfter = n => upFrom(me, n);
const now = () => me.at || me.top, reach = () => Math.max(me.top, me.at, ...Object.keys(me.stars).map(Number));

const snd = new Sound(); snd.levels(me.music, me.sfx);
const buzz = p => { if (me.buzz && !me.calm) try { navigator.vibrate?.(p); } catch { } };
const wake = () => snd.wake(); addEventListener('pointerdown', wake, true); addEventListener('keydown', wake, true);
addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('.quiet')) snd.play('tap'); }, true);
document.addEventListener('visibilitychange', () => snd.hush(document.hidden));

// ---- little pictures ----
let SLOT = {};
const MADE = { jam: 1, honey: 1, portal: 1, belt: 1, ginger: 1, score: 1 };
const ic = (n, cls = '') => MADE[n] ? `<span class="ic ${n} ${cls}"></span>` : `<span class="ic ${cls}" style="background-position:${(SLOT[n] & 7) / 7 * 100}% ${(SLOT[n] >> 3) / 7 * 100}%"></span>`;
const goalIcon = t => t[0] === 'c' && t.length === 2 ? NAMES[+t[1]] : { frost: 'frost2', wheel: 'wheel', bag: 'bag2', stripe: 'hearth', wrap: 'heartw', saucer: 'hearts', gob: 'gob', choc: 'choc', apple: 'apple', lock: 'lock' }[t] || t;
const GOALNAME = { jam: 'jam squares', frost: 'icing', apple: 'toffee apples', lock: 'bootlaces', choc: 'chocolate', wheel: 'licorice wheels', bag: 'paper bags', stripe: 'striped sweets', wrap: 'wrapped sweets', saucer: 'flying saucers', gob: 'gobstoppers', ginger: 'gingerbread', honey: 'squares of honey', score: 'points', c0: 'hearts', c1: 'orange slices', c2: 'stars', c3: 'leaves', c4: 'rings', c5: 'plum squares' };
const TOOLS = { hammer: { n: 'Toffee hammer', d: 'Smash any one square.', img: 'hammer', at: 8, cost: 80 }, tongs: { n: 'Tongs', d: 'Swap any two neighbors, match or not. Costs no move.', img: 'tongs', at: 14, cost: 70 }, pin: { n: 'Rolling pin', d: 'Roll one whole row flat.', img: 'pin', at: 22, cost: 110 }, shake: { n: 'Shake the jar', d: 'Mix up every loose sweet.', img: 'shake', at: 30, cost: 50 } };
const PRE = { duo: { n: 'Stripe and wrap', ic: 'orangeh', give: [S.H, S.WRAP], cost: 70 }, ufo: { n: 'Two flying saucers', ic: 'rings', give: [S.SAUCER, S.SAUCER], cost: 60 }, gob: { n: 'Gobstopper', ic: 'gob', give: [S.GOB], cost: 100 } };
const PRE_AT = 12;

// ---- screens ----
let screen = 'home', skyI = 0, skyNow = '';
function sky(w) { if (skyNow === w.id) return; skyNow = w.id; const a = document.querySelectorAll('#sky i'); skyI ^= 1; a[skyI].style.backgroundImage = `url(art/world-${w.id}.webp)`; a[skyI].classList.add('on'); a[skyI ^ 1].classList.remove('on'); }
async function show(name, before) {
  const w = $('#wipe'); if (!me.calm) { w.className = 'in'; await wait(330); }
  before?.(); document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === name)); screen = name; if (!me.calm) { w.className = 'out'; }
}

// ---- dialogs ----
let closing = 0, onEsc = null;
function dialog(html, { wide = false, esc = null } = {}) {
  const m = $('#modal'); closing++; m.innerHTML = `<div class="bag ${wide ? 'wide' : ''}"><div class="label">${html}</div></div>`; m.classList.remove('off'); m.classList.add('on'); onEsc = esc; snd.play('open'); const f = m.querySelector('[data-first]') || m.querySelector('button'); f?.focus({ preventScroll: true }); f?.blur(); return m;
}
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && onEsc === shut) shut(); });
function shut() { const m = $('#modal'), id = ++closing; onEsc = null; m.classList.add('off'); m.classList.remove('on'); return wait(180).then(() => { if (id === closing) { m.innerHTML = ''; m.classList.remove('off'); } }); }
const pick = (m, map) => { m.onclick = e => { const b = e.target.closest('[data-do]'); if (b && map[b.dataset.do]) map[b.dataset.do](b); }; };
const ask = (html, o = {}) => new Promise(r => { const m = dialog(html, { ...o, esc: () => r(o.escTo ?? null) }); m.onclick = e => { const b = e.target.closest('[data-do]'); if (b) r(b.dataset.do); }; });

function coins(n) { me.coins += n; save(); paintPurse(); }
function paintPurse() { $('#purse b').textContent = fmt(me.coins); const t = starsTotal(); $('#jar b').textContent = fmt(t); $('#treat').classList.toggle('ripe', me.day !== today()); }
const today = () => dayOf();
const rewardHTML = r => r.map(([k, n]) => `<span>${k === 'coins' ? '<img src="art/coin.webp" alt="coins">' : TOOLS[k] ? `<img src="art/${TOOLS[k].img}.webp" alt="${TOOLS[k].n}">` : ic(PRE[k].ic)}+${n}</span>`).join('');
const give = r => { for (const [k, n] of r) { if (k === 'coins') me.coins += n; else if (TOOLS[k]) me.tools[k] += n; else me.pre[k] += n; } save(); paintPurse(); };
const randomTool = () => { const a = Object.keys(TOOLS).filter(k => reach() >= TOOLS[k].at).concat(reach() >= PRE_AT ? Object.keys(PRE) : []); return a.length ? a[(Math.random() * a.length) | 0] : null; };

// ---- map ----
const STEP = 100, PER = 20, STOPS = COUNT / PER, CH = STEP * PER + 150; let chunks = new Map(), mapW = 0;
const amp = () => Math.min(mapW * .30, 310), wave = n => Math.sin(n * .56) * (.78 + .22 * Math.sin(n * .171 + 1)) * amp();
const nodeY = n => STOPS * CH + 260 - (((n - 1) / PER) | 0) * CH - 150 - ((n - 1) % PER) * STEP - 50, nodeX = n => mapW / 2 + wave(n);
function buildChunk(s) {
  const wi = (s / 5) | 0, w = WORLDS[wi], top = nodeY((s + 1) * PER) - 50, d = document.createElement('section'); d.className = 'stop'; d.style.cssText = `top:${top}px;height:${CH}px;--m1:${w.map[0]};--m2:${w.map[1]};--m3:${w.map[2]};--edge:${w.edge};--rim:${w.rim}`;
  const a = s * PER + 1, b = a + PER - 1, P = []; for (let n = a - 2; n <= b + 2; n++) if (n >= 1 && n <= COUNT) P.push([nodeX(n), nodeY(n) - top, n]);
  let path = `M${P[0][0]},${P[0][1]}`; for (let i = 0; i < P.length - 1; i++) { const p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, P.length - 1)]; path += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
  let h = `<svg class="way" width="${mapW}" height="${CH}" fill="none" stroke-linecap="round"><path d="${path}" stroke="rgba(74,18,56,.20)" stroke-width="50" transform="translate(0 9)"/><path d="${path}" stroke="${w.road}" stroke-width="48"/><path d="${path}" stroke="${w.edge}" stroke-width="40" stroke-dasharray="15 19" stroke-linecap="butt" opacity=".9"/><path d="${path}" stroke="${w.road}" stroke-width="29"/></svg>`;
  let r = s * 97 + 11; const rnd = () => { r = (r * 16807 + 7) % 2147483647; return (r % 10007) / 10007; }; const big = mapW > 760, L = [];
  for (let i = 0; i < PER; i += big ? 1 : 2) { const n = a + i, x = nodeX(n), y = nodeY(n) - top + 52; for (const side of [-1, 1]) { const room = side < 0 ? x - 74 : mapW - x - 74; if (room < 66 || rnd() < (big ? .30 : .12)) continue; const size = big ? 90 + rnd() * 66 : 74 + rnd() * 34, off = 74 + size * .36 + rnd() * Math.max(room - size * .75, 0) * .92; L.push([x + side * off, y + rnd() * 44, size, w.props[(rnd() * 4) | 0]]); } }
  L.sort((p, q) => p[1] - q[1]); for (const [x, y, z, p] of L) h += `<img class="prop" src="art/prop-${p}.webp" alt="" loading="lazy" width="${z | 0}" height="${z * 4 / 3 | 0}" style="left:${x | 0}px;top:${y | 0}px">`;
  for (let n = a; n <= b; n++) { const t = LEVELS[n - 1].t, k = me.stars[n] || 0, here = n === now(); h += `<button class="lv t${t} ${here ? 'now' : open(n) ? '' : 'shut'}" data-n="${n}" style="left:${nodeX(n).toFixed(0)}px;top:${(nodeY(n) - top).toFixed(0)}px" aria-label="Level ${n}, ${TIERS[t]}${k ? `, ${k} stars` : open(n) ? '' : ', locked'}"><span>${n}</span>${k ? `<span class="st">${[0, 1, 2].map(i => `<img src="art/${i < k ? 'goldstar' : 'nostar'}.webp" alt="">`).join('')}</span>` : ''}</button>`; }
  h += `<div class="sign"><b>${stopOf(a)}</b><small>Levels ${a} to ${b}</small></div>`;
  if (s % 5 === 0 && s) { const c = Math.ceil(mapW / 90); let q = 'M0,1'; for (let i = 0; i < c; i++) q += `q45,${i % 2 ? 62 : 86} 90,0`; h = `<svg class="wave"><path d="${q}V50H0Z" fill="${WORLDS[wi - 1].map[0]}"/></svg>` + h; d.classList.add('edge'); }
  d.style.zIndex = STOPS - s; d.innerHTML = h; return d;
}
function paintMap() {
  const sc = $('#scroll'), y = sc.scrollTop, hh = sc.clientHeight, on = new Set(); for (let s = 0; s < STOPS; s++) { const top = nodeY((s + 1) * PER) - 50; if (top < y + hh + 500 && top + CH > y - 500) on.add(s); }
  for (const [s, d] of chunks) if (!on.has(s)) { d.remove(); chunks.delete(s); } for (const s of on) if (!chunks.has(s)) { const d = buildChunk(s); chunks.set(s, d); $('#road').append(d); }
  const n = Math.max(1, Math.min(COUNT, Math.round(((STOPS * CH + 260 - (y + hh * .55)) / CH) * PER))), w = worldOf(n); $('#mapWorld').textContent = w.name; $('#mapStop').textContent = stopOf(n); $('#road').style.background = WORLDS[0].map[0];
}
function openMap(focus = now(), hop = false) {
  mapW = $('#map').clientWidth || innerWidth; for (const d of chunks.values()) d.remove(); chunks.clear(); $('#road').style.height = STOPS * CH + 260 + 'px'; $('#rider')?.remove();
  const r = el('<img id="rider" src="art/bug-fly.webp" alt="">'), from = hop && focus > 1 ? focus - 1 : focus; r.style.left = nodeX(from) + 'px'; r.style.top = nodeY(from) + 'px'; $('#road').append(r); if (hop) setTimeout(() => { r.style.left = nodeX(focus) + 'px'; r.style.top = nodeY(focus) + 'px'; snd.play('bug'); }, 650);
  $('#scroll').scrollTop = nodeY(focus) - $('#scroll').clientHeight * .55; paintMap(); paintPurse(); $('#next').textContent = `Play ${now()}`; $('#next').hidden = false; sky(worldOf(focus)); const w = worldOf(focus); snd.setWorld(WORLDS.indexOf(w), w);
}
const goMap = (focus, hop) => show('map', () => openMap(focus, hop));
$('#scroll').addEventListener('scroll', () => { if (screen === 'map') paintMap(); }, { passive: true });
$('#road').addEventListener('click', e => { const b = e.target.closest('.lv'); if (!b) return; const n = +b.dataset.n; if (open(n)) preLevel(n); else { snd.play('no'); b.animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '7deg' }, { rotate: '0deg' }], 260); } });
$('#next').onclick = () => preLevel(now()); $('#toHome').onclick = () => show('home'); $('#gear').onclick = () => settings(); $('#purse').onclick = () => shop(); $('#jar').onclick = () => jarDialog(); $('#treat').onclick = () => treat(); $('#worlds').onclick = () => worldList();
$('#pickworld').onclick = () => { snd.startMusic(); goMap().then(worldList); };
$('#go').onclick = () => { snd.startMusic(); if (now() === 1 && !me.seen.start) { me.seen.start = 1; save(); play(1); } else goMap(); };

function worldList() {
  const m = dialog(`<h2>Ten worlds</h2><div class="wl">${WORLDS.map((w, i) => { const a = i * 100 + 1, ok = open(a); let s = 0; for (let n = a; n < a + 100; n++) s += me.stars[n] || 0; return `<button data-do="go" data-i="${i}" ${ok ? '' : 'disabled'}><i style="background-image:url(art/world-${w.id}.webp)"></i><span><b>${w.name}</b><small>${a} to ${a + 99}</small></span><em>${ok ? `<img src="art/goldstar.webp" alt="">${s}` : 'Locked'}</em></button>`; }).join('')}</div><div class="row"><button class="sweet plain small" data-do="x" data-first>Close</button></div>`, { wide: true, esc: shut });
  pick(m, { x: shut, go: b => { const i = +b.dataset.i; shut(); const a = i * 100 + 1; me.at = me.stars[a] ? Math.min(upAfter(a), a + 99) : a; save(); goMap(me.at); } });
}
function shop(after) {
  const items = [...Object.entries(TOOLS).filter(([k, t]) => reach() >= t.at).map(([k, t]) => [k, t, `<img src="art/${t.img}.webp" alt="" style="width:52px;height:52px;object-fit:contain">`]), ...(reach() >= PRE_AT ? Object.entries(PRE).map(([k, t]) => [k, { ...t, d: 'Starts the level on the board.' }, ic(t.ic)]) : [])];
  const m = dialog(`<h2>The counter</h2><p>You have <b>${fmt(me.coins)}</b> coins. Win levels to earn more.</p><div class="guide">${items.map(([k, t, pic]) => `<div style="grid-template-columns:52px 1fr auto">${pic}<span><b>${t.n}</b><small>${t.d} You have ${TOOLS[k] ? me.tools[k] : me.pre[k]}.</small></span><button class="sweet gold small" data-do="buy" data-k="${k}" ${me.coins < t.cost ? 'disabled' : ''}><img src="art/coin.webp" alt="">${t.cost}</button></div>`).join('') || '<p>New tools arrive as you play. The first is at level 8.</p>'}</div><div class="row"><button class="sweet plain small" data-do="x" data-first>Close</button></div>`, { wide: true, esc: () => { shut(); after?.(); } });
  pick(m, { x: () => { shut(); after?.(); }, buy: b => { const k = b.dataset.k, t = TOOLS[k] || PRE[k]; if (me.coins < t.cost) return; me.coins -= t.cost; give([[k, 1]]); snd.play('coin'); shop(after); } });
}
function jarDialog() {
  const t = starsTotal(), due = Math.floor(t / 20) - me.jar, m = dialog(`<div class="new"><img src="art/shake.webp" alt=""></div><h2>Star jar</h2><p>${due > 0 ? `The jar is full. ${due > 1 ? `That is ${due} jars to open.` : 'Time to open it.'}` : `Every 20 stars fills a jar. This one has <b>${t % 20}</b> of 20.`}</p><div class="loot" id="lt"></div><div class="row">${due > 0 ? '<button class="sweet gold" data-do="open" data-first>Open it</button>' : '<button class="sweet plain small" data-do="x" data-first>Close</button>'}</div>`, { esc: shut });
  pick(m, { x: shut, open: b => { me.jar++; const k = randomTool(), r = [['coins', 60]]; if (k) r.push([k, 1]); give(r); snd.play('goaldone'); buzz(30); $('#lt').innerHTML = rewardHTML(r); b.dataset.do = 'again'; b.textContent = 'Lovely'; }, again: () => { if (Math.floor(starsTotal() / 20) > me.jar) jarDialog(); else shut(); } });
}
function treat() {
  if (me.day === today()) { const m = dialog(`<img class="face" src="art/bug-idle.webp" alt=""><h2>All gone for today</h2><p>There is a new treat every day. Come back tomorrow.</p><div class="row"><button class="sweet plain small" data-do="x">Close</button></div>`, { esc: shut }); pick(m, { x: shut }); return; }
  const m = dialog(`<h2>Daily treat</h2><p>Pick a bag, any bag.</p><div class="pickbag">${[0, 1, 2].map(i => `<button data-do="bag" aria-label="Bag ${i + 1}">${ic('bag1')}</button>`).join('')}</div><div class="loot" id="lt"></div><div class="row" id="rw"></div>`, { esc: shut });
  pick(m, { x: shut, bag: b => { if (me.day === today()) return; me.day = today(); const k = randomTool(), r = [['coins', 40 + ((Math.random() * 5) | 0) * 20]]; if (k) r.push([k, 1]); give(r); snd.play('bag', 0); buzz(30); m.querySelectorAll('.pickbag button').forEach(x => { x.style.animation = 'none'; x.style.opacity = x === b ? 1 : .3; }); b.innerHTML = ic('bag3'); b.animate([{ scale: 1 }, { scale: 1.4, rotate: '8deg' }, { scale: 1 }], 420); $('#lt').innerHTML = rewardHTML(r); $('#rw').innerHTML = '<button class="sweet" data-do="x">Lovely</button>'; } });
}
function sweetsGuide(back) {
  const row = (i, t, d) => `<div>${ic(i)}<span><b>${t}</b><small>${d}</small></span></div>`;
  const m = dialog(`<h2>Making specials</h2><div class="guide">${row('orangeh', 'Striped', 'Four in a line. Clears a whole row or column.')}${row('heartw', 'Wrapped', 'An L or a T of five. Bursts twice.')}${row('gob', 'Gobstopper', 'Five in a line. Swap it with a sweet to clear that color.')}${Math.max(reach(), lv) >= UNLOCK.saucer ? row('hearts', 'Flying saucer', 'Four in a square. Flies to what you need most.') : ''}</div><p style="margin-top:14px"><b>Swap two specials together</b> for something much bigger. Try two gobstoppers.</p><div class="row"><button class="sweet small" data-do="x" data-first>Got it</button></div>`, { esc: back }); pick(m, { x: back });
}
function settings(inGame) {
  const sw = (k, on) => `<button class="sw" role="switch" aria-checked="${on}" data-do="sw" data-k="${k}"></button>`, back = () => inGame ? pauseMenu() : shut();
  const m = dialog(`<h2>Settings</h2><div class="set"><label for="vm">Music</label><input id="vm" type="range" min="0" max="1" step=".05" value="${me.music}"><label for="vs">Sounds</label><input id="vs" type="range" min="0" max="1" step=".05" value="${me.sfx}"><span>Vibration</span>${sw('buzz', me.buzz)}<span>Calm motion</span>${sw('calm', me.calm)}<span>Open every level</span>${sw('all', me.all)}</div><div class="row"><button class="sweet small" data-do="x" data-first>Done</button><button class="sweet mint small" data-do="how">Special sweets</button></div>`, { esc: back });
  m.oninput = e => { if (e.target.id === 'vm') me.music = +e.target.value; else if (e.target.id === 'vs') { me.sfx = +e.target.value; snd.play('pop', 2); } snd.levels(me.music, me.sfx); save(); };
  pick(m, { x: back, how: () => sweetsGuide(() => settings(inGame)), sw: b => { const k = b.dataset.k; me[k] = !me[k]; b.setAttribute('aria-checked', me[k]); if (k === 'calm') { board.calm = me.calm; document.body.classList.toggle('calm', me.calm); } if (k === 'all' && screen === 'map') { const y = $('#scroll').scrollTop; openMap(); $('#scroll').scrollTop = y; } save(); } });
}

// ---- before a level ----
function wantsHTML(L) { return `<div class="wants">${L.g.map(([t, n]) => `<div class="want">${ic(goalIcon(t))}${fmt(n)}</div>`).join('')}</div>`; }
function preLevel(n) {
  const L = LEVELS[n - 1], on = new Set(), pre = Math.max(reach(), n) >= PRE_AT; if (n >= PRE_AT && !me.gave.pre) { me.gave.pre = 1; for (const k in PRE) me.pre[k] += 2; save(); }
  const draw = () => { const k = me.stars[n] || 0, m = dialog(`<p class="kicker">${stopOf(n)}</p><h2>Level ${n}</h2><span class="tier t${L.t}">${TIERS[L.t]}</span>${k ? `<div class="row" style="gap:0;margin-top:8px">${[0, 1, 2].map(i => `<img src="art/${i < k ? 'goldstar' : 'nostar'}.webp" alt="" width="38" height="38">`).join('')}</div>` : ''}${wantsHTML(L)}<p>${L.g.map(([t, c]) => `${fmt(c)} ${c === 1 ? GOALNAME[t].replace(/s$/, '') : GOALNAME[t]}`).join(', ')} in ${L.m} moves</p>${pre ? `<p class="mini">Start with something extra?</p><div class="pre">${Object.entries(PRE).map(([q, t]) => `<button data-do="pre" data-k="${q}" class="${on.has(q) ? 'on' : ''}" aria-pressed="${on.has(q)}" aria-label="${t.n}">${ic(t.ic)}<i>${on.has(q) ? 'On' : me.pre[q] || `<img src="art/coin.webp" alt="">${t.cost}`}</i></button>`).join('')}</div>` : ''}${me.streak ? `<p class="mini">Winning streak: ${Math.min(me.streak, 3)} free special${me.streak > 1 ? 's' : ''} to start</p>` : ''}<div class="row"><button class="sweet plain small" data-do="x">Back</button><button class="sweet" data-do="go" data-first>Play</button></div>`, { esc: leave });
    pick(m, { x: leave, go: () => { for (const q of on) me.pre[q]--; save(); shut(); play(n, [...on]); }, pre: b => { const q = b.dataset.k; if (on.has(q)) on.delete(q); else { if (!me.pre[q]) { if (me.coins < PRE[q].cost) { snd.play('no'); b.animate([{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], 220); return; } me.coins -= PRE[q].cost; me.pre[q]++; save(); paintPurse(); snd.play('coin'); } on.add(q); } const y = m.querySelector('.label').scrollTop; repaint(m, y); } }); };
  const repaint = (m, y) => { m.querySelectorAll('.pre button').forEach(b => { const q = b.dataset.k, o = on.has(q); b.classList.toggle('on', o); b.setAttribute('aria-pressed', o); b.querySelector('i').innerHTML = o ? 'On' : me.pre[q] || `<img src="art/coin.webp" alt="">${PRE[q].cost}`; }); };
  const leave = () => { shut(); if (screen !== 'map') goMap(n); }; draw();
}

// ---- playing ----
let G = null, lv = 0, turnBusy = false, over = false, used = 0, bought = 0, tongA = -1, starsOn = 0, quick = 0, since = 0;
const spots = [];
const board = new Board($('#cv'), {
  touch: $('#touch'), rect: () => { const s = $('#game').getBoundingClientRect(), b = $('#boardbox').getBoundingClientRect(); return { W: s.width, H: s.height, x: b.left - s.left, y: b.top - s.top, w: b.width, h: b.height }; },
  snd: (...a) => snd.play(...a), buzz, wake, swap: (a, b) => swap(a, b), useTool: (t, c) => useTool(t, c), rush: () => { say('rush', 1); snd.play('rush'); }, note: t => tip(t, 1700),
  score: t => setScore(t), goalSpot: i => spots[i], goal: (i, left) => setGoal(i, left), movesLeft: n => { $('#moves b').textContent = n; },
  spot: k => { const r = $(k === 'moves' ? '#moves' : '.bugbtn')?.getBoundingClientRect(); return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: innerWidth / 2, y: innerHeight }; },
});
board.calm = me.calm; document.body.classList.toggle('calm', me.calm);

function measure() { const s = $('#game').getBoundingClientRect(); document.querySelectorAll('#goals .goal').forEach((g, i) => { const r = g.querySelector('.ic').getBoundingClientRect(); spots[i] = { x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2, r: r.width * .5 }; }); if (board.G) board.layout(); }
addEventListener('resize', () => { if (screen === 'game') measure(); else if (screen === 'map') { clearTimeout(measure.t); measure.t = setTimeout(() => { const n = Math.round(($('#road').clientHeight - 0 - $('#scroll').scrollTop)); if (Math.abs(mapW - $('#map').clientWidth) > 2) openMap(); }, 160); } });
new ResizeObserver(() => { if (screen === 'game') measure(); }).observe($('#boardbox'));

function setScore(t) {
  $('#score').textContent = fmt(t); const [a, b, c] = G.L.s, k = t < c ? t / c : 1; $('#meter i').style.width = Math.min(100, k * 100) + '%'; const n = t >= c ? 3 : t >= b ? 2 : t >= a ? 1 : 0;
  if (n > starsOn) { for (let i = starsOn; i < n; i++) { const m = $('#meter').querySelectorAll('img')[i]; m.src = 'art/goldstar.webp'; m.classList.add('on'); } if (!G.finaleOn) snd.play('goaldone'); starsOn = n; }
  G.L.g.forEach(([type, n], i) => { if (type === 'score') { const left = Math.max(0, n - t); setGoal(i, left); } });
}
function setGoal(i, left) { const g = $('#goals').children[i]; if (!g || g.classList.contains('ok')) return; const s = g.querySelector('span:last-child'), was = +g.dataset.n; if (left >= was && was !== left) return; if (was === left) return; g.dataset.n = left; s.textContent = fmt(left); g.classList.remove('bump'); void g.offsetWidth; g.classList.add('bump'); if (G.L.g[i][0] !== 'score') snd.play('goal', left); if (!left) { g.classList.add('ok'); g.setAttribute('aria-label', 'done'); snd.play('goaldone'); } }
function setMoves() { const m = $('#moves'); m.querySelector('b').textContent = Math.max(0, G.moves); m.querySelector('small').textContent = G.moves === 1 ? 'move' : 'moves'; m.classList.toggle('low', G.moves <= 5 && !G.finaleOn && !G.done()); }
function setBug() { const b = $('.bugbtn'); if (!b) return; const k = Math.min(1, G.charge / HUMBUG_NEED), c = b.querySelector('circle + circle'); c.style.strokeDashoffset = 100 - k * 100; const f = k >= 1 && lv >= 10; if (f && !b.classList.contains('full')) { snd.play('ready'); b.querySelector('img').src = 'art/bug-happy.webp'; if (!me.seen.bug) { me.seen.bug = 1; save(); tip('My tank is full. Tap me and I will drop three special sweets!', 4200); } } if (!f) b.querySelector('img').src = 'art/bug-idle.webp'; b.classList.toggle('full', f); }
function setTools() {
  const fav = ['#ff2348', '#ff7a12', '#ffcb14', '#10b52c', '#1c86ff', '#a02cf0'][G.fav];
  $('#tools').innerHTML = `<button class="bugbtn ${lv < 10 ? 'shut' : ''}" data-t="bug" style="--fav:${fav}" aria-label="Humbug"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="44" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><img src="art/bug-idle.webp" alt="">${ic(NAMES[G.fav])}</button>` + Object.entries(TOOLS).map(([k, t]) => `<button class="tool ${lv < t.at && reach() < t.at ? 'shut' : me.tools[k] ? '' : 'none'}" data-t="${k}" aria-label="${t.n}, ${me.tools[k]} left"><img src="art/${t.img}.webp" alt=""><i>${me.tools[k] || '+'}</i></button>`).join(''); setBug();
}
let tipT; function tip(t, ms = 0, face = 'idle') { clearTimeout(tipT); const e = $('#tip'); if (!t) { e.classList.remove('on'); return; } e.querySelector('p').textContent = t; e.querySelector('img').src = `art/bug-${face}.webp`; e.classList.add('on'); if (ms) tipT = setTimeout(() => e.classList.remove('on'), ms); }
function say(k, v) { const i = el(`<img src="art/say-${k}.webp" alt="${k}">`); $('#say').replaceChildren(i); setTimeout(() => i.remove(), 1300); if (k !== 'rush') snd.play('say', v); }

const FEATS = L => { const f = []; const b = L.b, g = L.g.map(x => x[0]); if (g.includes('jam')) f.push('jam'); if (/[1-5]/.test(b)) f.push('frost'); if (/[2-5]/.test(b)) f.push('thick'); if (g.includes('apple')) f.push('apple'); if (L.sq) f.push('saucer'); if (/l/.test(b)) f.push('lock'); if (!L.gi && L.u && /2/.test(L.u)) f.push('jam2'); if (/c/.test(b)) f.push('choc'); if (L.gi) f.push('ginger'); if (/w/.test(b) || L.sw) f.push('wheel'); if (L.po) f.push('portal'); if (g.includes('honey')) f.push('honey'); if (/b/.test(b)) f.push('bag'); if (/t/.test(b) || L.st) f.push('fizz'); if (L.be) f.push('belt'); if (/p/.test(b)) f.push('pot'); return f; };
async function news() {
  const shelf = (title, rows) => ask(`<p class="kicker">New on the shelf</p><h2>${title}</h2><div class="guide" style="--jam:${worldOf(lv).jam}">${rows.map(([pic, n, d]) => `<div>${pic}<span><b>${n}</b><small>${d}</small></span></div>`).join('')}</div><div class="row"><button class="sweet" data-do="x">Got it</button></div>`, { wide: true }).then(shut);
  const gifts = Object.entries(TOOLS).filter(([k, t]) => lv >= t.at && !me.gave[k]); if (gifts.length > 1) { for (const [k] of gifts) { me.gave[k] = 1; me.tools[k] += 3; } save(); setTools(); await shelf('Your tools, three of each', gifts.map(([, t]) => [`<img src="art/${t.img}.webp" alt="" style="width:52px;height:52px;object-fit:contain">`, t.n, t.d])); }
  for (const [k, t] of Object.entries(TOOLS)) if (lv >= t.at && !me.gave[k]) { me.gave[k] = 1; me.tools[k] += 3; save(); setTools(); await ask(`<p class="kicker">New tool</p><div class="new"><img src="art/${t.img}.webp" alt=""></div><h2>${t.n}</h2><p>${t.d} Here are three to start you off.</p><div class="row"><button class="sweet" data-do="x">Lovely</button></div>`); await shut(); }
  if (lv >= 10 && !me.gave.bug) { me.gave.bug = 1; save(); await ask(`<p class="kicker">New friend</p><img class="face" src="art/bug-happy.webp" alt=""><h2>Humbug</h2><p>Clear his favorite sweet to fill him up. Then tap him and he drops three specials on the board.</p><div class="row"><button class="sweet" data-do="x">Hello, Humbug</button></div>`); await shut(); }
  const fresh = FEATS(G.L).filter(f => !me.seen[f]); if (fresh.length > 2) { for (const f of fresh) me.seen[f] = 1; save(); await shelf('What is on this tray', fresh.map(f => [ic(NEWS[f][2]), NEWS[f][0], NEWS[f][1]])); }
  for (const f of FEATS(G.L)) if (!me.seen[f]) { me.seen[f] = 1; save(); const [n, d, i] = NEWS[f]; await ask(`<p class="kicker">New on the shelf</p><div class="new" style="--jam:${worldOf(lv).jam}">${ic(i)}</div><h2>${n}</h2><p>${d}</p><div class="row"><button class="sweet" data-do="x">Got it</button></div>`); await shut(); }
}
const LESSON = { 1: 'Swipe a sweet to swap it with its neighbor. Line up three the same.', 2: 'Four in a line makes a striped sweet. It clears a whole row or column.', 4: 'Five in an L or a T makes a wrapped sweet. It bursts twice!', 7: 'Five in a straight line makes a gobstopper, the best sweet in the shop.', 9: 'Try swapping two special sweets together.' };

async function play(n, pre = []) {
  lv = n; if (!me.stars[n]) { me.at = n; save(); } site?.level(n); since = Date.now(); const L = LEVELS[n - 1], w = worldOf(n); over = false; used = 0; bought = 0; starsOn = 0; tongA = -1; quick = 0; turnBusy = true; board.gone = 2; board.slow = 1; board.guide = null;
  G = new Game(L, (Math.random() * 4294967295) >>> 0); if (n >= UNLOCK.saucer && !L.sq) G.L.sq = 1;
  await show('game', () => {
    sky(w); snd.setWorld(WORLDS.indexOf(w), w); snd.startMusic(); const r = document.documentElement.style; r.setProperty('--rim', w.rim); r.setProperty('--tray', w.tray); r.setProperty('--jam', w.jam);
    $('#lvName').textContent = `Level ${n}`; $('#lvTier').textContent = `${TIERS[L.t]} · ${stopOf(n)}`; $('#goals').innerHTML = L.g.map(([t, c]) => `<div class="goal ${L.g.length > 2 ? 'many' : ''}" data-n="${c}" aria-label="${GOALNAME[t]}">${ic(goalIcon(t))}<span>${fmt(c)}</span></div>`).join('');
    const [a, b, c] = L.s; [a, b, c].forEach((v, i) => { const m = $('#meter').querySelectorAll('img')[i]; m.style.left = (i === 2 ? 96 : v / c * 96) + '%'; m.src = 'art/nostar.webp'; m.classList.remove('on'); }); $('#meter i').style.width = 0; $('#score').textContent = 0; $('#say').innerHTML = ''; tip(''); setMoves(); setTools();
  });
  measure(); if (!me.calm) await wait(280); await news(); board.start(G, w); measure(); await board.intro();
  const free = [...pre.flatMap(k => PRE[k].give), ...[S.H, S.WRAP, S.V].slice(0, Math.min(me.streak, 3))]; if (free.length) await board.play(G.tool('start', free));
  if (LESSON[n] && !me.stars[n]) { tip(LESSON[n], n === 1 ? 0 : 5200); if (n === 1) { board.findHint(); board.guide = board.hint; board.hint = null; } }
  turnBusy = false; board.busy = false;
}
async function swap(a, b) {
  if (turnBusy || over) return; if (!G.canMove(a) || !G.canMove(b)) { board.nope(a, b); return; } const ph = G.swap(a, b); if (!ph) { await board.nope(a, b); return; }
  used++; board.guide = null; tip(''); setMoves(); $('#moves').classList.remove('bump'); void $('#moves').offsetWidth; $('#moves').classList.add('bump'); await run(ph, true);
}
async function run(ph, turn) {
  turnBusy = true; const top = await board.play(ph); setBug(); setScore(G.score); if (top >= 3 && !G.done()) { const v = Math.min(top - 3, 4); say(['lovely', 'scrummy', 'smashing', 'jaw', 'gobsmack'][top >= 9 ? 4 : top >= 7 ? 3 : top >= 5 ? 2 : top >= 4 ? 1 : 0], v); }
  setMoves(); if (G.done()) return win(); if (G.dead) return lose(G.dead); if (G.moves <= 0) return outOfMoves(); if (turn && G.moves === 5) { tip('Five moves left!', 1500); }
  turnBusy = false; board.busy = false; board.idle = 0; const q = board.queued; board.queued = null; if (q && G.id[q.a] === q.i && G.id[q.b] === q.j) swap(q.a, q.b);
}
$('#tools').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || turnBusy || over) return; const t = b.dataset.t; board.sel = -1;
  if (t === 'bug') { if (lv < 10) return tip('Humbug joins in at level 10.', 1800); if (G.charge < HUMBUG_NEED) return tip(`Clear ${HUMBUG_NEED - G.charge} more ${GOALNAME['c' + G.fav]} to fill me up.`, 2200); snd.play('bug'); board.idle = 0; const r = b.querySelector('img').animate([{ transform: 'none' }, { transform: 'translateY(-40px) scale(1.25)' }, { transform: 'none' }], 700); return run(G.tool('humbug')); }
  const T = TOOLS[t]; if (lv < T.at && reach() < T.at) return tip(`${T.n} arrives at level ${T.at}.`, 1800);
  if (!me.tools[t]) { return shop(() => setTools()); }
  if (t === 'shake') { me.tools.shake--; save(); setTools(); return run(G.tool('shake')); }
  const on = board.mode === t; setMode(on ? null : t); if (!on) tip({ hammer: 'Tap a square to smash it.', tongs: 'Tap two neighbors to swap them.', pin: 'Tap a row to roll it flat.' }[t]);
});
function setMode(t) { board.mode = t; board.aim = -1; tongA = -1; board.sel = -1; board.hint = null; document.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.t === t)); if (!t) tip(''); }
async function useTool(t, c) {
  if (turnBusy || over) return; let ph;
  if (t === 'tongs') { if (!G.canMove(c)) { snd.play('no'); return; } if (tongA < 0 || !board.near(tongA, c)) { tongA = c; board.sel = c; snd.play('pick'); return; } ph = G.tool('tongs', tongA, c); board.sel = -1; } else ph = G.tool(t, c);
  if (!ph) { snd.play('no'); return; } me.tools[t]--; save(); setMode(null); setTools(); await run(ph);
}

async function win() {
  over = true; const n = lv, spare = G.moves; turnBusy = true; setMode(null); $('#moves').classList.remove('low'); tip(''); await board.wait(260); const ph = G.finale(), first = !me.stars[n], [a, b, c] = G.L.s, st = G.score >= c ? 3 : G.score >= b ? 2 : 1, old = me.stars[n] || 0, best = G.score > (me.best[n] || 0);
  const pay = first ? 15 + st * 5 + G.L.t * 10 : 4 + Math.max(0, st - old) * 5; box.star(n, st); me.best[n] = Math.max(me.best[n] || 0, G.score); me.streak++; const up = upAfter(n), hop = n === now() && up === n + 1; if (n === me.top) me.top = up; if (n === now()) me.at = up; me.coins += pay; save(); site?.win(st, { ms: Date.now() - since, moves: used });
  const fast = () => { board.slow = 3.2; }; $('#touch').addEventListener('pointerdown', fast); if (!spare) { say('rush', 2); snd.play('rush'); await board.wait(900); } await board.play(ph); $('#touch').removeEventListener('pointerdown', fast); board.slow = 1; setScore(G.score); $('#moves b').textContent = 0; await board.wait(250); board.gone = 1; snd.play('win'); buzz([30, 60, 30]);
  const last = n === COUNT, m = dialog(`<p class="kicker">${stopOf(n)}, level ${n}</p><h2>${last ? 'You emptied the shop!' : st === 3 ? 'Perfect!' : 'Level cleared!'}</h2><div class="stars">${[0, 1, 2].map(() => '<span><img src="art/nostar.webp" alt=""></span>').join('')}</div><div class="bigscore" id="cnt">0</div><p>${best && !first ? 'New best score' : last ? 'All 1,000 levels. Humbug is speechless.' : st < 3 ? `${fmt(st === 1 ? b : c)} points for ${st + 1} stars` : `${spare} move${spare === 1 ? '' : 's'} to spare`}</p><div class="loot"><span><img src="art/coin.webp" alt="coins">+${pay}</span>${me.streak > 1 ? `<span style="padding-left:14px">Streak ${me.streak}</span>` : ''}</div><div class="row"><button class="sweet plain small" data-do="map">Map</button><button class="sweet" data-do="next" data-first>${last ? 'Celebrate' : 'Next level'}</button></div>`, { esc: () => toMap() });
  const toMap = () => { shut(); goMap(hop ? n + 1 : n, hop); }; pick(m, { map: toMap, next: () => { shut(); if (last) return goMap(n); goMap(n + 1, hop).then(() => wait(me.calm ? 100 : 1500)).then(() => { if (screen === 'map' && !$('#modal').classList.contains('on')) preLevel(n + 1); }); } });
  const cnt = $('#cnt'), T = 900, t0 = performance.now(), sc = G.score; const tickUp = t => { const k = Math.min(1, (t - t0) / T); if (!cnt.isConnected) return; cnt.textContent = fmt(Math.round(sc * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(tickUp); }; requestAnimationFrame(tickUp); setTimeout(() => { if (cnt.isConnected) cnt.textContent = fmt(sc); }, T + 60);
  for (let i = 0; i < st; i++) { await wait(i ? 380 : 420); if (!cnt.isConnected) return; const s = m.querySelectorAll('.stars span')[i]; if (!s) return; s.append(el('<img class="got" src="art/goldstar.webp" alt="star">')); setTimeout(() => { snd.play('star', i); buzz(20); }, 130); }
}
async function outOfMoves() {
  over = true; const cost = 90 + bought * 60, close = G.left.reduce((s, v, i) => s + (G.L.g[i][0] === 'score' ? 0 : v), 0); snd.play('lose');
  const r = await ask(`<img class="face" src="art/bug-sad.webp" alt=""><h2>Out of moves</h2><p>${close && close <= 8 ? `So close! Only ${close} to go.` : 'Still to do:'}</p><div class="wants">${G.L.g.map(([t], i) => { const v = t === 'score' ? Math.max(0, G.L.g[i][1] - G.score) : G.left[i]; return v ? `<div class="want">${ic(goalIcon(t))}${fmt(v)}</div>` : ''; }).join('')}</div><div class="col"><button class="sweet gold" data-do="more" data-first ${me.coins < cost ? 'disabled' : ''}>5 more moves <img src="art/coin.webp" alt="for coins:">${cost}</button><button class="sweet plain small" data-do="end">Give up</button></div><p class="mini">You have ${fmt(me.coins)} coins</p>`, { escTo: 'end' });
  if (r === 'more') { me.coins -= cost; bought++; save(); snd.play('coin'); await shut(); G.moves += 5; setMoves(); over = false; turnBusy = false; board.busy = false; board.idle = 0; return; } lose('moves', true);
}
async function lose(why, quiet) {
  over = true; const had = me.streak; me.streak = 0; save(); site?.fail(); if (!quiet) snd.play('lose'); const tips = ['Clearing sweets low on the board starts longer chains.', 'Save two specials and swap them together.', 'Look for the goal first, points second.', 'A gobstopper swapped with a striped sweet is worth waiting for.', 'Break blockers early so sweets can flow.'];
  const r = await ask(`<img class="face" src="art/bug-sad.webp" alt=""><h2>${why === 'fizz' ? 'A fizzer went pop' : why === 'stuck' ? 'No swaps left' : 'Not this time'}</h2><p>${why === 'fizz' ? 'Clear fizzers before their number runs out.' : tips[(Math.random() * tips.length) | 0]}</p>${had > 1 ? `<p class="mini">Your streak of ${had} has ended</p>` : ''}<div class="row"><button class="sweet plain small" data-do="map">Map</button><button class="sweet" data-do="again" data-first>Try again</button></div>`, { escTo: 'map' });
  await shut(); if (r === 'again') play(lv); else goMap(lv);
}
function pauseMenu() {
  if (over || screen !== 'game') return; const m = dialog(`<h2>Level ${lv}</h2><span class="tier t${G.L.t}">${TIERS[G.L.t]}</span>${wantsHTML({ g: G.L.g.map(([t], i) => [t, t === 'score' ? Math.max(0, G.L.g[i][1] - G.score) : G.left[i]]) })}<div class="col"><button class="sweet" data-do="x" data-first>Keep playing</button><button class="sweet mint small" data-do="how">Special sweets</button><button class="sweet gold small" data-do="set">Settings</button><button class="sweet plain small" data-do="again">Restart</button><button class="sweet plain small" data-do="map">Leave level</button></div>${used && me.streak ? '<p class="mini">Leaving now ends your winning streak</p>' : ''}`, { esc: shut });
  const drop = () => { over = true; if (used) { me.streak = 0; save(); } }; pick(m, { x: shut, how: () => sweetsGuide(pauseMenu), set: () => settings(true), again: () => { drop(); shut(); play(lv); }, map: () => { drop(); shut(); goMap(lv); } });
}
$('#pause').onclick = pauseMenu;
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return; if ($('#modal').classList.contains('on')) { if (e.key === 'Escape') onEsc?.(); else if (e.key === 'Enter' && !e.target.closest('button,input')) { $('#modal [data-first], #modal .sweet')?.click(); e.preventDefault(); } return; }
  if (screen === 'game') { if (e.key === 'Escape') { if (board.mode) setMode(null); else pauseMenu(); } else if (!e.target.closest('button') || e.key.startsWith('Arrow')) { if (board.key(e.key)) { e.preventDefault(); if (e.key.startsWith('Arrow')) document.activeElement?.blur(); } } } else if (e.key === 'Enter' && !e.target.closest('button')) (screen === 'home' ? $('#go') : $('#next')).click();
});

// ---- frame loop and start ----
let lastT = 0; function frame(t) { const dt = Math.min(t - lastT, 100); lastT = t; if (screen === 'game') { board.tick(dt); board.draw(); } requestAnimationFrame(frame); }
(async () => {
  sky(worldOf(now())); await Promise.all([document.fonts.load('40px Caprasimo'), document.fonts.load('16px Cabin')]).catch(() => { }); await board.loadArt(); SLOT = board.A; document.querySelectorAll('[data-ic]').forEach(e => { e.outerHTML = ic(e.dataset.ic); });
  const homeLine = () => { $('#homeline').textContent = now() > 1 ? `${worldOf(now()).name}, level ${now()}` : ''; paintPurse(); }; homeLine();
  box.onAccount(() => { homeLine(); if (screen === 'map') openMap(); });
  const f = $('#fall'); if (!me.calm) for (let i = 0; i < 16; i++) { const n = [...NAMES, 'gob', 'heartw', 'stars', 'ringh'][i % 10], s = 42 + (i * 37 % 50), e = el(ic(n)); e.style.cssText += `;left:${(i * 61.8) % 100}%;width:${s}px;height:${s}px;animation-duration:${9 + (i * 7 % 8)}s;animation-delay:${-i * 1.7}s;--r:${i % 2 ? 340 : -300}deg`; f.append(e); }
  requestAnimationFrame(frame); document.body.dataset.ready = 1;
})().catch(e => { document.body.append(el(`<p style="position:fixed;inset:auto 16px 16px;background:#fff6e6;padding:16px;border-radius:12px;z-index:99">Pick & Mix could not start: ${e.message}</p>`)); console.error(e); });
// For tests and tinkering in the console.
if (location.hash === '#dev') window.pm = { get G() { return G; }, board, snd, play, goMap, me, save, Game, LEVELS, win: () => { G.left.fill(0); if (G.L.g.some(g => g[0] === 'score')) G.score = 1e6; win(); }, step: (ms, n = 1) => { for (let i = 0; i < n; i++) board.tick(ms); board.draw(); } };
