(() => {
  const E = window.SnapEngine, LV = window.SNAP_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const cv = $('board'), ctx = cv.getContext('2d'), bg = $('bgfx'), bctx = bg.getContext('2d'), stageEl = $('stage'), trayEl = $('tray');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeBack = (t) => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const NS = 'http://www.w3.org/2000/svg';

  // block colours: [top, side, highlight]
  const PAL = [
    ['#ffd23f', '#d69a00', '#fff1a8'], ['#38d9c0', '#169e8a', '#b6f6ea'], ['#9b7bff', '#6343d6', '#d9ccff'],
    ['#ff7aa8', '#d0457a', '#ffd0e0'], ['#7ddc5a', '#43a332', '#d4f7c4'], ['#ff9f43', '#d86b12', '#ffd9b0'],
    ['#4fb0ff', '#2276d1', '#c6e5ff'], ['#ff6b6b', '#cc3b3b', '#ffc9c9'],
  ];
  const THEMES = {
    farm: { name: 'Sunny Farm', items: ['🐄', '🐖', '🐥', '🐑'], cols: [6, 1, 3, 4], notes: [0, 2, 4, 7, 9] },
    fruit: { name: 'Fruit Stand', items: ['🍉', '🍓', '🍍', '🍒'], cols: [6, 1, 3, 0], notes: [0, 2, 4, 7, 9] },
    food: { name: 'Snack Shack', items: ['🍔', '🍟', '🍕', '🌭'], cols: [6, 1, 3, 4], notes: [0, 2, 4, 7, 9] },
    sweets: { name: 'Candy Lane', items: ['🧁', '🍦', '🍭', '🍩'], cols: [6, 1, 4, 0], notes: [0, 2, 4, 7, 9] },
    ocean: { name: 'Ocean Deep', items: ['🐙', '🐋', '🐠', '🦀'], cols: [0, 5, 6, 1], notes: [0, 2, 5, 7, 9] },
    camp: { name: 'Campsite', items: ['⛺', '🔥', '🧭', '🎒'], cols: [6, 1, 3, 0], notes: [0, 2, 4, 7, 9] },
    jungle: { name: 'Wild Jungle', items: ['🦁', '🐒', '🦜', '🐢'], cols: [6, 1, 0, 3], notes: [0, 3, 5, 7, 10] },
    space: { name: 'Deep Space', items: ['🪐', '🚀', '🧑‍🚀', '🛸'], cols: [6, 1, 5, 0], notes: [0, 2, 4, 7, 11] },
    music: { name: 'Music Hall', items: ['🎸', '🥁', '🎺', '🎧'], cols: [1, 6, 3, 0], notes: [0, 2, 4, 7, 9] },
    magic: { name: 'Magic Realm', items: ['🐉', '🦄', '🔮', '🧙'], cols: [3, 6, 0, 5], notes: [0, 3, 5, 7, 10] },
  };
  // purple is kept for blocks with no picture piece at all (the tray's colour), so no picture uses it; (a blank cell next to a picture takes that picture's colour)
  const BLANK = ['#8a7cf0', '#5a4cc4', '#c4bcff'];
  const CHEERS = ['Snap!', 'Nice fit!', 'Picture perfect!', 'Brilliant!', 'Snaptastic!'];
  function seeded(seed) { let s = seed % 2147483647 || 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }

  // ======================= art =======================
  const ART = new Map();
  const artUrl = (theme, k) => `/snapfit/art/${theme}-${k}.webp`;
  /** The picture for (theme, k): the generated art, or an emoji drawn on a canvas until it loads (or if it is missing). */
  function art(theme, k) {
    const id = theme + k;
    if (ART.has(id)) return ART.get(id);
    const fb = document.createElement('canvas'); fb.width = fb.height = 256;
    const g = fb.getContext('2d');
    g.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(THEMES[theme].items[k], 128, 140);
    const rec = { img: fb, url: '', ok: false };
    ART.set(id, rec);
    const im = new Image();
    im.onload = () => { rec.img = im; rec.url = im.src; rec.ok = true; refreshTray(); };
    im.src = artUrl(theme, k);
    rec.url = fb.toDataURL();
    return rec;
  }

  // ======================= progress =======================
  const KEY = 'snapfit-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };

  // ======================= audio =======================
  let ac = null, master = null, wet = null, noiseBuf = null, musicT = 0;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.75;
        const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7500;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
        master.connect(lp).connect(comp).connect(ac.destination);
        wet = ac.createGain(); wet.gain.value = 0.5;
        const dl = ac.createDelay(1), fb = ac.createGain(), dlp = ac.createBiquadFilter();
        dl.delayTime.value = 0.27; fb.gain.value = 0.33; dlp.type = 'lowpass'; dlp.frequency.value = 2400;
        wet.connect(dl); dl.connect(dlp).connect(fb).connect(dl); dlp.connect(master);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function nb(a) {
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    return noiseBuf;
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
  function noise(d = 0.1, g = 0.04, freq = 3000, when = 0, q = 1, freqTo, type = 'bandpass') {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nb(a); s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  }
  function bell(f, g = 0.05, when = 0, d = 1.1) {
    tone(f, d, 'sine', g, when, null, 0.5);
    tone(f * 2.76, d * 0.4, 'sine', g * 0.22, when);
    tone(f * 5.4, d * 0.15, 'sine', g * 0.08, when);
  }
  const scaleHz = (step, base = 523.25) => {
    const sc = (THEMES[L?.theme] || THEMES.farm).notes;
    const oct = Math.floor(step / sc.length), k = ((step % sc.length) + sc.length) % sc.length;
    return base * Math.pow(2, oct + sc[k] / 12);
  };
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  let stepN = 0;
  const SFX = {
    pick() { tone(520, 0.09, 'sine', 0.05, 0, 820); noise(0.04, 0.02, 2600, 0, 2); buzz(5); },
    step() { stepN++; tone(scaleHz(stepN % 5, 784), 0.05, 'triangle', 0.028); noise(0.03, 0.018, 1900, 0, 3); },
    drop() { tone(190, 0.14, 'sine', 0.09, 0, 90); noise(0.06, 0.035, 900, 0, 1.2, 300); buzz(9); },
    bump() { tone(150, 0.1, 'sine', 0.06, 0, 110); noise(0.05, 0.03, 500, 0, 1, null, 'lowpass'); },
    pinned() { tone(320, 0.09, 'square', 0.025, 0, 280); tone(180, 0.18, 'sine', 0.08, 0.01, 120); noise(0.07, 0.04, 3400, 0, 4); buzz(14); },
    frozen() { for (let k = 0; k < 3; k++) noise(0.04, 0.035, 5600 + k * 700, k * 0.025, 6); tone(2400, 0.1, 'sine', 0.02, 0, 3200); buzz(10); },
    thaw() { for (let k = 0; k < 6; k++) noise(0.06, 0.05, 4800 + k * 600, k * 0.03, 5); tone(2600, 0.25, 'sine', 0.03, 0, 4200); bell(scaleHz(9), 0.025, 0.1); },
    snap(k) {
      const base = k * 2;
      [0, 2, 4, 7].forEach((s, i) => bell(scaleHz(base + s), 0.05, i * 0.07, 1.2));
      tone(scaleHz(base) / 2, 0.5, 'triangle', 0.03, 0);
      noise(0.5, 0.02, 700, 0.05, 0.7, 4000);
      for (let i = 0; i < 6; i++) tone(rnd(2400, 4200), 0.05, 'sine', 0.01, 0.25 + i * 0.05);
      buzz([12, 30, 18]);
    },
    land(k) { tone(scaleHz(7 + k, 1046.5), 0.12, 'sine', 0.03, 0, scaleHz(9 + k, 1046.5)); },
    win() {
      [0, 2, 4, 5, 7, 9, 11].forEach((s, i) => bell(scaleHz(s), 0.05, i * 0.08, 1.4));
      [0, 4, 7].forEach((s) => tone(scaleHz(s) / 2, 1.6, 'triangle', 0.02, 0.6));
      for (let k = 0; k < 10; k++) tone(rnd(2600, 4400), 0.06, 'sine', 0.012, 0.6 + k * 0.06);
      buzz([20, 50, 30]);
    },
    fail() { [4, 2, 0].forEach((s, i) => tone(scaleHz(s, 392), 0.35, 'triangle', 0.045, i * 0.16)); },
    tick() { tone(1760, 0.04, 'square', 0.012); },
    hint() { [7, 9, 11].forEach((s, i) => bell(scaleHz(s), 0.03, i * 0.07, 0.6)); },
    undo() { tone(660, 0.14, 'sine', 0.035, 0, 380); },
    star(k) { bell(scaleHz(7 + k * 2), 0.045, 0, 0.8); },
    intro() { noise(0.45, 0.02, 400, 0, 0.6, 3200); for (let k = 0; k < 4; k++) tone(scaleHz(k * 2, 1046.5), 0.08, 'sine', 0.015, 0.15 + k * 0.05); },
  };
  function music(now) {
    if (!prog.sound || !ac || ac.state !== 'running' || document.hidden || phase !== 'play') return;
    if (now < musicT) return;
    musicT = now + rnd(2400, 4000);
    const step = [0, 1, 2, 3, 4, 5, 7][Math.floor(Math.random() * 7)] - 5;
    bell(scaleHz(step, 523.25), 0.014, 0, 2.2);
    if (Math.random() < 0.45) bell(scaleHz(step + 2, 523.25), 0.01, 0.45, 1.8);
  }

  // ======================= state =======================
  let li = 0, L, G, st, hist = [], phase = 'play', hintsLeft = 3, hint = null, solKeys = [];
  let SW = 300, SH = 300, DPR = 1, S = 60, BX = 0, BY = 0, TRAY = 60;
  let V = [], picCol = [], timers = [], lastT = 0, tLeft = 60, started = false, moreUsed = false, lastTick = -1;
  let drag = null, hover = -1;
  const ghosts = [], parts = [], amb = [];

  function later(ms, fn) { const t = setTimeout(fn, reduced ? Math.min(ms, 120) : ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  // ======================= layout =======================
  function layout() {
    const r = stageEl.getBoundingClientRect();
    SW = Math.max(100, r.width); SH = Math.max(100, r.height);
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    for (const c of [cv, bg]) { c.width = Math.round(SW * DPR); c.height = Math.round(SH * DPR); }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); bctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const slot = clamp(Math.round(Math.min(SW / (G.nPics * 1.35 + 0.6), SH * 0.1)), 34, 60);
    trayEl.style.setProperty('--slot', slot + 'px');
    TRAY = slot + 28;
    const availH = SH - TRAY - 14, availW = SW - 16;
    S = Math.floor(Math.min(availW / (G.W + 0.7), availH / (G.H + 0.8), 96));
    BX = (SW - G.W * S) / 2;
    BY = TRAY + (availH - G.H * S) / 2 + 4;
    seedAmbient();
  }

  // ======================= drawing =======================
  const cx = (c) => BX + c * S, cy = (r) => BY + r * S;
  function shapePath(cells, x, y, inset) {
    const p = new Path2D(), g = inset, rad = S * 0.17;
    const has = new Set(cells.map((k) => k[0] * 64 + k[1]));
    for (const k of cells) {
      const X = x + k[1] * S, Y = y + k[0] * S;
      p.roundRect(X + g, Y + g, S - 2 * g, S - 2 * g, rad);
      if (has.has(k[0] * 64 + k[1] + 1)) p.rect(X + S / 2, Y + g, S, S - 2 * g);
      if (has.has((k[0] + 1) * 64 + k[1])) p.rect(X + g, Y + S / 2, S - 2 * g, S);
      if (has.has(k[0] * 64 + k[1] + 1) && has.has((k[0] + 1) * 64 + k[1]) && has.has((k[0] + 1) * 64 + k[1] + 1)) p.rect(X + S / 2, Y + S / 2, S, S);
    }
    return p;
  }

  function drawBoard() {
    const pad = S * 0.22, rad = S * 0.32;
    const x0 = BX - pad, y0 = BY - pad, w = G.W * S + pad * 2, h = G.H * S + pad * 2;
    // frame
    ctx.save();
    ctx.shadowColor = 'rgba(10, 6, 40, 0.45)'; ctx.shadowBlur = S * 0.5; ctx.shadowOffsetY = S * 0.14;
    ctx.fillStyle = '#3b3285';
    ctx.beginPath(); ctx.roundRect(x0, y0 + S * 0.1, w, h, rad); ctx.fill();
    ctx.restore();
    const fr = ctx.createLinearGradient(0, y0, 0, y0 + h);
    fr.addColorStop(0, '#6a5fd0'); fr.addColorStop(1, '#4a3fa6');
    ctx.fillStyle = fr; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, rad); ctx.fill();
    // well
    ctx.fillStyle = '#2c2470';
    ctx.beginPath(); ctx.roundRect(BX - S * 0.06, BY - S * 0.06, G.W * S + S * 0.12, G.H * S + S * 0.12, S * 0.2); ctx.fill();
    // sockets
    for (let r = 0; r < G.H; r++) for (let c = 0; c < G.W; c++) {
      const X = cx(c), Y = cy(r);
      if (G.wall[r * G.W + c]) {
        const wg = ctx.createLinearGradient(0, Y, 0, Y + S);
        wg.addColorStop(0, '#6a5fd0'); wg.addColorStop(1, '#5246b4');
        ctx.fillStyle = wg; ctx.beginPath(); ctx.roundRect(X - 0.5, Y - 0.5, S + 1, S + 1, S * 0.12); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.beginPath(); ctx.arc(X + S / 2, Y + S / 2, S * 0.12, 0, 6.29); ctx.fill();
        continue;
      }
      ctx.fillStyle = (r + c) & 1 ? '#352c80' : '#3a3188';
      ctx.beginPath(); ctx.roundRect(X + S * 0.05, Y + S * 0.05, S * 0.9, S * 0.9, S * 0.14); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.beginPath(); ctx.roundRect(X + S * 0.05, Y + S * 0.05, S * 0.9, S * 0.12, [S * 0.14, S * 0.14, 0, 0]); ctx.fill();
    }
  }

  function drawPicSlice(rec, n, pr, pc, X, Y, size) {
    const im = rec.img, iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    ctx.drawImage(im, (pc * iw) / n, (pr * ih) / n, iw / n, ih / n, X, Y, size, size);
  }

  function drawBlock(bi, b, x, y, o) {
    const g = S * 0.045, depth = S * 0.1, lift = o.lift || 0, sc = o.scale || 1;
    ctx.save();
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    if (sc !== 1) {
      const bx = x + (Math.max(...b.cells.map((k) => k[1])) + 1) * S / 2, by = y + (Math.max(...b.cells.map((k) => k[0])) + 1) * S / 2;
      ctx.translate(bx, by); ctx.scale(sc, sc); ctx.translate(-bx, -by);
    }
    // shadow
    const sp = shapePath(b.cells, x + lift * 0.2, y + depth + lift * 0.9, g);
    ctx.fillStyle = `rgba(12, 6, 50, ${0.28 + lift * 0.02})`;
    if (lift > 0) { ctx.save(); ctx.filter = `blur(${Math.round(2 + lift * 0.6)}px)`; ctx.fill(sp); ctx.restore(); } else ctx.fill(sp);
    y -= lift;
    // side, top
    if (o.hint) {
      ctx.save();
      ctx.fillStyle = '#fff'; ctx.globalAlpha *= 0.55 + 0.45 * Math.sin(performance.now() / 160);
      ctx.fill(shapePath(b.cells, x, y, g - S * 0.07));
      ctx.fill(shapePath(b.cells, x, y + depth, g - S * 0.07));
      ctx.restore();
    }
    // every picture has one colour wherever its pieces are; a block with two pictures shows both, joined by a
    // white seam so it still reads as one block
    const groups = new Map();
    const own = b.cells.find((k) => k[2] >= 0);
    for (const k of b.cells) { const c = k[2] >= 0 ? picCol[k[2]] : own ? picCol[own[2]] : BLANK; if (!groups.has(c)) groups.set(c, []); groups.get(c).push(k); }
    const mixed = groups.size > 1;
    const top = shapePath(b.cells, x, y, g);
    if (mixed) { ctx.fillStyle = '#7a72b8'; ctx.fill(shapePath(b.cells, x, y + depth, g)); }
    for (const [c, cells] of groups) { ctx.fillStyle = c[1]; ctx.fill(shapePath(cells, x, y + depth, g)); }
    if (mixed) { ctx.fillStyle = '#ffffff'; ctx.fill(top); }
    // a light rim: the light colour, then the face a hair inside it (fills join cells without seams)
    for (const [c, cells] of groups) {
      ctx.fillStyle = c[2]; ctx.fill(shapePath(cells, x, y, g + (mixed ? S * 0.02 : 0)));
      ctx.fillStyle = c[0]; ctx.fill(shapePath(cells, x, y + S * 0.03, g + S * 0.025 + (mixed ? S * 0.02 : 0)));
    }
    ctx.save();
    ctx.clip(top);
    const hl = ctx.createLinearGradient(0, y, 0, y + S * 0.5);
    hl.addColorStop(0, 'rgba(255,255,255,0.45)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    for (const k of b.cells) {
      const X = x + k[1] * S, Y = y + k[0] * S;
      if (k[2] < 0) {
        // blank: a soft studded tile
        ctx.fillStyle = '#ffffff'; ctx.globalAlpha *= 0.35;
        ctx.beginPath(); ctx.roundRect(X + S * 0.22, Y + S * 0.2, S * 0.56, S * 0.56, S * 0.14); ctx.fill();
        ctx.globalAlpha /= 0.35;
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.ellipse(X + S * 0.38, Y + S * 0.33, S * 0.08, S * 0.045, -0.5, 0, 6.29); ctx.fill();
      }
    }
    ctx.fillStyle = hl;
    ctx.fillRect(x - S, y, (G.W + 2) * S, S * 0.5);
    // picture slices
    for (const k of b.cells) {
      if (k[2] < 0) continue;
      const pic = G.pics[k[2]];
      drawPicSlice(art(L.theme, pic.art), pic.n, k[3], k[4], x + k[1] * S, y + k[0] * S, S);
    }
    ctx.restore();
    // flags
    if (b.pin) drawBolts(b, x, y);
    if (b.axis) drawArrows(b, x, y, b.axis);
    if (b.ice && E.frozen(st, b)) drawIce(b, x, y, top);
    ctx.restore();
  }

  function midCell(b) {
    const mr = b.cells.reduce((s, k) => s + k[0], 0) / b.cells.length, mc = b.cells.reduce((s, k) => s + k[1], 0) / b.cells.length;
    let best = b.cells[0], bd = 1e9;
    for (const k of b.cells) { const d = (k[0] - mr) ** 2 + (k[1] - mc) ** 2; if (d < bd) { bd = d; best = k; } }
    return best;
  }
  function drawArrows(b, x, y, axis) {
    const k = midCell(b), X = x + k[1] * S + S / 2, Y = y + k[0] * S + S / 2;
    ctx.save();
    ctx.translate(X, Y);
    if (axis === 'v') ctx.rotate(Math.PI / 2);
    const a = S * 0.36, h = S * 0.13;
    const p = new Path2D();
    p.moveTo(-a, 0); p.lineTo(-a + h * 1.3, -h * 1.15); p.lineTo(-a + h * 1.3, -h * 0.42); p.lineTo(a - h * 1.3, -h * 0.42); p.lineTo(a - h * 1.3, -h * 1.15);
    p.lineTo(a, 0); p.lineTo(a - h * 1.3, h * 1.15); p.lineTo(a - h * 1.3, h * 0.42); p.lineTo(-a + h * 1.3, h * 0.42); p.lineTo(-a + h * 1.3, h * 1.15); p.closePath();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(30, 20, 80, 0.75)'; ctx.lineWidth = S * 0.07; ctx.stroke(p);
    ctx.fillStyle = '#fff'; ctx.fill(p);
    ctx.restore();
  }
  function drawBolts(b, x, y) {
    for (const k of b.cells) {
      for (const [dx, dy] of [[0.17, 0.17], [0.83, 0.17], [0.17, 0.83], [0.83, 0.83]]) {
        const X = x + (k[1] + dx) * S, Y = y + (k[0] + dy) * S, r = S * 0.065;
        const gr = ctx.createRadialGradient(X - r * 0.4, Y - r * 0.4, r * 0.1, X, Y, r);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8a8fa8');
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(X, Y + r * 0.35, r, 0, 6.29); ctx.fill();
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(X, Y, r, 0, 6.29); ctx.fill();
        ctx.strokeStyle = '#555a70'; ctx.lineWidth = r * 0.35;
        ctx.beginPath(); ctx.moveTo(X - r * 0.55, Y - r * 0.55); ctx.lineTo(X + r * 0.55, Y + r * 0.55); ctx.stroke();
      }
    }
    // a padlock badge
    const k = midCell(b), X = x + k[1] * S + S / 2, Y = y + k[0] * S + S / 2;
    if (b.cells.every((c) => c[2] < 0)) lockIcon(X, Y, S * 0.24);
  }
  function lockIcon(X, Y, s) {
    ctx.save();
    ctx.lineWidth = s * 0.28; ctx.strokeStyle = 'rgba(30,20,80,0.55)';
    ctx.beginPath(); ctx.arc(X, Y - s * 0.25, s * 0.42, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(30,20,80,0.55)';
    ctx.beginPath(); ctx.roundRect(X - s * 0.65, Y - s * 0.25, s * 1.3, s * 1, s * 0.2); ctx.fill();
    ctx.restore();
  }
  function drawIce(b, x, y, top) {
    const now = performance.now();
    ctx.save();
    ctx.clip(top);
    const g = ctx.createLinearGradient(x, y, x + S, y + S * 2);
    g.addColorStop(0, 'rgba(220, 245, 255, 0.82)'); g.addColorStop(1, 'rgba(150, 210, 255, 0.72)');
    ctx.fillStyle = g; ctx.fillRect(x - S, y - S, (G.W + 2) * S, (G.H + 2) * S);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = S * 0.035;
    for (const k of b.cells) {
      const X = x + k[1] * S, Y = y + k[0] * S;
      ctx.beginPath(); ctx.moveTo(X + S * 0.18, Y + S * 0.62); ctx.lineTo(X + S * 0.4, Y + S * 0.35); ctx.lineTo(X + S * 0.52, Y + S * 0.48); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X + S * 0.6, Y + S * 0.82); ctx.lineTo(X + S * 0.8, Y + S * 0.6); ctx.stroke();
    }
    // a glint sweeping across
    const t = ((now / 2600) % 1) * 4 - 1;
    const gl = ctx.createLinearGradient(x + t * S * 3, y, x + t * S * 3 + S, y + S);
    gl.addColorStop(0, 'rgba(255,255,255,0)'); gl.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = gl; ctx.fillRect(x - S, y - S, (G.W + 2) * S, (G.H + 2) * S);
    ctx.restore();
    // badge: pictures still needed
    const need = b.ice - E.bits(st.done);
    const k = midCell(b), X = x + k[1] * S + S * 0.5, Y = y + k[0] * S + S * 0.5, r = S * 0.2;
    ctx.fillStyle = '#0ea5e9'; ctx.strokeStyle = '#fff'; ctx.lineWidth = S * 0.05;
    ctx.beginPath(); ctx.arc(X, Y, r, 0, 6.29); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `700 ${Math.round(r * 1.25)}px Fredoka, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(need), X, Y + r * 0.06);
  }

  function drawHintGhost(now) {
    if (!hint || drag) return;
    const b = st.B[hint[0]];
    if (!b) return;
    const x = cx(hint[2]), y = cy(hint[1]);
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${0.5 + 0.2 * Math.sin(now / 160)})`;
    ctx.fill(shapePath(b.cells, x, y, S * 0.05));
    ctx.fillStyle = 'rgba(44,36,112,0.85)';
    ctx.fill(shapePath(b.cells, x, y, S * 0.1));
    ctx.restore();
    // a finger travelling from the block to its spot
    const k = midCell(b);
    const t = (now % 1600) / 1600, e = easeOut(clamp((t - 0.15) / 0.6, 0, 1));
    const fx0 = cx(b.c + k[1]) + S * 0.55, fy0 = cy(b.r + k[0]) + S * 0.6, fx1 = cx(hint[2] + k[1]) + S * 0.55, fy1 = cy(hint[1] + k[0]) + S * 0.6;
    const X = fx0 + (fx1 - fx0) * e, Y = fy0 + (fy1 - fy0) * e;
    ctx.save();
    ctx.globalAlpha = t > 0.85 ? (1 - t) / 0.15 : Math.min(1, t / 0.1);
    ctx.font = `${Math.round(S * 0.7)}px "Segoe UI Emoji","Apple Color Emoji",sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('👆', X - S * 0.18, Y);
    ctx.restore();
  }

  function drawGhosts(now) {
    for (let i = ghosts.length - 1; i >= 0; i--) {
      const gh = ghosts[i], t = (now - gh.t0) / 620;
      if (t >= 1) { ghosts.splice(i, 1); continue; }
      const pic = G.pics[gh.pic], rec = art(L.theme, pic.art);
      const x = cx(gh.c), y = cy(gh.r), size = pic.n * S;
      ctx.save();
      // glow
      const a = t < 0.2 ? t / 0.2 : 1 - (t - 0.2) / 0.8;
      ctx.globalAlpha = clamp(a, 0, 1);
      const sc = 1 + 0.14 * easeBack(clamp(t / 0.45, 0, 1)) - 0.1 * clamp((t - 0.6) / 0.4, 0, 1);
      const mx = x + size / 2, my = y + size / 2;
      const gl = ctx.createRadialGradient(mx, my, 0, mx, my, size * 0.8);
      gl.addColorStop(0, 'rgba(255,255,220,0.9)'); gl.addColorStop(1, 'rgba(255,255,220,0)');
      ctx.fillStyle = gl; ctx.fillRect(mx - size, my - size, size * 2, size * 2);
      ctx.translate(mx, my); ctx.scale(sc, sc); ctx.rotate(Math.sin(t * 9) * 0.04 * (1 - t));
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath(); ctx.roundRect(-size / 2, -size / 2, size, size, S * 0.22); ctx.fill();
      ctx.drawImage(rec.img, -size / 2 + S * 0.04, -size / 2 + S * 0.04, size - S * 0.08, size - S * 0.08);
      ctx.restore();
    }
  }

  // ======================= particles =======================
  function P(type, x, y, vx, vy, col, size, life, extra) { return Object.assign({ type, x, y, vx, vy, col, size, life, age: 0, rot: rnd(0, 6.28), vr: rnd(-6, 6) }, extra || {}); }
  function burst(x, y, n = 22) {
    if (reduced) return;
    const cols = ['#fff', '#fde047', '#f472b6', '#60a5fa', '#4ade80', '#c084fc'];
    for (let k = 0; k < n; k++) {
      const a = rnd(0, 6.28), sp = rnd(90, 330);
      parts.push(P(k % 3 ? 'dot' : 'star', x, y, Math.cos(a) * sp, Math.sin(a) * sp - 80, cols[k % cols.length], rnd(2.5, 6), rnd(0.5, 0.95)));
    }
    parts.push(P('ring', x, y, 0, 0, '#fff', S * 0.4, 0.5));
  }
  function dust(x, y, w) {
    if (reduced) return;
    for (let k = 0; k < 8; k++) parts.push(P('dot', x + rnd(0, w), y, rnd(-50, 50), rnd(-70, -10), 'rgba(255,255,255,0.8)', rnd(1.5, 3.2), rnd(0.25, 0.45)));
  }
  function shards(b) {
    if (reduced) return;
    for (const k of b.cells) for (let n = 0; n < 6; n++) {
      const x = cx(b.c + k[1]) + rnd(0, S), y = cy(b.r + k[0]) + rnd(0, S);
      parts.push(P('shard', x, y, rnd(-140, 140), rnd(-240, -60), n % 2 ? '#e0f6ff' : '#9fd8ff', rnd(4, 9), rnd(0.5, 0.9)));
    }
  }
  function confetti() {
    if (reduced) return;
    const cols = ['#f472b6', '#facc15', '#4ade80', '#60a5fa', '#c084fc', '#fb923c'];
    for (let k = 0; k < 110; k++) parts.push(P('conf', rnd(0, SW), rnd(-SH * 0.3, -10), rnd(-50, 50), rnd(80, 260), cols[k % cols.length], rnd(5, 9), rnd(2, 3.4)));
  }
  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.age += dt;
      if (p.age >= p.life) { parts.splice(i, 1); continue; }
      const t = p.age / p.life;
      if (p.type === 'conf') { p.vx += Math.sin(p.age * 5 + p.rot) * 6; p.vy = Math.min(p.vy + 40 * dt, 280); }
      else if (p.type !== 'ring') { p.vy += 520 * dt; p.vx *= 0.985; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      ctx.save();
      ctx.globalAlpha = p.type === 'conf' ? Math.min(1, (1 - t) * 3) : 1 - t;
      ctx.fillStyle = p.col; ctx.strokeStyle = p.col;
      ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.type === 'ring') { ctx.lineWidth = 3 * (1 - t); ctx.beginPath(); ctx.arc(0, 0, p.size + t * S * 1.4, 0, 6.29); ctx.stroke(); }
      else if (p.type === 'star') { star(0, 0, p.size * 1.4); ctx.fill(); }
      else if (p.type === 'shard') { ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * 0.6, p.size * 0.5); ctx.lineTo(-p.size * 0.5, p.size * 0.6); ctx.closePath(); ctx.fill(); }
      else if (p.type === 'conf') { ctx.scale(1, Math.cos(p.age * 9 + p.rot)); ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5); }
      else { ctx.beginPath(); ctx.arc(0, 0, p.size * (1 - t * 0.5), 0, 6.29); ctx.fill(); }
      ctx.restore();
    }
  }
  function star(x, y, r) {
    ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath();
  }

  // drifting theme icons behind the board
  function seedAmbient() {
    amb.length = 0;
    if (!L) return;
    const items = THEMES[L.theme].items, n = Math.round((SW * SH) / 16000);
    for (let k = 0; k < n; k++) amb.push({ x: rnd(0, SW), y: rnd(0, SH), s: rnd(16, 30), vy: rnd(-9, -4), vx: rnd(-3, 3), r: rnd(-0.4, 0.4), vr: rnd(-0.2, 0.2), e: items[k % items.length], a: rnd(0.08, 0.16) });
  }
  function drawAmbient(dt) {
    bctx.clearRect(0, 0, SW, SH);
    bctx.textAlign = 'center'; bctx.textBaseline = 'middle';
    for (const p of amb) {
      if (!reduced) { p.y += p.vy * dt; p.x += p.vx * dt; p.r += p.vr * dt; }
      if (p.y < -30) { p.y = SH + 30; p.x = rnd(0, SW); }
      bctx.save();
      bctx.globalAlpha = p.a; bctx.translate(p.x, p.y); bctx.rotate(p.r);
      bctx.font = `${p.s}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`;
      bctx.filter = 'grayscale(1) brightness(2.2)';
      bctx.fillText(p.e, 0, 0);
      bctx.restore();
    }
  }

  // ======================= tray & HUD =======================
  function buildTray() {
    trayEl.innerHTML = '';
    G.pics.forEach((p, i) => {
      const d = document.createElement('div');
      d.className = 'sf-slot'; d.style.animationDelay = `${0.1 + i * 0.08}s`;
      d.style.setProperty('--c1', picCol[i][0]); d.style.setProperty('--c2', picCol[i][1]);
      const im = document.createElement('img'); im.alt = ''; im.src = art(L.theme, p.art).url;
      d.append(im);
      if (st.done & (1 << i)) d.classList.add('done');
      trayEl.append(d);
    });
  }
  function refreshTray() {
    if (!G) return;
    [...trayEl.children].forEach((d, i) => { const im = d.querySelector('img'); const u = art(L.theme, G.pics[i].art).url; if (im && im.src !== u) im.src = u; });
  }
  const fmt = (s) => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  let shownSec = -1;
  function drawHud() {
    $('moves').textContent = st.moves;
    const sec = Math.ceil(tLeft);
    if (sec !== shownSec) { shownSec = sec; $('time').textContent = fmt(tLeft); }
    $('timeChip').classList.toggle('low', started && tLeft <= 10 && phase === 'play');
    $('timeChip').classList.toggle('frozen', !started);
    $('hintN').textContent = hintsLeft; $('hintN').dataset.n = hintsLeft;
    $('bUndo').disabled = !hist.length || phase !== 'play';
  }

  let bannerT = 0;
  function banner(text, ms = 1400) {
    const b = $('banner'); b.textContent = text; b.hidden = true; void b.offsetWidth; b.hidden = false;
    clearTimeout(bannerT); bannerT = setTimeout(() => { b.hidden = true; }, ms);
  }

  // ======================= play =======================
  function syncVis(prevV, prevB) {
    // carry visuals over by block id (a split block keeps its parent's look)
    // (cells keep their array identity through a move and a split, so a part finds its parent by any cell)
    V = st.B.map((b) => {
      const k = prevB ? prevB.findIndex((x) => x.cells.includes(b.cells[0])) : -1;
      const v = k >= 0 ? Object.assign({}, prevV[k]) : { x: b.c, y: b.r, lift: 0 };
      v.x = v.x ?? b.c; v.y = v.y ?? b.r;
      return v;
    });
  }

  function loadLevel(n) {
    clearTimers();
    li = clamp(n, 0, TOTAL - 1);
    GS.level(li + 1);
    L = LV[li]; G = E.parse(L); st = E.init(G, L);
    hist = []; phase = 'play'; hintsLeft = 3; hint = null; drag = null; parts.length = 0; ghosts.length = 0;
    tLeft = L.time; started = false; moreUsed = false; lastTick = -1; shownSec = -1;
    prog.last = li + 1; save();
    stageEl.dataset.theme = L.theme;
    // one colour per picture (picked per artwork to stand out from it), shared by its pieces and its tray slot
    picCol = G.pics.map((p) => PAL[THEMES[L.theme].cols[p.art]]);
    // states along the stored solution, for instant hints
    solKeys = [];
    let s = st;
    for (const mv of L.sol) { solKeys.push(E.key(s)); s = E.move(G, s, mv[0], mv[1], mv[2]).st; }
    const diff = GS.diff(li, TOTAL);
    GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL} · ${THEMES[L.theme].name}`, title: L.name, tag: diff });
    if (L.tip) GS.note('Tip:', L.tip); else GS.note();
    ['endSheet', 'failSheet', 'levelSheet'].forEach((id) => { $(id).hidden = true; });
    $('banner').hidden = true;
    G.pics.forEach((p) => art(L.theme, p.art));
    layout();
    syncVis();
    const now = performance.now();
    if (!reduced) V.forEach((v, i) => { v.intro = now + 80 + (st.B[i].r * 0.6 + st.B[i].c * 0.35) * 55; });
    buildTray();
    drawHud();
    SFX.intro();
    if (li === 0) later(1400, () => { if (!hist.length && phase === 'play' && !drag) showHint(true); });
  }

  function blockAt(px, py) {
    const c = Math.floor((px - BX) / S), r = Math.floor((py - BY) / S);
    if (r < 0 || c < 0 || r >= G.H || c >= G.W) return -1;
    return E.occ(G, st)[r * G.W + c];
  }

  function pointer(e) {
    const r = cv.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (SW / r.width), y: (e.clientY - r.top) * (SH / r.height) };
  }

  cv.addEventListener('pointerdown', (e) => {
    if (e.button > 0 || phase !== 'play' || drag) return;
    audio();
    const p = pointer(e), bi = blockAt(p.x, p.y);
    if (bi < 0) return;
    const b = st.B[bi], now = performance.now();
    if (b.pin) { V[bi].shake = now; SFX.pinned(); return; }
    if (E.frozen(st, b)) { V[bi].shake = now; SFX.frozen(); banner(`Frozen! Snap ${b.ice - E.bits(st.done)} more picture${b.ice - E.bits(st.done) === 1 ? '' : 's'} to thaw it.`, 1700); return; }
    started = true;
    drag = { bi, x0: p.x, y0: p.y, r0: b.r, c0: b.c, r: b.r, c: b.c, o: E.occ(G, st), fr: 0, fc: 0, bumped: 0 };
    cv.setPointerCapture(e.pointerId);
    cv.classList.add('grab');
    SFX.pick();
  });
  cv.addEventListener('pointermove', (e) => {
    const p = pointer(e);
    if (!drag) {
      if (phase === 'play' && e.pointerType === 'mouse') {
        const bi = blockAt(p.x, p.y);
        const can = bi >= 0 && E.movable(st, st.B[bi]);
        if (can !== (hover >= 0)) cv.classList.toggle('over', can);
        hover = can ? bi : -1;
      }
      return;
    }
    const b = st.B[drag.bi];
    let tr = drag.r0 + (p.y - drag.y0) / S, tc = drag.c0 + (p.x - drag.x0) / S;
    if (b.axis === 'h') tr = drag.r;
    if (b.axis === 'v') tc = drag.c;
    const fits = (r, c) => E.fits(G, drag.o, b, drag.bi, r, c);
    for (let guard = 0; guard < 60; guard++) {
      const dr = tr - drag.r, dc = tc - drag.c;
      const order = Math.abs(dr) >= Math.abs(dc) ? ['r', 'c'] : ['c', 'r'];
      let moved = false;
      for (const ax of order) {
        const d = ax === 'r' ? dr : dc;
        if (Math.abs(d) < 0.5) continue;
        const s = Math.sign(d), nr = drag.r + (ax === 'r' ? s : 0), nc = drag.c + (ax === 'c' ? s : 0);
        if (fits(nr, nc)) { drag.r = nr; drag.c = nc; moved = true; SFX.step(); break; }
      }
      if (!moved) break;
    }
    // a little give toward the pointer, a firm stop against a wall
    const fr = tr - drag.r, fc = tc - drag.c;
    const give = (f, ok) => (ok ? clamp(f, -0.45, 0.45) : clamp(f, -0.07, 0.07));
    drag.fr = give(fr, fr === 0 || fits(drag.r + Math.sign(fr), drag.c));
    drag.fc = give(fc, fc === 0 || fits(drag.r, drag.c + Math.sign(fc)));
    const hard = (Math.abs(fr) > 0.6 && !fits(drag.r + Math.sign(fr), drag.c)) || (Math.abs(fc) > 0.6 && !fits(drag.r, drag.c + Math.sign(fc)));
    const now = performance.now();
    if (hard && now - drag.bumped > 450) { drag.bumped = now; SFX.bump(); }
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    cv.classList.remove('grab');
    const v = V[d.bi];
    if (d.r === d.r0 && d.c === d.c0) { v.squash = performance.now(); return; }
    commit(d.bi, d.r, d.c);
  };
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);
  cv.addEventListener('lostpointercapture', endDrag);

  function commit(bi, r, c) {
    const now = performance.now();
    hist.push({ st, hintsLeft, V: V.map((v) => Object.assign({}, v)) });
    const pre = E.clone(st); pre.B[bi] = Object.assign({}, pre.B[bi], { r, c });
    const prevB = st.B, prevV = V, before = E.bits(st.done);
    const res = E.move(G, st, bi, r, c);
    st = res.st;
    hint = null;
    V[bi].squash = now;
    SFX.drop();
    dust(cx(c), cy(r + Math.max(...prevB[bi].cells.map((k) => k[0])) + 1) - 4, S * (Math.max(...prevB[bi].cells.map((k) => k[1])) + 1));
    if (res.snapped) {
      syncVis(prevV, prevB);
      let k = 0;
      for (let p = 0; p < G.nPics; p++) {
        if (!(res.snapped & (1 << p))) continue;
        // where the picture sits
        let r0 = 0, c0 = 0;
        for (const b of pre.B) for (const x of b.cells) if (x[2] === p) { r0 = b.r + x[0] - x[3]; c0 = b.c + x[1] - x[4]; }
        celebrate(p, r0, c0, k++);
      }
      // ice that thawed
      const after = E.bits(st.done);
      st.B.forEach((b) => { if (b.ice > before && b.ice <= after) later(500, () => { const i = st.B.findIndex((x) => x.cells === b.cells); const cur = st.B[i] || b; shards(cur); SFX.thaw(); if (V[i]) V[i].squash = performance.now(); }); });
      if (k >= 2) later(300, () => banner(`Double snap!`));
      else later(250, () => banner(CHEERS[Math.min(CHEERS.length - 1, E.bits(st.done) - 1)], 1100));
    }
    drawHud();
    if (E.won(G, st)) later(1250, win);
  }

  function celebrate(p, r0, c0, k) {
    const now = performance.now(), pic = G.pics[p];
    ghosts.push({ pic: p, r: r0, c: c0, t0: now + k * 120 });
    later(k * 120, () => SFX.snap(E.bits(st.done) + k));
    later(140 + k * 120, () => burst(cx(c0) + (pic.n * S) / 2, cy(r0) + (pic.n * S) / 2, 26));
    later(420 + k * 120, () => fly(p, r0, c0, k));
  }
  function fly(p, r0, c0, k) {
    const slot = trayEl.children[p];
    if (!slot) return;
    const pic = G.pics[p], rec = art(L.theme, pic.art);
    const cr = cv.getBoundingClientRect(), sx = cr.width / SW;
    const from = { x: cr.left + cx(c0) * sx, y: cr.top + cy(r0) * sx, w: pic.n * S * sx };
    const tr = slot.getBoundingClientRect();
    const to = { x: tr.left + tr.width * 0.08, y: tr.top + tr.height * 0.08, w: tr.width * 0.84 };
    const im = document.createElement('img');
    im.className = 'sf-fly'; im.src = rec.url; im.width = from.w; im.height = from.w; im.alt = '';
    document.body.append(im);
    const s = to.w / from.w, mx = (from.x + to.x) / 2 + (from.x < to.x ? -40 : 40), my = Math.min(from.y, to.y) - 60;
    const anim = im.animate([
      { transform: `translate(${from.x}px, ${from.y}px) scale(1)`, opacity: 1 },
      { transform: `translate(${mx}px, ${my}px) scale(${(1 + s) / 2}) rotate(-8deg)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${to.x}px, ${to.y}px) scale(${s})`, opacity: 1 },
    ], { duration: reduced ? 10 : 620, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'forwards' });
    anim.onfinish = () => { im.remove(); slot.classList.add('done'); SFX.land(k); };
  }

  function rebuild() {
    clearTimers();
    ghosts.length = 0;
    layout();
    buildTray();
    drawHud();
  }

  function undo() {
    if (!hist.length || phase !== 'play') return;
    const h = hist.pop();
    st = h.st; hintsLeft = h.hintsLeft; hint = null; drag = null;
    V = h.V.map((v) => Object.assign({}, v, { squash: performance.now() }));
    SFX.undo();
    rebuild();
  }

  function showHint(free) {
    if (phase !== 'play' || (!free && hintsLeft <= 0)) return;
    audio();
    const k = solKeys.indexOf(E.key(st));
    let mv = k >= 0 ? L.sol[k] : null;
    if (!mv) {
      const r = E.solve(G, st, { cap: 120000 });
      if (!r) { banner(hist.length ? 'Hmm, no clear way from here. Try Undo or Restart.' : 'Try sliding a block first.', 2200); return; }
      mv = r.path[0];
    }
    GS.hint(); if (!free) hintsLeft--;
    hint = mv;
    SFX.hint();
    drawHud();
  }

  function win() {
    if (phase !== 'play') return;
    phase = 'won';
    const n = li + 1, moves = st.moves;
    const stars = moves <= L.par ? 3 : moves <= L.par + 2 ? 2 : 1;
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    GS.win(stars, { moves });
    prog.best[n] = Math.min(prog.best[n] || 999, moves);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    save();
    SFX.win(); confetti();
    drawHud();
    later(1200, () => {
      $('endKicker').textContent = `Level ${n} complete`;
      $('endTitle').textContent = n === TOTAL ? 'Master of Snaps!' : stars === 3 ? 'Picture perfect!' : stars === 2 ? 'Great fit!' : 'All snapped!';
      const gal = $('endPics'); gal.innerHTML = '';
      G.pics.forEach((p, i) => { const im = document.createElement('img'); im.src = art(L.theme, p.art).url; im.alt = ''; im.style.animationDelay = `${i * 0.08}s`; gal.append(im); });
      const sEl = $('endStars'); sEl.innerHTML = '';
      for (let k = 0; k < 3; k++) {
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/>';
        if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.15 + k * 0.18}s`; later(150 + k * 180, () => SFX.star(k)); }
        sEl.append(s);
      }
      let note = `${moves} move${moves === 1 ? '' : 's'} · par ${L.par} · ${fmt(tLeft)} left.`;
      if (stars < 3) note += ` Snap them all in ${L.par} moves for 3 stars.`;
      if (n === TOTAL) note += ' You rebuilt every picture in the land!';
      $('endNote').textContent = note;
      $('bNext').textContent = n === TOTAL ? 'Back to level 1' : 'Next level';
      $('endSheet').hidden = false;
    });
  }

  function timeUp() {
    if (phase !== 'play') return;
    phase = 'fail';
    GS.fail('time_up');
    drag = null; cv.classList.remove('grab');
    SFX.fail();
    const now = performance.now();
    V.forEach((v) => { v.shake = now; });
    later(600, () => {
      $('failKicker').textContent = `Level ${li + 1}`;
      const left = G.nPics - E.bits(st.done);
      $('failNote').textContent = `${left} picture${left === 1 ? ' is' : 's are'} still in pieces.${moreUsed ? '' : ' Take 30 more seconds, or start fresh.'}`;
      $('bMore').hidden = moreUsed;
      $('failSheet').hidden = false;
    });
  }

  // ======================= frame =======================
  function frame(now, noLoop) {
    const real = Math.min(1, Math.max(0, (now - (lastT || now)) / 1000)), dt = Math.min(0.05, real);
    lastT = now;
    if (G) {
      const sheets = !$('endSheet').hidden || !$('failSheet').hidden || !$('levelSheet').hidden;
      if (phase === 'play' && started && !sheets && !document.hidden) {
        tLeft -= real;
        const sec = Math.ceil(tLeft);
        if (tLeft <= 10 && sec !== lastTick && sec > 0) { lastTick = sec; SFX.tick(); }
        if (tLeft <= 0) { tLeft = 0; timeUp(); }
        drawHud();
      }
      drawAmbient(dt);
      ctx.clearRect(0, 0, SW, SH);
      drawBoard();
      drawHintGhost(now);
      // block visuals
      const order = st.B.map((_, i) => i).sort((a, b) => (drag && a === drag.bi) - (drag && b === drag.bi) || st.B[a].r - st.B[b].r);
      for (const i of order) {
        const b = st.B[i], v = V[i];
        if (!v) continue;
        const isDrag = drag && drag.bi === i;
        const tx = isDrag ? drag.c + drag.fc : b.c, ty = isDrag ? drag.r + drag.fr : b.r;
        const k = reduced ? 1 : 1 - Math.pow(isDrag ? 0.0005 : 0.00002, dt);
        v.x += (tx - v.x) * k; v.y += (ty - v.y) * k;
        if (Math.abs(tx - v.x) < 0.001) v.x = tx;
        if (Math.abs(ty - v.y) < 0.001) v.y = ty;
        v.lift += ((isDrag ? 1 : 0) * S * 0.1 - v.lift) * (1 - Math.pow(0.0001, dt));
        let x = cx(v.x), y = cy(v.y), scale = 1 + (v.lift / (S * 0.1)) * 0.035, alpha;
        if (v.intro) {
          const t = (now - v.intro) / 420;
          if (t < 0) continue;
          if (t >= 1) v.intro = 0;
          else { y -= (1 - easeBack(t)) * S * 1.2; alpha = clamp(t * 2.5, 0, 1); scale *= 0.85 + 0.15 * easeBack(t); }
        }
        if (v.squash) {
          const t = (now - v.squash) / 260;
          if (t >= 1) v.squash = 0; else scale *= 1 + Math.sin(t * Math.PI) * 0.045 * (1 - t);
        }
        if (v.shake) {
          const t = (now - v.shake) / 360;
          if (t >= 1) v.shake = 0; else x += Math.sin(t * 34) * S * 0.07 * (1 - t);
        }
        drawBlock(i, b, x, y, { lift: v.lift, scale, alpha, hint: hint && hint[0] === i && !drag });
      }
      drawGhosts(now);
      drawParts(dt);
      music(now);
    }
    if (!noLoop) requestAnimationFrame(frame);
  }

  // ======================= keys, buttons & sheets =======================
  addEventListener('keydown', (e) => {
    if (!$('endSheet').hidden || !$('levelSheet').hidden || !$('failSheet').hidden) {
      if (e.key === 'Escape') $('levelSheet').hidden = true;
      return;
    }
    if (e.key === 'z' || e.key === 'u') undo();
    else if (e.key === 'r') loadLevel(li);
    else if (e.key === 'h') showHint();
  });
  const syncSound = () => {
    $('bSound').setAttribute('aria-pressed', String(prog.sound));
    $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
  };
  $('bSound').onclick = () => {
    prog.sound = !prog.sound; save(); syncSound();
    try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
    if (prog.sound) SFX.land(2);
  };
  $('bUndo').onclick = undo;
  $('bRetry').onclick = () => { SFX.undo(); loadLevel(li); };
  $('bHint').onclick = () => showHint();
  $('bAgain').onclick = () => loadLevel(li);
  $('bNext').onclick = () => loadLevel(li + 1 >= TOTAL ? 0 : li + 1);
  $('bFailRetry').onclick = () => loadLevel(li);
  $('bMore').onclick = () => { moreUsed = true; tLeft += 30; phase = 'play'; $('failSheet').hidden = true; shownSec = -1; drawHud(); SFX.hint(); };
  function openLevels() {
    const grid = $('levelGrid'); grid.innerHTML = '';
    const all = devAll();
    let total = 0;
    for (let n = 1; n <= TOTAL; n++) {
      const b = document.createElement('button'); b.type = 'button';
      const s = prog.stars[n] || 0; total += s;
      const locked = !all && n > prog.unlocked;
      b.disabled = locked;
      if (n === li + 1) b.classList.add('cur');
      b.innerHTML = locked
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>'
        : `${n}<small>${'<b>★</b>'.repeat(s)}${'★'.repeat(3 - s)}</small>`;
      b.setAttribute('aria-label', locked ? `Level ${n}, locked` : `Level ${n}, ${s} stars`);
      b.onclick = () => { $('levelSheet').hidden = true; loadLevel(n - 1); };
      grid.append(b);
    }
    $('totalStars').textContent = `${total} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  $('levelSheet').addEventListener('click', (e) => { if (e.target.id === 'levelSheet') $('levelSheet').hidden = true; });

  GS.onResize(() => { if (G) layout(); });

  syncSound();
  let start = clamp((prog.last || 1) - 1, 0, TOTAL - 1);
  if (!devAll() && start + 1 > prog.unlocked) start = prog.unlocked - 1;
  loadLevel(start);
  requestAnimationFrame(frame);

  // test hooks
  window.__sf = {
    advance(sec) { for (let k = 0; k < sec * 60; k++) frame(lastT + 1000 / 60, true); },
    move(bi, r, c) { if (E.reach(G, st, bi).some((x) => x[0] === r && x[1] === c)) { started = true; commit(bi, r, c); return true; } return false; },
    undo, loadLevel, hint: showHint,
    get st() { return st; }, get phase() { return phase; }, get L() { return L; }, get G() { return G; }, get tLeft() { return tLeft; },
    solveAll() { for (const mv of L.sol) this.move(...mv); },
  };
})();
