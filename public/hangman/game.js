/*
 * Hangman: 1,000 word levels in three difficulties, and an endless word generator. The words live in words.js.
 */
(function () {
'use strict';
const GS = window.GS;
const DEV_ALL = (() => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } })();
/** The site's shared mute switch. */
const siteMuted = () => { try { return localStorage.getItem('oolo.sound.muted') === '1'; } catch (e) { return false; } };
const saveSiteMuted = (m) => { try { localStorage.setItem('oolo.sound.muted', m ? '1' : '0'); } catch (e) {} };
const CATS = HANGMAN_WORDS.cats, WORDS = HANGMAN_WORDS.words;   // WORDS[i] = [word, categoryIndex, hint, meaning]
const TIERS = [
  { id: 'easy', name: 'Easy', from: 0, to: 334 },
  { id: 'medium', name: 'Medium', from: 334, to: 667 },
  { id: 'hard', name: 'Hard', from: 667, to: 1000 }
];
const TIER = Object.fromEntries(TIERS.map(t => [t.id, t]));
const tierOf = i => TIERS.find(t => i >= t.from && i < t.to);
const MAX = 6;
const KEY = 'hangman-v1';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const ICON_SND = '<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
const ICON_MUTE = '<svg class="i" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
const STAR = c => `<svg class="${c}"><use href="#star"/></svg>`;

/* ---------- save ----------
 * save.res[i] holds the stars of level i + 1, or 0 when the word was missed. It is stored in the site's format
 * ({ stars, unlocked, last }, levels counted from 1), with the missed levels beside it. */
let save = { res: {}, tier: 'easy', mute: false, streak: { easy: [0, 0], medium: [0, 0], hard: [0, 0], mixed: [0, 0] }, recent: [] };
try {
  const s = JSON.parse(localStorage.getItem(KEY));
  if (s && typeof s === 'object') {
    const { stars, missed, unlocked: _u, last: _l, ...rest } = s;
    Object.assign(save, rest, { res: {} });
    for (const n of missed || []) save.res[n - 1] = 0;
    for (const n in stars || {}) if (stars[n] > 0) save.res[n - 1] = stars[n];
  }
} catch (e) {}
if (siteMuted()) save.mute = true;
function persist() {
  const { res, ...rest } = save, stars = {}, missed = [];
  const next = nextLevel(), last = next < 0 ? WORDS.length : next + 1;
  let open = last;
  for (const i in res) {
    const n = +i + 1;
    if (res[i] > 0) stars[n] = res[i]; else missed.push(n);
    open = Math.max(open, Math.min(WORDS.length, n + 1));
  }
  try { localStorage.setItem(KEY, JSON.stringify({ ...rest, stars, missed, unlocked: open, last })); } catch (e) {}
}
const played = i => save.res[i] !== undefined;
const starsOf = i => save.res[i] || 0;
const unlocked = i => DEV_ALL || played(i) || i === tierOf(i).from || played(i - 1);
function nextIn(t) { for (let i = t.from; i < t.to; i++) if (!played(i)) return i; return -1; }
function nextLevel() {
  const order = [TIER[save.tier], ...TIERS.filter(t => t.id !== save.tier)];
  for (const t of order) { const i = nextIn(t); if (i >= 0) return i; }
  return -1;
}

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
    key() { noise(0, .03, .25, 2400); },
    good(k) { const f = 520 * Math.pow(2, Math.min(k, 9) / 12); tone(f, 0, .22, 'triangle', .28); tone(f * 2, .02, .16, 'sine', .1); },
    bad() { tone(190, 0, .28, 'triangle', .35, -90); noise(0, .12, .35, 300); },
    hint() { [880, 1175, 1568].forEach((f, i) => tone(f, i * .06, .3, 'sine', .14)); },
    win() { [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .09, .38, 'triangle', .24); tone(f / 2, i * .09, .3, 'sine', .08); }); },
    lose() { [392, 349, 311, 233].forEach((f, i) => tone(f, i * .17, .42, 'triangle', .22, -10)); },
    tap() { tone(660, 0, .07, 'sine', .12); }
  };
})();

/* ---------- theme / sound buttons ---------- */
function applyTheme() {
  const t = document.documentElement.getAttribute('data-theme');
  const dark = t === 'dark' || (t !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name=theme-color]').content = dark ? '#15161d' : '#f6f1e7';
}
function applySnd() { document.querySelectorAll('.sndb').forEach(b => { b.innerHTML = save.mute ? ICON_MUTE : ICON_SND; b.setAttribute('aria-pressed', String(!save.mute)); }); }
document.querySelectorAll('.sndb').forEach(b => b.onclick = () => { save.mute = !save.mute; saveSiteMuted(save.mute); persist(); applySnd(); Snd.init(); Snd.tap(); toast(save.mute ? 'Sound off' : 'Sound on'); });

/* ---------- screens ---------- */
let screen = 'home';
function show(id) {
  screen = id;
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === id));
  if (id === 'home') renderHome();
  if (id === 'levels') renderLevels();
}
document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { Snd.tap(); show(b.dataset.go); });
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1400); }
function say(msg) { $('#live').textContent = msg; }

/* ---------- home ---------- */
function renderHome() {
  const vals = Object.values(save.res);
  $('#sSolved').textContent = vals.filter(v => v > 0).length;
  $('#sStars').textContent = vals.reduce((a, b) => a + b, 0);
  $('#sBest').textContent = Math.max(...Object.values(save.streak).map(s => s[1]));
  const n = nextLevel();
  $('#contSub').textContent = n < 0 ? 'All 1,000 played · replay any level' : `Level ${n + 1} · ${tierOf(n).name}`;
}
$('#bContinue').onclick = () => { Snd.init(); Snd.tap(); const n = nextLevel(); if (n < 0) show('levels'); else startLevel(n); };
$('#bLevels').onclick = () => { Snd.init(); Snd.tap(); show('levels'); };
$('#bGen').onclick = () => { Snd.init(); Snd.tap(); openGen(); };

/* ---------- levels ---------- */
let viewTier = save.tier;
$('#seg').onclick = e => { const b = e.target.closest('button'); if (!b) return; Snd.tap(); viewTier = b.dataset.t; renderLevels(); };
function renderLevels() {
  const t = TIER[viewTier];
  document.querySelectorAll('#seg button').forEach(b => b.classList.toggle('on', b.dataset.t === viewTier));
  let done = 0; for (let i = t.from; i < t.to; i++) if (played(i)) done++;
  $('#progI').style.width = (done / (t.to - t.from) * 100) + '%';
  const cur = nextIn(t);
  const html = [];
  for (let i = t.from; i < t.to; i++) {
    if (!unlocked(i)) { html.push(`<button class="lv lock" role="listitem" aria-label="Level ${i + 1}, locked" data-i="${i}"><svg class="i" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></button>`); continue; }
    const s = starsOf(i), lost = played(i) && s === 0;
    const st = played(i) && !lost ? STAR(s >= 1 ? 'f' : '') + STAR(s >= 2 ? 'f' : '') + STAR(s >= 3 ? 'f' : '') : '';
    html.push(`<button class="lv${i === cur ? ' cur' : ''}${lost ? ' lost' : ''}" role="listitem" data-i="${i}" aria-label="Level ${i + 1}${played(i) ? (lost ? ', missed' : ', ' + s + ' stars') : ''}">${i + 1}<span class="st">${st}</span></button>`);
  }
  const g = $('#grid'); g.innerHTML = html.join('');
  const c = g.querySelector('.cur') || g.querySelector('.lv:not(.lock):last-of-type');
  requestAnimationFrame(() => { if (c) g.scrollTop = Math.max(0, c.offsetTop - g.offsetTop - g.clientHeight / 2 + 30); });
}
$('#grid').onclick = e => {
  const b = e.target.closest('.lv'); if (!b) return;
  if (b.classList.contains('lock')) { b.classList.remove('wig'); void b.offsetWidth; b.classList.add('wig'); toast('Finish the level before it to unlock'); return; }
  Snd.init(); Snd.tap(); startLevel(+b.dataset.i);
};

/* ---------- generator ---------- */
function openGen() {
  for (const k of ['easy', 'medium', 'hard', 'mixed']) $('#ge-' + k).textContent = 'Best streak ' + save.streak[k][1];
  $('#vGen').classList.add('show');
}
$('#vGen').onclick = e => { if (e.target.id === 'vGen') $('#vGen').classList.remove('show'); };
$('#gnClose').onclick = () => { Snd.tap(); $('#vGen').classList.remove('show'); };
document.querySelectorAll('.gen').forEach(b => b.onclick = () => { Snd.tap(); $('#vGen').classList.remove('show'); startRandom(b.dataset.t); });
function pickRandom(tid) {
  const pool = tid === 'mixed' ? [0, 1000] : [TIER[tid].from, TIER[tid].to];
  const recent = new Set(save.recent);
  let i, tries = 0;
  do { i = pool[0] + Math.floor(Math.random() * (pool[1] - pool[0])); } while (recent.has(i) && ++tries < 60);
  save.recent.push(i); if (save.recent.length > 120) save.recent.shift();
  return i;
}

/* ---------- game ---------- */
const G = { mode: 'level', idx: 0, gen: 'easy', word: '', cat: 0, meaning: '', guessed: new Set(), wrong: 0, hints: 0, over: true };
const kb = $('#kb');
['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].forEach((r, ri) => {
  const row = document.createElement('div'); row.className = 'row' + (ri === 1 ? ' mid' : '');
  for (const c of r) { const k = document.createElement('button'); k.className = 'k'; k.textContent = c; k.dataset.k = c; k.setAttribute('aria-label', c); row.appendChild(k); }
  kb.appendChild(row);
});
kb.addEventListener('click', e => { const k = e.target.closest('.k'); if (k) guess(k.dataset.k, k); });

function startLevel(i) {
  G.mode = 'level'; G.idx = i; save.tier = tierOf(i).id; persist();
  setup(WORDS[i]);
  GS.level(i + 1);
}
function startRandom(tid) {
  G.mode = 'random'; G.gen = tid; const i = pickRandom(tid); G.idx = i; persist();
  setup(WORDS[i]);
  GS.level(0); // the word generator is not one of the levels
}
function setup([word, cat, hint, meaning]) {
  Object.assign(G, { word, cat, meaning, guessed: new Set(), wrong: 0, hints: 0, over: false });
  bits = [];
  $('#vRes').classList.remove('show');
  const t = tierOf(G.idx);
  if (G.mode === 'level') { $('#gTitle').textContent = 'Level ' + (G.idx + 1); setChip(t.id, t.name); }
  else { $('#gTitle').textContent = 'Word generator'; setChip(G.gen === 'mixed' ? t.id : G.gen, G.gen === 'mixed' ? 'Mixed · ' + t.name : TIER[G.gen].name); }
  const [cn, ci] = CATS[cat];
  $('#gCat').innerHTML = `<em>${ci}</em><span>${cn}</span><small>· ${word.length}<i> letters</i></small>`;
  $('#gClue').textContent = hint;
  const st = $('#streak');
  if (G.mode === 'random') { const s = save.streak[G.gen]; st.textContent = `Streak ${s[0]} · best ${s[1]}`; st.classList.add('on'); } else st.classList.remove('on');
  // word slots
  const w = $('#word'); w.innerHTML = '';
  // The letters go in as they are revealed, so the page never holds the answer for a screen reader to read out.
  for (let i = 0; i < word.length; i++) { const s = document.createElement('div'); s.className = 'slot'; s.innerHTML = '<span></span>'; s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'blank'); w.appendChild(s); }
  sizeWord();
  kb.querySelectorAll('.k').forEach(k => { k.className = 'k'; k.disabled = false; });
  $('#wrongL').innerHTML = '';
  // scene
  const scene = $('#scene'), art = $('#art');
  scene.classList.remove('lose', 'won', 'build'); art.classList.remove('won', 'build');
  for (let i = 0; i < MAX; i++) $('#p' + i).classList.remove('on');
  $('#face').classList.remove('on');
  void scene.offsetWidth; art.classList.add('build');
  updateTries(); setMood(); updateHint();
  show('game');
  say(`${word.length} letter word. Category ${cn}. Hint: ${hint}.`);
}
function setChip(cls, txt) { const c = $('#gChip'); c.className = 'chip ' + cls; c.textContent = txt; }
function sizeWord() {
  const w = $('#word'), n = G.word.length; if (!n) return;
  const avail = w.clientWidth || Math.min(innerWidth, 640) - 24;
  const gap = n > 9 ? 4 : 7;
  const cap = Math.max(26, Math.min(52, Math.floor(innerHeight * .075)));
  const sw = Math.max(20, Math.min(cap, Math.floor((avail - gap * (n - 1)) / n)));
  w.style.setProperty('--sw', sw + 'px'); w.style.setProperty('--gap', gap + 'px');
}
addEventListener('resize', sizeWord);

function updateTries() {
  const left = MAX - G.wrong;
  $('#tries').innerHTML = Array.from({ length: MAX }, (_, i) => `<i class="${i >= left ? 'gone' : ''}"></i>`).join('') + `<span>${left} ${left === 1 ? 'try' : 'tries'} left</span>`;
}
function setMood(m) { $('#art').dataset.mood = m || (G.wrong <= 1 ? 'happy' : G.wrong <= 3 ? 'meh' : 'worry'); }
function updateHint() {
  const hidden = new Set([...G.word].filter(c => !G.guessed.has(c)));
  $('#bHint').disabled = G.over || MAX - G.wrong <= 1 || hidden.size <= 1;
}

function guess(c, keyEl) {
  if (G.over || screen !== 'game' || $('#vRes').classList.contains('show')) return;
  Snd.init();
  keyEl = keyEl || kb.querySelector(`[data-k="${c}"]`);
  if (G.guessed.has(c)) { keyEl.classList.remove('wig'); void keyEl.offsetWidth; keyEl.classList.add('wig'); return; }
  G.guessed.add(c); keyEl.disabled = true;
  if (G.word.includes(c)) { keyEl.classList.add('hit'); reveal(c); Snd.good(G.guessed.size); }
  else miss(c, keyEl);
  updateHint(); check();
}
function fill(s, ch, cls) { s.firstChild.textContent = ch; s.classList.add(cls); s.setAttribute('aria-label', ch); }
function reveal(c, quiet) {
  let k = 0;
  [...G.word].forEach((ch, i) => {
    if (ch !== c) return;
    const s = $('#word').children[i];
    setTimeout(() => { fill(s, ch, 'on'); if (!quiet) sparks(s); }, k++ * 90);
  });
}
function miss(c, keyEl) {
  G.wrong++;
  keyEl.classList.add('miss', 'shk');
  const b = document.createElement('b'); b.textContent = c; $('#wrongL').appendChild(b);
  addPart();
  Snd.bad(); if (navigator.vibrate) try { navigator.vibrate(30); } catch (e) {}
}
function addPart() {
  $('#p' + (G.wrong - 1)).classList.add('on');
  if (G.wrong === 1) $('#face').classList.add('on');
  setMood(); updateTries();
  const dots = $('#tries').children; const d = dots[MAX - G.wrong]; if (d) { d.classList.add('pulse'); }
  const sc = $('#scene'); sc.classList.remove('shake'); void sc.offsetWidth; sc.classList.add('shake');
}
$('#bHint').onclick = () => {
  if ($('#bHint').disabled) return;
  Snd.init();
  const hidden = [...new Set([...G.word].filter(c => !G.guessed.has(c)))];
  const c = hidden[Math.floor(Math.random() * hidden.length)];
  G.hints++; G.wrong++; G.guessed.add(c); GS.hint();
  const k = kb.querySelector(`[data-k="${c}"]`); k.classList.add('hit'); k.disabled = true;
  addPart(); reveal(c); Snd.hint(); toast(`Letter ${c} (cost 1 try)`);
  updateHint(); check();
};
function check() {
  const solved = [...G.word].every(c => G.guessed.has(c));
  if (solved) return finish(true);
  if (G.wrong >= MAX) return finish(false);
}
function finish(win) {
  G.over = true; updateHint();
  kb.querySelectorAll('.k').forEach(k => k.disabled = true);
  const art = $('#art'), scene = $('#scene');
  let stars = 0;
  if (win) {
    stars = G.wrong <= 1 ? 3 : G.wrong <= 3 ? 2 : 1;
    if (!$('#face').classList.contains('on')) $('#face').classList.add('on');
    setTimeout(() => {
      art.classList.add('won'); setMood('joy');
      [...$('#word').children].forEach((s, i) => { s.style.animationDelay = i * 55 + 'ms'; s.classList.add('winj'); });
      Snd.win(); confetti();
    }, 380);
  } else {
    setMood('sad'); scene.classList.add('lose');
    [...G.word].forEach((ch, i) => { const s = $('#word').children[i]; if (!s.classList.contains('on')) setTimeout(() => fill(s, ch, 'miss'), i * 70); });
    Snd.lose();
  }
  // record
  if (G.mode === 'level') {
    const prev = save.res[G.idx];
    save.res[G.idx] = Math.max(prev === undefined ? 0 : prev, stars);
    if (win) GS.win(stars, { moves: G.guessed.size }); else GS.fail('out_of_tries');
  } else {
    const s = save.streak[G.gen];
    s[0] = win ? s[0] + 1 : 0; s[1] = Math.max(s[1], s[0]);
  }
  persist();
  say(win ? `Solved. The word was ${G.word}.` : `Out of tries. The word was ${G.word}.`);
  setTimeout(() => showResult(win, stars), win ? 1500 : 1500);
}
function showResult(win, stars) {
  if (screen !== 'game') return;
  const v = $('#vRes'), rs = $('#rStars');
  const mistakes = G.wrong - G.hints;
  if (G.mode === 'level' && win) {
    rs.style.display = ''; rs.className = 'stars';
    rs.innerHTML = [1, 2, 3].map(n => STAR(stars >= n ? 'f' : '')).join('');
    [...rs.children].forEach((s, i) => s.style.transitionDelay = (.15 + i * .16) + 's');
    setTimeout(() => { rs.classList.add('show'); [0, 1, 2].forEach(i => { if (stars > i) setTimeout(() => Snd.good(5 + i * 3), 150 + i * 160); }); }, 60);
  } else rs.style.display = 'none';
  const praise = ['Great job!', 'Solved!', 'Nicely done!', 'Brilliant!', 'You got it!'];
  $('#rTitle').textContent = win ? (stars === 3 && G.mode === 'level' ? 'Perfect!' : praise[Math.floor(Math.random() * praise.length)]) : 'Out of tries';
  const bits = [];
  bits.push(mistakes === 0 ? 'No wrong guesses' : `${mistakes} wrong ${mistakes === 1 ? 'guess' : 'guesses'}`);
  if (G.hints) bits.push(`${G.hints} ${G.hints === 1 ? 'letter' : 'letters'} shown`);
  if (G.mode === 'random') { const s = save.streak[G.gen]; bits.push(win ? `streak ${s[0]}` : 'streak reset'); }
  $('#rSub').textContent = win ? bits.join(' · ') : 'The word was';
  const rw = $('#rWord'); rw.className = 'rw' + (win ? '' : ' bad');
  rw.innerHTML = [...G.word].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('');
  const [cn, ci] = CATS[G.cat]; $('#rCat').textContent = `${ci} ${cn}`;
  $('#rMean').textContent = G.meaning;
  const acts = $('#rActs');
  if (G.mode === 'level') {
    const nxt = G.idx + 1 < 1000 ? G.idx + 1 : -1;
    const sameTier = nxt >= 0 && tierOf(nxt) === tierOf(G.idx);
    const nextLabel = nxt < 0 ? 'All done' : sameTier ? 'Next level' : `Start ${tierOf(nxt).name}`;
    acts.innerHTML = `<button class="btn pri" data-a="next">${nextLabel}</button>
      <div class="two"><button class="btn sec" data-a="retry">${win ? 'Replay' : 'Try again'}</button><button class="btn sec" data-a="levels">Levels</button></div>`;
    if (nxt < 0) acts.querySelector('[data-a=next]').dataset.a = 'home';
  } else {
    acts.innerHTML = `<button class="btn pri" data-a="more">Next word</button>
      <div class="two"><button class="btn sec" data-a="gen">Difficulty</button><button class="btn sec" data-a="home">Home</button></div>`;
  }
  v.classList.add('show');
  setTimeout(() => { const p = acts.querySelector('.btn.pri'); if (p) p.focus({ preventScroll: true }); }, 350);
}
$('#rActs').onclick = e => {
  const b = e.target.closest('[data-a]'); if (!b) return; Snd.tap();
  const a = b.dataset.a;
  if (a === 'next') startLevel(G.idx + 1);
  else if (a === 'retry') startLevel(G.idx);
  else if (a === 'levels') { $('#vRes').classList.remove('show'); viewTier = tierOf(G.idx).id; show('levels'); }
  else if (a === 'more') startRandom(G.gen);
  else if (a === 'gen') { $('#vRes').classList.remove('show'); show('home'); openGen(); }
  else if (a === 'home') { $('#vRes').classList.remove('show'); show('home'); }
};
$('#bBack').onclick = () => {
  Snd.tap(); $('#vRes').classList.remove('show');
  if (G.mode === 'level') { viewTier = tierOf(G.idx).id; show('levels'); } else show('home');
};

/* keyboard */
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  if ($('#vGen').classList.contains('show')) { if (k === 'Escape') $('#vGen').classList.remove('show'); return; }
  if ($('#vRes').classList.contains('show')) {
    if (k === 'Enter' || k === ' ') { if (document.activeElement && document.activeElement.closest('#rActs')) return; e.preventDefault(); const p = $('#rActs .btn.pri'); if (p) p.click(); }
    if (k === 'Escape') $('#bBack').click();
    return;
  }
  if (screen === 'game') {
    if (/^[a-z]$/i.test(k)) { e.preventDefault(); const c = k.toUpperCase(); const el = kb.querySelector(`[data-k="${c}"]`); el.classList.add('press'); setTimeout(() => el.classList.remove('press'), 110); guess(c, el); }
    else if (k === 'Escape') $('#bBack').click();
    else if (k === '?') $('#bHint').click();
  } else if (screen === 'levels' && k === 'Escape') show('home');
});

/* effects */
const pal = ['#ff6b4a', '#ffbf2e', '#22b07d', '#4aa3ff', '#b36bff', '#ff7eb6'];
function sparks(el) {
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for (let i = 0; i < 7; i++) {
    const s = document.createElement('i'); s.className = 'spark';
    const a = Math.random() * Math.PI * 2, d = 22 + Math.random() * 26;
    s.style.cssText = `left:${cx - 3}px;top:${cy - 3}px;background:${pal[i % pal.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`;
    document.body.appendChild(s); setTimeout(() => s.remove(), 650);
  }
}
const cf = $('#cf'), cx = cf.getContext('2d');
let bits = [], cfRun = false;
function confetti() {
  if (REDUCE) return;
  const W = cf.width = innerWidth * devicePixelRatio, H = cf.height = innerHeight * devicePixelRatio;
  for (let i = 0; i < 150; i++) {
    const left = i % 2 === 0;
    bits.push({ x: left ? -10 : W + 10, y: H * (.55 + Math.random() * .25), vx: (left ? 1 : -1) * (6 + Math.random() * 10) * devicePixelRatio,
      vy: -(10 + Math.random() * 12) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - .5) * .3, w: (6 + Math.random() * 6) * devicePixelRatio,
      h: (9 + Math.random() * 7) * devicePixelRatio, c: pal[i % pal.length], life: 0 });
  }
  if (!cfRun) { cfRun = true; requestAnimationFrame(cfStep); }
}
function cfStep() {
  const W = cf.width, H = cf.height; cx.clearRect(0, 0, W, H);
  bits = bits.filter(b => b.y < H + 40 && b.life < 400);
  for (const b of bits) {
    b.life++; b.vy += .38 * devicePixelRatio; b.vx *= .985; b.vy *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.life * .18)); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.restore();
  }
  if (bits.length) requestAnimationFrame(cfStep); else { cfRun = false; cx.clearRect(0, 0, W, H); }
}
(function drift() {
  const d = $('#drift'), L = 'ABCDEFGHIJKLMNOPRSTUVWY'; let h = '';
  for (let i = 0; i < 16; i++) h += `<b style="--x:${Math.random() * 96}%;--s:${28 + Math.random() * 44}px;--t:${26 + Math.random() * 30}s;--d:${-Math.random() * 50}s;--r:${(Math.random() - .5) * 120}deg">${L[Math.floor(Math.random() * L.length)]}</b>`;
  d.innerHTML = h;
})();
document.addEventListener('visibilitychange', () => { if (document.hidden) bits = []; });

applyTheme(); applySnd();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
show('home');
})();
