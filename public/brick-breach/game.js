/* Brick Breach: bounce the ball through the narrow gap, break the yellow key bricks and let it chew through the wall. */
{
  'use strict';
  const $ = (id) => document.getElementById(id);
  const LEVELS = window.BREACH_LEVELS, TOTAL = LEVELS.length;
  const KEY = 'brick-breach-v1';
  const COLS = 40, ROWS = 70, C = 10, W = COLS * C, H = ROWS * C;
  const EMPTY = 0, WALL = 1, BRICK = 2, KEYB = 3;
  const PADDLE_Y = 652, R = 4, MAX_BALLS = 150, LIVES = 3;

  let prog = { unlocked: 1, stars: {}, last: 1, sound: true };
  try { prog = Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} };
  let soundOn = prog.sound !== false;

  // ---------- sound ----------
  let ac = null, master = null, lastTick = 0;
  function A() {
    if (!soundOn) return null;
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination); }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  function tone(f, dur, type = 'sine', vol = 0.08, delay = 0, f2 = 0) {
    const a = A(); if (!a) return;
    const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  const PENTA = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
  const sfx = {
    brick: () => { const now = performance.now(); if (now - lastTick < 34) return; lastTick = now; tone(PENTA[(Math.random() * PENTA.length) | 0], 0.07, 'square', 0.025); },
    wall: () => { const now = performance.now(); if (now - lastTick < 60) return; lastTick = now; tone(190, 0.04, 'triangle', 0.035); },
    paddle: () => tone(330, 0.08, 'triangle', 0.07, 0, 440),
    key: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.18, 'square', 0.04, i * 0.05)); tone(98, 0.4, 'sine', 0.12, 0, 60); },
    lose: () => tone(300, 0.45, 'sawtooth', 0.05, 0, 80),
    boost: () => [660, 880, 1320].forEach((f, i) => tone(f, 0.12, 'triangle', 0.06, i * 0.04)),
    win: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, i * 0.08)),
    fail: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'sine', 0.07, i * 0.14)),
    launch: () => tone(500, 0.1, 'sine', 0.06, 0, 900),
    tap: () => tone(660, 0.05, 'sine', 0.05),
  };

  // ---------- level build ----------
  function segDist(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((px - x1) * dx + (py - y1) * dy) / L : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); }
  function pip(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function build(L) {
    const g = new Uint8Array(COLS * ROWS), carved = new Uint8Array(COLS * ROWS);
    const blocks = L.blocks || [[0, 0, 39, 44]];
    for (const [x0, y0, x1, y1] of blocks) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y * COLS + x] = x === x0 || x === x1 || y === y0 || y === y1 ? WALL : BRICK;
    const carve = (k) => { g[k] = EMPTY; carved[k] = 1; };
    for (const p of L.paths || []) for (let s = 0; s + 1 < p.p.length; s++) {
      const [ax, ay] = p.p[s], [bx, by] = p.p[s + 1];
      for (let y = Math.max(0, Math.floor(Math.min(ay, by) - p.w)); y <= Math.min(ROWS - 1, Math.ceil(Math.max(ay, by) + p.w)); y++)
        for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - p.w)); x <= Math.min(COLS - 1, Math.ceil(Math.max(ax, bx) + p.w)); x++)
          if (segDist(x + 0.5, y + 0.5, ax, ay, bx, by) < p.w / 2 + 0.01) carve(y * COLS + x);
    }
    for (const poly of L.polys || []) for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (pip(poly, x + 0.5, y + 0.5)) carve(y * COLS + x);
    // bricks touching the channel become grey wall
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const k = y * COLS + x; if (g[k] !== BRICK) continue;
      let near = false;
      for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < COLS && yy < ROWS && carved[yy * COLS + xx]) { near = true; break; } }
      if (near) g[k] = WALL;
    }
    const keyAt = (kx, ky, r) => { for (let y = Math.floor(ky - r - 1); y <= ky + r + 1; y++) for (let x = Math.floor(kx - r - 1); x <= kx + r + 1; x++) { if (x < 0 || y < 0 || x >= COLS || y >= ROWS) continue; const k = y * COLS + x; if (g[k] === WALL && Math.hypot(x + 0.5 - kx, y + 0.5 - ky) < r && !isBorder(x, y)) g[k] = KEYB; } };
    const isBorder = (x, y) => blocks.some(([x0, y0, x1, y1]) => (x === x0 || x === x1 || y === y0 || y === y1) && x >= x0 && x <= x1 && y >= y0 && y <= y1);
    for (const p of L.paths || []) {
      const k = p.k || 'end', ends = [];
      if (k === 'end' || k === 'both') ends.push([p.p[p.p.length - 1], p.p[p.p.length - 2]]);
      if (k === 'both') ends.push([p.p[0], p.p[1]]);
      for (const [e, prev] of ends) { const dx = e[0] - prev[0], dy = e[1] - prev[1], d = Math.hypot(dx, dy); keyAt(e[0] + (dx / d) * (p.w / 2 + 0.5), e[1] + (dy / d) * (p.w / 2 + 0.5), p.w / 2 + 0.15); }
    }
    for (const [x, y, r] of L.keys || []) keyAt(x, y, r);
    return g;
  }

  // ---------- state ----------
  const view = $('view'), ctx = view.getContext('2d');
  let L = null, levelId = 1, grid = null, total = 0, left = 0, lives = LIVES, balls = [], parts = [], texts = [], keyCells = [];
  let paddle = { x: W / 2, w: 80, tx: W / 2 }, state = 'ready', boosts = { x2: 0, x3: 0 }, shake = 0, breached = false, sweepT = 0, flash = 0;
  let vw = 400, vh = 700, ox = 0, oy = 0, scale = 1, dpr = 1, layer = null, lctx = null, col = '#19c3a6', colHi = '#fff', colLo = '#000';
  const BG = '#141722';

  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; } return `rgb(${r | 0},${g | 0},${b | 0})`; }

  function fit() {
    const r = $('stage').getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    vw = Math.floor(r.width); vh = Math.floor(r.height);
    scale = Math.min(vw / W, vh / H);
    ox = (vw - W * scale) / 2; oy = (vh - H * scale) / 2;
    view.style.width = vw + 'px'; view.style.height = vh + 'px';
    view.width = Math.round(vw * dpr); view.height = Math.round(vh * dpr);
    if (grid) paintLayer();
  }
  window.addEventListener('resize', fit);
  GS.onResize(fit);

  function paintLayer() {
    const k = scale * dpr;
    layer = document.createElement('canvas'); layer.width = Math.ceil(W * k); layer.height = Math.ceil(H * k);
    lctx = layer.getContext('2d'); lctx.setTransform(k, 0, 0, k, 0, 0);
    lctx.fillStyle = BG; lctx.fillRect(0, 0, W, H);
    for (let i = 0; i < grid.length; i++) if (grid[i]) paintCell(i);
  }
  function paintCell(i) {
    const x = (i % COLS) * C, y = ((i / COLS) | 0) * C, t = grid[i];
    lctx.fillStyle = BG; lctx.fillRect(x, y, C, C);
    if (t === BRICK) {
      lctx.fillStyle = colLo; lctx.fillRect(x + 1, y + 1, C - 2, C - 2);
      lctx.fillStyle = col; lctx.fillRect(x + 1, y + 1, C - 2, C - 3);
      lctx.fillStyle = colHi; lctx.fillRect(x + 1, y + 1, C - 2, 1.4);
    } else if (t === WALL) {
      lctx.fillStyle = '#5f6475'; lctx.fillRect(x + 1, y + 1, C - 2, C - 2);
      lctx.fillStyle = '#9599a8'; lctx.fillRect(x + 1.5, y + 1.5, C - 3, C - 3.5);
      lctx.fillStyle = '#b8bcc8'; lctx.fillRect(x + 1.5, y + 1.5, C - 3, 1.2);
    }
  }

  function load(id) {
    levelId = id; L = LEVELS[id - 1];
    GS.level(id);
    grid = build(L);
    total = 0; keyCells = [];
    for (let i = 0; i < grid.length; i++) { if (grid[i] === BRICK || grid[i] === KEYB) total++; if (grid[i] === KEYB) keyCells.push(i); }
    left = total;
    col = L.col; colHi = shade(col, 0.45); colLo = shade(col, -0.45);
    document.documentElement.style.setProperty('--lc', col);
    lives = LIVES; parts = []; texts = []; breached = false; sweepT = 0; shake = 0; flash = 0;
    boosts = { x2: id < 4 ? 3 : 2, x3: id < 4 ? 2 : 1 };
    paddle.w = L.pw; paddle.x = paddle.tx = W / 2;
    newBall();
    state = 'ready';
    $('endSheet').hidden = true;
    GS.head({ eyebrow: `Level ${id} of ${TOTAL}`, title: L.name, tag: GS.diff(id - 1, TOTAL) });
    prog.last = id; save();
    fit(); hud(); showTip();
  }
  function newBall() { balls = [{ x: paddle.x, y: PADDLE_Y - R - 1, vx: 0, vy: 0, held: true, trail: [], inside: false }]; }

  const TIPS = {
    1: ['Find the gap!', 'Slide to move the paddle and tap to launch. Bounce the ball into the gap and through the yellow bricks to break in.'],
    2: ['Boosters', 'Tap ×2 or ×3 to split every ball. Best used once a ball is inside the wall!'],
    7: ['Narrow door', 'The gaps are getting thin. Use the edge of the paddle to angle your shot.'],
    9: ['Over the top', 'This door is on the roof. Bank the ball up the side lane and across the top.'],
    16: ['Needle eye', 'Two-brick gaps from here on. Steady hands!'],
  };
  let tipTimer = 0;
  function showTip() {
    clearTimeout(tipTimer);
    const t = TIPS[levelId] || [L.name, `Level ${levelId}: break into the ${L.name.toLowerCase()} and clear every brick.`];
    // the tutorial goes in the header's tip line, where it never covers the wall
    $('tip').hidden = true;
    GS.note(t[0], t[1]);
  }
  let toastTimer = 0;
  function toast(msg) { const el = $('toast'); el.textContent = msg; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 1600); }

  let lastPct = -1;
  function hud() {
    $('lives').innerHTML = Array.from({ length: LIVES }, (_, i) => `<i class="${i < lives ? '' : 'off'}"></i>`).join('');
    const pct = Math.floor(((total - left) / total) * 100);
    if (pct !== lastPct) { lastPct = pct; $('progFill').style.width = pct + '%'; $('progText').textContent = `${pct}% cleared`; }
    $('nX2').textContent = boosts.x2; $('nX3').textContent = boosts.x3;
    $('bX2').disabled = !boosts.x2 || state !== 'play'; $('bX3').disabled = !boosts.x3 || state !== 'play';
  }

  // ---------- input ----------
  function toWorldX(e) { const r = view.getBoundingClientRect(); return (e.clientX - r.left - ox) / scale; }
  let dragging = false, downX = 0, downPX = 0;
  view.addEventListener('pointerdown', (e) => {
    A(); $('tip').hidden = true;
    dragging = true; downX = toWorldX(e); downPX = paddle.tx;
    view.setPointerCapture(e.pointerId);
    paddle.tx = clampP(toWorldX(e));
  });
  view.addEventListener('pointermove', (e) => { if (dragging || e.pointerType === 'mouse') paddle.tx = clampP(toWorldX(e)); });
  view.addEventListener('pointerup', () => { dragging = false; launch(); });
  view.addEventListener('pointercancel', () => { dragging = false; });
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' || e.key === 'ArrowUp') { A(); launch(); e.preventDefault(); }
    if (e.key === '2') boost(2); if (e.key === '3') boost(3);
  });
  window.addEventListener('keyup', (e) => { keys[e.key] = false; });
  const clampP = (x) => Math.max(paddle.w / 2, Math.min(W - paddle.w / 2, x));

  function launch() {
    if (state === 'won' || state === 'lost') return;
    const b = balls.find((q) => q.held); if (!b) return;
    b.held = false;
    const a = (-90 + 8) * Math.PI / 180;
    b.vx = Math.cos(a) * L.sp; b.vy = Math.sin(a) * L.sp;
    state = 'play'; sfx.launch(); hud();
  }
  function boost(n) {
    if (state !== 'play') return;
    const k = n === 2 ? 'x2' : 'x3';
    if (!boosts[k]) return;
    boosts[k]--;
    const live = balls.filter((b) => !b.held);
    const add = [];
    for (const b of live) for (let c = 1; c < n; c++) {
      if (live.length + add.length >= MAX_BALLS) break;
      const ang = Math.atan2(b.vy, b.vx) + (c % 2 ? 1 : -1) * (0.35 + 0.15 * c), sp = Math.hypot(b.vx, b.vy);
      add.push({ x: b.x, y: b.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, trail: [], inside: b.inside });
      burst(b.x, b.y, n === 2 ? '#7aa2ff' : '#ffb340', 8);
    }
    balls.push(...add);
    sfx.boost(); const el = $(n === 2 ? 'bX2' : 'bX3'); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    hud();
  }
  $('bX2').onclick = () => { A(); boost(2); };
  $('bX3').onclick = () => { A(); boost(3); };

  // ---------- physics ----------
  const cellAt = (x, y) => { const i = Math.floor(x / C), j = Math.floor(y / C); if (i < 0 || i >= COLS || j < 0) return -2; if (j >= ROWS) return -1; return j * COLS + i; };
  function solid(k) { return k === -2 || (k >= 0 && grid[k] === WALL); }
  function eat(b) { for (const [dx, dy] of [[0, 0], [R * 0.9, 0], [-R * 0.9, 0], [0, R * 0.9], [0, -R * 0.9]]) { const k = cellAt(b.x + dx, b.y + dy); if (k >= 0 && (grid[k] === BRICK || grid[k] === KEYB)) hit(k, b); } }
  function hit(k, b) {
    if (k < 0) return;
    const t = grid[k];
    if (t === BRICK || t === KEYB) {
      grid[k] = EMPTY; paintCell(k); left--;
      const x = (k % COLS) * C + C / 2, y = ((k / COLS) | 0) * C + C / 2;
      if (t === KEYB) {
        keyCells = keyCells.filter((q) => q !== k);
        burst(x, y, '#ffd23f', 14); shake = Math.max(shake, 6); flash = 1; sfx.key();
        if (!breached) { breached = true; texts.push({ s: 'BREACH!', x, y: y - 10, t: 0 }); toast('You broke in!'); }
      } else { if (Math.random() < 0.35) burst(x, y, col, 2); sfx.brick(); }
      b.inside = true;
    } else if (t === WALL) sfx.wall();
  }
  function jitter(b, sp) {
    let a = Math.atan2(b.vy, b.vx) + (Math.random() - 0.5) * 0.05;
    let vx = Math.cos(a), vy = Math.sin(a);
    if (Math.abs(vy) < 0.22) vy = 0.22 * Math.sign(vy || -1);
    if (Math.abs(vx) < 0.12) vx = 0.12 * Math.sign(vx || 1);
    const n = Math.hypot(vx, vy); b.vx = (vx / n) * sp; b.vy = (vy / n) * sp;
  }
  function stepBall(b, dt) {
    if (b.held) { b.x = paddle.x; b.y = PADDLE_Y - R - 1; return; }
    const sp = Math.hypot(b.vx, b.vy), dist = sp * dt, n = Math.max(1, Math.ceil(dist / 2.5));
    const s = dt / n;
    for (let i = 0; i < n; i++) {
      let bounced = false;
      const nx = b.x + b.vx * s;
      const kx = cellAt(nx + Math.sign(b.vx) * R, b.y);
      if (solid(kx)) { hit(kx, b); b.vx = -b.vx; bounced = true; } else b.x = nx;
      const ny = b.y + b.vy * s;
      const ky = cellAt(b.x, ny + Math.sign(b.vy) * R);
      if (solid(ky) && ky !== -1) { hit(ky, b); b.vy = -b.vy; bounced = true; }
      else if (ny - R < 0) { b.vy = Math.abs(b.vy); bounced = true; }
      else b.y = ny;
      // diagonal corner
      if (!bounced) { const kd = cellAt(b.x + Math.sign(b.vx) * R * 0.75, b.y + Math.sign(b.vy) * R * 0.75); if (solid(kd) && kd !== -1) { hit(kd, b); b.vx = -b.vx; b.vy = -b.vy; bounced = true; } }
      // paddle
      if (b.vy > 0 && b.y + R >= PADDLE_Y && b.y + R <= PADDLE_Y + 12 && Math.abs(b.x - paddle.x) <= paddle.w / 2 + R) {
        const off = Math.max(-1, Math.min(1, (b.x - paddle.x) / (paddle.w / 2)));
        const a = (-90 + off * 62) * Math.PI / 180;
        b.vx = Math.cos(a) * L.sp; b.vy = Math.sin(a) * L.sp; b.y = PADDLE_Y - R;
        b.inside = false; sfx.paddle(); paddle.squash = 1;
        burst(b.x, PADDLE_Y, '#ff9a6a', 4);
        continue;
      }
      eat(b);
      if (bounced) jitter(b, sp);
    }
    b.trail.push(b.x, b.y); if (b.trail.length > 16) b.trail.splice(0, 2);
  }

  // ---------- effects ----------
  function burst(x, y, c, n) { for (let k = 0; k < n; k++) { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 120; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, t: 0, life: 0.4 + Math.random() * 0.4, s: 2 + Math.random() * 3, c }); } if (parts.length > 900) parts.splice(0, parts.length - 900); }

  // ---------- loop ----------
  let last = 0;
  function frame(now) {
    const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now;
    if (L && layer) {
      if (keys.ArrowLeft) paddle.tx = clampP(paddle.tx - 420 * dt);
      if (keys.ArrowRight) paddle.tx = clampP(paddle.tx + 420 * dt);
      if (window.__breach.auto) { let lo = null; for (const b of balls) if (!b.held && b.vy > 0 && (!lo || b.y > lo.y)) lo = b; if (lo) paddle.tx = clampP(lo.x + (window.__breach.aimOff || 0)); }
      paddle.x += (paddle.tx - paddle.x) * Math.min(1, dt * 22);
      if (state === 'play' || state === 'ready') {
        for (const b of balls) stepBall(b, dt);
        const before = balls.length;
        balls = balls.filter((b) => b.y < H + 20);
        if (before && !balls.length && state === 'play') loseLife();
        if (left <= Math.max(3, Math.floor(total * 0.04)) && state === 'play') { state = 'sweep'; sweepT = 0; }
      }
      if (state === 'sweep') {
        for (const b of balls) stepBall(b, dt);
        sweepT += dt;
        // pop the last bricks in a quick cascade
        if (sweepT > 0.012) { sweepT = 0; for (let n = 0, i = 0; i < grid.length && n < 2; i++) if (grid[i] === BRICK || grid[i] === KEYB) { hit(i, {}); burst((i % COLS) * C + 5, ((i / COLS) | 0) * C + 5, col, 4); n++; } }
        if (left <= 0) win();
      }
      hudTick();
      draw(now, dt);
    }
    requestAnimationFrame(frame);
  }
  let hudT = 0;
  function hudTick() { if (performance.now() - hudT > 120) { hudT = performance.now(); hud(); } }

  function loseLife() {
    lives--; sfx.lose(); shake = 8; hud();
    if (lives <= 0) { state = 'lost'; GS.fail('out_of_balls'); setTimeout(() => showEnd(false), 900); return; }
    toast(lives === 1 ? 'Last ball!' : `${lives} balls left`);
    newBall(); state = 'ready';
  }
  function win() {
    state = 'won'; sfx.win(); flash = 1;
    for (let k = 0; k < 120; k++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * 200, vx: (Math.random() - 0.5) * 80, vy: 120 + Math.random() * 200, t: 0, life: 3, s: 4 + Math.random() * 4, c: ['#ffd23f', '#ff6b81', '#7aa2ff', '#5bd06a', col][k % 5], conf: true, rot: Math.random() * 6 });
    const stars = lives >= 3 ? 3 : lives === 2 ? 2 : 1;
    prog.stars[levelId] = Math.max(prog.stars[levelId] || 0, stars);
    GS.win(stars);
    prog.unlocked = Math.max(prog.unlocked, Math.min(TOTAL, levelId + 1));
    save();
    setTimeout(() => showEnd(true, stars), 1600);
  }

  function draw(now, dt) {
    const k = scale * dpr;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0d0f18'; ctx.fillRect(0, 0, view.width, view.height);
    let sx = 0, sy = 0;
    if (shake > 0) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake = Math.max(0, shake - dt * 30); }
    ctx.setTransform(k, 0, 0, k, (ox + sx * scale) * dpr, (oy + sy * scale) * dpr);
    ctx.drawImage(layer, 0, 0, W, H);
    // world frame
    ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 2; ctx.strokeRect(-1, -1, W + 2, H + 2);
    // key bricks pulse
    const pulse = 0.5 + 0.5 * Math.sin(now / 180);
    for (const i of keyCells) {
      const x = (i % COLS) * C, y = ((i / COLS) | 0) * C;
      ctx.fillStyle = `rgba(255,210,63,${0.25 * pulse})`; ctx.fillRect(x - 2, y - 2, C + 4, C + 4);
      ctx.fillStyle = '#b98a00'; ctx.fillRect(x + 1, y + 1, C - 2, C - 2);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 1, y + 1, C - 2, C - 3);
      ctx.fillStyle = '#fff3b0'; ctx.fillRect(x + 1, y + 1, C - 2, 1.4);
    }
    // particles
    parts = parts.filter((p) => (p.t += dt) < p.life);
    for (const p of parts) {
      const a = 1 - p.t / p.life;
      if (p.conf) { p.vy += 40 * dt; p.x += (p.vx + Math.sin(p.t * 4 + p.rot) * 30) * dt; p.y += p.vy * dt; ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(p.x, p.y); ctx.rotate(p.rot + p.t * 5); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); continue; }
      p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = a; ctx.fillStyle = p.c; ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
    }
    ctx.globalAlpha = 1;
    // aim guide
    const held = balls.find((b) => b.held);
    if (held && state === 'ready') {
      const a = (-90 + 8) * Math.PI / 180;
      ctx.save(); ctx.setLineDash([3, 6]); ctx.lineDashOffset = -now / 40; ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(held.x, held.y); ctx.lineTo(held.x + Math.cos(a) * 150, held.y + Math.sin(a) * 150); ctx.stroke(); ctx.restore();
    }
    // balls
    for (const b of balls) {
      const tr = b.trail;
      for (let i = 0; i + 1 < tr.length; i += 2) { const q = i / tr.length; ctx.fillStyle = `rgba(255,255,255,${q * 0.35})`; ctx.beginPath(); ctx.arc(tr[i], tr[i + 1], R * (0.4 + q * 0.6), 0, 7); ctx.fill(); }
      ctx.shadowColor = 'rgba(255,255,255,.9)'; ctx.shadowBlur = 8;
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x, b.y, R, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
    }
    // paddle
    paddle.squash = Math.max(0, (paddle.squash || 0) - dt * 5);
    const pw = paddle.w * (1 + paddle.squash * 0.08), ph = 10 * (1 - paddle.squash * 0.25);
    ctx.save(); ctx.shadowColor = 'rgba(255,122,69,.7)'; ctx.shadowBlur = 14;
    const g = ctx.createLinearGradient(0, PADDLE_Y, 0, PADDLE_Y + ph); g.addColorStop(0, '#ffa071'); g.addColorStop(1, '#e8582a');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(paddle.x - pw / 2, PADDLE_Y, pw, ph, ph / 2); ctx.fill(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(paddle.x - pw / 2 + 6, PADDLE_Y + 2, pw - 12, 1.5);
    // floating text
    texts = texts.filter((t) => (t.t += dt) < 1.4);
    for (const t of texts) { const s = Math.min(1, t.t * 6); ctx.save(); ctx.globalAlpha = Math.min(1, (1.4 - t.t) * 2); ctx.translate(Math.max(60, Math.min(W - 60, t.x)), t.y - t.t * 30); ctx.scale(s, s); ctx.font = '800 30px "Baloo 2", sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = '#1d2133'; ctx.strokeText(t.s, 0, 0); ctx.fillStyle = '#ffd23f'; ctx.fillText(t.s, 0, 0); ctx.restore(); }
    if (flash > 0) { ctx.fillStyle = `rgba(255,240,200,${flash * 0.18})`; ctx.fillRect(0, 0, W, H); flash = Math.max(0, flash - dt * 3); }
  }

  // ---------- end + levels ----------
  const STAR = (on) => `<svg viewBox="0 0 24 24"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z" fill="${on ? '#ffc93c' : '#3a4060'}" stroke="${on ? '#e09400' : '#4a5175'}" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
  function showEnd(ok, stars) {
    $('endSheet').querySelector('.card').classList.toggle('fail', !ok);
    $('endKicker').textContent = `Level ${levelId} · ${L.name}`;
    $('endTitle').textContent = ok ? (levelId === TOTAL ? 'Every wall is down!' : 'Wall cleared!') : 'Out of balls';
    $('endStars').innerHTML = ok ? [0, 1, 2].map((k) => STAR(k < stars).replace('<svg ', `<svg style="animation-delay:${0.15 + k * 0.18}s" `)).join('') : '';
    $('endNote').textContent = ok ? (stars === 3 ? 'Flawless: you never dropped a ball.' : 'Clear it without dropping a ball for 3 stars.') : `You cleared ${Math.floor(((total - left) / total) * 100)}% of the wall. Aim for the gap and try again!`;
    $('bNext').textContent = ok ? (levelId === TOTAL ? 'All levels' : 'Next level') : 'Try again';
    $('bNext').onclick = () => { sfx.tap(); $('endSheet').hidden = true; if (!ok) load(levelId); else if (levelId < TOTAL) load(levelId + 1); else openLevels(); };
    if (!ok) sfx.fail();
    $('endSheet').hidden = false;
  }
  $('bAgain').onclick = () => { sfx.tap(); load(levelId); };
  $('bLevels').onclick = () => { sfx.tap(); openLevels(); };
  $('bClose').onclick = () => { $('levelSheet').hidden = true; };
  const syncSound = () => { $('bSound').setAttribute('aria-pressed', String(soundOn)); if ($('soundLabel')) $('soundLabel').textContent = soundOn ? 'Sound' : 'Muted'; $('bSound').setAttribute('aria-label', soundOn ? 'Sound on' : 'Sound off'); };
  $('bSound').onclick = () => { soundOn = !soundOn; prog.sound = soundOn; save(); syncSound(); };
  syncSound();
  function unlockAll() { try { return localStorage.getItem('oolo.dev.unlockAll') === '1'; } catch (e) { return false; } }
  function openLevels() {
    const g = $('levelGrid'); g.innerHTML = '';
    let got = 0;
    LEVELS.forEach((l, k) => {
      const id = k + 1, st = prog.stars[id] || 0; got += st;
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cell' + (id === levelId ? ' cur' : ''); b.style.setProperty('--c', l.col);
      b.disabled = id > prog.unlocked && !unlockAll();
      b.innerHTML = `<b>${id}</b><span class="s">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span>`;
      b.setAttribute('aria-label', `Level ${id}, ${l.name}${b.disabled ? ', locked' : `, ${st} stars`}`);
      b.onclick = () => { sfx.tap(); $('levelSheet').hidden = true; load(id); };
      g.appendChild(b);
    });
    $('totalStars').textContent = `${got} of ${TOTAL * 3} stars`;
    $('levelSheet').hidden = false;
  }

  // test hook
  window.__breach = {
    build: (i) => build(LEVELS[i]), level: () => levelId, state: () => state, left: () => left, total: () => total, balls: () => balls.length,
    // fire a ball from a point in a direction (for testing)
    shoot: (x, y, a) => { balls.push({ x, y, vx: Math.cos(a) * L.sp, vy: Math.sin(a) * L.sp, trail: [], inside: false }); balls = balls.filter((b) => !b.held); state = 'play'; },
    boost,
  };

  load(Math.max(1, Math.min(TOTAL, Math.min(prog.last || 1, prog.unlocked))));
  requestAnimationFrame(frame);
}
