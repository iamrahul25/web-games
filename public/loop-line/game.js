/* Loop Line: draw the rails, press Go, and get every train home without a crash. */
{
  const E = window.LoopEngine;
  const LEVELS = window.LOOP_LEVELS;
  const TOTAL = LEVELS.length;
  const { BW, BH, DEPOT, COLORS } = E;
  const $ = (id) => document.getElementById(id);
  const KEY = 'loop-line-v1';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let prog = { unlocked: 1, stars: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null, nbuf = null;
  function A() {
    if (!soundOn) return null;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      if (!nbuf) { nbuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.07, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, freq, vol, type = 'bandpass', q = 1) {
    const a = A(); if (!a) return;
    const t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = nbuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(a.destination); s.start(t, Math.random() * 0.5); s.stop(t + dur);
  }
  const sfx = {
    draw: () => tone(900 + Math.random() * 200, 0.04, 'triangle', 0.025),
    done: (k) => { tone(660 + k * 60, 0.12, 'triangle', 0.06); tone(990 + k * 60, 0.18, 'triangle', 0.05, 0.08); },
    bad: () => tone(160, 0.12, 'square', 0.03),
    whistle: () => { tone(880, 0.35, 'sine', 0.06, 0, 860); tone(1100, 0.35, 'sine', 0.05, 0, 1080); tone(880, 0.5, 'sine', 0.06, 0.4, 820); tone(1100, 0.5, 'sine', 0.05, 0.4, 1060); },
    chug: () => noise(0.06, 300, 0.05, 'lowpass', 0.5),
    arrive: (k) => tone([784, 880, 988, 1047, 1175][k % 5], 0.3, 'triangle', 0.07),
    crash: () => { noise(0.9, 120, 0.5, 'lowpass', 0.7); noise(0.5, 1500, 0.2, 'bandpass', 0.6); tone(110, 0.6, 'sawtooth', 0.06, 0, 40); },
    win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, i * 0.09)),
    tap: () => tone(700, 0.05, 'sine', 0.04),
  };

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let idx = 0, lv = null, raw = [], tracks = [], undo = [], mode = 'edit', t = 0, fast = false, hints = 0, ghost = -1;
  let drawing = null, particles = [], shake = 0, crash = null, arrived = [], dpr = 1, k = 1, ptr = null, pulse = 0, endTimer = 0;

  const INTRO = {
    1: 'Drag from the numbered station to the station of the same colour, then press Go.',
    2: 'Rails can\'t go through rocks, trees or ponds. Draw around them.',
    4: 'All trains leave together. If they would meet, draw a loop so one waits.',
    5: 'The number is how many cars the train has. Long trains block a crossing for longer.',
    10: 'Express trains (⚡) run faster than the rest.',
    11: 'Slow trains (🐢) take their time. Use that.',
    13: 'Grey patrol trains circle forever. Cross their ring when it\'s clear.',
    19: 'Four trains! Check the arrival times by each station before you press Go.',
  };

  function fit() {
    const r = $('stage').getBoundingClientRect();
    k = Math.min(r.width / BW, r.height / BH);
    const w = Math.floor(BW * k), h = Math.floor(BH * k);
    dpr = Math.min(2, window.devicePixelRatio || 1);
    view.style.width = w + 'px'; view.style.height = h + 'px';
    view.width = Math.round(w * dpr); view.height = Math.round(h * dpr);
  }
  window.addEventListener('resize', fit);
  GS.onResize(() => { if (lv) fit(); });

  function load(i) {
    idx = i; lv = LEVELS[i];
    GS.level(lv.id);
    raw = lv.trains.map(() => null); tracks = raw.slice(); undo = [];
    mode = 'edit'; t = 0; hints = 0; ghost = -1; drawing = null; crash = null; particles = []; arrived = lv.trains.map(() => false);
    clearTimeout(endTimer);
    GS.head({ eyebrow: `Level ${lv.id} of ${LEVELS.length}`, title: lv.name, tag: GS.diff(i, LEVELS.length), tip: (INTRO[lv.id] || 'Drag from a station to the station of the same colour, then press Go.').replace(/<[^>]+>/g, '') });
    $('endSheet').hidden = true;
    prog.last = lv.id; save();
    fit(); ui();
  }

  // ---------- ui ----------
  const STAR = (on, s = 46) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffc21a' : '#d5e4e8'}" stroke="${on ? '#e59a00' : '#b9cdd3'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  const total = () => tracks.reduce((a, tr) => a + (tr ? tr.len : 0), 0);
  function starsFor(len) { let s = len <= lv.par * 1.15 ? 3 : len <= lv.par * 1.5 ? 2 : 1; if (hints) s = Math.min(s, 2); return s; }
  function ui() {
    const L = total();
    $('trackLen').textContent = `${Math.round(L / 10)} m`;
    const span = lv.par * 2;
    $('mfill').style.width = Math.min(100, (L / span) * 100) + '%';
    $('mfill').style.backgroundPosition = `${Math.min(100, (L / span) * 100)}% 0`;
    $('m3').style.left = (115 / 2) + '%';
    $('m2').style.left = (150 / 2) + '%';
    $('mstars').innerHTML = [0, 1, 2].map((s) => STAR(s < (L ? starsFor(L) : hints ? 2 : 3), 18)).join('');
    const ready = tracks.every(Boolean);
    const go = $('bGo');
    go.classList.toggle('ready', ready && mode === 'edit');
    go.classList.toggle('stop', mode === 'run');
    go.disabled = mode === 'edit' ? !ready : false;
    $('goText').textContent = mode === 'run' ? 'Stop' : mode === 'crash' ? 'Retry' : 'Go';
    go.querySelector('svg').innerHTML = mode === 'run' ? '<rect x="6" y="6" width="12" height="12" rx="2"/>' : mode === 'crash' ? '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" style="fill:none;stroke:#fff;stroke-width:2.6"/>' : '<path d="M7 4.5v15l12-7.5z"/>';
    $('bUndo').disabled = mode !== 'edit' || !undo.length;
    $('bClear').disabled = mode !== 'edit' || !tracks.some(Boolean);
    $('bHint').disabled = mode !== 'edit';
    $('bFast').setAttribute('aria-pressed', String(fast));
    $('bFast2').setAttribute('aria-pressed', String(fast));
  }
  let toastT = 0;
  function toast(msg, ms = 2600) {
    const el = $('toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms);
  }
  function banner(msg) {
    const b = $('banner');
    if (!msg) { b.hidden = true; return; }
    b.textContent = msg; b.hidden = false; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  }

  // ---------- drawing tracks ----------
  const toWorld = (e) => { const r = view.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * BW, ((e.clientY - r.top) / r.height) * BH]; };
  const near = (p, q, d) => Math.hypot(p[0] - q[0], p[1] - q[1]) < d;

  view.addEventListener('pointerdown', (e) => {
    A();
    const p = toWorld(e);
    ptr = p;
    if (mode !== 'edit') return;
    for (let i = 0; i < lv.trains.length; i++) {
      const tn = lv.trains[i];
      const fromStart = near(p, tn.from, DEPOT + 10), fromEnd = !fromStart && near(p, tn.to, DEPOT + 10);
      if (!fromStart && !fromEnd) continue;
      view.setPointerCapture(e.pointerId);
      const a = fromStart ? tn.from : tn.to, b = fromStart ? tn.to : tn.from;
      drawing = { i, pts: [[a[0], a[1]]], goal: b, reversed: fromEnd, moved: false, bad: 0, acc: 0, preview: null };
      sfx.tap();
      return;
    }
  });

  view.addEventListener('pointermove', (e) => {
    const p = toWorld(e);
    ptr = p;
    if (!drawing) return;
    const d = drawing, last = d.pts[d.pts.length - 1];
    const dist = Math.hypot(p[0] - last[0], p[1] - last[1]);
    if (dist < 7) return;
    // close enough to the goal: snap in
    if (near(p, d.goal, DEPOT + 6) && d.pts.length > 2 && E.segClear(lvFor(d.i), last[0], last[1], d.goal[0], d.goal[1], d.i)) {
      d.pts.push([d.goal[0], d.goal[1]]);
      finish(true);
      return;
    }
    const steps = Math.ceil(dist / 7);
    let prev = last;
    for (let s = 1; s <= steps; s++) {
      const q = [last[0] + ((p[0] - last[0]) * s) / steps, last[1] + ((p[1] - last[1]) * s) / steps];
      if (!E.segClear(lvFor(d.i), prev[0], prev[1], q[0], q[1], d.i)) { d.bad = 1; if (performance.now() - (d.badAt || 0) > 300) { sfx.bad(); d.badAt = performance.now(); } break; }
      d.pts.push(q); prev = q; d.moved = true; d.bad = 0;
      d.acc += 7;
      if (d.acc > 40) { d.acc = 0; sfx.draw(); }
    }
    d.preview = d.pts.length > 1 ? E.track(d.pts) : null;
  });

  const lvFor = () => lv;
  function finish(ok) {
    const d = drawing;
    drawing = null;
    if (!d) return;
    if (!ok) {
      if (!d.moved) {
        if (raw[d.i]) { pushUndo(); raw[d.i] = null; tracks[d.i] = null; toast('Track removed', 1200); }
      } else toast(`Finish the track on the ${COLORS[d.i].name} station`, 1800);
      ui();
      return;
    }
    let pts = d.pts;
    if (d.reversed) pts = pts.slice().reverse();
    pushUndo();
    raw[d.i] = pts;
    tracks[d.i] = E.track(pts);
    if (ghost === d.i) ghost = -1;
    sfx.done(d.i);
    burst(d.goal[0], d.goal[1], COLORS[d.i].main, 12);
    ui();
  }
  view.addEventListener('pointerup', () => finish(false));
  view.addEventListener('pointercancel', () => finish(false));
  view.addEventListener('pointerleave', () => { ptr = null; });

  function pushUndo() { undo.push(raw.slice()); if (undo.length > 60) undo.shift(); }

  // ---------- run ----------
  function start() {
    if (!tracks.every(Boolean)) return;
    mode = 'run'; t = 0; crash = null; arrived = lv.trains.map(() => false);
    sfx.whistle(); banner('');
    ui();
  }
  function stop() { mode = 'edit'; t = 0; crash = null; banner(''); clearTimeout(endTimer); ui(); }

  let chugT = 0;
  function update(dt) {
    if (mode !== 'run') return;
    const step = dt * (fast ? 2.5 : 1);
    const t0 = t;
    t += step;
    const hit = E.collide(lv, tracks, t0, t, 1 / 120);
    if (hit) {
      t = hit.t; crash = hit; mode = 'crash'; GS.fail('crash');
      sfx.crash(); shake = 14;
      if (navigator.vibrate) navigator.vibrate([40, 30, 60]);
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 160;
        particles.push({ x: hit.x, y: hit.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.6 + Math.random() * 0.6, c: i % 3 ? '#ff9f1a' : '#ffe066', r: 2 + Math.random() * 4, kind: 'fire' });
      }
      for (let i = 0; i < 14; i++) particles.push({ x: hit.x, y: hit.y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 40, life: 0, max: 1.6, c: '#5b6470', r: 6 + Math.random() * 6, kind: 'smoke' });
      banner('Crash! Change your tracks and try again');
      ui();
      endTimer = setTimeout(() => showEnd(false), 1300);
      return;
    }
    chugT += step;
    if (chugT > 0.32) { chugT = 0; sfx.chug(); }
    let all = true;
    lv.trains.forEach((_, i) => {
      const done = t >= E.arrival(lv, tracks, i);
      if (done && !arrived[i]) { arrived[i] = true; sfx.arrive(i); burst(lv.trains[i].to[0], lv.trains[i].to[1], COLORS[i].main, 18); }
      if (!done) all = false;
    });
    if (all) {
      mode = 'won';
      sfx.win();
      for (let i = 0; i < 60; i++) {
        const tn = lv.trains[i % lv.trains.length];
        burst(tn.to[0], tn.to[1], COLORS[i % lv.trains.length].main, 1);
      }
      const s = starsFor(total());
      prog.stars[lv.id] = Math.max(prog.stars[lv.id] || 0, s);
      GS.win(s);
      prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, lv.id + 1));
      save();
      ui();
      endTimer = setTimeout(() => showEnd(true, s), 900);
    }
  }

  function showEnd(won, s) {
    $('endBadge').textContent = won ? '🚂' : '💥';
    $('endBadge').className = 'badge' + (won ? '' : ' bad');
    $('endTitle').textContent = won ? (lv.id === TOTAL ? 'Every line runs on time!' : s === 3 ? 'Perfect timetable!' : 'All aboard!') : 'Crash!';
    $('endStars').innerHTML = won ? [0, 1, 2].map((q) => STAR(q < s).replace('<svg ', `<svg style="animation-delay:${0.1 + q * 0.15}s" `)).join('') : '';
    const L = Math.round(total() / 10), par3 = Math.round((lv.par * 1.15) / 10);
    $('endNote').textContent = won
      ? s === 3 ? `Every train arrived safely using ${L} m of track.` : hints ? `Solved with a hint. Try again without hints for 3 stars.` : `${L} m of track used. Use ${par3} m or less for 3 stars.`
      : `The ${COLORS[crash.a]?.name || 'grey'} and ${crash.b >= 0 ? COLORS[crash.b].name : 'patrol'} trains collided. Add a loop or a detour so one of them waits.`;
    $('bEdit').textContent = won ? 'Replay' : 'Edit tracks';
    $('bNext').textContent = won ? (lv.id === TOTAL ? 'All levels' : 'Next level') : 'Levels';
    $('bNext').onclick = () => { $('endSheet').hidden = true; if (won && lv.id < TOTAL) load(idx + 1); else openLevels(); };
    $('endSheet').hidden = false;
  }

  // ---------- render ----------
  function burst(x, y, c, n) {
    if (reduce) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 120;
      particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, life: 0, max: 0.8 + Math.random() * 0.5, c, r: 2 + Math.random() * 2.5, kind: 'conf', rot: Math.random() * 6 });
    }
  }

  function background() {
    const g = ctx.createLinearGradient(0, 0, 0, BH);
    g.addColorStop(0, '#dff6f6'); g.addColorStop(1, '#c4e9ec');
    ctx.fillStyle = g; ctx.fillRect(0, 0, BW, BH);
    ctx.strokeStyle = 'rgba(20,90,110,0.06)'; ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 20; x < BW; x += 20) { ctx.moveTo(x, 0); ctx.lineTo(x, BH); }
    for (let y = 20; y < BH; y += 20) { ctx.moveTo(0, y); ctx.lineTo(BW, y); }
    ctx.stroke();
    const v = ctx.createRadialGradient(BW / 2, BH / 2, BH * 0.3, BW / 2, BH / 2, BH * 0.75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,60,80,0.12)');
    ctx.fillStyle = v; ctx.fillRect(0, 0, BW, BH);
  }

  function blob(o, jitter) {
    const n = 11, r = E.rng(Math.round(o.x * 13 + o.y * 7));
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, rr = o.r * (1 - jitter / 2 + r() * jitter);
      const x = o.x + Math.cos(a) * rr, y = o.y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  function obstacles(time) {
    for (const o of lv.obstacles) {
      ctx.save();
      if (o.kind === 'pond') {
        ctx.fillStyle = 'rgba(20,70,90,0.12)'; ctx.beginPath(); ctx.ellipse(o.x + 2, o.y + 4, o.r + 2, o.r * 0.82 + 2, 0, 0, 7); ctx.fill();
        const g = ctx.createRadialGradient(o.x - o.r * 0.3, o.y - o.r * 0.3, 2, o.x, o.y, o.r);
        g.addColorStop(0, '#7fd2ff'); g.addColorStop(1, '#2b8fd6');
        ctx.fillStyle = g; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r, o.r * 0.82, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2;
        const rp = (time * 0.6 + o.x) % 1;
        ctx.globalAlpha = 1 - rp; ctx.beginPath(); ctx.ellipse(o.x, o.y, o.r * 0.6 * rp + 3, o.r * 0.45 * rp + 2, 0, 0, 7); ctx.stroke();
      } else if (o.kind === 'tree') {
        ctx.fillStyle = 'rgba(20,70,60,0.16)'; ctx.beginPath(); ctx.arc(o.x + 4, o.y + 6, o.r, 0, 7); ctx.fill();
        const r = E.rng(Math.round(o.x * 3 + o.y));
        const parts = [[0, 0, 1], [-0.45, -0.25, 0.62], [0.42, -0.3, 0.58], [0.1, 0.4, 0.6]];
        for (const [dx, dy, s] of parts) {
          const g = ctx.createRadialGradient(o.x + dx * o.r - o.r * s * 0.3, o.y + dy * o.r - o.r * s * 0.35, 1, o.x + dx * o.r, o.y + dy * o.r, o.r * s);
          g.addColorStop(0, '#7ee07a'); g.addColorStop(1, '#2e9b4a');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o.x + dx * o.r * 0.6, o.y + dy * o.r * 0.6, o.r * s * (0.95 + r() * 0.1), 0, 7); ctx.fill();
        }
      } else {
        ctx.fillStyle = 'rgba(20,50,60,0.18)'; ctx.translate(3, 5); blob(o, 0.25); ctx.fill(); ctx.translate(-3, -5);
        const g = ctx.createLinearGradient(o.x - o.r, o.y - o.r, o.x + o.r, o.y + o.r);
        g.addColorStop(0, '#c9d1d8'); g.addColorStop(1, '#7d8a96');
        ctx.fillStyle = g; ctx.strokeStyle = '#5e6a75'; ctx.lineWidth = 1.5;
        blob(o, 0.25); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(o.x - o.r * 0.3, o.y - o.r * 0.35, o.r * 0.32, o.r * 0.16, -0.5, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
  }

  function rails(tr, col, alpha = 1, from = 0) {
    const n = tr.x.length;
    if (n < 2) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // soft shadow bed
    ctx.strokeStyle = 'rgba(10,50,70,0.10)'; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(tr.x[from] + 1.5, tr.y[from] + 3); for (let i = from + 1; i < n; i++) ctx.lineTo(tr.x[i] + 1.5, tr.y[i] + 3); ctx.stroke();
    // sleepers
    ctx.strokeStyle = col.dark; ctx.lineWidth = 2.6; ctx.lineCap = 'butt';
    ctx.beginPath();
    for (let i = from; i < n; i += 3) {
      const a = tr.a[i], nx = -Math.sin(a) * 6.8, ny = Math.cos(a) * 6.8;
      ctx.moveTo(tr.x[i] - nx, tr.y[i] - ny); ctx.lineTo(tr.x[i] + nx, tr.y[i] + ny);
    }
    ctx.stroke();
    // two rails
    ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.strokeStyle = col.main; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = from; i < n; i++) {
        const a = tr.a[i], x = tr.x[i] - Math.sin(a) * 4 * side, y = tr.y[i] + Math.cos(a) * 4 * side;
        if (i === from) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ctx.restore();
  }

  const GREY = { main: '#8a97a3', dark: '#5f6b76', light: '#cbd3da', name: 'grey' };
  function patrolRails() {
    for (const p of lv.patrols) {
      const n = Math.ceil((Math.PI * 2 * p.r) / E.STEP) + 1, x = new Float32Array(n), y = new Float32Array(n), a = new Float32Array(n);
      for (let i = 0; i < n; i++) { const th = (i / (n - 1)) * Math.PI * 2; x[i] = p.x + Math.cos(th) * p.r; y[i] = p.y + Math.sin(th) * p.r; a[i] = th + Math.PI / 2; }
      rails({ x, y, a }, GREY, 0.9);
      ctx.fillStyle = 'rgba(95,107,118,0.12)'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r - 10, 0, 7); ctx.fill();
      // little arrow showing direction
      ctx.save(); ctx.translate(p.x, p.y); ctx.strokeStyle = 'rgba(95,107,118,0.5)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 1.4 * p.dir, p.dir < 0); ctx.stroke();
      const ea = Math.PI * 1.4 * p.dir, ex = Math.cos(ea) * 12, ey = Math.sin(ea) * 12;
      ctx.translate(ex, ey); ctx.rotate(ea + (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2));
      ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(0, 2); ctx.lineTo(4, -3); ctx.stroke();
      ctx.restore();
    }
  }

  function car(c, col, isHead, isTail, express) {
    ctx.save();
    ctx.translate(c.x, c.y); ctx.rotate(c.a);
    ctx.fillStyle = 'rgba(10,40,60,0.22)'; ctx.beginPath(); ctx.roundRect(-6.5 + 1.5, -6 + 3, 13, 12, 3.5); ctx.fill();
    // wheels
    ctx.fillStyle = '#1f2a33';
    for (const wx of [-4, 4]) for (const wy of [-6.2, 5]) { ctx.beginPath(); ctx.roundRect(wx - 2, wy, 4, 1.4, 0.6); ctx.fill(); }
    const g = ctx.createLinearGradient(0, -6, 0, 6);
    g.addColorStop(0, col.light); g.addColorStop(0.35, col.main); g.addColorStop(1, col.dark);
    ctx.fillStyle = g; ctx.strokeStyle = col.dark; ctx.lineWidth = 0.8;
    ctx.beginPath();
    if (isHead) ctx.roundRect(-6.5, -5.5, 14, 11, [3, 5.5, 5.5, 3]); else ctx.roundRect(-6.5, -5.5, 13, 11, 3);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    if (isHead) { ctx.beginPath(); ctx.roundRect(-1, -3.6, 5, 7.2, 2); ctx.fill(); ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.arc(6.6, 0, 1.4, 0, 7); ctx.fill(); }
    else { ctx.beginPath(); ctx.roundRect(-4, -2.2, 8, 4.4, 2); ctx.fill(); }
    if (express) { ctx.fillStyle = '#fff'; ctx.fillRect(-6, -0.6, isHead ? 4 : 12, 1.2); }
    void isTail;
    ctx.restore();
  }

  function station(x, y, col, label, kind, lit) {
    ctx.save();
    ctx.translate(x, y);
    const w = 34, h = 26, top = 8;
    ctx.fillStyle = 'rgba(10,40,60,0.25)'; ctx.beginPath(); ctx.ellipse(4, h / 2 + 4, w / 2 + 3, 7, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, col.dark); g.addColorStop(0.3, col.main); g.addColorStop(0.65, col.light); g.addColorStop(1, col.dark);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2, h / 2); ctx.ellipse(0, h / 2, w / 2, top / 2, 0, Math.PI, 0, true); ctx.lineTo(w / 2, -h / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = col.light; ctx.strokeStyle = col.dark; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(0, -h / 2, w / 2, top / 2, 0, 0, 7); ctx.fill(); ctx.stroke();
    if (lit) { ctx.shadowColor = col.main; ctx.shadowBlur = 18; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -h / 2, w / 2, top / 2, 0, 0, 7); ctx.stroke(); ctx.shadowBlur = 0; }
    if (kind === 'start') {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 3, 9.5, 0, 7); ctx.fill();
      ctx.strokeStyle = col.dark; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = '#12304a'; ctx.font = "700 13px Fredoka, ui-rounded, sans-serif"; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 3.6);
    } else {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 3, 7, 0, 7); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 3, 2.8, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
    frame.last = now;
    if (!lv) return requestAnimationFrame(frame);
    update(dt);
    const time = now / 1000;
    pulse += dt;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, view.width, view.height);
    const s = (view.width / BW);
    const sh = shake > 0.3 ? (Math.random() - 0.5) * shake : 0;
    shake *= Math.pow(0.02, dt);
    ctx.setTransform(s, 0, 0, s, sh * s, sh * 0.6 * s);
    background();
    patrolRails();
    obstacles(time);
    // hint ghost
    if (ghost >= 0 && !tracks[ghost]) {
      const tr = E.track(lv.sol[ghost]);
      ctx.save(); ctx.setLineDash([6, 7]); ctx.lineDashOffset = -time * 20; ctx.strokeStyle = COLORS[ghost].main; ctx.globalAlpha = 0.65; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); for (let i = 0; i < tr.x.length; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, tr.x[i], tr.y[i]); ctx.stroke(); ctx.restore();
    }
    tracks.forEach((tr, i) => { if (tr && !(drawing && drawing.i === i)) rails(tr, COLORS[i]); });
    if (drawing && drawing.preview) rails(drawing.preview, COLORS[drawing.i], 0.85);

    // trains (stations are drawn after, so cars slide out from under them)
    const tt = mode === 'edit' ? 0 : t;
    const cs = E.cars(lv, tracks, tt);
    for (const c of cs) {
      if (c.patrol) car(c, GREY, c.car === 0, false, false);
      else { const tn = lv.trains[c.train]; car(c, COLORS[c.train], c.car === 0, c.car === tn.cars - 1, tn.speed > 1); }
    }
    lv.trains.forEach((tn, i) => {
      const col = COLORS[i];
      station(tn.to[0], tn.to[1], col, '', 'end', arrived[i]);
      station(tn.from[0], tn.from[1], col, String(tn.cars), 'start', drawing && drawing.i === i);
      if (tn.speed !== 1) {
        ctx.font = '13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(tn.speed > 1 ? '⚡' : '🐢', tn.from[0] + 17, tn.from[1] - 16);
      }
      // arrival time tag
      if (tracks[i] && mode !== 'won') {
        const sec = E.arrival(lv, tracks, i).toFixed(1) + 's';
        ctx.font = '600 11px Fredoka, ui-rounded, sans-serif';
        const w = ctx.measureText(sec).width + 10, x = Math.min(BW - w / 2 - 4, Math.max(w / 2 + 4, tn.to[0])), y = tn.to[1] + 26;
        ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 8, w, 16, 8); ctx.fill();
        ctx.strokeStyle = col.main; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#12304a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sec, x, y + 0.5);
      }
      // a gentle pulse on stations still waiting for a track
      if (mode === 'edit' && !tracks[i] && !drawing) {
        const r = DEPOT + 4 + ((pulse * 1.2 + i * 0.3) % 1) * 12;
        ctx.strokeStyle = col.main; ctx.globalAlpha = 1 - ((pulse * 1.2 + i * 0.3) % 1); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(tn.from[0], tn.from[1], r, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
      }
    });

    // finger marker while drawing
    if (drawing && ptr) {
      const col = COLORS[drawing.i];
      ctx.fillStyle = drawing.bad ? 'rgba(239,68,68,0.25)' : col.main + '33';
      ctx.beginPath(); ctx.arc(ptr[0], ptr[1], 16, 0, 7); ctx.fill();
      ctx.strokeStyle = drawing.bad ? '#ef4444' : col.main; ctx.lineWidth = 2; ctx.stroke();
      const g = drawing.goal;
      ctx.setLineDash([3, 5]); ctx.strokeStyle = col.main; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.arc(g[0], g[1], DEPOT + 8 + Math.sin(time * 6) * 2, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    // crash mark
    if (crash) {
      ctx.save(); ctx.translate(crash.x, crash.y);
      const k2 = Math.min(1, (pulse % 100) * 3);
      ctx.strokeStyle = '#ef233c'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = 0.9 * k2;
      ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-13, -13); ctx.lineTo(13, 13); ctx.moveTo(13, -13); ctx.lineTo(-13, 13); ctx.stroke();
      ctx.restore();
    }
    // particles
    particles = particles.filter((p) => (p.life += dt) < p.max);
    for (const p of particles) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const q = p.life / p.max;
      if (p.kind === 'smoke') { p.vx *= 0.98; p.vy -= 10 * dt; ctx.globalAlpha = 0.5 * (1 - q); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + q * 2), 0, 7); ctx.fill(); }
      else if (p.kind === 'fire') { p.vx *= 0.93; p.vy *= 0.93; ctx.globalAlpha = 1 - q; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - q * 0.6), 0, 7); ctx.fill(); }
      else { p.vy += 220 * dt; p.rot += dt * 8; ctx.globalAlpha = 1 - q; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  }

  // ---------- buttons ----------
  $('bGo').onclick = () => { if (mode === 'edit') start(); else if (mode === 'run' || mode === 'crash') { $('endSheet').hidden = true; stop(); } };
  $('bUndo').onclick = () => { if (!undo.length || mode !== 'edit') return; raw = undo.pop(); tracks = raw.map((p) => (p ? E.track(p) : null)); sfx.tap(); ui(); };
  $('bClear').onclick = () => { if (mode !== 'edit' || !tracks.some(Boolean)) return; pushUndo(); raw = raw.map(() => null); tracks = raw.slice(); sfx.tap(); ui(); };
  $('bHint').onclick = () => {
    if (mode !== 'edit') return;
    // show the solution track of the first train whose track is missing or differs most
    let pick = tracks.findIndex((tr) => !tr);
    if (pick < 0) {
      let worst = -1, wd = -1;
      tracks.forEach((tr, i) => { const d = Math.abs(tr.len - E.track(lv.sol[i]).len); if (d > wd) { wd = d; worst = i; } });
      pick = worst;
      pushUndo(); raw[pick] = null; tracks[pick] = null;
    }
    GS.hint(); ghost = pick; hints++;
    sfx.tap();
    toast(`Hint: trace the dashed ${COLORS[pick].name} track.`);
    ui();
  };
  $('bFast').onclick = () => { fast = !fast; sfx.tap(); ui(); };
  $('bFast2').onclick = () => $('bFast').click();
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); sfx.tap(); };
  syncSound();
  $('bEdit').onclick = () => { $('endSheet').hidden = true; if (mode === 'won') { load(idx); } else stop(); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.tagName === 'BUTTON') return; e.preventDefault(); $('bGo').click(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); $('bUndo').click(); }
  });

  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function thumb(c, l) {
    const x = c.getContext('2d'), sc = c.width / BW;
    x.setTransform(sc, 0, 0, sc, 0, 0);
    x.fillStyle = '#d4f0f2'; x.fillRect(0, 0, BW, BH);
    for (const p of l.patrols) { x.strokeStyle = '#8a97a3'; x.lineWidth = 10; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.stroke(); }
    for (const o of l.obstacles) { x.fillStyle = o.kind === 'pond' ? '#4aa8e6' : o.kind === 'tree' ? '#3fae5a' : '#9aa6b1'; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 7); x.fill(); }
    l.trains.forEach((t, i) => {
      x.fillStyle = COLORS[i].main;
      x.beginPath(); x.roundRect(t.from[0] - 22, t.from[1] - 20, 44, 40, 10); x.fill();
      x.globalAlpha = 0.55; x.beginPath(); x.roundRect(t.to[0] - 22, t.to[1] - 20, 44, 40, 10); x.fill(); x.globalAlpha = 1;
    });
  }
  function openLevels() {
    const grid = $('levelGrid');
    grid.innerHTML = '';
    let got = 0;
    LEVELS.forEach((l, i) => {
      const st = prog.stars[l.id] || 0;
      got += st;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lcell' + (lv && l.id === lv.id ? ' cur' : '');
      b.disabled = l.id > prog.unlocked && !unlockAll();
      const c = document.createElement('canvas'); c.width = 100; c.height = 160;
      thumb(c, l);
      b.appendChild(c);
      b.insertAdjacentHTML('beforeend', `<b>${l.id}</b><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`);
      b.setAttribute('aria-label', `Level ${l.id}, ${l.name}${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; load(i); };
      grid.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars · ${prog.unlocked} of ${TOTAL} levels open`;
    $('levelSheet').hidden = false;
  }

  load(Math.max(0, Math.min(TOTAL - 1, Math.min(prog.last || 1, prog.unlocked) - 1)));
  requestAnimationFrame(frame);
}
