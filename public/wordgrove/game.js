'use strict';
const $ = (s) => document.querySelector(s);
const ABC = WG.ABC, N = 15;
let dicts = null;
const LEVELS = DATA.levels;
const TIERS = [
  { id: 'easy', name: 'Easy', blurb: 'Gentle goals, friendly bags and three hints a level.', hints: 3, col: '#4fbf72' },
  { id: 'medium', name: 'Medium', blurb: 'Bigger targets and a 7-letter word hunt. Two hints a level.', hints: 2, col: '#f2b632' },
  { id: 'hard', name: 'Hard', blurb: 'Crowded boards, tight goals and one hint a level.', hints: 1, col: '#ec7c3d' },
  { id: 'elite', name: 'Elite', blurb: 'For word wizards: near-perfect scores and 9-letter words.', hints: 1, col: '#d9483b' },
];
const BOTS = {
  easy: { name: 'Pip', col: '#5cb874', blurb: 'Plays short, friendly words' },
  medium: { name: 'Maple', col: '#e0a12b', blurb: 'Knows common words well' },
  hard: { name: 'Rowan', col: '#d8692f', blurb: 'Hunts bonus squares' },
  elite: { name: 'Sage', col: '#b8362c', blurb: 'Knows every word in the list' },
};
const KIND = { target: 'Score goal', long: 'Long word', duel: 'Duel' };

// ---------- icons ----------
const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h4l5 4V6L8 10H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h3.5c4 0 5 10 9 10H21M3 17h3.5c1.7 0 2.8-1.6 3.6-3.5M21 7h-5.5c-1.6 0-2.7 1.4-3.5 3.2M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
  recall: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4l-3 3 3 3M4 7h12a4 4 0 014 4M17 20l3-3-3-3M20 17H8a4 4 0 01-4-4"/></svg>',
  hint: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.7.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z"/></svg>',
  levels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="currentColor"/></svg>',
  duel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
  long: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="#3a2817"><path d="M7 10V8a5 5 0 0110 0v2h1a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2h1zm2 0h6V8a3 3 0 00-6 0v2z"/></svg>',
  leaf: '<svg viewBox="0 0 24 24"><path d="M19.5 4.5C11 4.5 5 8.8 5 15.2c0 1.6.5 3 1.3 4.3C8 13 12.5 10 16 8.5c-4 2.6-7 6.3-8.3 11.4 1.2.7 2.6 1.1 4.1 1.1 6.3 0 9.2-7.6 7.7-16.5z" fill="#2f7d3e"/></svg>',
};
const STAR = (on, c) => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4l-5.8 3.1 1.1-6.5L2.6 9.4l6.5-.9z" fill="${on ? (c || '#ffc93c') : 'rgba(58,40,23,.25)'}" stroke="${on ? '#b67a10' : 'none'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
function fillIcons(root) { (root || document).querySelectorAll('[data-i]').forEach(el => { const i = el.getAttribute('data-i'); if (el.classList.contains('act')) el.querySelector('span').innerHTML = ICON[i]; else el.innerHTML = ICON[i]; }); }

// ---------- storage ----------
const KEY = 'wordgrove-v1';
let S = { stars: {}, best: {}, sound: true, tier: 'easy', wins: {}, games: 0 };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

// ---------- sound ----------
let AC = null;
function ac() { if (!S.sound) return null; if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, type, vol, f2) { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, a.currentTime + t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, a.currentTime + t0 + dur); g.gain.setValueAtTime(0.0001, a.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol || .2, a.currentTime + t0 + .01); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + t0 + dur); o.connect(g).connect(a.destination); o.start(a.currentTime + t0); o.stop(a.currentTime + t0 + dur + .05); }
function knock(t0, f, vol) { const a = ac(); if (!a) return; const len = .06, buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 4); const s = a.createBufferSource(); s.buffer = buf; const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f || 1800; bp.Q.value = 2.5; const g = a.createGain(); g.gain.value = vol || .5; s.connect(bp).connect(g).connect(a.destination); s.start(a.currentTime + (t0 || 0)); tone((f || 1800) / 6, t0 || 0, .08, 'sine', (vol || .5) * .35); }
const SFX = {
  pick: () => knock(0, 2400, .25),
  drop: () => knock(0, 1500, .45),
  back: () => knock(0, 1100, .3),
  shuffle: () => { for (let i = 0; i < 5; i++) knock(i * .045, 1600 + Math.random() * 900, .22); },
  play: (sc) => { const base = 523; const n = sc >= 40 ? 5 : sc >= 20 ? 4 : 3; for (let i = 0; i < n; i++) tone(base * Math.pow(2, [0, 4, 7, 12, 16][i] / 12), i * .07, .22, 'triangle', .16); },
  bingo: () => { [0, 4, 7, 12, 7, 12, 16, 19].forEach((s, i) => tone(523 * Math.pow(2, s / 12), i * .08, .3, 'triangle', .15)); },
  bad: () => { tone(180, 0, .18, 'square', .06, 120); tone(150, .12, .2, 'square', .05, 100); },
  bot: () => knock(0, 1300, .35),
  star: (i) => tone(784 * Math.pow(2, i * 4 / 12), 0, .35, 'sine', .2),
  win: () => { [0, 4, 7, 12].forEach((s, i) => tone(392 * Math.pow(2, s / 12), i * .12, .4, 'triangle', .16)); tone(784, .5, .7, 'sine', .14); },
  lose: () => { [7, 4, 0, -5].forEach((s, i) => tone(392 * Math.pow(2, s / 12), i * .16, .35, 'triangle', .12)); },
  tap: () => knock(0, 2000, .18),
};
function sfx(k, x) { try { SFX[k] && SFX[k](x); } catch (e) {} }

// ---------- helpers ----------
function tileHTML(L, wild, extra) {
  if (L === WG.BLANK) return `<div class="t wild blankface ${extra || ''}"><b>?</b></div>`;
  return `<div class="t ${wild ? 'wild' : ''} ${extra || ''}"><b>${ABC[L]}</b>${wild ? '' : `<i>${WG.VAL[L]}</i>`}</div>`;
}
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(toast.h); toast.h = setTimeout(() => t.className = 'toast', 2200); }
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
function modal(html, cls) { $('#modal').className = 'modal ' + (cls || ''); $('#modal').innerHTML = html; $('#veil').classList.add('on'); }
function closeModal() { $('#veil').classList.remove('on'); }
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function totalStars() { return Object.values(S.stars).reduce((a, b) => a + b, 0); }
function tierOf(n) { return TIERS[Math.floor((n - 1) / 25)]; }
function unlocked(n) { const k = (n - 1) % 25; return k === 0 || (S.stars[n - 1] || 0) > 0 || (S.stars[n] || 0) > 0; }

// ---------- home ----------
function renderHome() {
  $('#logo').innerHTML = [...'WORDGROVE'].map((c, i) => `<div class="t" style="--s:clamp(30px,9vw,54px);animation:slideIn .5s ${i * .05}s both"><b>${c}</b><i>${WG.VAL[c.charCodeAt(0) - 65]}</i></div>`).join('');
  const done = Object.keys(S.stars).filter(k => S.stars[k] > 0).length;
  $('#homestats').innerHTML = `<span>${done}/100 levels</span><span>★ ${totalStars()}/300</span>` + (Object.values(S.wins).reduce((a, b) => a + b, 0) ? `<span>${Object.values(S.wins).reduce((a, b) => a + b, 0)} match wins</span>` : '');
  const next = nextLevel();
  $('#contLbl').textContent = done ? `Continue: ${tierOf(next).name} level ${((next - 1) % 25) + 1}` : 'Start with Easy level 1';
  $('#bSoundH').textContent = 'Sound: ' + (S.sound ? 'on' : 'off');
}
function nextLevel() { for (const T of TIERS) { const i0 = TIERS.indexOf(T) * 25; for (let k = 1; k <= 25; k++) if (!(S.stars[i0 + k] > 0)) { if (T.id === S.tier || k > 1 || i0 === 0) return i0 + k; break; } } for (let n = 1; n <= 100; n++) if (!(S.stars[n] > 0)) return n; return 100; }

// ---------- level select ----------
function renderLevels() {
  const tier = TIERS.find(t => t.id === S.tier) || TIERS[0]; const i0 = TIERS.indexOf(tier) * 25;
  $('#tabs').innerHTML = TIERS.map((t, ti) => { let st = 0; for (let k = 1; k <= 25; k++) st += S.stars[ti * 25 + k] || 0; return `<button class="tab ${t === tier ? 'on' : ''}" data-t="${t.id}">${t.name}<small>★ ${st}/75</small></button>`; }).join('');
  $('#tierHead').innerHTML = `<h2>${tier.name}</h2><p>${tier.blurb}</p>`;
  $('#lvTotal').textContent = `★ ${totalStars()} of 300`;
  let cur = 0; for (let k = 1; k <= 25; k++) if (unlocked(i0 + k) && !(S.stars[i0 + k] > 0)) { cur = i0 + k; break; }
  $('#lgrid').innerHTML = LEVELS.slice(i0, i0 + 25).map(L => {
    const st = S.stars[L.n] || 0, open = unlocked(L.n);
    return `<div class="t lv ${open ? '' : 'lock'} ${L.n === cur ? 'cur' : ''}" data-n="${L.n}"><span class="k">${ICON[L.kind]}</span><b>${(L.n - 1) % 25 + 1}</b>${open ? `<span class="st">${STAR(st > 0)}${STAR(st > 1)}${STAR(st > 2)}</span>` : `<span class="lk">${ICON.lock}</span>`}</div>`;
  }).join('');
}

// ---------- game state ----------
let G = null;      // current game
let R = [];        // player's rack tiles in the UI: {id, t, sq, as}
let sel = null;    // selected rack tile id
let cursor = null; // {sq, dir} for typing
let busy = false;
let tileId = 1;

function newGame(opts) {
  // opts: {level: L} or {match: botLevel}
  const lv = opts.level || null;
  const seed = lv ? lv.seed : (Date.now() ^ (Math.random() * 1e9)) >>> 0;
  const B = WG.newBoard();
  let bag;
  if (lv) {
    for (const [s, L] of lv.start) { B.b[s] = L; B.w[s] = 0; }
    bag = WG.fullBag(); for (const [, L] of lv.start) bag.splice(bag.indexOf(L), 1);
    WG.shuffle(bag, WG.rng(seed));
  } else bag = WG.shuffle(WG.fullBag(), WG.rng(seed));
  const players = [{ name: 'You', rack: [], score: 0, col: '#3b82c4' }];
  const botLevel = lv ? (lv.kind === 'duel' ? lv.bot : null) : opts.match;
  if (botLevel) players.push({ name: BOTS[botLevel].name, rack: [], score: 0, bot: botLevel, col: BOTS[botLevel].col });
  for (const p of players) while (p.rack.length < 7 && bag.length) p.rack.push(bag.pop());
  const tier = lv ? tierOf(lv.n) : null;
  G = { mode: lv ? 'level' : 'match', n: lv ? lv.n : 0, kind: lv ? lv.kind : 'match', lv, B: { b: [...B.b], w: [...B.w] }, bag, rs: WG.rng(seed + 1).state(),
    players, turn: 0, myTurns: 0, scoreless: 0, log: [], hints: lv ? tier.hints : 3, over: false, longHit: 0, last: [], started: Date.now() };
  syncRack(true);
  saveGame();
}
function board() { return { b: Int8Array.from(G.B.b), w: Uint8Array.from(G.B.w) }; }
function rngG() { const r = WG.rng(0); r.set(G.rs); return r; }
function syncRack(anim) {
  const keep = R.filter(x => G.players[0].rack.includes(x.t));
  // rebuild preserving order of tiles still present
  const pool = G.players[0].rack.slice(); const out = [];
  for (const x of R) { const i = pool.indexOf(x.t); if (i >= 0 && x.sq < 0) { pool.splice(i, 1); out.push({ id: x.id, t: x.t, sq: -1, as: -1 }); } }
  for (const t of pool) out.push({ id: tileId++, t, sq: -1, as: -1, fresh: anim });
  R = out; void keep;
}
function saveGame() { try { if (G && !G.over) localStorage.setItem(KEY + ':game', JSON.stringify({ G, order: R.map(x => x.t) })); else localStorage.removeItem(KEY + ':game'); } catch (e) {} }
function loadGame() { try { const o = JSON.parse(localStorage.getItem(KEY + ':game') || 'null'); if (!o || !o.G) return false; G = o.G; if (G.lv) G.lv = LEVELS[G.n - 1]; R = o.order.map(t => ({ id: tileId++, t, sq: -1, as: -1 })); return true; } catch (e) { return false; } }

// ---------- layout ----------
// The board takes all the room it can. Two arrangements are measured and the one with the bigger board wins:
//  - side: board on the left, goal, rack, buttons and move list in a column on the right (desktops, landscape);
//  - stack: goal above the board, rack and buttons under it (phones, portrait tablets). When the screen is wide
//    enough, the rack and the buttons share one row so the board gets more height.
const lay = { goalH: -1 };
function layout() {
  const w = window.innerWidth, h = window.innerHeight, root = document.documentElement.style;
  const game = $('#game'), rackRow = $('.rackRow'), main = $('.mainCol'), rack = $('#rack');
  const bar = $('#game .bar'), barH = (bar && bar.offsetHeight) || 56;
  // board = 15 cells + 16 gaps + frame padding of 0.2 cell on each side
  const fit = (m) => {
    let gap = 2, cell = Math.floor((m - 16 * gap) / 15.4);
    if (cell < 28) { gap = 1; cell = Math.floor((m - 16 * gap) / 15.4); }
    return { cell: Math.max(16, Math.min(cell, 84)), gap };
  };
  const sideW = Math.round(Math.max(290, Math.min(420, w * 0.28)));
  root.setProperty('--side', sideW + 'px');
  const sideFit = fit(Math.min(w - sideW - 36, h - barH - 14));

  game.classList.add('stack');
  game.classList.toggle('short', h < 700);
  if (rackRow.parentNode !== main) main.appendChild(rackRow);
  let rs = Math.floor((w - 20 - 354) / 7); // rack (7 tiles + padding) beside a 284px block of buttons
  const inline = rs >= 42;
  if (!inline) rs = Math.floor((Math.min(w, 620) - 56) / 7.5);
  rs = Math.max(34, Math.min(inline ? 58 : 62, rs));
  rackRow.classList.toggle('inline', inline);
  rack.style.setProperty('--rs', rs + 'px');
  const goalH = $('#goalM').offsetHeight, rackH = rackRow.offsetHeight;
  const stackFit = fit(Math.min(w - 20, h - barH - goalH - rackH - 34));

  let f = stackFit;
  if (w >= 640 && sideFit.cell > stackFit.cell) {
    game.classList.remove('stack', 'short');
    rackRow.classList.remove('inline');
    $('#goalD').after(rackRow);
    rack.style.setProperty('--rs', Math.max(34, Math.min(58, Math.floor((sideW - 60) / 7))) + 'px');
    f = sideFit;
    lay.goalH = -1;
  } else lay.goalH = goalH;
  root.setProperty('--cell', f.cell + 'px');
  root.setProperty('--gap', f.gap + 'px');
  if (G) renderBoard();
}

// ---------- rendering ----------
const PLBL = ['', ['2×', 'letter'], ['3×', 'letter'], ['2×', 'word'], ['3×', 'word']];
function buildBoard() {
  const el = $('#board'); let h = '';
  for (let s = 0; s < 225; s++) h += `<div class="cell" data-s="${s}"></div>`;
  el.innerHTML = h;
}
function premHTML(s) {
  const p = WG.PREM[s]; if (!p) return '';
  if (p === 5) return `<div class="pm p5">${ICON.leaf}</div>`;
  const big = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cell')) >= 58;
  return big ? `<div class="pm p${p}">${PLBL[p][0]}<small>${PLBL[p][1]}</small></div>`
    : `<div class="pm sm p${p}">${PLBL[p][0].replace('×', '') + (PLBL[p][1] === 'word' ? 'W' : 'L')}</div>`;
}
function renderBoard(newSet) {
  const cells = $('#board').children;
  const pend = new Map(); for (const x of R) if (x.sq >= 0) pend.set(x.sq, x);
  const lastSet = new Set(G.last || []);
  for (let s = 0; s < 225; s++) {
    const c = cells[s]; let h;
    const L = G.B.b[s];
    if (L >= 0) h = tileHTML(L, G.B.w[s], (lastSet.has(s) ? 'last ' : '') + (newSet && newSet.has(s) ? 'new' : ''));
    else if (pend.has(s)) { const x = pend.get(s); h = premHTML(s) + tileHTML(x.t === 26 ? x.as : x.t, x.t === 26, 'pend').replace('class="t', `data-id="${x.id}" class="t`); }
    else h = premHTML(s);
    if (cursor && cursor.sq === s && L < 0 && !pend.has(s)) h += `<span class="arrow">${cursor.dir ? '↓' : '→'}</span>`;
    if (c._h !== h) { c.innerHTML = h; c._h = h; }
    c.classList.toggle('cursor', !!(cursor && cursor.sq === s && L < 0 && !pend.has(s)));
  }
  preview();
}
function renderRack() {
  const el = $('#rack'); const list = R.filter(x => x.sq < 0);
  let h = list.map(x => tileHTML(x.t, false, (x.id === sel ? 'sel ' : '') + (x.fresh ? 'in' : '')).replace('class="t', `data-id="${x.id}" class="t`)).join('');
  for (let i = list.length; i < 7; i++) h += '<div class="slot"></div>';
  el.innerHTML = h;
  list.forEach((x, i) => { if (x.fresh) { const t = el.children[i]; t.style.animationDelay = (i * .05) + 's'; } x.fresh = false; });
}
function placed() { return R.filter(x => x.sq >= 0).map(x => [x.sq, x.t === 26 ? x.as : x.t, x.t === 26 ? 1 : 0]); }
let lastEval = null;
function preview() {
  document.querySelectorAll('.badge').forEach(b => b.remove());
  const tiles = placed(); const play = $('#aPlay');
  lastEval = null;
  if (!tiles.length || !myTurn()) { play.disabled = true; play.classList.remove('ready'); play.innerHTML = 'Play<small>' + (myTurn() ? 'place tiles' : 'wait…') + '</small>'; updateButtons(); return; }
  const ev = WG.evaluate(dicts.full, board(), tiles); lastEval = ev;
  const last = tiles.slice().sort((a, b) => b[0] - a[0])[0][0];
  const cellEl = $('#board').children[last];
  const fr = $('#frame').getBoundingClientRect(), cr = cellEl.getBoundingClientRect();
  const bd = document.createElement('div');
  if (ev.words) {
    bd.className = 'badge' + (ev.ok ? '' : ' bad'); bd.textContent = ev.ok ? '+' + ev.score : '✕';
    bd.style.left = (cr.right - fr.left) + 'px'; bd.style.top = (cr.top - fr.top) + 'px';
    $('#frame').appendChild(bd);
  }
  play.disabled = !ev.words; play.classList.toggle('ready', !!ev.ok);
  play.innerHTML = 'Play<small>' + (ev.ok ? '+' + ev.score + (ev.bingo ? ' · full rack!' : '') : ev.words ? 'not a word' : 'check tiles') + '</small>';
  updateButtons();
}
function myTurn() { return G && !G.over && G.turn === 0 && !busy; }
function updateButtons() {
  const anyPlaced = R.some(x => x.sq >= 0);
  $('#aRecall').disabled = !anyPlaced;
  $('#aSwap').disabled = !myTurn();
  $('#aShuffle').disabled = false;
  const hb = $('#aHint'); hb.disabled = !myTurn() || G.hints <= 0; hb.querySelector('.cnt') && hb.querySelector('.cnt').remove();
  hb.lastChild.textContent = 'Hint' + (G.hints > 0 ? ' (' + G.hints + ')' : '');
}
function goalHTML() {
  const lv = G.lv, me = G.players[0];
  if (G.players.length > 1) {
    const bot = G.players[1];
    const sub = G.mode === 'level' ? `Round ${Math.min(G.myTurns + (G.turn === 0 && !G.over ? 1 : 0), lv.turns)} of ${lv.turns}` : `${G.bag.length} tiles in the bag`;
    return `<div style="width:100%"><div class="goal" style="margin-bottom:8px"><div class="gicon">${ICON.duel}</div><div class="gtext"><div class="gt">${G.mode === 'level' ? 'Duel: outscore ' + bot.name : 'Quick match vs ' + bot.name}</div><div class="gs">${sub}</div></div></div>
      <div class="duelrow"><div class="who ${G.turn === 0 && !G.over ? 'now' : ''}"><div class="av" style="background:${me.col}">Y</div><div><div class="nm">You</div><div class="sc" id="sc0">${me.score}</div></div></div><span class="vs">VS</span>
      <div class="who ${G.turn === 1 && !G.over ? 'now' : ''}"><div class="av" style="background:${bot.col}">${bot.name[0]}</div><div><div class="nm">${bot.name}${G.turn === 1 && !G.over ? '<span class="thinking"><i></i><i></i><i></i></span>' : ''}</div><div class="sc" id="sc1">${bot.score}</div></div></div></div></div>`;
  }
  const left = lv.turns - G.myTurns;
  const dots = Array.from({ length: lv.turns }, (_, i) => `<i class="${i < G.myTurns ? 'used' : ''}"></i>`).join('');
  if (lv.kind === 'target') {
    const max = lv.s3 * 1.05; const pct = Math.min(100, me.score / max * 100);
    const mk = (v, n) => `<span class="mk" style="left:${v / max * 100}%">${STAR(me.score >= v)}</span>`;
    return `<div style="width:100%"><div class="goal"><div class="gicon">${ICON.target}</div><div class="gtext"><div class="gt">Score ${lv.goal} in ${lv.turns} turns</div><div class="gs">You have <b id="sc0">${me.score}</b> · ${left} turn${left === 1 ? '' : 's'} left</div></div><div class="turns">${dots}</div></div>
      <div class="prog"><div class="fill" style="width:${pct}%"></div>${mk(lv.goal)}${mk(lv.s2)}${mk(lv.s3)}</div></div>`;
  }
  return `<div style="width:100%"><div class="goal"><div class="gicon">${ICON.long}</div><div class="gtext"><div class="gt">Make a word of ${lv.goal}+ letters</div><div class="gs">${left} turn${left === 1 ? '' : 's'} left · score <b id="sc0">${me.score}</b> · 3★ by turn ${lv.s3}</div></div><div class="turns">${dots}</div></div></div>`;
}
function lastMoveHTML() { const e = G.log[G.log.length - 1]; if (!e) return `<div class="lastmv">${G.players.length > 1 ? 'You go first.' : 'Drag tiles onto the board to make a word.'}</div>`; const P = G.players[e.p]; return `<div class="lastmv"><span class="dot" style="background:${P.col}"></span>${e.p ? P.name : 'You'}: ${e.text}${e.score ? ' · +' + e.score : ''}</div>`; }
function renderSide() {
  const gh = goalHTML().replace(/<\/div>$/, lastMoveHTML() + '</div>'); $('#goalM').innerHTML = gh; $('#goalD').innerHTML = gh;
  const tierName = G.lv ? tierOf(G.n).name : 'Quick match';
  $('#gTitle').innerHTML = G.lv ? `${tierName} · Level ${(G.n - 1) % 25 + 1}<small>${KIND[G.kind]}</small>` : `Quick match<small>${WG.BOT_LEVELS[G.players[1].bot].name} bot</small>`;
  $('#gBag').innerHTML = `${G.bag.length}<span style="font-size:11px;opacity:.8">&nbsp;left</span>`;
  $('#gSound').innerHTML = S.sound ? ICON.sound : ICON.mute;
  $('#bagN').textContent = G.bag.length;
  // log
  $('#log').innerHTML = G.log.length ? G.log.slice().reverse().map(e => `<div class="row"><span class="dot" style="background:${G.players[e.p].col}"></span><span class="w">${e.text}</span><span class="p">${e.score ? '+' + e.score : ''}</span></div>`).join('') : '<div class="empty">Your moves will show here.</div>';
  $('#tracker').innerHTML = trackerHTML();
  $('#legend').innerHTML = `<span><i style="background:var(--dl)"></i>2× letter</span><span><i style="background:var(--tl)"></i>3× letter</span><span><i style="background:var(--dw)"></i>2× word</span><span><i style="background:var(--tw)"></i>3× word</span><span style="grid-column:span 2;opacity:.85">Use all 7 tiles in one turn: +${WG.BINGO}</span>`;
}
function unseen() {
  const c = new Array(27).fill(0);
  for (const t of G.bag) c[t]++;
  if (G.players[1]) for (const t of G.players[1].rack) c[t]++;
  return c;
}
function trackerHTML() { const c = unseen(); return ABC.split('').map((ch, i) => `<span class="${c[i] ? '' : 'gone'}">${ch}<sub>${c[i]}</sub></span>`).join('') + `<span class="${c[26] ? '' : 'gone'}">?<sub>${c[26]}</sub></span>`; }
function renderAll(newSet) { renderSide(); renderBoard(newSet); renderRack(); }

// ---------- placing tiles ----------
function placeTile(x, s, letter) {
  if (G.B.b[s] >= 0 || R.some(y => y.sq === s)) return false;
  if (x.t === 26 && letter == null) { askWild(x, s); return true; }
  x.sq = s; if (x.t === 26) x.as = letter; sel = null;
  sfx('drop');
  if (cursor && cursor.sq === s) advanceCursor();
  renderBoard(); renderRack();
  const t = $('#board').children[s].querySelector('.t'); if (t) t.classList.add('new');
  return true;
}
function askWild(x, s) {
  modal(`<h2>Wild tile</h2><p>Pick the letter this tile stands for. It scores 0 points.</p><div class="letters">${ABC.split('').map((c, i) => `<div class="t" data-l="${i}"><b>${c}</b></div>`).join('')}</div><div class="btns"><button class="mbtn" id="wCancel">Cancel</button></div>`);
  $('#modal').querySelectorAll('[data-l]').forEach(el => el.onclick = () => { closeModal(); placeTile(x, s, +el.dataset.l); });
  $('#wCancel').onclick = () => { closeModal(); };
}
function returnTile(x) { x.sq = -1; x.as = -1; sfx('back'); renderBoard(); renderRack(); }
function recall() { let any = false; for (const x of R) if (x.sq >= 0) { x.sq = -1; x.as = -1; any = true; } if (any) sfx('back'); renderBoard(); renderRack(); }
function shuffleRack() {
  const free = R.filter(x => x.sq < 0); const r = Math.random;
  for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
  R = R.filter(x => x.sq >= 0).concat(free); free.forEach(x => x.fresh = true); sfx('shuffle'); renderRack();
}
function advanceCursor() {
  if (!cursor) return; const step = cursor.dir ? N : 1; let s = cursor.sq;
  for (;;) { const r = Math.floor(s / N), c = s % N; if (cursor.dir ? r >= 14 : c >= 14) { cursor = null; return; } s += step; if (G.B.b[s] < 0 && !R.some(y => y.sq === s)) { cursor.sq = s; return; } }
}

// ---------- pointer / drag ----------
let drag = null;
function cellAt(x, y) { const el = document.elementFromPoint(x, y); const c = el && el.closest && el.closest('.cell'); return c ? +c.dataset.s : -1; }
function overRack(x, y) { const r = $('#rack').getBoundingClientRect(); return x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 20 && y <= r.bottom + 10; }
function onDown(e) {
  if (!G || G.over) return;
  const t = e.target.closest('.t[data-id]'); const cellEl = e.target.closest('.cell');
  if (!t) {
    if (cellEl && myTurn()) {
      const s = +cellEl.dataset.s;
      if (G.B.b[s] >= 0) return;
      if (sel != null) { const x = R.find(y => y.id === sel); if (x) placeTile(x, s); return; }
      cursor = cursor && cursor.sq === s ? { sq: s, dir: 1 - cursor.dir } : { sq: s, dir: 0 }; sfx('tap'); renderBoard();
    }
    return;
  }
  const x = R.find(y => y.id === +t.dataset.id); if (!x) return;
  e.preventDefault();
  drag = { x, el: t, sx: e.clientX, sy: e.clientY, moved: false, from: x.sq, ghost: null, pid: e.pointerId };
}
function onMove(e) {
  if (!drag) return;
  const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
  if (!drag.moved && Math.hypot(dx, dy) < 7) return;
  if (!drag.moved) {
    drag.moved = true; sfx('pick');
    const g = document.createElement('div'); g.className = 'dragT';
    const sz = Math.max(parseFloat(getComputedStyle($('#rack')).getPropertyValue('--rs')) * .95, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cell')) * 1.05, 40);
    g.innerHTML = tileHTML(drag.x.t === 26 ? (drag.x.as >= 0 ? drag.x.as : 26) : drag.x.t, drag.x.t === 26 && drag.x.as >= 0).replace('class="t', `style="--s:${sz}px" class="t`);
    document.body.appendChild(g); drag.ghost = g; drag.el.style.opacity = '.25';
  }
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  document.querySelectorAll('.cell.drop').forEach(c => c.classList.remove('drop'));
  const s = cellAt(e.clientX, e.clientY);
  if (s >= 0 && G.B.b[s] < 0) $('#board').children[s].classList.add('drop');
}
function onUp(e) {
  if (!drag) return;
  const d = drag; drag = null;
  document.querySelectorAll('.cell.drop').forEach(c => c.classList.remove('drop'));
  if (d.ghost) d.ghost.remove();
  if (d.el) d.el.style.opacity = '';
  if (!d.moved) { // tap
    if (d.x.sq >= 0) { returnTile(d.x); return; }
    if (sel != null && sel !== d.x.id) { // swap rack positions
      const a = R.findIndex(y => y.id === sel), b = R.findIndex(y => y.id === d.x.id); [R[a], R[b]] = [R[b], R[a]]; sel = null; sfx('tap'); renderRack(); return;
    }
    if (cursor && myTurn() && sel == null && d.x.sq < 0) { const s = cursor.sq; placeTile(d.x, s); return; }
    sel = sel === d.x.id ? null : d.x.id; sfx('tap'); renderRack(); return;
  }
  const s = cellAt(e.clientX, e.clientY);
  if (s >= 0 && myTurn() && G.B.b[s] < 0) {
    const other = R.find(y => y.sq === s && y !== d.x);
    if (other) { // swap with pending tile there
      const from = d.x.sq; other.sq = from; if (from < 0) { other.as = -1; }
    }
    if (d.x.t === 26 && d.x.as >= 0) { d.x.sq = s; sfx('drop'); renderBoard(); renderRack(); return; }
    d.x.sq = -1; placeTile(d.x, s); return;
  }
  if (overRack(e.clientX, e.clientY)) {
    // drop into rack at position
    const list = R.filter(y => y.sq < 0 && y !== d.x);
    const tiles = [...$('#rack').querySelectorAll('.t[data-id]')].filter(el => +el.dataset.id !== d.x.id);
    let idx = tiles.length; tiles.forEach((el, i) => { const r = el.getBoundingClientRect(); if (idx === tiles.length && e.clientX < r.left + r.width / 2) idx = i; });
    d.x.sq = -1; d.x.as = -1; list.splice(idx, 0, d.x);
    R = R.filter(y => y.sq >= 0).concat(list); sfx('back'); renderBoard(); renderRack(); return;
  }
  renderBoard(); renderRack();
}

// ---------- keyboard ----------
function onKey(e) {
  if ($('#veil').classList.contains('on')) { if (e.key === 'Escape') closeModal(); return; }
  if (!$('#game').classList.contains('on') || !G) return;
  if (e.key === 'Enter') { e.preventDefault(); doPlay(); return; }
  if (e.key === 'Escape') { recall(); cursor = null; renderBoard(); return; }
  if (e.key === 'Backspace') { const p = R.filter(x => x.sq >= 0); if (p.length) { const x = p[p.length - 1]; const s = x.sq; returnTile(x); if (cursor) cursor.sq = s; renderBoard(); } return; }
  if (e.key === ' ') { e.preventDefault(); shuffleRack(); return; }
  if (/^[a-z]$/i.test(e.key) && cursor && myTurn()) {
    const L = e.key.toUpperCase().charCodeAt(0) - 65;
    let x = R.find(y => y.sq < 0 && y.t === L) || R.find(y => y.sq < 0 && y.t === 26);
    if (!x) { toast(`No ${ABC[L]} on your rack`, true); sfx('bad'); return; }
    placeTile(x, cursor.sq, x.t === 26 ? L : null);
  }
}

// ---------- turns ----------
async function doPlay() {
  if (!myTurn()) return;
  const tiles = placed(); if (!tiles.length) return;
  const ev = WG.evaluate(dicts.full, board(), tiles);
  if (!ev.ok) { toast(ev.err, true); sfx('bad'); $('#aPlay').classList.add('shake'); setTimeout(() => $('#aPlay').classList.remove('shake'), 400); return; }
  cursor = null; sel = null;
  await commit(0, tiles, ev);
}
async function commit(p, tiles, ev) {
  const P = G.players[p];
  for (const [s, L, w] of tiles) { G.B.b[s] = L; G.B.w[s] = w; }
  for (const [, L, w] of tiles) { const k = w ? 26 : L; P.rack.splice(P.rack.indexOf(k), 1); }
  P.score += ev.score; G.scoreless = 0;
  const main = ev.words.slice().sort((a, b) => b.word.length - a.word.length || b.score - a.score)[0];
  G.log.push({ p, text: ev.words.map(w => w.word).join(', '), score: ev.score });
  G.last = tiles.map(t => t[0]);
  if (p === 0) { R = R.filter(x => x.sq < 0); }
  const r = rngG(); void r;
  while (P.rack.length < 7 && G.bag.length) P.rack.push(G.bag.pop());
  if (p === 0) G.myTurns++;
  if (p === 0 && G.kind === 'long' && !G.longHit && ev.words.some(w => w.word.length >= G.lv.goal)) G.longHit = G.myTurns;
  if (p === 0) syncRack(true);
  renderAll(new Set(G.last));
  // highlight words + floater
  const lastCell = $('#board').children[tiles.slice().sort((a, b) => b[0] - a[0])[0][0]].getBoundingClientRect();
  floater('+' + ev.score, lastCell.left + lastCell.width / 2, lastCell.top, ev.bingo);
  if (ev.bingo) { floater('Full rack +' + WG.BINGO, window.innerWidth / 2, window.innerHeight * .4, true); sfx('bingo'); confetti(60); }
  else sfx(p === 0 ? 'play' : 'bot', ev.score);
  for (const w of ev.words) for (const s of w.cells) { const t = $('#board').children[s].querySelector('.t'); if (t) t.classList.add('hi'); }
  void main;
  await afterTurn(p);
}
function floater(txt, x, y, bingo) { const f = document.createElement('div'); f.className = 'floater' + (bingo ? ' bingo' : ''); f.textContent = txt; f.style.left = x + 'px'; f.style.top = y + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 1400); }
async function swapTiles(p, ts) {
  const P = G.players[p]; const r = rngG();
  for (const t of ts) P.rack.splice(P.rack.indexOf(t), 1);
  const take = []; while (take.length < ts.length && G.bag.length) take.push(G.bag.pop());
  P.rack.push(...take); G.bag.push(...ts); WG.shuffle(G.bag, r); G.rs = r.state();
  G.scoreless++; G.log.push({ p, text: ts.length ? `Swapped ${ts.length} tile${ts.length > 1 ? 's' : ''}` : 'Passed', score: 0 });
  if (p === 0) { G.myTurns++; R = R.filter(x => x.sq < 0 && false); syncRack(true); }
  renderAll(); await afterTurn(p);
}
async function passTurn(p) {
  G.scoreless++; G.log.push({ p, text: 'Passed', score: 0 });
  if (p === 0) { G.myTurns++; recall(); }
  renderAll(); await afterTurn(p);
}
function levelDone() {
  if (G.mode === 'match') {
    const outP = G.players.findIndex(P => !P.rack.length);
    return (G.bag.length === 0 && outP >= 0) || G.scoreless >= 6;
  }
  const lv = G.lv;
  if (G.kind === 'long' && G.longHit) return true;
  if (G.kind === 'duel') { if (G.players[1] && G.myTurns >= lv.turns && G.turn === 0) return true; if (!G.bag.length && G.players.some(P => !P.rack.length)) return true; return false; }
  if (G.myTurns >= lv.turns) return true;
  if (!G.bag.length && !G.players[0].rack.length) return true;
  return false;
}
async function afterTurn(p) {
  G.turn = G.players.length > 1 ? 1 - p : 0;
  if (levelDone()) { saveGame(); await sleep(900); return finish(); }
  saveGame();
  renderSide(); preview();
  if (G.turn === 1) { busy = true; renderSide(); preview(); await sleep(650); await botTurn(); busy = false; renderSide(); preview(); }
}
async function botTurn() {
  const P = G.players[1]; const r = rngG();
  const t0 = performance.now();
  const mv = WG.botMove(dicts, board(), P.rack, P.bot, Math.random, G.bag.length);
  const wait = Math.max(0, 900 - (performance.now() - t0)); await sleep(wait);
  G.rs = r.state();
  if (mv.type === 'play') {
    const ev = WG.evaluate(dicts.full, board(), mv.tiles);
    // place tiles one by one
    for (const [s, L, w] of mv.tiles.slice().sort((a, b) => a[0] - b[0])) { const c = $('#board').children[s]; c.innerHTML = tileHTML(L, w, 'new pend'); c._h = null; sfx('bot'); await sleep(140); }
    await sleep(250);
    await commit(1, mv.tiles, ev);
  } else if (mv.type === 'swap') { toast(`${P.name} swapped ${mv.tiles.length} tiles`); await swapTiles(1, mv.tiles); }
  else { toast(`${P.name} passed`); await passTurn(1); }
}
function finish() {
  G.over = true; busy = false;
  const me = G.players[0];
  let won = false, stars = 0, head = '', line = '';
  if (G.mode === 'match') {
    // end-of-game rack adjustments
    const outP = G.players.findIndex(P => !P.rack.length && G.bag.length === 0);
    let bonus = 0;
    G.players.forEach((P, i) => { const v = P.rack.reduce((a, t) => a + (t === 26 ? 0 : WG.VAL[t]), 0); P.score -= v; if (i !== outP) bonus += v; });
    if (outP >= 0) G.players[outP].score += bonus;
    const bot = G.players[1]; won = me.score > bot.score;
    head = won ? 'You win!' : me.score === bot.score ? 'A tie!' : `${bot.name} wins`;
    line = `Final score ${me.score} to ${bot.score}. Leftover tiles were taken off each score.`;
    if (won) { S.wins[bot.bot] = (S.wins[bot.bot] || 0) + 1; }
    S.games++; save();
  } else {
    const lv = G.lv;
    if (G.kind === 'target') { won = me.score >= lv.goal; stars = won ? 1 + (me.score >= lv.s2) + (me.score >= lv.s3) : 0; head = won ? 'Goal reached!' : 'So close!'; line = won ? `You scored ${me.score}. Goal was ${lv.goal}.` : `You scored ${me.score} of ${lv.goal}. Try a fresh plan.`; }
    else if (G.kind === 'long') { won = !!G.longHit; stars = won ? 1 + (G.longHit <= lv.s2) + (G.longHit <= lv.s3) : 0; head = won ? 'Long word!' : 'Out of turns'; line = won ? `You built a ${lv.goal}+ letter word on turn ${G.longHit}.` : `No ${lv.goal}-letter word this time. Look for long words through the letters on the board.`; }
    else { const bot = G.players[1]; const m = me.score - bot.score; won = m > 0; stars = won ? 1 + (m >= lv.s2) + (m >= lv.s3) : 0; head = won ? `You beat ${bot.name}!` : `${bot.name} wins this one`; line = `${me.score} to ${bot.score}` + (won ? ` · won by ${m}` : ''); }
    if (won) GS.win(stars, { moves: G.myTurns, ms: Date.now() - G.started }); else GS.fail(G.kind === 'duel' ? 'lost' : 'out of turns');
    if (stars > (S.stars[G.n] || 0)) S.stars[G.n] = stars;
    if (me.score > (S.best[G.n] || 0)) S.best[G.n] = me.score;
    save();
  }
  localStorage.removeItem(KEY + ':game');
  renderSide(); preview();
  if (won) { sfx('win'); confetti(160); } else { confs = []; sfx('lose'); }
  const nextN = G.mode === 'level' && G.n < 100 ? G.n + 1 : 0;
  const words = G.log.filter(e => e.p === 0 && e.score).sort((a, b) => b.score - a.score).slice(0, 3);
  modal(`<h2>${head}</h2>${G.mode === 'level' ? `<div class="bigstars">${STAR(false)}${STAR(false)}${STAR(false)}</div>` : ''}<p>${line}</p>
    ${words.length ? `<p style="font-size:13px;margin-top:10px">Best plays</p><div class="wordsMade">${words.map(w => `<span>${w.text.split(',')[0]} +${w.score}</span>`).join('')}</div>` : ''}
    <div class="btns">${G.mode === 'level' ? `<button class="mbtn" id="rLevels">Levels</button><button class="mbtn" id="rRetry">Replay</button>${won && nextN ? `<button class="mbtn go" id="rNext">Next level</button>` : ''}` : `<button class="mbtn" id="rHome">Home</button><button class="mbtn go" id="rAgain">Play again</button>`}</div>`);
  if (G.mode === 'level') setTimeout(() => { [...$('#modal').querySelectorAll('.bigstars svg')].forEach((s, i) => { if (i < stars) setTimeout(() => { s.outerHTML = STAR(true).replace('<svg', '<svg class="on"'); sfx('star', i); }, i * 350); }); }, 300);
  const on = (id, f) => { const el = $('#' + id); if (el) el.onclick = f; };
  on('rLevels', () => { closeModal(); openLevels(); });
  on('rRetry', () => { closeModal(); startLevel(G.n); });
  on('rNext', () => { closeModal(); if (unlocked(nextN)) startLevel(nextN); else openLevels(); });
  on('rHome', () => { closeModal(); openHome(); });
  const bl = G.players[1] && G.players[1].bot;
  on('rAgain', () => { closeModal(); startMatch(bl); });
}

// ---------- actions ----------
function openSwap() {
  if (!myTurn()) return;
  recall();
  const chosen = new Set();
  const can = G.bag.length >= 1;
  modal(`<h2>Swap or pass</h2><p>${can ? 'Tap the tiles to send back to the bag. You get new ones and your turn ends.' : 'The bag is empty, so you can only pass.'}</p>
    <div class="swaprack">${R.map(x => tileHTML(x.t, false).replace('class="t', `data-id="${x.id}" class="t`)).join('')}</div>
    <div class="btns"><button class="mbtn" id="sCancel">Cancel</button><button class="mbtn" id="sPass">Pass turn</button><button class="mbtn go" id="sGo" disabled style="opacity:.5">Swap</button></div>`);
  $('#modal').querySelectorAll('.swaprack .t').forEach(el => el.onclick = () => {
    if (!can) return; const id = +el.dataset.id;
    if (chosen.has(id)) chosen.delete(id); else if (chosen.size < Math.min(7, G.bag.length)) chosen.add(id);
    el.classList.toggle('on', chosen.has(id)); sfx('tap');
    const b = $('#sGo'); b.disabled = !chosen.size; b.style.opacity = chosen.size ? 1 : .5; b.textContent = chosen.size ? `Swap ${chosen.size}` : 'Swap';
  });
  $('#sCancel').onclick = closeModal;
  $('#sPass').onclick = () => { closeModal(); passTurn(0); };
  $('#sGo').onclick = () => { closeModal(); const ts = R.filter(x => chosen.has(x.id)).map(x => x.t); R = R.filter(x => !chosen.has(x.id)); swapTiles(0, ts); };
}
function useHint() {
  if (!myTurn() || G.hints <= 0) return;
  recall();
  const me = G.players[0];
  let ms = WG.bestMoves(dicts.v35, board(), me.rack, 1, true, G.bag.length);
  if (G.kind === 'long' && !G.longHit) {
    const all = WG.collectMoves(dicts.v35, board(), me.rack).concat(WG.collectMoves(dicts.full, board(), me.rack));
    const longs = all.filter(m => WG.evaluate(dicts.full, board(), m.tiles).words.some(w => w.word.length >= G.lv.goal)).sort((a, b) => b.score - a.score);
    if (longs.length) ms = [longs[0]];
  }
  if (!ms.length) ms = WG.bestMoves(dicts.full, board(), me.rack, 1, true, G.bag.length);
  if (!ms.length) { toast('No word fits this rack. Try a swap.', true); return; }
  G.hints--; GS.hint();
  const m = ms[0];
  for (const [s, L, w] of m.tiles) { const x = R.find(y => y.sq < 0 && (w ? y.t === 26 : y.t === L)); if (x) { x.sq = s; if (w) x.as = L; } }
  sfx('star', 1); renderBoard(); renderRack(); renderSide(); updateButtons();
  toast('Here is a strong play. Press Play to use it, or Recall to keep thinking.');
}
function openMenu() {
  modal(`<h2>Paused</h2><div class="btns" style="flex-direction:column;align-items:stretch">
    <button class="mbtn" id="mHow">How to play</button>
    ${G && G.mode === 'level' ? '<button class="mbtn" id="mRestart">Restart level</button>' : '<button class="mbtn" id="mRestart">New match</button>'}
    <button class="mbtn" id="mLevels">${G && G.mode === 'level' ? 'Level list' : 'Home'}</button>
    <button class="mbtn go" id="mResume">Resume</button></div>`);
  $('#mHow').onclick = howTo; $('#mResume').onclick = closeModal;
  $('#mRestart').onclick = () => { closeModal(); G.mode === 'level' ? startLevel(G.n) : startMatch(G.players[1].bot); };
  $('#mLevels').onclick = () => { closeModal(); G.mode === 'level' ? openLevels() : openHome(); };
}
function howTo() {
  modal(`<h2>How to play</h2><div class="how">
    <h4>Build words</h4><p>Drag tiles from your rack onto the board, or tap a tile and then tap a square. On a keyboard, click a square and type. Words read left to right or top to bottom, and every new word must join the tiles already there.</p>
    <h4>Score</h4><ul><li>Each tile shows its points. Wild tiles (?) can be any letter and score 0.</li>
    <li><b style="color:#2b7fb8">2× / 3× letter</b> squares boost one tile. <b style="color:#c98a00">2× / 3× word</b> squares boost the whole word. Bonuses count only when you first cover them.</li>
    <li>Every word you make in a turn scores, including side words.</li><li>Use all 7 tiles in one turn for +${WG.BINGO}.</li></ul>
    <h4>Levels</h4><ul><li><b>Score goal:</b> reach the target in a set number of turns.</li><li><b>Long word:</b> make one word of the given length. Faster earns more stars.</li><li><b>Duel:</b> outscore a grove bot over a few rounds. Win big for 3 stars.</li></ul>
    <p>Levels open one after another in each tier, and every tier is open from the start. The word list has about 270,000 words.</p>
    <h4>Buttons</h4><p>Shuffle mixes your rack. Recall brings tiles back. Swap trades tiles with the bag but ends your turn. Hint lays down a strong play.</p></div>
    <div class="btns"><button class="mbtn go" id="hOk">Got it</button></div>`);
  $('#hOk').onclick = closeModal;
}
function pickBot() {
  modal(`<h2>Quick match</h2><p>A full game until the bag runs out. Who do you want to play?</p><div class="bots">${Object.entries(BOTS).map(([k, b]) => `<button class="botc" data-b="${k}"><div class="av" style="background:${b.col}">${b.name[0]}</div>${b.name}<small>${WG.BOT_LEVELS[k].name} · ${b.blurb}</small>${S.wins[k] ? `<small>${S.wins[k]} win${S.wins[k] > 1 ? 's' : ''}</small>` : ''}</button>`).join('')}</div><div class="btns"><button class="mbtn" id="bCancel">Cancel</button></div>`);
  $('#modal').querySelectorAll('[data-b]').forEach(el => el.onclick = () => { closeModal(); startMatch(el.dataset.b); });
  $('#bCancel').onclick = closeModal;
}

// ---------- navigation ----------
function openHome() { G = null; renderHome(); show('home'); }
function openLevels() { renderLevels(); show('levels'); }
function enterGame() { show('game'); sel = null; cursor = null; busy = false; if (G.mode === 'level' && !G.over) GS.level(G.n); renderAll(new Set()); layout(); if (!G.over && G.turn === 1) afterTurn(0); }
function startLevel(n) {
  if (!unlocked(n)) return;
  S.tier = tierOf(n).id; save(); R = [];
  newGame({ level: LEVELS[n - 1] }); enterGame();
  const lv = LEVELS[n - 1];
  const txt = lv.kind === 'target' ? `Score ${lv.goal} points in ${lv.turns} turns.` : lv.kind === 'long' ? `Make a word of ${lv.goal} or more letters within ${lv.turns} turns.` : `Outscore ${BOTS[lv.bot].name} over ${lv.turns} rounds.${lv.boss ? ' This is the tier finale!' : ''}`;
  modal(`<h2>${tierOf(n).name} · Level ${(n - 1) % 25 + 1}</h2><p style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;opacity:.8">${KIND[lv.kind]}</p><p style="font-size:17px">${txt}</p>
    <p style="font-size:13px">${lv.kind === 'target' ? `★ ${lv.goal} · ★★ ${lv.s2} · ★★★ ${lv.s3}` : lv.kind === 'long' ? `★★★ by turn ${lv.s3} · ★★ by turn ${lv.s2}` : `★★ win by ${lv.s2}+ · ★★★ win by ${lv.s3}+`}</p>
    <div class="btns"><button class="mbtn go" id="goStart">Let's grow</button></div>`);
  $('#goStart').onclick = () => { closeModal(); ac(); };
}
function startMatch(bot) { R = []; newGame({ match: bot }); enterGame(); }

// ---------- confetti ----------
let confs = [], confRaf = 0;
function confetti(n) {
  const cv = $('#confetti'), ctx = cv.getContext('2d'); cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  const cols = ['#ffc93c', '#4fbf72', '#e2574c', '#9fd3ee', '#fff3d6', '#f08a3c'];
  for (let i = 0; i < n; i++) confs.push({ x: innerWidth * (.2 + Math.random() * .6), y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 13 - 4, r: Math.random() * 6.28, vr: (Math.random() - .5) * .4, s: 6 + Math.random() * 7, c: cols[i % cols.length], life: 0 });
  if (!confRaf) { const step = () => { ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); ctx.clearRect(0, 0, innerWidth, innerHeight); confs = confs.filter(p => p.life < 220 && p.y < innerHeight + 30); for (const p of confs) { p.life++; p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); } if (confs.length) confRaf = requestAnimationFrame(step); else { confRaf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight); } }; confRaf = requestAnimationFrame(step); }
}

// ---------- wiring ----------
function init() {
  dicts = { full: WG.makeDict(DATA.dict.full), v35: WG.makeDict(DATA.dict.v35), v20: WG.makeDict(DATA.dict.v20) };
  fillIcons(); buildBoard();
  $('#bLevels').onclick = () => { ac(); sfx('tap'); openLevels(); };
  $('#bMatch').onclick = () => { ac(); sfx('tap'); pickBot(); };
  $('#bHow').onclick = howTo;
  $('#bSoundH').onclick = () => { S.sound = !S.sound; save(); renderHome(); if (S.sound) sfx('tap'); };
  $('#lvBack').onclick = openHome;
  $('#tabs').onclick = (e) => { const t = e.target.closest('[data-t]'); if (t) { S.tier = t.dataset.t; save(); sfx('tap'); renderLevels(); } };
  $('#lgrid').onclick = (e) => { const t = e.target.closest('[data-n]'); if (!t) return; const n = +t.dataset.n; if (!unlocked(n)) { toast('Finish the level before it to open this one'); return; } ac(); startLevel(n); };
  $('#gBack').onclick = () => { if (!G) return openHome(); saveGame(); G.mode === 'level' ? openLevels() : openHome(); };
  $('#gMenu').onclick = openMenu;
  $('#gSound').onclick = () => { S.sound = !S.sound; save(); renderSide(); if (S.sound) sfx('tap'); };
  $('#gBag').onclick = () => { modal(`<h2>Tiles left: ${G.bag.length}</h2><p>Letters you have not seen yet (in the bag${G.players[1] ? ' or on the bot\'s rack' : ''}).</p><div class="tracker" style="color:var(--ink)">${trackerHTML().replace(/<span class="/g, '<span style="background:#ecdab4" class="')}</div><div class="btns"><button class="mbtn go" id="bgOk">Close</button></div>`); $('#bgOk').onclick = closeModal; };
  $('#aShuffle').onclick = shuffleRack; $('#aRecall').onclick = recall; $('#aSwap').onclick = openSwap; $('#aHint').onclick = useHint; $('#aPlay').onclick = doPlay;
  $('#veil').onclick = (e) => { if (e.target.id === 'veil' && !$('#modal').querySelector('#rNext,#rRetry,#rAgain,#goStart')) closeModal(); };
  document.addEventListener('pointerdown', (e) => { if (e.target.closest('#board,#rack')) onDown(e); });
  document.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerup', onUp); document.addEventListener('pointercancel', onUp);
  document.addEventListener('keydown', onKey);
  window.addEventListener('resize', layout);
  // in the stacked layout the goal panel sits above the board: when its height changes, fit the board again
  if (window.ResizeObserver) new ResizeObserver(() => { if (lay.goalH >= 0 && $('#game').classList.contains('on') && Math.abs($('#goalM').offsetHeight - lay.goalH) > 2) layout(); }).observe($('#goalM'));
  $('#loading').remove();
  if (loadGame()) { renderHome(); enterGame(); toast('Welcome back. Your game is just as you left it.'); }
  else openHome();
}
setTimeout(init, 30);
