/* Fickle Floor: rendering, input, sound, menus and saved progress. The rules live in engine.js. */
(() => {
  'use strict';
  const FF = window.FF, LEVELS = window.FF_LEVELS;
  const { T, W, H, DT, PH } = FF;
  const N = LEVELS.length;
  const KEY = 'fickle-floor-v1';
  const $ = (id) => document.getElementById(id);

  const WORLDS = [
    { name: 'Meadow', bg: ['#eaf8ec', '#bfe8cb'], block: '#26443a', edge: '#4c8068', door: '#f2994a', dark: false },
    { name: 'Dunes', bg: ['#fff3df', '#ffcf9c'], block: '#5a2f2a', edge: '#9a5a44', door: '#3a7bd5', dark: false },
    { name: 'Lilac Caves', bg: ['#f1ecff', '#c9b9ff'], block: '#2e2557', edge: '#5a4c9c', door: '#ff9f1c', dark: false },
    { name: 'Frostbite', bg: ['#effaff', '#b4e0f5'], block: '#173b57', edge: '#3a76a3', door: '#ff5d8f', dark: false },
    { name: 'Ember', bg: ['#40201c', '#1c0e10'], block: '#f2a65a', edge: '#ffe0a8', door: '#5ef0e6', dark: true },
    { name: 'The Void', bg: ['#1d1e3a', '#08081a'], block: '#e6e3ff', edge: '#ffffff', door: '#ff4d6d', dark: true },
  ];
  const HERO = '#ff5b3a', LEAF = '#4cc36b';
  const worldOf = (i) => WORLDS[Math.min(WORLDS.length - 1, Math.floor(i / 10))];

  /* ---------- saved progress ---------- */
  let prog = { unlocked: 1, best: {}, deaths: 0, sound: true, last: 1 };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const unlockAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const isOpen = (n) => n <= prog.unlocked || unlockAll();

  /* ---------- sound ---------- */
  let ac = null, master = null;
  const audio = () => {
    if (!prog.sound) return null;
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.6; master.connect(ac.destination);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  };
  const tone = (f, d, type = 'square', v = 0.12, f2 = 0, delay = 0) => {
    const a = audio(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  };
  let noiseBuf = null;
  const noise = (d, v = 0.15, freq = 1200, delay = 0) => {
    const a = audio(); if (!a) return;
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, a.sampleRate * 0.6, a.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    }
    const t = a.currentTime + delay, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + 0.02);
  };
  const sfx = {
    jump: () => tone(380, 0.12, 'square', 0.06, 700),
    land: () => noise(0.06, 0.07, 700),
    bonk: () => tone(170, 0.08, 'square', 0.07),
    die: () => { noise(0.3, 0.22, 1600); tone(320, 0.38, 'sawtooth', 0.1, 70); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.13, 0, i * 0.07)),
    pop: () => tone(900, 0.07, 'square', 0.06, 1600),
    rumble: () => noise(0.4, 0.16, 260),
    spring: () => tone(190, 0.22, 'triangle', 0.16, 880),
    key: () => { tone(1180, 0.09, 'triangle', 0.12); tone(1580, 0.16, 'triangle', 0.12, 0, 0.08); },
    flip: () => tone(640, 0.3, 'sine', 0.14, 160),
    say: () => { tone(620, 0.05, 'square', 0.035); tone(820, 0.05, 'square', 0.035, 0, 0.06); },
    click: () => tone(700, 0.04, 'triangle', 0.06),
    world: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, 0, i * 0.09)),
  };

  /* ---------- canvas fit ---------- */
  const stage = $('stage'), cv = $('view'), ctx = cv.getContext('2d');
  let scale = 1, dpr = 1, touchUI = false;
  const pad = $('pad');
  function fit() {
    const sw = stage.clientWidth, sh = stage.clientHeight;
    const portrait = sh > sw;
    const top = 52, bottom = touchUI && portrait ? 190 : 0;
    // landscape touch: keep the room clear of the buttons in the bottom corners
    const side = touchUI && !portrait ? (sh < 500 ? 150 : 190) : 0;
    scale = Math.max(0.2, Math.min((sw - 2 * side) / W, (sh - top - bottom) / H));
    const cw = Math.round(W * scale), ch = Math.round(H * scale);
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    cv.style.left = Math.round((sw - cw) / 2) + 'px';
    cv.style.top = Math.round(top + (sh - top - bottom - ch) / 2) + 'px';
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    cache = null;
  }
  new ResizeObserver(fit).observe(stage);

  /* ---------- game state ---------- */
  let idx = 0, L = null, S = null, pal = WORLDS[0];
  let mode = 'menu'; // menu | play | dying | winning | paused
  let deathsHere = 0, timer = 0, levelMs = 0;
  let cache = null; // static room drawing
  const fx = { parts: [], bubble: null, shake: 0, flash: 0, squash: 0, stretch: 0, fade: 0, spring: {}, winT: 0, wind: [] };

  function applyTheme() {
    pal = worldOf(idx);
    const r = document.documentElement.style;
    r.setProperty('--block', pal.block); r.setProperty('--edge', pal.edge);
    r.setProperty('--bg1', pal.bg[0]); r.setProperty('--bg2', pal.bg[1]); r.setProperty('--door', pal.door);
    document.querySelector('meta[name="theme-color"]').content = pal.block;
  }

  function loadLevel(i, fresh = true) {
    idx = i;
    L = FF.compile(LEVELS[i]);
    S = FF.init(L);
    applyTheme();
    cache = null;
    fx.parts = []; fx.bubble = null; fx.shake = 0; fx.fade = 1; fx.spring = {}; fx.wind = [];
    if (fresh) {
      deathsHere = 0; levelMs = 0;
      prog.last = i + 1; save();
      banner(`Level ${i + 1}`, LEVELS[i].name);
      if (LEVELS[i].tip) setTimeout(() => { if (idx === i && deathsHere === 0) say(LEVELS[i].tip, 3.2); }, 900);
    }
    $('lvlNum').textContent = i + 1;
    $('lvlName').textContent = LEVELS[i].name;
    $('deathN').textContent = deathsHere;
    statusPills();
    mode = 'play';
    GS.level(i + 1);
  }

  /* ---------- input ---------- */
  const keys = { l: false, r: false, j: false };
  const held = new Set();
  const KEYMAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'j', ArrowUp: 'j', KeyW: 'j', KeyZ: 'j', KeyK: 'j' };
  const touch = { l: false, r: false, j: false };
  const input = () => ({ l: keys.l || touch.l, r: keys.r || touch.r, j: keys.j || touch.j });
  addEventListener('keydown', (e) => {
    const k = KEYMAP[e.code];
    if (k) { keys[k] = true; held.add(e.code); e.preventDefault(); audio(); }
    if (e.repeat) return;
    if (e.code === 'KeyR' && (mode === 'play' || mode === 'dying')) restart();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'paused') resume(); }
    if ((e.code === 'Enter' || e.code === 'Space') && !$('clearSheet').hidden) { e.preventDefault(); $('bNext').click(); }
  });
  addEventListener('keyup', (e) => {
    const k = KEYMAP[e.code];
    if (!k) return;
    held.delete(e.code);
    keys[k] = [...held].some((c) => KEYMAP[c] === k);
  });
  addEventListener('blur', () => { keys.l = keys.r = keys.j = false; held.clear(); touch.l = touch.r = touch.j = false; });

  const showPad = () => {
    if (touchUI) return;
    touchUI = true; pad.hidden = false; fit();
  };
  if (matchMedia('(pointer: coarse)').matches) showPad();
  addEventListener('touchstart', showPad, { passive: true });
  for (const [id, k] of [['tL', 'l'], ['tR', 'r'], ['tJ', 'j']]) {
    const b = $(id), ptrs = new Set();
    const set = () => { touch[k] = ptrs.size > 0; b.classList.toggle('on', touch[k]); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); ptrs.add(e.pointerId); try { b.setPointerCapture(e.pointerId); } catch (er) { /* fine */ } audio(); set(); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, (e) => { ptrs.delete(e.pointerId); set(); });
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /* ---------- HUD bits ---------- */
  let bannerTimer = 0;
  function banner(n, t) {
    const b = $('banner');
    b.className = 'banner' + (pal.dark ? '' : ' dark');
    b.innerHTML = '';
    const a = document.createElement('span'); a.className = 'n'; a.textContent = n;
    const c = document.createElement('span'); c.className = 't'; c.textContent = t;
    b.append(a, c);
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { b.classList.add('out'); bannerTimer = setTimeout(() => { b.innerHTML = ''; }, 380); }, 1300);
  }
  function say(text, life = 1.6) { fx.bubble = { text, t: 0, life }; }
  function statusPills() {
    const el = $('status');
    el.innerHTML = '';
    const add = (s) => { const i = document.createElement('i'); i.textContent = s; el.append(i); };
    if (!S) return;
    if (S.rev) add('Controls reversed');
    if (S.flip < 0) add('Gravity flipped');
    if (S.wind) add(S.wind > 0 ? 'Wind →' : '← Wind');
    if (S.haste > 1) add('Hyper speed');
    if (S.ice) add('Icy floor');
  }

  /* ---------- flow ---------- */
  function restart() {
    if (!L) return;
    S = FF.init(L);
    fx.parts = []; fx.bubble = null; fx.fade = 1; fx.spring = {}; fx.wind = [];
    statusPills();
    mode = 'play';
  }
  function die() {
    mode = 'dying'; timer = 0;
    deathsHere++; prog.deaths++; save();
    const d = $('deathN');
    d.textContent = deathsHere; d.classList.remove('pop'); void d.offsetWidth; d.classList.add('pop');
    const p = S.p, cx = p.x + PH.w / 2, cy = p.y + PH.h / 2;
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.4, v = 140 + Math.random() * 360;
      fx.parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, s: 4 + Math.random() * 7, c: i % 5 === 0 ? LEAF : HERO, life: 0.9 + Math.random() * 0.5, t: 0, g: 1500 });
    }
    fx.shake = 14; fx.flash = 0.5;
    sfx.die();
    GS.fail(S.cause || 'death');
    const hint = LEVELS[idx].hint;
    if (hint && deathsHere >= 6 && deathsHere % 3 === 0) setTimeout(() => { if (mode === 'play') say('Hint: ' + hint, 3.5); }, 900);
  }
  function win() {
    mode = 'winning'; timer = 0;
    sfx.win();
    const n = idx + 1;
    const prev = prog.best[n];
    if (prev === undefined || deathsHere < prev) prog.best[n] = deathsHere;
    if (n >= prog.unlocked) prog.unlocked = Math.min(N, n + 1);
    save();
    const stars = deathsHere <= 1 ? 3 : deathsHere <= 5 ? 2 : 1;
    GS.win(stars, { ms: Math.round(levelMs) });
  }
  function afterWin() {
    const n = idx + 1;
    if (n % 10 === 0 || n === N) return showClear();
    loadLevel(idx + 1);
  }
  function showClear() {
    mode = 'menu';
    const n = idx + 1, w = Math.floor(idx / 10);
    let worldDeaths = 0;
    for (let k = w * 10 + 1; k <= w * 10 + 10; k++) worldDeaths += prog.best[k] || 0;
    $('clearKick').textContent = `World ${w + 1} · ${WORLDS[w].name}`;
    $('clearTitle').textContent = n === N ? 'You beat Fickle Floor!' : `${WORLDS[w].name} cleared!`;
    const st = $('clearStats'); st.innerHTML = '';
    for (const [v, l] of [[deathsHere, 'deaths, last room'], [worldDeaths, 'best, this world'], [prog.deaths, 'deaths in total']]) {
      const d = document.createElement('div'); const b = document.createElement('b'); b.textContent = v; const s = document.createElement('small'); s.textContent = l; d.append(b, s); st.append(d);
    }
    $('clearNote').textContent = n === N ? 'Every floor betrayed you and you still made it. Respect.' : `Next up: ${WORLDS[w + 1].name}. It only gets meaner.`;
    $('bNext').hidden = n === N;
    $('clearSheet').hidden = false;
    sfx.world();
  }
  $('bNext').onclick = () => { $('clearSheet').hidden = true; loadLevel(Math.min(N - 1, idx + 1)); };
  $('bClearAgain').onclick = () => { $('clearSheet').hidden = true; loadLevel(idx); };
  $('bClearMenu').onclick = () => { $('clearSheet').hidden = true; openLevels(); };

  function pause() {
    if (mode !== 'play' && mode !== 'dying') return;
    mode = 'paused';
    $('pauseKick').textContent = `Level ${idx + 1} · ${deathsHere} death${deathsHere === 1 ? '' : 's'}`;
    $('pauseTitle').textContent = LEVELS[idx].name;
    $('pauseSheet').hidden = false;
  }
  function resume() { $('pauseSheet').hidden = true; mode = 'play'; last = performance.now(); }
  $('bPause').onclick = pause;
  $('bRetry').onclick = () => { sfx.click(); restart(); };
  $('bResume').onclick = resume;
  $('bRestart').onclick = () => { $('pauseSheet').hidden = true; restart(); };
  $('bPick').onclick = () => { $('pauseSheet').hidden = true; openLevels(); };
  $('bQuit').onclick = () => { $('pauseSheet').hidden = true; toMenu(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });

  function toMenu() {
    mode = 'menu';
    $('hud').hidden = true; pad.classList.add('off');
    idx = Math.min(N - 1, Math.max(0, (prog.last || 1) - 1));
    applyTheme();
    const next = Math.min(prog.unlocked, N);
    $('playLbl').textContent = prog.unlocked > 1 ? 'Continue' : 'Play';
    $('playSub').textContent = `Level ${next} · ${LEVELS[next - 1].name}`;
    const cleared = Object.keys(prog.best).length;
    $('levelsSub').textContent = `${cleared} of ${N} cleared`;
    const ms = $('menuStats'); ms.innerHTML = '';
    if (prog.deaths) for (const s of [`${cleared} rooms cleared`, `${prog.deaths} deaths`]) { const sp = document.createElement('span'); sp.textContent = s; ms.append(sp); }
    $('menu').hidden = false;
    pad.hidden = true;
  }
  function startPlay(i) {
    $('menu').hidden = true; $('levelSheet').hidden = true;
    $('hud').hidden = false;
    if (touchUI) pad.hidden = false;
    loadLevel(i);
    last = performance.now();
  }
  $('bPlay').onclick = () => { audio(); sfx.click(); startPlay(Math.min(prog.unlocked, N) - 1); };
  $('bLevels').onclick = () => { audio(); sfx.click(); openLevels(); };

  function openLevels() {
    if (mode === 'play') mode = 'paused';
    const box = $('worlds'); box.innerHTML = '';
    const cleared = Object.keys(prog.best).length;
    $('levelSum').textContent = `${cleared} / ${N} cleared`;
    WORLDS.forEach((w, wi) => {
      const sec = document.createElement('section'); sec.className = 'world';
      const h = document.createElement('h3');
      const sw = document.createElement('i'); sw.style.background = w.block;
      const sm = document.createElement('small'); sm.textContent = `Levels ${wi * 10 + 1}–${wi * 10 + 10}`;
      h.append(sw, `${wi + 1}. ${w.name} `, sm);
      const g = document.createElement('div'); g.className = 'grid';
      for (let k = wi * 10; k < Math.min(N, wi * 10 + 10); k++) {
        const n = k + 1, b = document.createElement('button');
        b.type = 'button'; b.className = 'lv'; b.style.background = w.block;
        if (w.dark) b.style.color = '#1b1b1b';
        b.textContent = n;
        b.title = LEVELS[k].name;
        if (prog.best[n] !== undefined) {
          b.classList.add('done');
          const s = document.createElement('small'); s.textContent = `${prog.best[n]}☠`; b.append(s);
        }
        if (n === Math.min(prog.unlocked, N)) b.classList.add('cur');
        b.disabled = !isOpen(n);
        b.onclick = () => { sfx.click(); startPlay(k); };
        g.append(b);
      }
      sec.append(h, g); box.append(sec);
    });
    $('levelSheet').hidden = false;
  }
  for (const b of document.querySelectorAll('[data-close]')) b.onclick = () => {
    b.closest('.sheet').hidden = true;
    if (mode === 'paused' && $('pauseSheet').hidden) { if ($('menu').hidden) resume(); }
  };

  $('bSound').onclick = () => {
    prog.sound = !prog.sound; save();
    $('bSound').setAttribute('aria-pressed', String(prog.sound));
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
    if (prog.sound) sfx.click();
  };
  $('bSound').setAttribute('aria-pressed', String(prog.sound));

  /* ---------- simulation tick ---------- */
  function events() {
    for (const e of S.ev) {
      switch (e.k) {
        case 'jump': sfx.jump(); fx.stretch = 1; break;
        case 'land': sfx.land(); fx.squash = 1; dust(); break;
        case 'bonk': sfx.bonk(); break;
        case 'die': break;
        case 'win': break;
        case 'show': { const G = L.groups[e.id]; if (G.kind === 'spike') sfx.pop(); else if (G.kind === 'solid') sfx.land(); break; }
        case 'rumble': sfx.rumble(); fx.shake = Math.max(fx.shake, 4); break;
        case 'spring': sfx.spring(); fx.spring[e.x + ',' + e.y] = 0.25; fx.stretch = 1; break;
        case 'key': sfx.key(); sparkle(S.p.x + 12, S.p.y + 10, '#ffd166'); break;
        case 'flip': sfx.flip(); statusPills(); break;
        case 'rev': statusPills(); sfx.flip(); break;
        case 'wind': case 'haste': case 'ice': statusPills(); break;
        case 'say': say(e.text); sfx.say(); break;
        case 'shake': fx.shake = Math.max(fx.shake, e.n); break;
      }
    }
    S.ev.length = 0;
  }
  function dust() {
    const p = S.p, y = S.flip > 0 ? p.y + PH.h : p.y;
    for (let i = 0; i < 6; i++) fx.parts.push({ x: p.x + 12 + (Math.random() - 0.5) * 20, y, vx: (Math.random() - 0.5) * 120, vy: -Math.random() * 60 * S.flip, s: 3 + Math.random() * 3, c: 'dust', life: 0.35, t: 0, g: 0 });
  }
  function sparkle(x, y, c) {
    for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, v = 60 + Math.random() * 160; fx.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 3 + Math.random() * 3, c, life: 0.6, t: 0, g: 200 }); }
  }

  let last = performance.now(), acc = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (mode === 'play') {
      acc += dt;
      levelMs += dt * 1000;
      while (acc >= DT && mode === 'play') {
        FF.step(L, S, input());
        events();
        if (S.dead) die();
        else if (S.won) win();
        acc -= DT;
      }
    } else acc = 0;
    if (mode === 'dying') { timer += dt; if (timer > 0.75) { restart(); GS.level(idx + 1); } }
    if (mode === 'winning') { timer += dt; if (timer > 0.85) afterWin(); }
    // effects
    fx.shake = Math.max(0, fx.shake - dt * 40);
    fx.flash = Math.max(0, fx.flash - dt * 2.5);
    fx.fade = Math.max(0, fx.fade - dt * 4);
    fx.squash = Math.max(0, fx.squash - dt * 6);
    fx.stretch = Math.max(0, fx.stretch - dt * 5);
    for (const k in fx.spring) { fx.spring[k] -= dt; if (fx.spring[k] <= 0) delete fx.spring[k]; }
    for (const p of fx.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    fx.parts = fx.parts.filter((p) => p.t < p.life);
    if (fx.bubble) { fx.bubble.t += dt; if (fx.bubble.t > fx.bubble.life) fx.bubble = null; }
    if (S && S.wind && mode === 'play' && Math.random() < 0.5) fx.wind.push({ x: S.wind > 0 ? -40 : W + 40, y: 40 + Math.random() * (H - 120), l: 30 + Math.random() * 60, v: S.wind * (2.2 + Math.random()) });
    for (const w of fx.wind) w.x += w.v * dt;
    fx.wind = fx.wind.filter((w) => w.x > -120 && w.x < W + 120);
    if (S && mode !== 'menu') draw(now / 1000);
    requestAnimationFrame(frame);
  }

  /* ---------- drawing ---------- */
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const isSolid = (cx, cy) => cx < 0 || cx >= FF.COLS || (cy >= 0 && cy < FF.ROWS && L.solid[cy * FF.COLS + cx] === 1);

  function tile(c, x, y, openTop, openBottom) {
    c.fillStyle = pal.block;
    c.fillRect(x, y, T + 0.5, T + 0.5);
    const h = hash(x, y);
    c.globalAlpha = 0.16;
    c.fillStyle = pal.edge;
    c.fillRect(x + 6 + h * 20, y + 12 + ((h * 7) % 1) * 16, 5, 5);
    if (h > 0.55) c.fillRect(x + 24 - h * 10, y + 26, 4, 4);
    c.globalAlpha = 1;
    if (openTop) { c.fillStyle = pal.edge; c.fillRect(x, y, T + 0.5, 6); }
    if (openBottom) { c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(x, y + T - 4, T + 0.5, 4); }
  }
  function spike(c, x, y, d, k = 1) {
    c.save();
    c.translate(x + T / 2, y + T / 2);
    c.rotate({ '^': 0, '>': Math.PI / 2, v: Math.PI, '<': -Math.PI / 2 }[d]);
    c.translate(0, T / 2);
    c.scale(1, k);
    c.fillStyle = pal.block;
    c.beginPath();
    c.moveTo(-18, 0); c.lineTo(-9, -24); c.lineTo(0, 0);
    c.moveTo(0, 0); c.lineTo(9, -24); c.lineTo(18, 0);
    c.closePath(); c.fill();
    c.fillStyle = pal.edge; c.globalAlpha = 0.55;
    c.beginPath(); c.moveTo(-9, -24); c.lineTo(-6, -14); c.lineTo(-10, -14); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(9, -24); c.lineTo(12, -14); c.lineTo(8, -14); c.closePath(); c.fill();
    c.restore();
  }
  function buildCache() {
    const k = Math.min(2, Math.max(1, scale * dpr));
    const oc = document.createElement('canvas');
    oc.width = Math.ceil(W * k); oc.height = Math.ceil(H * k);
    const c = oc.getContext('2d');
    c.scale(k, k);
    // backdrop
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, pal.bg[0]); g.addColorStop(1, pal.bg[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = pal.dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.45)';
    for (let i = 0; i < 6; i++) {
      const h1 = hash(idx * 7 + i, 3), h2 = hash(i, idx * 5 + 1);
      const x = h1 * W, y = 60 + h2 * 260, r = 40 + hash(i * 3, idx) * 70;
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.arc(x + r * 0.9, y + r * 0.25, r * 0.7, 0, Math.PI * 2); c.arc(x - r * 0.85, y + r * 0.3, r * 0.6, 0, Math.PI * 2); c.fill();
    }
    if (pal.dark) {
      c.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 40; i++) { const x = hash(i, idx + 9) * W, y = hash(idx + 2, i) * H; c.fillRect(x, y, 2, 2); }
    }
    for (let cy = 0; cy < FF.ROWS; cy++) for (let cx = 0; cx < FF.COLS; cx++) {
      if (L.solid[cy * FF.COLS + cx]) tile(c, cx * T, cy * T, cy > 0 && !isSolid(cx, cy - 1), cy < FF.ROWS - 1 && !isSolid(cx, cy + 1));
    }
    for (const s of L.spikes) spike(c, s.x, s.y, s.d);
    cache = oc;
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function door(c, x, y, t) {
    const dx = x + 6, dy = y - 8, w = 28, h = 48;
    c.fillStyle = 'rgba(0,0,0,0.15)';
    c.fillRect(dx - 3, y + T - 3, w + 6, 3);
    c.fillStyle = pal.door;
    c.beginPath(); c.moveTo(dx, dy + h); c.lineTo(dx, dy + w / 2); c.arc(dx + w / 2, dy + w / 2, w / 2, Math.PI, 0); c.lineTo(dx + w, dy + h); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.22)';
    c.beginPath(); c.moveTo(dx + 5, dy + h); c.lineTo(dx + 5, dy + w / 2 + 2); c.arc(dx + w / 2, dy + w / 2 + 2, w / 2 - 5, Math.PI, 0); c.lineTo(dx + w - 5, dy + h); c.closePath(); c.fill();
    c.fillStyle = '#fff';
    c.beginPath(); c.arc(dx + w - 9, dy + h - 18, 2.4, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 3);
    c.fillStyle = '#fff';
    c.fillRect(dx + w / 2 - 1, dy - 9 - 2 * Math.sin(t * 3), 2, 5);
    c.globalAlpha = 1;
  }
  function keyIcon(c, x, y, t) {
    const cx = x + T / 2, cy = y + T / 2 + Math.sin(t * 4) * 3;
    c.save(); c.translate(cx, cy); c.rotate(-0.5);
    c.fillStyle = '#ffd166'; c.strokeStyle = '#b8860b'; c.lineWidth = 2;
    c.beginPath(); c.arc(-6, 0, 7, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillRect(0, -2.5, 15, 5); c.fillRect(10, 2, 3, 5); c.fillRect(5, 2, 3, 4);
    c.fillStyle = pal.bg[0]; c.beginPath(); c.arc(-6, 0, 2.6, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function saw(c, x, y, r, t) {
    c.save(); c.translate(x, y); c.rotate(t * 9);
    c.fillStyle = pal.block;
    c.beginPath();
    const n = 12;
    for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.78 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    c.closePath(); c.fill();
    c.fillStyle = pal.edge; c.beginPath(); c.arc(0, 0, r * 0.32, 0, Math.PI * 2); c.fill();
    c.fillStyle = pal.block; c.beginPath(); c.arc(0, 0, r * 0.12, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function springIcon(c, s) {
    const k = fx.spring[s.x + ',' + s.y] ? 1 : 0;
    const top = s.y + T - 14 - (k ? 10 : 0);
    c.strokeStyle = pal.block; c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i <= 4; i++) c.lineTo(s.x + (i % 2 ? 12 : 28), top + 6 + ((s.y + T - top - 6) * i) / 4);
    c.stroke();
    c.fillStyle = HERO; roundRect(c, s.x + 4, top, T - 8, 7, 3); c.fill();
  }
  function hero(c, t) {
    const p = S.p;
    let sx = 1 + fx.squash * 0.28 - fx.stretch * 0.18, sy = 1 - fx.squash * 0.22 + fx.stretch * 0.22;
    if (mode === 'winning') { const k = Math.max(0, 1 - timer / 0.6); sx *= k; sy *= k; }
    const run = Math.abs(p.vx) > 40 && p.ground;
    const bob = run ? Math.abs(Math.sin(t * 18)) * 2 : 0;
    const cx = p.x + PH.w / 2;
    c.save();
    if (S.flip < 0) { c.translate(cx, p.y + PH.h / 2); c.scale(1, -1); c.translate(-cx, -(p.y + PH.h / 2)); }
    const foot = p.y + PH.h;
    const w = PH.w * sx + 4, h = PH.h * sy;
    c.translate(cx, foot - bob);
    c.rotate(run ? Math.sin(t * 18) * 0.05 : p.ground ? 0 : Math.max(-0.25, Math.min(0.25, p.vx / 1600)));
    // leaf sprout
    c.strokeStyle = '#2f8f4a'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, -h + 2); c.quadraticCurveTo(1, -h - 6, -1, -h - 9); c.stroke();
    c.fillStyle = LEAF;
    c.beginPath(); c.ellipse(-6, -h - 9, 6, 3.2, -0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(5, -h - 11, 6, 3.2, 0.6, 0, Math.PI * 2); c.fill();
    // body
    c.fillStyle = HERO;
    roundRect(c, -w / 2, -h, w, h, Math.min(11, w / 2)); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.22)';
    roundRect(c, -w / 2 + 4, -h + 4, 5, h * 0.45, 2.5); c.fill();
    c.fillStyle = 'rgba(0,0,0,0.12)';
    c.fillRect(-w / 2 + 3, -5, w - 6, 3);
    // eyes
    const ex = p.face * 3, ey = -h + 11;
    const blink = (t % 3.4) < 0.1 ? 0.2 : 1;
    c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(ex - 5, ey, 3.6, 4.8 * blink, 0, 0, Math.PI * 2); c.ellipse(ex + 5, ey, 3.6, 4.8 * blink, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#1b1b1b';
    const look = S.rev ? -p.face : p.face;
    c.beginPath(); c.ellipse(ex - 5 + look * 1.4, ey + 1, 1.8, 2.6 * blink, 0, 0, Math.PI * 2); c.ellipse(ex + 5 + look * 1.4, ey + 1, 1.8, 2.6 * blink, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function bubble(c) {
    const b = fx.bubble;
    const a = Math.min(1, b.t * 8, (b.life - b.t) * 4);
    c.save();
    c.globalAlpha = Math.max(0, a);
    c.font = '600 17px Fredoka, system-ui, sans-serif';
    const tw = Math.min(W - 40, c.measureText(b.text).width + 24);
    const p = S.p;
    let x = p.x + PH.w / 2 - tw / 2, y = (S.flip > 0 ? p.y - 64 : p.y + PH.h + 26);
    x = Math.max(12, Math.min(W - tw - 12, x)); y = Math.max(48, Math.min(H - 50, y));
    if (mode === 'dying' || mode === 'winning') y = Math.max(48, y);
    c.fillStyle = '#fff';
    roundRect(c, x, y, tw, 32, 12); c.fill();
    c.fillStyle = '#1f2a26';
    c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillText(b.text, x + tw / 2, y + 16, tw - 16);
    c.restore();
  }

  function draw(t) {
    if (!cache) buildCache();
    const c = ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cv.width, cv.height);
    const k = scale * dpr;
    const sh = fx.shake;
    c.setTransform(k, 0, 0, k, (Math.random() - 0.5) * sh * k, (Math.random() - 0.5) * sh * k);
    c.drawImage(cache, 0, 0, W, H);
    // wind streaks
    if (fx.wind.length) {
      c.strokeStyle = pal.dark ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.8)'; c.lineWidth = 2;
      c.beginPath();
      for (const w of fx.wind) { c.moveTo(w.x, w.y); c.lineTo(w.x - Math.sign(w.v) * w.l, w.y); }
      c.stroke();
    }
    for (const s of L.springs) springIcon(c, s);
    // groups
    for (const id of L.order) {
      const G = L.groups[id], g = S.g[id];
      if (!g.vis) continue;
      if (G.kind === 'solid') {
        const set = new Set(G.tiles.map(([x, y]) => x + ',' + y));
        for (const [x, y] of G.tiles) {
          const openTop = !set.has(x + ',' + (y - T)) && !(g.ox === 0 && g.oy === 0 && isSolid(x / T, y / T - 1));
          tile(c, x + g.ox, y + g.oy, openTop, !set.has(x + ',' + (y + T)));
        }
        if (G.cfg.look === 'button') { /* drawn as a plain block */ }
      } else if (G.kind === 'spike') {
        const k2 = Math.min(1, (S.t - g.born) / 0.08 + (g.born === 0 ? 1 : 0));
        for (const [x, y] of G.tiles) spike(c, x + g.ox, y + g.oy, G.dir, k2);
      } else if (G.kind === 'door' || G.kind === 'fake') {
        const [x, y] = G.tiles[0];
        door(c, x + g.ox, y + g.oy, t);
      } else if (G.kind === 'key') {
        const [x, y] = G.tiles[0];
        keyIcon(c, x + g.ox, y + g.oy, t);
      } else if (G.kind === 'saw') {
        const [x, y] = FF.sawPos(G, g);
        saw(c, x, y, G.r, g.run ? t : 0);
      }
    }
    if (L.hasKey && S.got) {
      // a little key follows the hero
      keyIcon(c, S.p.x - 26, S.p.y - 20, t);
    }
    if (mode !== 'dying') hero(c, t);
    // particles
    for (const p of fx.parts) {
      const a = 1 - p.t / p.life;
      c.globalAlpha = Math.max(0, a);
      c.fillStyle = p.c === 'dust' ? (pal.dark ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.9)') : p.c;
      c.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    c.globalAlpha = 1;
    if (S.dark) {
      const p = S.p, x = p.x + PH.w / 2, y = p.y + PH.h / 2;
      const g = c.createRadialGradient(x, y, 50, x, y, 170);
      g.addColorStop(0, 'rgba(5,5,12,0)'); g.addColorStop(1, 'rgba(5,5,12,0.96)');
      c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40);
    }
    if (fx.bubble) bubble(c);
    if (fx.flash > 0) { c.fillStyle = `rgba(255,255,255,${fx.flash * 0.5})`; c.fillRect(0, 0, W, H); }
    if (fx.fade > 0) { c.fillStyle = pal.block; c.globalAlpha = fx.fade; c.fillRect(-20, -20, W + 40, H + 40); c.globalAlpha = 1; }
  }

  /* ---------- go ---------- */
  fit();
  toMenu();
  requestAnimationFrame(frame);
})();
