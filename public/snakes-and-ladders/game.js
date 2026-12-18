/*
 * Snakes & Ladders: the boards, the drawing of snakes and ladders, the die, the tokens on their way and the flow of a
 * game for up to five players, people and bots. Saved in localStorage under KEY after every turn.
 */
(function () {
  'use strict';
  const S = window.SLSound;
  const GS = window.GS || { level() {}, win() {}, fail() {} };
  const KEY = 'snakes-and-ladders-v1';
  const $ = (id) => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  const COLOURS = [
    { name: 'Red', c: '#ee4157', d: '#a91a33' },
    { name: 'Blue', c: '#3a80f5', d: '#1b4bb0' },
    { name: 'Green', c: '#22b06a', d: '#0b7140' },
    { name: 'Yellow', c: '#f6b419', d: '#a36400' },
    { name: 'Purple', c: '#9a5cf0', d: '#5b2bb0' },
  ];
  const BOT_NAMES = ['Zippy', 'Momo', 'Pebble', 'Bolt'];
  const SNAKE_SKINS = [
    { body: '#6cc24a', dark: '#2f6e1f', spot: '#d8f5a2' },
    { body: '#f2a33a', dark: '#99560c', spot: '#ffe2a6' },
    { body: '#e5566b', dark: '#8c1f33', spot: '#ffc1cb' },
    { body: '#8a63d2', dark: '#4b2c8a', spot: '#ddd0ff' },
    { body: '#3fa6c9', dark: '#1d5f78', spot: '#c4ecff' },
  ];
  /**
   * The boards. ladders: foot -> top, snakes: head -> tail. No square is both the start of one and the start of another,
   * and nothing ends where something else starts, so one move makes at most one jump. par: the rolls for 3 and 2 stars.
   */
  const BOARDS = [
    {
      name: 'Meadow', level: 'Easy', blurb: 'Lots of ladders and small snakes. A gentle game.',
      a: '#fff6dc', b: '#dcefc4', num: '#76844f', bg: '#f4f1df',
      ladders: { 3: 22, 8: 30, 21: 42, 28: 76, 50: 67, 71: 92, 80: 99 },
      snakes: { 17: 7, 47: 26, 62: 43, 64: 60, 87: 66, 93: 85, 96: 88 },
      par: [21, 28],
    },
    {
      name: 'Jungle', level: 'Normal', blurb: 'Ladders and snakes of every length. The classic mix.',
      a: '#e7f7ef', b: '#bfe6d2', num: '#3f6e5c', bg: '#dff1e8',
      ladders: { 2: 38, 7: 14, 15: 26, 36: 44, 49: 53, 63: 81, 71: 89, 78: 98 },
      snakes: { 16: 6, 46: 25, 48: 30, 62: 40, 66: 45, 87: 57, 92: 70, 95: 74, 97: 77 },
      par: [33, 45],
    },
    {
      name: 'Volcano', level: 'Tricky', blurb: 'Few ladders, long snakes, and one at 99. Hold your nerve.',
      a: '#fdeadb', b: '#f5c8a6', num: '#8a4a2c', bg: '#f7dccb',
      ladders: { 5: 27, 12: 50, 33: 68, 41: 59, 60: 83, 76: 97 },
      snakes: { 25: 3, 31: 9, 44: 22, 52: 29, 69: 48, 74: 36, 85: 54, 91: 67, 94: 43, 99: 62 },
      par: [32, 50],
    },
  ];
  const STAR = (() => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.4 : 10;
      d += (i ? 'L' : 'M') + (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2);
    }
    return d + 'Z';
  })();
  const starRow = (n, cls, delay) => [0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.3 + i * 0.2}s"` : ''}><path d="${STAR}"/></svg>`).join('');

  // ---------- saved settings, stars and the game on the board ----------
  let save = { board: 1, people: 1, bots: 2, finish: 'exact', fast: false, sound: true, stars: {}, unlocked: 3, wins: 0, played: 0, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  save.unlocked = 3;
  if (!BOARDS[save.board]) save.board = 1;
  if (![1, 2, 3, 4].includes(save.people)) save.people = 1;
  if (![1, 2, 3, 4].includes(save.bots)) save.bots = 2;
  if (save.people + save.bots > 5) save.bots = 5 - save.people;
  if (!['exact', 'bounce'].includes(save.finish)) save.finish = 'exact';
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage full or off */ } };

  /** The game: { board, finish, solo, players: [{ name, col, bot, pos, rolls, sixes, ladders, snakes }], cur, over, winner }. */
  let G = null;
  if (save.game && validGame(save.game)) G = save.game; else save.game = null;
  function validGame(g) {
    return g && BOARDS[g.board] && Array.isArray(g.players) && g.players.length >= 2 && g.players.length <= 5 && !g.over &&
      g.players.every((p) => Number.isInteger(p.pos) && p.pos >= 0 && p.pos < 100 && COLOURS[p.col]) && g.players[g.cur];
  }
  const keep = () => { save.game = G && !G.over ? G : null; store(); };

  // Everything that waits belongs to one game: when a new one starts, the old one's waits never finish.
  let life = 0;
  const hold = (start) => { const mine = life; return new Promise((done) => start((v) => { if (mine === life) done(v); })); };
  const pace = () => (motion.matches ? 0.35 : save.fast ? 0.5 : 1);
  const wait = (ms) => hold((done) => setTimeout(done, ms * pace()));
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  const calm = async () => { while (sheetOpen() || document.hidden) await hold((done) => setTimeout(done, 150)); };
  const frames = (ms, fn) => hold((done) => {
    ms *= pace();
    if (ms <= 16) { fn(1); done(); return; }
    const t0 = performance.now();
    const tick = (now) => { const t = Math.min(1, (now - t0) / ms); fn(t); if (t < 1) requestAnimationFrame(tick); else done(); };
    requestAnimationFrame(tick);
  });

  // ---------- drawing the board ----------
  /** The centre of a square, in board units (the board is 1000 x 1000). Square 1 is bottom left; rows snake upwards. */
  function cellXY(n) {
    const r = Math.floor((n - 1) / 10), c0 = (n - 1) % 10, c = r % 2 ? 9 - c0 : c0;
    return [c * 100 + 50, (9 - r) * 100 + 50];
  }
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const f = (v) => Math.round(v * 10) / 10;

  /** The points along a snake's spine, from its head to its tail. */
  function snakePoints(head, tail, fine = 1) {
    const r = rng(head * 131 + tail * 7);
    const [x1, y1] = cellXY(head), [x2, y2] = cellXY(tail);
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    const waves = Math.max(1, Math.round(L / 260 + r() * 0.6));
    const amp = (20 + Math.min(34, L * 0.05)) * (r() < 0.5 ? -1 : 1);
    const N = Math.max(24, Math.round((L / 11) * fine));
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, off = Math.sin(t * Math.PI * 2 * waves) * amp * Math.pow(Math.sin(Math.PI * t), 0.5);
      pts.push([x1 + dx * t + nx * off, y1 + dy * t + ny * off]);
    }
    return pts;
  }
  const SNAKE_PATHS = new Map();
  const spine = (b, head) => {
    const k = b + ':' + head;
    if (!SNAKE_PATHS.has(k)) SNAKE_PATHS.set(k, snakePoints(head, BOARDS[b].snakes[head]));
    return SNAKE_PATHS.get(k);
  };

  function ladderMarkup(from, to) {
    const [x1, y1] = cellXY(from), [x2, y2] = cellXY(to);
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy * 21, ny = ux * 21;
    const ax = x1 - ux * 14, ay = y1 - uy * 14, bx = x2 + ux * 14, by = y2 + uy * 14;
    const rails = `M${f(ax + nx)} ${f(ay + ny)}L${f(bx + nx)} ${f(by + ny)}M${f(ax - nx)} ${f(ay - ny)}L${f(bx - nx)} ${f(by - ny)}`;
    const n = Math.max(2, Math.round((L + 28) / 40));
    let rungs = '';
    for (let k = 1; k < n; k++) {
      const t = k / n, cx = lerp(ax, bx, t), cy = lerp(ay, by, t);
      rungs += `M${f(cx + nx)} ${f(cy + ny)}L${f(cx - nx)} ${f(cy - ny)}`;
    }
    return `<g stroke-linecap="round"><path d="${rails}${rungs}" stroke="#000" stroke-opacity=".16" stroke-width="13" fill="none" transform="translate(6 9)"/>` +
      `<path d="${rungs}" stroke="#6b3f15" stroke-width="10" fill="none"/><path d="${rungs}" stroke="#d9a160" stroke-width="5.5" fill="none"/>` +
      `<path d="${rails}" stroke="#6b3f15" stroke-width="14" fill="none"/><path d="${rails}" stroke="#b87633" stroke-width="8.5" fill="none"/>` +
      `<path d="${rails}" stroke="#e0aa6a" stroke-width="2.5" fill="none" transform="translate(-1.5 -1.5)" opacity=".8"/></g>`;
  }

  function snakeMarkup(b, head, idx, fine) {
    const pts = fine === 1 ? spine(b, head) : snakePoints(head, BOARDS[b].snakes[head], fine);
    const skin = SNAKE_SKINS[idx % SNAKE_SKINS.length], N = pts.length - 1;
    const W = (t) => 32 * (1 - 0.78 * Math.pow(t, 1.3)) + 3;
    let shadow = 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L');
    let outline = '', body = '', spots = '';
    for (let i = 0; i < N; i++) {
      const t = i / N, [ax, ay] = pts[i], [bx, by] = pts[i + 1], d = `M${f(ax)} ${f(ay)}L${f(bx)} ${f(by)}`;
      outline += `<path d="${d}" stroke-width="${f(W(t) + 7)}"/>`;
      body += `<path d="${d}" stroke-width="${f(W(t))}"/>`;
    }
    const every = Math.max(2, Math.round(N / 14));
    for (let i = Math.round(N * 0.1); i < N * 0.93; i += every) spots += `<circle cx="${f(pts[i][0])}" cy="${f(pts[i][1])}" r="${f(W(i / N) * 0.2)}"/>`;
    const [hx, hy] = pts[0], [px, py] = pts[Math.min(2, N)];
    const ang = (Math.atan2(hy - py, hx - px) * 180) / Math.PI;
    const headG = `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${f(ang)})">` +
      `<path d="M30 0h15l6-6M45 0l6 6" stroke="#e2283e" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<ellipse cx="6" cy="0" rx="29" ry="23" fill="${skin.body}" stroke="${skin.dark}" stroke-width="4"/>` +
      `<ellipse cx="2" cy="0" rx="14" ry="9" fill="${skin.spot}" opacity=".55"/>` +
      `<circle cx="14" cy="-11" r="7.5" fill="#fff" stroke="${skin.dark}" stroke-width="2"/><circle cx="14" cy="11" r="7.5" fill="#fff" stroke="${skin.dark}" stroke-width="2"/>` +
      `<circle cx="17" cy="-10" r="3.8" fill="#1d1d24"/><circle cx="17" cy="10" r="3.8" fill="#1d1d24"/>` +
      `<circle cx="30" cy="-5" r="1.6" fill="${skin.dark}"/><circle cx="30" cy="5" r="1.6" fill="${skin.dark}"/></g>`;
    return {
      body: `<g fill="none" stroke-linecap="round"><path d="${shadow}" stroke="#000" stroke-opacity=".16" stroke-width="26" transform="translate(6 9)"/>` +
        `<g stroke="${skin.dark}">${outline}</g><g stroke="${skin.body}">${body}</g></g><g fill="${skin.spot}">${spots}</g>`,
      head: headG,
    };
  }

  /** A whole board as SVG markup: squares, ladders and snakes. */
  function boardMarkup(bi, { numbers = true, fine = 1 } = {}) {
    const B = BOARDS[bi];
    let cells = `<rect width="1000" height="1000" fill="${B.bg}"/>`;
    for (let n = 1; n <= 100; n++) {
      const [x, y] = cellXY(n);
      const fill = n === 100 ? '#ffd65a' : n === 1 ? '#ffffff' : ((x + y - 100) / 100) % 2 ? B.a : B.b;
      cells += `<rect x="${x - 50}" y="${y - 50}" width="100" height="100" fill="${fill}"/>`;
      if (numbers) cells += `<text class="num" x="${x - 42}" y="${y - 26}" fill="${n === 100 ? '#8a5a00' : B.num}">${n}</text>`;
    }
    const [tx, ty] = cellXY(100);
    cells += `<path d="${STAR}" transform="translate(${tx} ${ty + 8}) scale(3)" fill="#fff6c9" stroke="#c78a00" stroke-width=".7"/>`;
    if (numbers) { const [sx, sy] = cellXY(1); cells += `<text class="num" x="${sx}" y="${sy + 24}" text-anchor="middle" font-size="19" fill="${B.num}">START</text>`; }
    let ladders = '';
    for (const [a, z] of Object.entries(B.ladders)) ladders += ladderMarkup(+a, z);
    let bodies = '', heads = '';
    Object.keys(B.snakes).map(Number).sort((a, z) => (B.snakes[z] - z) - (B.snakes[a] - a)).forEach((h, i) => {
      const s = snakeMarkup(bi, h, i + bi * 2, fine);
      bodies += s.body;
      heads += s.head;
    });
    return { cells, ladders, snakes: bodies + heads };
  }
  function drawBoard(bi) {
    const m = boardMarkup(bi);
    $('cells').innerHTML = m.cells;
    $('ladders').innerHTML = m.ladders;
    $('snakes').innerHTML = m.snakes;
  }
  const miniBoard = (bi) => { const m = boardMarkup(bi, { numbers: false, fine: 0.45 }); return `<svg viewBox="0 0 1000 1000">${m.cells}${m.ladders}${m.snakes}</svg>`; };

  // ---------- tokens ----------
  const SVGNS = 'http://www.w3.org/2000/svg';
  const OFFS = { 1: [[0, 0]], 2: [[-21, 0], [21, 0]], 3: [[-21, 13], [21, 13], [0, -19]], 4: [[-21, -21], [21, -21], [-21, 21], [21, 21]], 5: [[-23, -23], [23, -23], [-23, 23], [23, 23], [0, 0]] };
  const SCALE = { 1: 1, 2: 0.8, 3: 0.78, 4: 0.7, 5: 0.66 };
  let toks = [];
  const letter = (p) => (p.name === 'You' ? '★' : p.bot ? p.name[0] : p.name.replace('Player ', ''));
  function makeTokens() {
    const layer = $('tokens');
    layer.replaceChildren();
    toks = G.players.map((p) => {
      const g = document.createElementNS(SVGNS, 'g'), C = COLOURS[p.col];
      g.setAttribute('class', 'tok');
      g.innerHTML = `<circle class="ring" r="38" fill="none" stroke="${C.c}" stroke-width="6"/>` +
        `<ellipse cx="3" cy="10" rx="27" ry="14" fill="#000" opacity=".22"/>` +
        `<circle r="29" fill="#fff"/><circle r="24" fill="${C.c}" stroke="${C.d}" stroke-width="3"/>` +
        `<ellipse cx="-8" cy="-10" rx="9" ry="5.5" fill="#fff" opacity=".45"/>` +
        `<text y="9" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${letter(p) === '★' ? 26 : 25}" fill="#fff">${letter(p)}</text>`;
      layer.appendChild(g);
      return { g, x: -80, y: 950, s: 1 };
    });
  }
  function put(i, x, y, s = 1) {
    const t = toks[i];
    t.x = x; t.y = y; t.s = s;
    t.g.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})`);
  }
  /** Where every token should stand: alone in the middle of its square, or sharing it in a small cluster. */
  function spots() {
    const at = {}, out = [];
    G.players.forEach((p, i) => { if (p.pos > 0) (at[p.pos] = at[p.pos] || []).push(i); });
    G.players.forEach((p, i) => {
      if (p.pos === 0) { out[i] = [-80, 950, 1]; return; }
      const here = at[p.pos], k = here.length, j = here.indexOf(i), [x, y] = cellXY(p.pos);
      out[i] = [x + OFFS[k][j][0], y + OFFS[k][j][1], SCALE[k]];
    });
    return out;
  }
  async function settle(animate = true) {
    const to = spots(), from = toks.map((t) => [t.x, t.y, t.s]);
    G.players.forEach((p, i) => toks[i].g.classList.toggle('ghost', p.pos === 0));
    if (!animate) { to.forEach((v, i) => put(i, ...v)); return; }
    await frames(200, (t) => { const e = ease(t); to.forEach((v, i) => put(i, lerp(from[i][0], v[0], e), lerp(from[i][1], v[1], e), lerp(from[i][2], v[2], e))); });
  }
  function markTurn() {
    toks.forEach((t, i) => t.g.classList.toggle('now', i === G.cur && !G.over));
    const mine = toks[G.cur];
    if (mine && !G.over) mine.g.parentNode.appendChild(mine.g);
  }

  // ---------- players, status and popups ----------
  const tag = (p) => `<b style="--c:${COLOURS[p.col].c}">${p.name}</b>`;
  function status(html, plain) {
    const s = document.createElement('span');
    s.innerHTML = html;
    $('status').replaceChildren(s);
    if (plain) $('say').textContent = plain;
  }
  function renderPlayers() {
    $('players').innerHTML = G.players.map((p, i) => {
      const C = COLOURS[p.col];
      return `<div class="chip${i === G.cur && !G.over ? ' now' : ''}" style="--c:${C.c};--d:${C.d}">` +
        `<span class="dot">${letter(p)}</span><span class="who"><p class="name">${p.name}${p.bot ? '<span class="bot">BOT</span>' : ''}</p>` +
        `<p class="sq">${p.pos ? `<span class="lbl">Square </span><b>${p.pos}</b>` : 'Start'}</p></span></div>`;
    }).join('');
  }
  function pop(n, text, kind) {
    const [x, y] = n ? cellXY(n) : [500, 500], el = document.createElement('div');
    el.className = 'pop ' + kind;
    el.textContent = text;
    el.style.left = Math.min(86, Math.max(14, x / 10)) + '%';
    el.style.top = Math.min(92, Math.max(7, y / 10 - 7)) + '%';
    $('pops').appendChild(el);
    setTimeout(() => el.remove(), 1600);
  }

  // ---------- the die ----------
  const die = $('die'), face = $('face');
  const PIPS = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [1, 2, 6, 7], 5: [1, 2, 4, 6, 7], 6: [1, 2, 3, 5, 6, 7] };
  face.innerHTML = '<i></i><i></i><i></i><i></i><i></i><i></i><i></i>';
  const show = (v) => [...face.children].forEach((pip, i) => pip.classList.toggle('x', !PIPS[v].includes(i + 1)));
  show(5);
  const fair = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % 6); };
  async function roll() {
    S.play('roll', 0.45 * pace());
    die.classList.remove('rolling');
    void die.offsetWidth;
    die.classList.add('rolling');
    const v = fair();
    const flick = setInterval(() => show(1 + Math.floor(Math.random() * 6)), 70);
    await wait(480);
    clearInterval(flick);
    show(v);
    die.classList.remove('rolling');
    return v;
  }
  let asking = null;
  function askRoll() {
    die.disabled = false;
    die.classList.add('ask');
    return hold((done) => { asking = done; });
  }
  async function tapDie() {
    if (!asking || sheetOpen()) return;
    S.wake();
    const done = asking;
    asking = null;
    die.disabled = true;
    die.classList.remove('ask');
    done(await roll());
  }
  die.addEventListener('click', tapDie);
  addEventListener('keydown', (e) => {
    if (sheetOpen() || e.repeat || e.target === die) return; // on the die itself, its own click handles the key
    if (e.key === ' ' || (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement))) {
      e.preventDefault();
      tapDie();
    }
  });

  // ---------- moving ----------
  async function hopTo(i, n, k) {
    const t = toks[i], [x0, y0, s0] = [t.x, t.y, t.s], [x1, y1] = n ? cellXY(n) : [-80, 950];
    toks[i].g.classList.remove('ghost');
    await frames(170, (u) => { const e = ease(u), h = Math.sin(Math.PI * u); put(i, lerp(x0, x1, e), lerp(y0, y1, e) - 34 * h, lerp(s0, 1, e) + 0.14 * h); });
    S.play('step', k);
  }
  async function climb(i, from, to) {
    const t = toks[i], [x0, y0] = [t.x, t.y], [x1, y1] = cellXY(to), L = Math.hypot(x1 - x0, y1 - y0);
    await frames(380 + L * 0.9, (u) => { const e = ease(u); put(i, lerp(x0, x1, e), lerp(y0, y1, e), 1 + 0.12 * Math.sin(Math.PI * u)); });
  }
  async function slide(i, head) {
    const pts = spine(G.board, head), N = pts.length - 1;
    await frames(500 + N * 12, (u) => {
      const e = u * u * (3 - 2 * u), k = e * N, a = Math.floor(k), b = Math.min(N, a + 1), r = k - a;
      put(i, lerp(pts[a][0], pts[b][0], r), lerp(pts[a][1], pts[b][1], r), 1 - 0.12 * Math.sin(Math.PI * u));
    });
  }

  /** One roll of the player whose turn it is. Returns true when they roll again. */
  async function move(v) {
    const i = G.cur, p = G.players[i], B = BOARDS[G.board];
    p.rolls++;
    if (v === 6) p.sixes++;
    status(`${tag(p)} rolled <b>${v}</b>`, `${p.name} rolled ${v}.`);
    await wait(260);
    let target = p.pos + v;
    const path = [];
    if (target > 100) {
      if (G.finish === 'exact') {
        pop(p.pos, `Needs exactly ${100 - p.pos}`, 'info');
        S.play('no');
        status(`${tag(p)} needs exactly <b>${100 - p.pos}</b> to finish`, `${p.name} needs exactly ${100 - p.pos}.`);
        await wait(900);
        return false;
      }
      for (let n = p.pos + 1; n <= 100; n++) path.push(n);
      target = 200 - target;
      for (let n = 99; n >= target; n--) path.push(n);
    } else for (let n = p.pos + 1; n <= target; n++) path.push(n);
    toks[i].g.parentNode.appendChild(toks[i].g);
    for (let k = 0; k < path.length; k++) await hopTo(i, path[k], k);
    p.pos = target;
    renderPlayers();
    if (B.ladders[target]) {
      const top = B.ladders[target];
      await wait(140);
      S.play('ladder');
      pop(target, `Ladder! ${target} → ${top}`, 'up');
      status(`${tag(p)} climbs a ladder to <b>${top}</b>`, `Ladder! ${p.name} climbs from ${target} to ${top}.`);
      await climb(i, target, top);
      p.pos = top;
      p.ladders++;
    } else if (B.snakes[target]) {
      const tail = B.snakes[target];
      await wait(140);
      S.play('snake');
      pop(target, `Snake! ${target} → ${tail}`, 'down');
      status(`${tag(p)} slides down a snake to <b>${tail}</b>`, `Snake! ${p.name} slides from ${target} to ${tail}.`);
      await slide(i, target);
      p.pos = tail;
      p.snakes++;
    }
    renderPlayers();
    await settle();
    if (p.pos === 100) { G.over = true; G.winner = i; return false; }
    if (v === 6) {
      S.play('six');
      pop(p.pos, 'Six! Roll again', 'info');
      await wait(550);
      return true;
    }
    await wait(B.ladders[target] || B.snakes[target] ? 450 : 200);
    return false;
  }

  function showTurn() {
    const p = G.players[G.cur];
    renderPlayers();
    markTurn();
    die.style.setProperty('--c', COLOURS[p.col].c);
    die.style.setProperty('--d', COLOURS[p.col].d);
    if (p.bot) status(`${tag(p)} is rolling…`, `${p.name}'s turn.`);
    else if (G.solo) status('Your turn: <b>tap the die</b>', 'Your turn. Press Space to roll.');
    else status(`${tag(p)}, your turn: <b>tap the die</b>`, `${p.name}'s turn. Press Space to roll.`);
  }

  async function run() {
    const mine = life;
    while (mine === life && !G.over) {
      const p = G.players[G.cur];
      showTurn();
      if (!p.bot) S.play('turn');
      let v;
      if (p.bot) {
        await wait(700);
        await calm();
        v = await roll();
      } else v = await askRoll();
      const again = await move(v);
      if (G.over) break;
      if (!again) G.cur = (G.cur + 1) % G.players.length;
      keep();
    }
    if (mine === life && G.over) finish();
  }

  // ---------- the end of a game ----------
  function finish() {
    const w = G.players[G.winner], B = BOARDS[G.board];
    keep();
    save.played++;
    markTurn();
    renderPlayers();
    die.disabled = true;
    die.classList.remove('ask');
    const humanWon = !w.bot;
    let stars = 0;
    if (G.solo) {
      if (humanWon) {
        stars = w.rolls <= B.par[0] ? 3 : w.rolls <= B.par[1] ? 2 : 1;
        const k = String(G.board + 1);
        save.stars[k] = Math.max(save.stars[k] || 0, stars);
        save.wins++;
        GS.win(stars, { moves: w.rolls });
      } else GS.fail('lost');
    }
    store();
    status(`${tag(w)} ${G.solo && humanWon ? 'win' : 'wins'}!`, `${w.name} reached 100.`);
    S.play(humanWon ? 'win' : 'lose');
    if (humanWon || !G.solo) confetti(COLOURS[w.col].c);
    setTimeout(() => { if (G && G.over) showOver(stars); }, 1100 * pace() + 200);
  }

  const TROPHY = '<svg class="trophy" viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="#ffd04d" stroke="#b07a10" stroke-width="2.5" stroke-linejoin="round"/><path d="M18 13H9q0 12 11 13M46 13h9q0 12-11 13" fill="none" stroke="#b07a10" stroke-width="2.5"/><path d="M28 35h8v9h-8z" fill="#f2b632" stroke="#b07a10" stroke-width="2.5"/><path d="M20 44h24v8H20z" fill="#8c5a1c" stroke="#5a3608" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 13v8" stroke="#fff6c9" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>';
  function showOver(stars) {
    const w = G.players[G.winner], B = BOARDS[G.board];
    const order = G.players.map((p, i) => i).sort((a, b) => (a === G.winner ? -1 : b === G.winner ? 1 : G.players[b].pos - G.players[a].pos));
    const title = G.solo ? (w.bot ? `${w.name} wins` : 'You win!') : `${w.name} wins!`;
    let note = `Reached 100 in ${w.rolls} rolls on ${B.name}.`;
    if (G.solo && !w.bot) note += stars < 3 ? ` ${B.par[stars === 2 ? 0 : 1]} rolls or fewer for ${stars + 1} stars.` : ' Top score!';
    if (G.solo && w.bot) note = `${w.name} got to 100 first. You were on square ${G.players.find((p) => !p.bot).pos}.`;
    $('overCard').innerHTML = `${TROPHY}<h2 id="overTitle">${title}</h2>` +
      (G.solo && !w.bot ? `<div class="bigstars" role="img" aria-label="${stars} of 3 stars">${starRow(stars, '', true)}</div>` : '') +
      `<p class="note">${note}</p>` +
      `<table class="table"><thead><tr><th>Player</th><th>Square</th><th>Rolls</th><th>Ladders</th><th>Snakes</th></tr></thead><tbody>` +
      order.map((i, r) => { const p = G.players[i], C = COLOURS[p.col]; return `<tr class="${i === G.winner ? 'won' : ''}"><td><i>${r + 1}</i><span class="d" style="--c:${C.c};--d:${C.d}"></span>${p.name}</td><td>${p.pos}</td><td>${p.rolls}</td><td>${p.ladders}</td><td>${p.snakes}</td></tr>`; }).join('') +
      `</tbody></table><div class="row"><button class="plain" id="bSetup" type="button">New game</button><button class="go" id="bAgain" type="button">Play again</button></div>`;
    $('overSheet').showModal();
    $('bAgain').focus();
    $('bAgain').onclick = () => { S.wake(); S.play('click'); $('overSheet').close(); start(); };
    $('bSetup').onclick = () => { S.play('click'); $('overSheet').close(); openNew(); };
  }

  // ---------- confetti ----------
  const fx = $('fx'), cx = fx.getContext('2d');
  function confetti(main) {
    if (motion.matches) return;
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    fx.width = W * dpr; fx.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = [main, '#ffd04d', '#ffffff', ...COLOURS.map((c) => c.c)];
    const bits = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.45, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 15 - 5, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 6, h: 4 + Math.random() * 5, c: cols[Math.floor(Math.random() * cols.length)] }));
    const t0 = performance.now();
    const tick = (now) => {
      const age = now - t0;
      cx.clearRect(0, 0, W, H);
      cx.globalAlpha = Math.max(0, Math.min(1, (3200 - age) / 700));
      for (const b of bits) {
        b.vy += 0.35; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += b.vr;
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); cx.restore();
      }
      if (age < 3200) requestAnimationFrame(tick); else cx.clearRect(0, 0, W, H);
    };
    requestAnimationFrame(tick);
  }

  // ---------- starting a game ----------
  function newGame() {
    const players = [];
    for (let i = 0; i < save.people; i++) players.push({ name: save.people === 1 ? 'You' : `Player ${i + 1}`, col: i, bot: false });
    for (let i = 0; i < save.bots; i++) players.push({ name: BOT_NAMES[i], col: save.people + i, bot: true });
    players.forEach((p) => Object.assign(p, { pos: 0, rolls: 0, sixes: 0, ladders: 0, snakes: 0 }));
    return { board: save.board, finish: save.finish, solo: save.people === 1, players, cur: 0, over: false, winner: -1 };
  }
  function begin() {
    life++;
    asking = null;
    die.disabled = true;
    die.classList.remove('ask', 'rolling');
    $('pops').replaceChildren();
    drawBoard(G.board);
    makeTokens();
    settle(false);
    GS.level(G.solo ? G.board + 1 : 0);
    keep();
    run();
  }
  function start() { G = newGame(); begin(); }

  // ---------- the new game popup ----------
  const newSheet = $('newSheet');
  function seg(name, items, value, disabled = () => false) {
    const box = newSheet.querySelector(`[data-opt="${name}"]`);
    box.innerHTML = items.map((it) => `<button type="button" data-v="${it.v}" aria-pressed="${String(it.v) === String(value)}"${disabled(it.v) ? ' disabled' : ''}>${it.html}</button>`).join('');
  }
  const minis = BOARDS.map((b, i) => miniBoard(i));
  function fillNew() {
    seg('board', BOARDS.map((b, i) => ({ v: i, html: `<span class="mini">${minis[i]}</span>${b.name}<small>${b.level}</small><span class="stars" aria-label="${save.stars[i + 1] || 0} of 3 stars">${starRow(save.stars[i + 1] || 0)}</span>` })), save.board);
    seg('people', [1, 2, 3, 4].map((v) => ({ v, html: v })), save.people);
    seg('bots', [1, 2, 3, 4].map((v) => ({ v, html: v })), save.bots, (v) => v + save.people > 5);
    seg('finish', [{ v: 'exact', html: 'Exact roll' }, { v: 'bounce', html: 'Bounce back' }], save.finish);
    const lineup = [];
    for (let i = 0; i < save.people; i++) lineup.push([save.people === 1 ? 'You' : `Player ${i + 1}`, i]);
    for (let i = 0; i < save.bots; i++) lineup.push([BOT_NAMES[i] + ' (bot)', save.people + i]);
    $('lineup').innerHTML = lineup.map(([n, c]) => `<span style="--c:${COLOURS[c].c};--d:${COLOURS[c].d}">${n}</span>`).join('');
    $('newHint').textContent = `${BOARDS[save.board].blurb} ${save.people + save.bots} players.`;
    $('bBack').hidden = !(G && !G.over);
  }
  newSheet.addEventListener('click', (e) => {
    const b = e.target.closest('.seg button');
    if (!b || b.disabled) return;
    const name = b.parentNode.dataset.opt, v = b.dataset.v;
    S.wake();
    S.play('click');
    if (name === 'finish') save.finish = v;
    else save[name] = Number(v);
    if (name === 'people' && save.people + save.bots > 5) save.bots = 5 - save.people;
    if (name === 'board' && !(G && !G.over)) drawBoard(save.board);
    store();
    fillNew();
  });
  function openNew() {
    fillNew();
    if (!newSheet.open) newSheet.showModal();
    $('bPlay').focus();
  }
  newSheet.addEventListener('cancel', (e) => { if (!(G && !G.over)) e.preventDefault(); });
  $('bPlay').onclick = () => { S.wake(); S.play('click'); newSheet.close(); start(); };
  $('bBack').onclick = () => { S.play('click'); newSheet.close(); };
  $('bNew').onclick = () => { S.wake(); S.play('click'); openNew(); };
  $('bRules').onclick = () => { S.wake(); S.play('click'); $('rulesSheet').showModal(); };
  $('bGot').onclick = () => $('rulesSheet').close();
  const setFast = () => $('bFast').setAttribute('aria-pressed', String(save.fast));
  const setSound = () => { $('bSound').setAttribute('aria-pressed', String(save.sound)); S.set(save.sound); };
  $('bFast').onclick = () => { S.wake(); save.fast = !save.fast; setFast(); store(); S.play('click'); };
  $('bSound').onclick = () => { save.sound = !save.sound; setSound(); store(); S.wake(); S.play('click'); };
  setFast();
  setSound();
  addEventListener('pointerdown', () => S.wake(), { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d && d.id === 'rulesSheet') d.close(); });

  // ---------- off we go ----------
  if (G) {
    begin();
  } else {
    drawBoard(save.board);
    status('Snakes &amp; Ladders', 'Snakes and Ladders.');
    openNew();
  }
})();
