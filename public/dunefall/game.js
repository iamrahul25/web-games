/* Dunefall: drawing, controls, screens and saves. The rules are in engine.js. */
(() => {
  'use strict';
  const { Game, W, H, G, N, COLORS: NAMES, colorsAt } = Engine;
  const $ = (id) => document.getElementById(id), KEY = 'dunefall-v1';
  // Play data for the site (public/shared/gshell.js): every run is one endless try with a score.
  const GSx = window.GS || { level() {}, score() {} };

  // ---------- saves: the best score and the sound switch ----------
  const prog = { v: 1, best: 0, muted: false, games: 0 };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };

  // ---------- colors ----------
  const RGB = [null, [226, 98, 64], [245, 186, 60], [44, 182, 150], [84, 132, 232], [190, 110, 222]];
  const TONES = 16;
  const pack = (r, g, b, a = 255) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const WHITE = pack(255, 250, 235);
  const shadeRGB = (rgb, t) => {
    if (t <= 8) { const f = 0.66 + 0.34 * t / 8; return rgb.map((v) => Math.round(v * f)); }
    const k = (t - 8) / 7 * 0.38; return rgb.map((v) => Math.round(v + (255 - v) * k));
  };
  const css = (rgb, t = 8) => `rgb(${shadeRGB(rgb, t).join(',')})`;
  const LUT = new Uint32Array(RGB.length * TONES), GHOST_EDGE = new Uint32Array(RGB.length), GHOST_FILL = new Uint32Array(RGB.length);
  for (let c = 1; c < RGB.length; c++) {
    for (let t = 0; t < TONES; t++) { const [r, g, b] = shadeRGB(RGB[c], t); LUT[c * TONES + t] = pack(r, g, b); }
    GHOST_EDGE[c] = pack(...RGB[c], 120); GHOST_FILL[c] = pack(...RGB[c], 34);
  }

  // ---------- state ----------
  let game = null, state = 'menu';          // menu | play | pause | over
  let shownScore = 0, parts = [], pops = [];
  const keys = { left: false, right: false, soft: false }, pad = { left: false, right: false, soft: false };
  let holdT = 0, moveAcc = 0, lastDir = 0, drag = null;
  const HSPEED = 66;                        // grains a second while a move key is held
  const rnd = (n) => (Math.random() * n) | 0;
  const touchy = () => matchMedia('(pointer: coarse)').matches;
  const buzz = (p) => { if (navigator.vibrate && touchy()) try { navigator.vibrate(p); } catch (e) { /* ignore */ } };

  function events(type, e) {
    if (type === 'turn') Sound.play('turn');
    else if (type === 'land') {
      const p = e.piece, n = p.m.length;
      for (let c = 0; c < n; c++) {             // a puff of dust along the bottom edge
        let low = -1; for (let r = 0; r < n; r++) if (p.m[r][c]) low = r;
        if (low < 0) continue;
        for (let k = 0; k < (e.hard ? 7 : 3); k++) parts.push({ x: p.x + c * G + Math.random() * G, y: p.y + (low + 1) * G, vx: (Math.random() - 0.5) * 50, vy: -10 - Math.random() * (e.hard ? 40 : 18), t: 0, life: 0.45 + Math.random() * 0.3, col: 'rgba(255,236,200,.8)', s: 1 });
      }
      if (e.hard) { Sound.play('slam'); buzz(18); } else Sound.play('land');
    } else if (type === 'sweep') {
      pops.push({ text: '+' + e.pts.toLocaleString('en-US'), sub: e.chain > 1 ? 'Chain ×' + e.chain : '', y: e.y, t: 0 });
      Sound.play('sweep', e.chain); buzz(e.chain > 1 ? [30, 40, 30] : 25);
    } else if (type === 'swept') {
      for (const [x, y, c] of e.grains) if (parts.length < 600) parts.push({ x: x + 0.5, y: y + 0.5, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 70, t: 0, life: 0.6 + Math.random() * 0.5, col: css(RGB[c], 10 + rnd(5)), s: 1 + Math.random() * 1.4 });
      hud();
    } else if (type === 'level') {
      Sound.play('level');
      toast('Level ' + e.level, e.color ? 'New sand: ' + e.color : 'Faster');
      hud();
    } else if (type === 'over') finish();
  }

  // ---------- moving the block ----------
  function steer(dt) {
    const p = game.piece;
    if (!p || game.busy()) { lastDir = 0; return; }
    const dir = ((keys.right || pad.right) ? 1 : 0) - ((keys.left || pad.left) ? 1 : 0);
    if (dir) {
      if (dir !== lastDir) { holdT = 0; moveAcc = 0; for (let k = 0; k < 4; k++) game.shift(dir); }
      holdT += dt;
      if (holdT > 0.12) { moveAcc += dt * HSPEED; while (moveAcc >= 1) { moveAcc--; game.shift(dir); } }
    } else { holdT = 0; moveAcc = 0; }
    lastDir = dir;
    if (drag && drag.target != null) for (let k = 0; k < 10 && p.x !== drag.target; k++) if (!game.shift(Math.sign(drag.target - p.x))) break;
    game.soft = keys.soft || pad.soft || !!(drag && drag.soft);
  }

  // ---------- loop ----------
  let last = performance.now(), lastPiece = null;
  function update(dt) {
    for (const p of parts) { p.t += dt; p.vy += 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    parts = parts.filter((p) => p.t < p.life);
    for (const p of pops) p.t += dt;
    pops = pops.filter((p) => p.t < 1.3);
    if (!game) return;
    shownScore += (game.score - shownScore) * Math.min(1, dt * 9);
    if (Math.abs(game.score - shownScore) < 1) shownScore = game.score;
    if (state !== 'play') return;
    steer(dt);
    game.tick(dt);
    if (game.piece !== lastPiece) {         // a new block: drawn in Next, and a finger already down steers it from here
      lastPiece = game.piece;
      if (game.piece) { drawNext(); if (drag) { drag.px0 = game.piece.x; drag.x0 = drag.lx; drag.target = null; } }
    }
    frame.classList.toggle('danger', game.state === 'play' && game.top() < G * 3);
  }
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); render(); setV('score', Math.round(shownScore).toLocaleString('en-US'));
  }

  // ---------- drawing ----------
  const well = $('well'), wctx = well.getContext('2d');
  const img = wctx.createImageData(W, H), px = new Uint32Array(img.data.buffer);
  const fx = $('fx'), fctx = fx.getContext('2d'), frame = $('frame');
  let scale = 3, dpr = 1;
  // a calm layered dune behind the title screen
  const deco = { grid: new Uint8Array(N), tone: new Uint8Array(N) };
  {
    const order = [3, 1, 2, 4, 1, 3, 2];
    for (let x = 0; x < W; x++) {
      let y = H - 1;
      for (let L = 0; L < order.length; L++) {
        const th = 7 + Math.round(4 * Math.sin(x / 9 + L * 1.7) + 3 * Math.sin(x / 4.3 + L));
        for (let k = 0; k < th && y >= H - 70; k++, y--) { const i = y * W + x; deco.grid[i] = order[L]; deco.tone[i] = 3 + rnd(10); }
      }
    }
  }
  function render() {
    const src = game || deco, grid = src.grid, tone = src.tone, mark = game ? game.mark : null;
    const flashOn = game && game.sweepT > 0 && (Math.floor(game.sweepT * 16) & 1) === 1;
    for (let i = 0; i < N; i++) {
      const c = grid[i];
      if (!c) { px[i] = 0; continue; }
      px[i] = mark && mark[i] ? (flashOn ? WHITE : LUT[c * TONES + 15]) : LUT[c * TONES + tone[i]];
    }
    const p = game && game.piece;
    if (p && game.state === 'play') {
      const gy = game.dropY(), c = p.c;
      if (gy > p.y + 2) game.eachGrain(p.m, p.x, gy, (i, x, y, ti, cx, cy) => {
        if (i < 0 || px[i]) return;
        px[i] = (cx === 0 || cy === 0 || cx === G - 1 || cy === G - 1) ? GHOST_EDGE[c] : GHOST_FILL[c];
      });
      game.eachGrain(p.m, p.x, p.y, (i, x, y, ti) => { if (i >= 0) px[i] = LUT[c * TONES + p.tones[ti]]; });
    }
    wctx.putImageData(img, 0, 0);

    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fctx.clearRect(0, 0, W * scale, H * scale);
    for (const q of parts) {
      fctx.globalAlpha = Math.max(0, 1 - q.t / q.life);
      fctx.fillStyle = q.col;
      const s = q.s * scale;
      fctx.fillRect(q.x * scale - s / 2, q.y * scale - s / 2, s, s);
    }
    fctx.textAlign = 'center';
    const cx = W * scale / 2, fs = Math.max(20, scale * 9);
    for (const q of pops) {
      const k = q.t / 1.3, y = q.y * scale - 30 * k - 6;
      fctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      fctx.font = `${fs}px "Lilita One", Impact, sans-serif`;
      fctx.lineWidth = 5; fctx.strokeStyle = 'rgba(30,12,40,.85)'; fctx.fillStyle = '#fff4e2';
      fctx.strokeText(q.text, cx, y); fctx.fillText(q.text, cx, y);
      if (q.sub) {
        fctx.font = `900 ${fs * 0.55}px Nunito, sans-serif`; fctx.fillStyle = '#f5ba3c';
        fctx.strokeText(q.sub, cx, y + fs * 0.75); fctx.fillText(q.sub, cx, y + fs * 0.75);
      }
    }
    fctx.globalAlpha = 1;
  }
  function drawPieceIn(cv, p) {
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (!p) return;
    const m = p.m, n = m.length;
    let r0 = n, r1 = -1, c0 = n, c1 = -1;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); }
    const bw = c1 - c0 + 1, bh = r1 - r0 + 1;
    const s = Math.floor(Math.min(cv.width * 0.8 / bw, cv.height * 0.8 / bh, cv.height * 0.38));
    const ox = Math.round((cv.width - bw * s) / 2), oy = Math.round((cv.height - bh * s) / 2);
    const rgb = RGB[p.c], e = Math.max(2, Math.round(s / 7));
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
      if (!m[r][c]) continue;
      const x = ox + (c - c0) * s, y = oy + (r - r0) * s;
      ctx.fillStyle = css(rgb, 8); ctx.fillRect(x, y, s, s);
      ctx.fillStyle = css(rgb, 13); ctx.fillRect(x, y, s, e); ctx.fillRect(x, y, e, s);
      ctx.fillStyle = css(rgb, 2); ctx.fillRect(x, y + s - e, s, e); ctx.fillRect(x + s - e, y, e, s);
    }
  }
  function drawNext() { const n = game && game.next; drawPieceIn($('nextS'), n); drawPieceIn($('nextL'), n); }

  // ---------- HUD ----------
  const vEls = {}; document.querySelectorAll('[data-v]').forEach((el) => (vEls[el.dataset.v] ||= []).push(el));
  const setV = (k, v) => (vEls[k] || []).forEach((el) => { if (el.textContent !== v) el.textContent = v; });
  function hud() {
    const level = game ? game.level : 1, count = game ? game.colorCount : colorsAt(1);
    setV('level', String(level)); setV('clears', String(game ? game.clears : 0)); setV('best', prog.best.toLocaleString('en-US'));
    const sw = $('sw'); sw.innerHTML = '';
    for (let c = 1; c <= 5; c++) {
      const i = document.createElement('i'); i.style.background = css(RGB[c], 8);
      if (c > count) { i.className = 'off'; i.title = NAMES[c] + ' arrives at level ' + (c === 4 ? 3 : 6); } else i.title = NAMES[c];
      sw.appendChild(i);
    }
  }
  const toastEl = $('toast');
  function toast(a, b) {
    toastEl.textContent = a;
    if (b) { const s = document.createElement('small'); s.textContent = b; toastEl.append(s); }
    toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on');
  }

  // ---------- layout ----------
  const stage = $('stage'), side = $('side');
  function layout() {
    document.body.classList.toggle('touch', touchy());
    const wide = innerWidth >= 620 && innerWidth > innerHeight * 0.85;
    document.body.classList.toggle('wide', wide);
    const rim = innerWidth < 500 ? 7 : 10;
    document.documentElement.style.setProperty('--rim', rim + 'px');
    const st = stage.getBoundingClientRect();
    const aw = st.width - 20 - rim * 2 - (wide ? side.offsetWidth + 18 : 0), ah = st.height - 20 - rim - 14;
    let s = Math.max(0.5, Math.min(aw / W, ah / H));
    const si = Math.floor(s);
    if (si >= 2 && si / s > 0.86) s = si;
    const cw = Math.round(W * s), ch = Math.round(H * s);
    scale = cw / W;
    well.style.width = cw + 'px'; well.style.height = ch + 'px';
    document.documentElement.style.setProperty('--cell', (G * scale) + 'px');
    dpr = Math.min(2, devicePixelRatio || 1);
    fx.width = Math.round(cw * dpr); fx.height = Math.round(ch * dpr);
    fx.style.width = cw + 'px'; fx.style.height = ch + 'px';
  }
  addEventListener('resize', layout);
  addEventListener('orientationchange', () => setTimeout(layout, 120));

  // ---------- keyboard ----------
  const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'soft', KeyS: 'soft' };
  addEventListener('keydown', (e) => {
    Sound.wake();
    if (e.code === 'KeyM') { toggleMute(); return; }
    if (state === 'menu' && (e.code === 'Enter' || e.code === 'Space')) { e.preventDefault(); start(); return; }
    if (state === 'over' && e.code === 'Enter') { e.preventDefault(); start(); return; }
    if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); if (state === 'play') pause(); else if (state === 'pause') resume(); return; }
    if (state !== 'play') return;
    const k = KEYMAP[e.code];
    if (k) { keys[k] = true; e.preventDefault(); return; }
    if (e.repeat) return;
    if (e.code === 'ArrowUp' || e.code === 'KeyX' || e.code === 'KeyW') { e.preventDefault(); game.rotate(1); }
    else if (e.code === 'KeyZ' || e.code === 'KeyQ' || e.code === 'ControlLeft') { e.preventDefault(); game.rotate(-1); }
    else if (e.code === 'Space') { e.preventDefault(); game.hardDrop(); }
  });
  addEventListener('keyup', (e) => { const k = KEYMAP[e.code]; if (k) keys[k] = false; });
  const letGo = () => { keys.left = keys.right = keys.soft = false; pad.left = pad.right = pad.soft = false; drag = null; };
  addEventListener('blur', () => { letGo(); pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  // ---------- on-screen pad ----------
  document.querySelectorAll('#pad button').forEach((b) => {
    const k = b.dataset.k;
    const down = (e) => {
      e.preventDefault(); Sound.wake(); b.classList.add('down');
      if (state !== 'play') return;
      if (k in pad) pad[k] = true;
      else if (k === 'rot') game.rotate(1);
      else if (k === 'hard') game.hardDrop();
    };
    const up = () => { b.classList.remove('down'); if (k in pad) pad[k] = false; };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // ---------- gestures on the glass: drag to move, tap to turn, flick down to drop, hold down to lower ----------
  stage.addEventListener('pointerdown', (e) => {
    Sound.wake();
    if (state !== 'play' || e.target.closest('button')) return;
    const now = performance.now();
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, t0: now, px0: game.piece ? game.piece.x : 0, target: null, moved: false, soft: false, hist: [[e.clientY, now]] };
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.lx = e.clientX;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (Math.abs(dx) > 9 || Math.abs(dy) > 9) drag.moved = true;
    if (game.piece && drag.moved) drag.target = Math.max(-G * 4, Math.min(W, drag.px0 + Math.round(dx / scale)));
    drag.soft = dy > 34 && dy > Math.abs(dx) * 1.2;
    const now = performance.now();
    drag.hist.push([e.clientY, now]); while (drag.hist.length > 2 && now - drag.hist[0][1] > 90) drag.hist.shift();
  });
  stage.addEventListener('pointerup', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (state !== 'play') return;
    const now = performance.now(), dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    const [hy, ht] = d.hist[0], vy = (e.clientY - hy) / Math.max(1, now - ht);
    if (!d.moved && now - d.t0 < 320) game.rotate(1);
    else if (vy > 0.9 && dy > 40 && dy > Math.abs(dx) * 1.4) game.hardDrop();
  });
  stage.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) drag = null; });

  // ---------- sound switch ----------
  function toggleMute() { prog.muted = !prog.muted; store(); Sound.setMuted(prog.muted); document.body.classList.toggle('muted', prog.muted); }
  Sound.setMuted(prog.muted); document.body.classList.toggle('muted', prog.muted);

  // ---------- screens ----------
  function show(id) { for (const s of ['menu', 'pause', 'over']) $(s).hidden = s !== id; }
  function start() {
    Sound.wake(); letGo();
    game = new Game(undefined, events);
    shownScore = 0; parts = []; pops = []; lastPiece = null;
    frame.classList.remove('danger');
    state = 'play'; show(null); last = performance.now();
    GSx.level(1);
    hud(); drawNext();
  }
  function pause() { if (state !== 'play') return; state = 'pause'; letGo(); show('pause'); $('bResume').focus({ preventScroll: true }); }
  function resume() { if (state !== 'pause') return; state = 'play'; show(null); last = performance.now(); }
  function finish() {
    state = 'over'; letGo(); frame.classList.remove('danger');
    Sound.play('over'); buzz([60, 60, 120]);
    const score = game.score, isBest = score > prog.best;
    if (isBest) prog.best = score;
    prog.games++; store();
    GSx.score(score);
    hud();
    setTimeout(() => {
      if (state !== 'over') return;
      $('overN').textContent = score.toLocaleString('en-US');
      $('overS').textContent = (isBest && score > 0 ? 'New best! ' : 'Best ' + prog.best.toLocaleString('en-US') + ' · ') + `Level ${game.level} · ${game.clears} sweep${game.clears === 1 ? '' : 's'}`;
      show('over'); $('bAgain').focus({ preventScroll: true });
    }, 700);
  }
  $('bPlay').onclick = start;
  $('bAgain').onclick = start;
  $('bResume').onclick = resume;
  $('bRestart').onclick = start;
  $('bPause').onclick = () => { Sound.wake(); if (state === 'play') pause(); else resume(); };
  $('bMute').onclick = () => { Sound.wake(); toggleMute(); };

  $('menuBest').textContent = prog.best ? 'Best score: ' + prog.best.toLocaleString('en-US') : 'Arrow keys, swipes or the buttons';
  hud(); layout();
  requestAnimationFrame(layout);
  if (document.fonts) document.fonts.ready.then(layout);
  requestAnimationFrame(loop);

  // #test: a handle for the checks and the card recording
  if (location.hash === '#test') window.DN = { get game() { return game; }, get state() { return state; }, start, Engine };
})();
