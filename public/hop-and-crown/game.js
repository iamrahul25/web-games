/*
 * Hop & Crown: the board on screen, the players and the flow of a game. Rules and bots live in engine.js; the bots think in worker.js.
 * A board theme is one row in THEMES.
 */
(function () {
'use strict';
const E = window.CheckersEngine, GS = window.GS;
const $ = s => document.querySelector(s);
const KEY = 'hop-and-crown-v1';
const CROWN = '<svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" fill="#ffd34a" stroke="#a5700b" stroke-width="1.3" stroke-linejoin="round"/><circle cx="12" cy="15" r="1.4" fill="#e0457b"/></svg>';

const THEMES = {
  plum:{name:'Plum',frame:'#6e1d44',rim:'#e9a93b',dk:'#8b2c58',lt:'#f6dde5',acc:'#a8174a',aB:'#e0336c',aS:'#951845',bB:'#fff6ea',bS:'#c7aa86',tint:'#f8eef2',tintD:'#1d1218'},
  walnut:{name:'Walnut',frame:'#4a2a16',rim:'#d1a05a',dk:'#7c4a2a',lt:'#efd6b0',acc:'#9a4a1c',aB:'#d23b2e',aS:'#86190f',bB:'#3a3431',bS:'#0f0d0c',tint:'#f7f0e6',tintD:'#1b140f'},
  lagoon:{name:'Lagoon',frame:'#0d4a4c',rim:'#f2c14e',dk:'#1d7d7a',lt:'#d6f0ea',acc:'#0e6f6c',aB:'#ff6f5b',aS:'#c23b29',bB:'#2c4775',bS:'#101f3d',tint:'#ecf6f4',tintD:'#0f1a1a'},
  night:{name:'Midnight',frame:'#161a36',rim:'#c9a54e',dk:'#2e3568',lt:'#cdd3ec',acc:'#3c42a0',aB:'#f4b72c',aS:'#a8720a',bB:'#e6eaf2',bS:'#8e98ad',tint:'#eef0f8',tintD:'#10121f'},
  candy:{name:'Candy',frame:'#e2709f',rim:'#ffffff',dk:'#f2a3c3',lt:'#fff2f7',acc:'#d9417f',aB:'#2fc4a0',aS:'#178066',bB:'#9c7df2',bS:'#5e3fc0',tint:'#fdf1f6',tintD:'#1e1219'},
  classic:{name:'Classic black and white',frame:'#19191b',rim:'#d8d8d6',dk:'#4d4e53',lt:'#f7f7f5',acc:'light-dark(#26262a,#74757d)',aB:'#ffffff',aS:'#b9b9b6',bB:'#2b2b2f',bS:'#09090a',tint:'#f3f3f2',tintD:'#131314'}
};
const BOTS = {
  easy:{name:'Pebble',stars:1,desc:'Pebble looks a move or two ahead and often walks into traps. A gentle start.'},
  medium:{name:'Juno',stars:2,desc:'Juno plans a few moves out and grabs free pieces, but leaves gaps you can jump.'},
  hard:{name:'Rook',stars:3,desc:'Rook reads deep combinations and punishes loose pieces. Guard your back row.'},
  elite:{name:'Vesper',stars:3,desc:'Vesper searches as deep as time allows and rarely slips. Expect a long fight.'},
  adaptive:{name:'Echo',stars:0,desc:''}
};
const LVLS = ['easy','medium','hard','elite','adaptive'];
const LNAME = {easy:'Easy',medium:'Medium',hard:'Hard',elite:'Elite',adaptive:'Adaptive'};

function avatar(kind){
  const F = {
    you:['var(--acc)','<circle cx="32" cy="36" r="17" fill="#ffd9b8"/><path d="M15 30c2-12 32-12 34 0-6-4-28-4-34 0z" fill="#3b2418"/><path d="M19 17l5 5 8-9 8 9 5-5-2 9H21z" fill="#ffd34a" stroke="#a5700b" stroke-width="1.2" stroke-linejoin="round"/><circle cx="26" cy="37" r="2.2" fill="#2a1a12"/><circle cx="38" cy="37" r="2.2" fill="#2a1a12"/><path d="M26 44q6 5 12 0" stroke="#2a1a12" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="22" cy="42" r="2.4" fill="#ff9e9e" opacity=".6"/><circle cx="42" cy="42" r="2.4" fill="#ff9e9e" opacity=".6"/>'],
    easy:['#7cc6ea','<ellipse cx="32" cy="40" rx="20" ry="17" fill="#c9d3dc"/><ellipse cx="27" cy="33" rx="6" ry="3" fill="#e6ecf1"/><path d="M23 39q3 3 6 0M35 39q3 3 6 0" stroke="#3b4a57" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M29 46q3 2 6 0" stroke="#3b4a57" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="21" cy="44" r="2.6" fill="#ff9fb0" opacity=".7"/><circle cx="43" cy="44" r="2.6" fill="#ff9fb0" opacity=".7"/><path d="M44 18l3 3m-1-5 4 4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
    medium:['#ffb347','<circle cx="32" cy="38" r="17" fill="#ffe0bf"/><path d="M15 36c0-14 34-14 34 0-4-8-30-8-34 0z" fill="#7a3d1c"/><path d="M41 22l8-5v10zM41 22l-8-5v10z" fill="#e0336c"/><circle cx="41" cy="22" r="2.4" fill="#b0174a"/><circle cx="26" cy="39" r="2.4" fill="#2a1a12"/><circle cx="38" cy="39" r="2.4" fill="#2a1a12"/><path d="M27 46q5 4 10 0" stroke="#2a1a12" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    hard:['#6f7f92','<rect x="17" y="24" width="30" height="30" rx="8" fill="#d7dde4"/><path d="M17 26v-8h6v5h5v-5h8v5h5v-5h6v8z" fill="#aab4c0"/><path d="M23 35l7 2M41 35l-7 2" stroke="#2a3440" stroke-width="2.4" stroke-linecap="round"/><circle cx="27" cy="40" r="2.3" fill="#2a3440"/><circle cx="37" cy="40" r="2.3" fill="#2a3440"/><path d="M27 48h10" stroke="#2a3440" stroke-width="2.4" stroke-linecap="round"/>'],
    elite:['#5b2a86','<circle cx="32" cy="39" r="16" fill="#f1d6ff"/><path d="M16 38c0-16 32-16 32 0-3-6-8-7-16-7s-13 1-16 7z" fill="#1d1230"/><path d="M32 13l2.5 5 5.5.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.5-.8z" fill="#ffd34a"/><path d="M23 40q3-3 6 0M35 40q3-3 6 0" stroke="#2a1640" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M28 47q4 2 8 0" stroke="#2a1640" stroke-width="2.2" fill="none" stroke-linecap="round"/>'],
    adaptive:['#22a88f','<rect x="16" y="24" width="32" height="28" rx="12" fill="#dff7f1"/><path d="M32 24v-8" stroke="#dff7f1" stroke-width="2.5"/><circle cx="32" cy="14" r="3.5" fill="#ffd34a"/><path d="M22 37q2.5-3 5 0t5 0M33 37q2.5-3 5 0t5 0" stroke="#145d50" stroke-width="2.2" fill="none" stroke-linecap="round" transform="translate(-1 0)"/><path d="M26 45q6 4 12 0" stroke="#145d50" stroke-width="2.3" fill="none" stroke-linecap="round"/>']
  }[kind];
  return `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${F[0]}"/>${F[1]}</svg>`;
}

// ---------- persistence ----------
const DEF = {set:{level:'medium',theme:'plum',rules:'classic',first:'you',sound:true,fast:false,dots:true,nums:true},
  st:{easy:[0,0,0],medium:[0,0,0],hard:[0,0,0],elite:[0,0,0],adaptive:[0,0,0],streak:0,best:0,skill:0.35,ag:0},game:null};
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch(e) { S = {}; }
S.set = Object.assign({}, DEF.set, S.set || {});
S.st = Object.assign(JSON.parse(JSON.stringify(DEF.st)), S.st || {});
if (!S.stars || typeof S.stars !== 'object') S.stars = {}; // stars per bot, 1 to 5 like the levels of the other games
if (!THEMES[S.set.theme]) S.set.theme = 'plum';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e) {} };

// ---------- worker (bot thinks off the main thread when allowed) ----------
let W = null, wid = 0; const wcb = {};
try {
  W = new Worker('worker.js');
  W.onmessage = e => { const f = wcb[e.data.id]; delete wcb[e.data.id]; f && f(e.data.r); };
  W.onerror = () => { W = null; };
} catch(e) { W = null; }
function call(fn, ...args){
  return new Promise(res => {
    if (W) {
      const id = ++wid; let done = false;
      wcb[id] = r => { done = true; res(r); };
      setTimeout(() => { if (!done) { delete wcb[id]; W = null; res(E[fn](...args)); } }, 6000);
      try { W.postMessage({id, fn, args}); } catch(e) { delete wcb[id]; W = null; res(E[fn](...args)); }
    } else setTimeout(() => res(E[fn](...args)), 30);
  });
}

// ---------- audio ----------
let AC = null;
function ac(){ if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch(e) {} } if (AC && AC.state === 'suspended') AC.resume().catch(()=>{}); return AC; }
function tone(f, t0, dur, type='sine', vol=.2, f2){
  const c = ac(); if (!c || !S.set.sound) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .05);
}
function knock(t0=0, vol=.35, f=900){
  const c = ac(); if (!c || !S.set.sound) return;
  const n = c.sampleRate * .06, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/n, 4);
  const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + t0;
  s.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 2.5; g.gain.value = vol;
  s.connect(bp).connect(g).connect(c.destination); s.start(t);
  tone(f/5, t0, .09, 'sine', vol*.5, f/8);
}
const SFX = {
  pick:() => tone(660, 0, .07, 'triangle', .12, 880),
  move:() => knock(0, .4, 850),
  cap:() => { knock(0, .45, 1300); knock(.07, .35, 1700); tone(1400, .05, .12, 'triangle', .06); },
  crown:() => [523,659,784,1047].forEach((f,i) => tone(f, i*.08, .25, 'triangle', .12)),
  bad:() => tone(140, 0, .16, 'square', .06, 110),
  win:() => [523,659,784,659,784,1047].forEach((f,i) => tone(f, i*.11, .3, 'triangle', .13)),
  lose:() => [392,349,311,262].forEach((f,i) => tone(f, i*.16, .35, 'sine', .12)),
  draw:() => [440,523,440].forEach((f,i) => tone(f, i*.14, .3, 'sine', .1)),
  hint:() => tone(988, 0, .15, 'sine', .1, 1319)
};

// ---------- theme ----------
function applyTheme(){
  const T = THEMES[S.set.theme], r = document.documentElement.style;
  document.documentElement.dataset.board = S.set.theme;
  for (const k of ['frame','rim','dk','lt','acc','aB','aS','bB','bS','tint','tintD']) r.setProperty('--' + k, T[k]);
  r.setProperty('--dur', S.set.fast ? '120ms' : '260ms');
  r.setProperty('--nums', S.set.nums ? 'block' : 'none');
}

// ---------- board ----------
const board = $('#board');
const SQ = [];
for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
  const d = document.createElement('div');
  if ((r + c) & 1) { const i = r*4 + (c >> 1); d.className = 'sq d'; d.dataset.i = i; d.innerHTML = '<s>' + (i+1) + '</s>'; SQ[i] = d; }
  else d.className = 'sq l';
  board.appendChild(d);
}
const pcs = document.createElement('div'); pcs.id = 'pcs'; board.appendChild(pcs);
let PE = new Array(32).fill(null);
function mkPiece(i, p){
  const el = document.createElement('div');
  el.className = 'pc nt ' + (p > 0 ? 'a' : 'b') + (Math.abs(p) === 2 ? ' k' : '');
  el.innerHTML = '<b></b>' + CROWN;
  place(el, i); pcs.appendChild(el);
  requestAnimationFrame(() => el.classList.remove('nt'));
  return el;
}
function place(el, i){ const [r, c] = E.RC[i]; el.style.setProperty('--r', r); el.style.setProperty('--c', c); }
function sync(){
  pcs.innerHTML = ''; PE = new Array(32).fill(null);
  for (let i = 0; i < 32; i++) if (g.b[i]) PE[i] = mkPiece(i, g.b[i]);
}

// ---------- game state ----------
let g, gen = 0, busy = false, sel = null, prefix = [], hintMoves = 0, undos = 0, regrets = [], gameLevel, gameRules, botName, playerFirst;
const HUMAN = 1;
function rules(){ return {flying: gameRules === 'flying'}; }

// The site counts a try from the first move of a new game, or from where a saved one goes on.
let told = false;
function report(){ if (!told) { told = true; GS.level(levelId()); } }
const levelId = () => LVLS.indexOf(gameLevel) + 1;

function newGame(saved){
  told = false; gen++; busy = false; sel = null; prefix = [];
  const s = saved || {level:S.set.level, rules:S.set.rules, first: S.set.first === 'toss' ? (Math.random() < .5 ? 'you' : 'bot') : S.set.first, moves:[], hints:0, undos:0, regrets:[]};
  gameLevel = s.level; gameRules = s.rules; playerFirst = s.first;
  botName = BOTS[gameLevel].name;
  hintMoves = s.hints || 0; undos = s.undos || 0; regrets = s.regrets || [];
  g = E.newGame(rules(), s.first === 'you' ? 1 : -1);
  for (const mv of s.moves) {
    const m = g.moves.find(x => x.from === mv[0] && x.path.join() === mv.slice(1).join());
    if (!m || g.over) break;
    E.play(g, m);
  }
  if (g.over) { S.game = null; save(); return newGame(); }
  S.game = s; saveGame();
  $('#avB').innerHTML = avatar(gameLevel); $('#bName').textContent = botName;
  sync(); render(); renderLog();
  if (saved && g.plies.length) report();
  if (!saved) toast(s.first === 'you' ? 'You go first' : botName + ' goes first');
  next();
}
function saveGame(){
  if (!S.game) return;
  S.game.moves = g.plies.map(p => [p.move.from, ...p.move.path]);
  S.game.hints = hintMoves; S.game.undos = undos; S.game.regrets = regrets.slice(-60);
  save();
}

function next(){
  render();
  if (g.over) return finish();
  if (g.side !== HUMAN) botTurn();
}

async function botTurn(){
  const my = gen; busy = true; render();
  await sleep(S.set.fast ? 120 : 420);
  while (scrim.classList.contains('show') && my === gen) await sleep(200);
  if (my !== gen) return;
  let skill = S.st.skill;
  if (gameLevel === 'adaptive' && regrets.length >= 4) {
    const avg = regrets.reduce((a,b) => a+b, 0) / regrets.length;
    skill = clamp(skill + clamp((40 - avg) / 500, -.08, .08), 0, 1);
  }
  const t0 = Date.now();
  const r = await call('chooseMove', g.b, g.side, gameLevel, {rules: rules(), skill});
  if (my !== gen) return;
  const wait = (S.set.fast ? 150 : 550) - (Date.now() - t0);
  if (wait > 0) await sleep(wait);
  if (my !== gen) return;
  const m = g.moves.find(x => E.sameMove(x, r.move)) || g.moves[0];
  await doMove(m, 0, my);
}

async function doMove(m, startStep, my){
  busy = true; clearMarks();
  const prevB = g.b, side = g.side, wasHuman = side === HUMAN;
  const pieceVal = g.b[m.from];
  await animate(m, startStep, my);
  if (my !== gen) return;
  report();
  E.play(g, m);
  const crowned = Math.abs(pieceVal) === 1 && Math.abs(g.b[m.path[m.path.length-1]]) === 2;
  if (crowned) { SFX.crown(); toast(wasHuman ? 'Crowned! Your piece is a king' : botName + ' crowned a king'); }
  sync(); markLast(m); saveGame(); renderLog();
  busy = false;
  if (wasHuman && gameLevel === 'adaptive' && !g.over) {
    call('grade', prevB, side, m, rules(), 4).then(v => { if (v != null && my === gen) { regrets.push(v); saveGame(); } });
  }
  next();
}

function sleep(ms){ return new Promise(r => setTimeout(r, ms)); }
function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
function dur(){ return S.set.fast ? 120 : 260; }

async function animate(m, startStep, my){
  const el = PE[m.from]; if (!el) return;
  el.classList.add('mv');
  for (let k = startStep; k < m.path.length; k++) {
    if (my !== gen) return;
    const to = m.path[k], cap = m.caps.length > 0;
    if (cap) { el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); }
    place(el, to);
    if (cap) {
      const v = m.caps[k];
      setTimeout(() => { if (my !== gen) return; const ve = PE[v]; if (ve) { ve.classList.add('gone'); burst(v, g.b[v]); } SFX.cap(); }, dur()*.55);
    } else setTimeout(() => SFX.move(), dur()*.8);
    await sleep(dur() + (cap ? 40 : 10));
  }
  el.classList.remove('hop', 'mv');
}
function burst(i, p){
  const [r, c] = E.RC[i], b = document.createElement('div');
  b.className = 'burst'; b.style.left = c*12.5 + '%'; b.style.top = r*12.5 + '%';
  const col = p > 0 ? 'var(--aB)' : 'var(--bB)';
  for (let k = 0; k < 10; k++) { const a = k/10*Math.PI*2, d = 120 + Math.random()*120; const s = document.createElement('i'); s.style.cssText = `--c:${k%3?col:'var(--yel)'};--x:${Math.cos(a)*d}%;--y:${Math.sin(a)*d}%`; b.appendChild(s); }
  pcs.appendChild(b); setTimeout(() => b.remove(), 700);
}

// ---------- marks ----------
let lastM = null;
function clearMarks(){ for (const s of SQ) s.classList.remove('sel','dest','cap','hint'); for (const e of PE) if (e) e.classList.remove('must','up'); }
function markLast(m){ for (const s of SQ) s.classList.remove('last'); lastM = m; if (m) { SQ[m.from].classList.add('last'); SQ[m.path[m.path.length-1]].classList.add('last'); } }
function cands(){ return g.moves.filter(m => m.from === sel && prefix.every((p, k) => m.path[k] === p)); }
function showSel(){
  clearMarks();
  if (g.over || g.side !== HUMAN || busy) return;
  const capt = g.moves[0] && g.moves[0].caps.length > 0;
  if (sel == null) {
    if (capt) for (const m of g.moves) PE[m.from] && PE[m.from].classList.add('must');
    return;
  }
  const at = prefix.length ? prefix[prefix.length-1] : sel;
  SQ[at].classList.add('sel');
  const el = PE[sel]; el && el.classList.add('up');
  if (S.set.dots || prefix.length) for (const m of cands()) { const s = SQ[m.path[prefix.length]]; s.classList.add('dest'); if (capt) s.classList.add('cap'); }
}

// ---------- input ----------
let drag = null;
board.addEventListener('pointerdown', e => {
  const sq = e.target.closest('.sq.d'); if (!sq) return;
  ac();
  const i = +sq.dataset.i;
  if (busy || g.over || g.side !== HUMAN) { if (!g.over && g.side !== HUMAN) toast(botName + ' is thinking'); return; }
  // continuing a multi-jump
  if (prefix.length) { tapDest(i); return; }
  if (g.b[i] * HUMAN > 0) {
    const mine = g.moves.filter(m => m.from === i);
    if (!mine.length) {
      const capt = g.moves[0] && g.moves[0].caps.length;
      SFX.bad(); PE[i] && (PE[i].classList.remove('shake'), void PE[i].offsetWidth, PE[i].classList.add('shake'));
      toast(capt ? 'You must jump: a capture is on the board' : 'That piece has no moves');
      sel = null; showSel(); return;
    }
    sel = i; prefix = []; SFX.pick(); showSel();
    const r = board.getBoundingClientRect();
    drag = {i, x:e.clientX, y:e.clientY, on:false, el:PE[i], w:r.width/8};
    try { board.setPointerCapture(e.pointerId); } catch(_) {}
    return;
  }
  if (sel != null) tapDest(i);
});
board.addEventListener('pointermove', e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.on && Math.hypot(dx, dy) > 8) { drag.on = true; drag.el.classList.add('drag'); }
  if (drag.on) drag.el.style.transform = `translate(${dx}px,${dy}px)`;
});
function endDrag(e){
  if (!drag) return;
  const d = drag; drag = null;
  if (!d.on) return;
  d.el.classList.remove('drag'); d.el.style.transform = '';
  const t = document.elementFromPoint(e.clientX, e.clientY), sq = t && t.closest && t.closest('.sq.d');
  if (sq && +sq.dataset.i !== d.i) { d.el.classList.add('nt'); tapDest(+sq.dataset.i, true); requestAnimationFrame(() => d.el && d.el.classList.remove('nt')); }
}
board.addEventListener('pointerup', endDrag);
board.addEventListener('pointercancel', () => { if (drag) { drag.el.classList.remove('drag'); drag.el.style.transform = ''; drag = null; } });

function tapDest(i, fromDrag){
  const cs = cands();
  const hit = cs.filter(m => m.path[prefix.length] === i);
  if (!hit.length) {
    if (prefix.length) { SFX.bad(); toast('Keep jumping with the same piece'); return; }
    if (g.b[i] * HUMAN > 0) return;
    sel = null; showSel(); return;
  }
  const np = prefix.concat(i);
  const done = hit.find(m => m.path.length === np.length);
  if (done) {
    const start = prefix.length; prefix = []; sel = null;
    if (fromDrag) { place(PE[done.from], done.path[start]); }
    doMove(done, fromDrag ? start : start, gen);
    return;
  }
  // partial multi-jump: show the hop now, keep going
  const m = hit[0], k = prefix.length, el = PE[sel];
  prefix = np;
  el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop', 'mv'); place(el, i);
  const v = m.caps[k]; setTimeout(() => { const ve = PE[v]; if (ve) { ve.classList.add('gone'); burst(v, g.b[v]); } SFX.cap(); }, dur()*.55);
  showSel();
}

// ---------- render ----------
function render(){
  const c = E.count(g.b);
  $('#nA').textContent = c.am + c.ak; $('#nB').textContent = c.bm + c.bk;
  const lostA = 12 - c.am - c.ak, lostB = 12 - c.bm - c.bk;
  $('#tA').innerHTML = '<i style="background:var(--bB)"></i>'.repeat(lostB);
  $('#tB').innerHTML = '<i style="background:var(--aB)"></i>'.repeat(lostA);
  const yourTurn = !g.over && g.side === HUMAN;
  $('#cA').classList.toggle('on', yourTurn);
  $('#cB').classList.toggle('on', !g.over && g.side !== HUMAN);
  $('#cB').classList.toggle('think', !g.over && g.side !== HUMAN);
  const t = $('#turn'), capt = yourTurn && g.moves[0] && g.moves[0].caps.length;
  t.classList.toggle('cap', !!capt);
  t.innerHTML = `<span class="sw" style="background:${g.over ? 'var(--yel)' : yourTurn ? 'var(--aB)' : 'var(--bB)'};box-shadow:inset 0 -2px 0 rgba(0,0,0,.25)"></span><span>${
    g.over ? (g.over.winner === HUMAN ? 'You won' : g.over.winner ? botName + ' won' : 'Draw') :
    yourTurn ? (capt ? 'Capture! You must jump' : 'Your move') : botName + ' is thinking'}</span>`;
  $('#bUndo').disabled = !canUndo();
  $('#bHint').disabled = !yourTurn || busy;
  $('#bFast').classList.toggle('act', S.set.fast);
  $('#bSound').classList.toggle('act', S.set.sound);
  $('#sndIco').innerHTML = S.set.sound ? '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>' : '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 6 6M22 9l-6 6"/>';
  $('#streak').hidden = !S.st.streak; $('#streak span').textContent = S.st.streak;
  showSel();
}
function canUndo(){ return !busy && !g.over && g.plies.some(p => p.side === HUMAN); }

function renderLog(){
  const L = $('#log'); let h = '';
  const nm = s => s === HUMAN ? '<b class="ya">You</b>' : `<b class="yb">${botName}</b>`;
  if (!g.plies.length) h = `<p class="empty">${g.side === HUMAN ? 'You move first. Tap a piece, then a glowing square.' : botName + ' moves first.'}</p>`;
  g.plies.forEach((p, k) => {
    const m = p.move, n = m.caps.length;
    const crowned = Math.abs(p.piece) === 1 && (k + 1 < g.plies.length ? Math.abs(g.plies[k+1].b[m.path[m.path.length-1]]) === 2 : Math.abs(g.b[m.path[m.path.length-1]]) === 2);
    const txt = n ? `jumped ${E.notation(m)}${n > 1 ? ', taking ' + n : ''}` : `moved ${E.notation(m)}`;
    h += `<p class="${k && p.side === HUMAN ? 'sep' : ''}">${nm(p.side)} ${txt}${crowned ? ' and was crowned' : ''}</p>`;
  });
  if (g.over) h += `<p class="sep end">${resultLine()}</p>`;
  L.innerHTML = h; L.scrollTop = L.scrollHeight;
}
function resultLine(){
  const o = g.over; if (!o) return '';
  if (!o.winner) return o.reason === 'repeat' ? 'Draw: the same position came up three times.' : 'Draw: 40 moves each with no capture or man moved.';
  const who = o.winner === HUMAN ? 'You' : botName, other = o.winner === HUMAN ? botName : 'you';
  return `${who} won: ${o.reason === 'blocked' ? other + (other === 'you' ? ' have' : ' has') + ' no moves left' : 'every piece captured'}.`;
}

// ---------- end of game ----------
function finish(){
  if (S.game && S.game.done) return showResult();
  const o = g.over, rec = S.st[gameLevel];
  const res = o.winner === HUMAN ? 0 : o.winner ? 1 : 2;
  rec[res]++;
  if (res === 0) { S.st.streak++; S.st.best = Math.max(S.st.best, S.st.streak); } else if (res === 1) S.st.streak = 0;
  let skillMsg = '';
  if (gameLevel === 'adaptive') {
    const before = S.st.skill;
    let d = res === 0 ? .09 : res === 1 ? -.08 : .02;
    if (res === 0 && (undos || hintMoves)) d /= 2;
    if (regrets.length >= 5) { const avg = regrets.reduce((a,b)=>a+b,0)/regrets.length; d += clamp((40 - avg)/400, -.05, .05); }
    S.st.skill = clamp(before + d, 0.02, 1); S.st.ag++;
    skillMsg = `Echo ${S.st.skill >= before ? 'stepped up' : 'eased off'} to level ${lv10(S.st.skill)} of 10.`;
  }
  S.game.done = true; S.game.res = res; S.game.skillMsg = skillMsg;
  if (res === 0) { S.stars[levelId()] = starsOf(gameLevel); GS.win(S.stars[levelId()], { moves: Math.ceil(g.plies.length/2) }); }
  else GS.fail(res === 1 ? 'lost' : 'draw');
  save();
  render(); renderLog();
  if (res === 0) { SFX.win(); confetti(); } else if (res === 1) SFX.lose(); else SFX.draw();
  setTimeout(showResult, res === 0 ? 900 : 600);
}
const lv10 = s => (1 + s * 9).toFixed(1);

function showResult(){
  const res = S.game.res, rec = S.st[gameLevel];
  const title = res === 0 ? 'You won!' : res === 1 ? botName + ' won' : 'Draw';
  const icon = res === 0 ? `<svg class="crown" viewBox="0 0 24 24">${CROWN.slice(CROWN.indexOf('<path'), CROWN.lastIndexOf('</svg>'))}</svg>` : `<div class="vs"><figure><div class="ava">${avatar(res === 1 ? gameLevel : 'you')}</div></figure></div>`;
  const c = E.count(g.b);
  open(`<div class="res">${icon}<h2>${title}</h2><p class="sub">${resultLine()}</p>
    <div class="big3"><div><b>${Math.ceil(g.plies.length/2)}</b><span>moves</span></div><div><b>${c.am+c.ak}</b><span>your pieces left</span></div><div><b>${rec[0]}-${rec[1]}-${rec[2]}</b><span>vs ${LNAME[gameLevel]} (W-L-D)</span></div></div>
    ${S.game.skillMsg ? `<p class="desc" style="min-height:0">${S.game.skillMsg}</p><div class="lvlbar"><i style="width:${S.st.skill*100}%"></i></div>` : ''}
    <div class="acts" style="margin-top:18px"><button class="btn" data-x="close">See board</button><button class="btn y" data-x="again">Play again</button></div></div>`);
  $('#dlg').querySelector('[data-x=again]').onclick = () => { close(); S.game = null; newGame(); };
  $('#dlg').querySelector('[data-x=close]').onclick = close;
}

// ---------- dialogs ----------
const scrim = $('#scrim'), dlg = $('#dlg');
function open(html){ dlg.innerHTML = html; scrim.classList.add('show'); const f = dlg.querySelector('.btn.y') || dlg.querySelector('button'); f && f.focus({preventScroll:true}); }
function close(){ scrim.classList.remove('show'); }
scrim.addEventListener('pointerdown', e => { if (e.target === scrim && scrim.dataset.lock !== '1') close(); });
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape' && scrim.classList.contains('show') && scrim.dataset.lock !== '1') close();
  if (scrim.classList.contains('show')) return;
  if (e.key === 'u' || e.key === 'U') doUndo();
  if (e.key === 'h' || e.key === 'H') doHint();
  if (e.key === 'n' || e.key === 'N') newDlg();
});

/** One star for the first win against a bot, two for 3 wins, three for 10. Stars from the player's account count too. */
function starsOf(l){
  const w = S.st[l][0];
  return Math.max(w >= 10 ? 3 : w >= 3 ? 2 : w >= 1 ? 1 : 0, Math.min(3, S.stars[LVLS.indexOf(l) + 1] || 0));
}
function stars(l){
  const n = starsOf(l);
  return `<span class="stars" role="img" aria-label="${n} of 3 stars">${'<em>★</em>'.repeat(n)}${'★'.repeat(3-n)}</span>`;
}
function segH(name, opts, cur, cls=''){
  return `<div class="seg ${cls}" data-k="${name}" role="radiogroup">${opts.map(o => `<button role="radio"${o[2] ? ` title="${o[2]}" aria-label="${o[2]}"` : ''} aria-checked="${o[0]===cur}" class="${o[0]===cur?'on':''}" data-v="${o[0]}">${o[1]}</button>`).join('')}</div>`;
}
function thumb(k){ const T = THEMES[k]; return `<span class="thm" style="--fr:${T.frame}"><i style="left:0;top:0;background:${T.lt}"></i><i style="right:0;top:0;background:${T.dk}"></i><i style="left:0;bottom:0;background:${T.dk}"></i><i style="right:0;bottom:0;background:${T.lt}"></i><u style="left:6%;background:${T.aB}"></u><u style="right:6%;background:${T.bB}"></u></span>`; }
const BOARDS = Object.keys(THEMES).map(k => [k, thumb(k), THEMES[k].name]);
function levelDesc(l){
  if (l === 'adaptive') return S.st.ag ? `Echo learns from how you play and stays just ahead of you. Now at level ${lv10(S.st.skill)} of 10 after ${S.st.ag} game${S.st.ag>1?'s':''}.` : 'Echo watches your moves and results, then plays just above your level. It starts gentle and grows with you.';
  const r = S.st[l]; return BOTS[l].desc + (r[0]+r[1]+r[2] ? ` You are ${r[0]}-${r[1]}-${r[2]} against ${BOTS[l].name}.` : '');
}
function newDlg(){
  const inGame = g && g.plies.length && !g.over;
  const draft = Object.assign({}, S.set);
  const html = () => `<div class="vs"><figure><div class="ava">${avatar('you')}</div>You</figure><span class="x">vs</span><figure><div class="ava">${avatar(draft.level)}</div>${BOTS[draft.level].name}</figure></div>
    <h2>New game</h2><p class="sub">${inGame ? 'The game you are in will be lost.' : 'Pick a bot and a board.'}</p>
    <div class="row"><label>Bot level</label>${segH('level', LVLS.map(l => [l, `${LNAME[l]}${stars(l)}`]), draft.level)}</div>
    <div class="row"><label>Kings</label>${segH('rules', [['classic','Classic<small>One step</small>'],['flying','Flying<small>Any distance</small>']], draft.rules)}</div>
    <div class="row"><label>First move</label>${segH('first', [['you','You'],['bot','Bot'],['toss','Coin toss']], draft.first)}</div>
    <div class="row"><label>Board</label>${segH('theme', BOARDS, draft.theme, 'th')}</div>
    <p class="desc">${levelDesc(draft.level)}${draft.rules === 'flying' ? ' Flying kings glide any distance and men may capture backwards.' : ''}</p>
    <div class="acts">${inGame || (g && g.over) ? '<button class="btn" data-x="keep">Keep playing</button>' : ''}<button class="btn y ${inGame || (g && g.over) ? '' : 'full'}" data-x="play">Play</button></div>`;
  const bind = () => {
    dlg.querySelectorAll('.seg').forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      draft[sg.dataset.k] = b.dataset.v; SFX.pick();
      if (sg.dataset.k === 'theme') { S.set.theme = draft.theme; applyTheme(); save(); }
      const st = dlg.scrollTop; dlg.innerHTML = html(); bind(); dlg.scrollTop = st;
    }));
    const k = dlg.querySelector('[data-x=keep]'); if (k) k.onclick = close;
    dlg.querySelector('[data-x=play]').onclick = () => { ac(); Object.assign(S.set, draft); save(); applyTheme(); close(); S.game = null; newGame(); };
  };
  open(html()); bind();
}
function howDlg(){
  open(`<h2>How to play</h2><div class="txt">
    <p>Capture all of the bot's pieces, or leave it with no move, to win.</p>
    <ul><li>Pieces move one square diagonally forward onto a dark square.</li>
    <li>Jump an enemy piece by hopping over it to the empty square beyond. Captures are compulsory, and if another jump is open from where you land, you keep jumping.</li>
    <li>Reach the far row and your piece is crowned a king. Kings move and jump forward and backward. A piece that is crowned ends its move there.</li>
    <li><b>Flying kings</b> rule: kings travel any distance along a diagonal and can capture from afar, and men may capture backwards too.</li>
    <li>It's a draw after 40 moves each with no capture and no man moved, or when the same position comes up three times.</li></ul>
    <h3>Controls</h3><ul><li>Tap a piece, then a glowing square, or drag the piece there.</li><li>Undo takes back your last move and the bot's reply. Hint flashes a strong move.</li><li>Keys: U undo, H hint, N new game.</li></ul></div>
    <div class="acts" style="margin-top:18px"><button class="btn y full" data-x="ok">Got it</button></div>`);
  dlg.querySelector('[data-x=ok]').onclick = close;
}
function setDlg(){
  const T = (k, label) => `<button class="tog" data-k="${k}" aria-pressed="${!!S.set[k]}">${label}<span class="k"></span></button>`;
  const html = () => `<h2>Settings</h2><div class="row"><label>Board</label>${segH('theme', BOARDS, S.set.theme, 'th')}</div>
    ${T('sound','Sound effects')}${T('fast','Fast moves')}${T('dots','Show where a piece can go')}${T('nums','Square numbers on the board')}
    <div class="acts" style="margin-top:18px"><button class="btn y full" data-x="ok">Done</button></div>`;
  const bind = () => {
    dlg.querySelector('.seg').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.set.theme = b.dataset.v; applyTheme(); save(); SFX.pick(); dlg.innerHTML = html(); bind(); });
    dlg.querySelectorAll('.tog').forEach(b => b.onclick = () => { S.set[b.dataset.k] = !S.set[b.dataset.k]; save(); applyTheme(); render(); SFX.pick(); b.setAttribute('aria-pressed', !!S.set[b.dataset.k]); });
    dlg.querySelector('[data-x=ok]').onclick = close;
  };
  open(html()); bind();
}
function statsDlg(confirmReset){
  const tot = LVLS.reduce((a, l) => a + S.st[l][0] + S.st[l][1] + S.st[l][2], 0), wins = LVLS.reduce((a, l) => a + S.st[l][0], 0);
  open(`<h2>Your stats</h2><p class="sub">Kept on this device.</p>
    <div class="big3"><div><b>${tot}</b><span>games</span></div><div><b>${wins}</b><span>wins</span></div><div><b>${S.st.best}</b><span>best streak</span></div></div>
    <table class="st"><thead><tr><th>Bot</th><th>Won</th><th>Lost</th><th>Drawn</th><th>Stars</th></tr></thead><tbody>
    ${LVLS.map(l => `<tr><td>${LNAME[l]} · ${BOTS[l].name}</td><td>${S.st[l][0]}</td><td>${S.st[l][1]}</td><td>${S.st[l][2]}</td><td>${stars(l)}</td></tr>`).join('')}</tbody></table>
    <h3>Echo's level</h3><div class="lvlbar"><i style="width:${S.st.skill*100}%"></i></div><p class="sub" style="text-align:left;margin:4px 0 0">Level ${lv10(S.st.skill)} of 10. Stars: 1 win, 3 wins and 10 wins.</p>
    <div class="acts" style="margin-top:18px"><button class="btn" data-x="reset">${confirmReset ? 'Yes, clear all' : 'Reset stats'}</button><button class="btn y" data-x="ok">Close</button></div>`);
  dlg.querySelector('[data-x=ok]').onclick = close;
  dlg.querySelector('[data-x=reset]').onclick = () => {
    if (!confirmReset) return statsDlg(true);
    S.st = JSON.parse(JSON.stringify(DEF.st)); save(); render(); statsDlg(false); toast('Stats cleared. You keep your stars.');
  };
}

// ---------- buttons ----------
function doUndo(){
  if (!canUndo()) return;
  // in the middle of a multi-jump, only the jumps made so far go back
  if (prefix.length) { gen++; sel = null; prefix = []; sync(); render(); SFX.pick(); return; }
  gen++; busy = false; sel = null; prefix = [];
  do { E.undo(g); } while (g.plies.length && g.side !== HUMAN);
  if (g.side !== HUMAN) { /* bot moved first and we are back at the start */ }
  undos++; saveGame(); sync(); markLast(g.plies.length ? g.plies[g.plies.length-1].move : null); renderLog(); SFX.pick(); next();
}
async function doHint(){
  if (busy || g.over || g.side !== HUMAN) return;
  if (prefix.length) { sel = null; prefix = []; sync(); }
  const my = gen; busy = true; render();
  const m = await call('hint', g.b, g.side, rules());
  busy = false; if (my !== gen) return;
  GS.hint(); hintMoves++; saveGame(); sel = null; prefix = []; render();
  if (!m) return;
  SFX.hint();
  const sq = [m.from, ...m.path];
  sq.forEach(i => { SQ[i].classList.remove('hint'); void SQ[i].offsetWidth; SQ[i].classList.add('hint'); });
  setTimeout(() => sq.forEach(i => SQ[i].classList.remove('hint')), 3300);
}
$('#bUndo').onclick = doUndo;
$('#bHint').onclick = doHint;
$('#bNew').onclick = newDlg;
$('#bRules').onclick = howDlg;
$('#bSet').onclick = setDlg;
$('#bStats').onclick = () => statsDlg(false);
$('#bFast').onclick = () => { S.set.fast = !S.set.fast; save(); applyTheme(); render(); toast(S.set.fast ? 'Fast moves on' : 'Fast moves off'); };
$('#bSound').onclick = () => { S.set.sound = !S.set.sound; save(); render(); if (S.set.sound) SFX.pick(); };
let tt;
function toast(t){ const el = $('#toast'); el.textContent = t; el.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 1800); }

// ---------- confetti ----------
function confetti(){
  const cv = $('#fx'), x = cv.getContext('2d'); const W2 = cv.width = innerWidth, H = cv.height = innerHeight;
  const T = THEMES[S.set.theme], cols = [T.aB, T.bB, '#f4b73f', T.dk, '#ffffff', '#5fe3b3'];
  const P = Array.from({length: 160}, () => ({x: W2/2 + (Math.random()-.5)*W2*.3, y: H*.45, vx: (Math.random()-.5)*16, vy: -Math.random()*17-5, s: 6+Math.random()*7, r: Math.random()*6, vr: (Math.random()-.5)*.4, c: cols[Math.random()*cols.length|0], o: Math.random() < .5}));
  let t = 0;
  (function f(){
    x.clearRect(0, 0, W2, H); t++;
    for (const p of P) { p.vy += .42; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - t/170);
      if (p.o) { x.beginPath(); x.arc(0, 0, p.s/2, 0, 7); x.fill(); } else x.fillRect(-p.s/2, -p.s/4, p.s, p.s/2); x.restore(); }
    if (t < 170) requestAnimationFrame(f); else x.clearRect(0, 0, W2, H);
  })();
}

// ---------- start ----------
applyTheme();
$('#avA').innerHTML = avatar('you');
if (S.game && S.game.moves && !S.game.done) newGame(S.game);
else { S.game = null; newGame(); newDlg(); }
})();
