/*
 * Dots and Boxes: the board on screen, the players and the flow of a game. Rules and bots live in engine.js, drawings in art.js.
 * With friends online (shared/online.js) the server checks every line, and this page shows it.
 */
(function () {
  'use strict';
  const E = window.DotsEngine, A = window.DotsArt, S = window.DotsSound, GS = window.GS;
  const KEY = 'dots-and-boxes-v1', $ = (id) => document.getElementById(id);
  const boardEl = $('board'), playersEl = $('players');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
  const BLURB = {
    easy: 'Easy bots miss boxes and hand you some. A good place to start.',
    medium: 'Medium bots take every box and never give one away for nothing.',
    hard: 'Hard bots know chains: they give away the smallest first and keep control.',
    elite: 'Elite bots count the whole game and solve the end. Very hard to beat.',
    adaptive: 'Adaptive bots follow how you play: stronger after a win, gentler after a loss.',
  };
  const SIZES = [['small', 'Small', '3 × 3'], ['medium', 'Medium', '5 × 5'], ['large', 'Large', '7 × 7']];
  /** About how many minutes a game takes with 2, 3 and 4 players. */
  const MINUTES = { small: [2, 3, 3], medium: [4, 6, 8], large: [8, 12, 15] };
  const CROWN = '<path d="M5 18 3.5 8l5 4L12 5.5l3.5 6.5 5-4L19 18z"/>';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${A.STAR}"/></svg>`).join('')}</span>`;

  // ---------- saved progress ----------
  // Bot levels count from 1, like the levels of the other games, and all are open from the start.
  let save = { stars: {}, level: 'medium', people: 1, bots: 1, size: 'medium', fast: false, sound: true, skill: 1, wins: 0, played: 0, next: -1, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  if (!E.LEVELS.includes(save.level)) save.level = 'medium';
  if (![1, 2, 3, 4].includes(save.people)) save.people = 1;
  if (![0, 1, 2, 3].includes(save.bots)) save.bots = 1;
  if (!E.SIZES[save.size]) save.size = 'medium';
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  if (!(save.skill >= 0 && save.skill <= 3)) save.skill = 1;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  // ---------- the game and its time ----------
  /**
   * The game on the board: { g: the engine's game, human: [bool per seat], level, size }. With friends online `human` is
   * only this player, and `net` has the others: { names, bots } per seat.
   */
  let G = null, on = false, life = 0;
  const going = () => on && !G.g.over;
  // A game with friends is kept by the server. The one against bots stays saved meanwhile.
  const keep = () => { if (!G.net) { save.game = going() ? G : null; store(); } };
  // Everything that waits belongs to one game. When another game starts, the waits of the old one never finish, so its
  // half-played turn simply stops.
  const hold = (start) => { const mine = life; return new Promise((done) => start((v) => { if (mine === life) done(v); })); };
  const pace = () => (save.fast ? 0.5 : 1);
  const wait = (ms) => hold((done) => setTimeout(done, ms * pace()));
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  /** The game stands still behind a popup and in a hidden tab. */
  const calm = async () => { while (sheetOpen() || document.hidden) await hold((done) => setTimeout(done, 150)); };

  const seats = () => G.g.seats;
  const solo = () => G.human.filter(Boolean).length === 1;
  const colour = (s) => A.COLOURS[s];
  const isBot = (s) => (G.net ? G.net.bots[s] : !G.human[s]);
  const nameOf = (s) => (G.net?.names[s] && !G.human[s] ? G.net.names[s] : !G.human[s] ? A.BOTS[colour(s)] : solo() ? 'You' : A.NAMES[colour(s)]);
  const you = (s) => G.human[s] && solo();
  const tag = (s) => `<b class="p${colour(s)}">${nameOf(s)}</b>`;
  const say = (text) => { $('say').textContent = text; };
  function status(html) {
    const line = document.createElement('span');
    line.innerHTML = html;
    $('status').replaceChildren(line);
  }
  /** The level the bots play at right now. The adaptive one follows the player's skill, and eases or pushes during the game. */
  function botLevel() {
    if (G.level !== 'adaptive') return G.level;
    const total = G.g.w * G.g.h, mine = seats().filter((s) => G.human[s]), theirs = seats().filter((s) => !G.human[s]);
    const ahead = (Math.max(...mine.map((s) => G.g.score[s])) - Math.max(...theirs.map((s) => G.g.score[s]))) / total;
    const base = Math.round(save.skill) + (ahead > 0.16 ? 1 : ahead < -0.16 ? -1 : 0);
    return E.LEVELS[clamp(base, 0, 3)];
  }

  // ---------- the board ----------
  const SVGNS = 'http://www.w3.org/2000/svg';
  let edgeEls = [], boxEls = [], N = 600, aimEl = null, markEl = null;
  const el = (name, attrs, parent) => {
    const n = document.createElementNS(SVGNS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.append(n);
    return n;
  };
  const dotAt = (c, r) => [50 + c * 100, 50 + r * 100];
  const ends = (e) => { const [c, r, h] = E.shape(G.g.w, G.g.h).at[e], [x, y] = dotAt(c, r); return [x, y, x + (h ? 100 : 0), y + (h ? 0 : 100)]; };
  function build() {
    const g = G.g, s = E.shape(g.w, g.h);
    N = (g.w + 1) * 100;
    const svg = el('svg', { viewBox: `0 0 ${N} ${N}`, 'aria-hidden': 'true' });
    const boxes = el('g', {}, svg), lines = el('g', {}, svg);
    boxEls = [];
    for (let b = 0; b < s.boxes; b++) {
      const [x, y] = dotAt(b % g.w, Math.floor(b / g.w)), grp = el('g', { class: 'bx' }, boxes);
      el('rect', { class: 'fill', x: x + 7, y: y + 7, width: 86, height: 86, rx: 14 }, grp);
      el('path', { class: 'mk', transform: `translate(${x + 50} ${y + 51}) scale(2.7)` }, grp);
      boxEls.push(grp);
    }
    edgeEls = [];
    for (let e = 0; e < s.edges; e++) {
      const [x1, y1, x2, y2] = ends(e);
      edgeEls.push(el('line', { class: 'edge', x1, y1, x2, y2 }, lines));
    }
    markEl = el('line', { class: 'mark' }, svg);
    aimEl = el('line', { class: 'aim' }, svg);
    markEl.setAttribute('hidden', '');
    aimEl.setAttribute('hidden', '');
    const dots = el('g', {}, svg);
    for (let r = 0; r <= g.h; r++) for (let c = 0; c <= g.w; c++) { const [x, y] = dotAt(c, r); el('circle', { class: 'dot', cx: x, cy: y, r: 9.5 }, dots); }
    boardEl.replaceChildren(svg);
    g.line.forEach((v, e) => { if (v) drawEdge(e, v - 1, false); });
    g.box.forEach((v, b) => { if (v >= 0) claim(b, v, false); });
    if (g.last >= 0) lastMark(g.last);
    playersEl.innerHTML = seats().map((s) => `<div class="seat p${colour(s)}" id="seat${s}"><div class="avatar">${A.face(colour(s), isBot(s))}</div><div class="who"><p>${nameOf(s)}</p></div><div class="pts" id="pts${s}">${A.markIcon(colour(s))}<span>${g.score[s]}</span></div></div>`).join('');
  }
  function lastMark(e) {
    const [x1, y1, x2, y2] = ends(e);
    for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) markEl.setAttribute(k, v);
    markEl.removeAttribute('hidden');
  }
  function drawEdge(e, seat, animate) {
    const line = edgeEls[e];
    line.setAttribute('class', `edge on p${colour(seat)}`);
    if (animate && !motion.matches) {
      line.classList.add('new');
      line.addEventListener('animationend', () => line.classList.remove('new'), { once: true });
    }
    lastMark(e);
  }
  function claim(b, seat, animate) {
    const grp = boxEls[b];
    grp.setAttribute('class', `bx own p${colour(seat)}${animate ? ' pop' : ''}`);
    grp.querySelector('.mk').setAttribute('d', A.MARKS[colour(seat)]);
  }
  function drawScore(s, bump) {
    const n = $('pts' + s).querySelector('span');
    n.textContent = G.g.score[s];
    if (bump && !motion.matches) { const p = $('pts' + s); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
  }
  const moods = [];
  function mood(s, m, ms = 1500) {
    const card = $('seat' + s);
    if (!card) return;
    clearTimeout(moods[s]);
    card.classList.remove('glad', 'hurt');
    if (m) card.classList.add(m);
    if (m && ms) moods[s] = setTimeout(() => card.classList.remove(m), ms);
  }
  const where = (e) => { const [c, r, h] = E.shape(G.g.w, G.g.h).at[e]; return h ? `line from column ${c + 1} to ${c + 2} on row ${r + 1}` : `line from row ${r + 1} to ${r + 2} on column ${c + 1}`; };

  // ---------- asking a person ----------
  let asking = null, pressed = false, aim = -1, byKey = false;
  /** Shows the line that would be drawn. */
  function aimTo(e, kb) {
    aim = e;
    if (e < 0) { aimEl.setAttribute('hidden', ''); return; }
    const [x1, y1, x2, y2] = ends(e);
    for (const [k, v] of Object.entries({ x1, y1, x2, y2 })) aimEl.setAttribute(k, v);
    aimEl.setAttribute('class', `aim${kb ? ' kb' : ''}`);
    aimEl.removeAttribute('hidden');
  }
  function stopAsking() {
    asking = null;
    pressed = false;
    aimTo(-1);
    boardEl.classList.remove('mine');
  }
  const askMove = (s) => hold((done) => {
    boardEl.classList.add('mine');
    asking = (e) => { stopAsking(); done(e); };
    if (byKey) startCursor();
  });
  /** The free line nearest to a point on the screen, so fingers needn't be exact. */
  function edgeAt(cx, cy) {
    const g = G.g, s = E.shape(g.w, g.h), b = boardEl.getBoundingClientRect();
    const x = ((cx - b.left) / b.width * N - 50) / 100, y = ((cy - b.top) / b.height * N - 50) / 100;
    const box = clamp(Math.floor(y), 0, g.h - 1) * g.w + clamp(Math.floor(x), 0, g.w - 1);
    let best = -1, far = 0.62;
    for (const e of s.boxEdges[box]) {
      if (g.line[e]) continue;
      const [c, r, h] = s.at[e], dx = h ? clamp(x, c, c + 1) : c, dy = h ? r : clamp(y, r, r + 1), d = Math.hypot(x - dx, y - dy);
      if (d < far) { far = d; best = e; }
    }
    return best;
  }
  boardEl.addEventListener('pointerdown', (e) => {
    if (!asking || e.button > 0) return;
    byKey = false;
    pressed = true;
    try { boardEl.setPointerCapture(e.pointerId); } catch (err) { /* not capturable */ }
    aimTo(edgeAt(e.clientX, e.clientY));
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!asking) return;
    if (e.pointerType === 'mouse' || pressed) aimTo(edgeAt(e.clientX, e.clientY));
  });
  boardEl.addEventListener('pointerup', (e) => {
    if (!pressed) return;
    pressed = false;
    const edge = asking ? edgeAt(e.clientX, e.clientY) : -1;
    if (edge >= 0) asking(edge);
    else { aimTo(-1); if (asking && e.pointerType !== 'mouse') S.play('no'); }
  });
  boardEl.addEventListener('pointercancel', () => { pressed = false; if (asking) aimTo(-1); });
  boardEl.addEventListener('pointerleave', (e) => { if (!pressed && e.pointerType === 'mouse' && asking) aimTo(-1); });

  // the keyboard: arrows move along the free lines, Enter or Space draws
  const centre = (e) => { const [c, r, h] = E.shape(G.g.w, G.g.h).at[e]; return h ? [c + 0.5, r] : [c, r + 0.5]; };
  function startCursor() {
    if (!asking) return;
    if (aim >= 0 && !G.g.line[aim]) { aimTo(aim, true); return; }
    const free = E.free(G.g), mid = G.g.w / 2;
    let best = free[0], low = Infinity;
    for (const e of free) { const [x, y] = centre(e), d = Math.hypot(x - mid, y - mid); if (d < low) { low = d; best = e; } }
    aimTo(best, true);
  }
  function stepCursor(dx, dy) {
    if (aim < 0) { startCursor(); return; }
    const [x0, y0] = centre(aim);
    let best = -1, low = Infinity;
    for (const e of E.free(G.g)) {
      if (e === aim) continue;
      const [x, y] = centre(e), along = (x - x0) * dx + (y - y0) * dy, across = Math.abs((x - x0) * dy) + Math.abs((y - y0) * dx);
      if (along <= 0.01) continue;
      const d = along + across * 2.2;
      if (d < low) { low = d; best = e; }
    }
    if (best >= 0) { aimTo(best, true); S.play('aim'); say(where(best)); }
  }
  boardEl.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || sheetOpen()) return;
    const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (dir) { e.preventDefault(); byKey = true; if (asking) stepCursor(...dir); }
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      byKey = true;
      if (!asking) return;
      if (aim >= 0) asking(aim);
      else startCursor();
    }
  });
  boardEl.addEventListener('focus', () => { if (asking && byKey && aim < 0) startCursor(); });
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
  /** Asks for a line. */
  function askLine(s, fresh, again) {
    if (fresh) S.play('turn');
    status(again ? (solo() ? 'Go again: draw a line' : `${tag(s)}, go again`) : solo() ? 'Your turn: draw a line' : `${tag(s)}, draw a line`);
    say(`${you(s) ? 'Your turn' : `${nameOf(s)}'s turn`}. Use the arrow keys and Enter, or tap a line.`);
    return askMove(s);
  }
  async function turn() {
    const g = G.g, s = g.turn, human = G.human[s], fresh = showTurn(s), again = g.run > 0;
    let e;
    if (human) e = await askLine(s, fresh, again);
    else {
      status(again ? `${tag(s)} goes again` : `${tag(s)} is thinking`);
      await wait(again ? 380 : 620);
      await calm();
      e = E.think(g, botLevel(), Math.random);
    }
    await place(e);
  }
  async function place(e) {
    const g = G.g, seat = g.turn, r = E.play(g, e), me = G.human[seat];
    keep();
    drawEdge(e, seat, true);
    S.play('draw', colour(seat));
    say(`${nameOf(seat)} drew a ${where(e)}.`);
    if (!r.got.length) { await wait(me ? 120 : 200); return; }
    await wait(150);
    S.play('box', r.got.length);
    for (const b of r.got) { claim(b, seat, true); burst(b, seat, r.got.length > 1 ? 14 : 9); }
    drawScore(seat, true);
    mood(seat, 'glad');
    say(`${nameOf(seat)} closed ${r.got.length > 1 ? `${r.got.length} boxes` : 'a box'} and has ${g.score[seat]}.`);
    if (!r.over) status(`${tag(seat)} closed ${r.got.length > 1 ? `${r.got.length} boxes` : 'a box'}${you(seat) ? '!' : '!'}`);
    await wait(r.got.length > 1 ? 650 : 420);
  }
  async function loop() {
    while (going()) { await calm(); await turn(); }
    await finish();
  }

  // ---------- starting and ending ----------
  function table({ people, bots, level, size }, start) {
    const n = people + bots;
    return { g: E.fresh({ w: E.SIZES[size], seats: [0, 1, 2, 3].slice(0, n), start }), human: [0, 1, 2, 3].map((s) => s < people), level, size };
  }
  function reset() {
    life++;
    asking = null;
    pressed = false;
    aim = -1;
    bits = [];
    lit = -1;
    moods.forEach(clearTimeout);
    build();
    boardEl.className = 'board';
  }
  const levelId = () => E.LEVELS.indexOf(G.level) + 1;
  function report() { GS.level(solo() ? levelId() : 0); }
  async function start() {
    if (!(save.next >= 0)) save.next = Math.floor(Math.random() * 4);
    G = table(save, save.next % (save.people + save.bots));
    on = true;
    reset();
    keep();
    report();
    await opening();
    loop();
  }
  async function opening() {
    const first = G.g.turn;
    status(`${tag(first)} ${you(first) ? 'go' : 'goes'} first`);
    S.play('turn');
    await wait(900);
  }
  function resume() {
    G = save.game;
    on = true;
    reset();
    report();
    loop();
  }

  // ---------- with friends online ----------
  function seatNames(chairs) {
    G.net = { names: chairs.map((c) => c.name || ''), bots: chairs.map((c) => !!(c.bot || c.away)) };
  }
  /** Shows whose turn it is, when it is somebody else's. */
  function watch() {
    const s = G.g.turn;
    if (G.g.over || G.human[s]) return;
    showTurn(s);
    status(G.g.run > 0 ? `${tag(s)} goes again` : `${tag(s)} is playing`);
  }
  const net = window.Online?.game({
    slug: 'dots-and-boxes', title: 'Dots and Boxes',
    options: [
      { key: 'size', label: 'Board', values: SIZES },
      { key: 'bots', label: 'Add bots', values: [[0, 'None'], [1, '1'], [2, '2']] },
    ],
    face: (i, bot) => A.face(A.COLOURS[i], bot),
    async start({ me, chairs, state, options, fresh }) {
      G = { g: state, human: [0, 1, 2, 3].map((s) => s === me), level: 'medium', size: options.size };
      seatNames(chairs);
      on = true;
      for (const d of document.querySelectorAll('dialog.sheet[open]')) d.close();
      reset();
      GS.level(0);
      if (fresh) await opening();
      watch();
    },
    async step({ edge }) {
      stopAsking();
      await place(edge);
      watch();
    },
    async ask() {
      const mine = G, s = G.g.turn;
      stopAsking();
      const edge = await askLine(s, showTurn(s), G.g.run > 0);
      if (G !== mine) return;
      // The line stays marked until the server has it.
      aimTo(edge);
      net.act({ edge });
    },
    seats({ chairs }) {
      seatNames(chairs);
      for (const s of seats()) {
        const card = $('seat' + s);
        card.querySelector('.who p').textContent = nameOf(s);
        card.querySelector('.avatar').innerHTML = A.face(colour(s), isBot(s));
      }
    },
    end: () => finish(),
    home() { on = false; opened(); },
  });
  const whole = (x) => x && E.valid(x.g) && E.LEVELS.includes(x.level) && E.SIZES[x.size] === x.g.w && Array.isArray(x.human) && x.human.length === 4
    && x.human.some(Boolean) && x.g.seats.every((s) => x.human[s] !== undefined) && x.human.every((h, s) => !h || x.g.seats.includes(s));

  async function finish() {
    const g = G.g, online = !!G.net, alone = solo(), me = G.human.indexOf(true), top = E.winners(g), rank = (s) => g.seats.filter((o) => g.score[o] > g.score[s]).length;
    const won = top.includes(me) && top.length === 1, tied = top.includes(me) && top.length > 1;
    const stars = !alone || online ? 0 : won ? 3 : tied ? 2 : g.seats.some((o) => g.score[o] < g.score[me]) ? 1 : 0;
    on = false;
    for (const s of seats()) { $('seat' + s).classList.remove('now'); mood(s, top.includes(s) && top.length === 1 ? 'glad' : g.score[s] === Math.min(...seats().map((o) => g.score[o])) && top.length < seats().length ? 'hurt' : null, 0); }
    boardEl.className = 'board';
    let note = '';
    if (alone && !online) {
      save.played++;
      if (won) save.wins++;
      if (stars) {
        save.stars[levelId()] = Math.max(save.stars[levelId()] || 0, stars);
        GS.win(stars, { moves: g.moves });
      } else GS.fail('lost');
      if (G.level === 'adaptive') {
        const before = E.LEVELS[clamp(Math.round(save.skill), 0, 3)];
        save.skill = clamp(save.skill + (won ? 0.8 : tied ? 0.1 : -0.8), 0, 3);
        const after = E.LEVELS[clamp(Math.round(save.skill), 0, 3)];
        note = before === after ? `The bots stay at ${LEVEL_NAMES[after]}.` : `The bots go ${E.STRENGTH[after] > E.STRENGTH[before] ? 'up' : 'down'} to ${LEVEL_NAMES[after]}.`;
      }
    }
    if (!online) save.next = (Math.max(0, save.next) + 1) % 4;
    keep();
    const place = ['', 'Second place', 'Third place'];
    const title = top.length > 1 ? (alone && !tied ? (rank(me) < g.seats.length - 1 ? place[rank(me)] : 'Last place') : 'A tie!') : !alone ? `${nameOf(top[0])} wins!` : won ? 'You win!' : g.seats.length === 2 ? `${nameOf(top[0])} wins` : rank(me) < g.seats.length - 1 ? place[rank(me)] : 'Last place';
    status(title);
    say(`${title} ${g.seats.map((s) => `${nameOf(s)} ${g.score[s]}`).join(', ')}.`);
    if (won || (!alone && top.length === 1 && G.human[top[0]])) { confetti(); S.play('win'); }
    else if (top.length > 1) S.play('draw2');
    else if (alone) S.play('lose');
    await wait(won ? 1500 : 1000);
    if (!online) await calm();
    const lead = alone ? me : top[0], crown = !alone || won, glad = !alone || stars > 0 || (online && (tied || rank(me) < g.seats.length - 1));
    const sub = alone && !online ? (stars === 3 ? 'The most boxes. Three stars!' : stars === 2 ? 'Level with the best: two stars.' : stars === 1 ? 'Ahead of a bot: one star.' : 'Win the most boxes to earn stars.') : '';
    $('overCard').innerHTML = `
      <div class="headline"><div class="champ ${glad ? 'glad' : 'hurt'}">${A.face(colour(lead), isBot(lead))}${crown ? `<svg class="crown" viewBox="0 0 24 24">${CROWN}</svg>` : ''}</div>
      <h2 id="overTitle">${title}</h2>
      ${alone && !online ? starRow(stars, true) : ''}${sub || note ? `<p class="note">${[sub, note].filter(Boolean).join(' ')}</p>` : ''}</div>
      <table class="table"><thead><tr><th>Player</th><th>Boxes</th><th>Most in a row</th></tr></thead><tbody>${E.standings(g).map((s, i) => `<tr class="p${colour(s)}${G.human[s] ? ' you' : ''}"><td><i>${i + 1}</i>${A.face(colour(s), isBot(s))}${nameOf(s)}</td><td>${g.score[s]}</td><td>${g.best[s]}</td></tr>`).join('')}</tbody></table>
      <div class="row">${online ? '<button class="plain" type="button" data-do="leave">Leave</button><button class="go" type="button" data-do="room">Play again</button>' : '<button class="plain" type="button" data-do="new">Change players</button><button class="go" type="button" data-do="again">Play again</button>'}</div>`;
    open('overSheet');
    for (let i = 0; i < stars; i++) setTimeout(() => $('overSheet').open && S.play('star', i), 400 + i * 220);
  }
  $('overCard').addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do;
    if (!what) return;
    S.play('click');
    if (what === 'again') { $('overSheet').close(); start(); }
    else if (what === 'room') { $('overSheet').close(); net.open(); }
    else if (what === 'leave') { $('overSheet').close(); net.leave(); }
    else setup();
  });

  // ---------- effects ----------
  const fx = $('fx'), pen = fx.getContext('2d'), shapes = [...A.MARKS, A.STAR].map((d) => new Path2D(d));
  const paints = () => { const c = getComputedStyle(document.documentElement); return [0, 1, 2, 3].map((i) => [c.getPropertyValue(`--c${i}`).trim(), c.getPropertyValue(`--l${i}`).trim()]).concat([['#ffd75e', '#fff3c4']]); };
  let bits = [], ink = [], drawing = false, last = 0;
  /** Little marks fly off a box that was just closed. */
  function burst(b, seat, n) {
    if (motion.matches) return;
    const r = boardEl.getBoundingClientRect(), g = G.g, u = r.width / N * 100;
    const x = r.left + (50 + ((b % g.w) + 0.5) * 100) / N * r.width, y = r.top + (50 + (Math.floor(b / g.w) + 0.5) * 100) / N * r.height, c = colour(seat);
    for (let i = 0; i < n && bits.length < 70; i++) {
      const a = Math.random() * Math.PI * 2, v = u * 3.2 * (0.4 + Math.random() * 0.8);
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - u * 1.6, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c, l: Math.random() < 0.4 ? 1 : 0, s: u * 0.0075 * (0.7 + Math.random() * 0.8), t: 0, span: 0.5 + Math.random() * 0.4, g: u * 9 });
    }
    go();
  }
  function confetti() {
    if (motion.matches) return;
    for (let i = 0; i < 150; i++) bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.8, vx: (Math.random() - 0.5) * 70, vy: 170 + Math.random() * 190, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, c: i % 5, l: i % 3 ? 0 : 1, s: 0.45 + Math.random() * 0.45, t: 0, span: 4.5, g: 40, flip: Math.random() * 6 });
    go();
  }
  function go() { if (!drawing) { drawing = true; ink = paints(); last = performance.now(); requestAnimationFrame(paint); } }
  function paint(now) {
    const dt = clamp((now - last) / 1000, 0, 0.04), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    last = now;
    if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    bits = bits.filter((b) => (b.t += dt) < b.span && b.y < innerHeight + 30);
    for (const b of bits) {
      b.vy += b.g * dt; b.vx *= 1 - 1.4 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      const co = Math.cos(b.r) * b.s * d, si = Math.sin(b.r) * b.s * d, f = b.flip === undefined ? 1 : Math.cos(b.flip + b.t * 6);
      pen.setTransform(co, si, -si * f, co * f, b.x * d, b.y * d);
      pen.globalAlpha = Math.min(1, (b.span - b.t) * 4);
      pen.fillStyle = ink[b.c][b.l];
      pen.fill(shapes[b.c]);
    }
    pen.globalAlpha = 1;
    if (bits.length) requestAnimationFrame(paint);
    else { drawing = false; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); }
  }

  // ---------- popups and buttons ----------
  function open(id) {
    for (const d of document.querySelectorAll('dialog[open]')) if (d.id !== id) d.close();
    if (!$(id).open) $(id).showModal();
    $(id).scrollTop = 0;
    $(id).querySelector('.go').focus({ preventScroll: true, focusVisible: byKey });
  }
  const pick = {};
  const players = () => pick.people + pick.bots;
  function setup() {
    for (const k of ['people', 'bots', 'level', 'size']) pick[k] = save[k];
    const busy = going();
    $('newTitle').textContent = busy ? 'New game' : 'Dots and Boxes';
    $('newNote').textContent = busy ? 'The game you are in will be lost.' : 'Draw lines, close boxes, claim the most squares.';
    $('bBack').hidden = !busy;
    drawSetup();
    open('newSheet');
  }
  function drawSetup() {
    pick.bots = clamp(pick.bots, pick.people === 1 ? 1 : 0, 4 - pick.people);
    const button = (key, v, html, more = '') => `<button type="button" data-v="${v}" aria-pressed="${pick[key] === v}"${more}>${html}</button>`;
    const row = (opt, html) => { const box = document.querySelector(`[data-opt="${opt}"]`), i = [...box.children].indexOf(document.activeElement); box.innerHTML = html; if (i >= 0) box.children[i].focus(); };
    row('people', [1, 2, 3, 4].map((n) => button('people', n, n)).join(''));
    row('bots', [0, 1, 2, 3].map((n) => button('bots', n, n, n + pick.people < 2 || n + pick.people > 4 ? ' disabled' : '')).join(''));
    row('level', E.LEVELS.map((l, i) => button('level', l, `${LEVEL_NAMES[l]}${starRow(save.stars[i + 1] || 0)}`, pick.bots ? '' : ' disabled')).join(''));
    row('size', SIZES.map(([k, n, m]) => button('size', k, `${n}<small>${m}</small>`)).join(''));
    const one = pick.people === 1, T = table(pick, 0);
    $('crew').innerHTML = T.g.seats.map((s) => `<div class="p${A.COLOURS[s]}">${A.face(A.COLOURS[s], !T.human[s])}${T.human[s] ? (one ? 'You' : A.NAMES[A.COLOURS[s]]) : A.BOTS[A.COLOURS[s]]}</div>`).join('');
    const now = E.LEVELS[clamp(Math.round(save.skill), 0, 3)];
    $('newHint').textContent = `${pick.bots ? BLURB[pick.level] + (pick.level === 'adaptive' ? ` Now: ${LEVEL_NAMES[now]}.` : '') : 'Pass the device on after every line.'} About ${MINUTES[pick.size][players() - 2]} minutes.`;
    // before the first game, the board behind already shows the choice
    if (!on) preview(T);
  }
  function preview(T) { G = T; reset(); status(''); }
  for (const seg of document.querySelectorAll('.seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const k = seg.dataset.opt, v = b.dataset.v;
      pick[k] = k === 'level' || k === 'size' ? v : +v;
      S.play('click');
      drawSetup();
    });
  }
  $('bPlay').onclick = () => { Object.assign(save, pick); S.play('click'); $('newSheet').close(); document.activeElement?.blur(); start(); };
  $('bBack').onclick = () => $('newSheet').close();
  $('bNew').onclick = () => { S.play('click'); if (net?.room) net.open(); else setup(); };
  $('bFriends').onclick = () => { S.play('click'); $('newSheet').close(); net.open(); };
  $('bRules').onclick = () => { S.play('click'); open('rulesSheet'); };
  $('bGot').onclick = () => $('rulesSheet').close();
  // a click beside a popup closes it, where there is a game to go back to
  for (const id of ['newSheet', 'rulesSheet']) $(id).addEventListener('click', (e) => { if (e.target === $(id) && (on || id === 'rulesSheet')) $(id).close(); });
  for (const id of ['newSheet', 'overSheet']) $(id).addEventListener('cancel', (e) => { if (!on) e.preventDefault(); });
  // Closing the rules with no game going on leads back to the start
  $('rulesSheet').addEventListener('close', () => { if (!on && !sheetOpen()) setup(); });

  const dots = (...p) => p.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="var(--text)"/>`).join('');
  const line = (x1, y1, x2, y2, c = 'var(--c0)') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
  const pic = (inner) => `<svg viewBox="0 0 46 46">${inner}</svg>`;
  const RULES = [
    [pic(dots([10, 23], [36, 23]) + line(10, 23, 36, 23)), '<b>Take turns drawing one line</b> between two dots that are next to each other.'],
    [pic(`<rect x="11" y="11" width="24" height="24" rx="4" fill="var(--l0)" opacity=".7"/>${line(11, 11, 35, 11)}${line(35, 11, 35, 35)}${line(35, 35, 11, 35)}${line(11, 35, 11, 11)}<path d="${A.MARKS[0]}" transform="translate(23 23) scale(.8)" fill="var(--c0)"/>` + dots([11, 11], [35, 11], [11, 35], [35, 35])), '<b>Close a box</b> with the fourth line and it is yours, with your colour and mark.'],
    [pic(`<path d="M10 28a13 13 0 1 1 5 10M10 40v-12h12" fill="none" stroke="var(--go)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`), '<b>Close a box and go again.</b> One line can close two boxes at once.'],
    [pic(`<rect x="11" y="11" width="24" height="24" rx="4" fill="none"/>${line(11, 11, 35, 11)}${line(35, 11, 35, 35)}${line(35, 35, 11, 35)}<path d="M11 33V13" stroke="var(--muted)" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>` + dots([11, 11], [35, 11], [11, 35], [35, 35])), '<b>Watch the third line.</b> Draw it and the next player closes the box.'],
    [pic(`<g fill="#ffd04d" stroke="#b07a10" stroke-linejoin="round" transform="translate(5 5) scale(1.45)">${CROWN}</g>`), '<b>The most boxes wins.</b> Near the end, chains of boxes decide the game: be the one who does not have to open them.'],
  ];
  $('rules').innerHTML = RULES.map(([p, html]) => `<li><span class="pic">${p}</span><span>${html}</span></li>`).join('');

  function drawButtons() { $('bSound').setAttribute('aria-pressed', save.sound); $('bFast').setAttribute('aria-pressed', save.fast); }
  $('bSound').onclick = () => { save.sound = !save.sound; S.set(save.sound); drawButtons(); store(); S.play('turn'); };
  $('bFast').onclick = () => { save.fast = !save.fast; drawButtons(); store(); S.play('click'); };
  S.set(save.sound);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));

  drawButtons();
  /** The game as it opens: the one that was left unfinished, or a new one. */
  function opened() {
    if (whole(save.game)) resume();
    else { save.game = null; setup(); }
  }
  if (net?.invited) preview(table(save, 0));
  else opened();
  $('bFriends').hidden = !net;
})();
