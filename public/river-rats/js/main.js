// Screens, controls and the order of play.
import { fairRandom, handName, score } from './cards.js';
import { makeTable, deal, act, options, bust, potSize } from './engine.js';
import { decide, heroOdds } from './ai.js';
import { RIVALS, TELLS, VENUES, LEVELS, TOURNEY, TOP_UP, prize } from './data.js';
import { portrait } from './portraits.js';
import { scene, waterOf } from './scenes.js';
import { box, isOpen, numberOf, record, save, starsFor, store } from './save.js';
import { apply, fpsMeter, low } from './quality.js';
import { play as sound, wake, setVolume } from './audio.js';
import * as view from './view.js';
const { fmt, pace, wait, alive, Stopped } = view;

const $ = (id) => document.getElementById(id);
const home = $('home'), game = $('game'), dlg = $('dlg');
const venueOf = (id) => VENUES.find((v) => v.id === id);
const site = window.GS; // tells the page around the game what happens (/shared/gshell.js)
let S = null; // the game in progress, same object as save.session

// ---------- thinking, off the main thread ----------
let brain = null, asked = 0;
const waiting = new Map();
function local(m) { return m.kind === 'decide' ? decide(m.table, m.who, m.skill, fairRandom) : heroOdds(m.table, m.i, Math.min(m.iters, 300), fairRandom); }
function drop() { brain?.terminate(); brain = null; for (const w of waiting.values()) w.res(local(w.m)); waiting.clear(); }
try {
  brain = new Worker(new URL('./brain.js', import.meta.url), { type: 'module' });
  brain.onmessage = ({ data }) => { const w = waiting.get(data.id); if (w) { waiting.delete(data.id); w.res(data.out); } };
  brain.onerror = drop;
} catch { brain = null; }
function think(m) {
  if (!brain) return Promise.resolve(local(m));
  return new Promise((res) => {
    m.id = ++asked;
    waiting.set(m.id, { res, m });
    brain.postMessage(m);
    // If the worker never answers, think here instead.
    setTimeout(() => { if (waiting.has(m.id)) drop(); }, 4000);
  });
}

// ---------- home ----------
let shownScene = '';
function drawHome() {
  const v = venueOf(S ? S.venue : save.venue);
  document.documentElement.dataset.venue = v.id;
  if (shownScene !== v.id) { shownScene = v.id; $('scene').innerHTML = scene(v.id); $('scene').style.background = waterOf(v.id); }
  fitScene();
  $('bank').textContent = fmt(save.bank);
  $('topup').hidden = !!S || save.bank >= VENUES[0].buyin;
  const open = (i) => isOpen(save, i + 1), star = save.stars[VENUES.indexOf(v) + 1] || 0;
  const sit = $('sit');
  if (S) {
    const mine = S.t.seats[0].stack + (S.t.over ? 0 : S.t.seats[0].total);
    sit.innerHTML = `<div class="pane"><h2>Your seat is kept</h2><p>${S.mode === 't' ? 'Tournament' : 'Cash table'} at ${v.name}, with ${fmt(mine)} chips.</p>
      <div class="cast">${v.cast.map((c) => `<div>${portrait(c)}</div>`).join('')}</div>
      <div class="two"><button class="btn go" id="resume">Carry on</button><button class="btn" id="quit">${S.mode === 't' ? 'Give up' : 'Cash out'}</button></div></div>`;
    $('resume').onclick = () => { wake(); enter(); };
    $('quit').onclick = askLeave;
    return;
  }
  const i = VENUES.indexOf(v), ok = open(i);
  sit.innerHTML = `<div class="tabs" role="tablist" aria-label="Venue">${VENUES.map((x, k) => `<button role="tab" data-v="${x.id}" aria-selected="${x === v}" class="${open(k) ? '' : 'lk'}">${x.name.replace('The ', '')}</button>`).join('')}</div>
    <div class="pane"><h2>${v.name}${star ? `<span class="stars" role="img" aria-label="${star} of 3 stars">${[1, 2, 3].map((k) => `<svg class="${k > star ? 'off' : ''}"><use href="#i-star"/></svg>`).join('')}</span>` : ''}</h2><p>${ok ? v.blurb : `Win a tournament at ${VENUES[i - 1].name} to be let in.`}</p>
    <div class="cast">${v.cast.map((c) => `<div title="${RIVALS[c].name}">${portrait(c)}</div>`).join('')}</div>
    <div class="lvl"><span id="lv">Rivals</span><div class="tabs" role="radiogroup" aria-labelledby="lv">${Object.entries(LEVELS).map(([k, [n]]) => `<button role="radio" data-l="${k}" aria-checked="${save.set.level === k}">${n}</button>`).join('')}</div></div>
    <div class="two"><button class="btn go" data-m="t" ${ok && save.bank >= v.buyin ? '' : 'disabled'}>Tournament<small>${fmt(v.buyin)} in, ${fmt(prize(v, 1))} to win</small></button>
    <button class="btn" data-m="c" ${ok && save.bank >= v.cash ? '' : 'disabled'}>Cash table<small>Sit with ${fmt(v.cash)}</small></button></div></div>`;
}
$('sit').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.v) { save.venue = d.v; store(); drawHome(); $('sit').querySelector('[aria-selected=true]').focus({ preventScroll: true }); }
  if (d.l) { save.set.level = d.l; store(); drawHome(); $('sit').querySelector(`[data-l=${d.l}]`).focus({ preventScroll: true }); }
  if (d.m) { wake(); begin(d.m); }
});
$('topup').onclick = () => { if (S || save.bank >= VENUES[0].buyin) return; save.bank += TOP_UP; store(); drawHome(); toast(`${fmt(TOP_UP)} chips, on the house`); };
// The picture is wide. On a tall screen, look at the part with the building in it.
function fitScene() {
  const tall = innerWidth / innerHeight < 0.9, box = tall ? '830 90 560 810' : innerHeight < 520 ? '800 160 1180 664' : '0 0 1600 900';
  $('scene').querySelectorAll('svg').forEach((s) => { s.setAttribute('viewBox', box); s.setAttribute('preserveAspectRatio', tall ? 'xMidYMid slice' : innerHeight < 520 ? 'xMinYMax slice' : 'xMaxYMax slice'); });
}

// ---------- starting and leaving ----------
let since = 0; // when this tournament began, unless the page was opened again since
function begin(mode) {
  const v = venueOf(save.venue), cost = mode === 't' ? v.buyin : v.cash;
  if (S || save.bank < cost) return;
  save.bank -= cost;
  const cast = [...v.cast];
  for (let i = cast.length - 1; i > 0; i--) { const j = Math.floor(fairRandom() * (i + 1)); [cast[i], cast[j]] = [cast[j], cast[i]]; }
  const [sb, bb] = mode === 't' ? TOURNEY.blinds[0] : [v.sb, v.bb];
  const t = makeTable({ who: ['you', ...cast], stack: mode === 't' ? TOURNEY.stack : v.cash, sb, bb, button: Math.floor(fairRandom() * 6) });
  S = save.session = { mode, venue: v.id, skill: Math.max(0, Math.min(1.15, v.skill + LEVELS[save.set.level][1])), t, level: save.set.level, told: {} };
  for (const c of cast) save.met[c] = 1;
  if (mode === 't') { save.stats.played++; since = Date.now(); }
  store();
  enter();
}
function enter() {
  home.hidden = true; game.hidden = false; pace.skip = false; pre = false;
  if (S.mode === 't') site?.level(numberOf(S.venue));
  view.setVenue(S.venue); view.layout(); view.sync(S.t); bar(); idle(); help();
  loop(++pace.run).catch((e) => { if (!(e instanceof Stopped)) { console.error(e); toast('Something went wrong with that hand. Your chips are safe.'); goHome(); } });
}
function goHome() {
  pace.run++; pace.skip = false; heroMove = null; store();
  game.hidden = true; home.hidden = false; $('ctl').hidden = true;
  if (dlg.open) dlg.close();
  drawHome();
}
// Cash: take your chips off the table. Anything already bet in the current hand stays behind.
function cashOut() { const n = S.t.seats[0].stack; save.bank += n; S = save.session = null; store(); return n; }
function askLeave() {
  const tour = S.mode === 't', bet = S.t.over ? 0 : S.t.seats[0].total;
  open(tour ? 'Give up the seat?' : 'Cash out?', `<p>${tour ? 'You leave the tournament and lose your entry.' : `You take ${fmt(S.t.seats[0].stack)} chips home.${bet ? ` The ${fmt(bet)} you have in this pot stays behind.` : ''}`}</p>
    <div class="stack"><button class="btn bad" id="yes">${tour ? 'Give up the seat' : 'Cash out'}</button><button class="btn" data-close>Keep playing</button></div>`, 'sm');
  $('yes').onclick = () => { if (tour) { S = save.session = null; site?.fail(); } else { const n = cashOut(); toast(`${fmt(n)} chips back in your pocket`); } goHome(); };
}

// ---------- order of play ----------
let heroMove = null, pre = false;
async function loop(run) {
  const t = S.t, st = save.stats;
  // The page may have closed after a hand ended but before the players without chips left.
  if (t.over && t.result && await settle(run)) return;
  while (true) {
    if (t.over) {
      if (S.mode === 't') [t.sb, t.bb] = blindsAt(t.handNo);
      S.told = {}; pace.skip = false; pre = false;
      const ev = deal(t, fairRandom);
      st.hands++; store(); bar(); idle();
      await view.playback(ev, t); alive(run);
      help();
    }
    while (!t.over) {
      const i = t.toAct; view.turn(i);
      const ev = i === 0 ? await you(run) : await rival(i, run);
      alive(run);
      const folded = t.seats[0].folded;
      if (t.over) record(save.stats, t.result); // chips have moved in the rules, so record it before anything is shown
      store(); view.turn(-1); idle();
      if (t.seats[0].folded) help();
      await view.playback(ev, t); alive(run);
      if (!t.over && !folded && ev.some((e) => e.t === 'street')) help();
    }
    $('help').classList.remove('on');
    await learn(run);
    pace.skip = false; idle();
    if (await settle(run)) return;
    await wait(500); alive(run);
  }
}
const blindsAt = (hand) => TOURNEY.blinds[Math.min(TOURNEY.blinds.length - 1, Math.floor(hand / TOURNEY.handsPerLevel))];

async function rival(i, run) {
  const t = S.t, r = RIVALS[t.seats[i].who], from = performance.now();
  const a = await think({ kind: 'decide', table: t, who: r, skill: S.skill }); alive(run);
  const o = options(t, i), big = a.type === 'raise' || o.toCall > t.bb * 6;
  await wait(Math.max(0, 380 + Math.random() * (big ? 900 : 420) - (performance.now() - from))); alive(run);
  // Sharper rivals hide their tell more often. Now and then someone does it with a real hand.
  if (a.type === 'raise' && Math.random() < (a.bluff ? 0.85 - S.skill * 0.35 : 0.07)) { if (a.bluff) S.told[i] = 1; await view.tell(i, r.tell); alive(run); }
  if (a.bluff) S.lied = { ...(S.lied || {}), [i]: t.handNo };
  return act(t, a);
}

function you(run) {
  const t = S.t, o = options(t, 0);
  if (pre) { pre = false; idle(); if (!pace.skip) return Promise.resolve(act(t, { type: o.canCheck ? 'check' : 'fold' })); }
  controls(o); help(); sound('turn');
  return new Promise((res) => { heroMove = (a) => { heroMove = null; $('ctl').hidden = true; res(run === pace.run ? act(t, a) : []); }; });
}

// Bluffs seen at a showdown, or shown off after they worked, go in the notebook.
async function learn(run) {
  const t = S.t, lied = S.lied || {};
  delete S.lied;
  for (const i of Object.keys(lied).map(Number)) {
    if (lied[i] !== t.handNo) continue;
    const s = t.seats[i], won = t.result.pots[0].winners.some((w) => w.i === i);
    const seen = t.result.showdown && !s.folded, brag = !t.result.showdown && won && Math.random() < 0.35;
    if (!seen && !brag) continue;
    if (brag) { view.show(i, s.hole); view.tag(i, 'Bluffing!', 'up'); }
    if (seen && !won) save.stats.bluffs++;
    if (S.told[i]) {
      save.tells[s.who] = (save.tells[s.who] || 0) + 1;
      if (save.tells[s.who] === 1) toast(`Noted: ${RIVALS[s.who].name} ${TELLS[RIVALS[s.who].tell]} when bluffing`);
    }
    store();
    if (brag) { await wait(1300); alive(run); }
  }
}

// After a hand: who is out, and is the game finished? Returns true when it is.
async function settle(run) {
  const t = S.t, v = venueOf(S.venue), left = t.seats.filter((s) => !s.out).length, gone = bust(t);
  for (const i of gone) if (i) view.out(i);
  if (S.mode === 't') {
    const at = gone.indexOf(0), alone = t.seats.filter((s) => !s.out).length === 1;
    if (at < 0 && !alone) { if (gone.length) { store(); bar(); await wait(500); } return false; }
    // gone is ordered best finisher first.
    const place = at < 0 ? 1 : left - gone.length + at + 1, won = prize(v, place);
    save.bank += won;
    const n = numberOf(v.id), first = place === 1 && !save.stars[n], stars = starsFor(S.level), hands = t.handNo;
    if (place === 1) { box.star(n, stars); save.stats.first++; }
    S = save.session = null; store();
    if (place === 1) site?.win(stars, { moves: hands, ...(since && { ms: Date.now() - since }) }); else site?.fail();
    await wait(600);
    finish(v, place, won, first, stars);
    return true;
  }
  if (gone.length) {
    // Someone new takes each empty seat.
    for (const i of gone) if (i) {
      const free = Object.keys(RIVALS).filter((k) => !t.seats.some((s) => s.who === k));
      Object.assign(t.seats[i], { who: free[Math.floor(Math.random() * free.length)], stack: v.cash, out: false });
      save.met[t.seats[i].who] = 1;
    }
    if (gone.includes(0)) {
      const can = save.bank >= v.cash;
      sound('lose');
      const again = await new Promise((res) => {
        open('Out of chips', `<p>${can ? `You have ${fmt(save.bank)} left at home.` : 'You do not have enough at home to buy back in here.'}</p><div class="stack">${can ? `<button class="btn go" id="again">Buy in again for ${fmt(v.cash)}</button>` : ''}<button class="btn" id="off">Leave the table</button></div>`, 'sm', true);
        if (can) $('again').onclick = () => res(true);
        $('off').onclick = () => res(false);
      });
      alive(run); dlg.close();
      if (!again) { S = save.session = null; goHome(); return true; }
      save.bank -= v.cash; Object.assign(t.seats[0], { stack: v.cash, out: false });
    }
    store();
    await wait(450); view.sync(t);
  }
  return false;
}
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];
function finish(v, place, won, first, stars) {
  sound(place === 1 ? 'big' : won ? 'win' : 'lose');
  if (place === 1) view.confetti();
  const next = VENUES[VENUES.indexOf(v) + 1];
  open('', `<p style="font-size:18px">${won ? `You take home <b>${fmt(won)}</b> chips.` : 'The top three get paid. Not this time.'}${first && next ? ` ${next.name} will now let you in.` : ''}</p>${place === 1 && stars < 3 ? `<p>${stars === 1 ? 'Normal rivals are worth two stars, hard ones three.' : 'Beat hard rivals here for the third star.'}</p>` : ''}
    <div class="stack">${save.bank >= v.buyin ? `<button class="btn go" id="again">Play again for ${fmt(v.buyin)}</button>` : ''}<button class="btn" id="off">Back to the river</button></div>`, 'sm', true, `<div class="end"><strong>${place === 1 ? 'You won!' : `${ORD[place]} place`}</strong>${v.name}</div>`);
  if ($('again')) $('again').onclick = () => { dlg.close(); save.venue = v.id; begin('t'); };
  $('off').onclick = () => { if (first && next) save.venue = next.id; goHome(); };
}

// ---------- table furniture ----------
function bar() {
  const t = S.t, b = $('blinds');
  b.firstChild.textContent = `Blinds ${fmt(t.sb)}/${fmt(t.bb)}`;
  if (S.mode === 't') {
    const n = TOURNEY.handsPerLevel - ((t.handNo - 1) % TOURNEY.handsPerLevel), last = t.handNo > TOURNEY.handsPerLevel * (TOURNEY.blinds.length - 1);
    b.lastChild.textContent = `${t.seats.filter((s) => !s.out).length} left${last ? '' : n === 1 ? ', up next hand' : `, up in ${n}`}`;
  } else b.lastChild.textContent = venueOf(S.venue).name;
}
function idle() {
  const t = S?.t, h = t && !t.over && !t.seats[0].out, me = h && t.seats[0];
  $('pre').classList.toggle('on', !!(h && !me.folded && !me.allin && t.toAct !== 0));
  $('pre').setAttribute('aria-pressed', pre);
  $('skip').classList.toggle('on', !!(h && me.folded && !pace.skip));
}
$('pre').onclick = () => { pre = !pre; sound('tap'); idle(); };
$('skip').onclick = () => { pace.skip = true; idle(); };

let helpNo = 0;
async function help() {
  const el = $('help'), n = ++helpNo, t = S?.t;
  if (!t || t.over || t.seats[0].folded || t.seats[0].out || !save.set.helper || t.seats[0].hole.length < 2) { el.classList.remove('on'); return; }
  const cards = [...t.seats[0].hole, ...t.board];
  el.firstChild.textContent = handName(score(cards));
  el.lastChild.textContent = '...';
  el.classList.add('on');
  const p = await think({ kind: 'odds', table: t, i: 0, iters: low ? 500 : 1100 });
  if (n === helpNo && S) el.lastChild.textContent = `Wins ${Math.round(p * 100)}%`;
}

// ---------- your turn ----------
let O = null, to = 0;
const unit = () => { const b = S.t.bb; return b >= 1000 ? 100 : b >= 100 ? 10 : b >= 20 ? 5 : 1; };
function controls(o) {
  O = o;
  const t = S.t, none = t.currentBet === 0;
  $('ctl').className = o.canRaise ? '' : 'flat';
  $('fold').hidden = false;
  $('call').innerHTML = o.canCheck ? 'Check' : `${o.toCall >= t.seats[0].stack ? 'All in' : 'Call'}<small>${fmt(o.toCall)}</small>`;
  if (o.canRaise) {
    const base = t.currentBet, full = o.pot + o.toCall;
    const list = t.street === 0 ? [['2.5x', base * 2.5], ['3x', base * 3], ['Pot', base + full]] : [['Half pot', base + full / 2], ['¾ pot', base + full * 0.75], ['Pot', base + full]];
    $('presets').replaceChildren(...[...list, ['All in', o.maxTo]].map(([n, v]) => { const b = document.createElement('button'); b.textContent = n; b._v = fit(v); b.onclick = () => { setTo(b._v); sound('tap'); }; return b; }));
    $('raise')._w = none ? 'Bet' : 'Raise to';
    setTo(o.minTo);
  }
  $('ctl').hidden = false; idle();
}
const fit = (v) => { const u = unit(); v = Math.round(v / u) * u; return v >= O.maxTo - u / 2 ? O.maxTo : Math.max(O.minTo, Math.min(O.maxTo, v)); };
function setTo(v, slide = true) {
  to = fit(v);
  // The slider is finer at the small end, where most bets are.
  const f = O.maxTo > O.minTo ? Math.sqrt((to - O.minTo) / (O.maxTo - O.minTo)) : 1, s = $('slide');
  if (slide) s.value = f * 1000;
  s.style.setProperty('--v', s.value / 10 + '%');
  s.setAttribute('aria-valuetext', fmt(to));
  const all = to === O.maxTo && to >= O.allInTo;
  $('raise').innerHTML = `${all ? 'All in' : $('raise')._w}<small>${fmt(to)}</small>`;
  $('raise').classList.toggle('hot', all);
  let hit = false;
  for (const b of $('presets').children) { const on = !hit && b._v === to; b.classList.toggle('sel', on); hit ||= on; }
}
$('slide').oninput = (e) => setTo(O.minTo + (e.target.value / 1000) ** 2 * (O.maxTo - O.minTo), false);
document.querySelector('.sl').onclick = (e) => { const n = e.target.dataset.n; if (n) setTo(to + n * S.t.bb); };
$('fold').onclick = () => heroMove?.({ type: 'fold' });
$('call').onclick = () => heroMove?.({ type: O.canCheck ? 'check' : 'call' });
$('raise').onclick = () => heroMove?.({ type: 'raise', to });

addEventListener('keydown', (e) => {
  if (dlg.open || e.ctrlKey || e.metaKey || e.altKey || game.hidden) return;
  const k = e.key.toLowerCase();
  if (k === 'escape') { menu(); return; }
  if (e.repeat && !k.startsWith('arrow')) return;
  if (heroMove) {
    if (k === 'f') $('fold').click();
    else if (k === 'c') $('call').click();
    else if (k === 'r' && O.canRaise) $('raise').click();
    else if (O.canRaise && ['arrowup', 'arrowright'].includes(k)) { e.preventDefault(); setTo(to + S.t.bb); } else if (O.canRaise && ['arrowdown', 'arrowleft'].includes(k)) { e.preventDefault(); setTo(to - S.t.bb); } else if (O.canRaise && '1234'.includes(k)) $('presets').children[k - 1].click();
  } else if (k === 's' && $('skip').classList.contains('on')) $('skip').click();
  else if (k === 'f' && $('pre').classList.contains('on')) $('pre').click();
});

// ---------- dialogs ----------
let locked = false;
function open(title, html, cls = '', lock = false, top = '') {
  locked = lock;
  dlg.className = cls;
  dlg.innerHTML = (top || `<div class="dh"><h2>${title}</h2>${lock ? '' : '<button data-close aria-label="Close"><svg><use href="#i-x"/></svg></button>'}</div>`) + `<div class="db">${html}</div>`;
  dlg.setAttribute('aria-label', title || 'Result');
  if (!dlg.open) dlg.showModal();
  dlg.querySelector('.db').scrollTop = 0;
}
dlg.addEventListener('cancel', (e) => { if (locked) e.preventDefault(); });
dlg.addEventListener('click', (e) => { if (e.target.closest('[data-close]') || (e.target === dlg && !locked)) dlg.close(); });

function menu() {
  open('Paused', `<div class="stack"><button class="btn go" data-close>Carry on</button><button class="btn" data-open="set">Settings</button><button class="btn" data-open="book">Notebook and hand ranks</button>
    <button class="btn" id="keep">Go home, keep my seat</button><button class="btn" id="leave">${S.mode === 't' ? 'Give up the seat' : 'Cash out'}</button></div>`, 'sm');
  $('keep').onclick = goHome; $('leave').onclick = askLeave;
}

const seg = (key, opts) => `<div class="tabs" role="radiogroup" data-key="${key}">${opts.map(([v, n]) => `<button role="radio" data-val="${v}" aria-checked="${save.set[key] === v}">${n}</button>`).join('')}</div>`;
const sw = (key, label) => `<button class="sw" role="switch" data-sw="${key}" aria-checked="${save.set[key]}" aria-label="${label}"></button>`;
function settings() {
  open('Settings', `
    <div class="row"><div>Graphics<small>${save.set.gfx === 'auto' ? `Auto picks for this device. Now using ${low ? 'Low' : 'High'}.` : save.set.gfx === 'low' ? 'Flat colors and simple movement, for older devices.' : 'Lighting, shadows, card flips and flying chips.'}</small></div>${seg('gfx', [['auto', 'Auto'], ['high', 'High'], ['low', 'Low']])}</div>
    <div class="row"><div>Game speed</div>${seg('speed', [['relaxed', 'Relaxed'], ['normal', 'Normal'], ['fast', 'Fast']])}</div>
    <div class="row"><div>Sound</div><input type="range" id="vol" min="0" max="100" value="${save.set.vol * 100}" aria-label="Sound volume"></div>
    <div class="row"><div>Hand helper<small>Names your hand and estimates your chance to win.</small></div>${sw('helper', 'Hand helper')}</div>
    <div class="row"><div>Four-color suits<small>Blue diamonds and green clubs.</small></div>${sw('four', 'Four-color suits')}</div>
    <div class="row"><div>Show frame rate</div>${sw('fps', 'Show frame rate')}</div>`);
  $('vol').oninput = (e) => { save.set.vol = e.target.value / 100; setVolume(save.set.vol); };
  $('vol').onchange = () => { store(); wake(); sound('chips'); };
}
dlg.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  const group = b.closest('[data-key]');
  if (group || b.dataset.sw) {
    const key = group ? group.dataset.key : b.dataset.sw;
    save.set[key] = group ? b.dataset.val : !save.set[key];
    if (key === 'gfx' && b.dataset.val === 'auto') save.autoLow = false;
    store(); apply(); fpsMeter(); if (key === 'helper' && S && !game.hidden) help();
    const y = dlg.querySelector('.db').scrollTop; settings(); dlg.querySelector('.db').scrollTop = y;
    dlg.querySelector(group ? `[data-key=${key}] [aria-checked=true]` : `[data-sw=${key}]`).focus({ preventScroll: true });
  }
  if (b.dataset.page) book(b.dataset.page);
});

const HANDS = [['Royal flush', [51, 47, 43, 39, 35], 5], ['Straight flush', [30, 26, 22, 18, 14], 5], ['Four of a kind', [28, 29, 30, 31, 4], 4], ['Full house', [44, 45, 46, 24, 27], 5], ['Flush', [49, 37, 29, 17, 5], 5], ['Straight', [32, 29, 26, 23, 16], 5], ['Three of a kind', [20, 21, 22, 43, 5], 3], ['Two pair', [40, 42, 9, 11, 48], 4], ['One pair', [50, 51, 32, 21, 4], 2], ['High card', [49, 40, 27, 18, 5], 1]];
function book(page = 'who') {
  const st = save.stats;
  const tabs = `<div class="tabs" role="tablist">${[['who', 'Rivals'], ['how', 'How to play'], ['me', 'Your record']].map(([k, n]) => `<button role="tab" data-page="${k}" aria-selected="${k === page}">${n}</button>`).join('')}</div>`;
  const col = { otter: '#2d8073', frog: '#345f8c', duck: '#d39a2c', turtle: '#376a80', rat: '#c98a2f', beaver: '#d9a441', heron: '#8a3d58', hedgehog: '#d9a441', badger: '#3f8a6c', pike: '#d08a3a' };
  const body = page === 'who' ? `<p>Everyone gives something away when they bluff. Watch them before they bet, then see their cards to be sure.</p><div class="riv">${Object.entries(RIVALS).map(([k, r]) => save.met[k]
    ? `<article><div class="pic" style="--c:${col[k]}">${portrait(k)}</div><div class="tx"><h3>${r.name}</h3>${r.style}<br>${save.tells[k] ? `<em>When bluffing, ${TELLS[r.tell]}.</em>` : '<span class="no">No tell spotted yet.</span>'}</div></article>`
    : `<article><div class="pic unk" style="--c:#c9d1dd">${portrait(k)}</div><div class="tx"><h3>${r.what}</h3><span class="no">You have not met yet.</span></div></article>`).join('')}</div>`
    : page === 'how' ? `<p>Make the best five-card hand from your two cards and the five on the table, or bet so well that everyone else folds. There are four rounds of betting: before the first three shared cards, after them, after the fourth and after the fifth.</p>
      <p><b>Check</b> passes for free, <b>call</b> matches the bet, <b>raise</b> makes it bigger and <b>fold</b> gives up the hand. In a tournament the blinds climb every ${TOURNEY.handsPerLevel} hands and the top three are paid. At a cash table you can leave with your chips whenever you like.</p>
      <p>Keys: <kbd>F</kbd> fold, <kbd>C</kbd> check or call, <kbd>R</kbd> raise, arrows change the bet, <kbd>1</kbd> to <kbd>4</kbd> pick a size, <kbd>S</kbd> skips a hand you folded.</p>
      <div class="ranks">${HANDS.map(([n, c, k]) => `<div>${n}<span class="demo">${c.map((x, i) => `<span class="card ${i < k ? '' : 'dim'}"><span class="fc s${x & 3} ${x >> 2 > 8 && x >> 2 < 12 ? 'ct' : ''}">${view.faceHTML(x)}</span></span>`).join('')}</span></div>`).join('')}</div>`
    : `<div class="figs">${[[fmt(st.hands), 'hands played'], [fmt(st.won), 'hands won'], [fmt(st.big), 'biggest pot won'], [`${fmt(st.first)} of ${fmt(st.played)}`, 'tournaments won'], [fmt(st.bluffs), 'bluffs caught'], [st.best ? handName(st.best) : 'None yet', 'best hand']].map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
  open('Notebook', body);
  dlg.querySelector('.dh').insertAdjacentHTML('afterend', tabs);
}

document.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]')?.dataset.open;
  if (o) { wake(); if (o === 'book') book(); else if (o === 'set') settings(); else menu(); }
});
addEventListener('pointerdown', wake, { passive: true });

let toastT;
function toast(s) { const el = $('toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 3200); }

let sizing = 0;
addEventListener('resize', () => { cancelAnimationFrame(sizing); sizing = requestAnimationFrame(() => { fitScene(); if (!game.hidden) view.layout(); }); });
addEventListener('pagehide', store);

// ---------- go ----------
apply(); setVolume(save.set.vol); fpsMeter();
S = save.session;
drawHome();
box.onAccount(() => { if (!home.hidden) drawHome(); });
if (location.hash === '#dev') window.dev = { save, store, view, pace, get S() { return S; }, get move() { return heroMove; }, finish, potSize };
