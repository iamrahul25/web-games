/*
 * Ninefold: the Sudoku board, worlds, hints and stars. Solving lives in engine.js, the puzzles in levels.js.
 */
(function () {
'use strict';
const GS = window.GS;
const DEV_ALL = (() => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } })();
/** The site's shared mute switch. */
const siteMuted = () => { try { return localStorage.getItem('oolo.sound.muted') === '1'; } catch (e) { return false; } };
const saveSiteMuted = (m) => { try { localStorage.setItem('oolo.sound.muted', m ? '1' : '0'); } catch (e) {} };
const LEVELS = NINEFOLD_LEVELS;
const WORLDS = [
  {name:'Daybreak',tier:'Beginner',a:'#ff7a59',b:'#ffb85c',w:['#ff9a6b','#ffd27a','#ff6f91'],acc:'#ff5a3c',acc2:'#ffa63d',art:'sun'},
  {name:'Meadow',tier:'Easy',a:'#2fb874',b:'#a9d94a',w:['#7ad98c','#d6f06a','#3fc1a0'],acc:'#1f9e5f',acc2:'#8cc63f',art:'leaf'},
  {name:'Lagoon',tier:'Medium',a:'#1194c4',b:'#3fd5d0',w:['#5ccbea','#9af0e0','#3a8de8'],acc:'#0c86c2',acc2:'#25c6c0',art:'wave'},
  {name:'Dusk',tier:'Hard',a:'#7b4ff0',b:'#ee6fc6',w:['#a47cff','#ff9ad6','#6c63ff'],acc:'#7446ee',acc2:'#e85fbf',art:'moon'},
  {name:'Ember',tier:'Expert',a:'#e8402c',b:'#f9a01b',w:['#ff6a3d','#ffbe3b','#d8344f'],acc:'#e03a22',acc2:'#f59a12',art:'flame'},
  {name:'Aurora',tier:'Master',a:'#16346e',b:'#22b8a0',w:['#2ee6a6','#7b8cff','#1b3f8f'],acc:'#14a787',acc2:'#6f7dff',art:'aurora'}
];
const ART = {
  sun:'<svg class="art" viewBox="0 0 100 100"><circle cx="58" cy="42" r="20" fill="#fff7d6"/><g stroke="#fff3c2" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M58 8v8M58 68v8M24 42h8M84 42h8M34 18l6 6M76 60l6 6M82 18l-6 6M40 60l-6 6"/></g></svg>',
  leaf:'<svg class="art" viewBox="0 0 100 100"><path d="M30 80C30 40 60 18 92 14c0 40-22 66-62 66z" fill="#eaffd0" opacity=".9"/><path d="M34 76C50 56 64 42 84 24" stroke="#5aa83a" stroke-width="3" fill="none"/><path d="M14 70c0-18 12-30 30-32 0 18-12 30-30 32z" fill="#d1f7a6" opacity=".8"/></svg>',
  wave:'<svg class="art" viewBox="0 0 100 100"><g fill="none" stroke="#e8fffd" stroke-width="5" stroke-linecap="round"><path d="M10 40c10-10 20-10 30 0s20 10 30 0 20-10 30 0" opacity=".95"/><path d="M10 56c10-10 20-10 30 0s20 10 30 0 20-10 30 0" opacity=".7"/><path d="M10 72c10-10 20-10 30 0s20 10 30 0 20-10 30 0" opacity=".45"/></g><circle cx="76" cy="18" r="8" fill="#fff" opacity=".8"/></svg>',
  moon:'<svg class="art" viewBox="0 0 100 100"><path d="M70 12a32 32 0 1 0 22 52A26 26 0 1 1 70 12z" fill="#fff0fb"/><g fill="#fff"><circle cx="30" cy="22" r="2.4"/><circle cx="20" cy="46" r="1.6"/><circle cx="44" cy="10" r="1.8"/><circle cx="36" cy="64" r="1.4"/></g></svg>',
  flame:'<svg class="art" viewBox="0 0 100 100"><path d="M58 8c4 18 26 26 26 52a26 26 0 0 1-52 0c0-14 8-20 12-30 4 8 8 10 12 10-2-12 0-22 2-32z" fill="#ffe08a"/><path d="M58 50c2 8 12 12 12 22a12 12 0 0 1-24 0c0-8 6-10 8-18 2 4 3 2 4-4z" fill="#fff6dc"/></svg>',
  aurora:'<svg class="art" viewBox="0 0 100 100"><g fill="none" stroke-linecap="round"><path d="M6 50C26 20 50 60 94 22" stroke="#7dffcf" stroke-width="10" opacity=".7"/><path d="M6 66C30 36 56 74 94 40" stroke="#9fa9ff" stroke-width="7" opacity=".7"/></g><g fill="#fff"><circle cx="20" cy="16" r="1.8"/><circle cx="50" cy="10" r="1.3"/><circle cx="80" cy="70" r="1.5"/><circle cx="64" cy="86" r="1.2"/></g></svg>'
};
const $ = s => document.querySelector(s);
const fmt = t => { t = Math.max(0, Math.floor(t)); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0'); };
const starStr = n => '★'.repeat(n) + '<span class="e">' + '★'.repeat(3 - n) + '</span>';
const KEY = 'ninefold-v1';
// save.done[id] = { stars, time in seconds (Infinity when only the stars are known) }. It is stored in the site's
// format ({ stars, unlocked, last }, levels counted from 1), with the best times beside it.
let save = { done: {}, cur: null, mute: false, seenHelp: false };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && typeof s === 'object') {
    const { stars, best, unlocked: _u, last: _l, ...rest } = s;
    Object.assign(save, rest, { done: {} });
    for (const id in stars || {}) if (stars[id] > 0 && LEVELS[id - 1]) save.done[id] = { stars: stars[id], time: best && best[id] > 0 ? best[id] : Infinity };
  }
} catch (e) {}
if (siteMuted()) save.mute = true;
function persist() {
  const { done, ...rest } = save, stars = {}, best = {};
  for (const id in done) { stars[id] = done[id].stars; if (done[id].time < Infinity) best[id] = done[id].time; }
  const last = save.cur && !save.cur.won ? save.cur.id : nextLevel();
  const unlocked = LEVELS.reduce((n, L) => (levelOpen(L.id) ? L.id : n), 1);
  try { localStorage.setItem(KEY, JSON.stringify({ ...rest, stars, best, unlocked, last })); } catch (e) {}
}

/* ---------- Sound ---------- */
const Snd = (() => {
  let ctx = null, master = null;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); master = ctx.createGain(); master.gain.value = .55; const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination); } catch (e) { ctx = null; }
  }
  function tone(f, t0, dur, type, vol, slide) {
    if (!ctx || save.mute) return;
    const t = ctx.currentTime + (t0 || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .3, t + .012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  }
  function bell(f, t0, vol) { tone(f, t0, .5, 'sine', vol || .25); tone(f * 2.01, t0, .25, 'sine', (vol || .25) * .35); tone(f * 3.98, t0, .12, 'triangle', (vol || .25) * .12); }
  const SCALE = [0, 261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784];
  return {
    init,
    tap() { tone(900, 0, .045, 'triangle', .08, 600); },
    place(v) { bell(SCALE[v], 0, .22); },
    note() { tone(1400, 0, .05, 'sine', .07, 1800); },
    erase() { tone(500, 0, .12, 'triangle', .1, 220); },
    undo() { tone(700, 0, .14, 'sine', .1, 350); },
    error() { tone(180, 0, .25, 'sawtooth', .12, 120); tone(140, .05, .25, 'square', .06, 100); },
    unit(n) { [0, 4, 7, 12].slice(0, 2 + n).forEach((s, i) => bell(523.3 * Math.pow(2, s / 12), i * .07, .18)); },
    digit() { [0, 7, 12, 16, 19].forEach((s, i) => bell(392 * Math.pow(2, s / 12), i * .06, .16)); },
    hint() { [1568, 2093, 2637].forEach((f, i) => tone(f, i * .05, .25, 'sine', .07)); },
    win() { const m = [0, 4, 7, 12, 7, 12, 16, 19, 24]; m.forEach((s, i) => bell(392 * Math.pow(2, s / 12), i * .09, .2)); tone(196, 0, 1.4, 'triangle', .12); tone(293.7, .3, 1.2, 'triangle', .08); },
    star(i) { bell([659.3, 784, 1046.5][i], 0, .22); },
    open() { tone(400, 0, .18, 'sine', .08, 800); }
  };
})();
document.addEventListener('pointerdown', Snd.init, { capture: true });
document.addEventListener('keydown', Snd.init, { capture: true });
function setMute(m) { save.mute = m; persist(); document.querySelectorAll('.sndBtn').forEach(b => { b.classList.toggle('off', m); b.setAttribute('aria-pressed', String(!m)); }); }
document.querySelectorAll('.sndBtn').forEach(b => b.addEventListener('click', () => { setMute(!save.mute); saveSiteMuted(save.mute); Snd.tap(); }));

/* ---------- Theme / sky ---------- */
function setWorld(wi) {
  const W = WORLDS[wi], r = document.documentElement.style;
  r.setProperty('--w1', W.w[0]); r.setProperty('--w2', W.w[1]); r.setProperty('--w3', W.w[2]);
  r.setProperty('--acc', W.acc); r.setProperty('--acc2', W.acc2);
}
(function sky() {
  const s = $('#sky'); let h = '';
  for (let i = 0; i < 14; i++) h += `<b style="--x:${(i * 7.3 + 3) % 100}%;--s:${40 + (i * 37) % 90}px;--t:${26 + (i * 11) % 30}s;--dl:-${(i * 5.7) % 30}s;--r:${i % 2 ? 50 : -40}deg">${1 + i % 9}</b>`;
  s.innerHTML = h;
  const mk = $('#mark'), cols = ['#ff7a59','#ffb85c','#2fb874','#1194c4','#7b4ff0','#ee6fc6','#e8402c','#22b8a0','#7b8cff'];
  mk.innerHTML = cols.map((c, i) => `<i style="--c:${c};--d:${i * .18}s"></i>`).join('');
})();

/* ---------- Progress ---------- */
const doneCount = w => LEVELS.filter(L => L.world === w && save.done[L.id]).length;
const worldOpen = w => DEV_ALL || w === 0 || doneCount(w - 1) >= 3;
const levelOpen = id => DEV_ALL || !!save.done[id] || (worldOpen(LEVELS[id - 1].world) && (id % 10 === 1 || !!save.done[id - 1]));
function nextLevel() {
  for (const L of LEVELS) if (levelOpen(L.id) && !save.done[L.id]) return L.id;
  return 1;
}

/* ---------- Home ---------- */
function renderHome() {
  setWorld(0);
  const stars = Object.values(save.done).reduce((a, d) => a + d.stars, 0), n = Object.keys(save.done).length;
  const best = Object.values(save.done).reduce((a, d) => Math.min(a, d.time), Infinity);
  $('#sStars').textContent = stars; $('#sDone').textContent = n; $('#sBest').textContent = best === Infinity ? '–' : fmt(best);
  const c = save.cur && LEVELS[save.cur.id - 1];
  $('#playTxt').textContent = c && !save.cur.won ? `Continue level ${c.id}` : `Play level ${nextLevel()}`;
  $('#worlds').innerHTML = WORLDS.map((W, i) => {
    const d = doneCount(i), open = worldOpen(i), st = LEVELS.filter(L => L.world === i).reduce((a, L) => a + (save.done[L.id] ? save.done[L.id].stars : 0), 0);
    return `<button class="wc${open ? '' : ' lock'}" data-w="${i}" style="--a:${W.a};--b:${W.b};--d:${i * .06}s">${ART[W.art]}
      ${open ? '' : `<span class="lk"><svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Solve 3 in ${WORLDS[i - 1].name}</span>`}
      <span class="s">${W.tier} · levels ${i * 10 + 1}–${i * 10 + 10}</span><span class="t">${W.name}</span>
      <span class="s">${d}/10 solved · ★ ${st}/30</span><span class="pg"><i style="--p:${d * 10}%"></i></span></button>`;
  }).join('');
  // Demo board
  const L = LEVELS[0], sol = L.solution, pz = L.puzzle;
  $('#demo').innerHTML = [...pz].map((ch, i) => {
    const show = ch !== '0' || (i * 7) % 5 === 0, u = ch === '0' && show;
    return `<span class="${u ? 'u' : ''}${NF.BOX[i] === 4 ? ' h' : ''}" style="--d:${.4 + (i % 13) * .08}s">${show ? sol[i] : ''}</span>`;
  }).join('');
}
$('#worlds').addEventListener('click', e => {
  const b = e.target.closest('.wc'); if (!b) return;
  const w = +b.dataset.w;
  if (!worldOpen(w)) { Snd.error(); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], { duration: 300 }); toast(`Solve 3 levels in ${WORLDS[w - 1].name} to open ${WORLDS[w].name}.`); return; }
  openLevels(w);
});
function openLevels(w) {
  setWorld(w); Snd.open();
  const W = WORLDS[w];
  $('#lvTitle').textContent = W.name;
  $('#lvSub').textContent = `${W.tier} · ${doneCount(w)} of 10 solved`;
  const wl = LEVELS.filter(L => L.world === w), nf = wl.find(L => levelOpen(L.id) && !save.done[L.id]), nx = nf ? nf.id : 0;
  $('#lvGrid').innerHTML = LEVELS.filter(L => L.world === w).map((L, k) => {
    const d = save.done[L.id], open = levelOpen(L.id);
    return `<button class="lt${open ? '' : ' lock'}${L.id === nx && open ? ' next' : ''}" data-id="${L.id}" style="--d:${k * .03}s" ${open ? '' : 'aria-disabled="true"'}>
      <span class="n">${open ? L.id : '<svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'}</span>
      <span class="st">${starStr(d ? d.stars : 0)}</span><span class="tm">${d && d.time < Infinity ? fmt(d.time) : ''}</span></button>`;
  }).join('');
  show('#lvVeil');
}
$('#lvGrid').addEventListener('click', e => {
  const b = e.target.closest('.lt'); if (!b) return;
  const id = +b.dataset.id;
  if (!levelOpen(id)) { Snd.error(); toast('Solve the level before it to open this one.'); return; }
  hide('#lvVeil'); startLevel(id);
});
$('#playBtn').addEventListener('click', () => {
  if (save.cur && !save.cur.won && LEVELS[save.cur.id - 1]) startLevel(save.cur.id, true); else startLevel(nextLevel());
});
$('#howBtn').addEventListener('click', () => show('#helpVeil'));
$('#helpBtn').addEventListener('click', () => show('#helpVeil'));
document.querySelectorAll('.veil').forEach(v => v.addEventListener('click', e => {
  if (e.target === v && (v.id === 'lvVeil' || v.id === 'helpVeil')) hide('#' + v.id);
  if (e.target.closest('[data-close]')) { hide('#' + v.id); if (v.id === 'lvVeil') setWorld(0); }
}));
function show(s) { $(s).classList.add('show'); }
function hide(s) { $(s).classList.remove('show'); }
let toastT;
function toast(msg, ms) { $('#toastTxt').textContent = msg; $('#toast').classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => $('#toast').classList.remove('show'), ms || 3400); }

/* ---------- Game ---------- */
const board = $('#board'), cells = [];
(function buildBoard() {
  for (let i = 0; i < 81; i++) {
    const c = document.createElement('div'); c.className = 'c'; c.dataset.i = i; c.setAttribute('role', 'gridcell');
    c.style.gridRow = NF.ROW[i] + 1; c.style.gridColumn = NF.COL[i] + 1;
    board.appendChild(c); cells.push(c);
  }
  let h = '';
  for (let k = 1; k < 9; k++) {
    const p = (k / 9 * 100).toFixed(3), thick = k % 3 === 0;
    h += `<i class="${thick ? 'k' : ''}" style="left:calc(${p}% - ${thick ? 1 : .5}px);top:0;bottom:0;width:${thick ? 2 : 1}px"></i>`;
    h += `<i class="${thick ? 'k' : ''}" style="top:calc(${p}% - ${thick ? 1 : .5}px);left:0;right:0;height:${thick ? 2 : 1}px"></i>`;
  }
  $('#lines').innerHTML = h;
  $('#pad').innerHTML = [1,2,3,4,5,6,7,8,9].map(v => `<button class="pk" data-v="${v}" aria-label="Number ${v}"><b>${v}</b><small></small></button>`).join('');
})();
let G = null, tick = null;
function startLevel(id, resume) {
  const L = LEVELS[id - 1];
  setWorld(L.world);
  const sol = NF.parse(L.solution), puz = NF.parse(L.puzzle);
  G = { id, L, sol, given: puz.map(v => v > 0), grid: puz.slice(), notes: Array(81).fill(0), sel: -1, notesMode: false, hist: [], mistakes: 0, hints: 0, time: 0, won: false, paused: false, hl: 0 };
  if (resume && save.cur && save.cur.id === id) {
    const c = save.cur;
    if (c.grid && c.grid.length === 81) { G.grid = c.grid.slice(); G.notes = c.notes.slice(); G.mistakes = c.mistakes || 0; G.hints = c.hints || 0; G.time = c.time || 0; }
  }
  G.sel = G.grid.findIndex((v, i) => !v);
  const W = WORLDS[L.world];
  $('#gWorld').textContent = `${W.name} · ${W.tier}`;
  $('#gLevel').textContent = `Level ${id}`;
  $('#notesTag').textContent = 'OFF'; $('#notesBtn').classList.remove('on'); $('#pad').classList.remove('notes');
  board.classList.remove('paused');
  cells.forEach(c => c.className = 'c');
  $('#home').classList.add('hide'); $('#game').classList.remove('hide');
  hide('#winVeil'); hide('#pauseVeil');
  render(true); storeCur(); startTick(); Snd.open();
  GS.level(id);
  // gentle intro wave
  cells.forEach((c, i) => { if (G.given[i]) { const v = c.querySelector('.v'); if (v) { v.classList.remove('pop'); void v.offsetWidth; v.style.animationDelay = ((NF.ROW[i] + NF.COL[i]) * 22) + 'ms'; v.classList.add('pop'); } } });
  if (!save.seenHelp) { save.seenHelp = true; persist(); setTimeout(() => show('#helpVeil'), 500); }
}
function startTick() {
  clearInterval(tick);
  tick = setInterval(() => {
    if (!G || G.won || G.paused || document.hidden || $('#helpVeil').classList.contains('show')) return;
    G.time++; $('#timer').textContent = fmt(G.time);
    if (G.time % 5 === 0) storeCur();
  }, 1000);
}
function storeCur() { if (!G) return; save.cur = { id: G.id, grid: G.grid, notes: G.notes, mistakes: G.mistakes, hints: G.hints, time: G.time, won: G.won }; persist(); }
const liveStars = () => { const s = G.mistakes + G.hints; return s === 0 ? 3 : s <= 2 ? 2 : 1; };
function conflicts(i) { const v = G.grid[i]; if (!v) return false; return NF.PEERS[i].some(p => G.grid[p] === v); }
function render(full) {
  const sel = G.sel, sv = sel >= 0 ? G.grid[sel] : 0, hv = sv || G.hl;
  for (let i = 0; i < 81; i++) {
    const c = cells[i], v = G.grid[i];
    const peer = sel >= 0 && i !== sel && (NF.ROW[i] === NF.ROW[sel] || NF.COL[i] === NF.COL[sel] || NF.BOX[i] === NF.BOX[sel]);
    const keep = ['wave', 'glow', 'shake', 'win', 'hu', 'hc'].filter(k => c.classList.contains(k));
    let cls = 'c' + (G.given[i] ? ' g' : v ? ' u' : '') + (peer ? ' peer' : '') + (hv && v === hv && i !== sel ? ' same' : '') + (i === sel ? ' sel' : '');
    if (v && !G.given[i] && v !== G.sol[i]) cls += ' err';
    else if (v && conflicts(i)) cls += ' cf';
    c.className = cls + (keep.length ? ' ' + keep.join(' ') : '');
    const key = v ? 'v' + v : 'n' + G.notes[i] + '_' + hv;
    if (full || c._k !== key) {
      c._k = key;
      if (v) c.innerHTML = `<span class="v">${v}</span>`;
      else if (G.notes[i]) { let h = '<div class="nt">'; for (let d = 1; d <= 9; d++) h += `<i class="${G.notes[i] & (1 << (d - 1)) && d === hv ? 'hl' : ''}">${G.notes[i] & (1 << (d - 1)) ? d : ''}</i>`; c.innerHTML = h + '</div>'; }
      else c.innerHTML = '';
    }
    c.setAttribute('aria-label', `Row ${NF.ROW[i] + 1} column ${NF.COL[i] + 1}, ${v || 'empty'}`);
  }
  const counts = Array(10).fill(0);
  G.grid.forEach((v, i) => { if (v && v === G.sol[i]) counts[v]++; });
  document.querySelectorAll('.pk').forEach(b => {
    const v = +b.dataset.v; b.classList.toggle('done', counts[v] >= 9); b.classList.toggle('hl', v === hv);
    b.querySelector('small').textContent = 9 - counts[v] > 0 ? 9 - counts[v] + ' left' : '';
  });
  $('#pips').innerHTML = [0,1,2].map(k => `<i class="${k < Math.min(3, G.mistakes) ? 'x' : ''}"></i>`).join('');
  $('#liveStars').innerHTML = starStr(liveStars());
  $('#timer').textContent = fmt(G.time);
  const bd = $('#hintBd'); bd.hidden = !G.hints; bd.textContent = G.hints;
}
function select(i) { if (!G || G.won) return; G.sel = i; G.hl = 0; render(); }
board.addEventListener('pointerdown', e => {
  const c = e.target.closest('.c'); if (!c || !G || G.paused) return;
  Snd.tap(); select(+c.dataset.i);
});
function pushHist(changes) { G.hist.push(changes); if (G.hist.length > 400) G.hist.shift(); }
function input(v, asNote) {
  if (!G || G.won || G.paused) return;
  const i = G.sel;
  if (i < 0) { G.hl = G.hl === v ? 0 : v; Snd.tap(); render(); return; }
  if (G.given[i]) { G.hl = 0; G.sel = i; render(); pulse(i, 'shake'); Snd.tap(); return; }
  const noteMode = asNote || G.notesMode;
  if (noteMode) {
    if (G.grid[i]) return;
    pushHist([[i, G.grid[i], G.notes[i]]]);
    G.notes[i] ^= 1 << (v - 1); Snd.note(); render(); storeCur(); return;
  }
  if (G.grid[i] === v) { erase(); return; }
  const ch = [[i, G.grid[i], G.notes[i]]];
  G.grid[i] = v; G.notes[i] = 0;
  if (v === G.sol[i]) {
    const bit = 1 << (v - 1);
    NF.PEERS[i].forEach(p => { if (G.notes[p] & bit) { ch.push([p, G.grid[p], G.notes[p]]); G.notes[p] &= ~bit; } });
    pushHist(ch); render(); popCell(i); Snd.place(v); afterCorrect(i, v);
  } else {
    pushHist(ch); G.mistakes++; render(); popCell(i); pulse(i, 'shake'); Snd.error();
    if (G.mistakes === 1) toast('That number breaks the puzzle. Red marks a mistake; erase it or try another.');
  }
  storeCur();
}
function erase() {
  if (!G || G.won || G.paused) return;
  const i = G.sel; if (i < 0 || G.given[i]) return;
  if (!G.grid[i] && !G.notes[i]) return;
  pushHist([[i, G.grid[i], G.notes[i]]]);
  if (G.grid[i]) G.grid[i] = 0; else G.notes[i] = 0;
  Snd.erase(); render(); storeCur();
}
function undo() {
  if (!G || G.won || G.paused) return;
  const ch = G.hist.pop(); if (!ch) { toast('Nothing to undo yet.', 1800); return; }
  for (let k = ch.length - 1; k >= 0; k--) { const [i, v, n] = ch[k]; G.grid[i] = v; G.notes[i] = n; }
  G.sel = ch[0][0]; Snd.undo(); render(); storeCur();
}
function popCell(i) { const v = cells[i].querySelector('.v'); if (v) { v.classList.remove('pop'); v.style.animationDelay = '0ms'; void v.offsetWidth; v.classList.add('pop'); } }
function pulse(i, cls, delay) {
  const c = cells[i]; c.classList.remove(cls); c.style.setProperty('--d', (delay || 0) + 'ms'); void c.offsetWidth; c.classList.add(cls);
  clearTimeout(c['_t' + cls]); c['_t' + cls] = setTimeout(() => c.classList.remove(cls), 1400 + (delay || 0));
}
function afterCorrect(i, v) {
  const ok = x => G.grid[x] === G.sol[x];
  if (G.grid.every((x, k) => x === G.sol[k])) { win(i); return; }
  let n = 0;
  [NF.ROW[i] * 3, NF.COL[i] * 3 + 1, NF.BOX[i] * 3 + 2].forEach(u => {
    const U = NF.UNITS[u];
    if (U.every(ok)) { n++; U.forEach(x => pulse(x, 'wave', (Math.abs(NF.ROW[x] - NF.ROW[i]) + Math.abs(NF.COL[x] - NF.COL[i])) * 45)); }
  });
  let digitDone = G.grid.filter((x, k) => x === v && x === G.sol[k]).length === 9;
  if (digitDone) { G.grid.forEach((x, k) => { if (x === v) pulse(k, 'glow', (NF.ROW[k] + NF.COL[k]) * 30); }); setTimeout(Snd.digit, n ? 220 : 0); burstAt(i, 14); }
  if (n) { Snd.unit(n); burstAt(i, 8 * n); }
}
function hint() {
  if (!G || G.won || G.paused) return;
  // wrong entries first
  const wrong = G.grid.findIndex((v, i) => v && !G.given[i] && v !== G.sol[i]);
  G.hints++; GS.hint();
  if (wrong >= 0) {
    pushHist([[wrong, G.grid[wrong], G.notes[wrong]]]);
    const v = G.grid[wrong]; G.grid[wrong] = 0; G.sel = wrong; render(); pulse(wrong, 'shake'); Snd.hint();
    toast(`The ${v} in row ${NF.ROW[wrong] + 1}, column ${NF.COL[wrong] + 1} doesn't belong there, so I cleared it.`, 4200); storeCur(); return;
  }
  const g = G.grid.map((v, i) => v === G.sol[i] ? v : 0), cand = NF.candidates(g);
  let s = NF.step(g, cand, 1), msg;
  // prefer the selected cell if it is a single
  if (G.sel >= 0 && !g[G.sel] && NF.bc(cand[G.sel]) === 1) s = { type: 'naked', cell: G.sel, value: NF.low(cand[G.sel]) };
  if (s) {
    if (s.type === 'full') msg = `This is the last empty cell in ${NF.unitName(s.unit)}, so it must be ${s.value}.`;
    else if (s.type === 'hidden') msg = `${s.value} has only one place it can go in ${NF.unitName(s.unit)}: right here.`;
    else msg = `Every other number already appears in this cell's row, column or box, so it must be ${s.value}.`;
    if (s.unit !== undefined) NF.UNITS[s.unit].forEach(x => pulse(x, 'hu'));
  } else {
    // advanced: reveal the empty cell with fewest candidates
    let best = -1, bn = 10;
    for (let i = 0; i < 81; i++) if (!g[i] && G.grid[i] === 0) { const n = NF.bc(cand[i]); if (n < bn) { bn = n; best = i; } }
    s = { cell: best, value: G.sol[best] };
    msg = `No simple move is left here; this grid needs an advanced pattern. I filled in the trickiest cell for you.`;
  }
  const i = s.cell, ch = [[i, G.grid[i], G.notes[i]]];
  G.grid[i] = s.value; G.notes[i] = 0; G.sel = i;
  const bit = 1 << (s.value - 1);
  NF.PEERS[i].forEach(p => { if (G.notes[p] & bit) { ch.push([p, G.grid[p], G.notes[p]]); G.notes[p] &= ~bit; } });
  pushHist(ch); render(); popCell(i); pulse(i, 'hc'); Snd.hint(); toast(msg, 4600);
  afterCorrect(i, s.value); storeCur();
}
function win(last) {
  G.won = true; G.sel = -1; storeCur(); render();
  const stars = liveStars(), prev = save.done[G.id];
  const best = prev ? Math.min(prev.time, G.time) : G.time, newBest = !prev || G.time < prev.time;
  save.done[G.id] = { stars: Math.max(stars, prev ? prev.stars : 0), time: best };
  save.cur = null; persist();
  GS.win(stars, { ms: G.time * 1000 });
  cells.forEach((c, i) => pulse(i, 'win', (Math.abs(NF.ROW[i] - NF.ROW[last]) + Math.abs(NF.COL[i] - NF.COL[last])) * 40));
  Snd.win(); setTimeout(() => confetti(), 350);
  setTimeout(() => {
    const W = WORLDS[G.L.world];
    $('#winTitle').textContent = ['Solved!', 'Lovely work!', 'Brilliant!', 'Flawless!'][stars] || 'Solved!';
    $('#winSub').textContent = `${W.name} · Level ${G.id}`;
    $('#wTime').textContent = fmt(G.time); $('#wBest').textContent = fmt(best); $('#wMis').textContent = G.mistakes + ' · ' + G.hints;
    const openedNext = G.id % 10 === 3 && G.L.world < 5 && doneCount(G.L.world) === 3;
    $('#winNote').textContent = openedNext ? `${WORLDS[G.L.world + 1].name} is now open!` : newBest && prev && prev.time < Infinity ? 'New best time!' : stars === 3 ? 'No mistakes, no hints.' : '';
    const bs = $('#bigStars'); bs.innerHTML = [0,1,2].map(k => `<svg viewBox="0 0 24 24" class="${k < stars ? 'on' : ''}"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>`).join('');
    $('#wNext').textContent = G.id < 60 ? 'Next level' : 'All done!';
    show('#winVeil');
    [...bs.children].forEach((s, k) => setTimeout(() => { s.classList.add('go'); if (k < stars) Snd.star(k); }, 300 + k * 260));
  }, 1300);
}
$('#wNext').addEventListener('click', () => { hide('#winVeil'); if (G.id < 60 && levelOpen(G.id + 1)) startLevel(G.id + 1); else { goHome(); if (G.id >= 60) toast('You solved every puzzle in Ninefold. Replay any level to beat your times.', 5000); } });
$('#wReplay').addEventListener('click', () => { hide('#winVeil'); startLevel(G.id); });
$('#wLevels').addEventListener('click', () => { hide('#winVeil'); const w = G.L.world; goHome(); openLevels(w); });
function goHome() { if (G && !G.won) storeCur(); G = null; $('#game').classList.add('hide'); $('#home').classList.remove('hide'); hide('#pauseVeil'); renderHome(); }
$('#backBtn').addEventListener('click', () => { Snd.tap(); goHome(); });
function pause(on) {
  if (!G || G.won) return;
  G.paused = on; board.classList.toggle('paused', on);
  if (on) { $('#pauseSub').textContent = `Level ${G.id} · ${fmt(G.time)} so far`; show('#pauseVeil'); } else hide('#pauseVeil');
  Snd.tap();
}
$('#pauseBtn').addEventListener('click', () => pause(true));
$('#pResume').addEventListener('click', () => pause(false));
$('#pRestart').addEventListener('click', () => { hide('#pauseVeil'); const id = G.id; save.cur = null; startLevel(id); });
$('#pQuit').addEventListener('click', () => { pause(false); goHome(); });
$('#pad').addEventListener('click', e => { const b = e.target.closest('.pk'); if (b) input(+b.dataset.v); });
$('#eraseBtn').addEventListener('click', erase);
$('#undoBtn').addEventListener('click', undo);
$('#hintBtn').addEventListener('click', hint);
function toggleNotes() { if (!G) return; G.notesMode = !G.notesMode; $('#notesBtn').classList.toggle('on', G.notesMode); $('#notesTag').textContent = G.notesMode ? 'ON' : 'OFF'; $('#pad').classList.toggle('notes', G.notesMode); Snd.note(); }
$('#notesBtn').addEventListener('click', toggleNotes);
document.addEventListener('keydown', e => {
  if (!G || $('#game').classList.contains('hide')) { if (e.key === 'Escape') document.querySelectorAll('.veil.show').forEach(v => hide('#' + v.id)); return; }
  if ($('#winVeil').classList.contains('show')) return;
  const k = e.key;
  if (G.paused) { if (k === 'Escape' || k === 'p' || k === ' ') { pause(false); e.preventDefault(); } return; }
  if ($('#helpVeil').classList.contains('show')) { if (k === 'Escape' || k === 'Enter') hide('#helpVeil'); return; }
  const m = /^(Digit|Numpad)([1-9])$/.exec(e.code);
  if (m) { e.preventDefault(); input(+m[2], e.shiftKey); return; }
  if (/^[1-9]$/.test(k)) { input(+k); return; }
  const mv = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[k];
  if (mv) {
    e.preventDefault(); let i = G.sel < 0 ? 40 : G.sel;
    const r = NF.ROW[i] + (mv === -9 ? -1 : mv === 9 ? 1 : 0), c = NF.COL[i] + (mv === -1 ? -1 : mv === 1 ? 1 : 0);
    select(((r + 9) % 9) * 9 + (c + 9) % 9); Snd.tap(); return;
  }
  if (k === 'Backspace' || k === 'Delete' || k === '0') { e.preventDefault(); erase(); }
  else if (k === 'n' || k === 'N') toggleNotes();
  else if ((k === 'z' || k === 'Z') ) { e.preventDefault(); undo(); }
  else if (k === 'h' || k === 'H') hint();
  else if (k === 'p' || k === 'P' || k === 'Escape') pause(true);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && G) storeCur(); });

/* ---------- Effects ---------- */
const fx = $('#fx'), ctx = fx.getContext && fx.getContext('2d');
let parts = [], raf = 0;
function sizeFx() { const d = Math.min(2, window.devicePixelRatio || 1); fx.width = innerWidth * d; fx.height = innerHeight * d; if (ctx) ctx.setTransform(d, 0, 0, d, 0, 0); }
sizeFx(); addEventListener('resize', sizeFx);
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function palette() { const W = WORLDS[G ? G.L.world : 0]; return [W.acc, W.acc2, W.w[0], W.w[1], '#ffffff', '#f5b301']; }
function burstAt(i, n) {
  if (reduce || !ctx) return;
  const r = cells[i].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, P = palette();
  if (parts.length > 700) return;
  for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, g: .12, life: 50 + Math.random() * 20, c: P[k % P.length], sz: 3 + Math.random() * 3, rot: 0, vr: 0, shape: 1 }); }
  loop();
}
function confetti() {
  if (reduce || !ctx) return;
  const P = palette(), W = innerWidth; parts = parts.slice(-200);
  for (let k = 0; k < 160; k++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * innerHeight * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, g: .05, life: 220, c: P[k % P.length], sz: 6 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, shape: 0 });
  for (let k = 0; k < 2; k++) setTimeout(() => { const x = W * (.25 + .5 * k), y = innerHeight * .35; for (let q = 0; q < 50; q++) { const a = Math.random() * Math.PI * 2, s = 3 + Math.random() * 6; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .1, life: 70, c: P[q % P.length], sz: 3 + Math.random() * 2, rot: 0, vr: 0, shape: 1 }); } loop(); }, 500 + k * 350);
  loop();
}
function loop() {
  if (raf) return;
  const f = () => {
    ctx.clearRect(0, 0, fx.width, fx.height);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.vy += p.g; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      ctx.globalAlpha = Math.min(1, p.life / 30); ctx.fillStyle = p.c;
      if (p.shape) { ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, 7); ctx.fill(); }
      else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.sz / 2, -p.sz / 4, p.sz, p.sz / 2); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
    if (parts.length) raf = requestAnimationFrame(f); else { raf = 0; ctx.clearRect(0, 0, fx.width, fx.height); }
  };
  raf = requestAnimationFrame(f);
}

setMute(!!save.mute);
renderHome();
})();
