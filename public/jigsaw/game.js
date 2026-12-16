(() => {
  const E = window.JigsawEngine, PICS = window.JIGSAW_PICTURES, S = window.JigsawSound;
  const $ = (id) => document.getElementById(id);
  const KEY = 'jigsaw-v1';
  const MAX_ZOOM = 4, KEEP_OPEN = 12; // how many unfinished puzzles are remembered
  const stage = $('stage'), cv = $('board'), ctx = cv.getContext('2d');
  const zoneEl = $('zone'), plate = $('plate'), guide = $('guide'), trayEl = $('tray');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const now = () => performance.now();
  const clock = (ms) => {
    const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0');
  };
  const STAR = '<path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z"/>';
  const TICK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  // ---------- saved progress ----------
  // stars: best stars per picture (1-based). done: best time per "picture-pieces". open: unfinished puzzles.
  let save = { stars: {}, last: 1, size: 24, sound: true, faded: false, done: {}, open: {} };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  for (const k of ['stars', 'done', 'open']) if (!save[k] || typeof save[k] !== 'object') save[k] = {};
  delete save.guide; // the old setting was saved as on for everyone, so `faded` starts again from off
  save.unlocked = PICS.length; // every picture is open from the start
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  // ---------- the puzzle on the table ----------
  let level = 0, size = 24, game = null, img = null, loads = 0, busy = false;
  let spent = 0, since = 0; // play time in ms, and when the clock last started (0: stopped)
  let won = false, edges = false, clean = 0, sweep = 0, endTimer = 0;
  let peek = 0, peekTo = 0, peekHold = 0; // the whole picture over the board: how visible, where to, and from when
  const key = () => level + '-' + size;
  const time = () => spent + (since ? now() - since : 0);
  const sheetOpen = () => ['listSheet', 'againSheet', 'endSheet'].some((id) => !$(id).hidden);
  function tick(on) {
    if (since) { spent += now() - since; since = 0; }
    if (on && game && !won && !busy && !document.hidden && !sheetOpen()) since = now();
  }

  function keep() {
    if (!game || won) return;
    if (!game.home && !game.groups.length) delete save.open[key()]; // nothing done yet, so nothing to carry on with
    else {
      save.open[key()] = Object.assign(E.pack(game), { ms: Math.round(time()), home: game.home, when: Date.now() });
      const old = Object.keys(save.open).sort((a, b) => (save.open[b].when || 0) - (save.open[a].when || 0)).slice(KEEP_OPEN);
      for (const k of old) delete save.open[k];
    }
    store();
  }

  // ---------- pieces as pictures ----------
  // All pieces are cut once into one big canvas (atlas), `q` canvas pixels per picture pixel. `base` holds the solved
  // part of the picture, and `shade` a small black copy of every piece for the shadows.
  let q = 1, pad = 0, pw = 0, ph = 0, atlas = null, shade = null, base = null, bctx = null, paths = [];
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  const sharpness = () => clamp(game.w * view.fit * dpr() * (game.n > 50 ? 2 : 1.35), 900, 1600) / game.w;
  function cutPieces() {
    q = sharpness();
    const cw = game.cw * q, ch = game.ch * q, m = Math.min(cw, ch);
    pad = Math.ceil(m * E.PAD);
    pw = Math.ceil(cw) + pad * 2;
    ph = Math.ceil(ch) + pad * 2;
    atlas = make(pw * game.cols, ph * game.rows);
    base = make(game.w * q, game.h * q);
    bctx = base.getContext('2d');
    const a = atlas.getContext('2d');
    a.imageSmoothingQuality = 'high';
    const line = clamp(m * 0.022, 1, 4), k = img.naturalWidth / game.w;
    paths = [];
    for (let i = 0; i < game.n; i++) {
      const c = E.col(game, i), r = E.row(game, i), p = new Path2D(), hit = new Path2D();
      E.outline(game, i, p, q);
      E.outline(game, i, hit);
      paths.push(hit);
      a.save();
      a.translate(c * pw + pad, r * ph + pad);
      a.save();
      a.clip(p);
      // only this piece's part of the photo
      const x0 = Math.max(0, c * game.cw - pad / q), y0 = Math.max(0, r * game.ch - pad / q);
      const x1 = Math.min(game.w, (c + 1) * game.cw + pad / q), y1 = Math.min(game.h, (r + 1) * game.ch + pad / q);
      a.drawImage(img, x0 * k, y0 * k, (x1 - x0) * k, (y1 - y0) * k, (x0 - c * game.cw) * q, (y0 - r * game.ch) * q, (x1 - x0) * q, (y1 - y0) * q);
      // light from the top left
      a.lineWidth = line * 2;
      a.translate(line * 0.5, line * 0.6);
      a.strokeStyle = 'rgba(255,255,255,0.42)';
      a.stroke(p);
      a.translate(-line, -line * 1.2);
      a.strokeStyle = 'rgba(0,0,0,0.34)';
      a.stroke(p);
      a.restore();
      a.lineWidth = Math.max(0.8, line * 0.4);
      a.strokeStyle = 'rgba(0,0,0,0.42)';
      a.stroke(p);
      a.restore();
    }
    shade = make(atlas.width / 4, atlas.height / 4);
    const s = shade.getContext('2d');
    s.drawImage(atlas, 0, 0, shade.width, shade.height);
    s.globalCompositeOperation = 'source-in';
    s.fillStyle = '#04110f';
    s.fillRect(0, 0, shade.width, shade.height);
    for (let i = 0; i < game.n; i++) if (game.at[i] === E.HOME && !flying.some((f) => f.ids.includes(i))) commit(i);
  }
  /** Adds a solved piece to the picture. */
  function commit(i) {
    const c = E.col(game, i), r = E.row(game, i);
    bctx.drawImage(atlas, c * pw, r * ph, pw, ph, c * game.cw * q - pad, r * game.ch * q - pad, pw, ph);
  }
  /** Draws piece i with its top left corner at (x, y), at s screen pixels per picture pixel. */
  function piece(i, x, y, s) {
    const k = s / q;
    ctx.drawImage(atlas, E.col(game, i) * pw, E.row(game, i) * ph, pw, ph, x - pad * k, y - pad * k, pw * k, ph * k);
  }
  function shadow(i, x, y, s, lifted) {
    const k = s / q, d = lifted ? 9 : 2.5;
    ctx.globalAlpha = lifted ? 0.26 : 0.34;
    ctx.drawImage(shade, E.col(game, i) * pw / 4, E.row(game, i) * ph / 4, pw / 4, ph / 4, x - pad * k + d * 0.3, y - pad * k + d, pw * k, ph * k);
    ctx.globalAlpha = 1;
  }

  // ---------- layout ----------
  const dpr = () => Math.min(devicePixelRatio || 1, 2.5);
  const zone = { x: 0, y: 0, w: 1, h: 1 };
  const tray = { x: 0, y: 0, w: 1, h: 1, side: true, lanes: 1, slot: 1, step: 1, s: 1, scroll: 0, to: null, max: 0, speed: 0 };
  const view = { fit: 1, z: 1, x: 0, y: 0, s: 1 }; // the picture's corner on the stage, and screen pixels per picture pixel
  const room = { x: 0, y: 0, w: 1, h: 1 }; // the whole table, in picture pixels
  let W = 0, H = 0;
  function layout() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    const d = dpr(), cw = Math.round(W * d), ch = Math.round(H * d);
    if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
    if (!game || !W || !H) return;
    // the tray goes beside or under the table, whichever leaves the bigger picture
    const g = 10, sideW = clamp(W * 0.25, 112, 240), underH = clamp(H * 0.29, 92, 210);
    const fit = (w, h, m) => Math.min((w - m * 2) / game.w, (h - m * 2) / game.h);
    const beside = fit(W - sideW - g, H, 18), under = fit(W, H - underH - g, 10);
    tray.side = beside > under;
    view.fit = Math.max(beside, under);
    if (tray.side) {
      Object.assign(tray, { x: W - sideW - g, y: g, w: sideW, h: H - g * 2 });
      Object.assign(zone, { w: tray.x, h: H });
    } else {
      Object.assign(tray, { x: g, y: H - underH - g, w: W - g * 2, h: underH });
      Object.assign(zone, { w: W, h: tray.y });
    }
    Object.assign(room, { w: zone.w / view.fit, h: zone.h / view.fit });
    room.x = (game.w - room.w) / 2;
    room.y = (game.h - room.h) / 2;

    // tray pieces are drawn at a size that is easy to see and grab, whatever their size on the board
    const across = (tray.side ? tray.w : tray.h) - 10, big = Math.max(game.cw, game.ch);
    const full = big + Math.min(game.cw, game.ch) * E.PAD * 1.5; // a piece with its tabs
    const cell = clamp(view.fit * big, 42, tray.side ? 84 : 62);
    tray.lanes = Math.max(1, Math.floor(across / (cell / big * full + 2)));
    tray.slot = across / tray.lanes;
    tray.s = Math.min(cell * 1.15 / big, (tray.slot - 4) / full);
    tray.step = tray.s * full + 6;

    const box = (el, r) => Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
    box(zoneEl, zone);
    box(trayEl, tray);
    plate.style.width = game.w + 'px';
    plate.style.height = game.h + 'px';
    $('zoom').hidden = game.n < 48;
    $('zoom').classList.toggle('tall', zone.w - game.w * view.fit > 110); // beside the picture when there is room
    look(view.z, zone.w / 2, zone.h / 2);
    for (const o of game.groups) inside(o);
    settle(true);
    if (atlas && Math.abs(sharpness() / q - 1) > 0.35) cutPieces();
    dirty();
  }
  const sx = (u) => view.x + u * view.s, sy = (v) => view.y + v * view.s;
  const ux = (x) => (x - view.x) / view.s, uy = (y) => (y - view.y) / view.s;
  /** Zooms to z, keeping the spot under (px, py) where it is. */
  function look(z, px, py) {
    const u = ux(px), v = uy(py);
    view.z = clamp(z, 1, MAX_ZOOM);
    view.s = view.fit * view.z;
    pan(px - u * view.s, py - v * view.s);
  }
  /** Moves the picture's corner to (x, y), as far as the table reaches. */
  function pan(x, y) {
    view.x = clamp(x, zone.w - (room.x + room.w) * view.s, -room.x * view.s);
    view.y = clamp(y, zone.h - (room.y + room.h) * view.s, -room.y * view.s);
    plate.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.s})`;
    $('zOut').disabled = view.z <= 1.001;
    $('zIn').disabled = view.z >= MAX_ZOOM - 0.001;
    dirty();
  }
  /** Keeps a loose group where it can be reached. */
  function inside(o) {
    const cols = o.ids.map((i) => E.col(game, i) + 0.5), rows = o.ids.map((i) => E.row(game, i) + 0.5);
    const hold = (list, unit, start, length, d) => {
      let lo = Math.min(...list) * unit, hi = Math.max(...list) * unit;
      const a = start + unit * 0.45, b = start + length - unit * 0.45;
      if (hi - lo > b - a) lo = hi = (lo + hi) / 2; // wider than the table: keep its middle there
      return clamp(d, a - lo, b - hi);
    };
    o.dx = hold(cols, game.cw, room.x, room.w, o.dx);
    o.dy = hold(rows, game.ch, room.y, room.h, o.dy);
  }

  // ---------- the tray ----------
  let spots = []; // where each tray piece is drawn: its middle, from the start of the tray, and where that is going
  const shown = () => (edges ? game.tray.filter((i) => E.isEdge(game, i)) : game.tray);
  const spot = (k) => {
    const lane = (k % tray.lanes + 0.5) * tray.slot + 5, along = (Math.floor(k / tray.lanes) + 0.5) * tray.step + 8;
    return tray.side ? { x: lane, y: along } : { x: along, y: lane };
  };
  const span = () => (tray.side ? tray.h : tray.w);
  /** Moves the tray pieces to their places; `atOnce` without the slide. */
  function settle(atOnce) {
    const list = shown();
    tray.max = Math.max(0, Math.ceil(list.length / tray.lanes) * tray.step + 16 - span());
    tray.scroll = clamp(tray.scroll, 0, tray.max);
    list.forEach((i, k) => {
      const to = spot(k), p = spots[i];
      if (!p || atOnce || calm) spots[i] = { x: to.x, y: to.y, tx: to.x, ty: to.y };
      else { p.tx = to.x; p.ty = to.y; }
    });
    dirty();
  }
  /** The stage position of a tray piece's middle. */
  const traySpot = (i) => ({ x: tray.x + spots[i].x - (tray.side ? 0 : tray.scroll), y: tray.y + spots[i].y - (tray.side ? tray.scroll : 0) });
  const inTray = (x, y) => x >= tray.x - 4 && x <= tray.x + tray.w + 10 && y >= tray.y - 4 && y <= tray.y + tray.h + 10;
  function trayPiece(x, y) {
    let best = null, d = tray.slot * 0.72;
    for (const i of shown()) {
      const p = traySpot(i), e = Math.hypot(p.x - x, p.y - y);
      if (e < d) { d = e; best = i; }
    }
    return best;
  }

  // ---------- starting a puzzle ----------
  async function load(n, pieces, resume) {
    keep();
    tick(false);
    const run = ++loads;
    busy = true;
    level = clamp(Math.round(n) || 1, 1, PICS.length);
    size = E.sizeOf(pieces).n;
    const pic = PICS[level - 1];
    game = atlas = drag = kb = hint = act = pinch = null;
    flying = []; sparks = []; glows = []; spots = [];
    won = edges = false;
    clean = sweep = peek = peekTo = 0;
    clearTimeout(endTimer);
    save.last = level;
    save.size = size;
    store();
    GS.level(level);
    GS.head({ eyebrow: `Picture ${level} of ${PICS.length}`, title: pic.name, tag: `${size} pieces` });
    press('bEdges', false);
    press('bPicture', false);
    $('load').hidden = false;
    $('load').classList.remove('bad');
    $('loadText').textContent = 'Cutting the pieces';
    dirty();
    const im = new Image();
    im.src = `art/${pic.id}.webp`;
    try { await im.decode(); } catch (e) {
      if (run !== loads) return;
      $('load').classList.add('bad');
      $('loadText').textContent = "The picture didn't load. Check your connection, then tap here to try again.";
      return;
    }
    if (run !== loads) return;
    img = im;
    guide.src = im.src;
    const w = im.naturalWidth, h = im.naturalHeight, data = resume ? save.open[key()] : null;
    game = data ? E.unpack(data, w, h) : null;
    const fresh = !game;
    if (fresh) {
      game = E.create(size, w, h, 1 + Math.floor(Math.random() * 2e9));
      delete save.open[key()];
      store();
    }
    spent = fresh ? 0 : Math.max(0, Number(data.ms) || 0);
    view.z = 1;
    Object.assign(tray, { scroll: 0, to: null, speed: 0 });
    layout();
    cutPieces();
    busy = false;
    $('load').hidden = true;
    if (fresh) { peek = 1; peekHold = now() + 900; } // a new puzzle first shows what it will be
    status();
    tick(true);
    dirty();
  }
  $('load').addEventListener('click', () => { if ($('load').classList.contains('bad')) load(level, size, true); });

  const press = (id, on) => $(id).setAttribute('aria-pressed', String(on));
  function status() {
    $('placed').textContent = `${game.home}/${game.n}`;
    $('time').textContent = clock(time());
  }
  setInterval(() => { if (since) $('time').textContent = clock(time()); }, 500);
  const say = (t) => { $('say').textContent = t; };
  let wordTimer = 0;
  function word(t) {
    if (!game || busy) return; // the table has no size yet
    const el = $('word');
    el.hidden = true;
    void el.offsetWidth;
    el.textContent = t;
    el.style.left = zone.w / 2 + 'px';
    el.style.top = zone.h / 2 + 'px';
    el.hidden = false;
    clearTimeout(wordTimer);
    wordTimer = setTimeout(() => { el.hidden = true; }, 1800);
  }

  // ---------- moving pieces ----------
  // drag: { group, hx, hy: the grabbed spot of the picture, x, y: pointer, up: lift over a finger, from: first scale, at }
  let drag = null, flying = [], glows = [], sparks = [], hint = null, kb = null;
  /** How near a piece must be to snap, in picture pixels. */
  const reach = () => {
    const m = Math.min(game.cw, game.ch);
    return Math.min(m * 0.42, Math.max(m * 0.3, 11 / view.s));
  };

  function groupAt(x, y, slack) {
    const u = ux(x), v = uy(y);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let k = game.groups.length - 1; k >= 0; k--) {
      const o = game.groups[k];
      for (const i of o.ids) {
        const px = u - o.dx - E.col(game, i) * game.cw, py = v - o.dy - E.row(game, i) * game.ch;
        if (px > -game.cw && py > -game.ch && px < game.cw * 2 && py < game.ch * 2 && ctx.isPointInPath(paths[i], px, py)) return o;
      }
    }
    // small pieces: a near miss counts
    let best = null, d = slack / view.s;
    for (const o of game.groups) for (const i of o.ids) {
      const e = Math.hypot(u - o.dx - (E.col(game, i) + 0.5) * game.cw, v - o.dy - (E.row(game, i) + 0.5) * game.ch);
      if (e < d) { d = e; best = o; }
    }
    return best;
  }
  /** Puts the held group where it would be if it were let go now. */
  function aim() {
    drag.group.dx = ux(drag.x) - drag.hx;
    drag.group.dy = uy(drag.y - drag.up) - drag.hy;
  }
  function grab(group, x, y, touch, from) {
    const lift = touch && Math.max(game.cw, game.ch) * view.s < 70 ? 34 : 0;
    drag = { group, x, y, up: 0, lift, from: from || view.s, at: now(), hx: ux(x) - group.dx, hy: uy(y) - group.dy, out: !from };
    E.raise(game, group);
    if (hint && group.ids.includes(hint.i)) hint.until = now() + 2500;
    stage.classList.add('held');
    S.pick();
    dirty();
  }
  function grabTray(i, x, y, touch) {
    const p = traySpot(i), group = E.take(game, i, 0, 0);
    // hold the piece where it was touched, also after it changes to its size on the board
    // (a near miss, or a piece that was still sliding, moves under the pointer)
    const hold = (d, unit) => clamp(d / tray.s, -unit * 0.4, unit * 0.4);
    group.dx = ux(x) - (E.col(game, i) + 0.5) * game.cw - hold(x - p.x, game.cw);
    group.dy = uy(y) - (E.row(game, i) + 0.5) * game.ch - hold(y - p.y, game.ch);
    grab(group, x, y, touch, tray.s);
    settle();
  }
  function letGo() {
    const { group, x, y } = drag;
    aim();
    drag = null;
    stage.classList.remove('held');
    trayEl.classList.remove('over');
    if (inTray(x, y) && group.ids.length === 1) {
      // back into the tray, at the spot under the pointer
      const i = group.ids[0], list = shown();
      const px = x - tray.x + (tray.side ? 0 : tray.scroll), py = y - tray.y + (tray.side ? tray.scroll : 0);
      const [along, lane] = tray.side ? [py, px] : [px, py];
      const k = Math.max(0, Math.floor((along - 8) / tray.step)) * tray.lanes + clamp(Math.floor((lane - 5) / tray.slot), 0, tray.lanes - 1);
      E.stow(game, group, k < list.length ? game.tray.indexOf(list[k]) : game.tray.length);
      spots[i] = { x: px, y: py, tx: px, ty: py };
      settle();
      S.lay();
      keep();
      return;
    }
    inside(group);
    release(group);
  }
  /** Lets a group go where it lies, with everything that follows from it. */
  function release(group) {
    const from = { dx: group.dx, dy: group.dy }, wasFramed = E.framed(game);
    const r = E.drop(game, group, reach());
    if (r.home.length) {
      flying.push({ ids: r.home, dx: from.dx, dy: from.dy, at: now() });
      for (const i of r.home) glows.push({ i, at: now() + 90 });
      if (hint && r.home.includes(hint.i)) hint = null;
      burst(r.home);
      S.home();
      GS.bump('placed');
      status();
      say(`${game.home} of ${game.n} pieces placed`);
    } else if (r.joined) {
      for (const i of r.group.ids) glows.push({ i, at: now(), loose: r.group });
      S.join();
    } else S.lay();
    if (E.solved(game)) return win();
    if (!wasFramed && E.framed(game)) {
      S.frame();
      word('The frame is done!');
      plate.classList.remove('done');
      void plate.offsetWidth;
      plate.classList.add('done');
    }
    if (edges && !shown().length) setEdges(false);
    keep();
    dirty();
  }
  function burst(ids) {
    if (calm) return;
    for (const i of ids.slice(0, 12)) {
      for (let k = 0; k < (ids.length > 3 ? 4 : 9); k++) {
        const a = Math.random() * 6.3, v = 50 + Math.random() * 110;
        sparks.push({
          x: sx((E.col(game, i) + 0.5) * game.cw), y: sy((E.row(game, i) + 0.5) * game.ch), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
          r: 1.5 + Math.random() * 2.5, c: ['#fff', '#ffe08a', '#8ff0df'][k % 3], at: now() + 60, life: 420 + Math.random() * 260, g: 160,
        });
      }
    }
  }
  /** Shows only the border pieces in the tray, or all of them. */
  function setEdges(on) {
    if (on && !game.tray.some((i) => E.isEdge(game, i))) { word('No edge pieces in the tray'); on = false; }
    edges = on;
    tray.scroll = 0;
    tray.to = null;
    press('bEdges', on);
    settle(true);
  }

  // ---------- the end ----------
  function win() {
    won = true;
    tick(false);
    const ms = Math.round(spent), s = E.sizeOf(size), k = key(), best = save.done[k], record = !best || ms < best;
    if (record) save.done[k] = ms;
    delete save.open[k];
    save.stars[level] = Math.max(save.stars[level] || 0, s.stars);
    store();
    GS.win(s.stars, { ms });
    S.win();
    hint = null;
    stage.classList.remove('can');
    if (view.z > 1) zoomTo(1);
    say('Puzzle complete');
    if (!calm) {
      sweep = now() + 350;
      const cols = ['#ff6b6b', '#ffd25e', '#4fd1b9', '#5aa9ff', '#c58bff', '#fff'];
      for (let i = 0; i < 130; i++) {
        const left = i % 2, a = (left ? -0.35 : -2.8) + (Math.random() - 0.5) * 0.9, v = (260 + Math.random() * 420) * (W / 700 + 0.35);
        sparks.push({
          x: left ? 0 : zone.w, y: zone.h * 0.75, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220,
          r: 3 + Math.random() * 4, c: cols[i % 6], at: now() + 250 + Math.random() * 350, life: 1700 + Math.random() * 900, g: 520, spin: Math.random() * 9 - 4,
        });
      }
    }
    endTimer = setTimeout(() => results(s, ms, best, record), calm ? 900 : 2400);
    dirty();
  }
  function results(s, ms, best, record) {
    const pic = PICS[level - 1], bigger = E.SIZES[E.SIZES.indexOf(s) + 1], richer = E.SIZES.find((o) => o.stars > s.stars);
    $('endPic').src = img.src;
    $('endPic').alt = pic.name;
    $('endKicker').textContent = pic.name;
    $('endStars').innerHTML = [1, 2, 3].map((n) => `<svg viewBox="0 0 24 24" class="${n <= s.stars ? 'on' : ''}" style="animation-delay:${n * 0.12}s">${STAR}</svg>`).join('');
    const more = best ? (record ? `New best time! It was ${clock(best)}.` : `Your best is ${clock(best)}.`)
      : richer ? `Try ${richer.n} pieces for ${richer.stars} stars.` : 'That earns all three stars.';
    $('endNote').textContent = `${s.n} pieces in ${clock(ms)}. ${more}`;
    const again = bigger ? bigger.n : s.n;
    $('bMore').textContent = bigger ? `Try ${again} pieces` : 'Play again';
    $('bMore').onclick = () => { close('endSheet'); load(level, again, true); };
    const a = document.createElement('a');
    Object.assign(a, { href: pic.src, target: '_blank', rel: 'noopener', textContent: 'Wikimedia Commons' });
    $('credit').replaceChildren(`Photo: ${pic.by}, `, a, ' (CC0)');
    open('endSheet', 'bNext');
  }
  $('bNext').onclick = () => { close('endSheet'); load(level % PICS.length + 1, size, true); };

  // ---------- pointers ----------
  const at = (e) => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const fingers = new Map();
  // act: what one finger is doing without a piece: pan the table, or press and scroll the tray
  let act = null, pinch = null;
  const two = () => {
    const [a, b] = fingers.values();
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) || 1 };
  };

  stage.addEventListener('pointerdown', (e) => {
    S.wake();
    if (!game || won || busy || e.button > 0 || e.target.closest('.zoom, .load')) return;
    const p = at(e), touch = e.pointerType !== 'mouse';
    if (kb) dropKb();
    if (peekTo) return setPeek(false);
    peekHold = 0;
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
    fingers.set(e.pointerId, p);
    if (fingers.size === 2 && !inTray(p.x, p.y)) {
      // a second finger zooms. A piece held by the first one is let go.
      if (drag) letGo();
      if (won) return;
      act = null;
      const m = two();
      pinch = { d: m.d, z: view.z, u: ux(m.x), v: uy(m.y) };
      return;
    }
    if (fingers.size > 1) return;
    tray.speed = 0;
    tray.to = null;
    if (inTray(p.x, p.y)) {
      const i = trayPiece(p.x, p.y);
      if (i !== null && !touch) grabTray(i, p.x, p.y, false);
      else act = { kind: 'press', i, x: p.x, y: p.y, touch };
      return;
    }
    const o = groupAt(p.x, p.y, touch ? 24 : 4);
    if (o) grab(o, p.x, p.y, touch);
    else act = { kind: 'pan', x: p.x, y: p.y, vx: view.x, vy: view.y };
  });

  stage.addEventListener('pointermove', (e) => {
    const p = at(e), old = fingers.get(e.pointerId);
    if (!old) {
      if (game && atlas && !won) stage.classList.toggle('can', inTray(p.x, p.y) ? trayPiece(p.x, p.y) !== null : !!groupAt(p.x, p.y, 4));
      return;
    }
    if (!game) return;
    fingers.set(e.pointerId, p);
    if (pinch && fingers.size >= 2) {
      const m = two();
      view.z = clamp(pinch.z * m.d / pinch.d, 1, MAX_ZOOM);
      view.s = view.fit * view.z;
      pan(m.x - pinch.u * view.s, m.y - pinch.v * view.s);
      return;
    }
    if (drag) {
      drag.x = p.x;
      drag.y = p.y;
      trayEl.classList.toggle('over', inTray(p.x, p.y) && drag.group.ids.length === 1);
      dirty();
      return;
    }
    if (!act) return;
    if (act.kind === 'pan') {
      if (view.z > 1) pan(act.vx + p.x - act.x, act.vy + p.y - act.y);
      return;
    }
    if (act.kind === 'press') {
      // along the tray scrolls it, across pulls the piece out
      const dx = Math.abs(p.x - act.x), dy = Math.abs(p.y - act.y);
      if (Math.hypot(dx, dy) < 7) return;
      const [along, across] = tray.side ? [dy, dx] : [dx, dy];
      if (act.i !== null && (across > along * 0.8 || tray.max <= 0)) {
        const { i, x, y, touch } = act;
        act = null;
        grabTray(i, x, y, touch);
        drag.x = p.x;
        drag.y = p.y;
        return;
      }
      act.kind = 'scroll';
    }
    const d = tray.side ? old.y - p.y : old.x - p.x;
    tray.scroll = clamp(tray.scroll + d, 0, tray.max);
    tray.speed = tray.speed * 0.6 + d * 0.4;
    act.at = now();
    dirty();
  });

  function up(e) {
    if (!fingers.delete(e.pointerId)) return;
    if (pinch) { if (fingers.size < 2) pinch = null; return; }
    if (fingers.size) return;
    if (drag && game) letGo();
    if (act && act.kind === 'scroll' && now() - act.at > 60) tray.speed = 0;
    act = null;
    dirty();
  }
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', (e) => {
    if (!game || won) return;
    e.preventDefault();
    const p = at(e), step = e.deltaMode === 1 ? 30 : 1;
    if (inTray(p.x, p.y)) {
      tray.to = null;
      tray.scroll = clamp(tray.scroll + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * step, 0, tray.max);
      dirty();
    } else look(view.z * Math.exp(-clamp(e.deltaY * step, -120, 120) * 0.0022), p.x, p.y);
  }, { passive: false });

  let zoomRun = 0;
  function zoomTo(z) {
    const from = view.z, to = clamp(z, 1, MAX_ZOOM), t0 = now(), run = ++zoomRun;
    const step = () => {
      if (run !== zoomRun || !game) return;
      const t = calm ? 1 : ease((now() - t0) / 260);
      look(mix(from, to, t), zone.w / 2, zone.h / 2);
      if (t < 1) requestAnimationFrame(step);
    };
    step();
  }
  $('zIn').onclick = () => game && zoomTo(view.z * 1.6);
  $('zOut').onclick = () => game && zoomTo(view.z / 1.6);

  // ---------- keyboard ----------
  // Left and right choose a tray piece, Enter picks it up, the arrows move it from place to place, Enter sets it.
  // kb: { i } while choosing, and { i, group, c, r } while a piece is held over column c, row r.
  function dropKb() {
    if (kb && kb.group) { E.stow(game, kb.group, 0); settle(); }
    kb = null;
    dirty();
  }
  function carry() {
    kb.group.dx = (kb.c - E.col(game, kb.i)) * game.cw;
    kb.group.dy = (kb.r - E.row(game, kb.i)) * game.ch;
    say(`Column ${kb.c + 1}, row ${kb.r + 1}`);
    dirty();
  }
  function point(i) {
    kb = { i };
    reveal(i);
    say(`Piece ${shown().indexOf(i) + 1} of ${shown().length}`);
  }
  stage.addEventListener('keydown', (e) => {
    if (!game || won || busy || drag || e.ctrlKey || e.metaKey || e.altKey || e.target !== stage) return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    const go = e.key === 'Enter' || e.key === ' ', list = shown();
    if (dir && kb && kb.group) {
      kb.c = clamp(kb.c + dir[0], 0, game.cols - 1);
      kb.r = clamp(kb.r + dir[1], 0, game.rows - 1);
      carry();
    } else if ((dir || go) && !kb) {
      if (list.length) point(list[0]);
    } else if (dir) {
      point(list[(list.indexOf(kb.i) + dir[0] + dir[1] + list.length) % list.length]);
    } else if (go && !kb.group) {
      kb = { i: kb.i, group: E.take(game, kb.i, 0, 0), c: Math.floor(game.cols / 2), r: Math.floor(game.rows / 2) };
      S.pick();
      settle();
      carry();
    } else if (go && kb.c === E.col(game, kb.i) && kb.r === E.row(game, kb.i)) {
      const { group } = kb;
      kb = null;
      release(group);
    } else if (go) {
      S.no();
      kb.shake = now();
      say("It doesn't fit here");
      dirty();
    } else if (e.key === 'Escape' && kb) {
      dropKb();
      say('Back in the tray');
    } else return;
    e.preventDefault();
  });
  stage.addEventListener('blur', () => { if (kb && game) dropKb(); });

  /** Scrolls the tray to a piece. */
  function reveal(i) {
    const k = shown().indexOf(i);
    if (k < 0) return;
    const p = spot(k);
    tray.speed = 0;
    tray.to = clamp((tray.side ? p.y : p.x) - span() / 2, 0, tray.max);
    dirty();
  }

  // ---------- painting ----------
  let asked = 0, last = 0;
  function dirty() { if (!asked) asked = requestAnimationFrame(paint); }
  function glow(i, x, y, s, alpha, colour, wide) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.globalAlpha = alpha;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = colour;
    ctx.lineWidth = wide / s;
    ctx.stroke(paths[i]);
    ctx.restore();
  }
  function clip(r, fn) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    fn();
    ctx.restore();
  }
  function paint() {
    asked = 0;
    const t = now(), dt = clamp(t - last, 1, 50), d = dpr();
    last = t;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (!game || !atlas) return;
    ctx.imageSmoothingQuality = 'high';
    let more = false;
    const { cw, ch } = game, beat = calm ? 1 : 0.6 + 0.4 * Math.sin(t / 160);
    const X = (i, dx) => sx(E.col(game, i) * cw + dx), Y = (i, dy) => sy(E.row(game, i) * ch + dy);

    if (drag) {
      // lift the piece out from under the finger, and move the view when a piece is held at its edge
      drag.up = drag.lift * ease((t - drag.at) / 140);
      if (t - drag.at < 160) more = true;
      const edge = 30, side = (p, size) => (p < edge ? 1 : p > size - edge ? -1 : 0);
      if (!inTray(drag.x, drag.y)) {
        const ax = side(drag.x, zone.w), ay = side(drag.y, zone.h);
        if (!ax && !ay) drag.out = true; // a piece on its way out of the tray doesn't move the view
        else if (drag.out && view.z > 1) { pan(view.x + ax * dt * 0.45, view.y + ay * dt * 0.45); more = true; }
      }
      aim();
    }

    clip(zone, () => {
      const w = game.w * view.s, h = game.h * view.s;
      ctx.drawImage(base, sx(0), sy(0), w, h);
      for (const o of game.groups) {
        if ((drag && o === drag.group) || (kb && o === kb.group)) continue;
        for (const i of o.ids) shadow(i, X(i, o.dx), Y(i, o.dy), view.s);
        for (const i of o.ids) piece(i, X(i, o.dx), Y(i, o.dy), view.s);
      }
      flying = flying.filter((f) => {
        const left = calm ? 0 : 1 - ease((t - f.at) / 120);
        for (const i of f.ids) piece(i, X(i, f.dx * left), Y(i, f.dy * left), view.s);
        if (!left) f.ids.forEach(commit);
        more = true;
        return left > 0;
      });
      glows = glows.filter((g) => {
        const k = (t - g.at) / 480;
        if (k >= 1 || (g.loose && !game.groups.includes(g.loose))) return false;
        more = true;
        if (k > 0) glow(g.i, X(g.i, g.loose ? g.loose.dx : 0), Y(g.i, g.loose ? g.loose.dy : 0), view.s, 1 - k, '#fff6cf', 3 + k * 5);
        return true;
      });
      // the whole picture: when asked for, at the start of a new puzzle and when it is finished
      if (won && !flying.length) clean = Math.min(1, clean + dt / 700);
      if (t > peekHold) peek = clamp(peek + Math.sign(peekTo - peek) * dt / 320, 0, 1);
      if (peek !== peekTo || (won && clean < 1)) more = true;
      const a = Math.max(clean, peek);
      if (a > 0) {
        ctx.globalAlpha = a;
        ctx.drawImage(img, sx(0), sy(0), w, h);
        ctx.globalAlpha = 1;
      }
      const k = sweep ? (t - sweep) / 1300 : 1;
      if (k < 1) more = true;
      if (k > 0 && k < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx(0), sy(0), w, h);
        ctx.clip();
        const c = sx(0) + mix(-0.5, 1.5, k) * w, g = ctx.createLinearGradient(c - w * 0.2, 0, c + w * 0.2, h * 0.25);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, 'rgba(255,255,255,0.65)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(sx(0), sy(0), w, h);
        ctx.restore();
      }
      if (hint) {
        ctx.save();
        ctx.translate(X(hint.i, 0), Y(hint.i, 0));
        ctx.scale(view.s, view.s);
        ctx.globalAlpha = 0.3 * beat;
        ctx.fillStyle = '#ffc93c';
        ctx.fill(paths[hint.i]);
        ctx.restore();
        glow(hint.i, X(hint.i, 0), Y(hint.i, 0), view.s, beat, '#ffb300', 3.5);
      }
    });

    // the tray
    if (tray.to !== null) {
      const gap = tray.to - tray.scroll;
      if (Math.abs(gap) < 1 || calm) { tray.scroll = tray.to; tray.to = null; } else { tray.scroll += gap * Math.min(1, dt / 90); more = true; }
    } else if (Math.abs(tray.speed) > 0.2 && !act) {
      tray.scroll = clamp(tray.scroll + tray.speed * dt / 16, 0, tray.max);
      tray.speed *= Math.pow(0.94, dt / 16);
      more = true;
    }
    clip(tray, () => {
      for (const i of shown()) {
        const p = spots[i];
        if (p.x !== p.tx || p.y !== p.ty) {
          const k = Math.min(1, dt / 80);
          p.x = Math.abs(p.tx - p.x) < 0.5 ? p.tx : mix(p.x, p.tx, k);
          p.y = Math.abs(p.ty - p.y) < 0.5 ? p.ty : mix(p.y, p.ty, k);
          more = true;
        }
        const c = traySpot(i), x = c.x - cw * tray.s / 2, y = c.y - ch * tray.s / 2;
        if (c.x < tray.x - tray.step || c.y < tray.y - tray.step || c.x > tray.x + tray.w + tray.step || c.y > tray.y + tray.h + tray.step) continue;
        shadow(i, x, y, tray.s);
        piece(i, x, y, tray.s);
        if (kb && kb.i === i) glow(i, x, y, tray.s, 1, '#14b8a6', 4);
        if (hint && hint.i === i) glow(i, x, y, tray.s, beat, '#ffb300', 4);
      }
      if (tray.max > 0) {
        const len = span(), bar = Math.max(28, len * len / (len + tray.max)), p = 6 + (len - 12 - bar) * tray.scroll / tray.max;
        ctx.fillStyle = 'rgba(90,130,124,0.55)';
        if (tray.side) ctx.fillRect(tray.x + tray.w - 6, tray.y + p, 3, bar);
        else ctx.fillRect(tray.x + p, tray.y + tray.h - 6, bar, 3);
      }
    });

    if (hint) {
      more = true;
      const o = game.group[hint.i];
      if (o && !(drag && drag.group === o)) clip(zone, () => glow(hint.i, X(hint.i, o.dx), Y(hint.i, o.dy), view.s, beat, '#ffb300', 4));
      if (t > hint.until) hint = null;
    }

    if (drag) {
      const s = mix(drag.from, view.s, calm ? 1 : ease((t - drag.at) / 150));
      const put = (i) => [drag.x + (E.col(game, i) * cw - drag.hx) * s, drag.y - drag.up + (E.row(game, i) * ch - drag.hy) * s];
      for (const i of drag.group.ids) shadow(i, ...put(i), s, true);
      for (const i of drag.group.ids) piece(i, ...put(i), s);
    }
    if (kb && kb.group) {
      const shaking = kb.shake && t - kb.shake < 300 && !calm;
      if (shaking) more = true;
      const x = X(kb.i, kb.group.dx) + (shaking ? Math.sin((t - kb.shake) / 22) * 5 : 0), y = Y(kb.i, kb.group.dy);
      shadow(kb.i, x, y, view.s, true);
      piece(kb.i, x, y, view.s);
      glow(kb.i, x, y, view.s, 1, '#14b8a6', 4);
    }

    sparks = sparks.filter((p) => {
      const a = t - p.at;
      if (a > p.life) return false;
      more = true;
      if (a < 0) return true;
      p.vy += p.g * dt / 1000;
      if (p.spin) { p.vx *= 0.985; p.vy = Math.min(p.vy, 190); }
      p.x += p.vx * dt / 1000;
      p.y += p.vy * dt / 1000;
      ctx.globalAlpha = Math.min(1, (1 - a / p.life) * 2);
      ctx.fillStyle = p.c;
      if (p.spin) {
        const flip = Math.cos(a / 120);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(a / 1000 * p.spin);
        ctx.fillRect(-p.r, -p.r * 0.6 * flip, p.r * 2, p.r * 1.2 * flip);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 - a / p.life * 0.6), 0, 7);
        ctx.fill();
      }
      return true;
    });
    ctx.globalAlpha = 1;
    if (more) dirty();
  }

  // ---------- buttons and sheets ----------
  let back = null;
  function open(id, focus) {
    if (!sheetOpen()) back = document.activeElement;
    $(id).hidden = false;
    tick(false);
    $(focus).focus({ preventScroll: true });
  }
  function close(id) {
    $(id).hidden = true;
    if (!sheetOpen() && back && back.isConnected) back.focus({ preventScroll: true });
    tick(true);
  }
  const button = (id, fn) => $(id).addEventListener('click', () => { S.wake(); fn(); });

  function setPeek(on) {
    peekTo = on ? 1 : 0;
    peekHold = 0;
    press('bPicture', on);
    dirty();
  }
  function setGuide(on) {
    save.faded = on;
    press('bGuide', on);
    $('guideLabel').textContent = on ? 'Guide on' : 'Guide off';
    guide.classList.toggle('on', on);
  }
  button('bPicture', () => { if (game && !won) setPeek(!peekTo); });
  button('bGuide', () => { setGuide(!save.faded); store(); word(save.faded ? 'Faded picture on' : 'Faded picture hidden'); });
  button('bEdges', () => { if (game && !won) setEdges(!edges); });
  button('bSound', () => { save.sound = !save.sound; S.set(save.sound); press('bSound', save.sound); store(); });
  button('bHint', () => {
    if (!game || won || busy) return;
    if (peekTo) setPeek(false);
    if (kb) dropKb();
    const i = E.suggest(game);
    if (edges && !E.isEdge(game, i)) setEdges(false);
    if (view.z > 1) zoomTo(1);
    hint = { i, until: now() + 5000 };
    reveal(i);
    S.hint();
    GS.hint();
    say(`Try the glowing piece in column ${E.col(game, i) + 1}, row ${E.row(game, i) + 1}`);
    dirty();
  });

  let pick = 24; // the number of pieces chosen in the list
  function list() {
    $('sizes').replaceChildren(...E.SIZES.map((s) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(s.n === pick));
      b.setAttribute('aria-label', `${s.n} pieces, ${s.name}`);
      b.tabIndex = s.n === pick ? 0 : -1;
      b.innerHTML = `${s.n}<small>${s.name}</small>`;
      b.onclick = () => { pick = s.n; list(); $('sizes').querySelector('[aria-checked="true"]').focus({ preventScroll: true }); };
      return b;
    }));
    $('pics').replaceChildren(...PICS.map((p, k) => {
      const n = k + 1, stars = save.stars[n] || 0, id = n + '-' + pick, part = save.open[id], best = save.done[id];
      const b = document.createElement('button');
      b.type = 'button';
      if (n === level) b.className = 'cur';
      b.innerHTML = `<img alt="" loading="lazy" width="400" height="300" src="art/${p.id}-s.webp"><b></b>`
        + `<span class="got">${[1, 2, 3].map((s) => `<svg viewBox="0 0 24 24" class="${s <= stars ? 'on' : ''}">${STAR}</svg>`).join('')}<span>${best ? clock(best) : ''}</span></span>`
        + (part ? `<span class="part">${part.home ? Math.ceil(part.home / pick * 100) + '% done' : 'Started'}</span>` : best ? `<span class="tick">${TICK}</span>` : '');
      b.querySelector('b').textContent = p.name;
      b.setAttribute('aria-label', `${p.name}, ${stars} of 3 stars${part ? ', started' : best ? ', finished in ' + clock(best) : ''}`);
      b.onclick = () => choose(n);
      return b;
    }));
    const sum = PICS.reduce((a, p, k) => a + (save.stars[k + 1] || 0), 0);
    $('total').textContent = `${sum} of ${PICS.length * 3} stars. 12 or 24 pieces earn 1 star, 48 earn 2, and 108 or more earn 3.`;
  }
  $('sizes').addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const all = [...$('sizes').children];
    all[(all.indexOf(document.activeElement) + d + all.length) % all.length].click();
  });
  /** Starts the puzzle, or asks first when it was left half done. */
  function choose(n) {
    const part = save.open[n + '-' + pick];
    if (!part) { close('listSheet'); load(n, pick); return; }
    const pic = PICS[n - 1];
    $('againPic').src = `art/${pic.id}-s.webp`;
    $('againTitle').textContent = pic.name;
    $('againNote').textContent = `You have placed ${part.home || 0} of ${pick} pieces in ${clock(part.ms || 0)}.`;
    $('bCarry').onclick = () => {
      close('againSheet');
      if (n !== level || pick !== size || !game) load(n, pick, true);
    };
    $('bFresh').onclick = () => { close('againSheet'); load(n, pick); };
    open('againSheet', 'bCarry');
    $('listSheet').hidden = true;
  }
  button('bPuzzles', () => {
    if (won) clearTimeout(endTimer);
    if (drag) letGo();
    if (kb) dropKb();
    keep();
    pick = size;
    list();
    open('listSheet', 'bClose');
    $('listSheet').firstElementChild.scrollTop = 0; // the number of pieces comes first
  });
  $('bClose').onclick = () => close('listSheet');
  for (const id of ['listSheet', 'againSheet']) $(id).addEventListener('click', (e) => { if (e.target === $(id)) close(id); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') for (const id of ['listSheet', 'againSheet']) if (!$(id).hidden) close(id);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { tick(false); keep(); } else tick(true);
  });
  addEventListener('pagehide', keep);
  stage.addEventListener('contextmenu', (e) => e.preventDefault());

  S.set(save.sound);
  press('bSound', save.sound);
  setGuide(save.faded === true);
  GS.onResize(layout);
  load(save.last, save.size, true);
})();
