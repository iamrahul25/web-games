(() => {
  const E = window.SizzleEngine, LV = window.SIZZLE_LEVELS, ART = window.SizzleArt, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeIO = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const now = () => performance.now() / 1000;

  // ---------- progress ----------
  const KEY = 'sizzle-sort-v1';
  const BOOSTERS = { tongs: 4, shuffle: 6, burner: 9, chill: 12 };
  const BNAME = { tongs: 'Tongs', shuffle: 'Toss', burner: 'Side grill', chill: 'Iced tea' };
  const BDESC = {
    tongs: 'Grabs three matching skewers off the grills and serves them at once.',
    shuffle: 'Tosses every loose skewer onto new spots, grouping matches together.',
    burner: 'Fires up an extra empty grill for this level. One per level.',
    chill: 'Freezes the clock for 15 seconds so you can think.',
  };
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, boost: { tongs: 2, shuffle: 2, burner: 1, chill: 2 }, seen: {}, sound: true, music: true };
  try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(prog, p); prog.boost = Object.assign({ tongs: 2, shuffle: 2, burner: 1, chill: 2 }, p.boost || {}); prog.seen = p.seen || {}; } catch { /* ignore */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch { /* ignore */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch { return false; } };

  // ---------- audio ----------
  let ac = null, master = null, musBus = null, sizzleNode = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
        musBus = ac.createGain(); musBus.gain.value = prog.music ? 0.55 : 0; musBus.connect(master);
      } catch { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d = 0.25, type = 'sine', g = 0.1, when = 0, slide, dest) {
    if (!prog.sound && !dest) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(dest || master); o.start(t); o.stop(t + d + 0.05);
  }
  let noiseBuf = null;
  function nbuf(a) { if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } return noiseBuf; }
  function noise(d = 0.15, g = 0.05, freq = 3000, when = 0, type = 'bandpass', q = 0.8, dest) {
    if (!prog.sound && !dest) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nbuf(a); f.type = type; f.frequency.value = freq; f.Q.value = q;
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(dest || master); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760, 2093];
  const SFX = {
    click: () => tone(700, 0.06, 'triangle', 0.05, 0, 900),
    pick: () => { tone(380, 0.09, 'sine', 0.09, 0, 720); noise(0.05, 0.03, 5000); },
    drop: () => { tone(160, 0.1, 'sine', 0.12, 0, 90); noise(0.35, 0.05, 6500, 0.02, 'highpass', 0.5); noise(0.18, 0.03, 2500, 0.03); },
    nope: () => { tone(140, 0.12, 'square', 0.04, 0, 100); tone(120, 0.14, 'square', 0.035, 0.08, 90); },
    match: (c) => {
      const b = Math.min(c - 1, 5);
      [0, 2, 4].forEach((k, i) => tone(PENTA[b + k], 0.32, 'triangle', 0.09, i * 0.055));
      tone(PENTA[b + 6] || 2093, 0.5, 'sine', 0.05, 0.17);
      noise(0.5, 0.06, 7000, 0, 'highpass', 0.4);
    },
    ding: () => { tone(1568, 0.25, 'sine', 0.06); tone(2349, 0.3, 'sine', 0.035, 0.04); },
    rise: () => { tone(300, 0.18, 'sine', 0.05, 0, 600); noise(0.16, 0.02, 1500, 0, 'bandpass', 1.5); },
    lid: () => { tone(520, 0.5, 'triangle', 0.06, 0, 515); tone(1310, 0.45, 'sine', 0.04); tone(1760, 0.4, 'sine', 0.03, 0.01); noise(0.12, 0.06, 4000); tone(400, 0.3, 'sine', 0.05, 0.08, 900); },
    ice: () => { noise(0.08, 0.12, 5000, 0, 'highpass', 1); noise(0.06, 0.09, 7000, 0.05, 'highpass', 1); tone(2600, 0.2, 'sine', 0.03, 0.02, 1800); },
    coal: () => { noise(0.25, 0.12, 900, 0, 'lowpass', 1); noise(0.1, 0.06, 3000, 0.05); tone(90, 0.2, 'sine', 0.1, 0, 50); },
    foil: () => { for (let i = 0; i < 5; i++) noise(0.04, 0.06, 4500 + i * 600, i * 0.035, 'highpass', 2); tone(1400, 0.25, 'sine', 0.03, 0.15, 2100); },
    tick: () => tone(1250, 0.04, 'square', 0.025),
    shuffle: () => { noise(0.6, 0.06, 1200, 0, 'bandpass', 0.7); for (let i = 0; i < 6; i++) tone(500 + i * 90, 0.08, 'triangle', 0.035, i * 0.06); },
    burner: () => { noise(0.7, 0.08, 600, 0, 'lowpass', 0.5); tone(120, 0.6, 'sawtooth', 0.03, 0, 240); tone(880, 0.3, 'triangle', 0.05, 0.4); },
    chill: () => { [2093, 2637, 3136, 2637, 3520].forEach((f, i) => tone(f, 0.4, 'sine', 0.035, i * 0.07)); noise(0.6, 0.03, 8000, 0, 'highpass'); },
    tongs: () => { tone(900, 0.06, 'square', 0.03); tone(1200, 0.06, 'square', 0.03, 0.08); noise(0.08, 0.05, 5000, 0.08); },
    star: (i) => tone([1047, 1319, 1568][i], 0.4, 'triangle', 0.08),
    win: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, i * 0.1)); [1047, 1319, 1568].forEach((f) => tone(f, 0.9, 'sine', 0.05, 0.45)); noise(0.8, 0.04, 8000, 0.45, 'highpass'); },
    lose: () => { [392, 349, 311, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.07, i * 0.16)); },
    whoosh: () => noise(0.35, 0.05, 900, 0, 'bandpass', 0.6),
  };
  // Gentle sizzle bed while playing.
  function sizzle(on) {
    const a = ac; if (!a) return;
    if (on && prog.sound && !sizzleNode) {
      const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
      s.buffer = nbuf(a); s.loop = true; f.type = 'highpass'; f.frequency.value = 5200; v.gain.value = 0.012;
      lfo.frequency.value = 0.37; lg.gain.value = 0.006; lfo.connect(lg).connect(v.gain);
      s.connect(f).connect(v).connect(master); s.start(); lfo.start();
      sizzleNode = { s, v, lfo };
    } else if ((!on || !prog.sound) && sizzleNode) {
      sizzleNode.v.gain.setTargetAtTime(0, a.currentTime, 0.1); const n = sizzleNode; setTimeout(() => { try { n.s.stop(); n.lfo.stop(); } catch { /* ignore */ } }, 400); sizzleNode = null;
    }
  }
  // Little night-market tune: four chords, plucked arpeggios and soft bass.
  const MUS = { step: 0, next: 0, timer: 0 };
  const CHORDS = [[349.23, 440, 523.25, 659.25], [293.66, 349.23, 440, 523.25], [233.08, 293.66, 349.23, 440], [261.63, 329.63, 392, 493.88]];
  function musicTick() {
    if (!ac || !prog.music || !prog.sound) return;
    const spb = 60 / 100 / 2;
    if (MUS.next < ac.currentTime) MUS.next = ac.currentTime + 0.05;
    while (MUS.next < ac.currentTime + 0.25) {
      const st = MUS.step, bar = Math.floor(st / 8) % 4, beat = st % 8, ch = CHORDS[bar], w = MUS.next - ac.currentTime;
      if (beat === 0 || beat === 4) tone(ch[0] / 4, 0.45, 'triangle', 0.09, w, null, musBus);
      const pat = [0, 2, 1, 3, 2, 1, 3, 2];
      if (st % 16 !== 15) tone(ch[pat[beat]] * (beat % 4 === 3 ? 2 : 1), 0.28, 'triangle', 0.035, w, null, musBus);
      if (beat % 2 === 1) noise(0.04, 0.012, 9000, w, 'highpass', 0.5, musBus);
      if (beat === 0 && Math.random() < 0.5) tone(ch[3] * 2, 0.9, 'sine', 0.018, w, null, musBus);
      MUS.step++; MUS.next += spb;
    }
  }
  setInterval(musicTick, 90);
  function setMusic(on) { if (musBus) musBus.gain.setTargetAtTime(on && prog.sound ? 0.55 : 0, ac.currentTime, 0.2); }

  // ---------- state ----------
  let L = null, st = null, levelId = 1;
  let phase = 'intro', paused = false, tLeft = 60, tMax = 60, frozenUntil = 0;
  let combo = 0, comboT = -99, bestCombo = 0, moveCount = 0, ordersShown = 0, usedBurner = false, lastAct = 0, endTimer = 0, lastTick = 0;
  const vis = new Map();
  let parts = [], flyers = [], orderFly = [], ghosts = [], timers = [], lidAnim = {}, grillPop = {}, plateBump = {}, heat = [], shake = 0;
  let drag = null, sel = null, hover = -1, hintMove = null, nopeG = -1, nopeT = 0;
  const T0 = now();
  let tNow = T0;
  const later = (d, fn) => timers.push({ at: tNow + d, fn });

  // ---------- layout ----------
  let VW = 0, VH = 0, dpr = 1, geo = null, spr = null, sprW = 0, grillCache = null, bgCache = null, glowSpr = null, awnH = 0;
  function layout() {
    VW = window.innerWidth; VH = window.innerHeight;
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    if (!st) return;
    const hud = $('hud').getBoundingClientRect(), dock = $('dock').getBoundingClientRect();
    awnH = hud.bottom + 16;
    const top = awnH + 34, bot = dock.top - 30;
    let maxR = 0, maxC = L.cols - 1; for (const G of st.g) { maxR = Math.max(maxR, G.r); maxC = Math.max(maxC, Math.ceil(G.c)); }
    const avail = bot - top;
    const bwMax = Math.min(VW - 20, 980);
    // Try the level's grid as-is and transposed; keep whichever gives bigger grills.
    const fit = (cols, rows) => {
      const gap = Math.max(8, Math.min(bwMax, 560) * 0.035), gapY = gap * 0.9;
      const w = Math.min((bwMax - gap * (cols - 1)) / cols, (avail - gapY * (rows - 1)) / rows / 1.02, 200);
      return { w, gap, gapY, cols, rows };
    };
    const A = fit(maxC + 1, maxR + 1), B = fit(maxR + 1, maxC + 1);
    const flip = B.w > A.w * 1.08;
    const F = flip ? B : A;
    const { w, gap, gapY, cols, rows } = F;
    const h = w * 0.62, ph = w * 0.4;
    const totW = cols * w + (cols - 1) * gap, totH = rows * (h + ph) + (rows - 1) * gapY;
    const x0 = (VW - totW) / 2, y0 = top + Math.max(0, (avail - totH) / 2);
    geo = { w, h, ph, gap, gapY, x0, y0, cols, rows, top, bot, totW, totH, flip };
    geo.sw = w * 0.305; geo.sh = geo.sw * 2;
    const want = Math.round(geo.sw * dpr);
    if (want !== sprW) { sprW = want; ART.sprites(want).then((s) => { if (s.w === sprW) spr = s; }); }
    buildGrillCache(); buildBg();
    $('combo').style.top = awnH + 4 + 'px';
  }
  window.addEventListener('resize', () => { layout(); });

  const gRect = (i) => { const G = st.g[i]; const c = geo.flip ? G.r : G.c, r = geo.flip ? G.c : G.r; return { x: geo.x0 + c * (geo.w + geo.gap), y: geo.y0 + r * (geo.h + geo.ph + geo.gapY), w: geo.w, h: geo.h }; };
  const slotPos = (i, k) => { const r = gRect(i); return { x: r.x + r.w * 0.07 + (r.w * 0.86) * (k + 0.5) / 3, y: r.y + r.h * 0.5 }; };
  const plateC = (i) => { const r = gRect(i); return { x: r.x + r.w / 2, y: r.y + r.h + geo.ph * 0.5 }; };
  const miniPos = (i, k) => { const p = plateC(i); return { x: p.x + (k - 1) * geo.w * 0.2, y: p.y - geo.sh * 0.21 + geo.ph * 0.08 }; };
  const MINI = 0.42;

  // ---------- caches ----------
  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * dpr)); c.height = Math.max(1, Math.ceil(h * dpr)); const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function buildGrillCache() {
    const { w, h } = geo;
    const pad = 8;
    const [body, b] = mk(w + pad * 2, h + pad * 2 + 8);
    b.translate(pad, pad);
    // shadow
    b.fillStyle = 'rgba(30,10,5,.45)'; b.beginPath(); b.ellipse(w / 2, h + 3, w * 0.5, 7, 0, 0, 7); b.fill();
    // feet
    b.fillStyle = '#26272c';
    for (const fx of [0.16, 0.84]) { b.beginPath(); b.ellipse(w * fx, h + 1, w * 0.06, 6, 0, 0, Math.PI); b.fill(); }
    // outer case
    const g = b.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#6d717b'); g.addColorStop(0.08, '#4f535c'); g.addColorStop(0.9, '#34363d'); g.addColorStop(1, '#25262b');
    rr(b, 0, 0, w, h, w * 0.08); b.fillStyle = g; b.fill();
    b.lineWidth = 2.5; b.strokeStyle = '#17181c'; b.stroke();
    b.strokeStyle = 'rgba(255,255,255,.22)'; b.lineWidth = 1.5; rr(b, 2.5, 2.5, w - 5, h - 5, w * 0.07); b.stroke();
    // firebox
    const m = w * 0.055;
    rr(b, m, m, w - m * 2, h - m * 2.2, w * 0.045);
    const fg = b.createRadialGradient(w / 2, h * 0.55, 2, w / 2, h * 0.55, w * 0.55);
    fg.addColorStop(0, '#7a2a0c'); fg.addColorStop(0.6, '#4a1606'); fg.addColorStop(1, '#1d0904');
    b.fillStyle = fg; b.fill();
    b.strokeStyle = '#0d0605'; b.lineWidth = 2; b.stroke();
    // coal bed specks
    b.save(); rr(b, m, m, w - m * 2, h - m * 2.2, w * 0.045); b.clip();
    for (let i = 0; i < 26; i++) {
      const x = m + ((i * 37) % 100) / 100 * (w - m * 2), y = m + ((i * 53) % 100) / 100 * (h - m * 2.2);
      b.fillStyle = i % 3 ? 'rgba(255,120,40,.25)' : 'rgba(20,8,4,.6)';
      b.beginPath(); b.ellipse(x, y, w * 0.035, w * 0.022, i, 0, 7); b.fill();
    }
    b.restore();
    const [grate, t] = mk(w + pad * 2, h + pad * 2 + 8);
    t.translate(pad, pad);
    const ix = m, iy = m, iw = w - m * 2, ih = h - m * 2.2;
    t.save(); rr(t, ix, iy, iw, ih, w * 0.045); t.clip();
    const bar = (x1, y1, x2, y2, wd) => {
      t.lineCap = 'round';
      t.strokeStyle = '#121214'; t.lineWidth = wd + 2; t.beginPath(); t.moveTo(x1, y1); t.lineTo(x2, y2); t.stroke();
      t.strokeStyle = '#3d4048'; t.lineWidth = wd; t.beginPath(); t.moveTo(x1, y1); t.lineTo(x2, y2); t.stroke();
      t.strokeStyle = 'rgba(255,255,255,.18)'; t.lineWidth = wd * 0.3; t.beginPath(); t.moveTo(x1 - wd * 0.2, y1 - wd * 0.2); t.lineTo(x2 - wd * 0.2, y2 - wd * 0.2); t.stroke();
    };
    for (const k of [1, 2]) bar(ix, iy + ih * k / 3, ix + iw, iy + ih * k / 3, w * 0.03);
    for (const k of [1, 2, 3, 4, 5]) bar(ix + iw * k / 6, iy, ix + iw * k / 6, iy + ih, w * 0.022);
    // inner top shadow
    const sg = t.createLinearGradient(0, iy, 0, iy + ih * 0.25); sg.addColorStop(0, 'rgba(0,0,0,.55)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    t.fillStyle = sg; t.fillRect(ix, iy, iw, ih * 0.25);
    t.restore();
    grillCache = { body, grate, pad };
    // glow sprite
    const [gl, gx] = mk(64, 64);
    const rg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, 'rgba(255,170,60,1)'); rg.addColorStop(0.35, 'rgba(255,90,20,.55)'); rg.addColorStop(1, 'rgba(255,40,0,0)');
    gx.fillStyle = rg; gx.fillRect(0, 0, 64, 64);
    glowSpr = gl;
    const [sm, sx] = mk(64, 64);
    const sg2 = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sg2.addColorStop(0, 'rgba(255,255,255,.9)'); sg2.addColorStop(0.5, 'rgba(255,255,255,.35)'); sg2.addColorStop(1, 'rgba(255,255,255,0)');
    sx.fillStyle = sg2; sx.fillRect(0, 0, 64, 64);
    smokeSpr = sm;
  }
  let smokeSpr = null;

  function buildBg() {
    const [c, b] = mk(VW, VH);
    // wood counter
    const wg = b.createLinearGradient(0, 0, 0, VH);
    wg.addColorStop(0, '#7a3f1d'); wg.addColorStop(0.5, '#6a3415'); wg.addColorStop(1, '#4a2210');
    b.fillStyle = wg; b.fillRect(0, 0, VW, VH);
    const plank = Math.max(46, geo.w * 0.42);
    for (let y = awnH, i = 0; y < VH; y += plank, i++) {
      b.fillStyle = i % 2 ? 'rgba(255,200,140,.035)' : 'rgba(0,0,0,.04)'; b.fillRect(0, y, VW, plank);
      b.strokeStyle = 'rgba(40,15,5,.55)'; b.lineWidth = 2; b.beginPath(); b.moveTo(0, y); b.lineTo(VW, y); b.stroke();
      b.strokeStyle = 'rgba(255,200,150,.08)'; b.lineWidth = 1; b.beginPath(); b.moveTo(0, y + 2); b.lineTo(VW, y + 2); b.stroke();
      // grain
      b.strokeStyle = 'rgba(40,15,5,.12)'; b.lineWidth = 1;
      for (let k = 0; k < 4; k++) {
        const yy = y + plank * (0.2 + k * 0.2) + ((i * 7 + k * 13) % 5);
        b.beginPath(); b.moveTo(0, yy);
        for (let x = 0; x <= VW; x += 40) b.lineTo(x, yy + Math.sin((x + i * 90 + k * 40) / 70) * 2.2);
        b.stroke();
      }
      // joints
      const jx = ((i * 211) % 300) + 60;
      for (let x = jx; x < VW; x += 360) { b.strokeStyle = 'rgba(40,15,5,.4)'; b.beginPath(); b.moveTo(x, y); b.lineTo(x, y + plank); b.stroke(); }
    }
    // warm light pool behind the board
    const lp = b.createRadialGradient(VW / 2, (geo.top + geo.bot) / 2, 20, VW / 2, (geo.top + geo.bot) / 2, Math.max(VW, VH) * 0.7);
    lp.addColorStop(0, 'rgba(255,170,80,.18)'); lp.addColorStop(1, 'rgba(0,0,0,.38)');
    b.fillStyle = lp; b.fillRect(0, 0, VW, VH);
    // dock shelf
    const dk = $('dock').getBoundingClientRect();
    const sy = dk.top - 14;
    const sg = b.createLinearGradient(0, sy, 0, VH);
    sg.addColorStop(0, '#3a1a0c'); sg.addColorStop(0.06, '#5a2c12'); sg.addColorStop(1, '#2a1208');
    b.fillStyle = sg; b.fillRect(0, sy, VW, VH - sy);
    b.fillStyle = 'rgba(255,190,120,.25)'; b.fillRect(0, sy + 3, VW, 2);
    b.fillStyle = 'rgba(0,0,0,.35)'; b.fillRect(0, sy - 6, VW, 6);
    // awning
    const ah = awnH;
    const sk = b.createLinearGradient(0, 0, 0, ah);
    sk.addColorStop(0, '#2a0f2e'); sk.addColorStop(1, '#4a1a3a');
    b.fillStyle = sk; b.fillRect(0, 0, VW, ah + 30);
    const stripe = 34, scal = 17;
    for (let x = -stripe, i = 0; x < VW + stripe; x += stripe, i++) {
      const g = b.createLinearGradient(0, 0, 0, ah);
      if (i % 2) { g.addColorStop(0, '#fff1d6'); g.addColorStop(1, '#f3d2a2'); } else { g.addColorStop(0, '#f04a2c'); g.addColorStop(1, '#c22a17'); }
      b.fillStyle = g;
      b.beginPath(); b.moveTo(x, 0); b.lineTo(x + stripe, 0); b.lineTo(x + stripe, ah); b.arc(x + stripe / 2, ah, stripe / 2, 0, Math.PI); b.closePath(); b.fill();
    }
    // awning shading
    const as = b.createLinearGradient(0, 0, 0, ah + scal);
    as.addColorStop(0, 'rgba(40,10,20,.55)'); as.addColorStop(0.5, 'rgba(40,10,20,.15)'); as.addColorStop(1, 'rgba(40,10,20,.35)');
    b.fillStyle = as;
    b.beginPath(); b.moveTo(0, 0); b.lineTo(VW, 0); b.lineTo(VW, ah);
    for (let x = VW; x > -stripe; x -= stripe) b.lineTo(x, ah);
    b.lineTo(0, ah); b.fill();
    for (let x = -stripe; x < VW + stripe; x += stripe) { b.fillStyle = 'rgba(40,10,20,.3)'; b.beginPath(); b.arc(x + stripe / 2, ah, stripe / 2, 0, Math.PI); b.fill(); }
    b.fillStyle = 'rgba(0,0,0,.25)';
    for (let x = -stripe; x < VW + stripe; x += stripe) { b.beginPath(); b.ellipse(x + stripe / 2, ah + stripe / 2 + 4, stripe / 2, 4, 0, 0, 7); b.fill(); }
    // lantern string across the awning edge
    b.strokeStyle = '#2a120a'; b.lineWidth = 1.6;
    b.beginPath(); b.moveTo(0, ah + 20);
    for (let x = 0; x <= VW; x += 10) b.lineTo(x, ah + 20 + Math.sin(x / VW * Math.PI * 3) * 6);
    b.stroke();
    bgCache = c;
    lanterns = [];
    const n = Math.max(3, Math.round(VW / 110));
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * VW / n; lanterns.push({ x, y: ah + 20 + Math.sin(x / VW * Math.PI * 3) * 6, c: ['#ff4f3a', '#ffb21e', '#ff7ac0', '#7fd36a'][i % 4], p: i * 1.7 }); }
  }
  let lanterns = [];

  // ---------- level ----------
  function load(id) {
    clearTimeout(endTimer);
    levelId = id; L = LV[id - 1];
    GS.level(id);
    st = E.init(L);
    vis.clear(); parts = []; flyers = []; orderFly = []; ghosts = []; timers = []; lidAnim = {}; grillPop = {}; plateBump = {};
    drag = null; sel = null; hover = -1; hintMove = null;
    combo = 0; comboT = -99; bestCombo = 0; moveCount = 0; ordersShown = 0; usedBurner = false; frozenUntil = 0;
    tMax = tLeft = L.time; heat = st.g.map(() => 0.2);
    phase = 'intro'; paused = false;
    prog.last = id; save();
    ['endSheet', 'pauseSheet', 'levelSheet', 'introSheet'].forEach((s) => ($(s).hidden = true));
    $('frost').classList.remove('on'); $('redpulse').classList.remove('on');
    $('lvl').textContent = 'Level ' + id;
    $('hardTag').hidden = !L.hard;
    layout();
    // Grills drop in one after another.
    st.g.forEach((G, i) => { grillPop[i] = tNow + 0.05 + (G.r * 0.08 + G.c * 0.05); });
    for (let i = 0; i < st.g.length; i++) st.g[i].ids.forEach((id2, k) => { if (id2) vis.set(id2, spawnVis(i, k, tNow + 0.35 + i * 0.03 + k * 0.04, true)); });
    hud(); updateDock();
    showBanner();
  }

  function spawnVis(g, k, at, drop) {
    const p = slotPos(g, k);
    return { x: p.x, y: drop ? p.y - geo.h * 0.9 : p.y, vx: 0, vy: 0, s: drop ? 0.4 : 1, vs: 0, rot: 0, vr: 0, sq: 0, at, lift: 0, alpha: 1, hold: null };
  }

  function showBanner() {
    const ban = $('banner');
    $('banLvl').textContent = 'Level ' + levelId;
    $('banSub').textContent = L.hard ? '🔥 Hard level: tight grills!' : levelId === 1 ? 'Line up three of a kind!' : '';
    ban.classList.toggle('hardb', !!L.hard);
    ban.classList.remove('out'); ban.hidden = false;
    SFX.whoosh(); if (L.hard) { tone(196, 0.5, 'sawtooth', 0.04); tone(185, 0.5, 'sawtooth', 0.04, 0.1); }
    later(1.5, () => { ban.classList.add('out'); later(0.35, () => { ban.hidden = true; afterBanner(); }); });
  }

  // New obstacles and helpers get a one-time intro card.
  const INTROS = [
    { key: 'lid', has: () => st.g.some((G) => G.lid !== -1), title: 'Covered grill', text: 'Serve the food shown on the tag anywhere to lift the cover.' },
    { key: 'ice', has: () => hasCell((c) => E.ice(c) > 0), title: 'Frozen skewer', text: 'Iced skewers can\'t move. Serve a match on the same grill or the one next to it to melt the ice.' },
    { key: 'coal', has: () => hasCell((c) => E.food(c) === E.COAL), title: 'Charcoal', text: 'Charcoal blocks a spot. A match on the same grill or the one next to it burns it away.' },
    { key: 'foil', has: () => hasCell((c) => E.foil(c) > 0), title: 'Foil surprise', text: 'Wrapped skewers can be moved, but you can\'t see what they are. A nearby match unwraps them.' },
  ];
  function hasCell(fn) { for (const G of st.g) { for (const c of G.front) if (c !== -1 && fn(c)) return true; for (const l of G.q) for (const c of l) if (c !== -1 && fn(c)) return true; } return false; }
  function afterBanner() {
    const pending = [];
    for (const it of INTROS) if (!prog.seen[it.key] && it.has()) pending.push({ kind: 'obs', it });
    for (const b in BOOSTERS) if (levelId === BOOSTERS[b] && !prog.seen['b_' + b]) pending.push({ kind: 'boost', b });
    const nextIntro = () => {
      const p = pending.shift();
      if (!p) { begin(); return; }
      const art = $('introArt'); art.innerHTML = '';
      if (p.kind === 'obs') {
        prog.seen[p.it.key] = 1; save();
        $('introKick').textContent = 'New obstacle!';
        $('introTitle').textContent = p.it.title; $('introText').textContent = p.it.text;
        art.appendChild(introCanvas(p.it.key));
      } else {
        prog.seen['b_' + p.b] = 1; prog.boost[p.b] = Math.max(prog.boost[p.b], 2); save(); updateDock();
        $('introKick').textContent = 'New helper unlocked!';
        $('introTitle').textContent = BNAME[p.b]; $('introText').textContent = BDESC[p.b] + ' You get 2 for free.';
        const s = $('b-' + p.b).querySelector('svg').cloneNode(true); s.style.height = '110px'; s.style.width = '110px'; art.appendChild(s);
      }
      $('introSheet').hidden = false; SFX.ding();
      $('bIntro').onclick = () => { SFX.click(); $('introSheet').hidden = true; nextIntro(); };
    };
    nextIntro();
  }
  function introCanvas(key) {
    const c = document.createElement('canvas'), W2 = 200, H2 = 120, k = 2;
    c.width = W2 * k; c.height = H2 * k; c.style.width = W2 + 'px'; c.style.height = H2 + 'px';
    const x = c.getContext('2d'); x.scale(k, k);
    if (!spr) return c;
    const sw = 44, sh = 88;
    const draw = (cell, px) => drawItemAt(x, cell, px, 60, sw, sh, 1, 0, 1, 0);
    if (key === 'lid') { drawLidAt(x, 30, 14, 140, 92, 2, 0, 1); }
    if (key === 'ice') { draw(E.mk(4, 2), 60); draw(E.mk(7, 1), 100); draw(E.mk(1), 140); }
    if (key === 'coal') { draw(E.COAL, 70); draw(E.mk(3), 130); }
    if (key === 'foil') { draw(E.mk(0, 0, 1), 70); x.fillStyle = '#a0643a'; x.font = '900 26px Nunito'; x.fillText('→', 88, 70); draw(E.mk(0), 135); }
    return c;
  }

  function begin() {
    phase = 'play'; lastAct = tNow;
    audio(); sizzle(true);
  }

  // ---------- HUD ----------
  function hud() {
    $('ordNum').textContent = ordersShown + '/' + st.total;
  }
  function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function updateTimerUI() {
    $('tfill').style.transform = `scaleX(${clamp(tLeft / tMax, 0, 1)})`;
    $('tnum').textContent = fmt(tLeft);
    const low = tLeft <= 10 && phase === 'play';
    const fr = frozenUntil > tNow;
    $('timer').classList.toggle('low', low && !fr);
    $('timer').classList.toggle('frozen', fr);
    $('frost').classList.toggle('on', fr);
    $('redpulse').classList.toggle('on', low && !fr && !paused);
  }
  function updateDock() {
    for (const b in BOOSTERS) {
      const el = $('b-' + b);
      const locked = levelId < BOOSTERS[b] && !devAll() && !(prog.unlocked > BOOSTERS[b]);
      const n = prog.boost[b] || 0;
      el.classList.toggle('locked', locked);
      el.classList.toggle('zero', !locked && n <= 0);
      el.querySelector('.cnt').textContent = n;
      el.querySelector('.lock em').textContent = 'Lv ' + BOOSTERS[b];
      el.disabled = locked || (b === 'burner' && usedBurner);
    }
  }
  function toast(msg, d = 1.6) { const t = $('toast'); t.textContent = msg; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), d * 1000); }

  // ---------- events -> effects ----------
  function play(ev, base = 0) {
    let d = base, matched = false;
    for (const e of ev) {
      if (e.t === 'move') {
        const v = vis.get(e.id); if (v) { v.sq = 1; v.lift = 0; }
        const p = slotPos(e.b, e.s2);
        later(0.05, () => { puff(p.x, p.y + geo.sh * 0.3, 5, 'smoke'); sparks(p.x, p.y + geo.sh * 0.25, 6); });
        SFX.drop();
      } else if (e.t === 'match') {
        d += 0.1; matchFx(e, d); matched = true; d += 0.12;
      } else if (e.t === 'serve') {
        serveFx(e, d); matched = true; d += 0.2;
      } else if (e.t === 'refill') {
        const delay = d + (matched ? 0.42 : 0.12);
        e.ids.forEach((id, k) => {
          if (!id) return;
          const m = miniPos(e.g, k);
          vis.set(id, { x: m.x, y: m.y, vx: 0, vy: 0, s: MINI, vs: 0, rot: 0, vr: 0, sq: 0, at: tNow + delay + k * 0.07, lift: 0, alpha: 1, hold: null, rise: true });
        });
        plateBump[e.g] = tNow + delay;
        later(delay, () => SFX.rise());
        d = delay + 0.1;
      } else if (e.t === 'ice') {
        const v = vis.get(e.id); if (v) v.hold = { ice: e.left + 1, until: tNow + d + 0.18 };
        later(d + 0.18, () => { const p = slotPos(e.g, e.s); shards(p.x, p.y, '#bfeaff', 14); SFX.ice(); if (v) v.sq = 0.8; });
      } else if (e.t === 'foil') {
        const v = vis.get(e.id); if (v) v.hold = { foil: 1, until: tNow + d + 0.2 };
        later(d + 0.2, () => { const p = slotPos(e.g, e.s); shards(p.x, p.y, '#dfe4ec', 16, 'foil'); SFX.foil(); if (v) { v.sq = 1; v.vs = 4; } });
      } else if (e.t === 'coal') {
        const p = slotPos(e.g, e.s);
        ghosts.push({ x: p.x, y: p.y, until: tNow + d + 0.2 });
        later(d + 0.2, () => { shards(p.x, p.y, '#2a2a31', 14, 'rock'); sparks(p.x, p.y, 14); puff(p.x, p.y, 8, 'smoke'); SFX.coal(); });
      } else if (e.t === 'lid') {
        lidAnim[e.g] = { at: tNow + d + 0.3, f: e.f };
        later(d + 0.3, () => { SFX.lid(); const r = gRect(e.g); burst(r.x + r.w / 2, r.y + r.h / 2, 18, ['#fff', '#ffe27a', '#cfd6e2']); puff(r.x + r.w / 2, r.y + r.h * 0.3, 10, 'steam'); });
      }
    }
    return d;
  }

  function bumpCombo() {
    if (tNow - comboT < 6) combo++; else combo = 1;
    comboT = tNow; bestCombo = Math.max(bestCombo, combo);
    if (combo > 1) { const el = $('combo'); el.hidden = false; $('comboTxt').textContent = 'x' + combo; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
  }
  const PRAISE = ['', '', 'Tasty!', 'Sizzlin\'!', 'Hot streak!', 'On fire!', 'Grill master!', 'Unstoppable!'];

  function matchFx(e, d) {
    bumpCombo();
    const c = combo;
    const pts = e.ids.map((id, k) => { const v = vis.get(id); const p = v ? { x: v.x, y: v.y } : slotPos(e.g, k); vis.delete(id); return p; });
    const mid = slotPos(e.g, 1);
    flyers.push({ f: e.f, pts, mid, at: tNow + d - 0.08, combo: c, g: e.g, done: false });
    heat[e.g] = 1.8;
  }
  function serveFx(e, d) {
    bumpCombo();
    const pts = e.from.map((fr, k) => {
      if (!fr.plate && fr.depth === undefined) { const id = e.ids[k]; const v = vis.get(id); vis.delete(id); return v ? { x: v.x, y: v.y } : slotPos(fr.g, fr.s); }
      const m = miniPos(fr.g, fr.s); return { x: m.x, y: m.y };
    });
    const mid = { x: VW / 2, y: (geo.top + geo.bot) / 2 - geo.h * 0.3 };
    flyers.push({ f: e.f, pts, mid, at: tNow + d, combo, g: -1, done: false, serve: true });
    SFX.tongs();
  }

  // ---------- particles ----------
  function puff(x, y, n, kind) { for (let i = 0; i < n; i++) parts.push({ k: kind, x: x + rnd(-8, 8), y: y + rnd(-4, 4), vx: rnd(-14, 14), vy: rnd(-40, -18), life: 0, max: rnd(0.7, 1.3), s: rnd(5, 10), r: rnd(0, 6) }); }
  function sparks(x, y, n) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI * 0.95, -Math.PI * 0.05), v = rnd(50, 170); parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0, max: rnd(0.35, 0.7), s: rnd(1.4, 2.6), c: Math.random() < 0.5 ? '#ffcf3a' : '#ff7a1a' }); } }
  function burst(x, y, n, cols) { for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(90, 260); parts.push({ k: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0, max: rnd(0.5, 0.9), s: rnd(4, 8), c: cols[i % cols.length], r: rnd(0, 6), vr: rnd(-8, 8) }); } }
  function shards(x, y, c, n, kind = 'shard') { for (let i = 0; i < n; i++) { const a = rnd(0, Math.PI * 2), v = rnd(60, 200); parts.push({ k: kind, x: x + rnd(-10, 10), y: y + rnd(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, life: 0, max: rnd(0.5, 0.9), s: rnd(3, 7), c, r: rnd(0, 6), vr: rnd(-12, 12) }); } }
  function ring(x, y, c, r0 = 10, r1 = 70) { parts.push({ k: 'ring', x, y, life: 0, max: 0.45, r0, r1, c }); }
  function text(x, y, s, c = '#fff', size = 26) { parts.push({ k: 'text', x, y: Math.max(y, geo.top + size * 0.6 + 30), life: 0, max: 1.1, s: size, c, t: s }); }
  function confetti(n) { const cols = ['#ff4f3a', '#ffcf3a', '#3fb83a', '#3fa9f5', '#ff7ac0', '#a14bff']; for (let i = 0; i < n; i++) parts.push({ k: 'conf', x: rnd(0, VW), y: rnd(-80, -10), vx: rnd(-40, 40), vy: rnd(120, 260), life: 0, max: rnd(2.2, 3.6), s: rnd(6, 11), c: cols[i % cols.length], r: rnd(0, 6), vr: rnd(-8, 8) }); }

  // ---------- input ----------
  function hitItem(px, py) {
    for (let i = 0; i < st.g.length; i++) {
      const G = st.g[i]; if (G.lid !== -1) continue;
      for (let k = 0; k < 3; k++) {
        if (!G.ids[k]) continue;
        const p = slotPos(i, k);
        if (Math.abs(px - p.x) < geo.w * 0.145 && Math.abs(py - p.y) < geo.h * 0.55) return { g: i, s: k };
      }
    }
    return null;
  }
  function hitGrill(px, py) {
    let best = -1, bd = 1e9;
    for (let i = 0; i < st.g.length; i++) {
      const r = gRect(i);
      if (px > r.x - geo.gap * 0.5 && px < r.x + r.w + geo.gap * 0.5 && py > r.y - geo.gapY * 0.5 && py < r.y + r.h + geo.ph * 0.6) {
        const d = Math.hypot(px - (r.x + r.w / 2), py - (r.y + r.h / 2));
        if (d < bd) { bd = d; best = i; }
      }
    }
    return best;
  }
  function nearestEmpty(g, px) {
    let best = -1, bd = 1e9;
    for (let k = 0; k < 3; k++) if (E.canDrop(st, g, k)) { const d = Math.abs(slotPos(g, k).x - px); if (d < bd) { bd = d; best = k; } }
    return best;
  }
  const canAct = () => phase === 'play' && !paused;
  cv.addEventListener('pointerdown', (ev) => {
    audio();
    if (!canAct()) return;
    const px = ev.clientX, py = ev.clientY;
    const h = hitItem(px, py);
    if (sel && (!h || h.g !== sel.g)) {
      const g = hitGrill(px, py);
      if (g >= 0 && g !== sel.g) { tryMove(sel.g, sel.s, g, px); sel = null; return; }
    }
    if (!h) { if (sel) { const v = vis.get(st.g[sel.g].ids[sel.s]); if (v) v.lift = 0; sel = null; } return; }
    if (!E.canPick(st, h.g, h.s)) {
      const c = st.g[h.g].front[h.s];
      const v = vis.get(st.g[h.g].ids[h.s]); if (v) { v.vr = 9; }
      SFX.nope();
      if (E.food(c) === E.COAL) toast('Charcoal: make a match next to it'); else if (E.ice(c)) toast('Frozen: make a match next to it');
      return;
    }
    const id = st.g[h.g].ids[h.s], v = vis.get(id);
    drag = { g: h.g, s: h.s, id, x0: px, y0: py, px, py, t0: tNow, moved: false, wasSel: sel && sel.g === h.g && sel.s === h.s };
    if (v) { v.lift = 1; v.vs += 3; }
    cv.setPointerCapture(ev.pointerId);
    SFX.pick(); lastAct = tNow; hintMove = null;
  });
  cv.addEventListener('pointermove', (ev) => {
    if (!drag) return;
    drag.px = ev.clientX; drag.py = ev.clientY;
    if (Math.hypot(drag.px - drag.x0, drag.py - drag.y0) > 8) drag.moved = true;
    hover = drag.moved ? hitGrill(drag.px, drag.py) : -1;
  });
  const endDrag = (ev) => {
    if (!drag) return;
    const d = drag; drag = null; hover = -1;
    const v = vis.get(d.id);
    if (!d.moved) {
      if (d.wasSel) { sel = null; if (v) v.lift = 0; }
      else { if (sel) { const ov = vis.get(st.g[sel.g].ids[sel.s]); if (ov) ov.lift = 0; } sel = { g: d.g, s: d.s }; if (v) v.lift = 1; }
      return;
    }
    sel = null;
    const g = hitGrill(ev.clientX, ev.clientY);
    if (g < 0 || g === d.g && nearestEmpty(g, ev.clientX) < 0) { if (v) v.lift = 0; SFX.whoosh(); return; }
    tryMove(d.g, d.s, g, ev.clientX);
  };
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', () => { if (drag) { const v = vis.get(drag.id); if (v) v.lift = 0; } drag = null; hover = -1; });

  function tryMove(a, s, b, px) {
    const id = st.g[a].ids[s], v = vis.get(id);
    const t = nearestEmpty(b, px);
    if (t < 0 || st.g[b].lid !== -1) {
      if (v) v.lift = 0;
      nopeG = b; nopeT = tNow; SFX.nope();
      if (st.g[b].lid !== -1) toast('This grill is covered');
      return;
    }
    if (v) v.lift = 0;
    const ev = E.move(st, a, s, b, t);
    moveCount++; lastAct = tNow; hintMove = null; tut.done = tut.done || levelId === 1;
    const d = play(ev);
    afterAction(d);
  }

  function afterAction(d) {
    if (E.won(st)) { phase = 'won'; later(d + 1.0, () => finish(true)); return; }
    if (E.stuck(st)) later(d + 0.9, () => { if (phase === 'play' && E.stuck(st)) outOfRoom(); });
  }

  // ---------- boosters ----------
  for (const b in BOOSTERS) $('b-' + b).addEventListener('click', () => useBooster(b));
  function useBooster(b, free) {
    audio();
    if (phase !== 'play' && !(free && phase === 'stuck')) return;
    if (paused) return;
    if (!free && (prog.boost[b] || 0) <= 0) { toast('No ' + BNAME[b] + ' left. Win levels to earn more!'); SFX.nope(); return; }
    let ok = false;
    if (b === 'tongs') {
      const ev = E.serve(st);
      if (ev) { ok = true; const d = play(ev); afterAction(d); }
      else toast('Nothing to grab right now');
    } else if (b === 'shuffle') {
      const before = new Map();
      for (let i = 0; i < st.g.length; i++) st.g[i].ids.forEach((id) => { if (id) before.set(id, 1); });
      const ev = E.shuffle(st);
      ok = true; SFX.shuffle();
      for (const [id] of before) { const v = vis.get(id); if (v) { v.vy -= 600; v.vr = rnd(-14, 14); v.sq = 0.6; } }
      const d = play(ev, 0.25); afterAction(d);
    } else if (b === 'burner') {
      if (usedBurner) return;
      let maxR = 0; for (const G of st.g) maxR = Math.max(maxR, G.r);
      // Fill a gap in a short last row if there is one, otherwise start a new row.
      const lastRow = st.g.filter((G) => G.r === maxR && !G.extra);
      let c = (L.cols - 1) / 2, r = maxR + 1;
      if (lastRow.length < L.cols && !st.g.some((G) => G.extra)) {
        const used = lastRow.map((G) => G.c);
        const cand = [...Array(L.cols).keys()].map((k) => k).filter((k) => used.every((u) => Math.abs(u - k) >= 1));
        if (cand.length) { c = cand[0]; r = maxR; }
      }
      const gi = E.addGrill(st, c, r);
      heat[gi] = 1.5; grillPop[gi] = tNow; usedBurner = true; ok = true;
      layout();
      const rect = gRect(gi); burst(rect.x + rect.w / 2, rect.y + rect.h / 2, 20, ['#ffcf3a', '#ff7a1a', '#fff']); sparks(rect.x + rect.w / 2, rect.y + rect.h / 2, 20);
      SFX.burner();
      if (phase === 'stuck') { phase = 'play'; $('endSheet').hidden = true; }
    } else if (b === 'chill') {
      frozenUntil = Math.max(frozenUntil, tNow) + 15; ok = true; SFX.chill();
      for (let i = 0; i < 40; i++) parts.push({ k: 'snow', x: rnd(0, VW), y: rnd(-40, VH * 0.4), vx: rnd(-20, 20), vy: rnd(40, 110), life: 0, max: rnd(1.5, 3), s: rnd(2, 5) });
    }
    if (ok) {
      if (!free) prog.boost[b]--;
      save(); updateDock();
      const el = $('b-' + b); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
      lastAct = tNow;
    }
    return ok;
  }

  // ---------- end states ----------
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.2 6.5L12 17.3l-5.8 3.1 1.2-6.5L2.6 9.4l6.5-.8z" fill="${on ? '#ffcf3a' : '#e8d2b0'}" stroke="${on ? '#b8740c' : '#c4a47a'}" stroke-width="1.4" stroke-linejoin="round"/>${on ? '<path d="M8.6 8.8l1.6-.2 1-2.2" stroke="#fff6b0" stroke-width="1.3" fill="none" stroke-linecap="round"/>' : ''}</svg>`;
  function finish(win) {
    if (phase === 'over') return;
    phase = 'over'; sizzle(false);
    if (!win) GS.fail('time_up');
    $('redpulse').classList.remove('on');
    const card = $('endCard'); card.classList.toggle('lose', !win);
    $('endKicker').textContent = 'Level ' + levelId + (L.hard ? ' · Hard' : '');
    const row = $('endRow'); row.innerHTML = '';
    $('endReward').hidden = true;
    if (win) {
      const frac = tLeft / tMax;
      const stars = frac >= 0.4 ? 3 : frac >= 0.15 ? 2 : 1;
      const first3 = (prog.stars[levelId] || 0) < 3 && stars === 3;
      prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
      GS.win(stars);
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
      // Reward: one helper per win (rotating), plus one more for a first 3-star clear.
      const unlockedB = Object.keys(BOOSTERS).filter((b) => BOOSTERS[b] <= levelId + 1);
      let reward = null;
      if (unlockedB.length) { reward = unlockedB[(levelId + (prog.wins || 0)) % unlockedB.length]; prog.boost[reward] = (prog.boost[reward] || 0) + (first3 ? 2 : 1); }
      prog.wins = (prog.wins || 0) + 1;
      save(); updateDock();
      $('endTitle').textContent = stars === 3 ? 'Order up!' : stars === 2 ? 'Well grilled!' : 'Just in time!';
      $('endStars').innerHTML = [0, 1, 2].map((i) => STAR(i < stars).replace('<svg', `<svg style="animation-delay:${0.25 + i * 0.22}s"`)).join('');
      for (let i = 0; i < stars; i++) setTimeout(() => SFX.star(i), 250 + i * 220);
      $('endStats').innerHTML = `<span><b>${fmt(tLeft)}</b>time left</span><span><b>x${Math.max(1, bestCombo)}</b>best combo</span><span><b>${moveCount}</b>moves</span>`;
      $('endNote').textContent = levelId === TOTAL ? 'You cleared every level. The market is yours!' : stars < 3 ? 'Finish faster for more stars.' : '';
      if (reward) { const r = $('endReward'); r.hidden = false; r.innerHTML = `<span class="ic">${$('b-' + reward).querySelector('svg').outerHTML}</span>+${first3 ? 2 : 1} ${BNAME[reward]}`; }
      row.appendChild(btn('secondary', 'Replay', () => load(levelId)));
      if (levelId < TOTAL) row.appendChild(btn('primary', 'Next', () => load(levelId + 1)));
      SFX.win(); confetti(110);
    } else {
      $('endTitle').textContent = "Time's up!";
      $('endStars').innerHTML = ART_CLOCK;
      $('endStats').innerHTML = `<span><b>${ordersShown}/${st.total}</b>served</span><span><b>x${Math.max(1, bestCombo)}</b>best combo</span>`;
      $('endNote').textContent = 'The customers got hungry. Try again?';
      const col = document.createElement('div');
      if ((prog.boost.chill || 0) > 0) col.appendChild(btn('primary orange', 'Iced tea: +20s', () => { prog.boost.chill--; save(); updateDock(); tLeft = 20; phase = 'play'; $('endSheet').hidden = true; frozenUntil = tNow + 3; SFX.chill(); sizzle(true); }));
      col.appendChild(btn('primary', 'Try again', () => load(levelId)));
      col.appendChild(btn('secondary', 'Levels', openLevels));
      row.appendChild(col);
      SFX.lose();
    }
    endTimer = setTimeout(() => { $('endSheet').hidden = false; }, win ? 300 : 100);
  }
  const ART_CLOCK = `<svg class="fail" viewBox="0 0 80 80"><g class="ring"><circle cx="40" cy="44" r="27" fill="#fff6e4" stroke="#7a3d12" stroke-width="5"/><circle cx="40" cy="44" r="21" fill="#ffe0b0"/><path d="M40 28v16l10 7" stroke="#e2462a" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M14 22a10 10 0 0 1 14-10M66 22a10 10 0 0 0-14-10" stroke="#7a3d12" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M24 70l-5 6M56 70l5 6" stroke="#7a3d12" stroke-width="5" stroke-linecap="round"/></g></svg>`;
  const ART_FULL = `<svg class="fail" viewBox="0 0 96 70"><rect x="6" y="14" width="84" height="48" rx="8" fill="#4f535c" stroke="#17181c" stroke-width="3"/><rect x="12" y="20" width="72" height="36" rx="5" fill="#b8360c"/>${[24, 40, 56, 72].map((x, i) => `<rect x="${x - 6}" y="${8 + (i % 2) * 3}" width="12" height="44" rx="6" fill="${['#c8452c', '#ffd23a', '#5b97d6', '#ff8a4c'][i]}" stroke="#3a1a0c" stroke-width="2.4"/>`).join('')}<path d="M48 0l3 6h-6z" fill="#ff3b2f"/></svg>`;
  function outOfRoom() {
    phase = 'stuck';
    GS.fail('stuck');
    const card = $('endCard'); card.classList.add('lose');
    $('endKicker').textContent = 'Level ' + levelId;
    $('endTitle').textContent = 'No room left!';
    $('endStars').innerHTML = ART_FULL; $('endStats').innerHTML = ''; $('endReward').hidden = true;
    $('endNote').textContent = 'Every grill is full. Use a helper to keep cooking, or start over.';
    const row = $('endRow'); row.innerHTML = '';
    const col = document.createElement('div');
    const can = (b) => (prog.boost[b] || 0) > 0 && !(levelId < BOOSTERS[b] && prog.unlocked <= BOOSTERS[b] && !devAll());
    const resume = (b) => () => { $('endSheet').hidden = true; phase = 'play'; useBooster(b); };
    if (can('burner') && !usedBurner) col.appendChild(btn('primary orange', 'Add a side grill', resume('burner')));
    if (can('tongs')) col.appendChild(btn('primary orange', 'Use tongs', resume('tongs')));
    if (can('shuffle')) col.appendChild(btn('primary orange', 'Toss the grills', resume('shuffle')));
    col.appendChild(btn('primary', 'Try again', () => load(levelId)));
    row.appendChild(col);
    $('endSheet').hidden = false; SFX.nope();
  }
  function btn(cls, label, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.onclick = () => { SFX.click(); fn(); }; return b; }

  // ---------- menus ----------
  $('bPause').onclick = () => { audio(); SFX.click(); if (phase === 'over') return; paused = true; $('pauseSheet').hidden = false; sizzle(false); };
  $('bResume').onclick = () => { SFX.click(); paused = false; $('pauseSheet').hidden = true; if (phase === 'play') sizzle(true); };
  $('bRestart').onclick = () => { SFX.click(); load(levelId); };
  $('bLevels').onclick = () => { SFX.click(); $('pauseSheet').hidden = true; openLevels(); };
  $('bClose').onclick = () => { SFX.click(); $('levelSheet').hidden = true; if (phase === 'over') $('endSheet').hidden = false; else { paused = false; if (phase === 'play') sizzle(true); } };
  const syncToggles = () => { $('bSound').setAttribute('aria-pressed', prog.sound); $('bMusic').setAttribute('aria-pressed', prog.music); };
  $('bSound').onclick = () => { prog.sound = !prog.sound; try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch { /* ignore */ } save(); syncToggles(); setMusic(prog.music); SFX.click(); };
  $('bMusic').onclick = () => { prog.music = !prog.music; save(); syncToggles(); audio(); setMusic(prog.music); SFX.click(); };
  syncToggles();
  function openLevels() {
    paused = true; sizzle(false);
    $('endSheet').hidden = true;
    const grid = $('levelGrid'); grid.innerHTML = '';
    let total = 0;
    for (let i = 1; i <= TOTAL; i++) {
      const s = prog.stars[i] || 0; total += s;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cell' + (LV[i - 1].hard ? ' hard' : '') + (i === levelId ? ' cur' : '');
      b.disabled = i > prog.unlocked && !devAll();
      b.innerHTML = `<b>${b.disabled ? '🔒' : i}</b><span class="s">${'★'.repeat(s)}${'<span style="opacity:.35">★</span>'.repeat(b.disabled ? 0 : 3 - s)}</span>`;
      b.onclick = () => { SFX.click(); load(i); };
      grid.appendChild(b);
    }
    $('totalStars').textContent = `★ ${total} / ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'play' && !paused) $('bPause').onclick(); });

  // ---------- tutorial & hints ----------
  const tut = { done: false };
  function currentHint() {
    if (hintMove && E.canPick(st, hintMove.a, hintMove.s) && E.canDrop(st, hintMove.b, hintMove.t)) return hintMove;
    const ms = E.moves(st);
    hintMove = ms[0] || null;
    return hintMove;
  }

  // ---------- drawing ----------
  function drawItemAt(c, cell, x, y, sw, sh, s, rot, alpha, sq, hold) {
    if (!spr) return;
    const f = E.food(cell);
    const showFoil = E.foil(cell) || (hold && hold.foil && tNow < hold.until);
    const iceN = Math.max(E.ice(cell), hold && hold.ice && tNow < hold.until ? hold.ice : 0);
    const img = f === E.COAL ? spr.coal : showFoil ? spr.foil : spr.foods[f];
    if (!img) return;
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.rotate(rot);
    const sy = 1 - sq * 0.18, sx = 1 + sq * 0.14;
    c.scale(s * sx, s * sy);
    c.drawImage(img, -sw / 2, -sh / 2, sw, sh);
    if (iceN > 0) {
      const w2 = sw * 1.08, h2 = sh * 0.86;
      c.fillStyle = iceN > 1 ? 'rgba(170,225,255,.62)' : 'rgba(190,235,255,.45)';
      rr(c, -w2 / 2, -h2 / 2, w2, h2, sw * 0.22); c.fill();
      c.strokeStyle = 'rgba(235,250,255,.95)'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = 'rgba(80,160,210,.6)'; c.lineWidth = 1; rr(c, -w2 / 2 + 3, -h2 / 2 + 3, w2 - 6, h2 - 6, sw * 0.18); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.75)';
      c.beginPath(); c.moveTo(-w2 * 0.32, -h2 * 0.4); c.lineTo(-w2 * 0.18, -h2 * 0.4); c.lineTo(-w2 * 0.34, h2 * 0.05); c.lineTo(-w2 * 0.42, h2 * 0.05); c.fill();
      if (iceN === 1) {
        c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(w2 * 0.1, -h2 * 0.45); c.lineTo(-w2 * 0.05, -h2 * 0.1); c.lineTo(w2 * 0.2, h2 * 0.05); c.lineTo(0, h2 * 0.35); c.moveTo(-w2 * 0.05, -h2 * 0.1); c.lineTo(-w2 * 0.3, h2 * 0.1); c.stroke();
      } else {
        c.fillStyle = 'rgba(255,255,255,.5)'; for (const [a, b2] of [[0.25, -0.3], [-0.2, 0.3], [0.3, 0.32]]) { c.beginPath(); c.arc(w2 * a, h2 * b2, 1.6, 0, 7); c.fill(); }
      }
    }
    c.restore();
  }

  function drawLidAt(c, x, y, w, h, f, lift, alpha) {
    c.save(); c.globalAlpha = alpha;
    c.translate(x + w / 2, y + h / 2 - lift * h * 0.9); c.rotate(-lift * 0.25);
    const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
    g.addColorStop(0, '#f3f5f9'); g.addColorStop(0.35, '#c4cad4'); g.addColorStop(0.7, '#9aa2ae'); g.addColorStop(1, '#6f7783');
    rr(c, -w / 2, -h / 2, w, h, w * 0.08); c.fillStyle = g; c.fill();
    c.lineWidth = 2.5; c.strokeStyle = '#3a3f49'; c.stroke();
    // ridges
    c.strokeStyle = 'rgba(60,66,78,.35)'; c.lineWidth = 1.2;
    for (const k of [-0.3, 0.3]) { c.beginPath(); c.moveTo(-w * 0.45, h * k); c.lineTo(w * 0.45, h * k); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, -w * 0.44, -h * 0.44, w * 0.88, h * 0.12, h * 0.06); c.fill();
    // handle
    c.fillStyle = '#4a4f5a'; rr(c, -w * 0.18, -h / 2 - h * 0.1, w * 0.36, h * 0.16, h * 0.08); c.fill(); c.strokeStyle = '#2a2e36'; c.lineWidth = 2; c.stroke();
    // strap and tag
    c.fillStyle = '#e2462a'; c.fillRect(-w * 0.07, -h / 2 + 2, w * 0.14, h - 4);
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-w * 0.05, -h / 2 + 2, w * 0.03, h - 4);
    const R = Math.min(h * 0.36, w * 0.2);
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = '#fff6e4'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#8f4a1a'; c.stroke();
    c.beginPath(); c.arc(0, 0, R - 4, 0, 7); c.strokeStyle = '#e2b47a'; c.lineWidth = 1.2; c.stroke();
    if (spr && f >= 0) { const s = spr.foods[f]; const ih = R * 1.75, iw = ih / 2; c.drawImage(s, -iw / 2, -ih / 2, iw, ih); }
    c.restore();
  }

  function drawGrill(i, t) {
    const G = st.g[i], r = gRect(i);
    const popAt = grillPop[i] || 0;
    const pt = clamp((tNow - popAt) / 0.45, 0, 1);
    if (tNow < popAt) return false;
    const sc = pt < 1 ? 0.6 + 0.4 * (1 + 2.2 * Math.pow(pt - 1, 3) + 1.2 * Math.pow(pt - 1, 2)) : 1;
    const pad = grillCache.pad;
    ctx.save();
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(sc, sc); ctx.translate(-r.w / 2, -r.h / 2);
    if (nopeG === i && tNow - nopeT < 0.35) ctx.translate(Math.sin((tNow - nopeT) * 60) * 5 * (1 - (tNow - nopeT) / 0.35), 0);
    ctx.globalAlpha = clamp(pt * 2, 0, 1);
    ctx.drawImage(grillCache.body, -pad, -pad, grillCache.body.width / dpr, grillCache.body.height / dpr);
    // animated embers
    const live = G.lid !== -1 || G.front.some((c) => c !== -1) || G.qi < G.q.length;
    heat[i] = lerp(heat[i] || 0, live ? 1 : 0.25, 0.03);
    const hv = heat[i];
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const m = r.w * 0.055;
    ctx.beginPath(); ctx.roundRect(m, m, r.w - m * 2, r.h - m * 2.2, r.w * 0.045); ctx.clip();
    for (let k = 0; k < 4; k++) {
      const ph = i * 1.9 + k * 2.3;
      const a = (0.22 + 0.14 * Math.sin(t * (1.3 + k * 0.37) + ph) + 0.06 * Math.sin(t * 5.1 + ph * 3)) * hv;
      const gx = r.w * (0.2 + k * 0.2), gy = r.h * (0.45 + 0.15 * Math.sin(ph)), R = r.w * 0.36;
      ctx.globalAlpha = clamp(a, 0, 1);
      ctx.drawImage(glowSpr, gx - R, gy - R, R * 2, R * 2);
    }
    ctx.restore();
    ctx.drawImage(grillCache.grate, -pad, -pad, grillCache.grate.width / dpr, grillCache.grate.height / dpr);
    // hover/target glow
    if (drag && drag.moved && hover === i) {
      const ok = G.lid === -1 && (G.front.includes(-1) || (i === drag.g));
      ctx.lineWidth = 4; ctx.strokeStyle = ok ? 'rgba(255,230,120,.95)' : 'rgba(255,70,60,.9)';
      ctx.shadowColor = ok ? '#ffcf3a' : '#ff3b2f'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.roundRect(-2, -2, r.w + 4, r.h + 4, r.w * 0.09); ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  function drawPlate(i) {
    const G = st.g[i];
    if (G.extra) return;
    const p = plateC(i), w = geo.w, ph = geo.ph;
    const left = G.q.length - G.qi;
    const bumpT = plateBump[i] ? clamp((tNow - plateBump[i]) / 0.4, 0, 1) : 1;
    const by = bumpT < 1 ? Math.sin(bumpT * Math.PI) * 5 : 0;
    const n = Math.min(4, Math.max(1, left));
    const rx = w * 0.4, ry = ph * 0.2;
    ctx.save();
    ctx.fillStyle = 'rgba(30,10,5,.4)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + ry + (n - 1) * 3.5 + 4, rx * 1.02, ry * 0.8, 0, 0, 7); ctx.fill();
    for (let k = n - 1; k >= 0; k--) {
      const y = p.y + k * 3.5 + by * (k === 0 ? 1 : 0);
      ctx.beginPath(); ctx.ellipse(p.x, y + 2, rx, ry, 0, 0, 7); ctx.fillStyle = '#c9c3d6'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(p.x, y, rx, ry, 0, 0, 7);
      const g = ctx.createLinearGradient(0, y - ry, 0, y + ry); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e4e0ee');
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#8a7f9c'; ctx.lineWidth = 1.2; ctx.stroke();
      if (k === 0) { ctx.beginPath(); ctx.ellipse(p.x, y + 1, rx * 0.7, ry * 0.62, 0, 0, 7); ctx.strokeStyle = 'rgba(150,140,170,.45)'; ctx.lineWidth = 1.4; ctx.stroke(); }
    }
    // next layer on the plate
    if (left > 0 && spr) {
      const layer = G.q[G.qi];
      const hidden = G.lid !== -1;
      for (let k = 0; k < 3; k++) {
        const c = layer[k]; if (c === -1) continue;
        const m = miniPos(i, k);
        if (hidden) {
          ctx.globalAlpha = 0.9; ctx.fillStyle = '#7d7590';
          ctx.beginPath(); ctx.ellipse(m.x, m.y + geo.sh * MINI * 0.1, geo.sw * MINI * 0.5, geo.sh * MINI * 0.42, 0, 0, 7); ctx.fill();
          ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.font = `900 ${Math.round(geo.sw * 0.45)}px Nunito`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', m.x, m.y + 2);
          continue;
        }
        drawItemAt(ctx, c, m.x, m.y - by, geo.sw, geo.sh, MINI, 0, 1, 0);
      }
    }
    if (left > 1) {
      const bx = p.x + rx * 0.98, byy = p.y + ry * 0.6;
      ctx.beginPath(); ctx.arc(bx, byy, 10, 0, 7); ctx.fillStyle = '#ff6b2c'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 11px Nunito'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+' + (left - 1), bx, byy + 0.5);
    }
    ctx.restore();
  }

  function stepVis(dt) {
    const seen = new Set();
    for (let i = 0; i < st.g.length; i++) {
      const G = st.g[i];
      for (let k = 0; k < 3; k++) {
        const id = G.ids[k]; if (!id) continue;
        seen.add(id);
        let v = vis.get(id);
        if (!v) { v = spawnVis(i, k, tNow, false); vis.set(id, v); }
        if (drag && drag.id === id && drag.moved) {
          const tx = drag.px, ty = drag.py - geo.sh * 0.18;
          v.vx = (tx - v.x) / Math.max(dt, 0.001) * 0.5; v.vy = (ty - v.y) / Math.max(dt, 0.001) * 0.5;
          v.rot = lerp(v.rot, clamp(v.vx * 0.0006, -0.35, 0.35), 0.25);
          v.x = lerp(v.x, tx, 0.55); v.y = lerp(v.y, ty, 0.55);
          v.s = lerp(v.s, 1.18, 0.3);
          continue;
        }
        if (tNow < v.at) continue;
        const p = slotPos(i, k);
        const ty = p.y - (v.lift ? geo.h * 0.16 : 0);
        const ts = v.lift ? 1.12 : 1;
        const K = v.rise ? 220 : 260, D = v.rise ? 16 : 20;
        v.vx += ((p.x - v.x) * K - v.vx * D) * dt; v.vy += ((ty - v.y) * K - v.vy * D) * dt;
        v.x += v.vx * dt; v.y += v.vy * dt;
        v.vs += ((ts - v.s) * 300 - v.vs * 16) * dt; v.s += v.vs * dt;
        v.vr += ((0 - v.rot) * 200 - v.vr * 10) * dt; v.rot += v.vr * dt;
        v.sq *= Math.pow(0.004, dt);
        if (v.rise && Math.abs(v.s - 1) < 0.02 && Math.abs(v.y - ty) < 1) v.rise = false;
      }
    }
    for (const id of vis.keys()) if (!seen.has(id)) vis.delete(id);
  }

  function drawItems() {
    if (!spr) return;
    let dragged = null;
    for (let i = 0; i < st.g.length; i++) {
      const G = st.g[i];
      if (G.lid !== -1 && !lidAnim[i]) continue;
      if (tNow < (grillPop[i] || 0)) continue;
      for (let k = 0; k < 3; k++) {
        const id = G.ids[k]; if (!id) continue;
        const v = vis.get(id); if (!v) continue;
        if (drag && drag.id === id) { dragged = [G.front[k], v]; continue; }
        if (v.lift) dragged = dragged || null;
        let x = v.x, y = v.y, rot = v.rot;
        if (tNow < v.at && v.rise) { /* still waiting on the plate */ }
        // hint wiggle
        if (hintMove && hintMove.a === i && hintMove.s === k && phase === 'play') rot += Math.sin(tNow * 14) * 0.08;
        // skewer shadow on the grate
        ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + 3, y + geo.sh * 0.42 * v.s, geo.sw * 0.35 * v.s, geo.sw * 0.12, 0, 0, 7); ctx.fill();
        if (v.lift && !(drag && drag.id === id)) {
          ctx.save(); ctx.shadowColor = '#ffe27a'; ctx.shadowBlur = 18;
          drawItemAt(ctx, G.front[k], x, y, geo.sw, geo.sh, v.s, rot, 1, v.sq, v.hold); ctx.restore();
        } else drawItemAt(ctx, G.front[k], x, y, geo.sw, geo.sh, v.s, rot, 1, v.sq, v.hold);
      }
    }
    for (const gh of ghosts) if (tNow < gh.until) drawItemAt(ctx, E.COAL, gh.x, gh.y, geo.sw, geo.sh, 1, 0, 1, 0);
    ghosts = ghosts.filter((g) => tNow < g.until);
    return dragged;
  }

  function drawLids() {
    for (let i = 0; i < st.g.length; i++) {
      const G = st.g[i], la = lidAnim[i];
      if (G.lid === -1 && !la) continue;
      if (tNow < (grillPop[i] || 0)) continue;
      const r = gRect(i);
      let lift = 0, alpha = 1;
      if (la) {
        const t = (tNow - la.at) / 0.7;
        if (t > 0) { lift = easeIO(t); alpha = 1 - clamp((t - 0.45) / 0.55, 0, 1); }
        if (t > 1) { delete lidAnim[i]; continue; }
        if (t < 0) lift = Math.sin(tNow * 40) * 0.01;
      }
      drawLidAt(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, G.lid !== -1 ? G.lid : la.f, lift, alpha);
    }
  }

  function drawFlyers() {
    const target = $('orders').getBoundingClientRect();
    const tx = target.left + 22, ty = target.top + target.height / 2;
    for (const fl of flyers) {
      const t = tNow - fl.at;
      if (t < 0) { // still sitting in place
        for (const p of fl.pts) drawItemAt(ctx, fl.f, p.x, p.y, geo.sw, geo.sh, 1, 0, 1, 0);
        continue;
      }
      if (t < 0.16) {
        const s = 1 + Math.sin(t / 0.16 * Math.PI) * 0.22;
        ctx.save(); ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 22 * (t / 0.16);
        for (const p of fl.pts) drawItemAt(ctx, fl.f, p.x, p.y, geo.sw, geo.sh, s, 0, 1, 0);
        ctx.restore();
      } else if (t < 0.36) {
        const k = easeIO((t - 0.16) / 0.2);
        ctx.save(); ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 22;
        fl.pts.forEach((p, j) => drawItemAt(ctx, fl.f, lerp(p.x, fl.mid.x, k), lerp(p.y, fl.mid.y, k) - Math.sin(k * Math.PI) * 18, geo.sw, geo.sh, 1 + 0.1 * k, (j - 1) * 0.3 * Math.sin(k * Math.PI), 1, 0));
        ctx.restore();
      } else if (!fl.done) {
        fl.done = true;
        const c = fl.combo;
        burst(fl.mid.x, fl.mid.y, 16 + Math.min(c, 6) * 3, ['#ffcf3a', '#fff', '#ff7a1a', '#ff7ac0']);
        ring(fl.mid.x, fl.mid.y, '#ffe27a', 8, geo.w * 0.6);
        sparks(fl.mid.x, fl.mid.y, 12);
        puff(fl.mid.x, fl.mid.y - 10, 6, 'steam');
        if (c >= 2) text(fl.mid.x, fl.mid.y - geo.h * 0.45, PRAISE[Math.min(c, PRAISE.length - 1)] || 'Combo x' + c, ['#fff3a0', '#ffcf3a', '#ff9a5a', '#ff7ac0'][Math.min(3, c - 2)], 22 + Math.min(c, 6) * 2);
        text(fl.mid.x, fl.mid.y - geo.h * 0.1, '+' + 10 * c, '#ffffff', 18);
        if (c >= 4) shake = Math.min(10, 3 + c);
        SFX.match(c);
        orderFly.push({ f: fl.f, x0: fl.mid.x, y0: fl.mid.y, at: tNow, tx, ty, cx: (fl.mid.x + tx) / 2 + rnd(-60, 60), cy: Math.min(fl.mid.y, ty) - 80 });
      }
    }
    flyers = flyers.filter((f) => !f.done);
    for (const o of orderFly) {
      const t = (tNow - o.at) / 0.6;
      if (t >= 1) {
        o.dead = true; ordersShown++; hud();
        const el = $('orders'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
        burst(o.tx, o.ty, 10, ['#ffcf3a', '#fff']); SFX.ding();
        continue;
      }
      const k = easeIO(t), u = 1 - k;
      const x = u * u * o.x0 + 2 * u * k * o.cx + k * k * o.tx, y = u * u * o.y0 + 2 * u * k * o.cy + k * k * o.ty;
      if (Math.random() < 0.7) parts.push({ k: 'trail', x, y, vx: 0, vy: 0, life: 0, max: 0.35, s: rnd(3, 6), c: '#ffe27a' });
      drawItemAt(ctx, o.f, x, y, geo.sw, geo.sh, lerp(1.1, 0.45, k), k * 6, 1, 0);
    }
    orderFly = orderFly.filter((o) => !o.dead);
  }

  function drawParts(dt) {
    for (const p of parts) {
      p.life += dt;
      const t = p.life / p.max;
      if (t >= 1) continue;
      if (p.k === 'smoke' || p.k === 'steam') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; p.s += dt * 14;
        ctx.globalAlpha = (p.k === 'steam' ? 0.55 : 0.22) * Math.sin(t * Math.PI);
        const R = p.s * 2.2;
        ctx.drawImage(smokeSpr, p.x - R, p.y - R, R * 2, R * 2);
      } else if (p.k === 'spark' || p.k === 'ember') {
        p.vy += (p.k === 'ember' ? -20 : 260) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = 1 - t; ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - t * 0.5), 0, 7); ctx.fill();
      } else if (p.k === 'star' || p.k === 'shard' || p.k === 'foil' || p.k === 'rock' || p.k === 'conf') {
        p.vy += (p.k === 'conf' ? 30 : 420) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += (p.vr || 0) * dt;
        if (p.k === 'conf') { p.vx += Math.sin(p.life * 5 + p.r) * 30 * dt; }
        ctx.globalAlpha = p.k === 'conf' ? clamp((1 - t) * 3, 0, 1) : 1 - t * t;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c;
        if (p.k === 'star') { ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5, rr2 = j % 2 ? p.s * 0.45 : p.s; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.fill(); }
        else if (p.k === 'conf') { ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * (0.5 + 0.5 * Math.abs(Math.sin(p.life * 8)))); }
        else if (p.k === 'shard') { ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.lineTo(p.s * 0.6, p.s * 0.5); ctx.lineTo(-p.s * 0.5, p.s * 0.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 1; ctx.stroke(); }
        else if (p.k === 'foil') { ctx.fillStyle = Math.sin(p.life * 20 + p.r) > 0 ? '#f4f6fa' : '#9aa2ae'; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); }
        else { ctx.beginPath(); ctx.moveTo(-p.s, -p.s * 0.4); ctx.lineTo(p.s * 0.3, -p.s); ctx.lineTo(p.s, p.s * 0.5); ctx.lineTo(-p.s * 0.2, p.s); ctx.fill(); }
        ctx.restore();
      } else if (p.k === 'ring') {
        const k = ease(t);
        ctx.globalAlpha = 1 - t; ctx.strokeStyle = p.c; ctx.lineWidth = 6 * (1 - t) + 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, lerp(p.r0, p.r1, k), 0, 7); ctx.stroke();
      } else if (p.k === 'text') {
        const k = ease(t * 2.5);
        ctx.globalAlpha = t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
        const s = p.s * (t < 0.15 ? 0.5 + 0.7 * ease(t / 0.15) * 1.1 : 1);
        ctx.font = `400 ${s}px 'Lilita One', Nunito, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const y = p.y - k * 30;
        ctx.lineWidth = 6; ctx.strokeStyle = '#4a1a08'; ctx.lineJoin = 'round'; ctx.strokeText(p.t, p.x, y);
        ctx.fillStyle = p.c; ctx.fillText(p.t, p.x, y);
      } else if (p.k === 'trail') {
        ctx.globalAlpha = (1 - t) * 0.8; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - t), 0, 7); ctx.fill();
      } else if (p.k === 'snow') {
        p.x += p.vx * dt + Math.sin(p.life * 3) * 0.5; p.y += p.vy * dt;
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9; ctx.fillStyle = '#eaf8ff'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    parts = parts.filter((p) => p.life < p.max);
    if (parts.length > 900) parts.splice(0, parts.length - 900);
  }

  function drawLanterns(t) {
    for (const l of lanterns) {
      const sw = Math.sin(t * 1.3 + l.p) * 0.06;
      ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(sw);
      ctx.strokeStyle = '#2a120a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 6); ctx.stroke();
      const gl = 0.5 + 0.15 * Math.sin(t * 3 + l.p);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = gl * 0.5;
      ctx.drawImage(glowSpr, -26, -6, 52, 52); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#2a120a'; ctx.fillRect(-5, 5, 10, 3); ctx.fillRect(-5, 26, 10, 3);
      const g = ctx.createRadialGradient(-2, 14, 1, 0, 17, 12); g.addColorStop(0, '#fff3c0'); g.addColorStop(0.5, l.c); g.addColorStop(1, '#5a1a0a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 17, 9, 10, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(60,20,10,.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(0, 17, 4, 10, 0, 0, 7); ctx.stroke();
      ctx.restore();
    }
  }

  function drawHand(t) {
    if (!spr || !spr.hand || phase !== 'play') return;
    let show = false;
    if (levelId === 1 && !tut.done && moveCount === 0) show = true;
    if (tNow - lastAct > (levelId <= 3 ? 6 : 12) && !drag) show = true;
    if (!show) { if (tNow - lastAct > 9 && !drag) currentHint(); return; }
    const m = currentHint(); if (!m) return;
    const a = slotPos(m.a, m.s), b = slotPos(m.b, m.t);
    const cyc = (t % 2.2) / 2.2;
    let k = 0, press = 0;
    if (cyc < 0.15) { k = 0; press = cyc / 0.15; } else if (cyc < 0.7) { k = easeIO((cyc - 0.15) / 0.55); press = 1; } else { k = 1; press = 1 - (cyc - 0.7) / 0.3; }
    const x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * 30;
    // ghost item under the hand
    if (cyc > 0.15 && cyc < 0.7) drawItemAt(ctx, st.g[m.a].front[m.s], x, y - geo.sh * 0.1, geo.sw, geo.sh, 1.05, 0, 0.55, 0);
    const hw = Math.max(40, geo.w * 0.36), hh = hw * 70 / 60;
    ctx.save(); ctx.globalAlpha = cyc > 0.9 ? 1 - (cyc - 0.9) / 0.1 : 1;
    ctx.translate(x - hw * 0.25, y + 4 + (1 - press) * 8); ctx.rotate(-0.25);
    ctx.drawImage(spr.hand, 0, 0, hw, hh);
    ctx.restore();
    if (press > 0.5 && cyc < 0.2) { ctx.globalAlpha = 0.6 * (1 - cyc / 0.2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(a.x, a.y, 14 + cyc * 120, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  }

  // ---------- main loop ----------
  let lastT = now(), emberAcc = 0, smokeAcc = 0;
  function frame() {
    requestAnimationFrame(frame);
    const tn = now();
    const dt = Math.min(0.05, tn - lastT); lastT = tn; tNow = tn;
    if (!st || !geo) return;
    // timers
    const due = timers.filter((x) => x.at <= tNow); timers = timers.filter((x) => x.at > tNow);
    due.forEach((x) => x.fn());
    // clock
    if (phase === 'play' && !paused) {
      if (frozenUntil <= tNow) {
        tLeft -= dt;
        if (tLeft <= 10 && Math.floor(tLeft) !== lastTick && tLeft > 0) { lastTick = Math.floor(tLeft); SFX.tick(); }
        if (tLeft <= 0) { tLeft = 0; finish(false); }
      }
    }
    if (paused) { /* keep drawing but freeze timers by pushing them */ for (const x of timers) x.at += dt; }
    updateTimerUI();
    // combo bar
    if (combo > 1) { const k = 1 - (tNow - comboT) / 6; if (k <= 0) { combo = 0; $('combo').hidden = true; } else $('cfill').style.transform = `scaleX(${k})`; }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    if (bgCache) ctx.drawImage(bgCache, 0, 0, VW, VH);
    drawLanterns(tNow);
    ctx.save();
    if (shake > 0) { ctx.translate(rnd(-shake, shake), rnd(-shake, shake)); shake = Math.max(0, shake - dt * 40); }
    const shown = st.g.map((_, i) => drawGrill(i, tNow));
    for (let i = 0; i < st.g.length; i++) if (shown[i]) drawPlate(i);
    stepVis(dt);
    const dragged = drawItems();
    drawLids();
    // ambient embers & smoke
    if (phase === 'play' || phase === 'intro') {
      emberAcc += dt; smokeAcc += dt;
      if (emberAcc > 0.12) {
        emberAcc = 0; const i = (Math.random() * st.g.length) | 0; const r = gRect(i);
        if (heat[i] > 0.5) parts.push({ k: 'ember', x: r.x + rnd(0.1, 0.9) * r.w, y: r.y + r.h * rnd(0.4, 0.8), vx: rnd(-12, 12), vy: rnd(-60, -25), life: 0, max: rnd(0.6, 1.4), s: rnd(0.8, 1.8), c: Math.random() < 0.5 ? '#ffb21e' : '#ff6b2c' });
      }
      if (smokeAcc > 0.35) {
        smokeAcc = 0; const i = (Math.random() * st.g.length) | 0; const G = st.g[i];
        const k = (Math.random() * 3) | 0;
        if (G.lid === -1 && G.front[k] !== -1) { const p = slotPos(i, k); parts.push({ k: 'smoke', x: p.x + rnd(-5, 5), y: p.y - geo.sh * 0.2, vx: rnd(-6, 6), vy: rnd(-28, -14), life: 0, max: rnd(1.2, 2), s: rnd(3, 6) }); }
      }
    }
    drawFlyers();
    drawParts(dt);
    if (dragged) {
      const [cell, v] = dragged;
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(v.x + 8, v.y + geo.sh * 0.62, geo.sw * 0.45, geo.sw * 0.15, 0, 0, 7); ctx.fill();
      drawItemAt(ctx, cell, v.x, v.y, geo.sw, geo.sh, v.s, v.rot, 1, 0, v.hold);
    }
    drawHand(tNow);
    ctx.restore();
  }

  // ---------- boot ----------
  layout();
  const start = Math.min(prog.last || 1, devAll() ? TOTAL : prog.unlocked);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (st) layout(); });
  load(clamp(start, 1, TOTAL));
  requestAnimationFrame(frame);
  // Test hook: screen positions of the suggested move.
  window.__hint = () => { const m = E.moves(st)[0]; if (!m) return null; const a = slotPos(m.a, m.s), b = slotPos(m.b, m.t); return { ax: a.x, ay: a.y, bx: b.x, by: b.y }; };
  if (new URLSearchParams(location.search).has('debug')) window.__dbg = { outOfRoom, finish, openLevels, setTime: (t) => { tLeft = t; } };
  // Allow ?level=N for testing.
  const qp = new URLSearchParams(location.search).get('level');
  if (qp) load(clamp(+qp, 1, TOTAL));
})();
