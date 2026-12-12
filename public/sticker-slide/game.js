(() => {
  const E = window.SlideEngine, LV = window.SLIDE_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const stageEl = $('stage'), boardEl = $('board'), fx = $('fx'), fctx = fx.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad2 = (n) => String(n).padStart(2, '0');

  const CH = [
    { name: 'Cozy Critters', tag: 'Easy' },
    { name: 'Sweet Treats', tag: 'Medium' },
    { name: 'Garden Party', tag: 'Hard' },
    { name: 'Ocean Dreams', tag: 'Expert' },
    { name: 'Dreamland', tag: 'Master' },
  ];
  const chOf = (i) => Math.min(CH.length - 1, Math.floor(i / 10));
  // picture backdrop colour and stand-in emoji for every sticker
  const BG = ['#bfe8ff', '#ffd6e0', '#d9f2c2', '#ffe7a8', '#c9f0d6', '#cfe3ff', '#fff0b8', '#ffd7c4', '#e6dcff', '#c7f2ec',
    '#ffe1ec', '#e3f6c8', '#c9ecff', '#fff1c2', '#d4f5e9', '#cfe8ff', '#ffe0ef', '#fff3c9', '#d8f0ff', '#ffe4d0',
    '#d7f3e3', '#e9e1ff', '#d3ecff', '#ffd9de', '#ffe3cf', '#cfe6ff', '#dff5c9', '#d9f5d0', '#f3e2ff', '#d3efff',
    '#ffe8f1', '#fff3c4', '#ffdcd2', '#dff6e6', '#d6e9ff', '#e2f6d3', '#fff0c7', '#d8f6ee', '#ffe2ea', '#d7ecff',
    '#e8e1ff', '#ffe8cf', '#d2f1ff', '#ffe1f0', '#d4f4ea', '#d9e9ff', '#efe2ff', '#cfe9ff', '#ffe7c8', '#dcd8ff', '#ffdcec', '#fff2c8'];
  const EMOJI = ['🐻', '🐰', '🐱', '🐶', '🐼', '🦊', '🦔', '🐧', '🐨', '🐹', '🐘', '🦥', '🍩', '🧁', '🍨', '🥤', '🥞', '🍬', '🍰', '🧋',
    '🍪', '🍭', '🍕', '🍣', '🌵', '🌻', '🍄', '🐞', '🐌', '🐝', '🐸', '🍉', '🥑', '🍓', '🍍', '🥕', '🐳', '🐙', '🐢', '🐡',
    '🪼', '🦭', '🦀', '🐋', '🦎', '🦦', '🐱', '🚀', '🐉', '🦉', '🪐', '👽'];
  const CHEERS = ['Sticker get!', 'So cute!', 'Picture perfect!', 'Sweet!', 'Adorable!', 'Nailed it!', 'Wonderful!'];
  const artUrl = (a) => `/sticker-slide/art/${pad2(a)}.webp`;

  // ======================= progress =======================
  const KEY = 'sticker-slide-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, hints: 5, sound: true, music: true, seen: {} };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const isOpen = (n) => devAll() || n <= prog.unlocked;

  // ======================= audio =======================
  let ac = null, master = null, wet = null, noiseBuf = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.8;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
        wet = ac.createGain(); wet.gain.value = 0.45;
        const dl = ac.createDelay(1), fb = ac.createGain(), lp = ac.createBiquadFilter();
        dl.delayTime.value = 0.23; fb.gain.value = 0.3; lp.type = 'lowpass'; lp.frequency.value = 2600;
        wet.connect(dl); dl.connect(lp).connect(fb).connect(dl); lp.connect(master);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d = 0.2, type = 'sine', g = 0.06, when = 0, slide, echo = 0) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.008); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master);
    if (echo) { const e = a.createGain(); e.gain.value = echo; v.connect(e).connect(wet); }
    o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d = 0.1, g = 0.04, freq = 3000, when = 0, q = 1, freqTo) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  }
  const bell = (f, g = 0.05, when = 0, d = 1) => { tone(f, d, 'sine', g, when, null, 0.45); tone(f * 2.76, d * 0.35, 'sine', g * 0.2, when); tone(f * 5.4, d * 0.12, 'sine', g * 0.07, when); };
  const PENTA = [0, 2, 4, 7, 9];
  const hz = (step, base = 523.25) => { const o = Math.floor(step / 5), k = ((step % 5) + 5) % 5; return base * Math.pow(2, o + PENTA[k] / 12); };
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  const SFX = {
    slide(n = 1) { noise(0.09 + n * 0.02, 0.03, 1400, 0, 1.2, 700); tone(260, 0.06, 'sine', 0.05, 0.05 + n * 0.015, 200); buzz(6); },
    home(k) { bell(hz(5 + (k % 8)), 0.045, 0.05, 0.7); },
    bonk() { tone(150, 0.12, 'triangle', 0.07, 0, 110); noise(0.06, 0.03, 500, 0, 1); buzz(14); },
    ice() { for (let k = 0; k < 3; k++) noise(0.04, 0.03, 5200 + k * 800, k * 0.03, 6); tone(2200, 0.1, 'sine', 0.018, 0, 3000); buzz(10); },
    undo() { tone(620, 0.12, 'sine', 0.035, 0, 380); },
    hint() { [7, 9, 11].forEach((s, i) => bell(hz(s), 0.03, i * 0.07, 0.6)); },
    peek() { tone(880, 0.12, 'sine', 0.025, 0, 1320); },
    win() {
      [0, 2, 4, 5, 7, 9, 10].forEach((s, i) => bell(hz(s), 0.05, i * 0.075, 1.3));
      [0, 2, 4].forEach((s) => tone(hz(s) / 2, 1.4, 'triangle', 0.022, 0.55));
      for (let k = 0; k < 10; k++) tone(rnd(2600, 4400), 0.05, 'sine', 0.012, 0.55 + k * 0.06);
      buzz([20, 50, 30]);
    },
    peel() { noise(0.35, 0.03, 2500, 0, 0.8, 6000); tone(500, 0.3, 'sine', 0.03, 0.05, 900); },
    star(k) { bell(hz(7 + k * 2), 0.05, 0, 0.8); },
    tap() { tone(720, 0.05, 'sine', 0.02); },
  };

  // a soft music box tune in the chapter's key
  let musicT = 0, musicStep = 0;
  const TUNE = [0, 2, 4, 7, 4, 2, 5, 4, 2, 0, 2, 4, 2, 0, -1, 0];
  function music(now) {
    if (!prog.sound || !prog.music || !ac || ac.state !== 'running' || document.hidden || phase === 'idle') return;
    if (now < musicT) return;
    musicT = now + 520;
    const base = [392, 440, 349.2, 329.6, 293.7][ch] || 392;
    const s = TUNE[musicStep % TUNE.length];
    bell(hz(s + 5, base), 0.012, 0, 1.5);
    if (musicStep % 4 === 0) tone(hz(s, base) / 2, 1.8, 'triangle', 0.009, 0);
    musicStep++;
  }

  // ======================= state =======================
  let li = 0, L = null, G = null, pos = null, ch = 0, hist = [], moves = 0, phase = 'idle';
  let S = 80, GAP = 3, tileEls = [], slotEls = new Map(), revealEl = null, handEl = null;
  let picURL = '', picToken = 0, t0 = 0, elapsed = 0, timerOn = false, hintMove = null, timers = [];
  let drag = null;

  function later(ms, fn) { const t = setTimeout(fn, reduced ? Math.min(ms, 150) : ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // ======================= picture =======================
  const stickerCache = new Map();
  function sticker(a) {
    if (stickerCache.has(a)) return stickerCache.get(a);
    const p = new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = artUrl(a); });
    stickerCache.set(a, p);
    return p;
  }
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }
  /** Paint a level's finished picture (backdrop + sticker) on a canvas sized to its cells. */
  async function paintPicture(art, C, R, unit) {
    const cv = document.createElement('canvas');
    cv.width = C * unit; cv.height = R * unit;
    const g = cv.getContext('2d'), w = cv.width, h = cv.height, base = BG[art] || '#ffe0ef';
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, shade(base, 0.45)); gr.addColorStop(1, shade(base, -0.06));
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // soft polka dots and sparkles
    const step = Math.max(w, h) / 7;
    g.fillStyle = 'rgba(255,255,255,0.38)';
    for (let y = -1; y * step < h + step; y++) for (let x = -1; x * step < w + step; x++) {
      g.beginPath(); g.arc(x * step + (y & 1 ? step / 2 : 0), y * step, step * 0.09, 0, 6.29); g.fill();
    }
    const rr = (x, y, s) => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4, d = k & 1 ? s * 0.3 : s; g.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } g.closePath(); g.fill(); };
    g.fillStyle = 'rgba(255,255,255,0.75)';
    rr(w * 0.12, h * 0.14, step * 0.2); rr(w * 0.88, h * 0.2, step * 0.14); rr(w * 0.85, h * 0.86, step * 0.18);
    const side = Math.min(w, h) * (Math.abs(w - h) < 2 ? 0.86 : 0.9);
    // shadow on the "floor"
    g.fillStyle = 'rgba(60,20,40,0.12)';
    g.beginPath(); g.ellipse(w / 2, h / 2 + side * 0.44, side * 0.3, side * 0.05, 0, 0, 6.29); g.fill();
    const im = await sticker(art);
    if (im) g.drawImage(im, (w - side) / 2, (h - side) / 2, side, side);
    else {
      g.font = `${Math.round(side * 0.72)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(EMOJI[art] || '⭐', w / 2, h / 2 + side * 0.04);
    }
    return cv;
  }
  async function buildPicture() {
    const tok = ++picToken, { C, R } = G.pic, unit = Math.floor(1200 / Math.max(C, R));
    const cv = await paintPicture(L.art, C, R, unit);
    if (tok !== picToken) return;
    const url = await new Promise((res) => cv.toBlob((b) => res(b ? URL.createObjectURL(b) : cv.toDataURL()), 'image/webp', 0.9));
    if (tok !== picToken) { URL.revokeObjectURL(url); return; }
    if (picURL.startsWith('blob:')) URL.revokeObjectURL(picURL);
    picURL = url;
    paintTiles();
    revealPlainTiles(C, R);
  }
  /** A tile without a number must be matchable by its picture: plain background pieces keep their number. */
  async function revealPlainTiles(C, R) {
    if (!L.hidden) return;
    const im = await sticker(L.art);
    if (!im) return;
    const k = 12, w = C * k, h = R * k, cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d', { willReadFrequently: true }), side = Math.min(w, h) * (C === R ? 0.86 : 0.9);
    g.drawImage(im, (w - side) / 2, (h - side) / 2, side, side);
    const a = g.getImageData(0, 0, w, h).data;
    const { r0, c0 } = G.pic;
    tileEls.forEach((el, t) => {
      if (!G.hidden[t]) return;
      const hr = ((G.homes[t] / G.W) | 0) - r0, hc = (G.homes[t] % G.W) - c0;
      let n = 0;
      for (let y = hr * k; y < hr * k + k; y++) for (let x = hc * k; x < hc * k + k; x++) if (a[(y * w + x) * 4 + 3] > 120) n++;
      if (n / (k * k) < 0.2) {
        G.hidden[t] = 0;
        el.classList.remove('nonum');
        el.querySelector('.ss-num').textContent = G.label[G.homes[t]];
        el.setAttribute('aria-label', `Tile ${G.label[G.homes[t]]}`);
      }
    });
  }

  // ======================= board =======================
  const rc = (i) => [(i / G.W) | 0, i % G.W];
  const occAt = () => { const o = new Int16Array(G.W * G.H).fill(-1); for (let t = 0; t < pos.length; t++) o[pos[t]] = t; for (const i of G.ice) o[i] = -2; return o; };

  function buildBoard() {
    boardEl.innerHTML = '';
    boardEl.classList.remove('done');
    tileEls = []; slotEls = new Map();
    const frame = document.createElement('div'); frame.className = 'ss-frame'; boardEl.append(frame);
    for (let i = 0; i < G.W * G.H; i++) {
      const ty = G.type[i];
      if (ty === E.NONE) continue;
      if (G.iceSet.has(i)) continue;
      const s = document.createElement('div');
      s.className = 'ss-slot' + (ty === E.PARK ? ' park' : ty === E.VOID ? ' void' : '');
      if (ty === E.PIC) s.textContent = G.label[i];
      if (ty === E.PARK) s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg>';
      if (ty === E.VOID) s.append(document.createElement('i'));
      boardEl.append(s); slotEls.set(i, s);
    }
    const mk = (t, home, ice) => {
      const el = document.createElement('div');
      el.className = 'ss-tile' + (ice ? ' ice' : '');
      const num = document.createElement('span'); num.className = 'ss-num';
      const hidden = !ice && G.hidden[t];
      num.textContent = hidden ? '?' : G.label[home];
      if (hidden) el.classList.add('nonum');
      el.append(num);
      if (!ice && G.axis[t] !== -1) {
        el.dataset.axis = G.axis[t] === 0 ? 'h' : 'v';
        el.insertAdjacentHTML('beforeend', '<div class="ss-rail"><svg viewBox="0 0 48 24"><path d="M3 12h42" stroke="rgba(40,20,60,.55)" stroke-width="9" stroke-linecap="round"/><path d="M4 12l9-8v16zM44 12l-9-8v16z" fill="#fff" stroke="rgba(40,20,60,.7)" stroke-width="2" stroke-linejoin="round"/><path d="M12 12h24" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg></div>');
      }
      el.dataset.home = home;
      if (!ice) {
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', hidden ? 'Tile without a number' : `Tile ${G.label[home]}`);
        el.addEventListener('pointerdown', (e) => onDown(e, t));
        el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(t, 0, 0); } });
      } else {
        el.setAttribute('aria-label', `Frozen tile ${G.label[home]}`);
        el.addEventListener('pointerdown', () => { if (phase === 'play') { SFX.ice(); nudge(el); } });
      }
      boardEl.append(el);
      return el;
    };
    for (let t = 0; t < G.homes.length; t++) tileEls.push(mk(t, G.homes[t], false));
    G.iceEls = G.ice.map((i) => mk(-1, i, true));
    revealEl = document.createElement('div'); revealEl.className = 'ss-reveal'; boardEl.append(revealEl);
    layout();
    paintTiles();
  }

  function layout() {
    if (!G) return;
    const st = GS.stage(), padX = 22, padY = 26;
    S = Math.floor(Math.min((st.w - padX * 2) / G.W, (st.h - padY * 2) / G.H, 168));
    S = Math.max(30, S);
    GAP = boardEl.classList.contains('done') ? 0 : Math.max(2, Math.round(S * 0.035));
    boardEl.style.width = G.W * S + 'px'; boardEl.style.height = G.H * S + 'px';
    boardEl.style.setProperty('--S', S + 'px');
    const { r0, c0, R, C } = G.pic, fp = Math.round(S * 0.09) + 4;
    const frame = boardEl.querySelector('.ss-frame');
    Object.assign(frame.style, { left: c0 * S - fp + 'px', top: r0 * S - fp + 'px', width: C * S + fp * 2 + 'px', height: R * S + fp * 2 + 'px' });
    for (const [i, el] of slotEls) {
      const [r, c] = rc(i), g = Math.max(2, Math.round(S * 0.035));
      Object.assign(el.style, { left: c * S + g + 'px', top: r * S + g + 'px', width: S - 2 * g + 'px', height: S - 2 * g + 'px' });
    }
    Object.assign(revealEl.style, { left: c0 * S + 'px', top: r0 * S + 'px', width: C * S + 'px', height: R * S + 'px' });
    placeAll();
    paintTiles();
    fitFx();
    if (handEl) placeHand();
  }

  function cellXY(i) { const [r, c] = rc(i); return [c * S + GAP, r * S + GAP]; }
  function place(el, i, dx = 0, dy = 0) {
    const [x, y] = cellXY(i);
    el.style.width = el.style.height = S - 2 * GAP + 'px';
    el.style.transform = `translate(${x + dx}px, ${y + dy}px)`;
  }
  function placeAll() {
    tileEls.forEach((el, t) => place(el, pos[t]));
    (G.iceEls || []).forEach((el, k) => place(el, G.ice[k]));
    markHome();
  }
  function paintTiles() {
    if (!G || !picURL) return;
    const { r0, c0, R, C } = G.pic;
    const paint = (el, home) => {
      const [hr, hc] = rc(home);
      el.style.backgroundImage = `url(${picURL})`;
      el.style.backgroundSize = `${C * S}px ${R * S}px`;
      el.style.backgroundPosition = `${-((hc - c0) * S + GAP)}px ${-((hr - r0) * S + GAP)}px`;
    };
    tileEls.forEach((el, t) => paint(el, G.homes[t]));
    (G.iceEls || []).forEach((el, k) => paint(el, G.ice[k]));
    for (const [i, el] of slotEls) {
      if (G.type[i] !== E.VOID) continue;
      const [r, c] = rc(i), g = Math.max(2, Math.round(S * 0.035)), im = el.firstChild;
      im.style.backgroundImage = `url(${picURL})`;
      im.style.backgroundSize = `${C * S}px ${R * S}px`;
      im.style.backgroundPosition = `${-((c - c0) * S + g)}px ${-((r - r0) * S + g)}px`;
    }
    revealEl.style.backgroundImage = `url(${picURL})`;
  }
  function markHome() {
    tileEls.forEach((el, t) => el.classList.toggle('home', pos[t] === G.homes[t]));
    const can = new Set(E.moves(G, pos).map((m) => m[0]));
    tileEls.forEach((el, t) => el.classList.toggle('can', can.has(t)));
  }
  function nudge(el) { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); }

  // ======================= moves =======================
  // [dr, dc, axis]: axis 0 is sideways, 1 is up/down
  const DIRS = () => [[0, 1, 0], [0, -1, 0], [1, 0, 1], [-1, 0, 1]];
  function stepCell(i, dr, dc) {
    const [r, c] = rc(i), nr = r + dr, nc = c + dc;
    if (nr < 0 || nc < 0 || nr >= G.H || nc >= G.W) return -1;
    const j = nr * G.W + nc;
    return G.open(j) ? j : -1;
  }
  const axisOk = (t, ax) => G.axis[t] === -1 || G.axis[t] === ax;

  /** Single moves of tile t: [{to, dr, dc}]. */
  function singleMoves(t) {
    const occ = occAt(), out = [];
    for (const [dr, dc, ax] of DIRS()) {
      if (!axisOk(t, ax)) continue;
      const j = stepCell(pos[t], dr, dc);
      if (j >= 0 && occ[j] === -1) out.push({ list: [[t, j]], dr, dc });
    }
    return out;
  }
  /** Pushes along a line: tapping a tile slides it and the tiles in front of it into the first empty slot. */
  function pushMoves(t) {
    const occ = occAt(), out = [];
    for (const [dr, dc, ax] of DIRS()) {
      const chain = [t];
      let cur = pos[t], ok = axisOk(t, ax);
      while (ok) {
        const j = stepCell(cur, dr, dc);
        if (j < 0) { ok = false; break; }
        if (occ[j] === -1) break;
        if (occ[j] < 0 || !axisOk(occ[j], ax)) { ok = false; break; }
        chain.push(occ[j]); cur = j;
      }
      if (!ok || chain.length < 2) continue;
      const list = [];
      for (let k = chain.length - 1; k >= 0; k--) { const u = chain[k]; list.push([u, stepCell(pos[u], dr, dc)]); }
      out.push({ list, dr, dc });
    }
    return out;
  }

  function apply(list, record = true) {
    const before = list.map(([t]) => [t, pos[t]]);
    let homed = 0;
    for (const [t, to] of list) {
      pos[t] = to;
      place(tileEls[t], to);
      if (to === G.homes[t]) homed++;
    }
    if (record) { hist.push(before); moves += list.length; }
    setMoves();
    markHome();
    return homed;
  }
  function act(list) {
    if (phase !== 'play') return;
    clearHint(); hideHand(); hideBanner(true);
    if (!timerOn) { timerOn = true; t0 = performance.now() - elapsed; }
    const homed = apply(list);
    SFX.slide(list.length);
    if (homed) {
      const n = tileEls.filter((el, t) => pos[t] === G.homes[t]).length;
      later(90, () => SFX.home(n));
      for (const [t, to] of list) if (to === G.homes[t]) sparkle(t);
    }
    $('bUndo').disabled = false;
    if (E.solved(G, pos)) win();
  }

  function tap(t, ox, oy) {
    if (phase !== 'play') return;
    let opts = singleMoves(t);
    if (!opts.length) opts = pushMoves(t);
    if (!opts.length) { SFX.bonk(); nudge(tileEls[t]); return; }
    let pick = opts[0];
    if (opts.length > 1) {
      const len = Math.hypot(ox, oy);
      if (len > S * 0.12) {
        let bd = -Infinity;
        for (const o of opts) { const d = (o.dc * ox + o.dr * oy) / len; if (d > bd) { bd = d; pick = o; } }
      } else {
        // no clear direction: prefer the hinted move, then the one that brings the tile nearer home
        const dist = (i) => { const [a, b] = rc(i), [c, d] = rc(G.homes[t]); return Math.abs(a - c) + Math.abs(b - d); };
        let bd = Infinity;
        for (const o of opts) {
          const last = o.list[o.list.length - 1];
          const d = (hintMove && hintMove[0] === t && hintMove[1] === last[1] ? -99 : 0) + dist(last[1]) * 10 + o.list.length;
          if (d < bd) { bd = d; pick = o; }
        }
      }
    }
    act(pick.list);
  }

  // drag: the tile follows the finger along a free direction, then commits or springs back
  function onDown(e, t) {
    if (phase !== 'play' || drag) return;
    e.preventDefault();
    audio();
    const el = tileEls[t];
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    const r = el.getBoundingClientRect();
    drag = { t, el, id: e.pointerId, x0: e.clientX, y0: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2, moved: false, dir: null };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    const horiz = Math.abs(dx) >= Math.abs(dy);
    const dr = horiz ? 0 : Math.sign(dy), dc = horiz ? Math.sign(dx) : 0;
    const m = singleMoves(drag.t).find((o) => o.dr === dr && o.dc === dc) || pushMoves(drag.t).find((o) => o.dr === dr && o.dc === dc);
    drag.dir = m || null;
    drag.el.classList.add('drag');
    const d = horiz ? dx : dy;
    const amt = m ? clamp(Math.abs(d), 0, S) * Math.sign(d) : clamp(d * 0.12, -7, 7);
    const ox = horiz ? amt : 0, oy = horiz ? 0 : amt;
    place(drag.el, pos[drag.t], ox, oy);
    drag.amt = Math.abs(amt);
    // a pushed line follows along
    if (m && m.list.length > 1) for (const [u] of m.list) if (u !== drag.t) { tileEls[u].classList.add('drag'); place(tileEls[u], pos[u], ox, oy); }
    drag.follow = m && m.list.length > 1 ? m.list.map(([u]) => u) : null;
  }
  function endDrag() {
    if (!drag) return;
    drag.el.removeEventListener('pointermove', onMove);
    drag.el.removeEventListener('pointerup', onUp);
    drag.el.removeEventListener('pointercancel', onCancel);
    drag.el.classList.remove('drag');
    if (drag.follow) for (const u of drag.follow) tileEls[u].classList.remove('drag');
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    endDrag(); drag = null;
    if (!d.moved) { tap(d.t, e.clientX - d.cx, e.clientY - d.cy); return; }
    if (d.dir && d.amt > S * 0.28) act(d.dir.list);
    else {
      place(d.el, pos[d.t]);
      if (d.follow) for (const u of d.follow) place(tileEls[u], pos[u]);
      if (!d.dir) { SFX.bonk(); }
    }
  }
  function onCancel() { if (!drag) return; const d = drag; endDrag(); drag = null; place(d.el, pos[d.t]); if (d.follow) for (const u of d.follow) place(tileEls[u], pos[u]); }

  function undo() {
    if (phase !== 'play' || !hist.length) return;
    clearHint();
    const before = hist.pop();
    for (const [t, p] of before) { pos[t] = p; place(tileEls[t], p); }
    moves = Math.max(0, moves - before.length);
    setMoves(); markHome();
    SFX.undo();
    $('bUndo').disabled = !hist.length;
  }

  // ======================= hints =======================
  function clearHint() {
    hintMove = null;
    boardEl.querySelectorAll('.hint').forEach((el) => el.classList.remove('hint'));
    boardEl.querySelectorAll('.target').forEach((el) => el.classList.remove('target'));
  }
  function hint() {
    if (phase !== 'play') return;
    if (hintMove) return;
    if (prog.hints <= 0) {
      banner('bulb', 'Out of hints', 'Finish a level with three stars to earn another one.');
      SFX.bonk(); return;
    }
    const btn = $('bHint');
    btn.disabled = true;
    setTimeout(() => {
      const r = E.route(G, pos, 25000);
      btn.disabled = false;
      if (!r || !r.length) return;
      prog.hints--; save(); setHints();
      GS.hint();
      showHint(r[0]);
      SFX.hint();
    }, 30);
  }
  function showHint(m) {
    clearHint();
    hintMove = m;
    tileEls[m[0]].classList.add('hint');
    const s = slotEls.get(m[1]);
    if (s) s.classList.add('target');
  }
  function setHints() { $('hintN').textContent = prog.hints; }

  // tutorial hand over a tile, nudging toward its next slot
  function showHand(m) {
    hideHand();
    handEl = document.createElement('div'); handEl.className = 'ss-hand';
    handEl.dataset.t = m[0]; handEl.dataset.to = m[1];
    boardEl.append(handEl);
    placeHand();
  }
  function placeHand() {
    const t = +handEl.dataset.t, to = +handEl.dataset.to;
    const [r, c] = rc(pos[t]), [r2, c2] = rc(to);
    handEl.style.left = c * S + S * 0.45 + 'px'; handEl.style.top = r * S + S * 0.45 + 'px';
    handEl.style.setProperty('--hx', (c2 - c) * S * 0.35 + 'px'); handEl.style.setProperty('--hy', (r2 - r) * S * 0.35 + 'px');
  }
  function hideHand() { if (handEl) { handEl.remove(); handEl = null; } }

  // ======================= banner =======================
  const ICONS = {
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
    tap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 13V5a2 2 0 0 1 4 0v6l4.5 1a2.5 2.5 0 0 1 2 2.8L19 20a3 3 0 0 1-3 2.5h-4a3 3 0 0 1-2.4-1.2L5 15.5a1.8 1.8 0 0 1 2.7-2.3z"/></svg>',
    shape: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg>',
    park: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4" stroke-dasharray="3 3"/><path d="M12 8v8M8 12h8"/></svg>',
    ice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/></svg>',
    rail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/></svg>',
    hidden: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.5"/><rect x="3" y="3" width="18" height="18" rx="5"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
  };
  let bannerT = 0, bannerSticky = false;
  function banner(icon, title, text, ms = 5200, sticky = false) {
    const b = $('banner');
    b.innerHTML = `<span class="ic">${ICONS[icon] || ''}</span><span><b></b><span></span></span>`;
    b.querySelector('b').textContent = title;
    b.querySelector('span > span').textContent = text;
    b.hidden = false;
    bannerSticky = sticky;
    clearTimeout(bannerT);
    bannerT = setTimeout(() => { b.hidden = true; }, ms);
  }
  function hideBanner(fromMove) { if (fromMove && bannerSticky) return; clearTimeout(bannerT); $('banner').hidden = true; }

  const TUTS = {
    tap: ['tap', 'Tap a tile to slide it', 'Each tile has a number. Slide it into the empty slot with the same number. You can also drag tiles.'],
    shape: ['shape', 'Shaped boards', 'Faded parts are not on the board. They fill in when the sticker is finished.'],
    park: ['park', 'Spare slots', 'The + slots sit outside the picture. Park tiles there to make room, then bring them back.'],
    ice: ['ice', 'Frozen tiles', 'Icy tiles are already home and never move. Slide the others around them.'],
    rail: ['rail', 'Rail tiles', 'A tile with arrows only slides along them: side to side, or up and down.'],
    hidden: ['hidden', 'Tiles without numbers', 'Match these by picture. Hold Peek (or the P key) to see the finished sticker.'],
  };

  // ======================= effects =======================
  let parts = [], fxOn = false, fxW = 0, fxH = 0, DPR = 1;
  function fitFx() {
    const r = stageEl.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    fxW = r.width; fxH = r.height;
    fx.width = Math.round(fxW * DPR); fx.height = Math.round(fxH * DPR);
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  function boardToStage(x, y) {
    const a = boardEl.getBoundingClientRect(), b = stageEl.getBoundingClientRect();
    return [a.left - b.left + x, a.top - b.top + y];
  }
  const CONF = ['#ff5fa2', '#ffc93c', '#39d0a0', '#5aa9ff', '#a77bff', '#ff8a3d'];
  function sparkle(t) {
    const [x, y] = cellXY(G.homes[t]), [sx, sy] = boardToStage(x + S / 2 - GAP, y + S / 2 - GAP);
    for (let k = 0; k < 10; k++) {
      const a = rnd(0, 6.28), v = rnd(1.2, 3.2);
      parts.push({ x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, g: 0.04, life: rnd(26, 40), age: 0, kind: 'star', size: rnd(3, 6), col: k & 1 ? '#fff6a8' : '#ffffff', rot: 0, vr: 0 });
    }
    runFx();
  }
  function confetti() {
    if (reduced) return;
    for (let k = 0; k < 140; k++) {
      const left = k & 1, x = left ? -10 : fxW + 10;
      const a = left ? rnd(-1.25, -0.55) : rnd(-2.6, -1.9), v = rnd(7, 14);
      parts.push({ x, y: fxH * rnd(0.55, 0.9), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.2, drag: 0.985, life: rnd(90, 150), age: 0, kind: k % 5 ? 'bit' : 'star',
        size: rnd(5, 10), col: CONF[k % CONF.length], rot: rnd(0, 6.28), vr: rnd(-0.25, 0.25) });
    }
    runFx();
  }
  function runFx() { if (!fxOn) { fxOn = true; requestAnimationFrame(fxFrame); } }
  function star(x, y, r) { fctx.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, d = k & 1 ? r * 0.45 : r; fctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); } fctx.closePath(); fctx.fill(); }
  function fxFrame() {
    fctx.clearRect(0, 0, fxW, fxH);
    parts = parts.filter((p) => p.age < p.life);
    for (const p of parts) {
      p.age++; p.vy += p.g; if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      const a = clamp(1 - (p.age - p.life * 0.7) / (p.life * 0.3), 0, 1);
      fctx.globalAlpha = a; fctx.fillStyle = p.col;
      if (p.kind === 'star') star(p.x, p.y, p.size);
      else { fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); fctx.restore(); }
    }
    fctx.globalAlpha = 1;
    if (parts.length) requestAnimationFrame(fxFrame); else { fxOn = false; fctx.clearRect(0, 0, fxW, fxH); }
  }
  function cheer(text) {
    const c = $('cheer');
    c.innerHTML = '';
    const s = document.createElement('span'); s.textContent = text; c.append(s);
  }

  // ======================= HUD =======================
  const fmt = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
  const goal3 = () => Math.round(L.par * 1.35) + 2;
  const goal2 = () => Math.round(L.par * 2.2) + 6;
  function setMoves() { $('moves').textContent = moves; GS.bump('moves'); $('goalChip').classList.toggle('over', moves > goal3()); }
  function tick() {
    if (timerOn && phase === 'play') { elapsed = performance.now() - t0; $('time').textContent = fmt(elapsed); }
  }

  // ======================= levels =======================
  function load(i, quiet = false) {
    clearTimers(); hideHand(); hideBanner(); clearHint();
    if (drag) { endDrag(); drag = null; }
    li = clamp(i, 0, TOTAL - 1);
    L = LV[li]; ch = chOf(li);
    G = E.parse(L);
    pos = Int16Array.from(L.start);
    hist = []; moves = 0; elapsed = 0; timerOn = false; phase = 'play';
    if (!quiet) { prog.last = li + 1; save(); GS.level(li + 1); }
    stageEl.dataset.ch = ch;
    GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL}`, title: L.name, tag: CH[ch].tag, tip: 'Slide each tile into the slot with its number to finish the sticker.' });
    GS.note();
    $('goal').textContent = goal3();
    $('time').textContent = '0:00';
    $('cheer').innerHTML = '';
    setMoves(); setHints();
    $('bUndo').disabled = true;
    if (picURL.startsWith('blob:')) URL.revokeObjectURL(picURL);
    picURL = '';
    buildBoard();
    buildPicture();
    if (quiet) return;
    // first sight of a chapter or a new idea
    const tut = L.tut && TUTS[L.tut];
    if (li % 10 === 0 && !L.tut) banner('book', `Chapter ${ch + 1}: ${CH[ch].name}`, `${CH[ch].tag} stickers ahead.`, 3800);
    if (tut) {
      GS.note(tut[1] + '.', tut[2]);
      if (!prog.seen[L.tut] || L.tut === 'tap') {
        later(450, () => banner(tut[0], (li % 10 === 0 ? `${CH[ch].name}: ` : '') + tut[1], tut[2], 9000, L.tut === 'tap'));
        prog.seen[L.tut] = 1; save();
      }
    }
    if (li === 0) {
      later(700, () => { if (phase === 'play' && !moves) { const r = E.route(G, pos, 5000); if (r && r.length) showHand(r[0]); } });
    }
  }

  function starsFor(m) { return m <= goal3() ? 3 : m <= goal2() ? 2 : 1; }

  function win() {
    phase = 'win';
    timerOn = false;
    elapsed = performance.now() - t0;
    const stars = starsFor(moves);
    const n = li + 1, prev = prog.stars[n] || 0, firstClear = !prev;
    prog.stars[n] = Math.max(prev, stars);
    prog.best[n] = Math.min(prog.best[n] || 1e9, moves);
    const wasUnlocked = prog.unlocked;
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    let bonus = false;
    if (stars === 3 && prev < 3) { prog.hints++; bonus = true; }
    save(); setHints();
    GS.win(stars, { moves, ms: Math.round(elapsed) });

    // close the gaps, fill in the missing pieces, then peel it off as a sticker
    later(180, () => { boardEl.classList.add('done'); GAP = 0; placeAll(); paintTiles(); });
    later(520, () => { revealEl.classList.add('on'); });
    later(760, () => { SFX.win(); confetti(); cheer(CHEERS[Math.floor(Math.random() * CHEERS.length)]); });
    later(1450, () => { revealEl.classList.add('sticker', 'shine'); SFX.peel(); });
    later(2500, () => showEnd(stars, firstClear, bonus, wasUnlocked));
  }

  function showEnd(stars, firstClear, bonus, wasUnlocked) {
    const n = li + 1;
    $('endKicker').textContent = `Level ${n} · ${CH[ch].name}`;
    const got = Object.keys(prog.stars).length, full = got >= TOTAL;
    $('endTitle').textContent = full && firstClear ? 'Sticker book complete!' : firstClear ? 'New sticker!' : 'Sticker get!';
    const pic = $('endPic');
    pic.innerHTML = '';
    const im = new Image(); im.alt = L.name; im.src = picURL; pic.append(im);
    const sw = $('endStars');
    sw.innerHTML = '';
    for (let k = 0; k < 3; k++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('viewBox', '0 0 24 24');
      s.innerHTML = '<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>';
      sw.append(s);
      if (k < stars) later(250 + k * 260, () => { s.classList.add('got'); SFX.star(k); });
    }
    $('endNote').textContent = `${moves} moves (3★ in ${goal3()}) · ${fmt(elapsed)} · ${got} of ${TOTAL} stickers collected`;
    const ex = $('endExtra');
    const msgs = [];
    if (bonus) msgs.push('+1 hint for three stars');
    if (n < TOTAL && n % 10 === 0 && wasUnlocked <= n) msgs.push(`New chapter: ${CH[chOf(n)].name}`);
    if (full && firstClear) msgs.push('Every sticker collected. Now go for three stars everywhere!');
    else if (n === TOTAL && !full) msgs.push(`That was the last level. ${TOTAL - got} stickers left to collect in your book.`);
    ex.textContent = msgs.join(' · ');
    ex.hidden = !msgs.length;
    $('bNext').textContent = n === TOTAL ? 'Sticker book' : 'Next level';
    $('endSheet').hidden = false;
    setTimeout(() => $('bNext').focus(), 50);
  }

  // ======================= sticker book =======================
  function openBook() {
    const wrap = $('levelGroups');
    wrap.innerHTML = '';
    for (let c = 0; c < CH.length; c++) {
      const sec = document.createElement('section'); sec.className = 'ss-ch';
      const got = LV.slice(c * 10, c * 10 + 10).filter((l) => prog.stars[l.n]).length;
      sec.innerHTML = `<h3><span>${c + 1}. ${CH[c].name}</span><small>${got}/10 · ${CH[c].tag}</small></h3>`;
      const grid = document.createElement('div'); grid.className = 'grid';
      for (let k = c * 10; k < Math.min(TOTAL, c * 10 + 10); k++) {
        const l = LV[k], n = k + 1, b = document.createElement('button');
        b.type = 'button';
        const st = prog.stars[n] || 0, open = isOpen(n);
        if (n === li + 1) b.classList.add('cur');
        if (!open) {
          b.classList.add('locked'); b.disabled = true;
          b.innerHTML = '<svg class="lock" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>';
          b.setAttribute('aria-label', `Level ${n}, locked`);
        } else if (st) {
          b.classList.add('got');
          const p = document.createElement('i'); p.className = 'pic';
          p.style.backgroundImage = `url(${artUrl(l.art)}), linear-gradient(${shade(BG[l.art], 0.4)}, ${BG[l.art]})`;
          p.style.backgroundSize = '88% 88%, cover'; p.style.backgroundRepeat = 'no-repeat'; p.style.backgroundPosition = 'center';
          b.append(p);
          b.insertAdjacentHTML('beforeend', `<span class="n">${n}</span><small>${'★'.repeat(st)}${'☆'.repeat(3 - st)}</small>`);
          b.setAttribute('aria-label', `Level ${n}, ${l.name}, ${st} stars`);
        } else {
          b.innerHTML = `<span class="n">${n}</span><small>☆☆☆</small>`;
          b.setAttribute('aria-label', `Level ${n}`);
        }
        b.addEventListener('click', () => { $('levelSheet').hidden = true; SFX.tap(); load(k); });
        grid.append(b);
      }
      sec.append(grid); wrap.append(sec);
    }
    const total = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('totalStars').textContent = `${Object.keys(prog.stars).length} of ${TOTAL} stickers · ${total} of ${TOTAL * 3} stars`;
    $('musicToggle').checked = prog.music;
    $('levelSheet').hidden = false;
    const cur = wrap.querySelector('.cur');
    if (cur) setTimeout(() => cur.scrollIntoView({ block: 'center' }), 30);
  }

  // ======================= controls =======================
  function setSound() {
    $('bSound').setAttribute('aria-pressed', prog.sound ? 'true' : 'false');
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
    $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
  }
  $('bSound').addEventListener('click', () => {
    prog.sound = !prog.sound; save(); setSound();
    try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
    if (prog.sound) SFX.tap();
  });
  $('bLevels').addEventListener('click', openBook);
  $('bClose').addEventListener('click', () => { $('levelSheet').hidden = true; });
  $('levelSheet').addEventListener('click', (e) => { if (e.target === $('levelSheet')) $('levelSheet').hidden = true; });
  $('musicToggle').addEventListener('change', (e) => { prog.music = e.target.checked; save(); });
  $('bUndo').addEventListener('click', undo);
  $('bRetry').addEventListener('click', () => { if (phase === 'play' && moves) { SFX.undo(); load(li); } else if (phase === 'play') nudge($('board')); });
  $('bHint').addEventListener('click', hint);
  $('bAgain').addEventListener('click', () => { $('endSheet').hidden = true; load(li); });
  $('bNext').addEventListener('click', () => {
    $('endSheet').hidden = true;
    if (li + 1 >= TOTAL) { openBook(); return; }
    load(li + 1);
  });
  // peek: hold to see the finished picture
  const peekOn = () => { if (phase !== 'play' || !revealEl) return; revealEl.classList.add('peek'); SFX.peek(); };
  const peekOff = () => { if (revealEl) revealEl.classList.remove('peek'); };
  const bp = $('bPeek');
  bp.addEventListener('pointerdown', (e) => { e.preventDefault(); audio(); peekOn(); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bp.addEventListener(ev, peekOff);
  bp.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); peekOn(); } });
  bp.addEventListener('keyup', peekOff);
  bp.addEventListener('contextmenu', (e) => e.preventDefault());

  addEventListener('keydown', (e) => {
    if (!$('levelSheet').hidden || !$('endSheet').hidden) {
      if (e.key === 'Escape') { $('levelSheet').hidden = true; }
      return;
    }
    if (e.target && e.target.closest && e.target.closest('button')) return;
    const k = e.key.toLowerCase();
    if ((k === 'z' && (e.ctrlKey || e.metaKey)) || k === 'u' || k === 'backspace') { e.preventDefault(); undo(); }
    else if (k === 'r') load(li);
    else if (k === 'h') hint();
    else if (k === 'p' && !e.repeat) peekOn();
  });
  addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'p') peekOff(); });

  // start card
  function startCard() {
    const logo = $('logo');
    logo.innerHTML = '';
    for (const a of [1, 12, 47]) { const im = new Image(); im.alt = ''; im.src = artUrl(a); im.style.background = `linear-gradient(${shade(BG[a], 0.4)}, ${BG[a]})`; logo.append(im); }
    const n = clamp(prog.last || 1, 1, TOTAL);
    const played = Object.keys(prog.stars).length;
    $('bGo').textContent = played ? `Continue · Level ${n}` : 'Play';
    $('startSub').textContent = played ? `${played} of ${TOTAL} stickers in your book.` : 'Slide the tiles. Finish the sticker. Fill your book.';
    $('startCard').hidden = false;
    $('bGo').onclick = () => { audio(); SFX.tap(); $('startCard').hidden = true; load(n - 1); };
  }

  function frame(now) {
    tick();
    music(now);
    requestAnimationFrame(frame);
  }

  setSound(); setHints();
  GS.onResize(() => layout());
  document.addEventListener('visibilitychange', () => { if (document.hidden && timerOn) { elapsed = performance.now() - t0; } else if (timerOn) { t0 = performance.now() - elapsed; } });
  // show the board behind the start card
  load(clamp((prog.last || 1) - 1, 0, TOTAL - 1), true);
  phase = 'idle';
  startCard();
  requestAnimationFrame(frame);
})();
