// Menus, HUD, rewards and the frame loop.
import { PENS, penById, hasCap, CAPS, COLOURS, PATTERNS, TRAILS, DESKS, deskById, LEVELS, opponentAt, TALK, xpFor } from './data.js';
import { LEVEL_SKILL, adapt } from './ai.js';
import { Stage, avatar, titleSvg, paintPreview } from './render.js';
import { Match } from './match.js';
import { save, store, lookOf, title, progress, addXp, nextPen, onAccount, starsFor, PAR, RUNGS } from './save.js';
import { sound, unlock, play, sleep } from './audio.js';

const GS = window.GS;
const $ = (s, r = document) => r.querySelector(s);
const menu = $('#menu'), game = $('#game'), dlg = $('#dlg');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const starRow = (n) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}">★</i>`).join('')}</span>`;
const bar = (f) => `<span class="bar"><i style="transform:scaleX(${Math.max(0, Math.min(1, f)).toFixed(3)})"></i></span>`;
const I = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  go: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>',
};
const ME = { skin: '#c98c5c', hair: '#17110e', cut: 'side' }, P2 = { skin: '#a9683c', hair: '#17110e', cut: 'bowl' };

const stage = new Stage($('#back'), $('#front'));
let pid = null, match = null, cfg = null, screen = 'home', tab = 'pens', raf = 0, last = 0;

sound.on = save.set.sound; sound.vibrate = save.set.vibrate;

// ---------- quality ----------
const weak = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
let autoQ = weak ? 1.25 : 2;
const applyQuality = () => { stage.quality = save.set.gfx === 'high' ? 2 : save.set.gfx === 'low' ? 1 : autoQ; };
applyQuality();

// ---------- menus ----------
function show(name) {
  screen = name; menu.hidden = false; game.hidden = true;
  ({ home, levels, ladder, penbox })[name]();
  if (name !== 'ladder') menu.scrollTop = 0;
}
const head = (t) => `<header class="top"><button class="icon" data-go="home" aria-label="Back">${I.back}</button><h2>${t}</h2><span class="coins">${save.coins}</span></header>`;

function home() {
  const o = opponentAt(save.rung), pen = penById(save.pen), np = nextPen();
  const afford = np && save.coins >= np.cost;
  menu.innerHTML = `<div class="wrap">
    <header class="top"><div class="lvl"><b>Level ${save.level}: ${title()}</b>${bar(save.xp / xpFor(save.level))}</div>
      <span class="coins">${save.coins}</span><button class="icon" data-act="settings" aria-label="Settings">${I.gear}</button></header>
    <div class="home"><div>
      <h1 class="logo">${titleSvg()}</h1>
      <p class="tagline">Flick your pen. Knock theirs off the desk.</p>
      </div><div>
      <button class="btn go climb" data-act="ladder"><span><b>${save.rung === 1 ? 'Play' : `Rung ${save.rung}`}: beat ${esc(o.bot)}</b><small>${o.boss ? `Boss fight. Win and keep the ${esc(penById(o.pen).name)}` : 'School Ladder, one rung at a time'}</small></span>${I.go}</button>
      <div class="modes">
        <button data-go="ladder"><b>Rungs</b><small>${Object.values(save.stars).reduce((a, n) => a + n, 0)} of ${RUNGS * 3} stars</small></button>
        <button data-go="levels"><b>Quick match</b><small>Pick a bot level</small></button>
        <button data-act="survival"><b>Survival</b><small>${save.bestSurvival ? `Best: ${plural(save.bestSurvival, 'pen')}` : 'One life, endless pens'}</small></button>
        <button data-act="duel"><b>2 players</b><small>Share this screen</small></button>
      </div></div><div>
      <button class="mypen" data-go="penbox"><canvas></canvas><span>${esc(pen.name)}</span><em>${afford ? 'New pen in reach' : 'Open pen box'}</em></button>
      </div><div class="todo"><h3>Homework</h3><ul>${save.missions.map((m) => `<li><span>${esc(m.text)}</span><span class="coin">${m.pay}</span>${bar(m.have / m.n)}</li>`).join('')}</ul></div>
    </div>
    <p class="rot">${matchMedia('(pointer: coarse)').matches ? 'Plays upright or sideways. Turn your phone any time.' : `Drag with the mouse, or use arrow keys, A / D and Space.${save.streak > 1 ? ` Win streak: ${save.streak}.` : ''}`}</p></div>`;
  paintPreview($('.mypen canvas'), pen, lookOf(), -0.14);
}

function levels() {
  menu.innerHTML = `<div class="wrap">${head('Pick your opponent')}
    <div class="seg"><span>Best of</span>${[1, 3, 5].map((n) => `<button data-best="${n}" aria-pressed="${save.bestOf === n}">${n}</button>`).join('')}</div>
    <div class="levs">${LEVELS.map((l) => `<button class="lev" data-level="${l.id}">${avatar(l.face)}<span><b>${l.name}: ${l.bot}</b><small>${l.blurb}</small>${l.id === 'adaptive' ? bar(save.adaptive.skill) : ''}</span><span class="coin">${l.coins}</span></button>`).join('')}</div></div>`;
}

function ladder() {
  menu.innerHTML = `<div class="wrap">${head('School Ladder')}
    <p>One star for a win, one for not losing a round, and one for ${PAR} flicks or fewer. Every fifth rung is a boss, and the first five hand over their pen.</p>
    <div class="rungs">${Array.from({ length: RUNGS }, (_, i) => {
    const n = i + 1, o = opponentAt(n), open = n <= save.rung;
    return `<button class="rung${o.boss ? ' boss' : ''}" data-rung="${n}" ${open ? '' : 'disabled'} aria-label="Rung ${n}: ${esc(o.bot)}"><b>${n}</b>${open ? starRow(save.stars[n] || 0) : ''}<small>${esc(o.bot)}</small></button>`;
  }).join('')}</div></div>`;
  $(`[data-rung="${Math.min(save.rung, RUNGS)}"]`)?.scrollIntoView({ block: 'nearest' });
}

const statBars = (p) => [['Weight', (p.m - 0.85) / 0.32], ['Reach', (p.L - 140) / 56], ['Grip', (p.grip - 0.85) / 0.27], ['Bounce', (p.bounce - 0.35) / 0.42]]
  .map(([n, v]) => `<span>${n}</span>${bar(Math.max(0.06, v))}`).join('');

function penbox() {
  const pen = penById(save.pen), look = lookOf();
  const tabs = [['pens', 'Pens'], ['colour', 'Colors'], ['cap', 'Cap'], ['pattern', 'Pattern'], ['trail', 'Ink trail'], ['desk', 'Desk']];
  const shop = (list, own, cur, kind, extra = () => '') => `<div class="grid">${list.map((x) => {
    const has = own.includes(x.id);
    return `<button class="item" data-${kind}="${x.id}" aria-pressed="${cur === x.id}">${extra(x)}<b>${x.name}</b>${has ? `<small>${cur === x.id ? 'In use' : x.note || 'Yours'}</small>` : `<small class="coin">${x.cost}</small>`}</button>`;
  }).join('')}</div>`;
  const body = {
    pens: () => `<div class="grid">${PENS.map((p) => {
      const has = save.pens.includes(p.id);
      return `<button class="item ${has ? '' : 'lock'}" data-pen="${p.id}" aria-pressed="${save.pen === p.id}"><canvas></canvas><b>${esc(p.name)}</b>${has ? `<small>${save.pen === p.id ? 'In hand' : 'Yours'}</small>` : p.rung ? `<small>Win it on rung ${p.rung}</small>` : `<small class="coin">${p.cost}</small>`}</button>`;
    }).join('')}</div>`,
    colour: () => ['body', 'cap'].map((k) => `<h3>${k === 'body' ? 'Body' : 'Cap and ink'}</h3><div class="sw">${COLOURS.map((c) => `<button data-col="${k}" data-v="${c}" style="background:${c}" aria-label="${k} ${c}" aria-pressed="${(look[k] || pen[k]) === c}"></button>`).join('')}</div>`).join(''),
    cap: () => (hasCap(pen) ? `<div class="grid">${CAPS.map((c) => `<button class="item" data-cap="${c.id}" aria-pressed="${look.capPos === c.id}"><b>${c.name}</b><small>${c.note}</small></button>`).join('')}</div>` : `<p>${esc(pen.name)} has no cap to move. Pick a capped pen to change its balance.</p>`),
    pattern: () => shop(PATTERNS, save.patterns, look.pattern, 'pattern'),
    trail: () => shop(TRAILS, save.trails, save.trail, 'trail', (t) => `<span class="dot" style="background:${t.colour === 'multi' ? 'linear-gradient(90deg,#ff4f8b,#ffc21a,#2fb457,#2a9be0,#9a46e0)' : t.colour || 'transparent'}"></span>`),
    desk: () => shop(DESKS, save.desks, save.desk, 'desk'),
  }[tab]();
  const y = menu.scrollTop, tx = $('.tabs')?.scrollLeft || 0;
  menu.innerHTML = `<div class="wrap">${head('Pen box')}<div class="box"><div class="show"><canvas></canvas><h3>${esc(pen.name)}</h3><p>${esc(pen.note)}</p><div class="stats">${statBars(pen)}</div></div>
    <div><div class="tabs" role="tablist">${tabs.map(([id, n]) => `<button role="tab" data-tab="${id}" aria-selected="${tab === id}">${n}</button>`).join('')}</div>${body}</div></div></div>`;
  menu.scrollTop = y; $('.tabs').scrollLeft = tx;
  paintPreview($('.show canvas'), pen, look, -0.08);
  menu.querySelectorAll('[data-pen] canvas').forEach((c) => { const p = penById(c.parentNode.dataset.pen); paintPreview(c, p, lookOf(p.id)); });
}

/** Select something, buying it first if needed. */
function take(list, own, id, set) {
  const x = list.find((i) => i.id === id);
  if (!own.includes(id)) {
    if (x.rung) return toast(`Beat the boss on rung ${x.rung} to win this pen`);
    if (save.coins < x.cost) return toast(`${x.cost - save.coins} more coins needed`);
    save.coins -= x.cost; own.push(id); play('coin'); toast(`${x.name} is yours!`);
  }
  set(id); store(); penbox();
}
const setLook = (o) => { save.looks[save.pen] = { ...save.looks[save.pen], ...o }; store(); penbox(); };

let toastT = 0;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200); }

document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  unlock(); play('tap');
  const d = b.dataset;
  if (d.go) show(d.go);
  else if (d.act) acts[d.act]();
  else if (d.best) { save.bestOf = +d.best; store(); levels(); }
  else if (d.level) startQuick(d.level);
  else if (d.rung) startClimb('ladder', +d.rung);
  else if (d.tab) { tab = d.tab; penbox(); }
  else if (d.pen) take(PENS, save.pens, d.pen, (id) => { save.pen = id; });
  else if (d.col) setLook({ [d.col]: d.v });
  else if (d.cap) setLook({ capPos: d.cap });
  else if (d.pattern) take(PATTERNS, save.patterns, d.pattern, (id) => { save.looks[save.pen] = { ...save.looks[save.pen], pattern: id }; });
  else if (d.trail) take(TRAILS, save.trails, d.trail, (id) => { save.trail = id; });
  else if (d.desk) take(DESKS, save.desks, d.desk, (id) => { save.desk = id; });
});

// ---------- starting matches ----------
const mePlayer = () => ({ name: save.name, pen: penById(save.pen), look: lookOf(), human: true, face: ME });
const need = (bestOf) => Math.ceil(bestOf / 2);

function startQuick(id) {
  const l = LEVELS.find((x) => x.id === id);
  begin({
    mode: 'quick', level: id, coins: l.coins, desk: save.desk, target: need(save.bestOf), longGuide: id === 'easy', intro: `${l.name}. First to ${need(save.bestOf)}`,
    players: [mePlayer(), { name: l.bot, pen: penById(l.pen), look: {}, face: l.face, skill: id === 'adaptive' ? save.adaptive.skill : LEVEL_SKILL[id] }], tough: ['hard', 'elite', 'adaptive'].includes(id),
  });
}
function startClimb(mode, n) {
  const o = opponentAt(n, mode === 'survival');
  begin({
    mode, n, boss: o.boss, coins: o.coins, desk: o.desk, props: o.props, target: mode === 'survival' ? 1 : 2, longGuide: n < 4,
    intro: mode === 'survival' ? `Survival. Pen ${n}` : `${o.boss ? 'Boss' : 'Rung ' + n}. ${deskById(o.desk).name}`,
    players: [mePlayer(), { name: o.bot, pen: penById(o.pen), look: o.look, face: o.face, skill: o.skill }], tough: o.skill >= 0.65,
  });
}
let loot = 0;
const acts = {
  ladder: () => startClimb('ladder', save.rung),
  survival: () => { loot = 0; startClimb('survival', 1); },
  duel: () => begin({
    mode: 'duel', desk: save.desk, target: need(save.bestOf), longGuide: false, intro: `First to ${need(save.bestOf)}. Take turns`,
    players: [{ ...mePlayer(), name: 'Player 1' }, { name: 'Player 2', pen: pick(PENS.filter((p) => p.id !== save.pen).slice(0, 8)), look: {}, human: true, face: P2 }],
  }),
  settings, how: help, pause,
  resume: () => { dlg.close(); },
  quit: () => { dlg.close(); endGame(); show('home'); },
  again: () => { dlg.close(); replay(); },
  penbox: () => { dlg.close(); endGame(); show('penbox'); },
  close: () => dlg.close(),
  full: fullscreen, turn: turnPhone,
};

function begin(c) {
  const no = c.mode === 'ladder' && c.n <= RUNGS ? c.n : 0; // the site's level; 0 for everything else
  if (no) save.last = no;
  GS?.level(no);
  cfg = { ...c, trail: save.trail, guide: save.set.guide, teach: !save.seenHelp };
  // Two of the same pen must never look alike.
  const [me, them] = cfg.players, colour = (p, k) => p.look[k] || p.pen[k];
  if (colour(me, 'body') === colour(them, 'body') && colour(me, 'cap') === colour(them, 'cap')) {
    them.look = { ...them.look, cap: colour(me, 'cap') === '#cf2e2e' ? '#18181c' : '#cf2e2e' };
  }
  menu.hidden = true; game.hidden = false; $('#bubble').hidden = true; ui.zoom(null);
  cfg.players.forEach((p, i) => { const s = $('#p' + i); $('.face', s).innerHTML = avatar(p.face); $('.nm', s).textContent = p.name; });
  layout(); // the desk must exist before the first round is drawn
  match = new Match(stage, ui, cfg);
  if (!cfg.players[1].human) ui.talk(1, pick(TALK.start));
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
}
function endGame() { match = null; cancelAnimationFrame(raf); raf = 0; }

function loop(now) {
  raf = requestAnimationFrame(loop);
  const dt = (now - last) / 1000; last = now;
  if (match) match.frame(Math.min(dt, 0.25) > 0.1 ? 0.016 : dt); // ignore hiccups from tab switches
}

// ---------- HUD ----------
function layout() {
  if (game.hidden) return;
  const w = innerWidth, h = innerHeight, portrait = h > w;
  if (match) { match.up(true); pid = null; } // turning the phone mid-pull cancels the pull
  game.className = portrait ? 'portrait' : 'landscape';
  const a = $('#p0').getBoundingClientRect(), b = $('#p1').getBoundingClientRect(), pad = Math.max(12, Math.min(w, h) * 0.03);
  const area = portrait
    ? { x: pad, y: b.bottom + pad * 0.7, w: w - pad * 2, h: a.top - b.bottom - pad * 1.9 }
    : { x: a.right + pad, y: pad, w: b.left - a.right - pad * 2, h: h - pad * 2.4 };
  stage.layout(w, h, area, cfg.desk);
  const c = stage.cam, hint = $('#hint');
  hint.style.bottom = `${portrait ? h - a.top + 6 : Math.max(6, h - (c.oy + c.ph) - 6)}px`;
  if (match) { match.dirty = true; match.render(); }
}
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (match) layout(); else if (screen !== 'levels' && screen !== 'ladder') ({ home, penbox })[screen](); }, 90); });

let bubbleT = 0;
const ui = {
  turn(i) {
    [0, 1].forEach((k) => {
      const s = $('#p' + k), p = cfg.players[k]; s.classList.toggle('turn', k === i);
      $('.sub', s).textContent = k === i ? (p.human ? (cfg.mode === 'duel' ? 'Your flick' : 'Your turn') : 'Aiming…') : p.pen.name;
    });
    if (i >= 0 && cfg.players[i].human) {
      ui.hint(cfg.teach ? 'Pull back anywhere, then let go to flick' : save.stats.flicks < 6 ? 'Tap your pen to move the hit point. Ends make it spin' : '');
    } else ui.hint('');
  },
  score(s) { [0, 1].forEach((k) => { const e = $(`#p${k} .pips`); e.innerHTML = Array.from({ length: cfg.target }, (_, i) => `<i class="${i < s[k] ? 'on' : ''}"></i>`).join(''); e.setAttribute('aria-label', `${s[k]} of ${cfg.target} rounds`); }); },
  hint(t) { $('#hint').textContent = t; },
  pop(t, cls, sub) { $('#pop').innerHTML = `<span class="${cls}">${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>`; clearTimeout(ui.pt); ui.pt = setTimeout(() => { $('#pop').innerHTML = ''; }, 1300); },
  talk(i, t) {
    const b = $('#bubble'), r = $('#p' + i + ' .face').getBoundingClientRect(), port = game.className === 'portrait';
    b.hidden = true; b.textContent = t; void b.offsetWidth; b.hidden = false;
    b.style.top = `${port ? r.bottom + 10 : Math.max(8, r.top - 14)}px`; b.style.left = port ? `${r.left}px` : 'auto'; b.style.right = port ? 'auto' : `${innerWidth - r.left + 14}px`;
    clearTimeout(bubbleT); bubbleT = setTimeout(() => { b.hidden = true; }, 1700);
  },
  shake(k) { $('#shake').animate([{ transform: `translate(${k}px,${-k * 0.6}px)` }, { transform: `translate(${-k * 0.8}px,${k * 0.5}px)` }, { transform: `translate(${k * 0.4}px,${k * 0.3}px)` }, { transform: 'none' }], { duration: 190 }); },
  zoom(p) { const z = $('#zoom'); if (p) { z.style.transformOrigin = `${p.x}px ${p.y}px`; z.style.transform = 'scale(1.16)'; } else z.style.transform = ''; },
  slowFrames() {
    if (save.set.gfx !== 'auto' || autoQ <= 1) return;
    autoQ = stage.dpr > 1.5 ? 1.5 : 1; applyQuality(); layout();
  },
  roundEnd(win) {
    if (cfg.level === 'adaptive') {
      save.adaptive = adapt(save.adaptive, win === 0); cfg.players[1].skill = save.adaptive.skill; store();
    }
  },
  matchEnd,
};

// ---------- pointer and keys ----------
const front = $('#front');
front.addEventListener('pointerdown', (e) => {
  unlock();
  if (pid !== null || !match || e.button > 0) return;
  if (match.down(e.clientX, e.clientY)) { pid = e.pointerId; try { front.setPointerCapture(pid); } catch { /* synthetic events */ } game.classList.add('dragging'); }
});
front.addEventListener('pointermove', (e) => { if (e.pointerId === pid) match?.move(e.clientX, e.clientY); });
const release = (e) => {
  if (e.pointerId !== pid) return;
  pid = null; game.classList.remove('dragging');
  const before = match?.stats.flicks; match?.up(e.type === 'pointercancel');
  if (match && match.stats.flicks !== before) flicked();
};
front.addEventListener('pointerup', release); front.addEventListener('pointercancel', release);
front.addEventListener('contextmenu', (e) => e.preventDefault());
function flicked() {
  save.stats.flicks++;
  if (!save.seenHelp) save.seenHelp = true;
  cfg.teach = false; store();
}
addEventListener('keydown', (e) => {
  if (game.hidden || !match || dlg.open) return;
  if (e.key === 'Escape' || e.key === 'p') { e.preventDefault(); return pause(); }
  if (e.target.closest?.('button') && e.key === ' ') return;
  const before = match.stats.flicks;
  if (match.key(e.key, e.shiftKey)) { e.preventDefault(); if (match.stats.flicks !== before) flicked(); }
});
$('#pause').addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { sleep(document.hidden); if (document.hidden && match && !dlg.open && match.state !== 'done') pause(); });

// ---------- dialogs ----------
function page(html) { dlg.innerHTML = `<div class="page">${html}</div>`; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; $('.go', dlg)?.focus({ preventScroll: true }); }
dlg.addEventListener('close', () => { if (match && match.state !== 'done') { match.paused = false; last = performance.now(); } });
dlg.addEventListener('cancel', (e) => { if (match?.state === 'done') e.preventDefault(); });

const touch = matchMedia('(pointer: coarse)').matches;
const canTurn = touch && document.fullscreenEnabled && window.screen.orientation?.lock;
const viewButtons = () => (document.fullscreenEnabled ? `<div class="row"><button class="btn" data-act="full">${document.fullscreenElement ? 'Exit full screen' : 'Full screen'}</button>${canTurn ? '<button class="btn" data-act="turn">Rotate view</button>' : `<button class="btn" data-act="how">How to play</button>`}</div>` : '<button class="btn" data-act="how">How to play</button>');

function pause() {
  if (!match || match.state === 'done') return;
  match.paused = true; match.from = null;
  page(`<h2>Paused</h2><p>${touch ? 'Turn your phone if you want a wider or taller desk. Both work.' : 'Take a break. The desk is not going anywhere.'}</p>
    <div class="acts"><button class="btn go" data-act="resume">Keep playing</button>${viewButtons()}<button class="btn" data-act="quit">Leave match</button></div>`);
}
async function fullscreen() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); } catch { toast('Full screen is blocked by this browser'); }
  dlg.close();
}
async function turnPhone() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await window.screen.orientation.lock(innerHeight > innerWidth ? 'landscape' : 'portrait');
  } catch { toast('This browser cannot rotate the page. Turn your phone instead'); }
  dlg.close();
}
function help() {
  page(`<h2>How to play</h2><ol class="how"><li><b>Pull back and let go.</b> Like a slingshot, from anywhere on screen. Pull further for more power.</li><li><b>Tap your pen first</b> to choose where the finger hits. The middle goes straight. The ends spin.</li><li><b>Knock their pen off the desk</b> and keep yours on it. A pen falls when its balance point crosses the edge.</li><li><b>Move the cap</b> in the pen box to change the balance.</li><li>If both pens fall, the round is replayed.</li></ol>
    <p><b>Keyboard:</b> left / right aim (Shift for fine), up / down power, A / D hit point, Space flick.</p><div class="acts"><button class="btn go" data-act="${match ? 'resume' : 'close'}">Got it</button></div>`);
}
function settings() {
  const s = save.set, box = (k, t) => `<label class="opt">${t}<input type="checkbox" data-set="${k}" ${s[k] ? 'checked' : ''}></label>`;
  page(`<h2>Settings</h2><label class="opt">Name on your pen<input type="text" id="nm" maxlength="10" value="${esc(save.name)}"></label>${box('sound', 'Sound')}${box('vibrate', 'Vibration')}${box('guide', 'Aim guide')}
    <label class="opt">Graphics<select data-set="gfx">${[['auto', 'Auto'], ['high', 'Sharp'], ['low', 'Fast (older devices)']].map(([v, t]) => `<option value="${v}" ${s.gfx === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
    <p>${save.stats.wins} wins in ${plural(save.stats.matches, 'match').replace('matchs', 'matches')}. ${plural(save.stats.kos, 'pen')} knocked off. Best streak ${save.bestStreak}.</p>
    <div class="acts"><button class="btn go" data-act="close">Done</button>${viewButtons()}</div>`);
}
dlg.addEventListener('change', (e) => {
  const t = e.target;
  if (t.id === 'nm') { save.name = t.value.trim() || 'You'; if (screen === 'home') home(); }
  const k = t.dataset.set;
  if (k) { save.set[k] = t.type === 'checkbox' ? t.checked : t.value; sound.on = save.set.sound; sound.vibrate = save.set.vibrate; applyQuality(); }
  store();
});

// ---------- rewards ----------
let replay = () => {};
function matchEnd(w, m) {
  const st = m.stats, won = w === 0;
  if (cfg.mode === 'duel') {
    play('cheer'); replay = acts.duel;
    return page(`<h2>${esc(cfg.players[w].name)} wins!</h2><p>${m.score[0]} to ${m.score[1]} with the ${esc(cfg.players[w].pen.name)}.</p><div class="acts"><button class="btn go" data-act="again">Rematch</button><button class="btn" data-act="quit">Home</button></div>`);
  }
  const rows = [], add = (t, c) => { if (c) rows.push([t, c]); };
  save.stats.matches++; save.stats.kos += st.kos;
  if (won) {
    save.stats.wins++; save.streak++; save.bestStreak = Math.max(save.bestStreak, save.streak);
    add(`Beat ${cfg.players[1].name}`, cfg.coins);
    add('First-flick KO', st.one * 15); add('Spin KO', st.spin * 8); add('Edge survivor', st.clutch * 10);
    if (cfg.target > 1 && !m.score[1]) add('Clean sweep', 12);
    if (save.streak > 1) add(`${save.streak} wins in a row`, Math.min(30, save.streak * 3));
  } else { save.streak = 0; add('For showing up', 4 + st.kos * 3); }
  const sum = rows.reduce((a, r) => a + r[1], 0); save.coins += sum;
  const xp = Math.round((won ? 28 + cfg.players[1].skill * 40 : 10) + st.kos * 4), was = save.level, lvUp = addXp(xp);
  let prize = null;
  if (won && cfg.boss && !save.pens.includes(cfg.players[1].pen.id)) { prize = cfg.players[1].pen; save.pens.push(prize.id); }
  const ladderRung = cfg.mode === 'ladder' && cfg.n <= RUNGS, stars = ladderRung && won ? starsFor(m.score[1], st.flicks) : 0, climbed = won && cfg.mode === 'ladder' && cfg.n === save.rung;
  if (climbed) save.rung++;
  if (stars) { save.stars[cfg.n] = Math.max(save.stars[cfg.n] || 0, stars); GS?.win(stars, { moves: st.flicks }); } else if (ladderRung) GS?.fail('lost');
  if (won && cfg.mode === 'survival') loot = cfg.n;
  const done = progress({ ko: st.kos, win: +won, spin: st.spin, one: st.one, clutch: st.clutch, clean: +(won && cfg.target > 1 && !m.score[1]), rung: +climbed, tough: +(won && !!cfg.tough), loot: +(won && cfg.mode === 'survival') });
  const oldBest = save.bestSurvival;
  if (cfg.mode === 'survival') save.bestSurvival = Math.max(save.bestSurvival, loot);
  store();
  if (cfg.mode === 'survival' && !won) GS?.score(loot);

  // Survival keeps rolling with no stop between pens.
  if (cfg.mode === 'survival' && won) {
    toast(done.length ? `Homework done: +${done.reduce((a, d) => a + d.pay, 0)} coins` : `${plural(loot, 'pen')} won, +${sum} coins`); play('coin');
    return startClimb('survival', cfg.n + 1);
  }
  play(won ? 'coin' : 'tap');
  const up = won ? cfg.n + 1 : cfg.n, next = cfg.mode === 'ladder' ? opponentAt(up) : null, rec = cfg.mode === 'survival' && loot > oldBest;
  replay = cfg.mode === 'ladder' ? () => startClimb('ladder', up) : cfg.mode === 'survival' ? acts.survival : () => startQuick(cfg.level);
  const label = cfg.mode === 'ladder' ? (won ? `Next: ${next.bot}` : `Try ${cfg.players[1].name} again`) : cfg.mode === 'survival' ? 'New run' : 'Rematch';
  const headline = cfg.mode === 'survival' ? `${plural(loot, 'pen')} won` : won ? 'You won!' : `${cfg.players[1].name} won`;
  const sub = cfg.mode === 'survival' ? (rec ? 'Your best run yet.' : `Best: ${plural(save.bestSurvival, 'pen')}.`) : cfg.level === 'adaptive' ? `Kittu ${won ? 'learned from that and gets a bit sharper' : 'eases off a little'}. Level now ${Math.round(save.adaptive.skill * 100)} of 100.` : cfg.mode === 'ladder' && won && next.boss && !save.pens.includes(next.pen) ? `Boss next: win the ${penById(next.pen).name}.` : `Rounds: ${m.score[0]} to ${m.score[1]}.`;
  page(`${rec || (won && !m.score[1] && cfg.target > 1) ? `<span class="stamp">${rec ? 'BEST' : 'A+'}</span>` : ''}<h2>${esc(headline)}</h2>${stars ? starRow(stars) : ''}<p>${esc(sub)}${stars === 3 || !stars ? '' : ` ${m.score[1] ? 'Lose no round' : `Use ${PAR} flicks or fewer`} for ${m.score[1] && st.flicks > PAR ? 'a second star' : 'another star'}.`}</p>
    ${prize ? `<div class="prize"><canvas></canvas><p><b>The ${esc(prize.name)} is yours now.</b> It is in your pen box.</p></div>` : ''}
    <table class="marks">${rows.map(([t, c]) => `<tr><td>${esc(t)}</td><td>+${c}</td></tr>`).join('')}<tr><td><b>Coins</b></td><td>${save.coins}</td></tr></table>
    <p>Level ${save.level}: ${title()}</p>${bar(save.xp / xpFor(save.level))}
    ${save.level > was ? `<div class="done">Level up! +${lvUp} coins</div>` : ''}${done.map((d) => `<div class="done">Homework done: ${esc(d.text)} (+${d.pay})</div>`).join('')}
    <div class="acts"><button class="btn go" data-act="again">${esc(label)}</button><div class="row"><button class="btn" data-act="penbox">Pen box</button><button class="btn" data-act="quit">Home</button></div></div>`);
  if (prize) paintPreview($('.prize canvas'), prize, { capPos: 'tail' }, -0.1);
}

onAccount(() => { if (!match && !dlg.open) show(screen); });
show('home');
// Handy for poking at the game while testing: open the page with ?debug
if (new URLSearchParams(location.search).has('debug')) window.pf = { get match() { return match; }, stage, save, store, ui, startClimb, startQuick, acts, get autoQ() { return autoQ; } };
