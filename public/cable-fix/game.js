(() => {
  const G = window.CF_GEO, LV = window.CABLE_LEVELS, TOTAL = LV.length;
  const { W, H, PR, WD } = G;
  const $ = (id) => document.getElementById(id);
  const COLS = ['#ff3b3b', '#22c55e', '#2f6bff', '#22c3ee', '#ffcc17', '#ff8a1a', '#a855f7', '#ff4fb0'];
  const NAMES = ['red', 'green', 'blue', 'cyan', 'yellow', 'orange', 'purple', 'pink'];

  const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const mix = (c, t, k) => { const a = hx(c), b = hx(t); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const rgba = (c, a) => { const [r, g, b] = hx(c); return `rgba(${r},${g},${b},${a})`; };

  // ---------- progress ----------
  const KEY = 'cable-fix-v1';
  let prog = { unlocked: 1, last: 1, stars: {}, sound: true };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* ignore */ }
  const devAll = () => { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };

  // ---------- audio ----------
  let ac = null;
  const audio = () => { if (!prog.sound) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  function tone(f, d = 0.25, type = 'sine', g = 0.1, when = 0, slide) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + 0.012); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  function noise(d = 0.15, g = 0.05, freq = 3000, when = 0) {
    const a = audio(); if (!a) return;
    const t = a.currentTime + when, len = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, len, a.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = a.createBufferSource(), f = a.createBiquadFilter(), v = a.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8; v.gain.value = g;
    s.connect(f).connect(v).connect(a.destination); s.start(t);
  }
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  const SFX = {
    tick: (n) => tone(900 + (n % 6) * 60, 0.05, 'triangle', 0.025),
    grab: () => { tone(420, 0.09, 'triangle', 0.06, 0, 640); noise(0.05, 0.03, 4000); },
    connect: (c) => { const f = PENTA[c % 8]; tone(f, 0.5, 'sine', 0.12); tone(f * 1.5, 0.45, 'triangle', 0.05, 0.06); tone(f * 2, 0.35, 'sine', 0.04, 0.12); noise(0.08, 0.04, 6000); },
    block: () => { tone(95, 0.14, 'sawtooth', 0.05, 0, 70); noise(0.1, 0.06, 1800); },
    drop: () => tone(520, 0.22, 'triangle', 0.06, 0, 200),
    cut: () => { noise(0.12, 0.08, 2500); tone(300, 0.15, 'square', 0.03, 0, 120); },
    hint: () => { [0, 1, 2, 3].forEach((i) => tone(1046 + i * 196, 0.3, 'sine', 0.05, i * 0.05)); },
    win: () => { noise(0.4, 0.05, 5000); tone(110, 0.9, 'sawtooth', 0.03, 0, 440); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.55, 'triangle', 0.09, 0.25 + i * 0.09)); tone(1568, 0.9, 'sine', 0.06, 0.75); },
  };

  // ---------- canvas ----------
  const cv = $('board'), ctx = cv.getContext('2d');
  const bg = document.createElement('canvas'), bctx = bg.getContext('2d');
  let sc = 1, dpr = 1;
  function layout() {
    const box = $('stage').getBoundingClientRect();
    sc = Math.min(box.width / W, box.height / H);
    const w = Math.floor(W * sc), h = Math.floor(H * sc);
    const wrap = $('boardWrap'); wrap.style.width = w + 'px'; wrap.style.height = h + 'px';
    dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = bg.width = Math.round(w * dpr); cv.height = bg.height = Math.round(h * dpr);
    if (L) drawStatic();
  }
  window.addEventListener('resize', layout);
  GS.onResize(layout);

  // ---------- state ----------
  let L = null, levelId = 1, wires = {}, drag = null, hints = 3, hintsUsed = 0, cuts = 0, t0 = 0, won = false, winT = 0;
  let parts = [], flashes = [], ghosts = [], lastBuzz = 0, tickN = 0, tickAcc = 0;
  let endTimer = 0;
  const pinsOf = (c) => L.pins.filter((p) => p.c === c);

  function load(id) {
    clearTimeout(endTimer);
    levelId = id; L = LV[id - 1];
    GS.level(id);
    wires = {}; drag = null; parts = []; flashes = []; ghosts = [];
    for (const lk of L.locked) wires[lk.c] = { pts: lk.p.map((p) => p.slice()), done: true, locked: true, t: -9 };
    for (const c in wires) measure(wires[c]);
    hints = 3; hintsUsed = 0; cuts = 0; won = false; t0 = performance.now();
    GS.head({ eyebrow: `Level ${id} of ${TOTAL}`, title: `Level ${id}`, tag: GS.diff(id - 1, TOTAL) });
    $('endSheet').hidden = true;
    prog.last = id; save();
    const wrap = $('boardWrap'); wrap.classList.add('again'); void wrap.offsetWidth; wrap.classList.remove('again');
    layout(); hud(); showTip();
  }

  function hud() {
    $('chips').innerHTML = [...Array(L.k).keys()].map((c) => `<i style="--c:${COLS[c]}" class="${wires[c] && wires[c].done ? (wires[c].locked ? 'lock' : 'on') : ''}" title="${NAMES[c]}"></i>`).join('');
    $('nHint').textContent = hints;
    $('bHint').disabled = !hints || won;
  }

  // ---------- static layer ----------
  function drawStatic() {
    const c = bctx;
    c.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
    // paper
    const g = c.createLinearGradient(0, 0, W * 0.4, H);
    g.addColorStop(0, '#f4f6f9'); g.addColorStop(1, '#dde2e9');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(70,85,110,.12)';
    for (let y = 10; y < H; y += 20) for (let x = 10; x < W; x += 20) { c.beginPath(); c.arc(x, y, 0.9, 0, 7); c.fill(); }
    const lt = c.createRadialGradient(W * 0.3, H * 0.25, 10, W * 0.3, H * 0.25, H * 0.8);
    lt.addColorStop(0, 'rgba(255,255,255,.55)'); lt.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = lt; c.fillRect(0, 0, W, H);
    // obstacles
    for (const o of L.obs) drawObs(c, o);
    // cable shadows, bodies, faces
    for (const cb of L.cables) {
      c.save(); c.translate(cb.x, cb.y); c.rotate(Math.atan2(cb.dy, cb.dx));
      c.shadowColor = 'rgba(20,25,40,.45)'; c.shadowBlur = 22; c.shadowOffsetX = 0; c.shadowOffsetY = 10;
      c.fillStyle = '#15181e'; c.fillRect(0, -cb.R, 900, cb.R * 2);
      c.restore();
    }
    for (const cb of L.cables) {
      c.save(); c.translate(cb.x, cb.y); c.rotate(Math.atan2(cb.dy, cb.dx));
      const bg2 = c.createLinearGradient(0, -cb.R, 0, cb.R);
      bg2.addColorStop(0, '#07080b'); bg2.addColorStop(0.16, '#2a2f38'); bg2.addColorStop(0.3, '#59616e'); bg2.addColorStop(0.42, '#2b3038'); bg2.addColorStop(0.8, '#15181d'); bg2.addColorStop(1, '#050608');
      c.fillStyle = bg2; c.fillRect(0, -cb.R, 900, cb.R * 2);
      // subtle ribs along the cable
      c.strokeStyle = 'rgba(255,255,255,.035)'; c.lineWidth = 2;
      for (let x = cb.R + 24; x < 900; x += 26) { c.beginPath(); c.moveTo(x, -cb.R); c.lineTo(x, cb.R); c.stroke(); }
      c.restore();
      // face: outer insulation rim
      const rim = c.createRadialGradient(cb.x - cb.R * 0.3, cb.y - cb.R * 0.35, cb.R * 0.2, cb.x, cb.y, cb.R);
      rim.addColorStop(0, '#a9b1bd'); rim.addColorStop(1, '#5d6571');
      c.fillStyle = rim; c.beginPath(); c.arc(cb.x, cb.y, cb.R, 0, 7); c.fill();
      c.strokeStyle = '#2a2f37'; c.lineWidth = 1.6; c.stroke();
      const core = c.createRadialGradient(cb.x - cb.R * 0.25, cb.y - cb.R * 0.3, 2, cb.x, cb.y, cb.R - 5);
      core.addColorStop(0, '#3a404a'); core.addColorStop(0.7, '#1c2026'); core.addColorStop(1, '#0d0f13');
      c.fillStyle = core; c.beginPath(); c.arc(cb.x, cb.y, cb.R - 5, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1;
      for (const k of [0.55, 0.8]) { c.beginPath(); c.arc(cb.x, cb.y, (cb.R - 5) * k, 0, 7); c.stroke(); }
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2;
      c.beginPath(); c.arc(cb.x, cb.y, cb.R - 2.5, Math.PI * 1.05, Math.PI * 1.55); c.stroke();
    }
    // vignette
    const v = c.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75);
    v.addColorStop(0, 'rgba(30,40,60,0)'); v.addColorStop(1, 'rgba(30,40,60,.18)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  }

  function screw(c, x, y, r, a) {
    const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 0.5, x, y, r);
    g.addColorStop(0, '#f4f6f9'); g.addColorStop(1, '#7c8593');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    c.strokeStyle = '#4a515c'; c.lineWidth = 0.8; c.stroke();
    c.beginPath(); c.moveTo(x - Math.cos(a) * r * 0.7, y - Math.sin(a) * r * 0.7); c.lineTo(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7); c.lineWidth = 1.2; c.stroke();
  }
  function drawObs(c, o) {
    c.save();
    c.shadowColor = 'rgba(20,25,40,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 5;
    if (o.t === 'c') {
      // hex nut
      c.beginPath();
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3 + 0.3; c[i ? 'lineTo' : 'moveTo'](o.x + Math.cos(a) * o.r, o.y + Math.sin(a) * o.r); }
      c.closePath();
      const g = c.createLinearGradient(o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r);
      g.addColorStop(0, '#e7ebf0'); g.addColorStop(0.5, '#a3acb8'); g.addColorStop(1, '#6b7482');
      c.fillStyle = g; c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = '#4a515c'; c.lineWidth = 1.4; c.stroke();
      const g2 = c.createRadialGradient(o.x + o.r * 0.2, o.y + o.r * 0.2, 1, o.x, o.y, o.r * 0.5);
      g2.addColorStop(0, '#9aa3af'); g2.addColorStop(1, '#3b424c');
      c.fillStyle = g2; c.beginPath(); c.arc(o.x, o.y, o.r * 0.48, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1;
      c.beginPath(); c.arc(o.x, o.y, o.r * 0.38, 0, 7); c.stroke();
    } else {
      const g = c.createLinearGradient(o.x, o.y, o.x + o.w * 0.3, o.y + o.h);
      g.addColorStop(0, '#dfe4ea'); g.addColorStop(0.5, '#b6bec9'); g.addColorStop(1, '#8a93a0');
      c.fillStyle = g; rr(c, o.x, o.y, o.w, o.h, 5); c.fill(); c.shadowColor = 'transparent';
      c.strokeStyle = '#4f5763'; c.lineWidth = 1.4; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1; rr(c, o.x + 2, o.y + 2, o.w - 4, o.h - 4, 3.5); c.stroke();
      // brushed lines
      c.strokeStyle = 'rgba(255,255,255,.18)';
      const hor = o.w > o.h;
      for (let i = 4; i < (hor ? o.h : o.w) - 3; i += 3) { c.beginPath(); if (hor) { c.moveTo(o.x + 4, o.y + i); c.lineTo(o.x + o.w - 4, o.y + i); } else { c.moveTo(o.x + i, o.y + 4); c.lineTo(o.x + i, o.y + o.h - 4); } c.stroke(); }
      const s = Math.min(o.w, o.h) * 0.2;
      if (hor) { screw(c, o.x + 8, o.y + o.h / 2, s, 0.6); screw(c, o.x + o.w - 8, o.y + o.h / 2, s, 2.1); }
      else { screw(c, o.x + o.w / 2, o.y + 8, s, 0.6); screw(c, o.x + o.w / 2, o.y + o.h - 8, s, 2.1); }
    }
    c.restore();
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  // ---------- wires ----------
  function measure(w) { const cum = [0]; for (let i = 1; i < w.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(w.pts[i][0] - w.pts[i - 1][0], w.pts[i][1] - w.pts[i - 1][1])); w.cum = cum; w.len = cum[cum.length - 1]; }
  function at(w, d) { const c = w.cum; let i = 1; while (i < c.length - 1 && c[i] < d) i++; const a = w.pts[i - 1], b = w.pts[i], k = (d - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  function pathOf(c, pts) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 2) { c.lineTo(pts[1][0], pts[1][1]); return; }
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]);
  }
  function drawWire(pts, col, o = {}) {
    if (pts.length < 2) return;
    const c = ctx;
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.save(); c.translate(1.5, 3.2); pathOf(c, pts); c.strokeStyle = 'rgba(15,20,35,.25)'; c.lineWidth = 10; c.stroke(); c.restore();
    pathOf(c, pts);
    c.strokeStyle = mix(col, '#000000', 0.42); c.lineWidth = 10; c.stroke();
    if (o.glow) { c.save(); c.shadowColor = col; c.shadowBlur = o.glow; }
    c.strokeStyle = col; c.lineWidth = 7; c.stroke();
    if (o.glow) c.restore();
    c.save(); c.translate(-1, -1.3); pathOf(c, pts); c.strokeStyle = rgba(mix(col, '#ffffff', 0.6), 0.85); c.lineWidth = 2.2; c.stroke(); c.restore();
  }
  function drawClips(w, col) {
    const n = Math.max(2, Math.floor(w.len / 70));
    for (let i = 1; i <= n; i++) {
      const d = (w.len * i) / (n + 1), p = at(w, d), q = at(w, Math.min(w.len, d + 2));
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(a);
      ctx.fillStyle = 'rgba(15,20,35,.25)'; rr(ctx, -3, -8 + 2, 6, 16, 2); ctx.fill();
      const g = ctx.createLinearGradient(0, -8, 0, 8); g.addColorStop(0, '#d9dee6'); g.addColorStop(1, '#6f7886');
      ctx.fillStyle = g; rr(ctx, -3.5, -8.5, 7, 17, 2.4); ctx.fill();
      ctx.strokeStyle = '#3c434e'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#3c434e'; ctx.beginPath(); ctx.arc(0, -5, 1.2, 0, 7); ctx.arc(0, 5, 1.2, 0, 7); ctx.fill();
      ctx.restore();
    }
  }

  function drawPin(p, t) {
    const c = ctx, col = COLS[p.c], w = wires[p.c];
    const on = w && w.done, target = drag && drag.c === p.c && p !== drag.from;
    if (target) {
      const k = (Math.sin(t / 140) + 1) / 2;
      c.strokeStyle = rgba(col, 0.35 + k * 0.4); c.lineWidth = 3;
      c.beginPath(); c.arc(p.x, p.y, PR + 5 + k * 4, 0, 7); c.stroke();
    }
    c.save();
    c.shadowColor = on ? col : 'rgba(0,0,0,.6)'; c.shadowBlur = on ? 14 : 5; c.shadowOffsetY = on ? 0 : 2;
    const g = c.createRadialGradient(p.x - 3, p.y - 4, 1, p.x, p.y, PR);
    g.addColorStop(0, mix(col, '#ffffff', 0.45)); g.addColorStop(0.55, col); g.addColorStop(1, mix(col, '#000000', 0.45));
    c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, PR, 0, 7); c.fill();
    c.restore();
    c.strokeStyle = mix(col, '#000000', 0.55); c.lineWidth = 1.2; c.beginPath(); c.arc(p.x, p.y, PR, 0, 7); c.stroke();
    // gold contact
    const gg = c.createRadialGradient(p.x - 1.6, p.y - 2, 0.5, p.x, p.y, PR * 0.55);
    gg.addColorStop(0, '#fff6cf'); gg.addColorStop(0.45, '#f2c14e'); gg.addColorStop(1, '#9c6a12');
    c.fillStyle = gg; c.beginPath(); c.arc(p.x, p.y, PR * 0.55, 0, 7); c.fill();
    c.strokeStyle = 'rgba(80,50,0,.6)'; c.lineWidth = 0.8; c.stroke();
    if (on) { const k = (Math.sin(t / 300 + p.c) + 1) / 2; c.fillStyle = `rgba(255,255,255,${0.15 + k * 0.25})`; c.beginPath(); c.arc(p.x, p.y, PR * 0.55, 0, 7); c.fill(); }
  }

  // ---------- collision ----------
  function check(c, x, y, own) {
    if (!G.staticFree(L, x, y, c, 0)) {
      for (const p of L.pins) if (p.c !== c && Math.hypot(x - p.x, y - p.y) < G.PCL) return { pin: p };
      return { wall: true };
    }
    for (const k in wires) { if (+k === c) continue; const w = wires[k]; if (w.pts.length > 1 && G.polyD(x, y, w.pts) < WD) return { wire: +k }; }
    if (own && own.length > 4) {
      let j = own.length - 1, acc = 0;
      while (j > 0 && acc < 16) { acc += Math.hypot(own[j][0] - own[j - 1][0], own[j][1] - own[j - 1][1]); j--; }
      if (j >= 1 && G.polyD(x, y, own, j + 1) < WD) return { self: true };
    }
    return null;
  }

  // ---------- input ----------
  const toW = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / sc, (e.clientY - r.top) / sc]; };
  let pid = null;
  cv.addEventListener('pointerdown', (e) => {
    if (won || pid !== null) return;
    audio();
    const [x, y] = toW(e);
    // reach at least 22 screen pixels from a pin, so a finger can grab it on a small phone; the nearest pin wins
    let best = null, bd = Math.max(PR + 12, 22 * W / (cv.getBoundingClientRect().width || W));
    for (const p of L.pins) { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; best = p; } }
    if (best) {
      const w = wires[best.c];
      if (w && w.locked) { toast('That wire is clipped in place'); SFX.block(); return; }
      if (w) { cutWire(best.c, false); }
      drag = { c: best.c, from: best, to: pinsOf(best.c).find((q) => q !== best), pts: [[best.x, best.y]], tx: x, ty: y };
      wires[best.c] = { pts: drag.pts, done: false, t: performance.now() };
      pid = e.pointerId; cv.setPointerCapture(pid);
      SFX.grab(); hideTip(); hud();
      return;
    }
    // tap on a wire to remove it
    for (const k in wires) {
      const w = wires[k];
      if (!w.locked && w.pts.length > 1 && G.polyD(x, y, w.pts) < 9) { cutWire(+k, true); hud(); return; }
    }
  });
  cv.addEventListener('pointermove', (e) => {
    if (e.pointerId !== pid || !drag) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs.length ? evs : [e]) { const [x, y] = toW(ev); advance(x, y); if (!drag) break; }
  });
  const up = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    if (drag) {
      const c = drag.c, w = wires[c];
      drag = null;
      if (w && !w.done) { ghosts.push({ pts: w.pts, c, t: performance.now() }); delete wires[c]; cuts++; if (w.pts.length > 3) SFX.drop(); }
      hud();
    }
  };
  cv.addEventListener('pointerup', up);
  cv.addEventListener('pointercancel', up);

  function cutWire(c, fx) {
    const w = wires[c]; if (!w) return;
    if (w.done) cuts++;
    if (fx) { ghosts.push({ pts: w.pts, c, t: performance.now() }); SFX.cut(); const m = w.pts[(w.pts.length / 2) | 0]; burst(m[0], m[1], COLS[c], 10); }
    delete wires[c];
  }

  function advance(tx, ty) {
    const d0 = drag, pts = d0.pts;
    // drag back along the wire to retract it
    for (let i = 0; i < pts.length - 8; i++) {
      if (Math.hypot(pts[i][0] - tx, pts[i][1] - ty) < 7) { pts.length = i + 1; return; }
    }
    let guard = 0;
    while (guard++ < 160) {
      const h = pts[pts.length - 1], dx = tx - h[0], dy = ty - h[1], d = Math.hypot(dx, dy);
      if (d < 1.5) break;
      const step = Math.min(3, d), ux = dx / d, uy = dy / d;
      let moved = false, hit = null;
      for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.3, -1.3]) {
        const ca = Math.cos(a), sa = Math.sin(a);
        const nx = h[0] + (ux * ca - uy * sa) * step, ny = h[1] + (ux * sa + uy * ca) * step;
        const r = check(d0.c, nx, ny, pts);
        if (r) { if (!a) hit = r; continue; }
        if (a && Math.hypot(tx - nx, ty - ny) > d - 0.25) continue;
        pts.push([nx, ny]); moved = true; break;
      }
      if (!moved) { blocked(h, hit); break; }
      tickAcc += step; if (tickAcc > 26) { tickAcc = 0; SFX.tick(tickN++); }
      const n = pts[pts.length - 1];
      if (Math.hypot(n[0] - d0.to.x, n[1] - d0.to.y) < PR + 2) { finish(d0); break; }
    }
  }

  function blocked(h, hit) {
    const now = performance.now();
    if (now - lastBuzz < 260) return;
    lastBuzz = now;
    SFX.block();
    if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* ignore */ }
    for (let i = 0; i < 7; i++) { const a = Math.random() * 6.28, v = 0.8 + Math.random() * 2.2; parts.push({ x: h[0], y: h[1], vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6, life: 1, col: i % 2 ? '#ffd640' : '#fff7c2', k: 'spark' }); }
    parts.push({ x: h[0], y: h[1], vx: 0, vy: -0.25, life: 1, col: '#9aa3b2', k: 'puff', r: 5 });
    if (hit && hit.wire != null) flashes.push({ c: hit.wire, t: now });
    if (hit && hit.pin) flashes.push({ pin: hit.pin, t: now });
  }

  function finish(d0) {
    const w = wires[d0.c];
    w.pts.push([d0.to.x, d0.to.y]); w.done = true; w.t = performance.now();
    measure(w);
    drag = null;
    SFX.connect(d0.c);
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) { /* ignore */ }
    burst(d0.to.x, d0.to.y, COLS[d0.c], 16);
    burst(d0.from.x, d0.from.y, COLS[d0.c], 8);
    hud();
    checkWin();
  }

  function burst(x, y, col, n) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 2.6; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col: i % 3 ? col : '#ffffff', k: 'spark' }); }
    parts.push({ x, y, life: 1, col, k: 'ring' });
  }

  // ---------- hints ----------
  function useHint() {
    if (!hints || won) return;
    const order = [...Array(L.k).keys()].filter((c) => !(wires[c] && wires[c].done));
    if (!order.length) return;
    // prefer the colour whose solution is most in the way of the player's current wires
    const c = order[0];
    const sol = L.sol[c];
    for (const k in wires) {
      const w = wires[k]; if (w.locked || +k === c) continue;
      if (w.pts.some((p) => G.polyD(p[0], p[1], sol) < WD + 0.5)) cutWire(+k, true);
    }
    if (drag) { drag = null; pid = null; }
    const pa = pinsOf(c), from = pa.find((p) => Math.hypot(p.x - sol[0][0], p.y - sol[0][1]) < 1) || pa[0];
    const pts = sol.map((p) => p.slice());
    if (from !== pa.find((p) => Math.hypot(p.x - sol[0][0], p.y - sol[0][1]) < 1)) pts.reverse();
    const w = { pts, done: true, t: performance.now(), hint: true };
    measure(w); wires[c] = w;
    hints--; hintsUsed++;
    SFX.hint(); setTimeout(() => SFX.connect(c), 450);
    const e = pts[pts.length - 1]; setTimeout(() => burst(e[0], e[1], COLS[c], 14), 500);
    hud(); checkWin();
  }

  // ---------- win ----------
  function checkWin() {
    for (let c = 0; c < L.k; c++) if (!(wires[c] && wires[c].done)) return;
    won = true; winT = performance.now();
    hud();
    setTimeout(() => SFX.win(), 250);
    const secs = Math.round((performance.now() - t0) / 1000);
    const stars = hintsUsed === 0 && cuts <= 2 ? 3 : hintsUsed <= 1 && cuts <= 6 ? 2 : 1;
    prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
    GS.win(stars, { ms: performance.now() - t0 });
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
    save();
    endTimer = setTimeout(() => { confetti(); showEnd(stars, secs); }, 1700);
  }
  const TITLES = ['Power restored!', 'Fully wired!', 'Spark-tastic!', 'Clean splice!', 'All lit up!'];
  function showEnd(stars, secs) {
    $('endKicker').textContent = `Level ${levelId} complete`;
    $('endTitle').textContent = levelId === TOTAL ? 'Master electrician!' : TITLES[levelId % TITLES.length];
    const star = (on, i) => `<svg viewBox="0 0 24 24" style="animation-delay:${0.15 + i * 0.15}s"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="${on ? '#ffc61a' : '#d9dce3'}" stroke="${on ? '#d88b00' : '#b9bec9'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    $('endStars').innerHTML = [0, 1, 2].map((i) => star(i < stars, i)).join('');
    $('endStats').innerHTML = `<span><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>time</span><span><b>${cuts}</b>redraws</span><span><b>${hintsUsed}</b>hints</span>`;
    $('endNote').textContent = stars === 3 ? 'Every wire first time. Flawless.' : stars === 2 ? 'Nicely done! Fewer redraws for 3 stars.' : 'Wired up! Try again without hints for more stars.';
    $('bNext').textContent = levelId === TOTAL ? 'All levels' : 'Next level';
    $('endSheet').hidden = false;
  }

  // ---------- fx canvas (confetti) ----------
  const fx = $('fx'), fctx = fx.getContext('2d');
  let conf = [];
  function confetti() {
    fx.width = innerWidth * dpr; fx.height = innerHeight * dpr;
    const cols = COLS.concat(['#ffffff', '#ffd640']);
    for (let i = 0; i < 140; i++) conf.push({ x: innerWidth / 2 + (Math.random() - 0.5) * 120, y: innerHeight * 0.45, vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, w: 5 + Math.random() * 6, col: cols[(Math.random() * cols.length) | 0], life: 1 });
  }
  function fxFrame() {
    if (!conf.length) return;
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0); fctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of conf) { p.vy += 0.32; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= 0.006; fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.r); fctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); fctx.fillStyle = p.col; fctx.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); fctx.restore(); }
    conf = conf.filter((p) => p.life > 0 && p.y < innerHeight + 40);
    if (!conf.length) fctx.clearRect(0, 0, innerWidth, innerHeight);
  }

  // ---------- render loop ----------
  function frame(t) {
    requestAnimationFrame(frame);
    fxFrame();
    if (!L) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bg, 0, 0);
    ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 0, 0);
    // fading wires (dropped / cut)
    ghosts = ghosts.filter((g) => t - g.t < 380);
    for (const g of ghosts) { ctx.globalAlpha = 1 - (t - g.t) / 380; drawWire(g.pts, COLS[g.c]); }
    ctx.globalAlpha = 1;
    // wires
    const fl = {}; flashes = flashes.filter((f) => t - f.t < 420); for (const f of flashes) if (f.c != null) fl[f.c] = 1 - (t - f.t) / 420;
    for (const k in wires) {
      const w = wires[k], col = COLS[k];
      let pts = w.pts;
      if (w.hint && t - w.t < 650) { const n = Math.max(2, Math.ceil((pts.length * (t - w.t)) / 650)); pts = pts.slice(0, n); }
      const pulse = w.done && !w.locked && t - w.t < 600 ? 22 * (1 - (t - w.t) / 600) : 0;
      const wg = won ? 10 + 6 * Math.sin((t - winT) / 120) : 0;
      if (fl[k]) { ctx.save(); pathOf(ctx, w.pts); ctx.strokeStyle = `rgba(255,60,60,${fl[k] * 0.7})`; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
      drawWire(pts, col, { glow: Math.max(pulse, wg, w.done && !w.locked ? 4 : 0) });
      if (w.locked) drawClips(w, col);
    }
    // current flowing along finished wires
    for (const k in wires) {
      const w = wires[k]; if (!w.done || !w.cum || (w.hint && t - w.t < 650)) continue;
      const n = won ? 4 : 1, spd = won ? 0.32 : 0.06;
      for (let i = 0; i < n; i++) {
        const d = ((t * spd + (i * w.len) / n + +k * 53) % (w.len + 40)) - 20;
        if (d < 0 || d > w.len) continue;
        const [x, y] = at(w, d);
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
        ctx.shadowColor = '#fff'; ctx.shadowBlur = won ? 12 : 6;
        ctx.fillStyle = won ? '#ffffff' : 'rgba(255,255,255,.85)';
        const s = won ? 3.6 : 2.6; ctx.fillRect(-s, -s, s * 2, s * 2);
        ctx.restore();
      }
    }
    // pins
    for (const p of L.pins) drawPin(p, t);
    for (const f of flashes) if (f.pin) { const k = 1 - (t - f.t) / 420; ctx.strokeStyle = `rgba(255,60,60,${k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.pin.x, f.pin.y, PR + 4 + (1 - k) * 6, 0, 7); ctx.stroke(); }
    // drag head
    if (drag) {
      const h = drag.pts[drag.pts.length - 1], col = COLS[drag.c];
      const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], 18);
      g.addColorStop(0, rgba('#ffffff', 0.9)); g.addColorStop(0.25, rgba(col, 0.6)); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0], h[1], 18, 0, 7); ctx.fill();
    }
    // particles
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      if (p.k === 'spark') { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.vx *= 0.96; p.life -= 0.035; ctx.fillStyle = p.col; ctx.globalAlpha = Math.max(0, p.life); ctx.beginPath(); ctx.arc(p.x, p.y, 1.8 * p.life + 0.6, 0, 7); ctx.fill(); }
      else if (p.k === 'puff') { p.y += p.vy; p.r += 0.5; p.life -= 0.03; ctx.globalAlpha = Math.max(0, p.life * 0.5); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
      else if (p.k === 'ring') { p.life -= 0.04; ctx.globalAlpha = Math.max(0, p.life); ctx.strokeStyle = p.col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(p.x, p.y, PR + (1 - p.life) * 22, 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    // win flash
    if (won && t - winT < 700) { ctx.fillStyle = `rgba(255,250,220,${0.35 * (1 - (t - winT) / 700)})`; ctx.fillRect(0, 0, W, H); }
  }
  requestAnimationFrame(frame);

  // ---------- tips & toast ----------
  const firstWith = (f) => { for (let i = 0; i < TOTAL; i++) if (f(LV[i])) return i + 1; return -1; };
  const TIPS = {
    1: ['Fix the cable', 'Drag from a pin to the pin of the same colour. Wires can’t cross, and they can’t go through the cable.'],
    2: ['Think first', 'Sometimes a wire has to go the long way round. Drag back along a wire to undo, or tap it to remove it.'],
  };
  TIPS[firstWith((l) => l.cables.length === 2 && l.cables[0].dx * l.cables[1].dx + l.cables[0].dy * l.cables[1].dy > 0.8)] = ['Same side', 'Both cables come from the same side now. Which wire goes on the outside?'];
  TIPS[firstWith((l) => l.obs.length)] = ['Metal parts', 'Bolts and plates block wires: route around them.'];
  TIPS[firstWith((l) => l.cables.length === 3)] = ['Three cables', 'One cable splits into two. Match every colour across the cables.'];
  TIPS[firstWith((l) => l.locked.length)] = ['Clipped wires', 'Wires with metal clips are fixed in place. Work around them.'];
  TIPS[firstWith((l) => l.cables.length === 4)] = ['Four cables', 'A junction box! Plan the order of your wires.'];
  let tipTimer = 0;
  function showTip() {
    clearTimeout(tipTimer);
    const tp = TIPS[levelId];
    $('tip').hidden = true;
    // the tutorial goes in the header's tip line, where it never covers the pins
    if (tp) GS.note(tp[0], tp[1]); else GS.note();
  }
  function hideTip() { $('tip').hidden = true; }
  let toastTimer = 0;
  function toast(s) { const el = $('toast'); el.textContent = s; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 1600); }

  // ---------- level sheet ----------
  function thumb(l) {
    let s = '<svg viewBox="0 0 360 400" aria-hidden="true"><g transform="translate(0 -80)">';
    for (const c of l.cables) { const a = (Math.atan2(c.dy, c.dx) * 180) / Math.PI; s += `<rect x="0" y="${-c.R}" width="700" height="${c.R * 2}" fill="#2a2f38" transform="translate(${c.x} ${c.y}) rotate(${a})"/><circle cx="${c.x}" cy="${c.y}" r="${c.R}" fill="#8a929e"/><circle cx="${c.x}" cy="${c.y}" r="${c.R - 6}" fill="#1c2026"/>`; }
    for (const o of l.obs) s += o.t === 'c' ? `<circle cx="${o.x}" cy="${o.y}" r="${o.r}" fill="#a3acb8"/>` : `<rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="4" fill="#a3acb8"/>`;
    for (const lk of l.locked) s += `<polyline points="${lk.p.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${COLS[lk.c]}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (const p of l.pins) s += `<circle cx="${p.x}" cy="${p.y}" r="11" fill="${COLS[p.c]}"/>`;
    return s + '</g></svg>';
  }
  function openLevels() {
    const unl = devAll() ? TOTAL : prog.unlocked;
    const tot = Object.values(prog.stars).reduce((a, b) => a + b, 0);
    $('totalStars').textContent = `★ ${tot} / ${TOTAL * 3} stars`;
    $('levelGrid').innerHTML = LV.map((l, i) => {
      const n = i + 1, open = n <= unl, st = prog.stars[n] || 0;
      return `<button class="cell${n === levelId ? ' cur' : ''}" data-n="${n}" type="button" ${open ? '' : 'disabled'} aria-label="Level ${n}">${open ? thumb(l) : '<div class="lock">🔒</div>'}<b>${n}</b><span class="s">${open ? '★'.repeat(st) + '☆'.repeat(3 - st) : ''}</span></button>`;
    }).join('');
    $('levelSheet').hidden = false;
  }
  $('levelGrid').addEventListener('click', (e) => { const b = e.target.closest('.cell'); if (!b || b.disabled) return; $('levelSheet').hidden = true; load(+b.dataset.n); });
  $('bLevels').onclick = openLevels;
  $('bClose').onclick = () => ($('levelSheet').hidden = true);
  $('levelSheet').addEventListener('click', (e) => { if (e.target.id === 'levelSheet') $('levelSheet').hidden = true; });
  $('bAgain').onclick = () => load(levelId);
  $('bNext').onclick = () => { if (levelId >= TOTAL) { $('endSheet').hidden = true; openLevels(); } else load(levelId + 1); };
  $('bHint').onclick = useHint;
  $('bReset').onclick = () => {
    if (won) return;
    let any = false;
    for (const k in wires) if (!wires[k].locked) { ghosts.push({ pts: wires[k].pts, c: +k, t: performance.now() }); delete wires[k]; any = true; }
    drag = null; pid = null;
    if (any) { SFX.cut(); hud(); }
  };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(prog.sound)); if ($('soundLabel')) $('soundLabel').textContent = prog.sound ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', prog.sound ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { prog.sound = !prog.sound; save(); syncSound(); };
  syncSound();

  // test hook
  window.__cf = { level: () => L, wires: () => wires, load, won: () => won, toScreen: (x, y) => { const r = cv.getBoundingClientRect(); return [r.left + x * sc, r.top + y * sc]; } };

  const start = Math.min(Math.max(1, prog.last || 1), devAll() ? TOTAL : prog.unlocked);
  load(start);
})();
