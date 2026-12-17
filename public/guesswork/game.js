/*
 * Guesswork: find the hidden five-letter word in six guesses. Each guess marks its letters as in the right spot (c),
 * in the word but elsewhere (p), or not in it (a). There is one daily word, the same for everyone, and endless free play.
 * The rules are in engine.js and the words in words.js.
 */
(function () {
'use strict';
const GS = window.GS || { level() {}, win() {}, fail() {} };
const GW = window.GW, { LEN, TRIES } = GW;
const ANSWERS = GUESSWORK_WORDS.answers.split(' ');
const VALID = new Set(ANSWERS);
for (let i = 0; i < GUESSWORK_WORDS.valid.length; i += LEN) VALID.add(GUESSWORK_WORDS.valid.slice(i, i + LEN));
const KEY = 'guesswork-v1';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FLIP = REDUCE ? 0 : 260;           // ms between tiles turning over
const $ = s => document.querySelector(s);
const siteMuted = () => { try { return localStorage.getItem('oolo.sound.muted') === '1'; } catch (e) { return false; } };
const saveSiteMuted = (m) => { try { localStorage.setItem('oolo.sound.muted', m ? '1' : '0'); } catch (e) {} };
const ICON_SND = '<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_MUTE = '<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const ICON_BACK = '<svg class="i" viewBox="0 0 24 24"><path d="M20 6H9l-6 6 6 6h11a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>';
const ICON_KB = '<svg class="i" viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M6.5 13.6h.01M17 13.6h.01M9.5 13.6h5"/></svg>';
const ICON_KB_OFF = '<svg class="i" viewBox="0 0 24 24"><path d="M8 6h11a2.5 2.5 0 0 1 2.5 2.5v7c0 .6-.2 1.2-.6 1.6M17 18H5a2.5 2.5 0 0 1-2.5-2.5v-7A2.5 2.5 0 0 1 4.6 6M3 3l18 18"/><path d="M6.5 13.6h.01M9.5 13.6h3"/></svg>';
const ICON_X = '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

/* ---------- save ----------
 * stats.<mode>: played, wins, streak, best and dist (wins by number of guesses). For the daily word, streak counts
 * days in a row and lastWin is the day it was last won. cur.<mode> is the round in progress, if any. */
const blankStats = () => ({ played: 0, wins: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0], lastWin: 0 });
let save = { mute: false, hard: false, hc: false, kb: true, seenHow: false, stats: { daily: blankStats(), free: blankStats() }, cur: { daily: null, free: null }, recent: [] };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && typeof s === 'object') {
    Object.assign(save, s);
    save.stats = { daily: Object.assign(blankStats(), s.stats && s.stats.daily), free: Object.assign(blankStats(), s.stats && s.stats.free) };
    save.cur = Object.assign({ daily: null, free: null }, s.cur);
  }
} catch (e) {}
if (siteMuted()) save.mute = true;
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

/* ---------- rules (engine.js) ---------- */
const { mark, hardProblem, starsFor } = GW;
const ORDER = GW.dailyOrder(ANSWERS.length);
const dailyWord = day => ANSWERS[GW.dailyIndex(ORDER, day)];
const today = () => GW.dayOf(new Date());

/* ---------- sound ---------- */
const Snd = (() => {
  let ctx = null, master = null;
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctx = new AC(); master = ctx.createGain(); master.gain.value = .5;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination); } catch (e) { ctx = null; }
  }
  function tone(f, t0, dur, type = 'sine', vol = .3, slide = 0) {
    if (!ctx || save.mute) return;
    const t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(t0, dur, vol, freq) {
    if (!ctx || save.mute) return;
    const t = ctx.currentTime + t0, n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  return {
    init,
    key() { noise(0, .025, .22, 2600); },
    del() { noise(0, .03, .2, 1200); },
    flip(kind, i) { const base = kind === 'c' ? 660 : kind === 'p' ? 520 : 300; tone(base * Math.pow(2, i / 24), 0, .16, kind === 'a' ? 'sine' : 'triangle', kind === 'a' ? .12 : .2); },
    bad() { tone(180, 0, .22, 'triangle', .3, -60); noise(0, .1, .3, 300); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .09, .38, 'triangle', .24); tone(f / 2, i * .09, .3, 'sine', .08); }); },
    lose() { [392, 349, 311, 233].forEach((f, i) => tone(f, i * .17, .42, 'triangle', .22, -10)); },
    tap() { tone(660, 0, .07, 'sine', .12); }
  };
})();

/* ---------- look ---------- */
function applyTheme() {
  const t = document.documentElement.getAttribute('data-theme');
  const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#14151c' : '#f3efe6';
  document.documentElement.classList.toggle('hc', !!save.hc);
}
new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
function applySnd() { document.querySelectorAll('.sndb').forEach(b => { b.innerHTML = save.mute ? ICON_MUTE : ICON_SND; b.setAttribute('aria-pressed', String(!save.mute)); }); }
/** The on-screen keyboard can be hidden by players who type on their own keyboard. */
function applyKb() {
  document.body.classList.toggle('nokb', !save.kb);
  const b = $('#gKb');
  b.innerHTML = save.kb ? ICON_KB : ICON_KB_OFF;
  b.setAttribute('aria-pressed', String(save.kb));
  b.title = save.kb ? 'Hide the on-screen keyboard' : 'Show the on-screen keyboard';
}
function setKb(on) { save.kb = on; persist(); applyKb(); Snd.init(); Snd.tap(); }
$('#gKb').onclick = () => { setKb(!save.kb); toast(save.kb ? 'Keyboard shown' : 'Keyboard hidden: type on your own'); };
$('#kbShow').onclick = () => setKb(true);
document.querySelectorAll('.sndb').forEach(b => b.onclick = () => { save.mute = !save.mute; saveSiteMuted(save.mute); persist(); applySnd(); Snd.init(); Snd.tap(); toast(save.mute ? 'Sound off' : 'Sound on'); });

function toast(msg, ms = 1300) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  const box = $('#toasts'); box.prepend(t); while (box.children.length > 3) box.lastChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, ms);
}
function say(msg) { $('#live').textContent = msg; }

/* ---------- screens ---------- */
let screen = 'home';
function show(id) {
  screen = id;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === id));
  if (id === 'home') renderHome();
}

/* ---------- home ---------- */
function dailyStreak() { const s = save.stats.daily; return s.lastWin >= today() - 1 ? s.streak : 0; }
function renderHome() {
  const d = save.stats.daily, f = save.stats.free, played = d.played + f.played, wins = d.wins + f.wins;
  $('#homeStats').innerHTML = [
    [wins, 'solved'], [played ? Math.round(wins / played * 100) + '%' : '–', 'win %'], [dailyStreak(), 'streak'], [f.best, 'best run']
  ].map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('');
  const day = today(), cd = save.cur.daily, doneToday = cd && cd.day === day && cd.over;
  $('#dailySub').textContent = doneToday ? (cd.won ? `#${day} solved in ${cd.rows.length} · see your result` : `#${day} missed · see your result`)
    : cd && cd.day === day && cd.rows.length ? `#${day} · ${cd.rows.length} of ${TRIES} guesses used` : `Puzzle #${day} · new every day`;
  $('#bDaily').classList.toggle('done', !!doneToday);
  $('#bDaily').classList.toggle('pri', !doneToday);
  $('#bDaily').classList.toggle('sec', !!doneToday);
  const cf = save.cur.free;
  $('#freeSub').textContent = cf && !cf.over && cf.rows.length ? `Round in progress · ${cf.rows.length} of ${TRIES} used` : `${f.streak ? f.streak + ' in a row · ' : ''}a new word every round`;
}
$('#bDaily').onclick = () => { Snd.init(); Snd.tap(); startDaily(); };
$('#bFree').onclick = () => { Snd.init(); Snd.tap(); startFree(); };
$('#bHowH').onclick = () => { Snd.init(); Snd.tap(); openHow(); };
$('#bStatsH').onclick = () => { Snd.init(); Snd.tap(); openStats(); };
$('#bSetH').onclick = () => { Snd.init(); Snd.tap(); openSettings(); };

/* ---------- a round ---------- */
let G = null;          // { mode, ans, day?, rows: [guesses], over, won, hard }
let typed = '', busy = false;

function startDaily() {
  const day = today();
  let g = save.cur.daily;
  if (!g || g.day !== day) g = save.cur.daily = { mode: 'daily', day, ans: dailyWord(day), rows: [], over: false, won: false, hard: save.hard };
  begin(g);
  if (g.over) setTimeout(() => openResult(false), 350);
}
function startFree(fresh) {
  let g = save.cur.free;
  if (fresh || !g || g.over) {
    const recent = new Set(save.recent);
    let pool = ANSWERS.filter(w => !recent.has(w));
    if (!pool.length) { save.recent = []; pool = ANSWERS; }
    const ans = pool[Math.floor(Math.random() * pool.length)];
    save.recent = [ans, ...save.recent].slice(0, Math.min(400, ANSWERS.length - 1));
    g = save.cur.free = { mode: 'free', ans, rows: [], over: false, won: false, hard: save.hard };
  }
  begin(g);
}
function begin(g) {
  G = g; typed = ''; busy = false; persist();
  $('#gTitle').textContent = g.mode === 'daily' ? `Daily #${g.day}` : 'Free play';
  $('#gSub').textContent = g.hard ? 'Hard mode' : '';
  buildBoard(); buildKeys();
  G.rows.forEach((w, r) => paintRow(r, w, mark(w, G.ans)));
  paintKeys();
  GS.level(0);
  show('game');
  if (!save.seenHow) { save.seenHow = true; persist(); setTimeout(openHow, 400); }
}

function buildBoard() {
  $('#board').innerHTML = Array.from({ length: TRIES }, (_, r) =>
    `<div class="row" role="row" data-r="${r}">${Array.from({ length: LEN }, () => '<div class="tile" role="gridcell"></div>').join('')}</div>`).join('');
}
const rowEl = r => $('#board').children[r];
function drawTyped() {
  const r = G.rows.length; if (r >= TRIES) return;
  [...rowEl(r).children].forEach((t, i) => {
    const ch = typed[i] || '';
    if (t.textContent !== ch) { t.textContent = ch; t.classList.toggle('f', !!ch); }
  });
}
function paintRow(r, word, m) {
  const row = rowEl(r);
  [...row.children].forEach((t, i) => { t.textContent = word[i]; t.className = 'tile ' + m[i]; });
  row.setAttribute('aria-label', describe(word, m));
}
const NAMES = { c: 'right spot', p: 'wrong spot', a: 'not in word' };
const describe = (word, m) => word.split('').map((L, i) => `${L} ${NAMES[m[i]]}`).join(', ');

/* ---------- keyboard ---------- */
const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', '+ZXCVBNM-'];
function buildKeys() {
  $('#kb').innerHTML = ROWS.map((row, ri) => `<div class="krow">${ri === 1 ? '<span class="sp"></span>' : ''}${row.split('').map(k =>
    k === '+' ? '<button class="key wide" data-k="Enter">ENTER</button>'
    : k === '-' ? `<button class="key wide" data-k="Backspace" aria-label="Delete">${ICON_BACK}</button>`
    : `<button class="key" data-k="${k}">${k}</button>`).join('')}${ri === 1 ? '<span class="sp"></span>' : ''}</div>`).join('');
}
function keyState() {
  const st = {}, rank = { a: 1, p: 2, c: 3 };
  for (const w of G.rows) mark(w, G.ans).forEach((m, i) => { if (!st[w[i]] || rank[m] > rank[st[w[i]]]) st[w[i]] = m; });
  return st;
}
function paintKeys() {
  const st = keyState();
  document.querySelectorAll('#kb .key[data-k]').forEach(k => { const s = st[k.dataset.k]; k.classList.remove('c', 'p', 'a'); if (s) k.classList.add(s); });
}
$('#kb').addEventListener('pointerdown', e => e.preventDefault());   // keys never take focus, so Enter and Space on a real keyboard stay with the game
$('#kb').addEventListener('click', e => { const k = e.target.closest('.key'); if (k) { Snd.init(); press(k.dataset.k); } });
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if ($('#veil').classList.contains('on')) { if (e.key === 'Escape') closeSheet(); return; }
  if (screen !== 'game') return;
  if (e.key === 'Escape') { goHome(); return; }
  let k = e.key;
  if (/^[a-z]$/i.test(k)) k = k.toUpperCase();
  else if (k !== 'Enter' && k !== 'Backspace') return;
  e.preventDefault(); Snd.init();
  const b = document.querySelector(`#kb .key[data-k="${k}"]`);
  if (b) { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 110); }
  press(k);
});

function press(k) {
  if (!G || busy) return;
  if (G.over) { if (k === 'Enter') openResult(false); return; }
  if (k === 'Enter') return submit();
  if (k === 'Backspace') { if (typed) { typed = typed.slice(0, -1); Snd.del(); drawTyped(); } return; }
  if (typed.length < LEN && /^[A-Z]$/.test(k)) { typed += k; Snd.key(); drawTyped(); }
}

function reject(msg) {
  Snd.bad(); toast(msg); say(msg);
  const row = rowEl(G.rows.length); row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake');
  setTimeout(() => row.classList.remove('shake'), 500);
}

function submit() {
  if (typed.length < LEN) return reject('Not enough letters');
  if (!VALID.has(typed)) return reject('Not in word list');
  if (G.hard) { const p = hardProblem(typed, G.rows, G.ans); if (p) return reject(p); }
  const word = typed, r = G.rows.length, m = mark(word, G.ans);
  G.rows.push(word); typed = '';
  const won = word === G.ans, lost = !won && G.rows.length >= TRIES;
  if (won || lost) finish(won);
  persist();
  busy = true;
  const tiles = [...rowEl(r).children];
  tiles.forEach((t, i) => {
    setTimeout(() => {
      t.classList.add('flip');
      setTimeout(() => { t.className = 'tile flip ' + m[i]; Snd.flip(m[i], i); }, REDUCE ? 0 : 250);
    }, i * FLIP);
  });
  setTimeout(() => {
    tiles.forEach(t => t.classList.remove('flip'));
    rowEl(r).setAttribute('aria-label', describe(word, m));
    say(describe(word, m));
    paintKeys(); busy = false;
    if (won) celebrate(r);
    else if (lost) { Snd.lose(); toast(G.ans, 2200); setTimeout(() => openResult(true), REDUCE ? 600 : 1700); }
  }, (LEN - 1) * FLIP + (REDUCE ? 50 : 520));
}

const PRAISE = ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];
function celebrate(r) {
  Snd.win(); toast(PRAISE[r], 1800); say('Solved! ' + PRAISE[r]);
  [...rowEl(r).children].forEach((t, i) => { t.style.animationDelay = (i * 90) + 'ms'; t.classList.add('win'); });
  setTimeout(confetti, REDUCE ? 0 : 450);
  setTimeout(() => openResult(true), REDUCE ? 600 : 1900);
}

/** Records the round in the stats as soon as the last guess is in, so leaving mid-animation cannot lose it. */
function finish(won) {
  G.over = true; G.won = won;
  const s = save.stats[G.mode], n = G.rows.length;
  s.played++;
  if (won) {
    s.wins++; s.dist[n - 1]++;
    if (G.mode === 'daily') { s.streak = s.lastWin === G.day - 1 ? s.streak + 1 : 1; s.lastWin = G.day; }
    else s.streak++;
    s.best = Math.max(s.best, s.streak);
    GS.win(starsFor(n), { moves: n });
  } else {
    s.streak = 0;
    GS.fail('out_of_guesses');
  }
}

function goHome() { closeSheet(); show('home'); }
$('#gBack').onclick = () => { Snd.tap(); goHome(); };
$('#gHow').onclick = () => { Snd.tap(); openHow(); };

/* ---------- sheets ---------- */
let onClose = null;
function openSheet(html, after) {
  $('#sheet').innerHTML = `<button class="x" data-close aria-label="Close">${ICON_X}</button>` + html;
  $('#veil').classList.add('on');
  onClose = after || null;
  $('#sheet').querySelectorAll('[data-close]').forEach(b => b.onclick = () => { Snd.tap(); closeSheet(); });
  const f = $('#sheet').querySelector('.acts .btn') || $('#sheet .x'); setTimeout(() => f && f.focus({ preventScroll: true }), 60);
}
function closeSheet() {
  if (!$('#veil').classList.contains('on')) return;
  $('#veil').classList.remove('on');
  const f = onClose; onClose = null; if (f) f();
}
$('#veil').addEventListener('click', e => { if (e.target.id === 'veil') closeSheet(); });

function openHow() {
  const ex = (w, cls) => `<div class="ex">${w.split('').map((L, i) => `<i class="${cls[i] || ''}">${L}</i>`).join('')}</div>`;
  openSheet(`<div class="how">
    <h3 id="mTitle">How to play</h3>
    <p class="lead">Find the hidden word in ${TRIES} guesses.</p>
    <ul><li>Each guess must be a real five-letter word.</li><li>After each guess the tiles change colour to show how close you were.</li></ul>
    ${ex('PLANT', ['c'])}<small><b class="c">P</b> is in the word, in the right spot.</small>
    ${ex('SHINE', ['', 'p'])}<small><b class="p">H</b> is in the word, but in another spot.</small>
    ${ex('CLOUD', ['', '', '', 'a'])}<small><b>U</b> is not in the word at all.</small>
    <p style="margin-top:14px">A letter can appear more than once. A new daily word arrives at midnight, and free play has a fresh word every round.</p>
    </div>
    <div class="acts"><button class="btn pri" data-close>Let’s play</button></div>`);
}

function statsBlock(mode, hl) {
  const s = save.stats[mode], max = Math.max(1, ...s.dist);
  const streak = mode === 'daily' ? dailyStreak() : s.streak;
  return `<div class="sgrid">
      <div><b>${s.played}</b><span>Played</span></div>
      <div><b>${s.played ? Math.round(s.wins / s.played * 100) : 0}</b><span>Win %</span></div>
      <div><b>${streak}</b><span>${mode === 'daily' ? 'Day streak' : 'Win streak'}</span></div>
      <div><b>${s.best}</b><span>Best streak</span></div>
    </div>
    <h4>Guess distribution</h4>
    <div class="dist">${s.dist.map((v, i) => `<div class="dr${hl === i + 1 ? ' me' : ''}"><span>${i + 1}</span><div class="bar2" style="width:${Math.max(8, v / max * 100)}%">${v}</div></div>`).join('')}</div>`;
}
function openStats() {
  openSheet(`<h3 id="mTitle">Statistics</h3>
    <h4>Daily word</h4>${statsBlock('daily')}
    <h4 style="margin-top:22px">Free play</h4>${statsBlock('free')}`);
}

function openSettings() {
  const inRound = G && !G.over && G.rows.length > 0;
  const opt = (id, title, desc, on) => `<button class="opt" id="${id}" role="switch" aria-checked="${on}"><div><b>${title}</b><small>${desc}</small></div><span class="sw" aria-checked="${on}"></span></button>`;
  openSheet(`<h3 id="mTitle">Settings</h3>
    ${opt('oHard', 'Hard mode', 'Every hint you find must be used in later guesses. Takes effect from your next new round.', save.hard)}
    ${opt('oHc', 'High contrast colours', 'Orange and blue instead of green and gold', save.hc)}
    ${opt('oKb', 'On-screen keyboard', 'Turn off if you type on your own keyboard', save.kb)}
    ${opt('oSnd', 'Sound', 'Clicks, flips and fanfare', !save.mute)}`);
  const flip = (id, v) => { const b = $('#' + id); b.setAttribute('aria-checked', v); b.querySelector('.sw').setAttribute('aria-checked', v); };
  $('#oHard').onclick = () => { save.hard = !save.hard; persist(); flip('oHard', save.hard); Snd.tap(); if (inRound) toast('Hard mode starts with your next round'); };
  $('#oHc').onclick = () => { save.hc = !save.hc; persist(); flip('oHc', save.hc); applyTheme(); Snd.tap(); };
  $('#oKb').onclick = () => { setKb(!save.kb); flip('oKb', save.kb); };
  $('#oSnd').onclick = () => { save.mute = !save.mute; saveSiteMuted(save.mute); persist(); flip('oSnd', !save.mute); applySnd(); Snd.init(); Snd.tap(); };
}

let countdownT = 0;
function openResult() {
  if (!G || !G.over) return;
  const n = G.rows.length, daily = G.mode === 'daily';
  const title = G.won ? PRAISE[n - 1] : 'Out of guesses';
  const lead = G.won ? `Solved in ${n} ${n === 1 ? 'guess' : 'guesses'}${G.hard ? ' on hard mode' : ''}` : 'The word was';
  openSheet(`<h3 id="mTitle">${title}</h3>
    <p class="lead" style="margin-bottom:0">${lead}</p>
    <div class="answer${G.won ? '' : ' lost'}">${G.ans.split('').map((L, i) => `<i style="--i:${i}">${L}</i>`).join('')}</div>
    <h4>${daily ? 'Daily word' : 'Free play'}</h4>
    ${statsBlock(G.mode, G.won ? n : 0)}
    ${daily ? '<div class="next">Next daily word in<b id="cd"></b></div>' : ''}
    <div class="acts">
      <button class="btn sec" id="rShare">Share</button>
      ${daily ? '<button class="btn pri" id="rFree">Free play</button>' : '<button class="btn pri" id="rNext">Next word</button>'}
    </div>`, () => clearInterval(countdownT));
  $('#rShare').onclick = () => { Snd.tap(); share(); };
  if (daily) {
    $('#rFree').onclick = () => { Snd.tap(); closeSheet(); startFree(); };
    const tick = () => {
      const now = new Date(), mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1), s = Math.max(0, Math.floor((mid - now) / 1000));
      const el = $('#cd'); if (el) el.textContent = [s / 3600, s / 60 % 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    };
    tick(); clearInterval(countdownT); countdownT = setInterval(tick, 1000);
  } else $('#rNext').onclick = () => { Snd.tap(); closeSheet(); startFree(true); };
}

function share() {
  const sq = save.hc ? { c: '🟧', p: '🟦', a: '⬜' } : { c: '🟩', p: '🟨', a: '⬜' };
  const head = (G.mode === 'daily' ? `Guesswork #${G.day}` : 'Guesswork free play') + ` ${G.won ? G.rows.length : 'X'}/${TRIES}${G.hard ? '*' : ''}`;
  const text = head + '\n\n' + G.rows.map(w => mark(w, G.ans).map(m => sq[m]).join('')).join('\n');
  const done = () => toast('Result copied');
  const fallback = () => {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.append(ta); ta.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('Could not copy'); } ta.remove();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
}

/* ---------- confetti ---------- */
function confetti() {
  if (REDUCE) return;
  const cv = $('#cf'), cx = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.scale(dpr, dpr);
  const css = getComputedStyle(document.documentElement), cols = ['--c', '--p', '--gold'].map(v => css.getPropertyValue(v).trim()).concat('#ff6b8b', '#6c8cff');
  const P = Array.from({ length: 110 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .38, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4,
    r: Math.random() * Math.PI, vr: (Math.random() - .5) * .35, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  (function frame(t) {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    const life = (t - t0) / 2200;
    for (const p of P) {
      p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      cx.save(); cx.globalAlpha = Math.max(0, 1 - life * life); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillStyle = p.c; cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cx.restore();
    }
    if (life < 1) requestAnimationFrame(frame); else cx.clearRect(0, 0, innerWidth, innerHeight);
  })(t0);
}

/* ---------- start ---------- */
applyTheme(); applySnd(); applyKb(); show('home');
})();
