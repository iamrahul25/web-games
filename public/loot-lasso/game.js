/* Loot Lasso: draw one rope from Rocco around the loot he needs and back to him; it cinches and hauls it up. */
(() => {
  const E = window.LassoEngine, LV = window.LASSO_LEVELS, ART = window.LassoArt, TOTAL = LV.length;
  const { W, H, SURF, ROPE_R, SEG } = E;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const back = (t) => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const now = () => performance.now() / 1000;
  const TAU = Math.PI * 2;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const HARD = (i) => (i + 1) % 5 === 0;
  const meters = (px) => (px / E.PX_PER_M).toFixed(1) + 'm';

  // ---------- progress ----------
  const KEY = 'loot-lasso-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, seen: {}, sound: true, music: true };
  try { const p = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(prog, p); prog.seen = p.seen || {}; prog.stars = p.stars || {}; prog.best = p.best || {}; } catch { /* ignore */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch { /* ignore */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch { return false; } };

  // ---------- audio ----------
  let ac = null, master = null, musBus = null, scrapeGain = null, scrapeFilt = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
        musBus = ac.createGain(); musBus.gain.value = prog.music && prog.sound ? 0.5 : 0; musBus.connect(master);
        // continuous dirt scrape for the rope tip, volume follows the tip's speed
        const src = ac.createBufferSource(); src.buffer = nbuf(ac); src.loop = true;
        scrapeFilt = ac.createBiquadFilter(); scrapeFilt.type = 'bandpass'; scrapeFilt.frequency.value = 700; scrapeFilt.Q.value = 0.9;
        scrapeGain = ac.createGain(); scrapeGain.gain.value = 0;
        src.connect(scrapeFilt).connect(scrapeGain).connect(master); src.start();
      } catch { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d = 0.25, type = 'sine', g = 0.1, when = 0, slide, dest) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(dest || master); o.start(t); o.stop(t + d + 0.05);
  }
  let noiseBuf = null;
  function nbuf(a) { if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } return noiseBuf; }
  function noise(d = 0.15, g = 0.05, freq = 3000, when = 0, type = 'bandpass', q = 0.8, f1) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nbuf(a); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + d);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random()); s.stop(t + d + 0.05);
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1568, 1760, 2093, 2349, 2637];
  const SFX = {
    click: () => tone(700, 0.06, 'triangle', 0.05, 0, 900),
    tick: (k) => tone(PENTA[k % 5] * 0.5, 0.05, 'triangle', 0.022),
    bump: () => { tone(150, 0.08, 'sine', 0.07, 0, 90); noise(0.05, 0.03, 700, 0, 'lowpass'); },
    knot: () => { tone(330, 0.08, 'square', 0.035, 0, 520); tone(660, 0.14, 'triangle', 0.07, 0.06, 990); noise(0.12, 0.05, 2500); noise(0.45, 0.06, 600, 0.1, 'bandpass', 0.7, 3000); },
    creak: () => tone(rnd(85, 120), 0.3, 'sawtooth', 0.018, 0, rnd(60, 80)),
    clink: (k) => { tone(1700 + k * 140, 0.12, 'sine', 0.03); tone(2550 + k * 170, 0.08, 'sine', 0.018, 0.01); },
    heave: () => { tone(140, 0.22, 'triangle', 0.06, 0, 210); noise(0.25, 0.05, 400, 0, 'lowpass', 0.8); },
    pop: () => { tone(220, 0.14, 'sine', 0.15, 0, 700); noise(0.1, 0.07, 1800); },
    ding: (i) => { const f = PENTA[Math.min(i, PENTA.length - 1)]; tone(f, 0.32, 'triangle', 0.075); tone(f * 2, 0.25, 'sine', 0.028, 0.02); },
    win: () => {
      [0, 2, 4, 5].forEach((k, i) => tone(PENTA[k], 0.25, 'triangle', 0.08, i * 0.09));
      [5, 7, 9].forEach((k) => tone(PENTA[k], 0.9, 'triangle', 0.06, 0.38));
      tone(PENTA[3] / 2, 0.9, 'sine', 0.1, 0.38);
      noise(0.8, 0.05, 8000, 0.38, 'highpass', 0.4);
    },
    fail: () => { [392, 370, 349].forEach((f, i) => tone(f, 0.24, 'triangle', 0.08, i * 0.2)); tone(330, 0.7, 'triangle', 0.08, 0.6, 250); },
    nope: () => { tone(150, 0.22, 'square', 0.04); tone(142, 0.26, 'square', 0.04, 0.14); },
    snap: () => { noise(0.18, 0.16, 3200, 0, 'highpass', 0.7); tone(900, 0.14, 'square', 0.03, 0, 180); tone(200, 0.2, 'sine', 0.08, 0.02, 70); },
    burn: () => { noise(0.55, 0.12, 1600, 0, 'bandpass', 0.5, 600); noise(0.3, 0.06, 5000, 0.05, 'highpass', 1); tone(180, 0.3, 'sawtooth', 0.02, 0, 90); },
    cut: () => { for (let i = 0; i < 4; i++) tone(1500 + i * 220, 0.05, 'sawtooth', 0.03, i * 0.028, 800); noise(0.22, 0.1, 4200); },
    boom: () => { tone(95, 0.9, 'sine', 0.4, 0, 28); noise(1.2, 0.4, 500, 0, 'lowpass', 0.7, 80); noise(0.4, 0.18, 2200, 0.02); },
    fuse: () => { noise(0.9, 0.05, 6500, 0, 'highpass', 1); for (let i = 0; i < 6; i++) tone(2400 + Math.random() * 900, 0.03, 'square', 0.012, i * 0.13); },
    reel: () => tone(520, 0.1, 'triangle', 0.03, 0, 300),
    hint: () => [0, 2, 4, 7].forEach((k, i) => tone(PENTA[k + 2], 0.3, 'sine', 0.05, i * 0.07)),
    star: (i) => { tone(PENTA[4 + i * 2], 0.4, 'triangle', 0.08); tone(PENTA[6 + i * 2], 0.3, 'sine', 0.03, 0.04); },
    squeak: () => { tone(880, 0.09, 'sine', 0.07, 0, 1400); tone(1180, 0.12, 'sine', 0.06, 0.1, 1900); },
    out: () => { tone(220, 0.2, 'triangle', 0.07, 0, 110); noise(0.1, 0.04, 500, 0, 'lowpass'); },
    whoosh: () => noise(0.4, 0.07, 500, 0, 'bandpass', 0.8, 2600),
    sparkle: () => { for (let i = 0; i < 3; i++) tone(PENTA[8 + i] * 1.0, 0.12, 'sine', 0.02, i * 0.05); },
  };
  // light background tune: pentatonic plucks over a soft bass, quiet enough to sit under the effects
  let musStep = 0, musNext = 0;
  const CHORDS = [[0, 2, 4], [5, 7, 9], [3, 5, 7], [4, 6, 8]];
  function musicTick() {
    if (!ac || !prog.music || !prog.sound || document.hidden) return;
    const t = ac.currentTime;
    if (musNext < t - 0.5) musNext = t + 0.05;
    while (musNext < t + 0.25) {
      const bar = Math.floor(musStep / 8) % 4, beat = musStep % 8, ch = CHORDS[bar];
      const when = musNext - t;
      if (beat === 0 || beat === 4) tone(PENTA[ch[0]] / 4, 0.5, 'sine', 0.06, when, undefined, musBus);
      if (beat % 2 === 0 || Math.random() < 0.35) tone(PENTA[ch[(musStep * 7 + bar) % 3] + (beat > 4 ? 2 : 0)] / 2, 0.22, 'triangle', 0.028, when, undefined, musBus);
      musStep++; musNext += 0.19;
    }
  }
  setInterval(musicTick, 90);
  const setMusic = () => { if (musBus) musBus.gain.setTargetAtTime(prog.music && prog.sound ? 0.5 : 0, ac.currentTime, 0.2); };

  // ---------- layout ----------
  let VW = 0, VH = 0, dpr = 1, S = 1, OX = 0, OY = 0, bgCache = null, dug = null, dugCtx = null;
  const sprC = new Map();
  function layout() {
    VW = innerWidth; VH = innerHeight;
    dpr = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(VW * dpr); cv.height = Math.round(VH * dpr);
    const dockTop = $('dock').getBoundingClientRect().top || VH - 100;
    const bottom = Math.min(VH, dockTop - 14);
    const hudBottom = $('hud').getBoundingClientRect().bottom || 60;
    // the sky may sit behind the HUD; Rocco (from SURF-95 down) and the field must stay clear of it
    S = Math.min(VW / (W + 12), (bottom - hudBottom - 4) / (H - SURF + 95), 1.6);
    OX = (VW - W * S) / 2;
    OY = bottom - H * S;
    sprC.clear();
    if (L) { buildBg(); rebuildDug(); }
  }

  // ---------- sprites ----------
  function spr(key, size) {
    const px = Math.max(8, Math.round((size * S * dpr) / 4) * 4);
    const k = key + '@' + px;
    let c = sprC.get(k);
    if (!c) {
      const im = ART.IMG[key];
      if (!im || !im.complete || !im.naturalWidth) return null;
      c = document.createElement('canvas');
      c.width = px; c.height = Math.round(px * ART.aspect(key));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      sprC.set(k, c);
    }
    return c;
  }
  /** Draw a sprite centred at (x,y) in world units; size is its width. ay is the vertical anchor (0 top, 1 bottom). */
  function drawSpr(key, x, y, size, rot = 0, alpha = 1, sx = 1, sy = 1, ay = 0.5) {
    const c = spr(key, size); if (!c) return;
    const h = (size * c.height) / c.width;
    ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
    if (alpha !== 1) ctx.globalAlpha *= alpha;
    ctx.drawImage(c, -size / 2, -h * ay, size, h);
    ctx.restore();
  }
  const itemSize = (it) => it.r * 2.3;

  // ---------- themes & background ----------
  const THEMES = [
    { sky: ['#62c8ff', '#b8ecff', '#fff3d2'], far: '#f3d9a2', far2: '#e9c788', near: '#e2b46a', top: '#f2d18a', lip: '#b8843e', dirt: ['#b27c4a', '#8c5c34', '#5a381c'], band: 'rgba(80,40,12,.13)', peb: ['#d9ad78', '#6e4220', '#c99a66'], deco: 'desert' },
    { sky: ['#4fb6ff', '#aee2ff', '#eefbe2'], far: '#a7dc8e', far2: '#8ccf76', near: '#62b552', top: '#79c95a', lip: '#3a8a30', dirt: ['#98643c', '#724828', '#452814'], band: 'rgba(50,25,8,.14)', peb: ['#b88454', '#4e2e16', '#a87a50'], deco: 'meadow' },
    { sky: ['#ff8a5c', '#ffbd86', '#ffe6b4'], far: '#e08a5c', far2: '#c86f48', near: '#a9533a', top: '#d68a58', lip: '#8a4024', dirt: ['#8c5038', '#663826', '#3c1e14'], band: 'rgba(40,12,6,.16)', peb: ['#b0704e', '#45200f', '#9a5e42'], deco: 'canyon' },
  ];
  function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function buildBg() {
    const th = THEMES[L.theme];
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
    const g = c.getContext('2d');
    g.scale(dpr, dpr);
    const R = mulberry(1234 + L.index * 97);
    const sy = OY + SURF * S;
    const wx = (x) => OX + x * S, wy = (y) => OY + y * S;
    // sky
    const sk = g.createLinearGradient(0, 0, 0, sy); sk.addColorStop(0, th.sky[0]); sk.addColorStop(0.55, th.sky[1]); sk.addColorStop(1, th.sky[2]);
    g.fillStyle = sk; g.fillRect(0, 0, VW, sy + 4);
    // sun
    const sunX = wx(W * 0.82), sunY = wy(L.theme === 2 ? 92 : 40), sr = 26 * S;
    let rg = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sr * 4);
    rg.addColorStop(0, 'rgba(255,250,220,.75)'); rg.addColorStop(1, 'rgba(255,250,220,0)');
    g.fillStyle = rg; g.fillRect(sunX - sr * 4, sunY - sr * 4, sr * 8, sr * 8);
    g.fillStyle = L.theme === 2 ? '#fff0b8' : '#fff9d8'; g.beginPath(); g.arc(sunX, sunY, sr, 0, TAU); g.fill();
    // far ridges
    const ridge = (col, base, amp, f1, f2, ph, flat) => {
      g.fillStyle = col; g.beginPath(); g.moveTo(0, sy + 2);
      for (let x = 0; x <= VW + 4; x += 4) {
        const u = (x - OX) / S;
        let h = Math.sin(u * f1 + ph) * 0.6 + Math.sin(u * f2 + ph * 2.1) * 0.4;
        if (flat) h = h > 0.15 ? 0.7 + Math.sin(u * 0.05) * 0.04 : h * 0.5;
        g.lineTo(x, sy - (base + amp * h) * S);
      }
      g.lineTo(VW, sy + 2); g.closePath(); g.fill();
    };
    const flat = th.deco === 'canyon';
    ridge(th.far, 62, 26, 0.011, 0.023, 1.3, flat);
    ridge(th.far2, 40, 20, 0.016, 0.031, 4.1, flat);
    ridge(th.near, 16, 12, 0.021, 0.047, 2.2, false);
    // dirt
    const dg = g.createLinearGradient(0, sy, 0, VH);
    dg.addColorStop(0, th.dirt[0]); dg.addColorStop(0.45, th.dirt[1]); dg.addColorStop(1, th.dirt[2]);
    g.fillStyle = dg; g.fillRect(0, sy, VW, VH - sy);
    // strata
    for (let k = 0; k < 10; k++) {
      const by = SURF + 70 + k * 78 + R() * 20, thick = 10 + R() * 14, ph = R() * 10;
      g.fillStyle = th.band; g.beginPath();
      for (let x = -4; x <= VW + 4; x += 6) { const u = (x - OX) / S; g.lineTo(x, wy(by + Math.sin(u * 0.02 + ph) * 8 + Math.sin(u * 0.055 + ph) * 3)); }
      for (let x = VW + 4; x >= -4; x -= 6) { const u = (x - OX) / S; g.lineTo(x, wy(by + thick + Math.sin(u * 0.02 + ph + 0.4) * 8)); }
      g.closePath(); g.fill();
    }
    // pebbles
    const npeb = Math.round((VW / S) * ((VH - sy) / S) / 900);
    for (let i = 0; i < npeb; i++) {
      const x = R() * VW, y = sy + 18 * S + R() * (VH - sy), rr = (1.5 + R() * R() * 5) * S;
      g.fillStyle = th.peb[(R() * 3) | 0]; g.globalAlpha = 0.35 + R() * 0.4;
      g.beginPath(); g.ellipse(x, y, rr * 1.3, rr, R() * 3, 0, TAU); g.fill();
    }
    g.globalAlpha = 1;
    // fossils and roots
    const fossil = (x, y, s, kind) => {
      g.save(); g.translate(x, y); g.scale(s * S, s * S); g.globalAlpha = 0.22; g.strokeStyle = '#2a1408'; g.lineWidth = 1.6; g.fillStyle = 'rgba(255,240,210,.5)';
      if (kind === 0) { g.beginPath(); for (let a = 0; a < 14; a += 0.2) { const r = 1 + a * 0.75; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.stroke(); }
      else { g.beginPath(); g.moveTo(-8, 0); g.lineTo(8, 0); g.stroke(); for (let i = -6; i <= 6; i += 3) { g.beginPath(); g.moveTo(i, -4); g.lineTo(i, 4); g.stroke(); } }
      g.restore();
    };
    for (let i = 0; i < 7; i++) fossil(R() * VW, sy + (60 + R() * (H - SURF - 80)) * S, 0.8 + R() * 0.6, i % 2);
    if (th.deco === 'meadow') {
      g.strokeStyle = 'rgba(60,32,12,.35)'; g.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        let x = R() * VW, y = sy + 10 * S; g.lineWidth = (1 + R() * 1.5) * S; g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 14 * S; y += (6 + R() * 8) * S; g.lineTo(x, y); }
        g.stroke();
      }
    }
    // item sockets: a darker dug pocket under each item
    for (const it of L.items) {
      const x = wx(it.x), y = wy(it.y + 2), r = (it.r + 5) * S;
      const sg = g.createRadialGradient(x, y, r * 0.2, x, y, r);
      sg.addColorStop(0, 'rgba(30,14,4,.45)'); sg.addColorStop(0.7, 'rgba(30,14,4,.25)'); sg.addColorStop(1, 'rgba(30,14,4,0)');
      g.fillStyle = sg; g.beginPath(); g.ellipse(x, y, r * 1.05, r, 0, 0, TAU); g.fill();
    }
    // bedrock walls
    for (const w of L.walls) drawWall(g, wx(w.x), wy(w.y), w.w * S, w.h * S, R);
    // saw tracks
    for (const s of L.saws) {
      g.lineCap = 'round';
      const path = () => { g.beginPath(); if (s.kind === 'line') { g.moveTo(wx(s.ax), wy(s.ay)); g.lineTo(wx(s.bx), wy(s.by)); } else g.arc(wx(s.cx), wy(s.cy), s.R * S, 0, TAU); };
      path(); g.strokeStyle = 'rgba(25,10,4,.55)'; g.lineWidth = 12 * S; g.stroke();
      path(); g.strokeStyle = 'rgba(255,220,180,.22)'; g.lineWidth = 2 * S; g.setLineDash([6 * S, 6 * S]); g.stroke(); g.setLineDash([]);
      if (s.kind === 'line') for (const [x, y] of [[s.ax, s.ay], [s.bx, s.by]]) { g.fillStyle = '#4a4f58'; g.beginPath(); g.arc(wx(x), wy(y), 5 * S, 0, TAU); g.fill(); g.fillStyle = '#9aa2ad'; g.beginPath(); g.arc(wx(x) - S, wy(y) - S, 2 * S, 0, TAU); g.fill(); }
    }
    // ground strip
    const top = sy - 4 * S;
    g.fillStyle = th.lip; g.fillRect(0, top, VW, 18 * S);
    g.fillStyle = th.top; g.beginPath(); g.moveTo(0, top + 12 * S);
    for (let x = 0; x <= VW + 6; x += 6) g.lineTo(x, top + (11 + Math.sin(x * 0.19) * 1.4 + Math.sin(x * 0.07) * 1.2) * S);
    g.lineTo(VW, top - 2 * S); g.lineTo(0, top - 2 * S); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, top - 2 * S, VW, 2.2 * S);
    // field edges: the rope may not leave the field, so darken outside it
    if (OX > 1) {
      g.fillStyle = 'rgba(15,6,2,.32)';
      g.fillRect(0, sy + 14 * S, OX, VH); g.fillRect(OX + W * S, sy + 14 * S, VW - OX - W * S, VH);
      g.fillStyle = 'rgba(255,230,190,.12)'; g.fillRect(OX - 2 * S, sy + 14 * S, 2 * S, VH); g.fillRect(OX + W * S, sy + 14 * S, 2 * S, VH);
    }
    const fb = wy(H);
    if (fb < VH) { g.fillStyle = 'rgba(15,6,2,.28)'; g.fillRect(0, fb, VW, VH - fb); }
    // surface decoration, kept away from Rocco
    const ax = L.anchor.x;
    for (let i = 0; i < 9; i++) {
      const u = (R() * (VW + 80) - 40 - OX) / S;
      if (Math.abs(u - ax + 10) < 70) continue;
      const x = wx(u), y = top + 2 * S, s = (0.7 + R() * 0.5) * S;
      decor(g, th.deco, x, y, s, R);
    }
    bgCache = c;
  }
  function drawWall(g, x, y, w, h, R) {
    const r = Math.min(10 * S, h / 2, w / 2);
    const path = () => { g.beginPath(); g.roundRect(x, y, w, h, r); };
    g.save();
    path(); g.fillStyle = 'rgba(0,0,0,.3)'; g.translate(2 * S, 3 * S); g.fill(); g.translate(-2 * S, -3 * S);
    const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#9aa0aa'); gr.addColorStop(0.45, '#6b717c'); gr.addColorStop(1, '#40444d');
    path(); g.fillStyle = gr; g.fill();
    g.clip();
    g.fillStyle = 'rgba(255,255,255,.13)';
    for (let i = 0; i < (w * h) / (60 * S * S); i++) { g.beginPath(); g.arc(x + R() * w, y + R() * h, (0.8 + R() * 1.8) * S, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(25,28,34,.55)'; g.lineWidth = 1.6 * S; g.lineCap = 'round';
    for (let i = 0; i < Math.max(1, (w + h) / (40 * S)); i++) {
      let cx = x + R() * w, cy = y + R() * h; g.beginPath(); g.moveTo(cx, cy);
      for (let k = 0; k < 3; k++) { cx += (R() - 0.5) * 14 * S; cy += (R() - 0.5) * 10 * S; g.lineTo(cx, cy); }
      g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x, y, w, 3 * S);
    g.restore();
    path(); g.strokeStyle = '#1f2228'; g.lineWidth = 2.6 * S; g.stroke();
  }
  function decor(g, kind, x, y, s, R) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
    if (kind === 'desert') {
      if (R() < 0.6) {
        g.fillStyle = '#5aa04a'; g.strokeStyle = '#24481c'; g.lineWidth = 2;
        g.beginPath(); g.roundRect(-5, -34, 10, 34, 5); g.fill(); g.stroke();
        g.beginPath(); g.roundRect(-15, -22, 7, 14, 3.5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-15, -12, 12, 6, 3); g.fill();
        g.beginPath(); g.roundRect(8, -28, 7, 16, 3.5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(3, -16, 12, 6, 3); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-2, -30); g.lineTo(-2, -4); g.stroke();
      } else { g.fillStyle = '#c9a070'; g.strokeStyle = '#6e4a26'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, -5, 10, 6, 0, 0, TAU); g.fill(); g.stroke(); }
    } else if (kind === 'meadow') {
      g.strokeStyle = '#2f7a26'; g.lineWidth = 2; g.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 3, 0); g.quadraticCurveTo(i * 4, -8, i * 6, -14 - Math.abs(i) * -2); g.stroke(); }
      if (R() < 0.7) {
        const col = ['#ff6f91', '#ffd23a', '#ffffff', '#b28dff'][(R() * 4) | 0];
        g.strokeStyle = '#2f7a26'; g.beginPath(); g.moveTo(0, 0); g.lineTo(1, -20); g.stroke();
        g.fillStyle = col; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU; g.beginPath(); g.ellipse(1 + Math.cos(a) * 4, -21 + Math.sin(a) * 4, 3.4, 2.4, a, 0, TAU); g.fill(); }
        g.fillStyle = '#ffb020'; g.beginPath(); g.arc(1, -21, 2.4, 0, TAU); g.fill();
      }
    } else {
      g.fillStyle = '#7a5a3a'; g.strokeStyle = '#3a2210'; g.lineWidth = 1.6;
      if (R() < 0.5) { for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(-0.3 - i * 0.42) * 14, Math.sin(-0.3 - i * 0.42) * 12); g.stroke(); } }
      else { g.fillStyle = '#b8704a'; g.beginPath(); g.ellipse(0, -5, 11, 7, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-3, -8, 4, 2, 0, 0, TAU); g.fill(); }
    }
    g.restore();
  }
  // the groove the rope digs as it is laid
  let grooves = [];
  function rebuildDug() {
    dug = document.createElement('canvas'); dug.width = cv.width; dug.height = cv.height;
    dugCtx = dug.getContext('2d');
    dugCtx.setTransform(dpr * S, 0, 0, dpr * S, dpr * OX, dpr * OY);
    dugCtx.lineCap = 'round';
    for (const s of grooves) digSeg(s, true);
  }
  function digSeg(s, replay) {
    if (!replay) grooves.push(s);
    const g = dugCtx; if (!g) return;
    const w = s[4] || 13;
    g.strokeStyle = 'rgba(35,16,5,.30)'; g.lineWidth = w;
    g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke();
    g.strokeStyle = 'rgba(20,8,2,.22)'; g.lineWidth = w * 0.54;
    g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke();
  }

  // ---------- level state ----------
  let li = 0, L = null, est = null, sol = null, bud = null, items = [], state = 'idle';
  let pts = [], ropeLen = 0, lost = 0, undoStack = [], retractTo = -1, retractThen = null;
  let drawing = false, target = null, maxDepth = 0, tickAcc = 0, bumpT = 0, outT = 0;
  let hzT = 0, T = 0, sim = null, result = null, reveal = null, tries = 1, hintsLeft = 3, hintT = 0;
  let particles = [], debris = [], fliers = [], shake = 0, toastT = null, usedLen = 0;
  const rac = { pose: 'idle', blinkT: 2, jump: 0, lean: 0, soot: 0, happyT: 0 };
  const tut = { on: false, t: 0, path: null };
  const needEls = {};

  function loadLevel(i, quiet) {
    li = clamp(i, 0, TOTAL - 1);
    prog.last = li + 1; save();
    GS.level(li + 1);
    L = E.parse(LV[li], li);
    est = E.estimate(L);
    sol = E.solve(L);
    bud = E.budget(L, sol ? sol.len : est.ok ? est.est * 0.8 : 1500);
    items = L.items.map((it) => Object.assign({}, it, { hx: it.x, hy: it.y, px: it.x, py: it.y, nx: 0, ny: 0, nvx: 0, nvy: 0, ang: 0, cap: false, need: L.need.includes(it.type), alpha: 1, mark: 0 }));
    pts = []; ropeLen = 0; lost = 0; undoStack = []; retractTo = -1; retractThen = null;
    drawing = false; target = null; maxDepth = 0; hzT = 0; sim = null; result = null; reveal = null;
    particles = []; debris = []; fliers = []; grooves = []; hintT = 0; usedLen = 0;
    if (!quiet) { tries = 1; hintsLeft = 3; }
    Object.assign(rac, { pose: 'idle', jump: 0, lean: 0, soot: 0, happyT: 0 });
    state = 'draw';
    buildBg(); rebuildDug();
    buildNeed();
    $('lvl').textContent = 'Level ' + (li + 1);
    $('hardTag').hidden = !HARD(li);
    $('hintN').textContent = hintsLeft; $('bHint').classList.toggle('zero', hintsLeft === 0);
    const tk = (v) => (1 - v / bud.total) * 100 + '%';
    $('tick3').style.left = tk(bud.s3); $('tick2').style.left = tk(bud.s2);
    meterShown = -1;
    tut.on = LV[li].intro === 'tut' && !prog.stars[li + 1];
    tut.t = 0; tut.path = tut.on ? tutorialPath() : null;
    $('endSheet').hidden = true; $('levelSheet').hidden = true; $('pauseSheet').hidden = true;
    if (!quiet) {
      const intro = LV[li].intro;
      if (intro && !prog.seen[intro]) showIntro(intro, () => banner());
      else banner();
    }
  }

  function buildNeed() {
    const box = $('needIcons'); box.innerHTML = '';
    for (const k of Object.keys(needEls)) delete needEls[k];
    for (const t of L.need) {
      const n = items.filter((it) => it.type === t).length;
      const s = document.createElement('span'); s.className = 'ni'; s.dataset.left = n;
      const im = document.createElement('img'); im.src = ART.url(t); im.alt = E.NAMES[t];
      const b = document.createElement('b'); b.textContent = n;
      s.append(im, b); box.appendChild(s);
      needEls[t] = s;
    }
    $('needAva').src = ART.url('rac_idle');
  }

  function banner() {
    const b = $('banner');
    $('banLvl').textContent = 'Level ' + (li + 1);
    $('banSub').textContent = tut.on ? 'Drag from Rocco, around the gem, and back to him!' : LV[li].name;
    b.classList.toggle('hardb', HARD(li));
    b.hidden = false; b.classList.remove('out');
    clearTimeout(banner.t1); clearTimeout(banner.t2);
    banner.t1 = setTimeout(() => b.classList.add('out'), tut.on ? 2600 : 1500);
    banner.t2 = setTimeout(() => { b.hidden = true; }, tut.on ? 2950 : 1850);
    SFX.whoosh();
  }
  function hideBanner() { const b = $('banner'); if (!b.hidden) { b.classList.add('out'); clearTimeout(banner.t2); banner.t2 = setTimeout(() => { b.hidden = true; }, 350); } }

  const INTROS = {
    tut: { kick: 'How to play', title: 'Lasso the loot!', art: ['rac_idle', 'blue'], text: 'Drag a rope from Rocco, loop it around the treasure he asks for, and bring it back to him. The rope pulls tight and hauls everything inside. Leave the junk out!' },
    bunny: { kick: 'New friend', title: 'Rescue Pip!', art: ['bunny'], text: 'Pip the bunny is stuck underground. Whenever Pip is in a level, you must lasso Pip along with the gems.' },
    wall: { kick: 'New!', title: 'Bedrock', art: [], wall: true, text: 'The rope cannot dig through solid stone. Steer around it.' },
    thorn: { kick: 'Watch out!', title: 'Thorn bush', art: ['thorn'], text: 'Touch a thorn bush and your rope snaps. The cut piece is lost, so you have less rope left.' },
    bomb: { kick: 'Danger!', title: 'Bombs', art: ['bomb'], text: 'Never lasso a bomb: it blows up the whole haul. Keep bombs outside your loop.' },
    lava: { kick: 'Hot!', title: 'Lava pools', art: [], lava: true, text: 'Lava burns through the rope on touch. Go around the pools.' },
    saw: { kick: 'Watch out!', title: 'Saw blades', art: ['saw'], text: 'Saws cut any rope in their path, even rope you laid earlier. Keep your loop clear of their tracks, or close it fast.' },
    flame: { kick: 'Hot!', title: 'Fire vents', art: [], flame: true, text: 'Fire vents flare on and off. Rope inside a flame’s reach burns when it fires, so keep clear of it.' },
  };
  function showIntro(key, then) {
    const d = INTROS[key];
    $('introKick').textContent = d.kick; $('introTitle').textContent = d.title; $('introText').textContent = d.text;
    const art = $('introArt'); art.innerHTML = '';
    d.art.forEach((k, i) => { const im = document.createElement('img'); im.src = ART.url(k); im.alt = ''; if (i) im.className = 'sm'; art.appendChild(im); });
    if (d.wall || d.lava || d.flame) {
      const c = document.createElement('canvas'); c.width = 220; c.height = 120; c.style.cssText = 'width:200px;height:110px';
      const g = c.getContext('2d'); g.scale(220 / 200, 120 / 110);
      const p = (x, y) => ({ x, y });
      if (d.wall) { const S0 = S; S = 1; drawWall(g, 30, 40, 140, 30, mulberry(7)); S = S0; }
      if (d.lava) { g.save(); g.translate(30, 30); lavaShape(g, { x: 0, y: 0, w: 140, h: 44 }, 1, 0.5); g.restore(); }
      if (d.flame) { g.save(); flameShape(g, { x: 6, y: 55, dir: 1, len: 180 }, 1, 0.3); g.restore(); }
      void p;
      art.appendChild(c);
    }
    $('introSheet').hidden = false;
    $('bIntro').onclick = () => { SFX.click(); prog.seen[key] = 1; save(); $('introSheet').hidden = true; if (then) then(); };
  }

  // ---------- input ----------
  const toWorld = (e) => ({ x: (e.clientX - OX) / S, y: (e.clientY - OY) / S });
  let pid = null;
  cv.addEventListener('pointerdown', (e) => {
    audio();
    if (state !== 'draw' || retractTo >= 0 || pid !== null) return;
    const p = toWorld(e);
    pid = e.pointerId;
    try { cv.setPointerCapture(pid); } catch { /* ignore */ }
    hideBanner();
    if (tut.on) tut.t = -999;
    target = p;
    if (!pts.length) { pts = [{ x: L.anchor.x, y: L.anchor.y }]; ropeLen = 0; maxDepth = 0; }
    else {
      // grabbing the rope somewhere behind the tip rewinds it to there
      const tip = pts[pts.length - 1];
      if (dist(p, tip) > 26) {
        let best = -1, bd = 22;
        for (let k = 1; k < pts.length - 1; k++) { const d = dist(p, pts[k]); if (d < bd) { bd = d; best = k; } }
        if (best > 0) { truncate(best + 1); SFX.reel(); }
      }
    }
    undoStack.push(pts.length);
    drawing = true;
  });
  cv.addEventListener('pointermove', (e) => { if (e.pointerId === pid) target = toWorld(e); });
  const up = (e) => {
    if (e.pointerId !== pid) return;
    pid = null; drawing = false;
    if (undoStack.length && undoStack[undoStack.length - 1] >= pts.length) undoStack.pop();
    if (pts.length === 1) pts = [];
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('pauseSheet').hidden) $('bResume').onclick(); else if (state === 'draw') $('bPause').onclick(); }
    else if ((e.key === 'z' || e.key === 'Z') && state === 'draw') $('bUndo').onclick();
    else if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey) $('bReset').onclick();
  });

  function truncate(n) {
    n = Math.max(1, n);
    if (pts.length > n) pts.length = n;
    ropeLen = polyLen(pts);
  }
  function polyLen(p) { let s = 0; for (let i = 1; i < p.length; i++) s += dist(p[i - 1], p[i]); return s; }
  const avail = () => bud.total - lost;

  // ---------- drawing the rope ----------
  const ROPE_BLOCK = 7;     // how close the tip may come to rope already laid
  const RECENT = 12;        // the last points near the tip never block it
  const ANCHOR_FREE = 30;   // rope this close to Rocco never blocks, so the loop can be closed

  function resolve(c) {
    const A = L.anchor, n = pts.length;
    for (let iter = 0; iter < 5; iter++) {
      let moved = false;
      c.x = clamp(c.x, 8, W - 8); if (c.y > H - 8) c.y = H - 8;
      const nearA = Math.hypot(c.x - A.x, c.y - A.y) < ANCHOR_FREE;
      if (!nearA && c.y < SURF + 7) { c.y = SURF + 7; }
      if (c.y < A.y) c.y = A.y;
      for (const it of items) {
        const rr = it.r + ROPE_R, dx = c.x - it.hx, dy = c.y - it.hy, d = Math.hypot(dx, dy);
        if (d < rr) { const k = rr / (d || 1); c.x = it.hx + dx * k + 0.01; c.y = it.hy + dy * k; moved = true; it.nvx -= dx / (d || 1) * 0.8; it.nvy -= dy / (d || 1) * 0.8; bumpItem = it; }
      }
      for (const w of L.walls) { const q = E.rectPush(c.x, c.y, w, ROPE_R); if (q) { c.x = q.x; c.y = q.y; moved = true; } }
      for (let k = 1; k < n - RECENT; k++) {
        const p = pts[k];
        if (Math.hypot(p.x - A.x, p.y - A.y) < ANCHOR_FREE) continue;
        const dx = c.x - p.x, dy = c.y - p.y;
        if (dx > ROPE_BLOCK || dx < -ROPE_BLOCK || dy > ROPE_BLOCK || dy < -ROPE_BLOCK) continue;
        const d = Math.hypot(dx, dy);
        if (d < ROPE_BLOCK) { const kk = ROPE_BLOCK / (d || 1); c.x = p.x + dx * kk + 0.01; c.y = p.y + dy * kk; moved = true; }
      }
      if (!moved) return c;
    }
    return null;
  }
  let bumpItem = null;

  function hazardAt(x, y) {
    for (const t of L.thorns) if (Math.hypot(x - t.x, y - t.y) < t.r + 4) return { kind: 'thorn', x, y };
    for (const l of L.lavas) if (E.inRect(x, y, l, 2)) return { kind: 'lava', x, y };
    for (const s of L.saws) { const p = E.sawPos(s, hzT); if (Math.hypot(x - p.x, y - p.y) < s.r + 2) return { kind: 'saw', x, y }; }
    for (const f of L.flames) { const st = E.flameState(f, hzT); if (st.heat > 0.35 && E.inRect(x, y, E.flameRect(f, st.heat), 1)) return { kind: 'fire', x, y }; }
    return null;
  }

  function advance(dt) {
    const A = L.anchor;
    let n = pts.length;
    if (!target || !n) return;
    // dragging back over the rope rewinds it
    if (n > 8) {
      const tip = pts[n - 1];
      if (dist(target, tip) > 14) {
        for (let k = n - 5; k >= Math.max(1, n - 200); k--) {
          if (dist(target, pts[k]) < 10) { truncate(k + 1); if (T - lastReel > 0.08) { SFX.reel(); lastReel = T; } return; }
        }
      }
    }
    let budget = 2600 * dt, movedAll = 0, blocked = false;
    bumpItem = null;
    while (budget > 0.05) {
      n = pts.length;
      const tip = pts[n - 1];
      const dx = target.x - tip.x, dy = target.y - tip.y, d = Math.hypot(dx, dy);
      if (d < 0.6) break;
      const step = Math.min(3, d, budget);
      const c = resolve({ x: tip.x + (dx / d) * step, y: tip.y + (dy / d) * step });
      if (!c) { blocked = true; break; }
      const mv = Math.hypot(c.x - tip.x, c.y - tip.y);
      if (mv < 0.2) { blocked = true; break; }
      const prev = n >= 2 ? pts[n - 2] : null;
      const addLen = prev && dist(prev, tip) < SEG ? dist(prev, c) - dist(prev, tip) : mv;
      if (ropeLen + addLen > avail()) { outOfRope(); break; }
      const hz = hazardAt(c.x, c.y);
      if (hz) { cut(Math.max(1, n - 5), hz); return; }
      const dA = Math.hypot(c.x - A.x, c.y - A.y);
      maxDepth = Math.max(maxDepth, dA);
      if (ropeLen > 90 && maxDepth > 50 && dA < 18) { closeLoop(); return; }
      if (!prev || dist(prev, tip) >= SEG || n < 2) pts.push(c);
      else { pts[n - 1] = c; }
      digSeg([tip.x, tip.y, c.x, c.y]);
      ropeLen += addLen;
      budget -= mv; movedAll += mv;
      tickAcc += mv;
      if (Math.random() < mv * 0.06) dirtBurst(c.x, c.y, 1, 0.6);
    }
    if (tickAcc > 46) { tickAcc = 0; SFX.tick(Math.floor(ropeLen / 46)); }
    if (blocked && bumpItem && T - bumpT > 0.35) { bumpT = T; SFX.bump(); }
    tipSpeed = movedAll / Math.max(dt, 0.001);
  }
  let lastReel = 0, tipSpeed = 0;

  function outOfRope() {
    if (T - outT < 1.2) return;
    outT = T;
    SFX.out();
    const m = $('meter'); m.classList.remove('shake'); void m.offsetWidth; m.classList.add('shake');
    toast('Out of rope! Undo, or drag back over the rope.');
  }

  /** Cut the rope: keep points [0, k), the rest falls away and is lost. */
  function cut(k, hz) {
    k = clamp(k, 1, pts.length);
    const piece = pts.slice(Math.max(0, k - 1));
    const pl = polyLen(piece);
    if (piece.length >= 2) { debris.push(makeDebris(piece, hz.kind === 'lava' || hz.kind === 'fire')); lost += pl; }
    truncate(k);
    if (pts.length === 1) pts = [];
    drawing = false; pid = null;
    undoStack = undoStack.filter((v) => v <= pts.length);
    const msgs = { thorn: 'Ouch! The thorns snapped your rope.', lava: 'Sizzle! Lava burned your rope.', saw: 'Zzzt! The saw cut your rope.', fire: 'Whoosh! The fire burned your rope.' };
    if (hz.kind === 'thorn') { SFX.snap(); sparks(hz.x, hz.y, '#7ccf5e', 10); }
    else if (hz.kind === 'saw') { SFX.cut(); sparks(hz.x, hz.y, '#ffe27a', 16); }
    else { SFX.burn(); embers(hz.x, hz.y, 16); }
    shake = Math.max(shake, 5);
    toast(msgs[hz.kind] + ' ' + meters(pl) + ' lost.');
    if (avail() < 60) setTimeout(() => { if (state === 'draw') toast('Not enough rope left. Tap Restart to try again.'); }, 1600);
  }

  /** Moving hazards cut rope that is already laid. */
  function hazardsVsRope() {
    const n = pts.length; if (n < 2) return;
    for (const s of L.saws) {
      const p = E.sawPos(s, hzT), rr = s.r - 1;
      for (let k = 1; k < n; k++) {
        const a = pts[k - 1], b = pts[k];
        if (Math.min(a.x, b.x) > p.x + rr || Math.max(a.x, b.x) < p.x - rr || Math.min(a.y, b.y) > p.y + rr || Math.max(a.y, b.y) < p.y - rr) continue;
        if (E.segDist(p.x, p.y, a.x, a.y, b.x, b.y).d < rr) { cut(k, { kind: 'saw', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); return; }
      }
    }
    for (const f of L.flames) {
      const st = E.flameState(f, hzT); if (st.heat < 0.35) continue;
      const R = E.flameRect(f, st.heat);
      for (let k = 1; k < n; k++) if (E.inRect(pts[k].x, pts[k].y, R, 1)) { cut(k, { kind: 'fire', x: pts[k].x, y: pts[k].y }); return; }
    }
  }

  function retractStep(dt) {
    if (retractTo < 0) return;
    let left = (retractThen ? 3000 : 1500) * dt;
    while (left > 0 && pts.length > retractTo) {
      const n = pts.length, a = pts[n - 2], b = pts[n - 1];
      if (!a) { pts = []; break; }
      const d = dist(a, b);
      if (d <= left) { pts.pop(); left -= d; } else { b.x -= ((b.x - a.x) * left) / d; b.y -= ((b.y - a.y) * left) / d; left = 0; }
    }
    ropeLen = polyLen(pts);
    if (Math.random() < 0.25) SFX.tick(Math.floor(ropeLen / 40));
    if (pts.length <= retractTo) {
      retractTo = -1;
      if (pts.length <= 1) pts = [];
      const f = retractThen; retractThen = null; if (f) f();
    }
  }

  // ---------- closing and pulling ----------
  function closeLoop() {
    drawing = false; pid = null;
    const A = L.anchor;
    pts.push({ x: A.x, y: A.y });
    usedLen = polyLen(pts);
    const caps = items.filter((it) => E.pointInPoly(it.hx, it.hy, pts));
    caps.forEach((it) => { it.cap = true; });
    const needed = items.filter((it) => it.need);
    const missing = needed.filter((it) => !it.cap);
    const wrong = caps.filter((it) => !it.need);
    const bomb = wrong.some((it) => it.type === 'bomb');
    result = { caps, missing, wrong, bomb, win: !missing.length && !wrong.length && caps.length > 0 };
    tut.on = false;
    SFX.knot();
    state = 'closing'; closeT = 0;
    sim = buildSim(pts, caps);
    rac.pose = 'pull';
    sparkRing(A.x, A.y + 4);
  }
  let closeT = 0;

  function buildSim(p, caps) {
    const sp = 6, res = [{ x: p[0].x, y: p[0].y }];
    let prev = p[0], need = sp;
    for (let i = 1; i < p.length; i++) {
      const cur = p[i];
      let seg = dist(prev, cur);
      while (seg >= need) { const k = need / seg; const q = { x: prev.x + (cur.x - prev.x) * k, y: prev.y + (cur.y - prev.y) * k }; res.push(q); prev = q; seg = dist(prev, cur); need = sp; }
      need -= seg; prev = cur;
    }
    res.push({ x: p[p.length - 1].x, y: p[p.length - 1].y });
    const nodes = res.map((q) => ({ x: q.x, y: q.y, px: q.x, py: q.y, pin: false }));
    nodes[0].pin = nodes[nodes.length - 1].pin = true;
    const L0 = polyLen(res);
    caps.forEach((it) => { it.x = it.hx; it.y = it.hy; it.px = it.x; it.py = it.y; it.tx = it.x; it.ty = it.y; });
    items.forEach((it) => { if (!it.cap) { it.nvx = it.nvy = 0; } });
    return {
      nodes, d0: sp, f: 1, fMin: 0.02, speed: Math.max(650, L0 / 2.4), L0, stop: false, tightT: 0, t: 0, settleT: 0, acc: 0, done: false, creakT: 0, clinkT: 0,
      // haul: once the loop is snug, Rocco reels both ends in and drags the bundle up to the surface
      haul: false, hauled: false, haulT: 0, reelA: 0, reelB: 0, reeled: 0, reelV: 430, bestTop: Infinity, stallT: 0, tickT: 0,
    };
  }

  function simStep(h) {
    const k = sim, nodes = k.nodes, caps = result.caps, A = L.anchor;
    k.t += h;
    if (!k.stop) {
      const ramp = Math.min(1, k.t / 0.4);
      k.f = Math.max(k.fMin, k.f - (h * k.speed * ramp) / k.L0);
    }
    const rest = k.d0 * k.f;
    // haul: Rocco winds both ends of the rope in, so the snug loop drags the bundle up to him
    if (k.haul && !k.hauled) {
      k.haulT += h;
      let top = Infinity, cy = 0;
      for (const it of caps) { top = Math.min(top, it.y - it.r); cy += it.y; }
      if (top < k.bestTop - 0.4) { k.bestTop = top; k.stallT = 0; } else k.stallT += h;
      if (top <= SURF + 12 || k.stallT > 0.45 || k.haulT > 4.5 || nodes.length < 14) {
        k.hauled = true; k.settleT = 0;
        SFX.knot(); shake = Math.max(shake, 4);
        for (const it of caps) if (it.y - it.r < SURF + 30) dirtBurst(it.x, it.y - it.r, 5, 1.1);
      } else {
        const v = k.reelV * Math.min(1, k.haulT / 0.3) * h;
        k.reelA += v; k.reelB += v; k.reeled += 2 * v;
        while (k.reelA >= rest && nodes.length > 14) { nodes.splice(1, 1); k.reelA -= rest; }
        while (k.reelB >= rest && nodes.length > 14) { nodes.splice(nodes.length - 2, 1); k.reelB -= rest; }
        k.tickT -= h; if (k.tickT < 0) { k.tickT = 0.07; SFX.tick(Math.floor(k.reeled / 40)); }
      }
    }
    for (const n of nodes) {
      if (n.pin) continue;
      const vx = (n.x - n.px) * 0.86, vy = (n.y - n.py) * 0.86;
      n.px = n.x; n.py = n.y; n.x += vx; n.y += vy;
    }
    for (const it of caps) {
      const vx = (it.x - it.px) * 0.82, vy = (it.y - it.py) * 0.82;
      it.px = it.x; it.py = it.y; it.x += vx; it.y += vy;
    }
    const N = nodes.length;
    const restA = Math.max(0.2, rest - k.reelA), restB = Math.max(0.2, rest - k.reelB);
    const hauling = k.haul && !k.hauled, wn = hauling ? 0.5 : 0.7;
    for (let iter = 0; iter < 10; iter++) {
      // the rope pulls but never pushes: slack stays slack (sweep both ways so both ends feel the reel)
      for (let s = 0; s < N - 1; s++) {
        const i = iter & 1 ? N - 2 - s : s;
        const a = nodes[i], b = nodes[i + 1];
        const r = i === 0 ? restA : i === N - 2 ? restB : rest;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d <= r || d < 1e-6) continue;
        const wa = a.pin ? 0 : 1, wb = b.pin ? 0 : 1, ws = wa + wb; if (!ws) continue;
        const m = (d - r) / d / ws;
        a.x += dx * m * wa; a.y += dy * m * wa; b.x -= dx * m * wb; b.y -= dy * m * wb;
      }
      // rope wraps the captured items
      for (const it of caps) {
        const rr = it.r + 4, rr2 = rr * rr;
        for (let i = 0; i < N; i++) {
          const n = nodes[i];
          const dx = n.x - it.x; if (dx > rr || dx < -rr) continue;
          const dy = n.y - it.y; if (dy > rr || dy < -rr) continue;
          const d2 = dx * dx + dy * dy;
          if (d2 >= rr2 || d2 < 1e-8) continue;
          const d = Math.sqrt(d2), pen = rr - d, nx = dx / d, ny = dy / d;
          if (!n.pin) { n.x += nx * pen * wn; n.y += ny * pen * wn; it.x -= nx * pen * (1 - wn); it.y -= ny * pen * (1 - wn); }
          else { it.x -= nx * pen; it.y -= ny * pen; }
        }
      }
      // items push each other apart
      for (let a = 0; a < caps.length; a++) for (let b = a + 1; b < caps.length; b++) {
        const p = caps[a], q = caps[b], rr = p.r + q.r - 1;
        const dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 < 1e-8) continue;
        const d = Math.sqrt(d2), m = (rr - d) / d / 2;
        p.x -= dx * m; p.y -= dy * m; q.x += dx * m; q.y += dy * m;
      }
      // everything stays underground and inside the field
      for (const it of caps) {
        it.y = clamp(it.y, SURF + it.r + 4, H - it.r);
        it.x = clamp(it.x, it.r + 2, W - it.r - 2);
      }
      for (let i = 1; i < N - 1; i++) {
        const n = nodes[i];
        if (n.y < SURF + 2 && Math.abs(n.x - A.x) > 6) n.y = SURF + 2;
      }
      nodes[0].x = nodes[N - 1].x = A.x; nodes[0].y = nodes[N - 1].y = A.y;
    }
    // tension: once the rope is stretched around the haul, stop shortening it
    if (!k.stop) {
      let act = 0;
      for (let i = 0; i < N - 1; i++) act += Math.hypot(nodes[i + 1].x - nodes[i].x, nodes[i + 1].y - nodes[i].y);
      const ratio = act / Math.max(1e-6, rest * (N - 1));
      if (caps.length && ratio > 1.22) k.tightT += h; else k.tightT = Math.max(0, k.tightT - h);
      if (k.tightT > 0.12) { k.stop = true; k.f *= 1.08; }
    }
    // rolling, dust and sounds from the moving haul; the bundle ploughs a tunnel on its way up
    let vmax = 0;
    for (const it of caps) {
      const vx = it.x - it.px, vy = it.y - it.py, v = Math.hypot(vx, vy);
      vmax = Math.max(vmax, v);
      it.ang += vx * 0.03;
      if (v > 0.9 && Math.random() < (hauling ? 0.1 : 0.04)) dirtBurst(it.x, it.y + it.r * 0.6, 1, 0.5);
      if (hauling && Math.hypot(it.x - it.tx, it.y - it.ty) > 6) { digSeg([it.tx, it.ty, it.x, it.y, it.r * 1.6]); it.tx = it.x; it.ty = it.y; }
    }
    k.creakT -= h; k.clinkT -= h;
    if (k.creakT < 0 && (!k.stop || hauling)) { k.creakT = rnd(0.2, 0.4); SFX.creak(); }
    if (k.clinkT < 0 && vmax > 0.6 && caps.length > 1) { k.clinkT = rnd(0.12, 0.3); SFX.clink((Math.random() * 6) | 0); }
    // items left out of the loop are shoved aside by the rope and never end up inside it
    clearOutsiders(nodes, caps);
    if (k.stop || k.f <= k.fMin + 1e-4) {
      if (vmax < 0.08) k.settleT += h; else k.settleT = 0;
      if (!caps.length) { if (k.f <= k.fMin + 1e-4) k.done = true; }
      else if (!k.haul) { if (k.settleT > 0.14 || k.t > 7) { k.haul = true; k.settleT = 0; k.bestTop = Infinity; SFX.heave(); rac.jump = 0.35; } }
      else if (k.hauled && (k.settleT > 0.16 || k.haulT > 6)) k.done = true;
    }
    if (k.t > 14) k.done = true;
  }

  /** Keep every item that is not lassoed outside the rope: the rope pushes it along as it sweeps past,
      and anything squeezed into the loop slides out to the nearest free spot outside. */
  function clearOutsiders(nodes, caps) {
    const N = nodes.length;
    let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
    for (const n of nodes) { if (n.x < bx0) bx0 = n.x; if (n.x > bx1) bx1 = n.x; if (n.y < by0) by0 = n.y; if (n.y > by1) by1 = n.y; }
    const minRopeDist = (x, y, lim) => {
      let best = Infinity;
      for (let i = 0; i < N - 1; i++) {
        const a = nodes[i], b = nodes[i + 1];
        if (Math.min(a.x, b.x) > x + lim || Math.max(a.x, b.x) < x - lim || Math.min(a.y, b.y) > y + lim || Math.max(a.y, b.y) < y - lim) continue;
        const d = E.segDist(x, y, a.x, a.y, b.x, b.y).d; if (d < best) best = d;
      }
      return best;
    };
    const free = [];
    for (const it of items) {
      if (it.cap || it.alpha <= 0.01) continue;
      const rr = it.r + ROPE_R + 1;
      const ox = it.hx + it.nx, oy = it.hy + it.ny;
      let x = ox, y = oy;
      if (x + rr > bx0 && x - rr < bx1 && y + rr > by0 && y - rr < by1) {
        let trapped = E.pointInPoly(x, y, nodes);
        if (!trapped) {
          // pushed along by any stretch of rope it touches
          for (let pass = 0; pass < 3; pass++) {
            let moved = false;
            for (let i = 0; i < N - 1; i++) {
              const a = nodes[i], b = nodes[i + 1];
              if (Math.min(a.x, b.x) > x + rr || Math.max(a.x, b.x) < x - rr || Math.min(a.y, b.y) > y + rr || Math.max(a.y, b.y) < y - rr) continue;
              const s = E.segDist(x, y, a.x, a.y, b.x, b.y);
              if (s.d >= rr) continue;
              const d = Math.max(s.d, 1e-3), ux = s.d > 1e-3 ? (x - s.cx) / d : -(b.y - a.y), uy = s.d > 1e-3 ? (y - s.cy) / d : b.x - a.x;
              const ul = Math.hypot(ux, uy) || 1;
              x = s.cx + (ux / ul) * rr; y = s.cy + (uy / ul) * rr; moved = true;
            }
            if (!moved) break;
          }
          // squeezed between two stretches of rope (or shoved across one): find a way out instead
          trapped = E.pointInPoly(x, y, nodes) || minRopeDist(x, y, rr) < rr * 0.75;
          if (trapped) { x = ox; y = oy; }
        }
        if (trapped) {
          const cand = [];
          for (let i = 0; i < N - 1; i += 2) {
            const a = nodes[i], b = nodes[Math.min(N - 1, i + 2)];
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, tx = b.x - a.x, ty = b.y - a.y, tl = Math.hypot(tx, ty);
            if (tl < 1e-3) continue;
            for (const sg of [1, -1]) {
              const cx = clamp(mx - (ty / tl) * (rr + 2) * sg, it.r + 2, W - it.r - 2), cy = clamp(my + (tx / tl) * (rr + 2) * sg, SURF + it.r + 4, H - it.r);
              cand.push({ x: cx, y: cy, d: Math.hypot(cx - ox, cy - oy) });
            }
          }
          cand.sort((p, q) => p.d - q.d);
          let goal = null;
          for (let c = 0; c < cand.length && c < 90; c++) {
            const p = cand[c];
            if (E.pointInPoly(p.x, p.y, nodes) || minRopeDist(p.x, p.y, rr) < rr - 0.5) continue;
            goal = p; break;
          }
          if (goal) {
            const dx = goal.x - ox, dy = goal.y - oy, d = Math.hypot(dx, dy), step = Math.min(d, 11);
            if (d > 1e-3) { x = ox + (dx / d) * step; y = oy + (dy / d) * step; }
          }
        }
      }
      // a lassoed bundle on its way up shoulders loose junk aside too
      for (const c of caps) {
        const rr2 = c.r + it.r + 2, dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy);
        if (d < rr2) { const u = d > 1e-3 ? 1 / d : 0; x = c.x + (u ? dx * u : 0) * rr2; y = c.y + (u ? dy * u : 1) * rr2; }
      }
      for (const w of L.walls) { const q = E.rectPush(x, y, w, it.r); if (q) { x = q.x; y = q.y; } }
      x = clamp(x, it.r + 2, W - it.r - 2); y = clamp(y, SURF + it.r + 4, H - it.r);
      if (it.type !== 'bunny') it.ang += (x - ox) * 0.03;
      it.nx = x - it.hx; it.ny = y - it.hy;
      free.push(it);
    }
    // loose items do not pile on top of each other
    for (let a = 0; a < free.length; a++) for (let b = a + 1; b < free.length; b++) {
      const p = free[a], q = free[b], rr = p.r + q.r;
      const dx = q.hx + q.nx - p.hx - p.nx, dy = q.hy + q.ny - p.hy - p.ny, d = Math.hypot(dx, dy);
      if (d >= rr || d < 1e-3) continue;
      const m = (rr - d) / d / 2;
      p.nx -= dx * m; p.ny -= dy * m; q.nx += dx * m; q.ny += dy * m;
    }
  }

  // ---------- reveal ----------
  function startReveal() {
    state = 'reveal';
    const caps = result.caps;
    let cx = L.anchor.x, cy = SURF + 40;
    if (caps.length) { cx = caps.reduce((s, it) => s + it.x, 0) / caps.length; cy = caps.reduce((s, it) => s + it.y, 0) / caps.length; }
    reveal = { t: 0, cx, cy, kind: result.bomb ? 'bomb' : result.win ? 'win' : 'fail', step: 0, ropeA: 1 };
    if (reveal.kind === 'win') {
      SFX.pop(); rac.pose = 'happy'; rac.jump = 1;
      shake = 3;
      sparkRing(cx, cy, '#7dff8a');
    } else if (reveal.kind === 'fail') {
      SFX.nope(); rac.pose = 'sad';
      result.wrong.forEach((it) => { it.mark = 1; });
      result.missing.forEach((it) => { it.mark = 2; });
      result.missing.forEach((it) => { const el = needEls[it.type]; if (el) { el.classList.remove('miss'); void el.offsetWidth; el.classList.add('miss'); } });
    } else {
      SFX.fuse();
    }
  }

  function revealUpdate(dt) {
    const r = reveal; r.t += dt;
    if (r.kind === 'win') {
      if (r.step === 0 && r.t > 0.75) {
        r.step = 1;
        // send every item to its icon in the HUD
        const caps = result.caps.slice().sort((a, b) => a.y - b.y);
        caps.forEach((it, i) => {
          if (it.type === 'bunny') { fliers.push({ it, kind: 'hop', t: -i * 0.06 - 0.1, x0: it.x, y0: it.y, x1: L.anchor.x + 46, y1: SURF + 1, dur: 0.75 }); return; }
          const el = needEls[it.type]; const rc = el ? el.getBoundingClientRect() : { left: VW / 2, top: 20, width: 0, height: 0 };
          const x1 = (rc.left + rc.width / 2 - OX) / S, y1 = (rc.top + rc.height / 2 - OY) / S;
          fliers.push({ it, kind: 'fly', t: -i * 0.07, x0: it.x, y0: it.y, x1, y1, dur: 0.6 + Math.random() * 0.1, i });
        });
        SFX.whoosh();
      }
      if (r.step >= 1) r.ropeA = Math.max(0, r.ropeA - dt * 2.5);
      if (r.step === 1 && fliers.length === 0 && r.t > 1.2) { r.step = 2; r.endAt = r.t + 0.9; SFX.win(); confetti(); rac.jump = 1; }
      if (r.step === 2 && r.t > r.endAt) { r.step = 3; finishLevel(true); }
    } else if (r.kind === 'fail') {
      if (r.step === 0 && r.t > 0.6) { r.step = 1; SFX.fail(); }
      if (r.step === 1 && r.t > 2.0) { r.step = 2; finishLevel(false); }
    } else {
      // bomb: fizz, then boom
      const bombs = result.caps.filter((it) => it.type === 'bomb');
      if (r.step === 0) { bombs.forEach((b) => { if (Math.random() < 0.6) sparks(b.x + 8, b.y - 16, '#ffd23a', 1, 2); }); }
      if (r.step === 0 && r.t > 0.9) {
        r.step = 1; SFX.boom(); shake = 16; flash();
        rac.pose = 'sad'; rac.soot = 1;
        const b = bombs[0];
        explosion(b.x, b.y);
        // the haul and the rope fly apart
        for (const it of result.caps) { const a = Math.atan2(it.y - b.y, it.x - b.x) + rnd(-0.4, 0.4), sp = rnd(5, 9); it.vx = Math.cos(a) * sp; it.vy = Math.sin(a) * sp - 3; it.blown = true; if (it.type === 'bomb') it.alpha = 0; }
        const nodes = sim.nodes;
        for (let i = 0; i + 1 < nodes.length; i += 24) { const piece = nodes.slice(i, Math.min(nodes.length, i + 25)).map((n) => ({ x: n.x, y: n.y })); const dbr = makeDebris(piece, true); dbr.nodes.forEach((n) => { const a = Math.atan2(n.y - b.y, n.x - b.x); n.px = n.x - Math.cos(a) * 6; n.py = n.y - Math.sin(a) * 6; }); debris.push(dbr); }
        r.ropeA = 0;
      }
      if (r.step === 1) {
        for (const it of result.caps) if (it.blown) { it.x += it.vx; it.y += it.vy; it.vy += 0.35; it.vx *= 0.98; it.ang += it.vx * 0.05; it.alpha = Math.max(0, it.alpha - dt * 0.6); }
        if (r.t > 2.4) { r.step = 2; finishLevel(false); }
      }
    }
  }

  function finishLevel(win) {
    if (!win) GS.fail('lost');
    const lvl = li + 1;
    const sheet = $('endSheet'), card = $('endCard');
    card.classList.toggle('lose', !win);
    $('endKicker').textContent = 'Level ' + lvl;
    const stars = $('endStars'); stars.innerHTML = '';
    const stats = $('endStats'); stats.innerHTML = '';
    const note = $('endNote'); note.innerHTML = '';
    const row = $('endRow'); row.innerHTML = '';
    const btn = (label, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; b.onclick = () => { SFX.click(); fn(); }; row.appendChild(b); return b; };
    if (win) {
      const st = usedLen <= bud.s3 ? 3 : usedLen <= bud.s2 ? 2 : 1;
      const isBest = !prog.best[lvl] || usedLen < prog.best[lvl];
      prog.stars[lvl] = Math.max(prog.stars[lvl] || 0, st);
      GS.win(st);
      if (isBest) prog.best[lvl] = Math.round(usedLen);
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, lvl + 1));
      save();
      $('endTitle').textContent = ['Loot secured!', 'Nice haul!', 'Treasure!', 'Jackpot!', 'Shiny!'][(li + tries) % 5];
      for (let i = 0; i < 3; i++) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z"/>';
        if (i < st) { s.classList.add('got'); s.style.animationDelay = 0.25 + i * 0.22 + 's'; setTimeout(() => SFX.star(i), 300 + i * 220); }
        stars.appendChild(s);
      }
      const add = (v, l) => { const s = document.createElement('span'); const b = document.createElement('b'); b.textContent = v; s.append(b, l); stats.appendChild(s); };
      add(meters(usedLen), 'rope used');
      add(meters(prog.best[lvl]), isBest ? 'new best!' : 'best');
      note.textContent = st < 3 ? `Use ${meters(bud.s3)} of rope or less for 3 stars.` : lvl === TOTAL ? 'You found every treasure. Rocco is rich!' : '';
      btn('Replay', 'secondary', () => loadLevel(li));
      if (lvl < TOTAL) btn('Next level', 'primary', () => loadLevel(li + 1));
      else btn('Levels', 'primary', () => openLevels());
    } else {
      const icons = (list) => { const w = document.createElement('span'); w.className = 'icons'; [...new Set(list.map((it) => it.type))].forEach((t) => { const im = document.createElement('img'); im.src = ART.url(t); im.alt = E.NAMES[t]; w.appendChild(im); }); return w; };
      if (result.bomb) { $('endTitle').textContent = 'Kaboom!'; note.append('A bomb got into the lasso. Keep bombs outside your loop.'); }
      else if (!result.caps.length) { $('endTitle').textContent = 'Empty lasso!'; note.append('Your loop didn’t go around anything. Circle the loot Rocco needs.'); }
      else if (result.wrong.length) { $('endTitle').textContent = 'Wrong loot!'; note.append('Rocco doesn’t want ', icons(result.wrong), '. Leave it out of the loop.'); }
      else { $('endTitle').textContent = 'Missed some!'; note.append('Still in the ground: ', icons(result.missing), '. Get them all in one loop.'); }
      btn('Levels', 'secondary', () => openLevels());
      btn('Try again', 'primary', () => { tries++; loadLevel(li, true); banner(); });
    }
    sheet.hidden = false;
  }

  // ---------- effects ----------
  function dirtBurst(x, y, n, sp = 1) {
    const th = THEMES[L.theme];
    for (let i = 0; i < n; i++) particles.push({ x, y, vx: rnd(-1, 1) * 1.6 * sp, vy: rnd(-2.4, -0.6) * sp, g: 0.18, life: rnd(0.35, 0.6), t: 0, r: rnd(1.4, 3), c: i % 2 ? th.peb[0] : th.dirt[1], kind: 'dot' });
  }
  function sparks(x, y, c, n, sp = 4) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(1, sp); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: 0.12, life: rnd(0.3, 0.6), t: 0, r: rnd(1, 2.4), c, kind: 'spark' }); } }
  function embers(x, y, n) { for (let i = 0; i < n; i++) particles.push({ x: x + rnd(-6, 6), y, vx: rnd(-1, 1), vy: rnd(-3, -1), g: -0.02, life: rnd(0.5, 1), t: 0, r: rnd(2, 4.5), c: ['#ffd23a', '#ff7a1a', '#ff3b1a'][i % 3], kind: 'ember' }); for (let i = 0; i < 6; i++) particles.push({ x, y, vx: rnd(-0.5, 0.5), vy: rnd(-1.4, -0.6), g: -0.01, life: rnd(0.8, 1.3), t: 0, r: rnd(5, 9), c: '#3a3030', kind: 'smoke' }); }
  function sparkRing(x, y, c = '#fff6c8') { for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; particles.push({ x, y, vx: Math.cos(a) * 3.2, vy: Math.sin(a) * 3.2, g: 0, life: 0.45, t: 0, r: 2.4, c, kind: 'spark' }); } }
  function twinkle(x, y, s = 1) { particles.push({ x, y, vx: 0, vy: 0, g: 0, life: 0.7, t: 0, r: 5 * s, c: '#fff', kind: 'star' }); }
  function explosion(x, y) {
    for (let i = 0; i < 40; i++) { const a = rnd(0, TAU), v = rnd(2, 9); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.15, life: rnd(0.4, 0.9), t: 0, r: rnd(2, 5), c: ['#ffe27a', '#ff9a1a', '#ff4a1a', '#ffffff'][i % 4], kind: 'ember' }); }
    for (let i = 0; i < 14; i++) { const a = rnd(0, TAU), v = rnd(0.5, 2.5); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, g: -0.02, life: rnd(1, 1.6), t: 0, r: rnd(10, 22), c: '#2e2626', kind: 'smoke' }); }
    particles.push({ x, y, vx: 0, vy: 0, g: 0, life: 0.35, t: 0, r: 90, c: '#fff2b0', kind: 'blast' });
    dirtBurst(x, y, 24, 3);
  }
  function confetti() {
    const cols = ['#ffcf3a', '#ff5a7a', '#5ac8ff', '#7ee06a', '#b28dff', '#ff9a3a'];
    for (let i = 0; i < 90; i++) particles.push({ x: rnd(0, W), y: rnd(-80, -10), vx: rnd(-1.2, 1.2), vy: rnd(1, 3.5), g: 0.05, life: rnd(2.2, 3.4), t: 0, r: rnd(3, 5.5), c: cols[i % cols.length], kind: 'conf', a: rnd(0, TAU), va: rnd(-0.25, 0.25) });
  }
  function flash() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }
  function makeDebris(piece, burnt) {
    const nodes = piece.map((p) => ({ x: p.x, y: p.y, px: p.x + rnd(-0.5, 0.5), py: p.y }));
    const d0 = piece.length > 1 ? polyLen(piece) / (piece.length - 1) : 5;
    return { nodes, d0, t: 0, life: 1.3, burnt };
  }
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2300);
  }

  // ---------- update ----------
  let meterShown = -1, ambT = 0;
  function update(dt) {
    T += dt;
    if (state === 'draw') {
      hzT += dt;
      if (retractTo >= 0) retractStep(dt);
      else if (drawing) advance(dt);
      if (state === 'draw') hazardsVsRope();
      if (tut.on) tut.t += dt;
    } else tipSpeed = 0;
    if (scrapeGain && ac) scrapeGain.gain.setTargetAtTime(prog.sound && state === 'draw' && drawing ? Math.min(0.09, tipSpeed / 9000) : 0, ac.currentTime, 0.05);
    if (state === 'closing') { closeT += dt; if (closeT > 0.35) { state = 'cinch'; SFX.heave(); } }
    if (state === 'cinch') {
      sim.acc += Math.min(dt, 0.05);
      while (sim.acc >= 1 / 120 && !sim.done) { simStep(1 / 120); sim.acc -= 1 / 120; }
      rac.lean = lerp(rac.lean, 1, dt * 6);
      if (sim.done) startReveal();
    } else rac.lean = lerp(rac.lean, 0, dt * 5);
    if (state === 'reveal') revealUpdate(dt);
    // flying loot
    for (let i = fliers.length - 1; i >= 0; i--) {
      const f = fliers[i]; f.t += dt;
      if (f.t >= f.dur) {
        fliers.splice(i, 1);
        const el = needEls[f.it.type];
        if (el) { const left = Math.max(0, +el.dataset.left - 1); el.dataset.left = left; el.querySelector('b').textContent = left || '✓'; el.classList.toggle('done', !left); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
        if (f.kind === 'fly') {
          f.it.alpha = 0;
          SFX.ding(f.i % 12);
          sparks(f.x1, f.y1, '#fff6a0', 6, 2.5);
        } else { f.it.x = f.x1; f.it.y = f.y1; f.it.home = true; SFX.squeak(); dirtBurst(f.x1, f.y1, 8, 1.2); }
      }
    }
    // nudged items spring back home (while the rope is down, it holds them where it shoved them)
    const ropeGone = state === 'reveal' && reveal.ropeA <= 0.05;
    for (const it of items) {
      if (it.cap) continue;
      if (state === 'draw') {
        it.nvx += -it.nx * 0.12; it.nvy += -it.ny * 0.12; it.nvx *= 0.82; it.nvy *= 0.82;
        it.nx = clamp(it.nx + it.nvx, -8, 8); it.ny = clamp(it.ny + it.nvy, -8, 8);
      } else if (ropeGone) {
        it.nvx += -it.nx * 0.025; it.nvy += -it.ny * 0.025; it.nvx *= 0.84; it.nvy *= 0.84;
        it.nx += it.nvx; it.ny += it.nvy; it.ang *= 0.93;
      }
    }
    // particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]; p.t += dt;
      if (p.t >= p.life) { particles.splice(i, 1); continue; }
      p.x += p.vx; p.y += p.vy; p.vy += p.g;
      if (p.kind === 'conf') { p.vx *= 0.99; p.a += p.va; p.vy = Math.min(p.vy, 2.6); }
      if (p.kind === 'smoke') { p.vx *= 0.97; p.vy *= 0.97; }
    }
    // cut rope pieces fall away
    for (let i = debris.length - 1; i >= 0; i--) {
      const d = debris[i]; d.t += dt;
      if (d.t > d.life) { debris.splice(i, 1); continue; }
      for (const n of d.nodes) { const vx = (n.x - n.px) * 0.97, vy = (n.y - n.py) * 0.97; n.px = n.x; n.py = n.y; n.x += vx; n.y += vy + 0.22; }
      for (let it = 0; it < 4; it++) for (let k = 0; k < d.nodes.length - 1; k++) {
        const a = d.nodes[k], b = d.nodes[k + 1], dx = b.x - a.x, dy = b.y - a.y, dd = Math.hypot(dx, dy) || 1, m = (dd - d.d0) / dd / 2;
        a.x += dx * m; a.y += dy * m; b.x -= dx * m; b.y -= dy * m;
      }
    }
    // ambient sparkle on the gems
    ambT -= dt;
    if (ambT < 0 && (state === 'draw' || state === 'idle')) {
      ambT = rnd(0.25, 0.6);
      const gems = items.filter((it) => E.GEMS.includes(it.type));
      if (gems.length) { const g = gems[(Math.random() * gems.length) | 0]; twinkle(g.hx + rnd(-g.r, g.r) * 0.6, g.hy + rnd(-g.r, g.r) * 0.6, rnd(0.6, 1)); }
    }
    // Rocco
    rac.blinkT -= dt;
    if (rac.blinkT < -0.12) rac.blinkT = rnd(2, 4.5);
    rac.jump = Math.max(0, rac.jump - dt * 1.6);
    shake = Math.max(0, shake - dt * 30);
    // HUD meter
    if (L && bud) {
      const remain = Math.max(0, avail() - (state === 'draw' ? ropeLen : usedLen));
      const fr = remain / bud.total;
      if (Math.abs(fr - meterShown) > 0.001) {
        meterShown = fr;
        $('mfill').style.width = (fr * 100).toFixed(1) + '%';
        $('mnum').textContent = meters(remain);
        $('meter').classList.toggle('low', fr < 0.12 && state === 'draw');
        const used = bud.total - remain;
        $('tick3').classList.toggle('off', used > bud.s3);
        $('tick2').classList.toggle('off', used > bud.s2);
      }
    }
  }

  // ---------- render ----------
  function smoothPath(g, p) {
    g.beginPath();
    if (p.length < 2) return;
    g.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 1; i++) { const mx = (p[i].x + p[i + 1].x) / 2, my = (p[i].y + p[i + 1].y) / 2; g.quadraticCurveTo(p[i].x, p[i].y, mx, my); }
    g.lineTo(p[p.length - 1].x, p[p.length - 1].y);
  }
  /** A braided rope along a polyline. */
  function drawRope(p, alpha = 1, burnt = false, glow = 0) {
    if (p.length < 2) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    smoothPath(ctx, p);
    ctx.save(); ctx.translate(1.4, 2.4); ctx.strokeStyle = 'rgba(25,10,2,.35)'; ctx.lineWidth = 8.5; ctx.stroke(); ctx.restore();
    if (glow) { ctx.strokeStyle = `rgba(255,240,150,${0.55 * glow})`; ctx.lineWidth = 15; ctx.stroke(); }
    ctx.strokeStyle = burnt ? '#1a1410' : '#3a200e'; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = burnt ? '#4a3a30' : '#c48c48'; ctx.lineWidth = 5.4; ctx.stroke();
    ctx.setLineDash([3.2, 3.4]);
    ctx.strokeStyle = burnt ? '#2a2018' : '#8c5626'; ctx.lineWidth = 5.4; ctx.lineDashOffset = 0; ctx.stroke();
    ctx.strokeStyle = burnt ? '#6a5a50' : '#f2cf8e'; ctx.lineWidth = 1.5; ctx.lineDashOffset = 1.7; ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  function lavaShape(g, l, s, t) {
    const r = l.h / 2;
    g.save();
    g.beginPath(); g.roundRect(l.x - 3 * s, l.y - 3 * s, l.w + 6 * s, l.h + 6 * s, r + 3 * s); g.fillStyle = '#3a1408'; g.fill();
    g.beginPath(); g.roundRect(l.x, l.y, l.w, l.h, r); g.clip();
    const gr = g.createLinearGradient(0, l.y, 0, l.y + l.h); gr.addColorStop(0, '#ffcc3a'); gr.addColorStop(0.5, '#ff7a1a'); gr.addColorStop(1, '#d6300e');
    g.fillStyle = gr; g.fillRect(l.x, l.y, l.w, l.h);
    g.fillStyle = 'rgba(255,240,160,.7)';
    for (let i = 0; i < l.w / (14 * s); i++) {
      const x = l.x + ((i * 37.3 + t * 16 * s) % l.w), y = l.y + l.h * (0.3 + 0.4 * Math.sin(i * 1.7 + t * 1.3));
      g.beginPath(); g.ellipse(x, y, 6 * s, 2.4 * s, 0, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(140,30,8,.45)';
    for (let i = 0; i < l.w / (24 * s); i++) { const x = l.x + ((i * 53.7 - t * 9 * s) % l.w + l.w) % l.w; g.beginPath(); g.ellipse(x, l.y + l.h * 0.72, 8 * s, 3 * s, 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 3; i++) {
      const ph = (t * 0.7 + i * 0.37) % 1, x = l.x + l.w * ((i * 0.31 + 0.2) % 1), y = l.y + l.h * 0.5;
      g.strokeStyle = `rgba(255,250,200,${1 - ph})`; g.lineWidth = 1.5 * s; g.beginPath(); g.arc(x, y, (2 + ph * 6) * s, 0, TAU); g.stroke();
    }
    g.restore();
    g.strokeStyle = 'rgba(255,140,40,.35)'; g.lineWidth = 5 * s; g.beginPath(); g.roundRect(l.x - 6 * s, l.y - 6 * s, l.w + 12 * s, l.h + 12 * s, r + 6 * s); g.stroke();
  }
  function flameShape(g, f, heat, t, warn = 0) {
    const y = f.y, x = f.x, dir = f.dir;
    // nozzle
    g.save(); g.translate(x, y); g.scale(dir, 1);
    g.fillStyle = '#3a3f48'; g.strokeStyle = '#15171b'; g.lineWidth = 2;
    g.beginPath(); g.roundRect(-4, -12, 18, 24, 4); g.fill(); g.stroke();
    g.fillStyle = warn > 0 || heat > 0 ? `rgba(255,${120 + 100 * (1 - heat)},40,${0.5 + 0.5 * Math.max(warn, heat)})` : '#20232a';
    g.beginPath(); g.roundRect(10, -9, 6, 18, 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-2, -10, 12, 3);
    if (heat > 0) {
      const len = f.len * heat;
      for (let layer = 0; layer < 3; layer++) {
        const cols = [['rgba(255,80,20,.85)', 'rgba(255,60,10,0)'], ['rgba(255,170,30,.95)', 'rgba(255,140,20,0)'], ['rgba(255,250,200,.95)', 'rgba(255,240,180,0)']][layer];
        const hh = [13, 9, 5][layer], ll = len * [1, 0.85, 0.55][layer];
        const gr = g.createLinearGradient(14, 0, 14 + ll, 0); gr.addColorStop(0, cols[0]); gr.addColorStop(0.8, cols[0]); gr.addColorStop(1, cols[1]);
        g.fillStyle = gr; g.beginPath(); g.moveTo(14, -hh * 0.6);
        for (let k = 0; k <= 10; k++) { const u = k / 10; g.lineTo(14 + ll * u, -hh * (0.6 + 0.5 * Math.sin(u * 3)) * (1 - u * 0.7) - Math.sin(t * 30 + k * 2 + layer) * 2.2); }
        for (let k = 10; k >= 0; k--) { const u = k / 10; g.lineTo(14 + ll * u, hh * (0.6 + 0.5 * Math.sin(u * 3)) * (1 - u * 0.7) + Math.sin(t * 27 + k * 1.7 + layer) * 2.2); }
        g.closePath(); g.fill();
      }
    }
    g.restore();
  }
  function drawItem(it, x, y, rot = 0, alpha = 1, sc = 1) {
    const key = it.type === 'bunny' ? (it.home || (state === 'reveal' && reveal && reveal.kind === 'win') ? 'bunnyHappy' : 'bunny') : it.type;
    let sx = sc, sy = sc, r = rot;
    if (it.type === 'bunny' && !it.home && !it.cap) { r += Math.sin(T * 30) * 0.03; }
    if (it.type === 'bunny' && it.home) { const b = Math.abs(Math.sin(T * 6)); y -= b * 6; sy *= 1 + (1 - b) * 0.05; }
    drawSpr(key, x, y, itemSize(it) * (it.type === 'bunny' ? 1.25 : 1), r, alpha, sx, sy);
    if (it.type === 'bomb' && alpha > 0.1) {
      const fx = x + Math.cos(rot - 0.9) * it.r * 1.05, fy = y + Math.sin(rot - 0.9) * it.r * 1.05;
      ctx.fillStyle = `rgba(255,${200 + Math.random() * 55 | 0},80,${0.7 + Math.random() * 0.3})`;
      ctx.beginPath(); ctx.arc(fx, fy, 2 + Math.random() * 1.6, 0, TAU); ctx.fill();
    }
  }
  function drawRaccoon() {
    const A = L.anchor, x = A.x - 18, y = SURF + 1;
    const jump = Math.sin(rac.jump * Math.PI) * 18 * (rac.jump > 0 ? 1 : 0);
    const lean = -0.2 * rac.lean + (state === 'cinch' ? Math.sin(T * 22) * 0.025 : 0);
    let pose = rac.pose;
    if (pose === 'idle' && rac.blinkT < 0) pose = 'blink';
    const breathe = 1 + Math.sin(T * 2.4) * 0.015;
    // the rope coil piles up at Rocco's feet as he pulls
    const coil = sim ? clamp(1 - sim.f + sim.reeled / sim.L0, 0, 1) * (reveal && reveal.kind === 'bomb' && reveal.step ? 0 : 1) : 0;
    if (coil > 0.02) {
      const cx = x - 34, cy = y - 3;
      for (let i = 0; i < Math.ceil(coil * 5); i++) {
        ctx.strokeStyle = '#3a200e'; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.ellipse(cx, cy - i * 3.2, 15 - i * 0.6, 5.5, 0, 0, TAU); ctx.stroke();
        ctx.strokeStyle = '#c48c48'; ctx.lineWidth = 4; ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(x, y - jump);
    ctx.rotate(lean);
    ctx.fillStyle = 'rgba(20,10,2,.25)'; ctx.beginPath(); ctx.ellipse(0, 0, 24, 5, 0, 0, TAU); ctx.fill();
    drawSpr('rac_' + pose, 0, 0, 64, 0, 1, 1, breathe, 0.99);
    if (rac.soot) {
      ctx.fillStyle = 'rgba(25,20,20,.55)';
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(Math.sin(i * 2.3) * 16, -60 + Math.cos(i * 1.7) * 12, 6 + (i % 3) * 2, 0, TAU); ctx.fill(); }
      if (Math.random() < 0.1) particles.push({ x: x + rnd(-12, 12), y: y - 80, vx: rnd(-0.3, 0.3), vy: -0.6, g: -0.01, life: 1, t: 0, r: rnd(4, 7), c: '#4a4040', kind: 'smoke' });
    }
    ctx.restore();
    // the rope from Rocco's paws into the ground
    const hx = x + Math.sin(lean) * 28 + (rac.pose === 'pull' ? 2 : 0), hy = y - jump - Math.cos(lean) * 26;
    const ropeVisible = (state === 'draw' && pts.length) || state === 'closing' || state === 'cinch' || (state === 'reveal' && reveal.ropeA > 0.05);
    if (ropeVisible && rac.pose !== 'happy') {
      const wob = state === 'cinch' ? Math.sin(T * 40) * 1.2 : 0;
      drawRope([{ x: hx, y: hy }, { x: (hx + A.x) / 2 + wob, y: (hy + A.y) / 2 }, { x: A.x, y: A.y }], state === 'reveal' ? reveal.ropeA : 1);
    } else if (state === 'draw' && !pts.length) {
      // rope end waiting in Rocco's paws
      const sw = Math.sin(T * 2.2) * 3;
      drawRope([{ x: hx, y: hy }, { x: hx + 6 + sw * 0.5, y: hy + 10 }, { x: A.x + sw, y: A.y + 2 }]);
      tipKnot(A.x + sw, A.y + 2, 1 + Math.sin(T * 5) * 0.08, true);
    }
    // a hole where the rope enters the ground
    ctx.fillStyle = 'rgba(30,14,4,.55)'; ctx.beginPath(); ctx.ellipse(A.x, A.y + 4, 8, 3, 0, 0, TAU); ctx.fill();
  }
  function tipKnot(x, y, s = 1, glow = false) {
    if (glow) {
      const r = 14 + Math.sin(T * 6) * 3;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(255,245,180,.7)'); g.addColorStop(1, 'rgba(255,245,180,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#3a200e'; ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d9a35a'; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#8c5626'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(0, 0, 2.4, 0.4, 4.2); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-1.4, -1.6, 1.3, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawSaw(s) {
    const p = E.sawPos(s, hzT), rot = hzT * (s.kind === 'orbit' ? 14 : 12);
    ctx.fillStyle = 'rgba(15,6,2,.35)'; ctx.beginPath(); ctx.ellipse(p.x + 2, p.y + 4, s.r, s.r * 0.9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, s.r + 3, rot % TAU, (rot % TAU) + 1.2); ctx.stroke();
    drawSpr('saw', p.x, p.y, s.r * 2.2, rot);
    if (state === 'draw' && Math.random() < 0.15) sparks(p.x + rnd(-s.r, s.r), p.y + s.r * 0.8, '#ffe27a', 1, 2);
  }
  function drawHint() {
    if (hintT <= 0) return;
    const a = Math.min(1, hintT / 0.5) * Math.min(1, (4.5 - hintT) / 0.3);
    ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const paths = sol ? [sol.path.filter((_, i, arr) => i % 2 === 0 || i === arr.length - 1)] : est && est.ok ? est.tree : [];
    for (const p of paths) {
      smoothPath(ctx, p); ctx.strokeStyle = 'rgba(255,240,150,.3)'; ctx.lineWidth = 14; ctx.stroke();
      smoothPath(ctx, p); ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 3.5; ctx.setLineDash([2, 9]); ctx.lineDashOffset = -T * 40; ctx.stroke(); ctx.setLineDash([]);
    }
    for (const it of items) {
      const pulse = 1 + Math.sin(T * 7) * 0.08;
      ctx.lineWidth = 3;
      ctx.strokeStyle = it.need ? '#7dff8a' : '#ff5a4a';
      ctx.beginPath(); ctx.arc(it.hx, it.hy, (it.r + 6) * pulse, 0, TAU); ctx.stroke();
      if (!it.need) { ctx.beginPath(); ctx.moveTo(it.hx - it.r * 0.7, it.hy - it.r * 0.7); ctx.lineTo(it.hx + it.r * 0.7, it.hy + it.r * 0.7); ctx.stroke(); }
    }
    ctx.restore();
  }
  function tutorialPath() {
    const gem = L.items.find((it) => L.need.includes(it.type));
    const A = L.anchor, R = 38;
    // down the left side, under the gem, up the right side, back to Rocco
    const loop = [{ x: A.x, y: A.y }, { x: A.x - 6, y: SURF + 24 }];
    for (let a = -Math.PI * 0.62; a <= Math.PI * 1.62; a += 0.12) loop.push({ x: gem.x + Math.cos(a + Math.PI) * R, y: gem.y + Math.sin(a + Math.PI) * R * 0.95 });
    loop.push({ x: A.x + 6, y: SURF + 24 }, { x: A.x, y: A.y });
    return loop;
  }
  function drawTutorial() {
    if (!tut.on || tut.t < 0 || !tut.path || pts.length) return;
    const p = tut.path, tot = polyLen(p), cyc = 3.2, u = (tut.t % (cyc + 0.8)) / cyc;
    if (u > 1) return;
    let left = tot * u; const shown = [p[0]];
    let hx = p[0].x, hy = p[0].y;
    for (let i = 1; i < p.length; i++) { const d = dist(p[i - 1], p[i]); if (left >= d) { shown.push(p[i]); left -= d; hx = p[i].x; hy = p[i].y; } else { const k = left / d; hx = lerp(p[i - 1].x, p[i].x, k); hy = lerp(p[i - 1].y, p[i].y, k); shown.push({ x: hx, y: hy }); break; } }
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    smoothPath(ctx, shown); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 5; ctx.setLineDash([1, 10]); ctx.stroke(); ctx.setLineDash([]);
    // a pointing hand
    ctx.translate(hx + 8, hy + 10); ctx.rotate(-0.4);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a200e'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(-5, -16, 10, 22, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-9, 0, 24, 20, 8); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!L || !bgCache) return;
    const sx = shake ? rnd(-shake, shake) : 0, sy = shake ? rnd(-shake, shake) : 0;
    ctx.setTransform(1, 0, 0, 1, sx * dpr, sy * dpr);
    ctx.drawImage(bgCache, 0, 0);
    // clouds
    ctx.setTransform(dpr, 0, 0, dpr, sx * dpr, sy * dpr);
    const skyBottom = OY + (SURF - 40) * S;
    for (let i = 0; i < 4; i++) {
      const span = VW + 240, cx = ((i * 0.27 * span + T * (6 + i * 2.5)) % span) - 120, cy = Math.min(skyBottom, OY + (30 + i * 22) * S) - 20 * S;
      if (cy < -20) continue;
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      const s = (0.8 + (i % 2) * 0.35) * S;
      ctx.beginPath(); ctx.arc(cx, cy, 13 * s, 0, TAU); ctx.arc(cx + 15 * s, cy - 7 * s, 15 * s, 0, TAU); ctx.arc(cx + 32 * s, cy, 12 * s, 0, TAU); ctx.ellipse(cx + 16 * s, cy + 4 * s, 26 * s, 9 * s, 0, 0, TAU); ctx.fill();
    }
    ctx.setTransform(1, 0, 0, 1, sx * dpr, sy * dpr);
    if (dug) ctx.drawImage(dug, 0, 0);
    ctx.setTransform(dpr * S, 0, 0, dpr * S, dpr * (OX + sx), dpr * (OY + sy));

    for (const l of L.lavas) lavaShape(ctx, l, 1, T);
    for (const t of L.thorns) drawSpr('thorn', t.x, t.y, t.r * 2.7, Math.sin(T * 1.6 + t.x) * 0.06);
    // items in the ground (and anything left behind)
    for (const it of items) {
      if (it.cap && state !== 'draw') continue;
      const wob = it.type === 'bunny' ? 0 : Math.min(0.25, Math.hypot(it.nx, it.ny) * 0.02) + it.ang;
      drawItem(it, it.hx + it.nx, it.hy + it.ny, wob);
      if (it.mark === 2 && state === 'reveal') {
        ctx.strokeStyle = `rgba(255,70,50,${0.6 + Math.sin(T * 10) * 0.4})`; ctx.lineWidth = 3.5; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.arc(it.hx + it.nx, it.hy + it.ny, it.r + 7, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    // the rope
    if (state === 'draw') {
      if (pts.length >= 2) drawRope(pts);
      if (pts.length) {
        const tip = pts[pts.length - 1];
        // when the tip is close to Rocco, show where the loop will close
        if (ropeLen > 90 && maxDepth > 50) {
          const d = Math.hypot(tip.x - L.anchor.x, tip.y - L.anchor.y);
          if (d < 90) { ctx.strokeStyle = `rgba(255,250,200,${(1 - d / 90) * 0.9})`; ctx.lineWidth = 2.5; ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(L.anchor.x, L.anchor.y + 2); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(L.anchor.x, L.anchor.y + 2, 10 + Math.sin(T * 8) * 2, 0, TAU); ctx.stroke(); }
        }
        if (pts.length > 1) tipKnot(tip.x, tip.y, 1, drawing);
      }
    } else if (sim) {
      const capsDraw = () => {
        for (const it of result.caps) {
          if (it.alpha <= 0.01) continue;
          let sc = 1;
          if (state === 'reveal' && reveal.kind === 'win' && reveal.step === 0) sc = 1 + Math.sin(reveal.t * 18) * 0.05;
          if (it.home || fliers.some((f) => f.it === it)) continue;
          let x = it.x, y = it.y;
          if (it.mark === 1 && state === 'reveal') { x += Math.sin(T * 40) * 2; }
          drawItem(it, x, y, it.ang, it.alpha, sc);
          if (it.mark === 1 && state === 'reveal') {
            ctx.save(); ctx.translate(it.x, it.y); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
            const k = it.r * 0.55; ctx.beginPath(); ctx.moveTo(-k, -k); ctx.lineTo(k, k); ctx.moveTo(k, -k); ctx.lineTo(-k, k); ctx.stroke();
            ctx.strokeStyle = '#ff3b2f'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
          }
        }
      };
      capsDraw();
      const ra = state === 'reveal' ? reveal.ropeA : 1;
      if (ra > 0.01) drawRope(sim.nodes, ra, false, state === 'closing' ? 1 - closeT / 0.35 : state === 'reveal' && reveal.kind === 'win' ? Math.max(0, 1 - reveal.t * 2) : 0);
    }
    for (const s of L.saws) drawSaw(s);
    for (const f of L.flames) { const st = E.flameState(f, hzT); flameShape(ctx, f, state === 'draw' ? st.heat : 0, T, state === 'draw' ? st.warn : 0); if (st.heat > 0.5 && state === 'draw' && Math.random() < 0.3) embers(f.x + f.dir * f.len * st.heat * rnd(0.6, 1), f.y + rnd(-6, 6), 1); }
    drawRaccoon();
    // flying loot
    for (const f of fliers) {
      const u = clamp(f.t / f.dur, 0, 1);
      if (f.t < 0) { drawItem(f.it, f.x0, f.y0, f.it.ang); continue; }
      if (f.kind === 'fly') {
        const e = ease(u), cx = (f.x0 + f.x1) / 2 + (f.x0 < f.x1 ? -40 : 40), cy = Math.min(f.y0, f.y1) - 90;
        const x = (1 - e) * (1 - e) * f.x0 + 2 * (1 - e) * e * cx + e * e * f.x1, y = (1 - e) * (1 - e) * f.y0 + 2 * (1 - e) * e * cy + e * e * f.y1;
        drawItem(f.it, x, y, f.it.ang + u * 6, 1, 1 - u * 0.35);
        if (Math.random() < 0.5) particles.push({ x, y, vx: 0, vy: 0, g: 0, life: 0.3, t: 0, r: 3, c: '#fff6c8', kind: 'spark' });
      } else {
        const x = lerp(f.x0, f.x1, ease(u)), y = lerp(f.y0, f.y1, u) - Math.sin(u * Math.PI) * 60;
        drawItem(f.it, x, y, 0);
      }
    }
    // landed bunny
    for (const it of items) if (it.home && it.type === 'bunny') drawItem(it, it.x, it.y - 18, 0);
    // debris
    for (const d of debris) drawRope(d.nodes, 1 - d.t / d.life, d.burnt);
    // particles
    for (const p of particles) {
      const k = 1 - p.t / p.life;
      if (p.kind === 'star') {
        const s = p.r * Math.sin(k * Math.PI);
        ctx.fillStyle = `rgba(255,255,255,${k})`; ctx.beginPath();
        ctx.moveTo(p.x, p.y - s); ctx.quadraticCurveTo(p.x, p.y, p.x + s, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + s); ctx.quadraticCurveTo(p.x, p.y, p.x - s, p.y); ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - s); ctx.fill();
      } else if (p.kind === 'conf') {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.globalAlpha = Math.min(1, k * 3); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore();
      } else if (p.kind === 'smoke') {
        ctx.fillStyle = p.c; ctx.globalAlpha = k * 0.45; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1.6 - k * 0.6), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      } else if (p.kind === 'blast') {
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * (1.2 - k * 0.5));
        g.addColorStop(0, `rgba(255,250,210,${k})`); g.addColorStop(0.4, `rgba(255,170,40,${k * 0.8})`); g.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
      } else {
        ctx.globalAlpha = p.kind === 'dot' ? Math.min(1, k * 2) : k;
        ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (p.kind === 'ember' ? k : 1), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    // result stamp over the bag
    if (state === 'reveal' && reveal.kind !== 'bomb') {
      const u = back(reveal.t / 0.45), x = clamp(reveal.cx, 40, W - 40), y = clamp(reveal.cy, SURF + 30, H - 40);
      const fade = reveal.kind === 'win' ? clamp(1 - (reveal.t - 0.9) * 2.5, 0, 1) : 1;
      if (fade > 0) {
        ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.globalAlpha = fade; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const path = () => { ctx.beginPath(); if (reveal.kind === 'win') { ctx.moveTo(-20, 0); ctx.lineTo(-6, 15); ctx.lineTo(24, -18); } else { ctx.moveTo(-17, -17); ctx.lineTo(17, 17); ctx.moveTo(17, -17); ctx.lineTo(-17, 17); } };
        ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.fill();
        ctx.strokeStyle = reveal.kind === 'win' ? '#2ea43c' : '#e2402a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 32, 0, TAU); ctx.stroke();
        path(); ctx.strokeStyle = '#1d5e20'; ctx.lineWidth = 13; if (reveal.kind !== 'win') ctx.strokeStyle = '#7a1408'; ctx.stroke();
        path(); ctx.strokeStyle = reveal.kind === 'win' ? '#5bd86a' : '#ff5a4a'; ctx.lineWidth = 8; ctx.stroke();
        ctx.restore();
      }
    }
    drawHint();
    drawTutorial();
  }

  // ---------- loop ----------
  let last = now();
  function frame() {
    const t = now(); const dt = Math.min(0.05, t - last); last = t;
    if ($('pauseSheet').hidden || state !== 'draw') { if (hintT > 0) hintT -= dt; update(dt); }
    render();
    requestAnimationFrame(frame);
  }

  // ---------- buttons ----------
  $('bUndo').onclick = () => {
    SFX.click();
    if (state !== 'draw' || !pts.length) return;
    drawing = false; pid = null;
    let to = undoStack.length ? undoStack.pop() : 1;
    while (to >= pts.length && undoStack.length) to = undoStack.pop();
    if (to >= pts.length) to = 1;
    retractTo = Math.max(1, to);
    SFX.reel();
  };
  $('bReset').onclick = () => {
    SFX.click();
    if (!$('endSheet').hidden) return;
    if (state === 'draw' && pts.length > 1) {
      drawing = false; pid = null; retractTo = 1;
      retractThen = () => { tries++; loadLevel(li, true); };
      SFX.whoosh();
    } else if (state === 'draw') { tries++; loadLevel(li, true); }
  };
  $('bHint').onclick = () => {
    SFX.click();
    if (state !== 'draw') return;
    if (hintsLeft <= 0) { toast('No hints left on this level.'); return; }
    if (hintT > 0) return;
    GS.hint(); hintsLeft--; hintT = 4.5;
    $('hintN').textContent = hintsLeft; $('bHint').classList.toggle('zero', hintsLeft === 0);
    SFX.hint();
    toast('Follow this loop. Green: take it. Red: leave it.');
  };
  $('bPause').onclick = () => { SFX.click(); drawing = false; pid = null; $('pauseSheet').hidden = false; };
  $('bResume').onclick = () => { SFX.click(); $('pauseSheet').hidden = true; };
  $('bRestart').onclick = () => { SFX.click(); $('pauseSheet').hidden = true; tries++; loadLevel(li, true); };
  $('bLevels').onclick = () => { SFX.click(); $('pauseSheet').hidden = true; openLevels(); };
  $('bHow').onclick = () => { SFX.click(); $('pauseSheet').hidden = true; showIntro('tut'); };
  $('bClose').onclick = () => { SFX.click(); $('levelSheet').hidden = true; };
  const syncToggles = () => { $('bSound').setAttribute('aria-pressed', prog.sound); $('bMusic').setAttribute('aria-pressed', prog.music); };
  $('bSound').onclick = () => { prog.sound = !prog.sound; try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch { /* ignore */ } save(); syncToggles(); setMusic(); SFX.click(); };
  $('bMusic').onclick = () => { prog.music = !prog.music; save(); syncToggles(); audio(); setMusic(); SFX.click(); };
  syncToggles();
  function openLevels() {
    const grid = $('levelGrid'); grid.innerHTML = '';
    let total = 0;
    for (let i = 1; i <= TOTAL; i++) {
      const s = prog.stars[i] || 0; total += s;
      const b = document.createElement('button');
      b.type = 'button'; if (i === li + 1) b.className = 'cur';
      b.disabled = i > prog.unlocked && !devAll();
      b.innerHTML = b.disabled ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>' : `${i}<small><b>${'★'.repeat(s)}</b>${'★'.repeat(3 - s)}</small>`;
      b.onclick = () => { SFX.click(); loadLevel(i - 1); };
      grid.appendChild(b);
    }
    $('totalStars').textContent = `★ ${total} / ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'draw' && $('endSheet').hidden) $('bPause').onclick(); });

  // ---------- boot ----------
  window.addEventListener('resize', layout);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', layout);
  const qs = new URLSearchParams(location.search);
  const startAt = qs.get('level') ? +qs.get('level') - 1 : Math.min(prog.last || 1, prog.unlocked) - 1;
  ART.ready(() => {
    layout();
    loadLevel(clamp(startAt, 0, TOTAL - 1));
    layout();
    requestAnimationFrame(frame);
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (L) layout(); });
  // debugging hooks for automated checks
  window.__lasso = { get state() { return state; }, get pts() { return pts; }, get result() { return result; }, get L() { return L; }, get bud() { return bud; }, get est() { return est; }, get sol() { return sol; }, load: (i) => loadLevel(i), toWorld, get S() { return S; }, get OX() { return OX; }, get OY() { return OY; } };
})();
