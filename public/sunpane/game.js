/*
 * The game itself: dragging, drawing and scores. It has two looks with the same rules and the same saved run: glossy
 * blocks (the default: blocks.js, blocks.css) and stained glass (art.js, style.css). Each has its own page layout; the
 * numbers they share are marked data-v in index.html and the buttons data-do.
 */
(function () {
  const E = window.SunpaneEngine, S = window.SunpaneSound, Glass = window.SunpaneArt, Blocks = window.SunpaneBlocks, GS = window.GS;
  const { N, SHAPES } = E;
  const $ = (id) => document.getElementById(id);
  const all = (sel) => [...document.querySelectorAll(sel)];
  const put = (name, text) => all(`[data-v="${name}"]`).forEach((el) => { el.textContent = text; });
  const KEY = 'sunpane-v1';
  const calmQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => calmQuery.matches;
  const fmt = (n) => n.toLocaleString('en-US');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const buzz = (p) => { if (S.on && !calm()) try { navigator.vibrate?.(p); } catch (e) { /* not allowed */ } };

  // ---------- saved progress ----------
  const prog = { best: 0, sound: true, music: true, taught: false, look: 'blocks', marks: false, run: null };
  try { Object.assign(prog, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* storage blocked */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  if (prog.look !== 'glass') prog.look = 'blocks';
  const blocky = () => prog.look === 'blocks';
  let run = null; // the engine's run, with `suns` added: the board's blocks that hold a little sun
  let before = 0; // the best score when this run began
  let sent = false; // the score of this run was reported
  let ended = false; // no moves left
  function save() {
    prog.best = Math.max(prog.best || 0, run.score);
    prog.run = { ...run, before };
    store();
  }
  function restore() {
    const r = prog.run;
    const whole = (n, max = 1e9) => Number.isInteger(n) && n >= 0 && n <= max;
    if (!r || !Array.isArray(r.board) || r.board.length !== N * N || !r.board.every((c) => whole(c, E.COLORS))) return false;
    if (!Array.isArray(r.hand) || r.hand.length !== 3 || !r.hand.some(Boolean)) return false;
    if (!r.hand.every((p) => p === null || (p && whole(p.s, SHAPES.length - 1) && whole(p.c, E.COLORS) && p.c))) return false;
    if (!['score', 'streak', 'idle', 'hour', 'toward', 'lines', 'placed', 'topStreak'].every((k) => whole(r[k])) || !whole(r.charges, E.CHARGES)) return false;
    before = whole(r.before) ? r.before : 0;
    run = { ...r };
    delete run.before;
    run.suns = Array.isArray(r.suns) ? r.suns.filter((i) => whole(i, N * N - 1) && run.board[i]) : [];
    for (const p of run.hand) if (p && !whole(p.sun, SHAPES[p.s].cells.length - 1)) delete p.sun;
    return true;
  }

  /** Now and then a new piece has a little sun in one of its blocks. They are only for show and never change the score. */
  function hideSun() {
    const p = run.hand[Math.floor(Math.random() * 3)];
    if (p && run.suns.length < 4 && Math.random() < 0.7) p.sun = Math.floor(Math.random() * SHAPES[p.s].cells.length);
  }

  // ---------- layout: the window with the pieces under it, or beside it when that makes the window bigger ----------
  const stage = $('stage'), cab = $('cab'), view = $('view'), g = view.getContext('2d');
  const focusBoard = () => (blocky() ? $('board') : stage).focus({ preventScroll: true });
  const BAR = 30;
  let dpr = 1, W = 0, H = 0;
  let cell = 40, frame = 8, size = 336, bx = 0, by = 0, small = 20; // the window, in page pixels
  let panes = []; // blocks with an opening for a little sun
  const slots = [0, 1, 2].map(() => ({ hx: 0, hy: 0, w: 0, h: 0, x: 0, y: 0, k: 0, v: 0, wait: 0, alpha: 1, fits: true }));
  let tiles = [], flash = null, skyNow = null, skyOld = null, skyFade = 1, frameArt = null, glowArt = null;
  /** How large the blocks of a waiting piece are. */
  const rest = (p, s) => (blocky() ? Math.min(cell * 0.66, (s.w * 0.8) / SHAPES[p.s].w, (s.h * 0.76) / SHAPES[p.s].h) : small);

  /** Paints the sky of this hour; with `fade` the old one gives way slowly. */
  function paintSky(fade) {
    const k = run.hour % E.SKIES;
    if (!blocky()) {
      skyOld = fade ? skyNow : null;
      skyNow = Glass.sky(k, (size - frame * 2) * dpr);
      skyFade = fade ? 0 : 1;
      return;
    }
    // full screen, behind everything
    const [a, b] = all('.skies canvas'), on = a.classList.contains('on') ? a : b, next = fade ? (on === a ? b : a) : on, q = Math.min(1.5, dpr), d = Blocks.SKIES[k];
    const pic = Blocks.sky(k, W * q, H * q, clamp(Math.min(W, H) * 0.075, 34, 60) * q);
    next.width = pic.width;
    next.height = pic.height;
    next.getContext('2d').drawImage(pic, 0, 0);
    if (fade) { on.classList.remove('on'); next.classList.add('on'); }
    document.documentElement.style.setProperty('--well', d.well);
    document.documentElement.style.setProperty('--rim', d.rim);
  }
  function sizeView() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    view.width = Math.round(W * dpr);
    view.height = Math.round(H * dpr);
  }
  const fit = () => (blocky() ? fitBlocks() : fitGlass());

  /** The blocks: one column on an upright screen, else the light meter, the board and the pieces side by side. */
  function fitBlocks() {
    sizeView();
    if (W < 60 || H < 60) return;
    const wide = W > H && W >= 600, low = H < 520, tight = low || W < 500, pad = tight ? 10 : 22, gap = tight ? 10 : 16;
    const head = wide ? (low ? 48 : clamp(H * 0.13, 72, 112)) : clamp(H * 0.08, 50, 76);
    const s = wide ? Math.min(H - head - gap - pad * 2, (W - pad * 2 - gap * 2) / 1.54, 820) : Math.min(W - pad * 2, (H - head - 46 - 36 - 50 - gap * 5 - pad * 2) / 1.3, 620);
    frame = Math.max(4, Math.round(s * 0.011));
    cell = Math.max(8, Math.floor((s - frame * 2) / N));
    size = cell * N + frame * 2;
    cab.classList.toggle('wide', wide);
    cab.classList.toggle('low', wide && low);
    const set = (k, v) => cab.style.setProperty(k, v + 'px');
    set('--s', size);
    set('--f', frame);
    set('--gap', gap);
    set('--side', Math.round(wide ? Math.max(124, size * 0.27) : size * 0.3));
    Blocks.logo($('logo'), head, Math.max(2, dpr));
    const b = $('board').getBoundingClientRect();
    bx = b.left;
    by = b.top;
    [...$('pieces').children].forEach((el, i) => {
      const r = el.getBoundingClientRect(), t = slots[i];
      t.w = r.width;
      t.h = r.height;
      t.hx = t.x = r.left + r.width / 2;
      t.hy = t.y = r.top + r.height / 2;
    });
    paintBlocks();
    paintSky();
    if (drag && !drag.keys) cancelDrag(true);
    kick(0.5);
  }
  function paintBlocks() {
    const px = cell * dpr;
    tiles = Blocks.BLOCKS.map((c, i) => (c ? Blocks.block(i, px, { marks: prog.marks }) : null));
    panes = Blocks.BLOCKS.map((c, i) => (c ? Blocks.block(i, px, { open: true }) : null));
    flash = Blocks.blank(px);
    // the empty board: shallow square wells
    frameArt = Blocks.canvas(cell * N * dpr);
    const c = frameArt.getContext('2d');
    c.scale(dpr, dpr);
    for (let i = 0; i < N * N; i++) {
      const x = (i % N) * cell, y = Math.floor(i / N) * cell;
      c.fillStyle = (i + Math.floor(i / N)) % 2 ? 'rgba(160,175,255,.045)' : 'rgba(160,175,255,.085)';
      c.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      c.fillStyle = 'rgba(0,0,14,.32)';
      c.fillRect(x + 1, y + 1, cell - 2, Math.max(1, cell * 0.035));
      c.fillStyle = 'rgba(190,200,255,.12)';
      c.fillRect(x + 1, y + cell - 2, cell - 2, 1);
    }
  }

  function fitGlass() {
    const { w, h } = GS.stage();
    if (w < 60 || h < 60) return;
    const under = Math.min(w, (h - BAR - 10) / 1.3, 680), beside = Math.min(h - BAR - 4, (w - 16) / 1.33, 680);
    const side = beside > under;
    size = Math.floor(Math.max(under, beside));
    frame = Math.max(6, Math.round(size * 0.022));
    cell = (size - frame * 2) / N;
    small = cell * (side ? 0.45 : 0.5);
    const gap = side ? 16 : 10;
    const tray = side ? { w: Math.round(size * 0.31), h: size } : { w: size, h: Math.round(Math.min(size * 0.34, h - BAR - gap - size)) };
    const allW = side ? size + gap + tray.w : size, allH = BAR + (side ? size : size + gap + tray.h);
    const left = Math.round((w - allW) / 2), top = Math.round((h - allH) / 2) + BAR;
    const box = stage.getBoundingClientRect();
    bx = box.left + left;
    by = box.top + top;
    const place = (el, x, y, ww, hh) => Object.assign(el.style, { left: x + 'px', top: y + 'px', width: ww + 'px', height: hh + 'px' });
    place($('day'), left, top - BAR, size, 22);
    const tx = side ? left + size + gap : left, ty = side ? top : top + size + gap;
    place($('tray'), tx, ty, tray.w, tray.h);
    place($('halo'), left, top, size, size);
    slots.forEach((s, i) => {
      s.w = side ? tray.w : tray.w / 3;
      s.h = side ? tray.h / 3 : tray.h;
      s.hx = s.x = box.left + tx + (side ? tray.w / 2 : s.w * (i + 0.5));
      s.hy = s.y = box.top + ty + (side ? s.h * (i + 0.5) : tray.h / 2);
    });

    sizeView();
    const px = Math.ceil(cell * dpr);
    tiles = Glass.GLASS.map((c, i) => (c ? Glass.tile(i, px) : null));
    flash = Glass.blank(px);
    paintSky();
    frameArt = paintFrame();
    glowArt = paintGlow();
    if (drag && !drag.keys) cancelDrag(true);
    kick(0.5);
  }

  /** The leaded frame, and the empty panes with the sky behind them. */
  function paintFrame() {
    const cv = Glass.canvas(size * dpr), c = cv.getContext('2d');
    c.scale(dpr, dpr);
    const r = cell * 0.36, inner = size - frame * 2;
    // a veil keeps the sky back, so the pieces stay the brightest thing
    c.fillStyle = 'rgba(17,12,42,.46)';
    c.fillRect(frame, frame, inner, inner);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        c.beginPath();
        c.roundRect(frame + x * cell + cell * 0.05, frame + y * cell + cell * 0.05, cell * 0.9, cell * 0.9, cell * 0.13);
        c.fillStyle = (x + y) % 2 ? 'rgba(255,255,255,.055)' : 'rgba(255,255,255,.095)';
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.1)';
        c.lineWidth = 1;
        c.stroke();
      }
    const metal = c.createLinearGradient(0, 0, size, size);
    metal.addColorStop(0, '#594e7c');
    metal.addColorStop(0.35, '#2d2548');
    metal.addColorStop(0.7, '#1d1733');
    metal.addColorStop(1, '#3b3159');
    const rim = new Path2D();
    rim.roundRect(0, 0, size, size, r);
    rim.roundRect(frame, frame, inner, inner, cell * 0.14);
    c.fillStyle = metal;
    c.fill(rim, 'evenodd');
    c.lineWidth = 1.5;
    c.strokeStyle = 'rgba(222,208,255,.42)';
    c.beginPath();
    c.roundRect(1, 1, size - 2, size - 2, r - 1);
    c.stroke();
    c.strokeStyle = 'rgba(8,4,24,.65)';
    c.beginPath();
    c.roundRect(frame - 0.5, frame - 0.5, inner + 1, inner + 1, cell * 0.14);
    c.stroke();
    return cv;
  }
  /** A golden glow around the window, shown while a streak burns. */
  function paintGlow() {
    const out = cell * 0.9, cv = Glass.canvas((size + out * 2) * dpr), c = cv.getContext('2d');
    c.scale(dpr, dpr);
    c.shadowColor = c.fillStyle = '#ffb43a';
    c.shadowBlur = out * 0.7 * dpr;
    c.beginPath();
    c.roundRect(out, out, size, size, cell * 0.36);
    c.fill();
    c.fill();
    c.shadowColor = 'transparent';
    c.globalCompositeOperation = 'destination-out';
    c.fill();
    cv.out = out;
    return cv;
  }

  const cx = (i) => bx + frame + ((i % N) + 0.5) * cell;
  const cy = (i) => by + frame + (Math.floor(i / N) + 0.5) * cell;

  // ---------- things that move ----------
  let now = 0, awake = 0, last = 0, drawn = 0;
  const kick = (s) => { awake = Math.max(awake, now + s); };
  /** How a pane was set: { at, dx, dy } while its piece still glides in and settles. */
  const born = Array(N * N).fill(null);
  let dying = []; // panes of full lines that have yet to burst: { i, c, sun, at }
  let bits = [], flying = []; // only with blocks: tumbling little blocks, and freed suns on their way to the meter
  let shards = [], beams = [], rings = [], rays = [], confetti = [];
  const motes = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(0.008, 0.025), r: rnd(0.6, 1.8), p: rnd(0, 6) }));
  let shake = 0, heat = 0, hold = 0, drain = 0;
  let drag = null; // { slot, piece, from, px, py, x, y, k, liftX, liftY, spot, lines, keys }
  const blink = { at: 2, shut: 0 };
  const colour = (c, light) => (blocky() ? Blocks.BLOCKS[c][light ? 2 : 0] : Glass.GLASS[c][light ? 0 : 1]);

  function tumble(i, c) {
    if (bits.length > 260) return;
    for (let k = 0; k < 4; k++) {
      const a = ((k + 0.5) * Math.PI) / 2 + rnd(-0.4, 0.4), v = cell * rnd(2, 6.5);
      bits.push({ x: cx(i) + Math.cos(a) * cell * 0.25, y: cy(i) + Math.sin(a) * cell * 0.25, vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * rnd(2, 6), u: cell * rnd(0.18, 0.42), turn: 0, spin: rnd(-9, 9), c, t: 0, life: rnd(0.7, 1.2) });
    }
  }
  function shatter(i, c) {
    if (shards.length > 420) return;
    const x = cx(i), y = cy(i), n = 5;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd(-0.5, 0.5), v = cell * rnd(1.5, 6), r = cell * rnd(0.11, 0.27);
      shards.push({
        x: x + Math.cos(a) * cell * 0.22, y: y + Math.sin(a) * cell * 0.22, vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * rnd(1, 4.5),
        p: [0, 1, 2].map((j) => { const b = (j / 3) * Math.PI * 2 + rnd(-0.5, 0.5); return [Math.cos(b) * r, Math.sin(b) * r * rnd(0.6, 1.1)]; }),
        turn: rnd(0, 6), spin: rnd(-9, 9), tip: rnd(0, 6), c: colour(c, k % 3 === 2), t: 0, life: rnd(0.65, 1.15),
      });
    }
  }
  function celebrate(x, y, n) {
    if (calm()) return;
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2), v = cell * rnd(3, 16);
      confetti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - cell * 5, w: cell * rnd(0.1, 0.22), turn: rnd(0, 6), spin: rnd(-7, 7), c: colour(1 + (i % 7), i % 2 === 0), t: -rnd(0, 0.15), life: rnd(1.6, 2.8) });
    }
  }

  // ---------- drawing ----------
  function drawPiece(p, x, y, u, alpha = 1) {
    const sh = SHAPES[p.s];
    sh.cells.forEach(([a, b], i) => {
      const sun = blocky() && p.sun === i, px = x + (a - sh.w / 2) * u, py = y + (b - sh.h / 2) * u;
      g.globalAlpha = alpha;
      g.drawImage((sun ? panes : tiles)[p.c], px, py, u, u);
      if (sun) littleSun(px + u / 2, py + u / 2, u);
    });
    g.globalAlpha = 1;
  }
  /** The sun inside a block. It looks around, and follows a piece that is being dragged. */
  function littleSun(x, y, u, i = 0) {
    const held = drag && !drag.keys, far = held ? Math.hypot(drag.x - x, drag.y - y) || 1 : 1;
    const look = held ? [(drag.x - x) / far, (drag.y - y) / far] : [calm() ? 0 : Math.sin(now * 0.6 + i), 0.1];
    Blocks.sunlet(g, x, y + u * 0.01, u * 0.225, { look, shut: blink.shut, turn: calm() ? 0 : now * 0.35 });
  }
  /** A bright edge around the whole held piece. */
  function drawGlow(p, x, y, u) {
    const sh = SHAPES[p.s], e = Math.max(2, u * 0.05);
    g.save();
    g.shadowColor = colour(p.c, true);
    g.shadowBlur = u * 0.5 * dpr;
    g.fillStyle = '#f6fff0';
    g.beginPath();
    for (const [a, b] of sh.cells) g.roundRect(x + (a - sh.w / 2) * u - e, y + (b - sh.h / 2) * u - e, u + e * 2, u + e * 2, u * 0.12);
    g.fill();
    g.restore();
  }
  function stamp(img, i, u, alpha = 1, x = cx(i), y = cy(i)) {
    g.globalAlpha = alpha;
    g.drawImage(img, x - u / 2, y - u / 2, u, u);
    g.globalAlpha = 1;
  }

  function drawWindow() {
    const inner = size - frame * 2, ix = bx + frame, iy = by + frame, flat = blocky();
    if (flat) g.drawImage(frameArt, ix, iy, inner, inner);
    else {
    if (heat > 0.01) {
      g.globalAlpha = heat * (0.8 + 0.2 * Math.sin(now * 5));
      g.drawImage(glowArt, bx - glowArt.out, by - glowArt.out, size + glowArt.out * 2, size + glowArt.out * 2);
      g.globalAlpha = 1;
    }
    g.drawImage(skyNow, ix, iy, inner, inner);
    if (skyOld && skyFade < 1) {
      g.globalAlpha = 1 - skyFade;
      g.drawImage(skyOld, ix, iy, inner, inner);
      g.globalAlpha = 1;
    }
    g.drawImage(frameArt, bx, by, size, size);
    }

    const doomed = drag && drag.spot && drag.lines.length ? new Set(drag.lines.flatMap((l) => E.LINES[l])) : null;
    for (let i = 0; i < N * N; i++) {
      if (!run.board[i]) continue;
      const sun = flat && run.suns.includes(i), pics = sun ? panes : tiles;
      let x = cx(i), y = cy(i), u = cell, white = 0, img = pics[run.board[i]];
      if (born[i]) {
        const t = now - born[i].at, s = t - 0.07;
        const glide = Math.pow(1 - clamp(t / 0.09, 0, 1), 2);
        x += born[i].dx * glide;
        y += born[i].dy * glide;
        if (s > 0) {
          if (!calm()) u = cell * (1 + 0.13 * Math.exp(-s * 13) * Math.cos(s * 30));
          white = 0.65 * Math.pow(1 - clamp(s / 0.3, 0, 1), 2);
        }
        if (t > 0.42) born[i] = null;
      }
      if (doomed && doomed.has(i)) {
        // panes of a line about to burst take the colour of the held piece
        img = pics[drag.piece.c];
        white = flat ? 0.1 + 0.1 * Math.sin(now * 9) : 0.2 + 0.16 * Math.sin(now * 9);
      }
      stamp(img, i, u, 1, x, y);
      if (white > 0.01) stamp(flash, i, u, white, x, y);
      if (sun) littleSun(x, y, u, i);
      // a run that ended loses its colour from the top down
      const grey = drain ? clamp((now - drain) * 2.2 - Math.floor(i / N) * 0.22, 0, 1) : 0;
      if (grey) {
        g.globalAlpha = grey * 0.72;
        g.fillStyle = '#332d45';
        g.beginPath();
        g.roundRect(x - u * 0.475, y - u * 0.475, u * 0.95, u * 0.95, u * 0.15);
        g.fill();
        g.globalAlpha = 1;
      }
    }

    // dust in the light
    if (!flat && !calm()) {
      g.fillStyle = '#fff3cf';
      for (const m of motes) {
        g.globalAlpha = 0.22 + 0.2 * Math.sin(now * 0.9 + m.p);
        g.beginPath();
        g.arc(ix + m.x * inner, iy + m.y * inner, m.r, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    }

    // where the held piece would go
    if (flat && drag && drag.spot) {
      const { x, y } = drag.spot, solid = drag.keys || drag.lines.length > 0, e = Math.max(2, cell * 0.05);
      for (const [a, b] of SHAPES[drag.piece.s].cells) {
        const px = ix + (x + a) * cell, py = iy + (y + b) * cell;
        g.globalAlpha = solid ? 0.85 : 0.3;
        if (solid) g.drawImage(tiles[drag.piece.c], px, py, cell, cell);
        else { g.fillStyle = colour(drag.piece.c); g.fillRect(px + 1, py + 1, cell - 2, cell - 2); }
        g.globalAlpha = 1;
        g.strokeStyle = solid ? '#fffbe0' : colour(drag.piece.c, true);
        g.lineWidth = e;
        g.beginPath();
        g.roundRect(px + e / 2 + 1, py + e / 2 + 1, cell - e - 2, cell - e - 2, cell * 0.07);
        g.stroke();
      }
    } else if (drag && drag.spot) {
      const sh = SHAPES[drag.piece.s], { x, y } = drag.spot;
      drawPiece(drag.piece, ix + (x + sh.w / 2) * cell, iy + (y + sh.h / 2) * cell, cell, drag.keys ? 0.85 : drag.lines.length ? 0.75 : 0.5);
      if (drag.keys || drag.lines.length) {
        g.strokeStyle = `rgba(255,250,225,${0.65 + 0.3 * Math.sin(now * 8)})`;
        g.lineWidth = Math.max(1.5, cell * 0.045);
        for (const [a, b] of sh.cells) {
          g.beginPath();
          g.roundRect(ix + (x + a + 0.06) * cell, iy + (y + b + 0.06) * cell, cell * 0.88, cell * 0.88, cell * 0.13);
          g.stroke();
        }
      }
    }

    for (const d of dying) {
      const t = clamp(1 - (d.at - now) / 0.16, 0, 1), u = cell * (1 + 0.12 * t);
      stamp(tiles[d.c], d.i, u);
      stamp(flash, d.i, u, 0.25 + 0.75 * t);
    }
  }

  function drawTray() {
    run.hand.forEach((p, i) => {
      const s = slots[i];
      if (!p || s.k < 0.01 || (drag && drag.slot === i)) return;
      const bob = calm() ? 0 : Math.sin(now * 1.7 + i * 1.3) * cell * 0.025;
      drawPiece(p, s.x, s.y + bob, rest(p, s) * s.k, s.alpha);
    });
  }

  /** Beams along the full lines, rays and rings, all added to what is below them like real light. */
  function drawLight(dt) {
    g.globalCompositeOperation = 'lighter';
    beams = beams.filter((b) => (b.t += dt / b.life) < 1);
    for (const b of beams) {
      if (b.t < 0) continue;
      const open = 1 - Math.pow(1 - clamp(b.t * 2.6, 0, 1), 3);
      const long = size * 1.5 * open, wide = cell * (0.95 - 0.6 * b.t);
      g.save();
      g.translate(b.x, b.y);
      if (b.column) g.rotate(Math.PI / 2);
      const across = g.createLinearGradient(0, -wide, 0, wide);
      across.addColorStop(0, b.c + '00');
      across.addColorStop(0.36, b.c + '88');
      across.addColorStop(0.5, '#fffdf2');
      across.addColorStop(0.64, b.c + '88');
      across.addColorStop(1, b.c + '00');
      g.globalAlpha = Math.pow(1 - b.t, 1.6) * 0.9;
      g.fillStyle = across;
      g.beginPath();
      g.ellipse(0, 0, long / 2, wide, 0, 0, 7);
      g.fill();
      g.restore();
    }
    rays = rays.filter((r) => (r.t += dt / r.life) < 1);
    for (const r of rays) {
      const reach = r.r * (0.4 + 0.6 * (1 - Math.pow(1 - r.t, 3)));
      const light = g.createRadialGradient(r.x, r.y, 0, r.x, r.y, reach);
      light.addColorStop(0, '#fff4c8');
      light.addColorStop(0.3, '#ffc85a66');
      light.addColorStop(1, '#ffb03a00');
      g.globalAlpha = r.a * Math.sin(Math.PI * Math.min(1, 0.25 + r.t * 0.75));
      g.fillStyle = light;
      g.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + r.turn + r.t * 0.5, w = 0.07 + 0.06 * ((i * 7) % 3);
        g.moveTo(r.x, r.y);
        g.lineTo(r.x + Math.cos(a - w) * reach, r.y + Math.sin(a - w) * reach);
        g.lineTo(r.x + Math.cos(a + w) * reach, r.y + Math.sin(a + w) * reach);
      }
      g.fill();
    }
    rings = rings.filter((r) => (r.t += dt / r.life) < 1);
    for (const r of rings) {
      if (r.t < 0) continue;
      g.globalAlpha = r.a * (1 - r.t);
      g.strokeStyle = r.c;
      g.lineWidth = Math.max(0.5, cell * 0.16 * (1 - r.t));
      const reach = r.r * (1 - Math.pow(1 - r.t, 3));
      g.beginPath();
      if (blocky()) g.roundRect(r.x - reach, r.y - reach, reach * 2, reach * 2, reach * 0.18);
      else g.arc(r.x, r.y, reach, 0, 7);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }

  function drawBits(dt) {
    bits = bits.filter((b) => (b.t += dt / b.life) < 1);
    for (const b of bits) {
      b.vy += cell * 26 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.turn += b.spin * dt;
      g.save();
      g.translate(b.x, b.y);
      g.rotate(b.turn);
      g.globalAlpha = Math.min(1, (1 - b.t) * 3);
      g.drawImage(tiles[b.c], -b.u / 2, -b.u / 2, b.u, b.u);
      g.restore();
    }
    if (!flying.length) return;
    const q = $('sun').getBoundingClientRect(), tx = q.left + q.width / 2, ty = q.top + q.height / 2;
    flying = flying.filter((f) => {
      f.t += dt / 0.95;
      if (f.t >= 1) { replay($('sun'), 'pop'); return false; }
      const k = f.t * f.t * (3 - 2 * f.t), arc = Math.sin(Math.PI * k);
      Blocks.sunlet(g, f.x + (tx - f.x) * k, f.y + (ty - f.y) * k - arc * cell * 2.2, cell * (0.23 + 0.2 * arc), { joy: 1, turn: k * 7 });
      return true;
    });
  }
  function drawShards(dt) {
    shards = shards.filter((s) => (s.t += dt / s.life) < 1);
    g.strokeStyle = 'rgba(255,255,255,.55)';
    g.lineWidth = 1;
    for (const s of shards) {
      s.vy += cell * 24 * dt;
      s.vx *= 1 - 1.2 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.turn += s.spin * dt;
      const flip = Math.cos(s.tip + s.turn * 1.4);
      g.save();
      g.translate(s.x, s.y);
      g.rotate(s.turn);
      g.scale(1, 0.25 + 0.75 * Math.abs(flip));
      g.globalAlpha = Math.min(1, (1 - s.t) * 2.4);
      g.fillStyle = flip > 0.93 ? '#ffffff' : s.c; // a glint when it turns to the light
      g.beginPath();
      s.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
    confetti = confetti.filter((c) => (c.t += dt / c.life) < 1);
    const slow = Math.exp(-2.2 * dt);
    for (const c of confetti) {
      if (c.t < 0) continue;
      c.vx *= slow;
      c.vy = c.vy * slow + cell * 9 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.turn += c.spin * dt;
      g.save();
      g.translate(c.x, c.y);
      g.rotate(c.turn);
      g.scale(1, Math.cos(c.turn * 1.9));
      g.globalAlpha = Math.min(1, (1 - c.t) * 3);
      g.fillStyle = c.c;
      g.fillRect(-c.w / 2, -c.w / 2, c.w, c.w * 1.3);
      g.restore();
    }
    g.globalAlpha = 1;
  }

  /** The first game only: a fingertip shows the first piece going into the window. */
  const teaching = () => !prog.taught && !run.placed && !ended && !!run.hand[0];
  function drawLesson() {
    if (!teaching() || drag || popupOpen()) return;
    const s = slots[0], t = (now % 2.6) / 2.6;
    const go = clamp((t - 0.15) / 0.5, 0, 1), k = go * go * (3 - 2 * go), fade = Math.min(1, t * 8, (1 - t) * 5);
    const x = s.hx + (bx + size / 2 - s.hx) * k, y = s.hy + (by + size * 0.6 - s.hy) * k;
    const from = rest(run.hand[0], s);
    if (go > 0) drawPiece(run.hand[0], x, y, from + (cell - from) * k, 0.6 * fade);
    g.globalAlpha = fade;
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.strokeStyle = '#2a1547';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(x, y, cell * (t > 0.1 && t < 0.72 ? 0.27 : 0.34), 0, 7);
    g.fill();
    g.stroke();
    g.globalAlpha = 1;
  }

  function tick(ms) {
    requestAnimationFrame(tick);
    const real = clamp((ms - last) / 1000, 0, 0.05);
    last = ms;
    if (!tiles.length) return;
    // a big burst holds the picture for a moment before it goes off
    const dt = hold > 0 ? real * 0.12 : real;
    hold = Math.max(0, hold - real);
    now += dt;
    const busy = drag || dying.length || shards.length || bits.length || flying.length || confetti.length || beams.length || rays.length || rings.length || now < awake || teaching();
    // at rest only the dust and the pieces drift, which needs fewer pictures a second
    if (!busy && (calm() || ms - drawn < 45)) return;
    const step = busy ? dt : Math.min(0.06, (ms - drawn) / 1000);
    drawn = ms;

    if (now > blink.at + 0.2) blink.at = now + rnd(1.6, 4.5);
    blink.shut = calm() || now < blink.at ? 0 : clamp(1 - Math.abs((now - blink.at) / 0.1 - 1), 0, 1);
    const soft = 1 - Math.exp(-step * 18);
    slots.forEach((s, i) => {
      if (now < s.wait) return;
      s.v = (s.v + ((run.hand[i] ? 1 : 0) - s.k) * 420 * step) * Math.exp(-20 * step); // a small overshoot on arrival
      s.k = Math.max(0, s.k + s.v * step);
      s.x += (s.hx - s.x) * soft;
      s.y += (s.hy - s.y) * soft;
      s.alpha += ((s.fits ? 1 : 0.3) - s.alpha) * soft;
    });
    heat += ((ended ? 0 : clamp((run.streak - 1) * 0.2, 0, 1)) - heat) * (1 - Math.exp(-step * 4));
    if (skyFade < 1) { skyFade = Math.min(1, skyFade + step / 1.6); kick(0.1); }
    for (const m of motes) {
      m.y -= m.v * step;
      m.x = clamp(m.x + Math.sin(now * 0.5 + m.p) * 0.008 * step, 0, 1);
      if (m.y < 0) { m.y = 1; m.x = Math.random(); }
    }
    if (drag && !drag.keys) {
      const quick = calm() ? 1 : 1 - Math.exp(-step * 34);
      drag.x += (drag.px + drag.liftX - drag.x) * quick;
      drag.y += (drag.py + drag.liftY - drag.y) * quick;
      drag.k += (1 - drag.k) * (1 - Math.exp(-step * 22));
    }
    dying = dying.filter((d) => {
      if (now < d.at) return true;
      if (calm()) return false;
      if (!blocky()) shatter(d.i, d.c);
      else {
        tumble(d.i, d.c);
        if (d.sun) flying.push({ x: cx(d.i), y: cy(d.i), t: 0 });
      }
      return false;
    });

    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (shake > 0.2 && !calm()) {
      g.translate(Math.sin(now * 71) * shake, Math.cos(now * 59) * shake);
      shake *= Math.exp(-step * 8);
    } else shake = 0;
    drawWindow();
    drawTray();
    drawLight(step);
    drawShards(step);
    if (blocky()) drawBits(step);
    if (drag && !drag.keys) {
      const sh = SHAPES[drag.piece.s], u = drag.from + (cell - drag.from) * drag.k;
      g.globalAlpha = 0.25;
      g.fillStyle = '#0c0620';
      for (const [a, b] of sh.cells) g.fillRect(drag.x + (a - sh.w / 2 + 0.1) * u, drag.y + (b - sh.h / 2 + 0.26) * u, u * 0.92, u * 0.92);
      if (blocky()) { g.globalAlpha = 1; drawGlow(drag.piece, drag.x, drag.y, u); }
      drawPiece(drag.piece, drag.x, drag.y, u);
    }
    drawLesson();
  }

  // ---------- words and numbers ----------
  function show(el, x, y, f, chars) {
    const half = Math.min(size / 2, chars * f * 0.3);
    el.style.setProperty('--x', clamp(x, bx + half, bx + size - half) + 'px');
    el.style.setProperty('--y', clamp(y, by + cell, by + size - cell) + 'px');
    el.style.setProperty('--f', f + 'px');
    $('words').append(el);
    setTimeout(() => el.remove(), 1400);
  }
  function word(text, sub, x, y, f) {
    $('words').querySelectorAll('.word').forEach((w) => w.remove());
    const el = document.createElement('div');
    el.className = 'word';
    el.textContent = text;
    if (sub) {
      const s = document.createElement('small');
      s.textContent = sub;
      el.append(s);
    }
    show(el, x, y, f, Math.max(text.length, sub.length / 2));
  }
  function points(n, x, y) {
    const el = document.createElement('div');
    el.className = 'pts';
    el.textContent = '+' + fmt(n);
    show(el, x, y, Math.min(cell * 0.95, 24 + Math.log2(n + 1) * 2), el.textContent.length);
  }

  let shown = 0, counting = 0;
  function drawScore(jump) {
    cancelAnimationFrame(counting);
    const from = shown, to = run.score, t0 = performance.now();
    const show = (n) => {
      shown = n;
      put('score', fmt(n));
      put('best', fmt(Math.max(before, n)));
    };
    if (jump || calm() || to < from) return show(to);
    const step = (t) => {
      const k = clamp((t - t0) / 600, 0, 1);
      show(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) counting = requestAnimationFrame(step);
    };
    counting = requestAnimationFrame(step);
  }

  function drawStatus() {
    const sky = Glass.SKIES[run.hour % E.SKIES], need = E.need(run.hour), left = need - run.toward, day = Math.floor(run.hour / E.SKIES) + 1;
    GS.head({ game: 'Sunpane', eyebrow: `Day ${day}`, title: sky.name });
    put('here', day > 1 ? `${sky.name}, day ${day}` : sky.name);
    put('next', Glass.SKIES[(run.hour + 1) % E.SKIES].name);
    put('left', `${left} ${left > 1 ? 'lines' : 'line'}`);
    document.documentElement.style.setProperty('--tint', sky.tint);
    all('[data-light]').forEach((el) => el.style.setProperty('--p', run.toward / need));
    for (const el of [$('track'), cab.querySelector('.light')]) el.setAttribute('aria-label', `${run.toward} of ${need} lines towards the next sky`);
    put('mult', '×' + clamp(run.streak, 1, E.TOP_STREAK));
    all('[data-streak]').forEach((el) => {
      el.classList.toggle('lit', run.streak > 0);
      [...el.querySelectorAll('u')].forEach((d, i) => d.classList.toggle('on', run.streak > 0 && i < E.GLOW - run.idle));
    });
    $('board').classList.toggle('hot', run.streak > 2 && !ended);
    $('halo').classList.toggle('warm', run.streak > 2);
    put('charges', run.charges);
    run.hand.forEach((p, i) => { slots[i].fits = !p || E.fitsAnywhere(run.board, p.s); });
    const stuck = !ended && run.charges > 0 && E.stuck(run);
    if (stuck && all('.stuck')[0].hidden) S.warn();
    for (const el of all('.stuck')) el.hidden = !stuck;
    for (const b of all('[data-do="glaze"]')) {
      b.disabled = !run.charges || ended;
      b.setAttribute('aria-label', `Reglaze: three new pieces, ${run.charges} left`);
      b.classList.toggle('call', stuck);
    }
    S.mood(run.hour, run.streak);
    kick(0.6);
  }
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /** New pieces rise onto the sill one after the other. */
  function deliver(wait = 0) {
    slots.forEach((s, i) => Object.assign(s, { k: 0, v: 0, x: s.hx, y: s.hy + cell * 0.8, alpha: 1, wait: now + wait + i * 0.07 }));
    kick(wait + 1);
  }

  // ---------- playing ----------
  const CHEERS = { 2: 'Bright!', 3: 'Brilliant!', 4: 'Radiant!', 5: 'Dazzling!' };
  let later = []; // timers of words still to come

  /** The light, the sound and the words of full lines, around the middle of the piece that filled them. */
  function burst(e, c, mx, my) {
    const n = e.lines.length;
    for (const p of e.cleared) dying.push({ ...p, sun: run.suns.includes(p.i), at: now + 0.1 + (Math.hypot(cx(p.i) - mx, cy(p.i) - my) / cell) * 0.032 });
    run.suns = run.suns.filter((i) => run.board[i]);
    if (!calm()) {
      for (const l of e.lines) {
        const column = l >= N, first = E.LINES[l][0];
        beams.push({ x: column ? cx(first) : bx + size / 2, y: column ? by + size / 2 : cy(first), column, c: colour(c), t: -0.1, life: 0.6 + n * 0.05 });
      }
      rings.push({ x: mx, y: my, r: size * (0.3 + n * 0.1), c: '#ffe9ae', a: 0.8, t: -0.1, life: 0.6 });
      if (n >= 2 || run.streak >= 4) rays.push({ x: mx, y: my, r: size * (0.55 + n * 0.12), a: 0.25 + Math.min(4, n) * 0.11, turn: rnd(0, 6), t: 0, life: 0.9 + n * 0.1 });
      shake = Math.min(14, 2 + n * 2.4 + Math.min(5, run.streak) * 0.4);
      if (n >= 3) hold = 0.07;
    }
    S.burst(n, run.streak, e.pure > 0);
    buzz(n > 1 ? [18, 30, 30 + n * 12] : 22);
    points(e.gained, mx, my + cell * 0.2);

    const streak = run.streak > 1 ? `Streak ×${Math.min(run.streak, E.TOP_STREAK)}` : '';
    const big = Math.min(58, size * 0.12) + n * 2, mid = bx + size / 2;
    if (e.sky) {
      word('Open sky!', '+300', mid, by + size * 0.4, big + 4);
      celebrate(mid, by + size / 2, 70);
    } else if (e.pure) word('One colour!', streak || 'Bonus light', mid, my - cell * 1.5, big);
    else if (n > 1) word(CHEERS[Math.min(5, n)], streak, mid, my - cell * 1.5, big);
    else if (streak) word(streak, '', mid, my - cell * 1.4, big * 0.72);
    all('[data-streak]').forEach((el) => replay(el, 'pop'));
    replay($('track'), 'gain');
    all('[data-v="score"]').forEach(GS.bump);
  }

  /** Sets piece `slot` at pane x, y. `from` is the held piece, so it glides from where it was let go. */
  function set(slot, x, y, from) {
    const piece = run.hand[slot], sh = SHAPES[piece.s], beaten = run.score > before;
    const e = E.place(run, slot, x, y);
    if (!e) return;
    if (piece.sun !== undefined) run.suns.push(e.cells[piece.sun]);
    if (e.dealt) hideSun();
    const mx = bx + frame + (x + sh.w / 2) * cell, my = by + frame + (y + sh.h / 2) * cell, mid = bx + size / 2;
    for (const i of e.cells) if (run.board[i]) born[i] = { at: now, dx: from ? from.x - mx : 0, dy: from ? from.y - my : 0 };
    prog.taught = true;
    ended = E.over(run);
    S.set(e.cells.length, x + sh.w / 2);
    buzz(8);
    if (e.lines.length) burst(e, piece.c, mx, my);
    else if (e.lost > 1) S.cool();
    save();

    if (e.hours) {
      paintSky(true);
      S.hour();
      later.push(setTimeout(() => {
        word(Glass.SKIES[run.hour % E.SKIES].name, 'New sky, +1 Reglaze', mid, by + size * 0.45, Math.min(50, size * 0.11));
        celebrate(mid, by + size * 0.5, 46);
        all('[data-v="charges"]').forEach(GS.bump);
      }, 650));
    } else if (!beaten && before > 0 && run.score > before) {
      S.best();
      later.push(setTimeout(() => {
        word('New best!', '', mid, by + size * 0.3, Math.min(54, size * 0.12));
        celebrate(mid, by + size * 0.4, 60);
      }, e.lines.length ? 800 : 0));
    }
    slots[slot].k = 0;
    if (e.dealt) deliver(0.12);
    drawScore();
    drawStatus();
    $('say').textContent = `${e.lines.length ? `${e.lines.length} ${e.lines.length > 1 ? 'lines' : 'line'} cleared. ` : ''}Score ${run.score}.`;
    if (ended) finish();
  }

  let popupTimer = 0;
  function report() {
    if (sent || !run.score) return;
    sent = true;
    GS.score(run.score);
  }
  function finish() {
    report();
    S.over();
    drain = now + 0.5;
    kick(4);
    popupTimer = setTimeout(openOver, calm() ? 700 : 2300);
  }

  function newGame(quiet) {
    clearTimeout(popupTimer);
    later.forEach(clearTimeout);
    later = [];
    if (run) report(); // a run given up half way still counts
    closePopups();
    cancelDrag(true);
    before = prog.best || 0;
    const moved = run && run.hour % E.SKIES;
    run = E.fresh();
    run.suns = [];
    hideSun();
    sent = ended = false;
    drain = 0;
    dying = [];
    confetti = [];
    born.fill(null);
    if (moved) paintSky(true);
    save();
    deliver(0.1);
    drawScore(true);
    drawStatus();
    GS.level(1);
    if (quiet) return;
    S.wake();
    S.reglaze();
    $('say').textContent = 'New game.';
  }

  function reglaze() {
    if (ended || popupOpen()) return;
    cancelDrag(true);
    S.wake();
    if (!E.reglaze(run)) return;
    hideSun();
    S.reglaze();
    GS.hint();
    if (!calm()) for (const s of slots) rings.push({ x: s.hx, y: s.hy, r: cell * 2, c: '#ffd88a', a: 0.7, t: 0, life: 0.5 });
    ended = E.over(run);
    deliver();
    save();
    drawStatus();
    $('say').textContent = `Three new pieces. ${run.charges} left.`;
    if (ended) finish();
  }

  // ---------- dragging ----------
  /** The spot under the held piece: the nearest one it fits, up to most of a pane away. */
  function aim() {
    const p = drag.piece, sh = SHAPES[p.s];
    const fx = (drag.px + drag.liftX - bx - frame) / cell - sh.w / 2, fy = (drag.py + drag.liftY - by - frame) / cell - sh.h / 2;
    let best = null, near = 0.95;
    for (let y = Math.floor(fy); y <= Math.floor(fy) + 1; y++)
      for (let x = Math.floor(fx); x <= Math.floor(fx) + 1; x++) {
        const d = Math.hypot(fx - x, fy - y);
        if (d < near && E.fits(run.board, p.s, x, y)) { near = d; best = { x, y }; }
      }
    land(best);
  }
  function land(spot) {
    const old = drag.spot;
    if (spot === old || (spot && old && spot.x === old.x && spot.y === old.y)) return;
    drag.spot = spot;
    drag.lines = spot ? E.wouldFill(run.board, drag.piece.s, spot.x, spot.y) : [];
    if (spot) S.tick();
    if (drag.lines.length) buzz(5);
  }
  const slotAt = (x, y) => slots.findIndex((s, i) => run.hand[i] && Math.abs(x - s.hx) <= s.w / 2 && Math.abs(y - s.hy) <= s.h / 2 + 6);

  /** Lets go of the held piece: it flies back to the sill. */
  function cancelDrag(quiet) {
    if (!drag) return;
    if (!drag.keys) Object.assign(slots[drag.slot], { x: drag.x, y: drag.y, k: 1 + drag.k * 0.6, v: 0 });
    drag = null;
    holding(false);
    kick(0.8);
    if (!quiet) S.back();
  }

  const holding = (on) => { for (const el of [stage, cab]) el.classList.toggle('held', on); };
  function grab(e) {
    if (!e.isPrimary || e.button || ended || popupOpen() || e.target.closest('button')) return;
    if (e.pointerType !== 'touch') S.wake();
    const slot = slotAt(e.clientX, e.clientY);
    if (slot < 0) return;
    cancelDrag(true);
    const s = slots[slot], piece = run.hand[slot], sh = SHAPES[piece.s], from = rest(piece, s), ratio = cell / from;
    // over a finger the piece floats higher, so the hand never hides where it goes
    const mouse = e.pointerType === 'mouse';
    const half = [(sh.w * cell) / 2, (sh.h * cell) / 2];
    drag = {
      id: e.pointerId, slot, piece, from, px: e.clientX, py: e.clientY, x: s.x, y: s.y, k: 0, spot: null, lines: [],
      liftX: mouse ? clamp((s.hx - e.clientX) * ratio, -half[0], half[0]) : 0,
      liftY: mouse ? clamp((s.hy - e.clientY) * ratio, -half[1], half[1]) : -half[1] - 1.15 * cell,
    };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
    holding(true);
    S.lift();
    buzz(6);
    focusBoard();
    e.preventDefault();
  }
  function drop(e) {
    S.wake(); // on a touch screen sound may only start once the finger lifts
    if (!drag || drag.keys || e.pointerId !== drag.id) return;
    drag.px = e.clientX;
    drag.py = e.clientY;
    aim();
    if (!drag.spot) return cancelDrag();
    const d = drag;
    drag = null;
    holding(false);
    set(d.slot, d.spot.x, d.spot.y, d);
  }
  function carry(e) {
    if (!drag || drag.keys || e.pointerId !== drag.id) {
      if (e.pointerType === 'mouse') e.currentTarget.classList.toggle('can', !ended && slotAt(e.clientX, e.clientY) >= 0);
      return;
    }
    drag.px = e.clientX;
    drag.py = e.clientY;
    aim();
  }
  for (const el of [stage, cab]) {
    el.addEventListener('pointerdown', grab);
    el.addEventListener('pointermove', carry);
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', (e) => { if (drag && e.pointerId === drag.id) cancelDrag(true); });
  }
  addEventListener('blur', () => { if (drag && !drag.keys) cancelDrag(true); });

  // ---------- keys: 1 to 3 pick a piece up, the arrows move it, Enter sets it ----------
  const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  function pickByKey(slot) {
    if (!run.hand[slot]) return;
    cancelDrag(true);
    focusBoard(); // so Enter sets the piece instead of pressing a button
    const piece = run.hand[slot], sh = SHAPES[piece.s], free = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (E.fits(run.board, piece.s, x, y)) free.push({ x, y });
    if (!free.length) return S.back();
    const off = (p) => Math.hypot(p.x + (sh.w - N) / 2, p.y + (sh.h - N) / 2);
    drag = { keys: true, slot, piece, spot: null, lines: [], free };
    S.lift();
    land(free.reduce((a, b) => (off(b) < off(a) ? b : a)));
    saySpot();
  }
  function saySpot() {
    $('say').textContent = `Row ${drag.spot.y + 1}, column ${drag.spot.x + 1}${drag.lines.length ? `, fills ${drag.lines.length}` : ''}`;
  }
  /** On to the nearest free spot that way, skipping the taken ones. */
  function nudge([dx, dy]) {
    const at = drag.spot;
    const cost = (p) => {
      const on = (p.x - at.x) * dx + (p.y - at.y) * dy, aside = Math.abs((p.x - at.x) * dy) + Math.abs((p.y - at.y) * dx);
      return on > 0 ? on + aside * 2.5 : Infinity;
    };
    const next = drag.free.reduce((a, b) => (cost(b) < cost(a) ? b : a), at);
    if (next === at) return;
    land(next);
    saySpot();
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') {
      if (!$('newSheet').hidden || !$('setSheet').hidden) closePopups();
      else cancelDrag();
      return;
    }
    if (popupOpen() || ended) return;
    S.wake();
    const n = ['1', '2', '3'].indexOf(e.key);
    if (n >= 0) return pickByKey(n);
    if (e.code === 'KeyR' && !e.repeat) return reglaze();
    if (!drag || !drag.keys) return;
    if (ARROWS[e.code]) {
      e.preventDefault();
      nudge(ARROWS[e.code]);
    } else if (e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault();
      const d = drag;
      drag = null;
      set(d.slot, d.spot.x, d.spot.y);
    }
  });

  // ---------- popups and buttons ----------
  const sheets = ['newSheet', 'setSheet', 'overSheet'].map($);
  const popupOpen = () => sheets.some((s) => !s.hidden);
  function closePopups() {
    if (!popupOpen()) return;
    for (const s of sheets) s.hidden = true;
    focusBoard();
  }
  function openPopup(sheet, focus) {
    sheet.hidden = false;
    focus.focus({ preventScroll: true });
  }
  /** The finished window, small, for the result card. */
  function portrait() {
    const cv = $('pane'), s = 296, c = cv.getContext('2d'), u = (s - 12) / N;
    cv.width = cv.height = s;
    c.fillStyle = blocky() ? Blocks.SKIES[run.hour % E.SKIES].rim : '#1d1733';
    c.fillRect(0, 0, s, s);
    if (blocky()) {
      c.fillStyle = Blocks.SKIES[run.hour % E.SKIES].well;
      c.fillRect(6, 6, s - 12, s - 12);
    } else c.drawImage(Glass.sky(run.hour % E.SKIES, s), 6, 6, s - 12, s - 12);
    run.board.forEach((k, i) => k && c.drawImage(tiles[k], 6 + (i % N) * u, 6 + Math.floor(i / N) * u, u, u));
  }
  function verdict() {
    if (run.score > before) return before ? `You beat your old best by ${fmt(run.score - before)}.` : 'A fine first window. Can you beat it?';
    if (run.score === before) return 'You matched your best exactly.';
    return run.score > before * 0.7 ? `Only ${fmt(before - run.score)} short of your best, ${fmt(before)}.` : `Your best is ${fmt(before)}.`;
  }
  function openOver() {
    portrait();
    const record = run.score > before;
    $('overSky').textContent = `Day ${Math.floor(run.hour / E.SKIES) + 1} · ${Glass.SKIES[run.hour % E.SKIES].name}`;
    $('overTitle').textContent = record ? 'New best score' : 'No room left';
    $('overNote').textContent = verdict();
    $('fLines').textContent = fmt(run.lines);
    $('fStreak').textContent = run.topStreak;
    $('fPieces').textContent = fmt(run.placed);
    openPopup($('overSheet'), $('bAgain'));
    if (record) S.best();
    const t0 = performance.now(), total = run.score;
    const count = (t) => {
      const k = calm() ? 1 : clamp((t - t0) / 900, 0, 1);
      $('overScore').textContent = fmt(Math.round(total * (1 - Math.pow(1 - k, 3))));
      if (k < 1 && !$('overSheet').hidden) requestAnimationFrame(count);
    };
    count(t0);
  }

  const DO = {
    new() {
      if (ended) return;
      cancelDrag(true);
      if (run.placed < 4) newGame();
      else openPopup($('newSheet'), $('bKeep'));
    },
    glaze: reglaze,
    settings() {
      if (ended) return;
      cancelDrag(true);
      drawLooks();
      openPopup($('setSheet'), $('bDone'));
    },
  };
  for (const b of all('[data-do]')) b.onclick = DO[b.dataset.do];
  $('bKeep').onclick = closePopups;
  $('bDone').onclick = closePopups;
  for (const s of [$('newSheet'), $('setSheet')]) s.onclick = (e) => { if (e.target === s) closePopups(); };
  $('bFresh').onclick = $('bAgain').onclick = () => newGame();

  // ---------- the two looks ----------
  function drawLooks() {
    for (const b of all('[data-set]')) {
      const mine = b.dataset.set, c = b.firstElementChild.getContext('2d'), u = 56;
      b.setAttribute('aria-pressed', String(prog.look === mine));
      c.fillStyle = '#17143f';
      c.fillRect(0, 0, 168, 112);
      [1, 3, 6, 4, 2, 7].forEach((k, i) => c.drawImage(mine === 'blocks' ? Blocks.block(k, 112) : Glass.tile(k, 112), (i % 3) * u, Math.floor(i / 3) * u, u, u));
    }
  }
  function setLook(look) {
    if (look === prog.look) return;
    cancelDrag(true);
    prog.look = document.documentElement.dataset.look = look;
    store();
    shards = [];
    bits = [];
    flying = [];
    fit();
    drawStatus();
    drawLooks();
  }
  for (const b of all('[data-set]')) b.onclick = () => setLook(b.dataset.set);
  $('oMarks').checked = !!prog.marks;
  $('oMarks').onchange = (e) => {
    prog.marks = e.target.checked;
    store();
    if (blocky()) paintBlocks();
    kick(0.3);
  };

  function drawSound() {
    $('bSound').setAttribute('aria-pressed', String(S.on));
    $('soundLabel').textContent = S.on ? 'Sound' : 'Muted';
    $('bMusic').setAttribute('aria-pressed', String(S.music));
    $('bMusic').disabled = $('oMusic').disabled = !S.on;
    $('oSound').checked = S.on;
    $('oMusic').checked = S.music;
  }
  S.on = prog.sound !== false;
  S.music = prog.music !== false;
  drawSound();
  $('bSound').onclick = $('oSound').onchange = () => {
    S.on = prog.sound = !S.on;
    store();
    drawSound();
    if (S.on) { S.wake(); S.lift(); }
  };
  $('bMusic').onclick = $('oMusic').onchange = () => {
    S.music = prog.music = !S.music;
    store();
    drawSound();
    S.wake();
  };
  document.addEventListener('visibilitychange', () => {
    S.sleep(document.hidden);
    if (document.hidden) cancelDrag(true);
  });

  // ---------- start ----------
  document.documentElement.dataset.look = prog.look;
  Blocks.sunlet($('sun').getContext('2d'), 80, 80, 48, { turn: 0.2 });
  const back = restore();
  if (!back) newGame(true);
  fit();
  GS.onResize(fit);
  addEventListener('resize', fit);
  // the logo is painted, so it has to wait for its font
  document.fonts?.load('700 40px Fredoka', 'Sunpane').then(() => { if (blocky()) fit(); }).catch(() => {});
  if (back) {
    deliver(0.2);
    drawScore(true);
    if (E.over(run)) {
      ended = sent = true;
      drain = now - 9;
    }
    drawStatus();
    GS.level(1);
    if (ended) openOver();
  }
  requestAnimationFrame(tick);
  window.focus();
  focusBoard();
})();
