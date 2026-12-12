(() => {
  const E = window.MowEngine, LV = window.MOW_LEVELS, TOTAL = LV.length;
  const $ = (id) => document.getElementById(id);
  const cv = $('view'), ctx = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const easeIO = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ANG = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
  const DV = E.DIRS;

  // ======================= progress =======================
  const KEY = 'mowbot-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, best: {}, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* fresh */ }
  try { if (localStorage.getItem('oolo.sound.muted') === '1') prog.sound = false; } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* private mode */ } };
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };

  // ======================= audio =======================
  let ac = null, master = null, noiseBuf = null, motor = null;
  function audio() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = 0.9;
        const comp = ac.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4;
        master.connect(comp).connect(ac.destination);
      } catch (e) { return null; }
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function nb(a) {
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
    return noiseBuf;
  }
  function tone(f, d = 0.2, type = 'sine', g = 0.08, when = 0, slide) {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.006); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(master); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d = 0.12, g = 0.05, freq = 3000, when = 0, q = 0.8, freqTo, type = 'bandpass') {
    if (!prog.sound) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = nb(a); s.loop = true; f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.01); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(v).connect(master); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.05);
  }
  function motorOn() {
    if (!prog.sound || motor) return;
    const a = audio(); if (!a) return;
    const o = a.createOscillator(), o2 = a.createOscillator(), f = a.createBiquadFilter(), v = a.createGain();
    o.type = 'sawtooth'; o.frequency.value = 92; o2.type = 'square'; o2.frequency.value = 184.5;
    f.type = 'lowpass'; f.frequency.value = 650; f.Q.value = 3;
    v.gain.setValueAtTime(0.0001, a.currentTime); v.gain.exponentialRampToValueAtTime(0.045, a.currentTime + 0.05);
    o.connect(f); o2.connect(f); f.connect(v).connect(master);
    o.start(); o2.start();
    o.frequency.linearRampToValueAtTime(130, a.currentTime + 0.25);
    motor = { o, o2, v };
  }
  function motorOff() {
    if (!motor || !ac) return;
    const m = motor; motor = null;
    const t = ac.currentTime;
    m.v.gain.cancelScheduledValues(t); m.v.gain.setValueAtTime(m.v.gain.value, t); m.v.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    m.o.frequency.linearRampToValueAtTime(60, t + 0.12);
    m.o.stop(t + 0.15); m.o2.stop(t + 0.15);
  }
  const buzz = (ms) => { try { if (prog.sound && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(ms); } catch (e) { /* ignore */ } };
  const SFX = {
    snip(k) { noise(0.05, 0.035, 2600 + (k % 3) * 500, 0, 1.6); },
    trim() { noise(0.07, 0.04, 1800, 0, 1.2); tone(500, 0.05, 'triangle', 0.02, 0, 420); },
    bump() { tone(150, 0.12, 'sine', 0.13, 0, 70); noise(0.07, 0.05, 400, 0, 0.8, null, 'lowpass'); buzz(10); },
    mud() { noise(0.25, 0.07, 500, 0, 1.2, 160, 'lowpass'); tone(220, 0.2, 'sine', 0.06, 0, 90); },
    warp() { tone(300, 0.25, 'sine', 0.06, 0, 1400); tone(1400, 0.22, 'triangle', 0.03, 0.12, 400); },
    arrow() { tone(880, 0.06, 'square', 0.03); tone(1320, 0.08, 'sine', 0.04, 0.04); },
    button() { tone(320, 0.05, 'square', 0.05); tone(640, 0.08, 'square', 0.03, 0.05); noise(0.3, 0.03, 300, 0.08, 4, 600); },
    spikes(up) { up ? noise(0.12, 0.035, 5200, 0, 3, 7000) : noise(0.1, 0.02, 2200, 0, 2, 1200); },
    sawDeath() { noise(0.6, 0.12, 3200, 0, 4, 800); tone(1200, 0.5, 'sawtooth', 0.05, 0, 300); tone(90, 0.4, 'sine', 0.15, 0.05, 40); buzz([30, 30, 60]); },
    splash() { noise(0.6, 0.09, 1200, 0, 0.7, 300, 'lowpass'); tone(400, 0.3, 'sine', 0.05, 0.05, 120); buzz(40); },
    win() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, 0.4, 'triangle', 0.06, i * 0.09); tone(f * 2, 0.22, 'sine', 0.02, i * 0.09); });
      [784, 988, 1175, 1568].forEach((f) => tone(f, 1.1, 'sine', 0.03, 0.55));
      buzz([20, 50, 30]);
    },
    hint() { [988, 1319, 1760].forEach((f, i) => tone(f, 0.2, 'sine', 0.04, i * 0.07)); },
    undo() { tone(700, 0.14, 'sine', 0.04, 0, 350); },
  };

  // ======================= solver worker =======================
  let worker = null, wid = 0;
  const waiting = new Map();
  try {
    worker = new Worker(URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(new URL('engine.js', location.href).href)});self.onmessage=(e)=>{const E=self.MowEngine;const G=E.parse(e.data.level);const r=E.solve(G,e.data.st,e.data.limit);self.postMessage({id:e.data.id,path:r.path,done:r.done});};`], { type: 'text/javascript' })));
    worker.onmessage = (e) => { const cb = waiting.get(e.data.id); waiting.delete(e.data.id); cb && cb(e.data); };
    worker.onerror = () => { worker = null; };
  } catch (e) { worker = null; }
  function solveAsync(level, st, limit, cb) {
    if (worker) { const id = ++wid; waiting.set(id, cb); worker.postMessage({ id, level, st, limit }); return; }
    setTimeout(() => { const r = E.solve(E.parse(level), st, limit); cb({ path: r.path, done: r.done }); }, 20);
  }

  // ======================= state =======================
  let li = 0, L, G, st, hist = [], phase = 'play', hintsLeft = 3, hintDir = null, ver = 0;
  let W = 300, Hc = 300, DPR = 1, S = 40, OX = 0, OY = 0, time = 0;
  let anim = null, queue = null, parts = [], cutT = null, cutDir = null, introT = 0, winT = -1, deadFx = null;
  let staticLayer = null, floorPath = null, sprites = null;
  // the mower's drawn pose
  const bot = { x: 0, y: 0, ang: 0, sq: 0, sqAng: 0, scale: 1, alpha: 1, spin: 0, hop: 0 };
  // hazards' drawn state (eased toward the model)
  let sawPos = [], spikeVis = [];

  const rc = (i) => [Math.floor(i / G.W), i % G.W];
  const cx = (i) => OX + ((i % G.W) + 0.5) * S;
  const cy = (i) => OY + (Math.floor(i / G.W) + 0.5) * S;
  const isWall = (r, c) => r < 0 || c < 0 || r >= G.H || c >= G.W || G.cell[r * G.W + c] === '#';

  // ======================= sprites =======================
  function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function seeded(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function buildSprites() {
    const px = Math.ceil(S * DPR);
    const grass = (variant, tall) => {
      const c = mkCanvas(px, px), g = c.getContext('2d'), r = seeded(17 + variant * 101 + (tall ? 999 : 0));
      g.fillStyle = tall ? '#1f6e22' : '#2c8a2e'; g.fillRect(0, 0, px, px);
      const n = tall ? 70 : 55;
      for (let k = 0; k < n; k++) {
        const x = r() * px, y = r() * px, h = px * (tall ? rnd(0.28, 0.45) : rnd(0.14, 0.24)), lean = (r() - 0.5) * px * 0.12;
        g.strokeStyle = ['#3fa33a', '#2f9334', '#4cb444', '#23802a', '#58c04c'][Math.floor(r() * 5)];
        if (tall) g.strokeStyle = ['#2a8a2c', '#1e7424', '#38a03a', '#175f1d'][Math.floor(r() * 4)];
        g.lineWidth = Math.max(1, px * 0.035); g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y + h / 2); g.quadraticCurveTo(x + lean * 0.3, y, x + lean, y - h / 2); g.stroke();
      }
      if (tall) {
        for (let k = 0; k < 3; k++) { g.fillStyle = ['#fde047', '#f9a8d4', '#ffffff'][k]; g.beginPath(); g.arc(r() * px, r() * px, px * 0.05, 0, 7); g.fill(); }
      }
      return c;
    };
    const cut = (horiz, light) => {
      const c = mkCanvas(px, px), g = c.getContext('2d'), r = seeded(horiz ? 5 : 9);
      g.fillStyle = light ? '#9ee06a' : '#86cf55'; g.fillRect(0, 0, px, px);
      g.strokeStyle = light ? 'rgba(255,255,255,0.18)' : 'rgba(30,90,20,0.12)';
      g.lineWidth = Math.max(1, px * 0.02);
      for (let k = 0; k < 9; k++) {
        const o = (k + 0.5) * (px / 9) + (r() - 0.5) * 2;
        g.beginPath();
        if (horiz) { g.moveTo(0, o); g.lineTo(px, o + (r() - 0.5) * 2); } else { g.moveTo(o, 0); g.lineTo(o + (r() - 0.5) * 2, px); }
        g.stroke();
      }
      for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(40,110,30,0.25)'; g.fillRect(r() * px, r() * px, Math.max(1, px * 0.03), Math.max(1, px * 0.03)); }
      return c;
    };
    sprites = {
      grass: [0, 1, 2, 3].map((v) => grass(v, false)),
      tall: [0, 1].map((v) => grass(v, true)),
      cutH: [cut(true, true), cut(true, false)],
      cutV: [cut(false, true), cut(false, false)],
    };
  }

  function buildStatic() {
    staticLayer = mkCanvas(W * DPR, Hc * DPR);
    const g = staticLayer.getContext('2d');
    g.scale(DPR, DPR);
    const bw = G.W * S, bh = G.H * S, pad = S * 0.35;
    // the patio: warm stone slab with speckles
    const rr = S * 0.5;
    g.save();
    g.shadowColor = 'rgba(60,30,0,0.28)'; g.shadowBlur = S * 0.6; g.shadowOffsetY = S * 0.18;
    roundRect(g, OX - pad, OY - pad, bw + pad * 2, bh + pad * 2, rr);
    const sg = g.createLinearGradient(0, OY - pad, 0, OY + bh + pad);
    sg.addColorStop(0, '#f6c35b'); sg.addColorStop(1, '#eaa63c');
    g.fillStyle = sg; g.fill();
    g.restore();
    g.save();
    roundRect(g, OX - pad, OY - pad, bw + pad * 2, bh + pad * 2, rr); g.clip();
    const r = seeded(3);
    for (let k = 0; k < bw * bh / (S * 0.9); k++) {
      g.fillStyle = r() < 0.5 ? 'rgba(255,240,200,0.35)' : 'rgba(170,100,20,0.18)';
      g.fillRect(OX - pad + r() * (bw + pad * 2), OY - pad + r() * (bh + pad * 2), S * 0.05, S * 0.05);
    }
    // woven texture lines
    g.strokeStyle = 'rgba(190,120,30,0.12)'; g.lineWidth = 1;
    for (let y = OY - pad; y < OY + bh + pad; y += S * 0.18) { g.beginPath(); g.moveTo(OX - pad, y); g.lineTo(OX + bw + pad, y); g.stroke(); }
    g.restore();
    // the lawn's sunken bed: shadow lip then soil
    floorPath = new Path2D();
    const rad = S * 0.38;
    for (let i = 0; i < G.W * G.H; i++) {
      if (G.cell[i] === '#') continue;
      const [r0, c0] = rc(i);
      const x = OX + c0 * S, y = OY + r0 * S;
      const up = isWall(r0 - 1, c0), dn = isWall(r0 + 1, c0), lf = isWall(r0, c0 - 1), rt = isWall(r0, c0 + 1);
      addRR(floorPath, x - 0.5, y - 0.5, S + 1, S + 1, [up && lf ? rad : 0, up && rt ? rad : 0, dn && rt ? rad : 0, dn && lf ? rad : 0]);
    }
    // concave corners: round the stone's inner corners too
    const fil = new Path2D();
    for (let r0 = 0; r0 < G.H; r0++) for (let c0 = 0; c0 < G.W; c0++) {
      if (!isWall(r0, c0)) continue;
      for (const [dy, dx] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        if (!isWall(r0 + dy, c0) && !isWall(r0, c0 + dx) && !isWall(r0 + dy, c0 + dx)) {
          const x = OX + c0 * S + (dx > 0 ? S : 0), y = OY + r0 * S + (dy > 0 ? S : 0);
          const fr = rad * 0.7;
          fil.moveTo(x, y); fil.lineTo(x - dx * fr, y); fil.arc(x - dx * fr, y - dy * fr, fr, dy > 0 ? Math.PI / 2 : -Math.PI / 2, dx > 0 ? Math.PI : 0, (dx > 0) === (dy > 0)); fil.closePath();
        }
      }
    }
    void fil;
    g.save(); g.translate(0, S * 0.08); g.fillStyle = 'rgba(120,60,0,0.45)'; g.fill(floorPath); g.restore();
    g.fillStyle = '#245f22'; g.fill(floorPath);
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function addRR(p, x, y, w, h, [a, b, c, d]) {
    p.moveTo(x + a, y); p.lineTo(x + w - b, y); if (b) p.arcTo(x + w, y, x + w, y + b, b); else p.lineTo(x + w, y);
    p.lineTo(x + w, y + h - c); if (c) p.arcTo(x + w, y + h, x + w - c, y + h, c); else p.lineTo(x + w, y + h);
    p.lineTo(x + d, y + h); if (d) p.arcTo(x, y + h, x, y + h - d, d); else p.lineTo(x, y + h);
    p.lineTo(x, y + a); if (a) p.arcTo(x, y, x + a, y, a); else p.lineTo(x, y);
    p.closePath();
  }

  // ======================= layout =======================
  function layout() {
    const s = GS.stage();
    W = Math.max(200, s.w); Hc = Math.max(200, s.h);
    DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(Hc * DPR);
    S = Math.floor(Math.min((W - 24) / (G.W + 0.7), (Hc - 24) / (G.H + 0.7), 66));
    OX = Math.round((W - G.W * S) / 2); OY = Math.round((Hc - G.H * S) / 2);
    buildSprites(); buildStatic();
    if (!anim) { bot.x = cx(st.pos); bot.y = cy(st.pos); }
    syncHazards(true);
  }

  // ======================= level =======================
  function loadLevel(i) {
    li = clamp(i, 0, TOTAL - 1); L = LV[li]; G = E.parse(L); st = E.init(G);
    GS.level(li + 1);
    hist = []; phase = 'play'; hintsLeft = 3; hintDir = null; anim = null; queue = null; parts = []; deadFx = null; winT = -1; ver++;
    cutT = new Float32Array(G.W * G.H).fill(-1); cutDir = new Uint8Array(G.W * G.H);
    motorOff();
    prog.last = li + 1; save();
    const tag = li < 15 ? 'Medium' : li < 32 ? 'Hard' : 'Expert';
    GS.head({ eyebrow: `Level ${li + 1} of ${TOTAL}`, title: L.name, tag });
    if (L.tip) GS.note(li === 0 ? 'How to play:' : 'New!', L.tip); else GS.note();
    $('endSheet').hidden = true;
    layout();
    bot.x = cx(st.pos); bot.y = cy(st.pos); bot.ang = -Math.PI / 2; bot.scale = 1; bot.alpha = 1; bot.sq = 0; bot.hop = 0;
    introT = reduced ? 1 : 0;
    hud();
  }
  function syncHazards(snap) {
    sawPos = G.saws.map((s, k) => { const i = E.sawCell(s, st.tick); const t = { x: cx(i), y: cy(i) }; return snap || !sawPos[k] ? t : sawPos[k]; });
    spikeVis = G.cell.map((ch, i) => (ch === '^' || ch === 'v' ? (snap || spikeVis[i] === undefined ? (E.spikeUp(ch, st.tick) ? 1 : 0) : spikeVis[i]) : 0));
  }

  // ======================= HUD =======================
  function hud() {
    $('moves').textContent = hist.length;
    $('par').textContent = L.par;
    const total = G.need.reduce((a, b) => a + (b > 0 ? 1 : 0), 0);
    const pct = Math.round(((total - st.left) / Math.max(1, total)) * 100);
    $('fill').style.width = pct + '%'; $('pct').textContent = pct + '%';
    $('hintN').textContent = hintsLeft; $('hintN').dataset.n = hintsLeft;
    $('bUndo').disabled = !hist.length || phase === 'won';
    $('bHint').disabled = phase !== 'play';
  }
  let bannerTimer = 0;
  function banner(text, ms = 2400) {
    const b = $('banner'); b.textContent = text; b.hidden = false;
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
    clearTimeout(bannerTimer); bannerTimer = setTimeout(() => { b.hidden = true; }, ms);
  }

  // ======================= moves =======================
  function go(dir) {
    if (phase !== 'play' || introT < 1) return;
    if (anim) { queue = dir; return; }
    audio();
    const res = E.move(G, st, dir);
    if (res.result === 'none' || res.result === 'loop') {
      // nudge against the wall
      bot.sq = 0.5; bot.sqAng = ANG[dir]; SFX.bump();
      return;
    }
    hintDir = null;
    hist.push(st);
    const prev = st;
    st = res.st;
    ver++;
    // the slide plan: a list of waypoints with events
    const pts = [{ i: prev.pos, x: cx(prev.pos), y: cy(prev.pos), dir }];
    for (const s of res.steps) {
      if (s.ev === 'bump' && s.i === pts[pts.length - 1].i) { pts[pts.length - 1].bump = s.dir; continue; }
      if (s.ev === 'caught') continue;
      pts.push({ i: s.i, x: cx(s.i), y: cy(s.i), dir: s.dir, ev: s.ev, cut: s.cut, why: s.why });
    }
    anim = { pts, k: 0, u: 0, speed: 0, res, prevTick: prev.tick, dir, n: 0 };
    bot.ang = nearestAng(bot.ang, ANG[dir]);
    motorOn();
    hud();
  }
  function nearestAng(from, to) { let d = to - from; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return from + d; }

  function stepAnim(dt) {
    const a = anim;
    if (a.after) { a.after.t += dt; if (a.after.t >= a.after.dur) { const f = a.after.fn; anim = null; f(); } return; }
    a.speed = Math.min(15, a.speed + dt * 60);
    let move = a.speed * dt * S;
    while (move > 0 && a.k < a.pts.length - 1) {
      const p = a.pts[a.k], q = a.pts[a.k + 1];
      if (q.ev === 'warp') { arrive(q); a.k++; bot.x = q.x; bot.y = q.y; continue; }
      const seg = Math.hypot(q.x - p.x, q.y - p.y);
      const left = seg * (1 - a.u);
      if (move < left) { a.u += move / seg; move = 0; } else { move -= left; a.k++; a.u = 0; arrive(q); if (q.ev === 'dead') break; }
      const P = a.pts[a.k], Q = a.pts[a.k + 1];
      if (Q && Q.ev !== 'warp') { bot.x = lerp(P.x, Q.x, a.u); bot.y = lerp(P.y, Q.y, a.u); } else { bot.x = P.x; bot.y = P.y; }
    }
    if (a.k >= a.pts.length - 1 || a.pts[a.k].ev === 'dead') finishSlide();
  }

  function arrive(q) {
    const a = anim;
    a.n++;
    if (q.cut) {
      cutT[q.i] = time; cutDir[q.i] = (q.dir === 'left' || q.dir === 'right') ? 1 : 2;
      if (q.cut === 'cut') SFX.snip(a.n); else SFX.trim();
      clippings(q.x, q.y, q.cut === 'trim' ? '#1f6e22' : '#3fa33a', q.dir);
    }
    if (q.ev === 'arrow') { SFX.arrow(); bot.ang = nearestAng(bot.ang, ANG[q.dir]); a.speed *= 0.8; }
    if (q.ev === 'button') { SFX.button(); flashCell(q.i, '#ffffff'); }
    if (q.ev === 'warp') { SFX.warp(); ring(q.x, q.y, portalCol(q.i)); ring(cx(q.from), cy(q.from), portalCol(q.from)); }
  }

  function finishSlide() {
    const a = anim, last = a.pts[a.k], res = a.res;
    bot.x = last.x; bot.y = last.y;
    motorOff();
    if (res.result === 'dead' && last.ev === 'dead') { die(res.why, last.i); return; }
    if (last.ev === 'mud') { SFX.mud(); splat(last.x, last.y); bot.sq = 0.35; bot.sqAng = ANG[last.dir]; }
    else { const bd = a.pts[a.pts.length - 1].bump || a.dir; SFX.bump(); bot.sq = 0.6; bot.sqAng = ANG[bd]; dust(last.x, last.y, ANG[bd]); }
    if (res.result === 'win') { anim = null; win(); return; }
    // the turn passes: hazards move
    const moving = G.saws.length > 0 || spikeVis.some((v, i) => G.cell[i] === '^' || G.cell[i] === 'v');
    anim.after = {
      t: 0, dur: moving ? 0.22 : 0,
      fn: () => {
        if (res.result === 'dead') { die(res.why, st.pos); return; }
        hud();
        if (queue) { const d = queue; queue = null; go(d); }
      },
    };
    if (moving) {
      let anyUp = false, anyDown = false;
      G.cell.forEach((ch, i) => { if (ch === '^' || ch === 'v') { if (E.spikeUp(ch, st.tick)) anyUp = true; else anyDown = true; } });
      if (anyUp) SFX.spikes(true); else if (anyDown) SFX.spikes(false);
    }
  }

  function die(why, i) {
    phase = 'dead'; anim = null; queue = null;
    GS.fail(typeof why === 'string' ? why : 'dead');
    const x = cx(i), y = cy(i);
    deadFx = { why, t: 0, x, y };
    if (why === 'pond') { SFX.splash(); ring(x, y, '#7dd3fc'); ring(x, y, '#e0f2fe'); for (let k = 0; k < 16; k++) parts.push(P('drop', x, y, rnd(-90, 90), rnd(-220, -80), '#7dd3fc', rnd(2, 4), 0.7, 600)); }
    else {
      SFX.sawDeath();
      for (let k = 0; k < 22; k++) parts.push(P('spark', x, y, rnd(-260, 260), rnd(-260, 120), k % 2 ? '#ffe08a' : '#fff', rnd(1.5, 3), 0.5, 400));
      for (let k = 0; k < 9; k++) parts.push(P('bit', x, y, rnd(-160, 160), rnd(-260, -80), ['#ef4444', '#f97316', '#e5e7eb', '#374151'][k % 4], rnd(3, 6), 1.1, 900));
    }
    shake = 0.35;
    hud();
    setTimeout(() => {
      $('endCard').classList.add('fail');
      $('endKicker').textContent = `Level ${li + 1}`;
      $('endTitle').textContent = why === 'pond' ? 'Splash!' : why === 'spikes' ? 'Ouch, spikes!' : 'Sawed!';
      $('endNote').textContent = why === 'pond' ? 'Mowbot rolled into the pond. Undo the last move or start again.' : why === 'spikes' ? 'The spikes were up. Spikes flip after every move.' : 'Mowbot hit a saw blade. Undo the last move or start again.';
      $('bAgain').textContent = 'Restart'; $('bNext').textContent = 'Undo move';
      $('endSheet').hidden = false;
    }, 900);
  }

  function undo() {
    if (!hist.length || phase === 'won') return;
    if (anim && !deadFx) return;
    st = hist.pop(); anim = null; queue = null; deadFx = null; phase = 'play'; hintDir = null; ver++;
    // regrow what that move cut
    for (let i = 0; i < G.W * G.H; i++) if (st.need[i] === G.need[i]) cutT[i] = -1;
    bot.x = cx(st.pos); bot.y = cy(st.pos); bot.scale = 1; bot.alpha = 1; bot.hop = 0.5;
    syncHazards(true);
    $('endSheet').hidden = true;
    SFX.undo(); hud();
  }

  function win() {
    phase = 'won'; hud();
    winT = 0;
    SFX.win();
    const stars = hist.length <= L.par ? 3 : hist.length <= L.par + 3 ? 2 : 1, n = li + 1;
    prog.stars[n] = Math.max(prog.stars[n] || 0, stars);
    GS.win(stars, { moves: hist.length });
    prog.best[n] = Math.min(prog.best[n] || Infinity, hist.length);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, n + 1));
    save();
    if (!reduced) for (let k = 0; k < 110; k++) parts.push(P('leaf', rnd(0, W), rnd(-Hc * 0.4, -10), rnd(-40, 40), rnd(60, 200), ['#22c55e', '#a3e635', '#fde047', '#f472b6', '#ffffff'][k % 5], rnd(4, 8), 3, 90));
    setTimeout(() => {
      $('endCard').classList.remove('fail');
      $('endKicker').textContent = `Level ${n} complete`;
      $('endTitle').textContent = n === TOTAL ? 'Master Mower!' : stars === 3 ? 'Lawn perfect!' : stars === 2 ? 'Nicely trimmed!' : 'All mowed!';
      const sEl = $('endStars'); sEl.innerHTML = '';
      for (let k = 0; k < 3; k++) {
        const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        s.setAttribute('viewBox', '0 0 24 24');
        s.innerHTML = '<path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/>';
        if (k < stars) { s.classList.add('got'); s.style.animationDelay = `${0.15 + k * 0.18}s`; setTimeout(() => tone(880 + k * 220, 0.25, 'sine', 0.05), 150 + k * 180); }
        sEl.append(s);
      }
      let note = `${hist.length} moves · par ${L.par}.`;
      if (stars < 3) note += ` Mow it in ${L.par} moves for 3 stars.`;
      if (n === TOTAL) note += ' You mowed every lawn!';
      $('endNote').textContent = note;
      $('bAgain').textContent = 'Replay';
      $('bNext').textContent = n === TOTAL ? 'Back to level 1' : 'Next level';
      $('endSheet').hidden = false;
    }, 1500);
  }

  function askHint() {
    if (phase !== 'play' || anim) return;
    if (!hintsLeft) { banner('No hints left on this level.'); return; }
    const v = ver;
    const tmo = setTimeout(() => banner('Thinking...', 3000), 200);
    solveAsync(L, st, 400000, (r) => {
      clearTimeout(tmo);
      if (v !== ver || phase !== 'play') return;
      GS.hint(); if (r.path && r.path.length) { hintsLeft--; hintDir = r.path[0]; $('banner').hidden = true; SFX.hint(); hud(); }
      else if (r.done) banner('No way to finish from here. Undo a few moves.', 3500);
      else banner('Too tricky to see from here. Try undoing.', 3500);
    });
  }

  // ======================= particles =======================
  let shake = 0;
  const P = (kind, x, y, vx, vy, col, sz, life, g) => ({ kind, x, y, vx, vy, col, sz: sz * (S / 44), life, max: life, g, rot: rnd(0, 6), vr: rnd(-8, 8) });
  function clippings(x, y, col, dir) {
    if (reduced) return;
    const [dy, dx] = DV[dir];
    for (let k = 0; k < 5; k++) parts.push(P('clip', x + rnd(-S * 0.3, S * 0.3), y + rnd(-S * 0.3, S * 0.3), -dx * rnd(20, 90) + rnd(-50, 50), -dy * rnd(20, 90) + rnd(-120, -30), col, rnd(1.5, 3), rnd(0.35, 0.6), 500));
  }
  function dust(x, y, ang) {
    if (reduced) return;
    for (let k = 0; k < 7; k++) { const a = ang + Math.PI + rnd(-1.2, 1.2), sp = rnd(30, 90); parts.push(P('puff', x + Math.cos(ang) * S * 0.35, y + Math.sin(ang) * S * 0.35, Math.cos(a) * sp, Math.sin(a) * sp, 'rgba(255,240,210,0.85)', rnd(3, 6), 0.45, 0)); }
  }
  function splat(x, y) { for (let k = 0; k < 8; k++) parts.push(P('drop', x, y, rnd(-80, 80), rnd(-150, -40), '#6b3f1d', rnd(1.5, 3), 0.5, 500)); }
  let rings = [];
  function ring(x, y, col) { rings.push({ x, y, col, t: 0 }); }
  function flashCell(i, col) { rings.push({ x: cx(i), y: cy(i), col, t: 0, sq: true }); }
  const portalCol = (i) => ({ 1: '#a855f7', 2: '#06b6d4', 3: '#f97316' }[G.cell[i]] || '#a855f7');

  // ======================= drawing =======================
  function drawLawn() {
    ctx.save();
    ctx.clip(floorPath);
    const sp = sprites;
    for (let i = 0; i < G.W * G.H; i++) {
      const ch = G.cell[i];
      if (ch === '#') continue;
      const [r0, c0] = rc(i);
      const x = OX + c0 * S, y = OY + r0 * S;
      // grow-in at level start
      let k = 1;
      if (introT < 1) { k = easeOut((introT * 1.6 - (r0 + c0) / (G.W + G.H)) * 2.2); if (k <= 0) continue; }
      const need = G.need[i];
      if (!need) {
        ctx.drawImage(sp.cutH[(r0 + c0) % 2], x, y, S, S);
        ctx.fillStyle = 'rgba(70,90,40,0.25)'; ctx.fillRect(x, y, S, S);
        continue;
      }
      const left = st.need[i];
      const cutAt = cutT[i];
      const done = left === 0;
      const dirH = cutDir[i] !== 2;
      const cutSpr = dirH ? sp.cutH[r0 % 2] : sp.cutV[c0 % 2];
      const grassSpr = left === 2 || (need === 2 && left === 2) ? sp.tall[(r0 * 7 + c0) % 2] : sp.grass[(r0 * 3 + c0 * 5) % 4];
      if (done) {
        const u = cutAt >= 0 ? clamp((time - cutAt) / 0.22, 0, 1) : 1;
        ctx.drawImage(cutSpr, x, y, S, S);
        if (u < 1) { ctx.globalAlpha = 1 - u; ctx.drawImage(sp.grass[0], x, y, S, S); ctx.globalAlpha = 1; }
      } else {
        if (k < 1) { ctx.save(); ctx.translate(x + S / 2, y + S / 2); ctx.scale(k, k); ctx.drawImage(grassSpr, -S / 2, -S / 2, S, S); ctx.restore(); }
        else ctx.drawImage(grassSpr, x, y, S, S);
        // a gentle sway highlight
        const sw = Math.sin(time * 1.6 + c0 * 0.7 + r0 * 0.4);
        ctx.fillStyle = `rgba(255,255,200,${0.04 + 0.04 * sw})`; ctx.fillRect(x, y, S, S);
      }
    }
    // winning shimmer across the lawn
    if (winT >= 0 && !reduced) {
      const band = (winT * 1.4) * (G.W + G.H) * S;
      const gr = ctx.createLinearGradient(OX + band - S * 3, OY, OX + band, OY + S * 3);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,220,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.fillRect(OX, OY, G.W * S, G.H * S);
    }
    ctx.restore();
  }

  function drawPads() {
    for (let i = 0; i < G.W * G.H; i++) {
      const ch = G.cell[i];
      if (ch === '#' || ch === '.' || ch === 'S' || ch === 'T') continue;
      const x = cx(i), y = cy(i), h = S / 2;
      if (ch === '~') drawPond(x, y, h, i);
      else if (ch === 'm') drawMud(x, y, h, i);
      else if (ch === '^' || ch === 'v') drawSpikes(x, y, h, spikeVis[i]);
      else if ('UDLR'.includes(ch)) drawArrow(x, y, h, { U: 'up', D: 'down', L: 'left', R: 'right' }[ch]);
      else if (ch >= '1' && ch <= '9') drawPortal(x, y, h, portalCol(i));
      else if (ch === 'G' || ch === 'g') drawGate(x, y, h, i);
      else if (ch === 'B') drawButton(x, y, h);
    }
    // patrol tracks under their saws
    ctx.lineCap = 'round';
    for (const s of G.saws) {
      ctx.strokeStyle = 'rgba(40,30,20,0.45)'; ctx.lineWidth = S * 0.16;
      ctx.beginPath(); s.track.forEach((i, k) => (k ? ctx.lineTo(cx(i), cy(i)) : ctx.moveTo(cx(i), cy(i)))); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = S * 0.04;
      ctx.stroke();
    }
    for (let i = 0; i < G.W * G.H; i++) if (G.cell[i] === 'X') drawSaw(cx(i), cy(i), S * 0.42, time * 9, true);
    sawPos.forEach((p) => drawSaw(p.x, p.y, S * 0.4, -time * 11, false));
  }

  function drawSaw(x, y, r, rot, mounted) {
    if (mounted) { ctx.fillStyle = 'rgba(30,20,10,0.55)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.15, r * 1.02, r * 0.9, 0, 0, 7); ctx.fill(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const teeth = 14;
    ctx.beginPath();
    for (let k = 0; k < teeth; k++) {
      const a0 = (k / teeth) * Math.PI * 2, a1 = ((k + 0.55) / teeth) * Math.PI * 2;
      ctx.lineTo(Math.cos(a0) * r * 0.78, Math.sin(a0) * r * 0.78);
      ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    }
    ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.5, '#cbd5e1'); g.addColorStop(1, '#64748b');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = Math.max(1, r * 0.06); ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, 7); ctx.fill();
    ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(0, 0, r * 0.11, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.55, -0.4, 0.6); ctx.stroke();
    ctx.restore();
  }
  function drawPond(x, y, h, i) {
    const g = ctx.createRadialGradient(x - h * 0.3, y - h * 0.3, h * 0.1, x, y, h);
    g.addColorStop(0, '#7dd3fc'); g.addColorStop(1, '#0369a1');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, h * 0.9, h * 0.84, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c08a4a'; ctx.lineWidth = h * 0.1; ctx.stroke();
    const t = (time * 0.6 + i * 0.37) % 1;
    ctx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - t)})`; ctx.lineWidth = Math.max(1, h * 0.05);
    ctx.beginPath(); ctx.ellipse(x + h * 0.15, y + h * 0.1, h * 0.6 * t, h * 0.45 * t, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(x - h * 0.35, y - h * 0.2, h * 0.22, 0.4, Math.PI * 2 - 0.1); ctx.lineTo(x - h * 0.35, y - h * 0.2); ctx.fill();
  }
  function drawMud(x, y, h, i) {
    ctx.fillStyle = '#6b3f1d';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2, rr = h * (0.78 + 0.1 * Math.sin(k * 2.3 + i)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.ellipse(x - h * 0.1, y - h * 0.12, h * 0.5, h * 0.36, 0, 0, 7); ctx.fill();
    const b = (time * 0.8 + i * 0.29) % 1;
    ctx.fillStyle = `rgba(200,150,90,${0.7 * (1 - b)})`; ctx.beginPath(); ctx.arc(x + h * 0.25, y + h * 0.15, h * 0.08 + h * 0.1 * b, 0, 7); ctx.fill();
  }
  function drawSpikes(x, y, h, up) {
    ctx.fillStyle = '#64748b'; roundRect(ctx, x - h * 0.85, y - h * 0.85, h * 1.7, h * 1.7, h * 0.25); ctx.fill();
    ctx.fillStyle = '#94a3b8'; roundRect(ctx, x - h * 0.75, y - h * 0.78, h * 1.5, h * 1.5, h * 0.2); ctx.fill();
    for (const [dx, dy] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38], [0, 0]]) {
      const px = x + dx * h, py = y + dy * h;
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(px, py, h * 0.17, 0, 7); ctx.fill();
      if (up > 0.02) {
        const s = h * 0.24, tip = h * 0.55 * up;
        const g = ctx.createLinearGradient(px - s, 0, px + s, 0);
        g.addColorStop(0, '#94a3b8'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#64748b');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(px - s, py + s * 0.4); ctx.lineTo(px, py - tip); ctx.lineTo(px + s, py + s * 0.4); ctx.closePath(); ctx.fill();
      }
    }
  }
  function drawArrow(x, y, h, dir) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 4);
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(x, y, h * 0.82, 0, 7); ctx.fill();
    ctx.strokeStyle = `rgba(250,204,21,${0.5 + 0.5 * pulse})`; ctx.lineWidth = h * 0.12; ctx.stroke();
    ctx.save(); ctx.translate(x, y); ctx.rotate(ANG[dir]);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(h * 0.55, 0); ctx.lineTo(-h * 0.05, -h * 0.45); ctx.lineTo(-h * 0.05, -h * 0.18); ctx.lineTo(-h * 0.5, -h * 0.18); ctx.lineTo(-h * 0.5, h * 0.18); ctx.lineTo(-h * 0.05, h * 0.18); ctx.lineTo(-h * 0.05, h * 0.45); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function drawPortal(x, y, h, col) {
    ctx.save(); ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, h * 0.1, 0, 0, h * 0.9);
    g.addColorStop(0, '#0b0620'); g.addColorStop(0.65, col); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, h * 0.9, 0, 7); ctx.fill();
    ctx.rotate(time * 3);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1, h * 0.08); ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.arc(0, 0, h * 0.55, 0, 1.4); ctx.stroke(); }
    ctx.restore();
  }
  function drawGate(x, y, h, i) {
    const open = G.cell[i] === 'G' ? st.flip : !st.flip;
    const [r0, c0] = rc(i);
    const horiz = isWall(r0, c0 - 1) && isWall(r0, c0 + 1) ? true : !(isWall(r0 - 1, c0) && isWall(r0 + 1, c0));
    ctx.save(); ctx.translate(x, y); if (!horiz) ctx.rotate(Math.PI / 2);
    // posts
    ctx.fillStyle = '#7c4a1e';
    ctx.fillRect(-h, -h * 0.25, h * 0.22, h * 0.5); ctx.fillRect(h - h * 0.22, -h * 0.25, h * 0.22, h * 0.5);
    if (!open) {
      ctx.fillStyle = '#c0843f';
      for (const yy of [-0.28, 0.12]) { ctx.fillRect(-h * 0.85, yy * h, h * 1.7, h * 0.18); }
      ctx.fillStyle = '#a86a2c';
      for (const xx of [-0.5, 0, 0.5]) ctx.fillRect(xx * h - h * 0.07, -h * 0.55, h * 0.14, h * 1.1);
    } else {
      ctx.fillStyle = 'rgba(192,132,63,0.35)';
      ctx.fillRect(-h * 0.85, -h * 0.05, h * 1.7, h * 0.1);
    }
    ctx.restore();
  }
  function drawButton(x, y, h) {
    ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(x, y + h * 0.08, h * 0.7, 0, 7); ctx.fill();
    ctx.fillStyle = st.flip ? '#3b82f6' : '#ef4444';
    ctx.beginPath(); ctx.arc(x, y, h * 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.arc(x - h * 0.15, y - h * 0.15, h * 0.16, 0, 7); ctx.fill();
  }

  function drawBot() {
    if (!G) return;
    const r = S * 0.4;
    let x = bot.x, y = bot.y;
    if (introT < 1) y -= (1 - easeOut(clamp(introT * 1.5 - 0.3, 0, 1))) * S * 4;
    const hopY = bot.hop > 0 ? Math.sin(bot.hop * Math.PI) * S * 0.3 : 0;
    const winHop = winT >= 0 ? Math.abs(Math.sin(winT * 7)) * S * 0.35 * Math.max(0, 1 - winT * 0.5) : 0;
    y -= hopY + winHop;
    const dead = deadFx;
    if (dead && dead.why !== 'pond') return; // broken to bits
    let scale = bot.scale, alpha = 1;
    if (dead && dead.why === 'pond') { scale = Math.max(0, 1 - dead.t * 1.6); alpha = scale; }
    if (scale <= 0) return;
    // shadow
    ctx.fillStyle = 'rgba(0,30,0,0.35)';
    ctx.beginPath(); ctx.ellipse(bot.x, bot.y + r * 0.55, r * 0.9 * scale, r * 0.35 * scale, 0, 0, 7); ctx.fill();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    // squash toward the bump
    if (bot.sq > 0.01) { ctx.rotate(bot.sqAng); ctx.scale(1 - bot.sq * 0.25, 1 + bot.sq * 0.18); ctx.rotate(-bot.sqAng); }
    ctx.scale(scale, scale);
    ctx.rotate(bot.ang);
    const moving = !!anim && !anim.after;
    // spinning blade skirt
    if (moving) {
      ctx.save(); ctx.rotate(time * 40);
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = r * 0.12;
      for (let k = 0; k < 3; k++) { ctx.rotate(2.1); ctx.beginPath(); ctx.arc(0, 0, r * 1.02, 0, 0.9); ctx.stroke(); }
      ctx.restore();
    }
    // wheels
    ctx.fillStyle = '#1f2937';
    for (const sy of [-1, 1]) for (const sx of [-0.45, 0.45]) { roundRect(ctx, sx * r - r * 0.22, sy * r * 0.82 - r * 0.14, r * 0.44, r * 0.28, r * 0.1); ctx.fill(); }
    // body shell
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    g.addColorStop(0, '#ff8a65'); g.addColorStop(0.6, '#f4511e'); g.addColorStop(1, '#bf360c');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7f1d1d'; ctx.lineWidth = Math.max(1, r * 0.06); ctx.stroke();
    // top cap and vents
    ctx.fillStyle = '#fbe9e7'; ctx.beginPath(); ctx.arc(-r * 0.12, 0, r * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = '#f4511e'; ctx.beginPath(); ctx.arc(-r * 0.12, 0, r * 0.2, 0, 7); ctx.fill();
    // visor with eyes, facing forward
    ctx.fillStyle = '#1e293b'; roundRect(ctx, r * 0.36, -r * 0.42, r * 0.34, r * 0.84, r * 0.16); ctx.fill();
    const blink = (time % 3.2) < 0.12 ? 0.25 : 1;
    ctx.fillStyle = '#67e8f9';
    for (const sy of [-0.2, 0.2]) { ctx.beginPath(); ctx.ellipse(r * 0.53, sy * r, r * 0.07, r * 0.1 * blink, 0, 0, 7); ctx.fill(); }
    // antenna light
    ctx.fillStyle = (time % 1) < 0.5 ? '#facc15' : '#fde68a';
    ctx.beginPath(); ctx.arc(-r * 0.55, 0, r * 0.09, 0, 7); ctx.fill();
    ctx.restore();
  }

  function drawHint() {
    if (!hintDir || anim || phase !== 'play') return;
    const a = ANG[hintDir], b = Math.sin(time * 7) * S * 0.12;
    const x = bot.x + Math.cos(a) * (S * 0.85 + b), y = bot.y + Math.sin(a) * (S * 0.85 + b);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
    const h = S * 0.32;
    ctx.beginPath(); ctx.moveTo(h, 0); ctx.lineTo(-h * 0.2, -h * 0.85); ctx.lineTo(-h * 0.2, -h * 0.35); ctx.lineTo(-h, -h * 0.35); ctx.lineTo(-h, h * 0.35); ctx.lineTo(-h * 0.2, h * 0.35); ctx.lineTo(-h * 0.2, h * 0.85); ctx.closePath();
    ctx.fill(); ctx.shadowBlur = 0; ctx.stroke();
    ctx.restore();
  }

  function drawParts(dt) {
    for (let k = parts.length - 1; k >= 0; k--) {
      const p = parts[k];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(k, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const a = clamp(p.life / p.max, 0, 1);
      ctx.globalAlpha = p.kind === 'leaf' ? Math.min(1, p.life * 2) : a;
      ctx.fillStyle = p.col;
      if (p.kind === 'clip' || p.kind === 'leaf' || p.kind === 'bit') {
        ctx.save(); ctx.translate(p.x + (p.kind === 'leaf' ? Math.sin(time * 3 + p.rot) * 8 : 0), p.y); ctx.rotate(p.rot);
        if (p.kind === 'leaf') ctx.scale(1, Math.abs(Math.cos(p.rot)) + 0.2);
        ctx.fillRect(-p.sz, -p.sz * (p.kind === 'clip' ? 0.3 : 0.5), p.sz * 2, p.sz * (p.kind === 'clip' ? 0.6 : 1));
        ctx.restore();
      } else if (p.kind === 'puff') {
        p.vx *= 0.9; p.vy *= 0.9;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * (1.6 - a), 0, 7); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.sz, 0, 7); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (let k = rings.length - 1; k >= 0; k--) {
      const rg = rings[k];
      rg.t += dt;
      if (rg.t > 0.5) { rings.splice(k, 1); continue; }
      ctx.strokeStyle = rg.col; ctx.globalAlpha = 1 - rg.t / 0.5; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rg.x, rg.y, S * (0.3 + rg.t * 1.4), 0, 7); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // ======================= frame =======================
  let lastT = performance.now();
  function frame(now, noLoop) {
    const dt = clamp((now - lastT) / 1000, 0, 0.05); lastT = Math.max(lastT, now); time += dt;
    if (G) {
      if (introT < 1) introT = Math.min(1, introT + dt / 0.9);
      if (anim) stepAnim(dt);
      bot.sq *= Math.exp(-dt * 9);
      if (bot.hop > 0) bot.hop = Math.max(0, bot.hop - dt * 3);
      if (winT >= 0) winT += dt;
      if (deadFx) deadFx.t += dt;
      // hazards ease toward the model
      const k = 1 - Math.exp(-dt * 16);
      G.saws.forEach((s, j) => { const i = E.sawCell(s, st.tick); if (!sawPos[j]) sawPos[j] = { x: cx(i), y: cy(i) }; sawPos[j].x += (cx(i) - sawPos[j].x) * k; sawPos[j].y += (cy(i) - sawPos[j].y) * k; });
      G.cell.forEach((ch, i) => { if (ch === '^' || ch === 'v') { const t = E.spikeUp(ch, st.tick) ? 1 : 0; spikeVis[i] += (t - spikeVis[i]) * (1 - Math.exp(-dt * 22)); } });
      if (shake > 0) shake = Math.max(0, shake - dt);
    }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, Hc);
    if (G && staticLayer) {
      if (shake > 0) ctx.translate(rnd(-1, 1) * shake * 14, rnd(-1, 1) * shake * 14);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(staticLayer, 0, 0); ctx.restore();
      drawLawn();
      drawPads();
      drawHint();
      drawBot();
      drawParts(dt);
    }
    if (!noLoop) requestAnimationFrame(frame);
  }

  // ======================= input =======================
  let sw = null;
  const stage = $('stage');
  stage.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY, id: e.pointerId, done: false }; audio(); });
  stage.addEventListener('pointermove', (e) => {
    if (!sw || sw.done || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    if (Math.hypot(dx, dy) < 22) return;
    sw.done = true;
    go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  });
  const endSwipe = () => { sw = null; };
  stage.addEventListener('pointerup', endSwipe); stage.addEventListener('pointercancel', endSwipe);
  addEventListener('keydown', (e) => {
    if (!$('levelSheet').hidden || !$('endSheet').hidden) { if (e.key === 'Escape') $('levelSheet').hidden = true; return; }
    const map = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
    if (map[e.key]) { e.preventDefault(); go(map[e.key]); }
    else if (e.key === 'z' || e.key === 'u') undo();
    else if (e.key === 'r') loadLevel(li);
    else if (e.key === 'h') askHint();
  });

  // ======================= buttons & sheets =======================
  const syncSound = () => {
    $('bSound').setAttribute('aria-pressed', String(prog.sound));
    $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted';
    $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off');
  };
  $('bSound').onclick = () => {
    prog.sound = !prog.sound; save(); syncSound();
    try { localStorage.setItem('oolo.sound.muted', prog.sound ? '0' : '1'); } catch (e) { /* ignore */ }
    if (!prog.sound) motorOff(); else SFX.arrow();
  };
  $('bUndo').onclick = undo;
  $('bRetry').onclick = () => { SFX.undo(); loadLevel(li); };
  $('bHint').onclick = askHint;
  $('bAgain').onclick = () => loadLevel(li);
  $('bNext').onclick = () => {
    if ($('endCard').classList.contains('fail')) { undo(); return; }
    loadLevel(li + 1 >= TOTAL ? 0 : li + 1);
  };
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

  window.__mb = {
    advance(sec) { for (let k = 0; k < sec * 60; k++) frame(lastT + 1000 / 60, true); },
    go, undo, loadLevel, get st() { return st; }, get phase() { return phase; }, get anim() { return anim; }, get L() { return L; },
  };
})();
