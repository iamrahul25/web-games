/*
 * Carrom: the board on screen, aiming, showing a stroke, the players and the flow of a game. Physics, rules and bots live
 * in engine.js, drawings in art.js, sounds in sound.js.
 */
(function () {
  'use strict';
  const E = window.CarromEngine, A = window.CarromArt, S = window.CarromSound, GS = window.GS;
  const KEY = 'carrom-v1', $ = (id) => document.getElementById(id), TAU = Math.PI * 2;
  const boardEl = $('board'), playersEl = $('players'), place = $('place'), ctx = boardEl.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3), swing = (t) => t * t * (3 - 2 * t);
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
  const BLURB = {
    easy: 'Easy bots miss a lot. A good place to start.',
    medium: 'Medium bots make the simple shots and miss the long ones.',
    hard: 'Hard bots play off the frame and think about the next shot.',
    elite: 'Elite bots make most shots and plan the next one. Very hard to beat.',
    adaptive: 'Adaptive bots follow how you play, shot by shot, so the board stays close.',
  };
  const MODES = [['classic', 'Classic', 'White or black'], ['points', 'Points', 'Every coin counts']];
  const CROWN = '<path d="M5 18 3.5 8l5 4L12 5.5l3.5 6.5 5-4L19 18z"/>';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${A.STAR}"/></svg>`).join('')}</span>`;

  // ---------- saved progress ----------
  // Bot levels count from 1, like the levels of the other games, and all are open from the start.
  let save = { stars: {}, level: 'easy', people: 1, bots: 1, mode: 'classic', fast: false, sound: true, skill: 0.5, wins: 0, played: 0, streak: 0, topStreak: 0, next: -1, striker: 'ivory', board: 'birch', count: {}, seen: false, fresh: [], game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  if (!E.LEVELS.includes(save.level)) save.level = 'easy';
  if (![1, 2, 3, 4].includes(save.people)) save.people = 1;
  if (![0, 1, 2, 3].includes(save.bots)) save.bots = 1;
  if (!E.MODES.includes(save.mode)) save.mode = 'classic';
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  if (!(save.skill >= -0.9 && save.skill <= 3)) save.skill = 0.5;
  if (!Array.isArray(save.fresh)) save.fresh = [];
  save.count = Object.assign({ coins: 0, queens: 0, run: 0, wins: 0, hard: 0, elite: 0 }, save.count);
  const has = (k) => !k.need || save.count[k.need[0]] >= k.need[1];
  if (!A.STRIKERS.some((k) => k.id === save.striker && has(k))) save.striker = 'ivory';
  if (!A.BOARDS.some((b) => b.id === save.board)) save.board = 'birch';
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  // ---------- the game and its time ----------
  /** The game on the board: { g: the engine's game, human: [bool per seat], level, form: how the player has been doing, spot: where each seat put the striker }. */
  let G = null, on = false, life = 0;
  const going = () => on && !G.g.over;
  const keep = () => { save.game = going() ? G : null; store(); };
  // Everything that waits belongs to one game. When another game starts, the waits of the old one never finish, so its
  // half-played turn simply stops.
  const hold = (start) => { const mine = life; return new Promise((done) => start((v) => { if (mine === life) done(v); })); };
  const wait = (ms) => hold((done) => setTimeout(done, ms * (save.fast ? 0.55 : 1)));
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  /** The game stands still behind a popup and in a hidden tab. */
  const calm = async () => { while (sheetOpen() || document.hidden) await hold((done) => setTimeout(done, 150)); };
  let tweens = [];
  /** Calls fn(0 to 1) in every frame for a while. */
  const tween = (ms, fn) => hold((done) => { tweens.push({ t: 0, ms: motion.matches ? Math.min(ms, 120) : ms * (save.fast ? 0.6 : 1), fn, done }); poke(); });

  const seats = () => G.g.seats;
  const people = () => G.human.filter(Boolean).length;
  const solo = () => people() === 1;
  const teams = () => G.g.mode === 'classic' && seats().length === 4;
  const colour = (s) => A.COLOURS[s];
  const nameOf = (s) => (!G.human[s] ? A.BOTS[colour(s)] : solo() ? 'You' : A.NAMES[colour(s)]);
  const you = (s) => G.human[s] && solo();
  const tag = (s) => `<b class="p${colour(s)}">${nameOf(s)}</b>`;
  const kindOf = (s) => E.kindOf(G.g, E.sideOf(G.g, s));
  const KINDS = ['the queen', 'white', 'black'];
  const say = (text) => { $('say').textContent = text; };
  function status(html) {
    const line = document.createElement('span');
    line.innerHTML = html;
    $('status').replaceChildren(line);
  }
  const buzz = (ms) => { if (save.sound && navigator.vibrate && navigator.userActivation?.hasBeenActive) try { navigator.vibrate(ms); } catch (e) { /* not allowed */ } };

  // ---------- the players ----------
  const pic = {};
  const coinPic = (k) => (pic[k] = pic[k] || A.picture(A.COIN_LOOKS[k], 48).toDataURL());
  /** What the cards show: it runs behind the board until a coin that fell has flown to its card. */
  let shown = { in: [0, 0, 0], score: [0, 0, 0, 0], queen: -1, pend: false };
  function build() {
    const g = G.g;
    playersEl.innerHTML = seats().map((s) => `<div class="seat p${colour(s)}" id="seat${s}"><div class="avatar">${A.face(colour(s), !G.human[s])}</div><div class="who"><p>${nameOf(s)}</p></div><div class="tray" id="tray${s}"></div></div>`).join('');
    playersEl.dataset.n = seats().length;
    for (const s of seats()) {
      const el = $('tray' + s);
      if (g.mode === 'points') el.innerHTML = `<b>0</b><i class="q"><img src="${coinPic(0)}" alt=""></i>`;
      else el.innerHTML = `<span class="slots" role="img">${Array.from({ length: 9 }, () => `<i><img src="${coinPic(kindOf(s))}" alt=""></i>`).join('')}</span><i class="q"><img src="${coinPic(0)}" alt=""></i>`;
    }
    syncTrays();
  }
  function syncTrays() {
    const g = G.g;
    shown = { in: [0, 9 - E.left(g, 1), 9 - E.left(g, 2)], score: g.score.slice(), queen: g.queen >= 0 ? g.queen : g.pend ? E.sideOf(g, g.turn) : -1, pend: g.pend };
    drawTrays();
  }
  function drawTrays() {
    for (const s of seats()) {
      const el = $('tray' + s), q = el.querySelector('.q');
      q.className = `q${shown.queen === E.sideOf(G.g, s) ? ' on' : ''}${shown.pend ? ' wait' : ''}`;
      if (G.g.mode === 'points') el.querySelector('b').textContent = shown.score[s];
      else {
        const n = shown.in[kindOf(s)], row = el.querySelector('.slots');
        [...row.children].forEach((i, k) => i.classList.toggle('on', k < n));
        row.setAttribute('aria-label', `${n} of 9 ${KINDS[kindOf(s)]} coins pocketed`);
      }
    }
  }
  const moods = [];
  function mood(s, m, ms = 1600) {
    const card = $('seat' + s);
    if (!card) return;
    clearTimeout(moods[s]);
    card.classList.remove('glad', 'hurt');
    if (m) card.classList.add(m);
    if (m && ms) moods[s] = setTimeout(() => card.classList.remove(m), ms);
  }

  // ---------- the board's size and pictures ----------
  let px = 0, dpr = 1, u = 1, L = null, fitting = 0;
  const look = () => A.STRIKERS.find((k) => k.id === save.striker);
  function paintLayers() {
    L = {
      board: A.board(px, A.BOARDS.find((b) => b.id === save.board)), shade: A.shade(px),
      coin: A.COIN_LOOKS.map((c) => A.disc(c, E.COIN * u)), shCoin: A.shadow(E.COIN * u), shStriker: A.shadow(E.STRIKER * u),
    };
    paintStrikers();
  }
  function paintStrikers() {
    // the person plays with the striker they chose, the others each with their own
    L.mine = A.disc(look(), E.STRIKER * u);
    const others = A.STRIKERS.filter((k) => k.id !== save.striker);
    L.theirs = [1, 0, 5, 2].map((i) => A.disc(others[i], E.STRIKER * u));
    place.style.setProperty('--thumb', `url(${A.picture(look(), 88).toDataURL()})`);
  }
  function fit() {
    const b = boardEl.clientWidth;
    dpr = Math.min(devicePixelRatio || 1, 2);
    const want = Math.round(b * dpr);
    if (!want || want === px) return;
    px = want;
    u = px / A.TOTAL;
    boardEl.width = boardEl.height = px;
    clearTimeout(fitting);
    if (!L) paintLayers(); else fitting = setTimeout(() => { paintLayers(); poke(); }, 120);
    if (G) draw();
  }
  new ResizeObserver(fit).observe(boardEl);

  // ---------- what is on the board ----------
  /** Where every disc is drawn. Disc 0 is the striker, c + 1 a coin. */
  const D = { x: new Float64Array(20), y: new Float64Array(20), a: new Float64Array(20), on: new Uint8Array(20), lift: new Float64Array(20), size: new Float64Array(20).fill(1) };
  let view = 0, stroke = null, falls = [], bits = [], rings = [], texts = [], trail = [], flies = [], paper = [];
  let shake = 0, zoom = 0, focus = [37, 37], hintAt = 0, owner = 0;
  const striker = () => (G && G.human[owner] ? L.mine : L.theirs[owner]);
  function lay() {
    const g = G.g;
    for (let c = 0; c < E.COINS; c++) { D.on[c + 1] = g.in[c] < 0 ? 1 : 0; D.x[c + 1] = g.cx[c]; D.y[c + 1] = g.cy[c]; D.lift[c + 1] = 0; D.size[c + 1] = 1; }
  }
  /** A place on the board in canvas pixels, as seen from the chair the board is turned to. */
  let cos = 1, sin = 0;
  const at = (x, y) => { const dx = x - E.SIZE / 2, dy = y - E.SIZE / 2; return [(dx * cos - dy * sin + A.TOTAL / 2) * u, (dx * sin + dy * cos + A.TOTAL / 2) * u]; };
  const pan = (x, y) => (at(x, y)[0] / px - 0.5) * 1.5;

  function draw() {
    if (!L || !G) return;
    cos = Math.cos(view); sin = Math.sin(view);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, px, px);
    if (zoom > 0.001) { const [fx, fy] = at(...focus), z = 1 + zoom * 0.22; ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); }
    // while the board turns it draws back a little, so its corners stay in the picture
    const back = 1 / (Math.abs(cos) + Math.abs(sin));
    if (back < 0.999) { ctx.translate(px / 2, px / 2); ctx.scale(back, back); ctx.translate(-px / 2, -px / 2); }
    ctx.save();
    ctx.translate(px / 2, px / 2);
    ctx.rotate(view);
    ctx.drawImage(L.board, -px / 2, -px / 2, px, px);
    ctx.restore();
    // a lamp in the frame for every player
    for (const s of seats()) {
      const now = on && s === lit, [dx, dy] = E.turnOut(s, 0, 1), m = E.SIZE / 2 + A.FRAME * 0.5, [x, y] = at(37 + dx * m, 37 + dy * m), long = 17 * u, a = Math.atan2(dy * cos + dx * sin, dx * cos - dy * sin) + Math.PI / 2;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(a);
      ctx.globalAlpha = now ? 1 : 0.5;
      if (now) { ctx.shadowColor = paint(colour(s)); ctx.shadowBlur = 3.4 * u; }
      ctx.fillStyle = paint(colour(s));
      ctx.beginPath(); ctx.roundRect(-long / 2, -0.5 * u, long, u, 0.5 * u); ctx.fill();
      ctx.restore();
    }
    for (const t of trail) {
      const [x, y] = at(t.x, t.y);
      ctx.globalAlpha = t.k * 0.3;
      ctx.fillStyle = '#fffaf0';
      ctx.beginPath(); ctx.arc(x, y, E.STRIKER * u * (0.35 + t.k * 0.55), 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const f of falls) drawFall(f);
    ctx.globalAlpha = clamp((back - 0.75) / 0.25, 0, 1);
    ctx.drawImage(L.shade, 0, 0, px, px);
    ctx.globalAlpha = 1;
    if (aim) drawBase();
    for (let i = 19; i >= 1; i--) if (D.on[i] && !D.lift[i]) drawOne(i);
    if (aim) drawAim();
    if (D.on[0]) drawOne(0);
    for (let i = 1; i < 20; i++) if (D.on[i] && D.lift[i]) drawOne(i);
    for (const r of rings) {
      const [x, y] = at(r.x, r.y), k = r.t / r.span;
      ctx.globalAlpha = (1 - k) * r.alpha;
      ctx.strokeStyle = r.ink;
      ctx.lineWidth = r.w * (1 - k * 0.7) * u;
      ctx.beginPath(); ctx.arc(x, y, lerp(r.r0, r.r1, ease(k)) * u, 0, TAU); ctx.stroke();
    }
    for (const b of bits) {
      const [x, y] = at(b.x, b.y), k = 1 - b.t / b.span;
      ctx.globalAlpha = k * b.alpha;
      ctx.fillStyle = b.ink;
      ctx.beginPath(); ctx.arc(x, y, b.r * u * (b.dust ? 1.5 - k * 0.5 : k), 0, TAU); ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const t of texts) {
      let [x, y] = at(t.x, t.y);
      const k = t.t / t.span, grow = k < 0.12 ? ease(k / 0.12) * 1.15 : k < 0.2 ? lerp(1.15, 1, (k - 0.12) / 0.08) : 1, size = t.size * u * grow;
      ctx.font = `700 ${size}px Fredoka, system-ui, sans-serif`;
      const half = ctx.measureText(t.text).width / 2 + u;
      x = clamp(x, half, px - half);
      y = clamp(y - (3.4 + ease(k) * 4) * u, size, px - size);
      ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1;
      ctx.strokeStyle = 'rgba(30,12,4,.85)';
      ctx.lineWidth = size * 0.24;
      ctx.strokeText(t.text, x, y);
      ctx.fillStyle = t.ink;
      ctx.fillText(t.text, x, y);
    }
    ctx.globalAlpha = 1;
  }
  const inks = {};
  const paint = (c) => (inks[c] = inks[c] || getComputedStyle(document.documentElement).getPropertyValue(`--c${c}`).trim());
  const discOf = (i) => (i ? L.coin[E.kind(i - 1)] : striker());
  function drawOne(i) {
    const [x, y] = at(D.x[i], D.y[i]);
    A.drawDisc(ctx, discOf(i), i ? L.shCoin : L.shStriker, x, y, D.a[i] + view, D.lift[i], D.size[i]);
  }
  /** A disc going down a pocket: it slips off the edge, knocks about and sinks into the dark. */
  function drawFall(f) {
    const [hx, hy] = at(...f.hole), [x, y] = at(f.x, f.y), k = clamp(f.t / 0.42, 0, 1), d = discOf(f.i);
    ctx.save();
    ctx.beginPath(); ctx.arc(hx, hy, (E.POCKET + (1 - Math.min(1, k * 2.4)) * 1.6) * u, 0, TAU); ctx.clip();
    ctx.globalAlpha = 1 - clamp((k - 0.62) / 0.38, 0, 1);
    A.drawDisc(ctx, d, null, x, y, f.a + view, 0, 1 - k * 0.26);
    ctx.fillStyle = `rgba(8,3,0,${k * 0.72})`;
    ctx.beginPath(); ctx.arc(x, y, d.r * (1.04 - k * 0.26), 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------- one clock for everything that moves ----------
  let running = false, last = 0;
  function poke() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const list = tweens;
    tweens = [];
    for (const t of list) {
      t.t += dt * 1000;
      const k = Math.min(1, t.t / t.ms);
      t.fn(k);
      if (k < 1) tweens.push(t); else t.done();
    }
    if (stroke) advance(dt);
    const older = (a) => a.filter((p) => (p.t += dt) < p.span);
    bits = older(bits); rings = older(rings); texts = older(texts);
    for (const b of bits) { const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy *= k; b.x += b.vx * dt; b.y += b.vy * dt; }
    trail = trail.filter((t) => (t.k -= dt * 3.6) > 0);
    falls = falls.filter((f) => {
      f.t += dt;
      f.x += f.vx * dt; f.y += f.vy * dt;
      // the disc stays inside the hole
      const dx = f.x - f.hole[0], dy = f.y - f.hole[1], d = Math.hypot(dx, dy), room = E.POCKET - (f.i ? E.COIN : E.STRIKER) * 0.82, out = d - lerp(E.POCKET, room, Math.min(1, f.t / 0.14));
      if (out > 0) { const nx = dx / d, ny = dy / d, vn = f.vx * nx + f.vy * ny; f.x -= nx * out; f.y -= ny * out; if (vn > 0) { f.vx -= nx * vn * 1.5; f.vy -= ny * vn * 1.5; } }
      const k = Math.exp(-5 * dt); f.vx *= k; f.vy *= k; f.a += f.s * dt;
      if (f.t < 0.44) return true;
      if (f.then) f.then();
      return false;
    });
    shake *= Math.exp(-9 * dt);
    const sx = shake > 0.15 ? (Math.random() - 0.5) * shake : 0, sy = shake > 0.15 ? (Math.random() - 0.5) * shake : 0;
    boardEl.style.transform = sx || sy ? `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px)` : '';
    hintAt += dt;
    draw();
    drawPaper(dt);
    if (tweens.length || stroke || bits.length || rings.length || texts.length || trail.length || falls.length || flies.length || paper.length || asking || shake > 0.15) requestAnimationFrame(tick);
    else { running = false; boardEl.style.transform = ''; }
  }

  // ---------- effects ----------
  function spark(x, y, n, v, ink, { dust = false, r = 0.3, span = 0.4, alpha = 1 } = {}) {
    if (motion.matches) return;
    for (let i = 0; i < n && bits.length < 220; i++) {
      const a = Math.random() * TAU, s = v * (0.25 + Math.random() * 0.75);
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: r * (0.5 + Math.random() * 0.8), ink, dust, alpha, drag: dust ? 5 : 6.5, t: 0, span: span * (0.6 + Math.random() * 0.7) });
    }
  }
  const ringAt = (x, y, r0, r1, ink, w = 0.5, span = 0.45, alpha = 0.9) => { if (!motion.matches) rings.push({ x, y, r0, r1, ink, w, span, alpha, t: 0 }); };
  const word = (text, x, y, ink = '#ffe27a', size = 5, span = 1.25) => { texts.push({ text, x, y, ink, size, span, t: 0 }); poke(); };

  // coins flying to their card, and confetti, over the whole page
  const fx = $('fx'), pen = fx.getContext('2d');
  let inked = false;
  function fly(c, hole, to, then) {
    const el = $('seat' + to), target = el && (c === 0 ? el.querySelector('.q') : G.g.mode === 'points' ? el.querySelector('.tray b') : el.querySelectorAll('.slots i')[clamp(shown.in[E.kind(c)], 0, 8)]);
    if (!target || motion.matches) { then(); return; }
    const b = boardEl.getBoundingClientRect(), [x, y] = at(...hole), r = target.getBoundingClientRect();
    flies.push({ c, x0: b.left + x / dpr, y0: b.top + y / dpr, x1: r.left + r.width / 2, y1: r.top + r.height / 2, t: 0, then, r: E.COIN * u / dpr, r1: clamp(r.height / 2, 5, 14) });
    poke();
  }
  function confetti() {
    if (motion.matches) return;
    const ink = [0, 1, 2, 3].map(paint).concat('#ffd75e', '#fff3c4');
    for (let i = 0; i < 160; i++) paper.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.9, vx: (Math.random() - 0.5) * 70, vy: 170 + Math.random() * 190, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, ink: ink[i % 6], disc: i % 3 === 0, s: 4 + Math.random() * 5, flip: Math.random() * 6, t: 0 });
    poke();
  }
  function drawPaper(dt) {
    if (!flies.length && !paper.length) { if (inked) { inked = false; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, fx.width, fx.height); } return; }
    const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
    inked = true;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    paper = paper.filter((p) => (p.t += dt) < 5 && p.y < innerHeight + 30);
    for (const p of paper) {
      p.x += (p.vx + Math.sin(p.t * 3 + p.flip) * 30) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      const f = Math.cos(p.flip + p.t * 6), co = Math.cos(p.r) * d, si = Math.sin(p.r) * d;
      pen.setTransform(co, si, -si * f, co * f, p.x * d, p.y * d);
      pen.fillStyle = p.ink;
      pen.beginPath();
      if (p.disc) pen.arc(0, 0, p.s * 0.8, 0, TAU); else pen.rect(-p.s / 2, -p.s * 0.9, p.s, p.s * 1.8);
      pen.fill();
    }
    flies = flies.filter((f) => {
      f.t += dt / (save.fast ? 0.32 : 0.46);
      const k = Math.min(1, f.t), e = swing(k), x = lerp(f.x0, f.x1, e), y = lerp(f.y0, f.y1, e) - Math.sin(k * Math.PI) * 46, r = lerp(f.r * 0.8, f.r1, e) * (1 + Math.sin(k * Math.PI) * 0.5), di = L.coin[E.kind(f.c)];
      pen.setTransform(d, 0, 0, d, 0, 0);
      const s = r / di.r;
      pen.save(); pen.translate(x, y); pen.scale(s, s); A.drawDisc(pen, di, null, 0, 0, k * 9); pen.restore();
      if (k < 1) return true;
      f.then();
      return false;
    });
  }

  // ---------- showing a stroke ----------
  const GOOD = ['', '', 'Double!', 'Triple!', 'Four!', 'Five!', 'Six!', 'Seven!', 'Eight!', 'Clean sweep!'];
  /** Plays a stroke that the engine has worked out, and resolves when everything lies still and has reached its card. */
  function show(r, seat) {
    const w = r.start, g = G.g;
    w.log = [];
    for (let i = 0; i < 20; i++) { w.a[i] = D.a[i]; D.on[i] = w.on[i]; }
    // the moments worth slowing down for: the queen, and the coin that wins
    const slow = [];
    if (!motion.matches) r.out.fell.forEach((i, k) => { if (i === 1 || (r.out.over && k === r.out.fell.length - 1 && i)) slow.push(r.when[k]); });
    return hold((done) => {
      stroke = { w, seat, lag: 0, dt: 1, slow, out: r.out, run: r.before.run, made: 0, px: w.x.slice(), py: w.y.slice(), busy: 0, rest: false, done, first: true, mine: g.mode === 'points' ? 0 : kindOf(seat), human: G.human[seat] };
      poke();
    });
  }
  function advance(dt) {
    const s = stroke, w = s.w;
    const next = s.slow.find((t) => w.t < t + 0.04), near = !s.rest && next !== undefined && w.t > next - 0.3;
    zoom = lerp(zoom, near ? 1 : 0, 1 - Math.exp(-(near ? 9 : 5) * dt));
    if (near) { const i = s.out.fell[s.out.fell.indexOf(1)] ?? s.out.fell[s.out.fell.length - 1], to = E.POCKETS.reduce((a, b) => (Math.hypot(a[0] - D.x[i], a[1] - D.y[i]) < Math.hypot(b[0] - D.x[i], b[1] - D.y[i]) ? a : b)); focus = zoom < 0.2 ? to : focus; }
    if (!s.rest) {
      s.lag += dt * (near ? 0.27 : save.fast && !s.human ? 1.7 : 1);
      for (let k = 0; s.lag > 0 && k < 3000; k++) {
        s.px.set(w.x); s.py.set(w.y);
        const d = E.step(w);
        if (!d) { s.rest = true; break; }
        s.dt = d;
        s.lag -= d;
        for (const e of w.log) hear(s, e);
        w.log.length = 0;
      }
      const back = s.rest ? 0 : clamp(-s.lag / s.dt, 0, 1);
      let speed = 0;
      for (let i = 0; i < 20; i++) {
        D.on[i] = w.on[i];
        D.a[i] = w.a[i];
        D.x[i] = lerp(w.x[i], s.px[i], back); D.y[i] = lerp(w.y[i], s.py[i], back);
        if (w.on[i]) speed += Math.hypot(w.vx[i], w.vy[i]);
      }
      S.slide(s.rest ? 0 : speed);
      const v = Math.hypot(w.vx[0], w.vy[0]);
      if (w.on[0] && v > 110 && !motion.matches) trail.push({ x: D.x[0], y: D.y[0], k: clamp(v / 520, 0.15, 1) });
    }
    if (s.rest && !s.busy && !falls.length && zoom < 0.05) { zoom = 0; stroke = null; s.done(); }
  }
  /** One event of the stroke: what it sounds and looks like. */
  function hear(s, e) {
    const side = pan(e.x, e.y), seat = s.seat;
    if (e.type === 'hit') {
      const heavy = e.i === 0;
      S.hit(e.v, side, heavy);
      if (e.v > 70) {
        spark(e.x, e.y, Math.min(7, Math.ceil(e.v / 70)), 18 + e.v * 0.16, heavy ? '#fff1bd' : '#fff', { r: 0.26, span: 0.3 });
        if (heavy) { ringAt(e.x, e.y, 0.6, 2.2 + e.v / 150, '#fff6d8', 0.4, 0.28, clamp(e.v / 320, 0.2, 0.85)); spark(e.x, e.y, Math.ceil(e.v / 60), 9 + e.v * 0.04, '#fffaf0', { dust: true, r: 0.8, span: 0.75, alpha: 0.2 }); }
      }
      if (heavy && s.first) { s.first = false; buzz(Math.round(clamp(e.v / 22, 5, 24))); }
      if (heavy && e.v > 230 && !motion.matches) shake = Math.max(shake, (e.v - 190) / 34 * Math.min(1, px / dpr / 520));
    } else if (e.type === 'frame') {
      S.frame(e.v, side);
      if (e.v > 110) spark(e.x, e.y, Math.ceil(e.v / 90), 10 + e.v * 0.05, '#fffaf0', { dust: true, r: 0.6, span: 0.5, alpha: 0.28 });
    } else fell(s, e, side, seat);
  }
  function fell(s, e, side, seat) {
    const g = G.g, i = e.i, c = i - 1, [hx, hy] = e.hole;
    S.fall(e.v, side);
    buzz(14);
    const stays = i > 0 && !s.out.back.includes(c), k = i ? E.kind(c) : -1, own = g.mode === 'points' || k === s.mine;
    if (i === 0) { word('Foul!', hx, hy, '#ff8d7c', 5.4); ringAt(hx, hy, 2, 7, '#ff6a52', 0.8, 0.6); S.play('foul'); mood(seat, 'hurt'); } else if (c === 0) {
      word('Queen!', hx, hy, '#ff9fb0', 6, 1.5); ringAt(hx, hy, 2, 10, '#ff6f87', 0.9, 0.7); ringAt(hx, hy, 2, 7, '#ffd9a0', 0.6, 0.5);
      spark(hx, hy, 26, 48, '#ffd75e', { r: 0.42, span: 0.7 }); S.play('queen'); mood(seat, 'glad');
    } else if (own) {
      s.made++;
      const n = s.run + s.made;
      word(GOOD[Math.min(n, 9)] || (g.mode === 'points' ? `+${E.VALUE[k]}` : 'In!'), hx, hy, '#ffe27a', 4.4 + Math.min(n, 5) * 0.4);
      ringAt(hx, hy, 2, 6 + Math.min(n, 5) * 0.8, '#ffd75e', 0.7, 0.55);
      spark(hx, hy, 12 + n * 4, 40, '#ffd75e', { r: 0.36, span: 0.6 });
      S.play('good', n);
      mood(seat, 'glad');
    } else { word('Theirs', hx, hy, '#e9ddd2', 4); ringAt(hx, hy, 2, 5, '#cbbcae', 0.5, 0.45); }
    if (stays) s.busy++;
    const to = own || c === 0 ? seat : seats()[(seats().indexOf(seat) + 1) % seats().length];
    falls.push({ i, x: e.x, y: e.y, vx: e.vx * 0.35, vy: e.vy * 0.35, hole: e.hole, a: D.a[i], s: (Math.random() - 0.5) * 14, t: 0, then: stays ? () => fly(c, e.hole, to, () => {
      if (c === 0) { shown.queen = E.sideOf(g, seat); shown.pend = !s.out.queen || s.out.queen === 'taken'; } else if (g.mode === 'points') shown.score[to] += E.VALUE[k]; else shown.in[k]++;
      drawTrays();
      const tray = $('tray' + to);
      if (tray && !motion.matches) { tray.classList.remove('bump'); void tray.offsetWidth; tray.classList.add('bump'); }
      S.play('tray', s.made);
      s.busy--;
    }) : null });
  }

  // ---------- aiming ----------
  let asking = null, aim = null, grab = null, guide = null, guided = '', byKey = false, notch = 0;
  const thinking = () => { const k = `${aim.x.toFixed(3)},${aim.a.toFixed(5)}`; if (k !== guided) { guided = k; guide = E.aim(G.g, { x: aim.x, a: aim.a, p: 0.5 }); } return guide; };
  function setX(x) {
    const before = aim.x;
    aim.x = E.seatX(G.g, G.g.turn, x);
    [D.x[0], D.y[0]] = E.toBoard(G.g.turn, aim.x, E.SIZE - E.BASE);
    D.a[0] += (aim.x - before) / E.STRIKER * 0.5;
    if (Math.floor(before / 2.4) !== Math.floor(aim.x / 2.4)) S.play('place');
    if (document.activeElement !== place || grab) place.value = aim.x;
    poke();
  }
  /** The base line lights up while a player puts the striker down. */
  function drawBase() {
    if (!asking || aim.p > 0 || aim.keys) return;
    const [x0, y0] = at(...E.toBoard(G.g.turn, E.X0, E.SIZE - E.BASE)), [x1, y1] = at(...E.toBoard(G.g.turn, E.X1, E.SIZE - E.BASE)), k = motion.matches ? 0.5 : 0.5 + 0.5 * Math.sin(hintAt * 3.4);
    ctx.strokeStyle = `rgba(255,244,200,${0.14 + k * 0.16})`;
    ctx.lineWidth = E.COIN * 2 * u;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  }
  const heat = (p) => `hsl(${lerp(52, 2, clamp(p * 1.05, 0, 1))} 96% ${lerp(58, 52, p)}%)`;
  function drawAim() {
    const p = aim.p, [sx, sy] = at(D.x[0], D.y[0]), R = E.STRIKER * u;
    if (asking && !p && !aim.keys) {
      const k = motion.matches ? 0.5 : 0.5 + 0.5 * Math.sin(hintAt * 3.4);
      ctx.strokeStyle = `rgba(255,255,255,${0.5 + k * 0.4})`;
      ctx.lineWidth = 0.35 * u;
      ctx.beginPath(); ctx.arc(sx, sy, R * (1.3 + k * 0.16), 0, TAU); ctx.stroke();
      if (!save.seen) drawHand(sx, sy);
      return;
    }
    if (!p && !aim.keys) return;
    const G1 = thinking(), dot = () => { ctx.setLineDash([1.1 * u, 1.1 * u]); ctx.lineDashOffset = motion.matches ? 0 : -hintAt * 9 * u; };
    const line = (pts, width, ink) => { ctx.lineWidth = width * u; ctx.strokeStyle = ink; ctx.beginPath(); pts.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke(); };
    ctx.lineCap = 'round';
    const pts = G1.path.map(([x, y]) => at(x, y));
    line(pts, 0.75, 'rgba(40,16,4,.28)');
    dot();
    line(pts, 0.36, '#fff');
    ctx.setLineDash([]);
    const h = G1.hit;
    if (h) {
      const g = G.g, k = E.kind(h.coin), bad = g.mode === 'classic' && k && k !== kindOf(g.turn), ink = bad ? '#ff7a66' : '#ffe27a', [gx, gy] = at(h.x, h.y), [cx, cy] = at(h.coinX, h.coinY);
      ctx.lineWidth = 0.3 * u; ctx.strokeStyle = '#fff';
      ctx.beginPath(); ctx.arc(gx, gy, R, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill();
      ctx.lineWidth = 0.4 * u; ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.arc(cx, cy, E.COIN * u * 1.16, 0, TAU); ctx.stroke();
      const way = ([dx, dy], from, len) => { const [ax, ay] = at(h[from] + dx * E.COIN * 1.2, h[from === 'x' ? 'y' : 'coinY'] + dy * E.COIN * 1.2), [bx, by] = at(h[from] + dx * len, h[from === 'x' ? 'y' : 'coinY'] + dy * len); return [[ax, ay], [bx, by]]; };
      const to = way(h.to, 'coinX', 14);
      line(to, 0.8, 'rgba(40,16,4,.3)');
      line(to, 0.42, ink);
      const a = Math.atan2(to[1][1] - to[0][1], to[1][0] - to[0][0]);
      ctx.fillStyle = ink;
      ctx.save(); ctx.translate(...to[1]); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(1.5 * u, 0); ctx.lineTo(-0.5 * u, -0.95 * u); ctx.lineTo(-0.5 * u, 0.95 * u); ctx.closePath(); ctx.fill(); ctx.restore();
      if (h.on[2] > 30) line(way(h.on, 'x', 5.5).map((q, i) => (i ? q : [gx, gy])), 0.26, 'rgba(255,255,255,.7)');
    }
    // the pull: an arrow behind the striker that grows and heats up
    if (p) {
      const seat = G.g.turn, [dx, dy] = E.turnOut(seat, Math.sin(aim.a), -Math.cos(aim.a)), [ux, uy] = [dx * cos - dy * sin, dx * sin + dy * cos], a = Math.atan2(-uy, -ux), len = (2.8 + p * 11) * u, ink = heat(p);
      ctx.save();
      ctx.translate(sx, sy); ctx.rotate(a);
      const f = ctx.createLinearGradient(R, 0, R + len, 0);
      f.addColorStop(0, 'hsla(52,96%,62%,.2)'); f.addColorStop(1, ink);
      ctx.fillStyle = f;
      ctx.strokeStyle = 'rgba(40,12,0,.45)';
      ctx.lineWidth = 0.2 * u;
      const wide = (0.7 + p * 0.95) * u;
      ctx.beginPath(); ctx.moveTo(R * 1.1, -0.25 * u); ctx.lineTo(len, -wide); ctx.arc(len, 0, wide, -Math.PI / 2, Math.PI / 2); ctx.lineTo(R * 1.1, 0.25 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.lineWidth = 0.75 * u;
      ctx.strokeStyle = 'rgba(40,12,0,.4)';
      ctx.beginPath(); ctx.arc(sx, sy, R * 1.36, 0, TAU); ctx.stroke();
      ctx.lineWidth = 0.6 * u;
      ctx.strokeStyle = ink;
      ctx.beginPath(); ctx.arc(sx, sy, R * 1.36, -Math.PI / 2, -Math.PI / 2 + TAU * p); ctx.stroke();
    }
  }
  /** Before the very first stroke a finger shows how: press, pull back, let go. */
  function drawHand(sx, sy) {
    const t = (hintAt % 2.2) / 2.2, pull = t < 0.2 ? 0 : t < 0.65 ? swing((t - 0.2) / 0.45) : 1, gone = t < 0.1 ? t * 10 : t > 0.75 ? Math.max(0, 1 - (t - 0.75) * 7) : 1, x = sx + pull * 1.6 * u, y = sy + pull * 10.5 * u;
    ctx.save();
    ctx.globalAlpha = gone;
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 0.5 * u;
    ctx.setLineDash([u, u]);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(x, y); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.arc(x, y, 3.1 * u, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(x, y, 1.8 * u, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const askShot = (s) => hold((done) => {
    aim = { x: aim.x, a: 0, p: 0, keys: false };
    guided = '';
    boardEl.classList.add('mine');
    place.disabled = false;
    place.value = aim.x;
    asking = (shot) => { stopAsking(); done(shot); };
    if (byKey) keysOn(s);
    poke();
  });
  function stopAsking() {
    asking = null;
    grab = null;
    place.disabled = true;
    boardEl.classList.remove('mine');
  }
  /** Where on the board, seen from the player's chair, a pointer is. */
  const spotOf = (e) => { const b = boardEl.getBoundingClientRect(), k = A.TOTAL / b.width; return [(e.clientX - b.left) * k - A.FRAME, (e.clientY - b.top) * k - A.FRAME]; };
  const FULL = () => clamp(boardEl.clientWidth * 0.34, 105, 210);
  boardEl.addEventListener('pointerdown', (e) => {
    if (!asking || e.button > 0 || grab) return;
    byKey = false;
    aim.keys = false;
    const [x, y] = spotOf(e), near = Math.hypot(x - aim.x, y - (E.SIZE - E.BASE)) < 5;
    try { boardEl.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    grab = { id: e.pointerId, cx: e.clientX, cy: e.clientY, near, line: Math.abs(y - (E.SIZE - E.BASE)) < 3.6, off: near ? aim.x - x : 0, what: null, past: [] };
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!asking) return;
    if (!grab) { const [x, y] = spotOf(e); boardEl.style.cursor = Math.hypot(x - aim.x, y - (E.SIZE - E.BASE)) < 4 ? 'grab' : ''; return; }
    if (e.pointerId !== grab.id) return;
    const dx = e.clientX - grab.cx, dy = e.clientY - grab.cy, d = Math.hypot(dx, dy);
    // sideways along the base line moves the striker, anything else pulls it back
    if (!grab.what && d > 7) grab.what = (grab.near || grab.line) && Math.abs(dy) < Math.abs(dx) * 0.55 ? 'slide' : 'pull';
    if (grab.what === 'slide') setX(spotOf(e)[0] + grab.off);
    if (grab.what !== 'pull') return;
    const p = dy > d * 0.1 ? clamp((d - 12) / (FULL() - 12), 0, 1) : 0;
    aim.p = p;
    if (p) aim.a = clamp(Math.atan2(-dx, dy), -E.MAX_ANGLE, E.MAX_ANGLE);
    grab.past.push([e.timeStamp, aim.a, p]);
    const n = Math.floor(p * 10);
    if (n !== notch) { notch = n; S.play('notch', n); buzz(3); }
    poke();
  });
  boardEl.addEventListener('pointerup', (e) => {
    if (!grab || e.pointerId !== grab.id) return;
    const g = grab;
    grab = null;
    if (!asking) return;
    if (!g.what && g.line) { setX(spotOf(e)[0]); return; }
    if (g.what !== 'pull') return;
    if (aim.p < 0.03) { aim.p = 0; poke(); return; }
    // a finger slips a little as it lifts: use the aim from a moment before
    const steady = g.past.filter((q) => q[0] <= e.timeStamp - 35).pop();
    if (steady && Math.abs(steady[2] - aim.p) < 0.12 && Math.abs(steady[1] - aim.a) < 0.06 && steady[2] > 0.03) [, aim.a, aim.p] = steady;
    asking({ x: aim.x, a: aim.a, p: aim.p });
  });
  boardEl.addEventListener('pointercancel', () => { grab = null; if (asking) { aim.p = 0; poke(); } });
  place.addEventListener('input', () => { if (asking) { aim.p = 0; aim.keys = false; setX(+place.value); } });
  place.addEventListener('change', () => { if (asking) place.value = aim.x; });

  // the keyboard: A and D place the striker, the arrows turn and set the power, Enter or Space shoots
  function keysOn() { if (!aim.keys) { aim.keys = true; aim.p = aim.p || 0.5; poke(); } }
  boardEl.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || sheetOpen()) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, fine = e.shiftKey ? 0.2 : 1;
    const doing = { ArrowLeft: () => { aim.a -= 0.0175 * fine; }, ArrowRight: () => { aim.a += 0.0175 * fine; }, ArrowUp: () => { aim.p += 0.04 * fine; }, ArrowDown: () => { aim.p -= 0.04 * fine; }, a: () => setX(aim.x - 0.6 * fine), d: () => setX(aim.x + 0.6 * fine), ' ': 'go', Enter: 'go', Escape: 'stop' }[k];
    if (!doing) return;
    e.preventDefault();
    byKey = true;
    if (!asking || grab) return;
    if (doing === 'stop') { aim.keys = false; aim.p = 0; poke(); return; }
    if (!aim.keys) { keysOn(); return; }
    if (doing === 'go') { if (!e.repeat) asking({ x: aim.x, a: aim.a, p: aim.p }); return; }
    doing();
    aim.a = clamp(aim.a, -E.MAX_ANGLE, E.MAX_ANGLE);
    aim.p = clamp(aim.p, 0.05, 1);
    if (k === 'ArrowUp' || k === 'ArrowDown') S.play('notch', Math.floor(aim.p * 10));
    poke();
  });
  addEventListener('pointerdown', () => { byKey = false; }, true);
  addEventListener('keydown', () => { byKey = true; }, true);

  // ---------- a turn ----------
  let lit = -1;
  function showTurn(s) {
    const fresh = s !== lit;
    lit = s;
    for (const k of seats()) $('seat' + k).classList.toggle('now', k === s);
    boardEl.className = `board p${colour(s)}`;
    return fresh;
  }
  /** Turns the board to a person's chair when more than one person plays. */
  async function face(s) {
    if (solo() || !G.human[s]) return;
    const to = s * Math.PI / 2, from = view, way = ((to - from + Math.PI) % TAU + TAU) % TAU - Math.PI;
    if (Math.abs(way) > 0.01) {
      boardEl.classList.add('turning');
      await tween(700, (k) => { view = from + way * swing(k); });
      boardEl.classList.remove('turning');
    }
    view = to;
  }
  /** Lifts the striker from wherever it lies and puts it on a player's base line. */
  async function bring(s, x) {
    const g = G.g, [bx, by] = E.toBoard(s, x, E.SIZE - E.BASE), from = D.on[0] ? [D.x[0], D.y[0]] : E.toBoard(s, x, E.SIZE + 2);
    owner = s;
    D.on[0] = 1;
    aim = { x, a: 0, p: 0, keys: false };
    await tween(330, (k) => { const e = swing(k); D.x[0] = lerp(from[0], bx, e); D.y[0] = lerp(from[1], by, e); D.lift[0] = Math.sin(k * Math.PI) * 0.9; });
    D.lift[0] = 0;
    if (g === G.g) S.play('place');
  }
  function botSkill(s) { return G.level === 'adaptive' ? E.adapt(G.g, s, G.human, save.skill, G.form) : E.skillOf(G.level); }
  /** A bot thinks a few milliseconds in every frame, so nothing stutters. */
  async function ponder(s) {
    const it = E.plan(G.g, botSkill(s), Math.random);
    for (;;) {
      const t = performance.now();
      while (performance.now() - t < 6) { const r = it.next(); if (r.done) return r.value; }
      await hold((done) => setTimeout(done, 0));
    }
  }
  async function turn() {
    const g = G.g, s = g.turn, human = G.human[s], fresh = showTurn(s), again = !fresh;
    await face(s);
    const x = E.seatX(g, s, human ? G.spot[s] ?? 37 : D.on[0] && owner === s && G.spot[s] ? G.spot[s] : 37);
    await bring(s, x);
    let shot;
    if (human) {
      if (fresh) S.play('turn');
      const cover = g.pend ? 'Cover the queen: pocket another coin' : null;
      status(cover ? (solo() ? cover : `${tag(s)}: cover the queen`) : again ? (solo() ? 'Go again!' : `${tag(s)}, go again`) : !save.seen ? 'Slide the striker, pull back, let go' : solo() ? (g.mode === 'classic' ? `Your turn: you play ${KINDS[kindOf(s)]}` : 'Your turn') : `${tag(s)}${g.mode === 'classic' ? `: you play ${KINDS[kindOf(s)]}` : ', your turn'}`);
      say(`${you(s) ? 'Your turn' : `${nameOf(s)}'s turn`}.${g.mode === 'classic' ? ` You play ${KINDS[kindOf(s)]}.` : ''} A and D move the striker, the arrow keys aim and set the power, Enter shoots.`);
      shot = await askShot(s);
      save.seen = true;
      G.spot[s] = shot.x;
    } else {
      status(g.pend ? `${tag(s)} has to cover the queen` : again ? `${tag(s)} goes again` : `${tag(s)} is aiming`);
      const [plan] = await Promise.all([ponder(s), wait(again ? 260 : 420)]);
      await calm();
      shot = plan;
      const x0 = aim.x;
      let said = 0;
      await tween(180 + Math.abs(shot.x - x0) * 11, (k) => { setXraw(s, lerp(x0, shot.x, swing(k))); const n = Math.floor(k * 4); if (n !== said && Math.abs(shot.x - x0) > 4) { said = n; S.play('place'); } });
      aim.a = shot.a;
      guided = '';
      await tween(460, (k) => { aim.p = Math.max(0.001, shot.p * ease(k)); aim.a = shot.a + Math.sin(k * 5) * 0.05 * (1 - k); });
      await wait(130);
      G.spot[s] = shot.x;
    }
    await strike(s, shot);
  }
  function setXraw(s, x) { aim.x = x; [D.x[0], D.y[0]] = E.toBoard(s, x, E.SIZE - E.BASE); }

  async function strike(s, shot) {
    const g = G.g, before = E.copy(g), human = G.human[s];
    // the striker springs forward out of the pull
    aim = null;
    const r = E.shoot(g, shot);
    r.before = before;
    keep(); // the stroke counts from here: leaving now doesn't take it back
    S.hit(90 + shot.p * 260, pan(D.x[0], D.y[0]), true);
    buzz(Math.round(6 + shot.p * 12));
    await show(r, s);
    await after(r, s, before, human);
  }
  async function after(r, s, before, human) {
    const g = G.g, out = r.out, made = out.gain > 0;
    if (human) {
      const n = save.count;
      n.coins += out.gain;
      if (out.queen === 'covered') n.queens++;
      n.run = Math.max(n.run, g.best[s]);
      if (before.strokes) G.form += ((made || out.queen === 'taken' ? 1 : out.foul ? -1 : -0.8) - G.form) * 0.22;
      unlocks();
    }
    const who = you(s) ? 'You' : nameOf(s), t = tag(s);
    // a near miss hurts in the nicest way
    if (human && !out.again && !out.foul) {
      for (let c = 0; c < E.COINS; c++) {
        if (g.in[c] >= 0 || out.back.includes(c) || (g.mode === 'classic' && c && E.kind(c) !== kindOf(s))) continue;
        if (E.nearPocket(g.cx[c], g.cy[c]) < E.POCKET + 1.5 && Math.hypot(g.cx[c] - before.cx[c], g.cy[c] - before.cy[c]) > 3) { word('So close!', g.cx[c], g.cy[c], '#fff', 4.6); S.play('near'); mood(s, 'hurt'); break; }
      }
    }
    let line = '';
    if (out.queen === 'covered') { line = `${t} covered the queen!`; S.play('covered'); if (!made || before.pend) word('Covered!', 37, 37, '#ffb3c0', 6.4, 1.5); } else if (out.early) line = 'The queen has to go before the last coin';
    else if (out.foul) line = `${t} pocketed the striker${g.mode === 'points' ? ': ten points off' : out.back.length ? `: ${out.back.length > 1 ? `${out.back.length} coins come` : 'a coin comes'} back` : ''}`;
    else if (out.queen === 'back') line = 'Not covered: the queen goes back';
    if (line) status(line);
    say(`${who} ${out.foul ? 'pocketed the striker' : made ? `pocketed ${out.gain} ${out.gain > 1 ? 'coins' : 'coin'}` : 'pocketed nothing'}.${out.queen === 'taken' ? ' The queen has to be covered now.' : out.queen === 'covered' ? ' The queen is covered.' : ''}`);
    if (out.back.length) {
      await wait(250);
      for (const c of out.back) {
        const i = c + 1;
        D.x[i] = g.cx[c]; D.y[i] = g.cy[c]; D.on[i] = 1;
        syncTrays();
        await tween(340, (k) => { D.lift[i] = (1 - k * k) * 2.2; D.size[i] = 1 + (1 - k * k) * 0.35; });
        D.lift[i] = 0; D.size[i] = 1;
        S.play('back');
        spark(D.x[i], D.y[i], 10, 22, '#fffaf0', { dust: true, r: 0.7, span: 0.5, alpha: 0.35 });
      }
    }
    lay();
    syncTrays();
    poke();
    await wait(line ? 900 : out.again ? 220 : 340);
  }
  async function loop() {
    while (going()) { await calm(); await turn(); }
    await finish();
  }

  // ---------- starting and ending ----------
  /** Which chairs are taken and by whom. In a game of two pairs, two people play together. */
  function table({ people: n, bots, level, mode }, start) {
    const size = n + bots, at2 = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] }[size], first = size === 4 ? [0, 2, 1, 3] : at2, human = [false, false, false, false];
    first.slice(0, n).forEach((s) => { human[s] = true; });
    return { g: E.fresh({ mode, seats: at2, start }), human, level, form: 0, spot: [null, null, null, null] };
  }
  function reset() {
    life++;
    tweens = []; falls = []; bits = []; rings = []; texts = []; trail = []; flies = []; paper = [];
    stroke = null; asking = null; grab = null; aim = null;
    shake = zoom = 0;
    lit = -1;
    place.disabled = true;
    S.slide(0);
    moods.forEach(clearTimeout);
    D.on.fill(0); D.a.fill(0);
    for (let i = 1; i < 20; i++) D.a[i] = Math.random() * TAU;
    view = solo() ? 0 : Math.max(0, G.human[G.g.turn] ? G.g.turn : G.human.indexOf(true)) * Math.PI / 2;
    lay();
    build();
    boardEl.className = 'board';
    poke();
  }
  const levelId = () => E.LEVELS.indexOf(G.level) + 1;
  const report = () => GS.level(solo() ? levelId() : 0);
  async function start() {
    if (!(save.next >= 0)) save.next = 0; // the person breaks in the first game
    G = table(save, save.next % (save.people + save.bots));
    on = true;
    reset();
    keep();
    report();
    const first = G.g.turn;
    status(`${tag(first)} ${you(first) ? 'break' : 'breaks'}${G.g.mode === 'classic' ? ' with white' : ''}`);
    // the coins drop into place
    if (!motion.matches) {
      for (let i = 1; i < 20; i++) D.on[i] = 0;
      const order = [1, 2, 11, 3, 12, 4, 13, 5, 14, 6, 15, 7, 16, 8, 17, 9, 18, 10, 19];
      await tween(760, (k) => {
        order.forEach((i, n) => {
          const q = clamp((k * 1.6 - n / 19) / 0.6, 0, 1);
          if (q > 0 && !D.on[i]) D.on[i] = 1;
          if (q >= 1 && D.lift[i]) S.hit(26 + Math.random() * 20, 0, false);
          D.lift[i] = (1 - q * q) * 1.8; D.size[i] = 1 + (1 - q) * 0.3;
        });
      });
      lay();
      poke();
    }
    await wait(350);
    loop();
  }
  function resume() {
    G = save.game;
    on = true;
    reset();
    report();
    loop();
  }
  const whole = (x) => x && E.valid(x.g) && E.LEVELS.includes(x.level) && Array.isArray(x.human) && x.human.length === 4 && x.human.some(Boolean) && x.human.every((h, s) => !h || x.g.seats.includes(s))
    && Number.isFinite(x.form) && Array.isArray(x.spot) && x.spot.length === 4;

  /** Has anything been earned just now? Marks it as new until the player looks. */
  function unlocks() {
    for (const k of A.STRIKERS) if (k.need && has(k) && !(save.owned || []).includes(k.id)) { save.owned = (save.owned || []).concat(k.id); save.fresh.push(k.id); }
    drawButtons();
  }
  async function finish() {
    const g = G.g, alone = solo(), me = G.human.indexOf(true), top = g.win, won = alone && top.includes(me), tied = g.mode === 'points' && top.length > 1, mine = E.sideOf(g, me);
    const rivals = seats().filter((s) => !top.includes(s)), lead = g.mode === 'points' ? g.points - Math.max(0, ...rivals.map((s) => g.score[s])) : E.left(g, 3 - kindOf(me));
    const feats = won && !tied ? [['Win the board', true], ['Cover the queen', g.queen === mine], g.mode === 'points' ? ['Win by 60 points', lead >= 60] : ['Leave them 4 coins', lead >= 4]] : [];
    const stars = feats.filter((f) => f[1]).length;
    on = false;
    for (const s of seats()) { $('seat' + s).classList.remove('now'); mood(s, top.includes(s) ? 'glad' : 'hurt', 0); }
    boardEl.className = 'board';
    lit = -1;
    let note = '';
    if (alone) {
      save.played++;
      const bots = seats().filter((s) => !G.human[s]), margin = E.progress(g, me) - Math.max(...bots.filter((s) => g.mode === 'points' || E.sideOf(g, s) !== mine).map((s) => E.progress(g, s)));
      if (won && !tied) {
        save.wins++;
        save.streak++;
        save.topStreak = Math.max(save.topStreak, save.streak);
        save.count.wins++;
        if (G.level === 'hard' || G.level === 'elite') save.count.hard++;
        if (G.level === 'elite') save.count.elite++;
        save.stars[levelId()] = Math.max(save.stars[levelId()] || 0, stars);
        GS.win(stars, { moves: g.shots[me] });
      } else { save.streak = 0; GS.fail('lost'); }
      if (G.level === 'adaptive') save.skill = E.learn(save.skill, won, margin);
      unlocks();
      if (won && save.streak > 1) note = `${save.streak} wins in a row${save.streak === save.topStreak && save.streak > 2 ? ', your best run yet' : ''}.`;
      else if (!won && g.mode === 'classic') { const n = E.left(g, kindOf(me)); note = n === 1 ? 'One coin short. So close.' : n <= 3 ? `Only ${n} coins short.` : ''; }
      if (G.level === 'adaptive') note += `${note ? ' ' : ''}Next board the bots play at ${near()}.`;
    }
    save.next = (Math.max(0, save.next) + 1) % 12;
    keep();
    const names = top.map((s) => nameOf(s)), both = names.join(' and ');
    const title = tied ? 'A tie!' : won ? (teams() ? `You and ${nameOf(top.find((s) => s !== me))} win!` : 'You win!') : `${both} win${names.length > 1 ? '' : 's'}${alone ? '' : '!'}`;
    status(title);
    say(title);
    if (won || (!alone && top.some((s) => G.human[s]))) { confetti(); S.play('win'); } else S.play('lose');
    await wait(won ? 1500 : 1100);
    await calm();
    const head = alone ? me : top[0], crown = top.includes(head), points = g.mode === 'points';
    const prize = A.STRIKERS.filter((k) => save.fresh.includes(k.id));
    $('overCard').innerHTML = `
      <div class="headline"><div class="champ ${crown ? 'glad' : 'hurt'}">${A.face(colour(head), !G.human[head])}${crown ? `<svg class="crown" viewBox="0 0 24 24">${CROWN}</svg>` : ''}</div>
      <h2 id="overTitle">${title}</h2>
      ${won && !tied ? `${starRow(stars, true)}<p class="feats">${feats.map(([f, ok]) => `<span class="${ok ? 'ok' : ''}">${f}</span>`).join('')}</p>` : ''}${note ? `<p class="note">${note}</p>` : ''}</div>
      <table class="table"><thead><tr><th>Player</th>${points ? '<th>Points</th>' : ''}<th>Coins</th><th>Best turn</th><th>Fouls</th></tr></thead><tbody>${E.standings(g).map((s) => `<tr class="p${colour(s)}${you(s) ? ' you' : ''}"><td>${A.face(colour(s), !G.human[s])}${nameOf(s)}</td>${points ? `<td>${g.score[s]}</td>` : ''}<td>${g.got[s]}</td><td>${g.best[s]}</td><td>${g.fouls[s]}</td></tr>`).join('')}</tbody></table>
      ${prize.length ? `<button class="prize" type="button" data-do="style"><img src="${A.picture(prize[0], 96).toDataURL()}" alt=""><span><b>New striker: ${prize[0].name}</b>${prize.length > 1 ? `and ${prize.length - 1} more` : 'Tap to use it'}</span></button>` : ''}
      <div class="row"><button class="plain" type="button" data-do="new">Change players</button><button class="go" type="button" data-do="again">Play again</button></div>`;
    open('overSheet');
    if (prize.length) setTimeout(() => $('overSheet').open && S.play('unlock'), 1100);
    for (let i = 0; i < stars; i++) setTimeout(() => $('overSheet').open && S.play('star', i), 400 + i * 220);
  }
  $('overCard').addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do;
    if (!what) return;
    S.play('click');
    if (what === 'again') { $('overSheet').close(); start(); } else if (what === 'style') {
      save.striker = save.fresh[0] || save.striker;
      if (L) paintStrikers();
      styles();
    } else setup();
  });

  // ---------- popups and buttons ----------
  function open(id) {
    for (const d of document.querySelectorAll('dialog[open]')) if (d.id !== id) d.close();
    if (!$(id).open) $(id).showModal();
    $(id).scrollTop = 0;
    $(id).querySelector('.go').focus({ preventScroll: true, focusVisible: byKey });
  }
  /** The fixed level nearest to the adaptive one, in words. */
  function near() {
    const s = save.skill, i = clamp(Math.round(s), 0, 3), name = LEVEL_NAMES[E.LEVELS[i]];
    return s < -0.3 ? 'a gentle Easy' : Math.abs(s - i) < 0.2 ? name : s > i ? `${name} and a bit` : `just under ${name}`;
  }
  const pick = {};
  function setup() {
    for (const k of ['people', 'bots', 'level', 'mode']) pick[k] = save[k];
    const busy = going();
    $('newTitle').textContent = busy ? 'New game' : 'Carrom';
    $('newNote').textContent = busy ? 'The game you are in will be lost.' : 'Flick the striker, pocket your coins, cover the queen.';
    $('bBack').hidden = !busy;
    drawSetup();
    open('newSheet');
  }
  function drawSetup() {
    pick.bots = clamp(pick.bots, pick.people === 1 ? 1 : 0, 4 - pick.people);
    const size = pick.people + pick.bots, three = size === 3, mode = three ? 'points' : pick.mode;
    const button = (key, v, html, more = '', sel = pick[key] === v) => `<button type="button" data-v="${v}" aria-pressed="${sel}"${more}>${html}</button>`;
    const row = (opt, html) => { const box = document.querySelector(`[data-opt="${opt}"]`), i = [...box.children].indexOf(document.activeElement); box.innerHTML = html; if (i >= 0) box.children[i].focus(); };
    row('people', [1, 2, 3, 4].map((n) => button('people', n, n)).join(''));
    row('bots', [0, 1, 2, 3].map((n) => button('bots', n, n, n + pick.people < 2 || n + pick.people > 4 ? ' disabled' : '')).join(''));
    row('level', E.LEVELS.map((l, i) => button('level', l, `${LEVEL_NAMES[l]}${starRow(save.stars[i + 1] || 0)}`, pick.bots ? '' : ' disabled')).join(''));
    row('mode', MODES.map(([k, n, m]) => button('mode', k, `${n}<small>${m}</small>`, three && k === 'classic' ? ' disabled' : '', mode === k)).join(''));
    const one = pick.people === 1, T = table({ ...pick, mode }, 0);
    $('crew').innerHTML = T.g.seats.map((s) => `<div class="p${colour(s)}">${A.face(colour(s), !T.human[s])}${T.human[s] ? (one ? 'You' : A.NAMES[colour(s)]) : A.BOTS[colour(s)]}</div>`).join('');
    const pairs = mode === 'classic' && size === 4 ? (one ? 'Two against two: your partner sits opposite.' : pick.people === 2 ? 'You two play together against the bots.' : 'Two against two: partners sit opposite.') : '';
    $('newHint').textContent = [pick.bots ? BLURB[pick.level] + (pick.level === 'adaptive' ? ` Now: ${near()}.` : '') : 'The board turns to whoever plays.', three ? 'Three players play for points.' : pairs].filter(Boolean).join(' ');
    // before the first game, the board behind already shows the choice
    if (!on) { G = T; reset(); status(''); }
  }
  for (const seg of document.querySelectorAll('.seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const k = seg.dataset.opt, v = b.dataset.v;
      pick[k] = k === 'level' || k === 'mode' ? v : +v;
      S.play('click');
      drawSetup();
    });
  }
  $('bPlay').onclick = () => { Object.assign(save, pick); S.play('click'); $('newSheet').close(); document.activeElement?.blur(); if (byKey) boardEl.focus(); start(); };
  $('bBack').onclick = () => $('newSheet').close();
  $('bNew').onclick = () => { S.play('click'); setup(); };
  $('bRules').onclick = () => { S.play('click'); open('rulesSheet'); };
  $('bGot').onclick = () => $('rulesSheet').close();

  // strikers and boards
  let cameFrom = null;
  function styles() {
    cameFrom = $('overSheet').open || (!on && $('overCard').childElementCount) ? 'overSheet' : null;
    drawStyles();
    open('styleSheet');
    save.fresh = [];
    store();
    drawButtons();
  }
  function drawStyles() {
    $('strikers').innerHTML = A.STRIKERS.map((k) => {
      const ok = has(k), n = k.need ? Math.min(save.count[k.need[0]], k.need[1]) : 0;
      return `<button type="button" data-striker="${k.id}" aria-pressed="${save.striker === k.id}"${ok ? '' : ' disabled'} class="${save.fresh.includes(k.id) ? 'fresh' : ''}"><img src="${A.picture(k, 112).toDataURL()}" alt=""><b>${k.name}</b><small>${ok ? (save.striker === k.id ? 'In use' : 'Yours') : `${k.need[2]}${k.need[1] > 1 ? `<span class="meter" style="--k:${n / k.need[1]}"></span>${n} of ${k.need[1]}` : ''}`}</small></button>`;
    }).join('');
    $('boards').innerHTML = A.BOARDS.map((b) => `<button type="button" data-board="${b.id}" aria-pressed="${save.board === b.id}"><img src="${boardPic(b)}" alt=""><b>${b.name}</b></button>`).join('');
  }
  const boardPics = {};
  const boardPic = (b) => (boardPics[b.id] = boardPics[b.id] || A.board(180, b).toDataURL());
  $('styleSheet').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.striker) { save.striker = b.dataset.striker; paintStrikers(); } else if (b.dataset.board) { save.board = b.dataset.board; paintLayers(); } else return;
    S.play('place');
    store();
    drawStyles();
    $('styleSheet').querySelector(`[data-${b.dataset.striker ? `striker="${save.striker}` : `board="${save.board}`}"]`).focus();
    poke();
  });
  $('bStyle').onclick = () => { S.play('click'); styles(); };
  $('bStyled').onclick = () => $('styleSheet').close();
  $('styleSheet').addEventListener('close', () => { if (on || sheetOpen()) return; if (cameFrom) open(cameFrom); else setup(); });

  // a click beside a popup closes it, where there is a game to go back to
  for (const id of ['newSheet', 'rulesSheet', 'styleSheet']) $(id).addEventListener('click', (e) => { if (e.target === $(id) && (on || id !== 'newSheet')) $(id).close(); });
  for (const id of ['newSheet', 'overSheet']) $(id).addEventListener('cancel', (e) => { if (!on) e.preventDefault(); });
  // Closing the rules with no game going on leads back to the start
  $('rulesSheet').addEventListener('close', () => { if (!on && !sheetOpen()) setup(); });

  const img = (...ks) => `<span class="coins">${ks.map((k) => `<img src="${coinPic(k)}" alt="">`).join('')}</span>`;
  const art = (inner) => `<svg viewBox="0 0 46 46" fill="none" stroke="var(--go)" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const RULES = [
    [art('<circle cx="23" cy="15" r="8" fill="var(--soft)"/><path d="M23 28v13M17 35.5l6 6 6-6"/>'), '<b>Slide the striker</b> along your base line, then <b>pull back and let go.</b> The further you pull, the harder it goes.'],
    [img(1, 2), '<b>Pocket all nine of your colour first.</b> Every coin you pocket gives you another go. One of theirs counts for them.'],
    [img(0), '<b>Cover the queen:</b> pocket one of yours with the same stroke or the next one, or the queen goes back. Nobody can finish until the queen is covered.'],
    [art('<circle cx="23" cy="23" r="15"/><path d="M17 17l12 12M29 17L17 29" stroke="#e0492f"/>'), '<b>Don’t pocket the striker.</b> You lose the turn, what you just pocketed comes back, and one more coin with it.'],
    [`<span class="pts">20<br>10<br>50</span>`, '<b>In a game for points</b> everyone takes any coin: white 20, black 10, the queen 50 once covered. The striker in a pocket costs 10.'],
    [`<svg viewBox="-11 -11 22 22" fill="var(--star)"><path d="${A.STAR}"/></svg>`, '<b>Three stars against bots:</b> win, cover the queen yourself, and win big.'],
  ];
  $('rules').innerHTML = RULES.map(([p, html]) => `<li><span class="pic">${p}</span><span>${html}</span></li>`).join('');

  function drawButtons() {
    $('bSound').setAttribute('aria-pressed', save.sound);
    $('bFast').setAttribute('aria-pressed', save.fast);
    $('bStyle').classList.toggle('fresh', save.fresh.length > 0);
  }
  $('bSound').onclick = () => { save.sound = !save.sound; S.set(save.sound); drawButtons(); store(); S.play('turn'); };
  $('bFast').onclick = () => { save.fast = !save.fast; drawButtons(); store(); S.play('click'); };
  S.set(save.sound);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));
  document.fonts?.load('700 20px Fredoka').catch(() => {});

  place.min = E.X0;
  place.max = E.X1;
  place.value = 37;
  place.disabled = true;
  fit();
  drawButtons();
  if (whole(save.game)) resume();
  else { save.game = null; setup(); }
})();
