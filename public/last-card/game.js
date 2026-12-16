/* Last Card: the table, the hand, the animations and the flow of a round. Rules and bots live in engine.js. */
(() => {
  const E = window.LastCardEngine, A = window.LastCardArt, S = window.LastCardSound;
  const $ = (id) => document.getElementById(id);
  const KEY = 'last-card-v1';
  const stage = $('stage'), handEl = $('hand'), pileEl = $('pile'), deckEl = $('deck'), flyEl = $('fly'), seatsEl = $('seats');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BOTS = [['Mochi', 'cat'], ['Bruno', 'bear'], ['Pip', 'bunny'], ['Kiko', 'penguin']];
  const nameOf = (s) => (s ? BOTS[s - 1][0] : 'You');
  const plural = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

  // ---------- saved progress ----------
  let save = { players: 5, level: 'normal', stack: true, swap: false, rotate: false, fast: false, sound: true, wins: 0, best: 0, played: 0, round: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  if (save.players !== 4) save.players = 5;
  if (!E.LEVELS.includes(save.level)) save.level = 'normal';
  for (const k of ['wins', 'best', 'played']) save[k] = Math.max(0, Math.floor(Number(save[k]) || 0));
  /** A saved round is used only when all 108 cards are in it. */
  const whole = (r) => {
    try {
      return r.over < 0 && (r.hands.length === 4 || r.hands.length === 5) && E.LEVELS.includes(r.level)
        && [...r.hands.flat(), ...r.deck, ...r.pile].sort((a, b) => a - b).join() === E.CARDS.map((_, i) => i).join();
    } catch (e) { return false; }
  };
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  // ---------- time ----------
  // Everything that waits belongs to a round. When a new round starts, the waits of the old one never finish, so its
  // half-played turn simply stops.
  let g = null, life = 0;
  const hold = (start) => { const mine = life; return new Promise((done) => start((v) => { if (mine === life) done(v); })); };
  const pace = () => (save.fast ? 0.5 : 1);
  const wait = (ms) => hold((done) => setTimeout(done, ms));
  const sheets = ['newSheet', 'rulesSheet', 'overSheet'];
  const sheetOpen = () => sheets.some((id) => !$(id).hidden);
  const calm = async () => { while (sheetOpen()) await wait(150); };

  // ---------- cards on screen ----------
  function card(id, tag = 'div') {
    const el = document.createElement(tag);
    el.className = 'pc';
    el.innerHTML = `<div class="in">${id < 0 ? `<div class="f">${A.BACK}</div>` : `<div class="f">${A.face(id)}</div><div class="b">${A.BACK}</div>`}</div>`;
    return el;
  }
  const at = (x, y, r = 0, s = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${s.toFixed(3)})`;
  for (let i = 0; i < 3; i++) deckEl.insertBefore(card(-1), $('deckLabel'));

  /** A card flies over the table. from and to: { x, y, r, s }. up: turns face up on the way, down: stays face down.
   *  round: 1 or -1 flies around the middle of the table, clockwise or back. */
  function fly({ id, from, to, ms = 420, up = false, down = false, lift = 0.16, round = 0 }) {
    const el = card(id), inner = el.firstElementChild;
    flyEl.append(el);
    const high = Math.hypot(to.x - from.x, to.y - from.y) * lift, N = 14;
    const path = [];
    const polar = (p) => [Math.atan2(p.y - L.cy, p.x - L.cx), Math.hypot(p.x - L.cx, p.y - L.cy)];
    const [a0, r0] = polar(from), [a1, r1] = polar(to), way = round * ((((a1 - a0) * round) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2));
    for (let i = 0; i <= N; i++) {
      const t = i / N, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const hop = Math.sin(Math.PI * e), mix = (a, b) => a + (b - a) * e;
      const far = mix(r0, r1), x = round ? L.cx + Math.cos(a0 + way * e) * far : mix(from.x, to.x), y = round ? L.cy + Math.sin(a0 + way * e) * far : mix(from.y, to.y) - hop * high;
      path.push({ transform: at(x, y, mix(from.r || 0, to.r || 0), mix(from.s || 1, to.s || 1) * (1 + hop * 0.16)) });
    }
    const time = still ? 120 : ms * (save.fast ? 0.7 : 1);
    if (down) inner.style.transform = 'rotateY(180deg)';
    if (up && !still) inner.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: 0.15 }, { transform: 'rotateY(0)', offset: 0.85 }, { transform: 'rotateY(0)' }], { duration: time, easing: 'ease-in-out' });
    const move = el.animate(path, { duration: time, fill: 'both' });
    // a timer as well: animations stand still in a hidden tab, the round should not
    const end = Promise.race([move.finished.catch(() => {}), new Promise((r) => setTimeout(r, time + 400))]);
    return hold((done) => end.then(() => { done(); setTimeout(() => el.remove(), 30); }));
  }

  // ---------- where everything is ----------
  const L = { W: 0, H: 0, cw: 60, ch: 88, pw: 70, av: 50, seats: [], cx: 0, cy: 0, rows: 1, handTop: 0, deck: {}, pile: {} };
  const players = () => (g ? g.hands.length : save.players);
  let shown = []; // the ids in your hand, in the order they are shown
  const cards = new Map(); // id -> its element in the hand

  const raise = () => L.ch * 0.14;
  function rowsFor(n) {
    const step = (L.W - L.cw - 40) / Math.max(1, n - 1);
    return step < (L.W < 600 ? 22 : 18) ? 2 : 1;
  }
  function place() {
    const { w: W, h: H } = GS.stage();
    if (!W || !H) return;
    const low = H < 430;
    L.W = W;
    L.H = H;
    L.cw = clamp(Math.min(W / 5.4, H / (low ? 6.2 : 6)), 44, 108);
    L.ch = L.cw * 1.46;
    L.rows = rowsFor(shown.length);
    L.av = clamp(Math.min(W * 0.15, H * (low ? 0.135 : 0.105)), 38, 78);
    stage.classList.toggle('low', low); // a phone on its side: the bots show a number only, not their cards
    const seatH = L.av + (low ? 24 : 54), seatW = Math.max(L.av + 18, 66);
    L.handTop = H - L.ch * (1.16 + (L.rows - 1) * 0.46) - 14 - Math.min(26, W * 0.04);
    const floor = L.handTop - (low ? 34 : 50);
    const n = players() - 1, topY = L.av / 2 + 18;
    const topEnd = topY - L.av / 2 + seatH;
    // four bots leave the middle of the top free, so the piles can sit a little higher
    const roof = n === 4 && low ? 0 : n === 4 && W > 560 ? topEnd * 0.55 : topEnd;
    const room = floor - roof;
    L.cy = roof + room / 2;
    L.cx = W / 2;
    L.pw = clamp(Math.min(L.cw * 1.12, (room * 0.92) / 1.46, (W - seatW * 2 - 24) / 2.55, n === 4 && low ? (W * 0.5 - L.av - 24) / 2.35 : 999), 34, 120);
    const sideX = clamp(W * 0.1, seatW / 2 + 4, 110);
    const sideY = clamp(L.cy - 6, topEnd * (n === 4 && W < 560 ? 1.35 : 0.9), Math.max(topEnd, floor - L.av / 2 - 30));
    const wide = low ? 0.25 : W > 560 ? 0.2 : 0.185;
    const bots = n === 3
      ? [[sideX, sideY], [W / 2, topY], [W - sideX, sideY]]
      : [[sideX, sideY], [W * (0.5 - wide), topY], [W * (0.5 + wide), topY], [W - sideX, sideY]];
    L.seats = [{ x: W / 2, y: L.handTop + L.ch * 0.4 }, ...bots.map(([x, y]) => ({ x, y }))];
    L.deck = { x: L.cx - L.pw * 0.62, y: L.cy };
    L.pile = { x: L.cx + L.pw * 0.62, y: L.cy };
    const set = (k, v) => stage.style.setProperty(k, v + 'px');
    set('--cw', L.cw);
    set('--pw', L.pw);
    set('--av', L.av);
    set('--cy', L.cy);
    set('--ring', L.pw * 3.1);
    set('--d', clamp(Math.min(W * 0.6, H * 0.46), 130, 250));
    deckEl.style.transform = at(L.deck.x, L.deck.y, -2);
    pileEl.style.transform = at(L.pile.x, L.pile.y);
    $('owed').style.transform = at(L.cx, L.cy - L.pw * 0.78);
    $('acts').style.transform = `translateY(${(L.handTop - (low ? 36 : 46)).toFixed(1)}px)`;
    [...seatsEl.children].forEach((el, i) => { el.style.transform = at(L.seats[i + 1].x, L.seats[i + 1].y); });
    if (g) aim();
    seatPicks();
    layHand();
  }

  // ---------- your hand ----------
  const order = (id) => { const k = E.CARDS[id]; return k.c * 100 + (k.v.length === 1 ? +k.v : { skip: 10, turn: 11, plus2: 12, wild: 1, plus4: 2 }[k.v]); };
  /** Where card i of the hand sits: { x, y, r }. */
  function slot(i) {
    const n = shown.length, per = L.rows === 2 ? Math.ceil(n / 2) : n;
    const row = i < per ? 0 : 1, k = row ? i - per : i, m = row ? n - per : per;
    const step = Math.min(L.cw * 0.8, (L.W - L.cw - 40) / Math.max(1, m - 1));
    const fan = Math.min(m * 3.2, L.W < 600 ? 18 : 24) * (L.rows === 2 ? 0.4 : 1), turn = m > 1 ? fan / (m - 1) : 0;
    const off = k - (m - 1) / 2, rad = (turn * Math.PI) / 180, R = rad ? step / rad : 0;
    const y = L.handTop + L.ch * 0.5 + raise() + row * L.ch * 0.46;
    return { x: L.W / 2 + off * step, y: y + (R ? R * (1 - Math.cos(off * rad)) : 0), r: off * turn };
  }
  function layHand() {
    shown.sort((a, b) => order(a) - order(b) || a - b);
    shown.forEach((id, i) => {
      const el = cards.get(id), p = slot(i);
      el.style.zIndex = i + 1;
      if (el.classList.contains('drag')) return;
      const isNew = !el.style.transform;
      if (isNew) el.style.transition = 'none'; // it starts in its place
      el.style.transform = at(p.x, p.y, p.r);
      if (isNew) { void el.offsetWidth; el.style.transition = ''; }
    });
  }
  function regrid() {
    if (rowsFor(shown.length) !== L.rows) place();
    else layHand();
  }
  function addCard(id, hidden) {
    const el = card(id, 'button');
    el.type = 'button';
    el.tabIndex = -1;
    el.dataset.id = id;
    el.setAttribute('aria-label', A.name(id));
    if (hidden) el.classList.add('wait');
    cards.set(id, el);
    shown.push(id);
    handEl.append(el);
  }
  function dropCard(id) {
    cards.get(id)?.remove();
    cards.delete(id);
    shown = shown.filter((x) => x !== id);
    if (selected === id) selected = -1;
    regrid();
  }

  // ---------- the others ----------
  let counts = [];
  function seatRow() {
    seatsEl.innerHTML = BOTS.slice(0, players() - 1).map(([name, who]) => `<div class="seat"><div class="face">${A.avatar(who)}</div><b class="cnt">0</b><span class="nm">${name}</span><div class="mini"></div></div>`).join('');
  }
  const seatEl = (s) => seatsEl.children[s - 1];
  function setCount(s, n) {
    counts[s] = n;
    const el = seatEl(s), c = el.querySelector('.cnt'), mini = el.querySelector('.mini'), m = Math.min(n, 9);
    c.textContent = n;
    c.classList.remove('bump');
    void c.offsetWidth;
    c.classList.add('bump');
    while (mini.children.length > m) mini.lastChild.remove();
    while (mini.children.length < m) mini.append(document.createElement('i'));
    [...mini.children].forEach((x, i) => { const off = i - (m - 1) / 2; x.style.transform = `translateX(${off * Math.min(5, 30 / m)}px) rotate(${off * Math.min(9, 52 / m)}deg)`; });
    el.classList.toggle('last', n === 1 && !!g && g.hands[s].length === 1);
  }
  const moodTimers = [];
  function mood(s, m, ms = 1500) {
    if (!s) return;
    const el = seatEl(s);
    clearTimeout(moodTimers[s]);
    el.classList.remove('glad', 'hurt');
    el.classList.add(m);
    if (ms) moodTimers[s] = setTimeout(() => el.classList.remove(m), ms);
  }
  function bubble(s, text, gold) {
    const b = document.createElement('div');
    b.className = 'bub' + (gold ? ' gold' : '');
    b.textContent = text;
    if (s) {
      seatEl(s).append(b);
      // a bubble at the side moves in, so all of it is on the table
      const x = L.seats[s].x, half = b.offsetWidth / 2 + 6;
      b.style.left = clamp(x, half, L.W - half) - x + 'px';
    }
    else {
      b.style.cssText = `position:absolute;left:${L.W / 2}px;top:${L.handTop - 30}px`;
      $('pops').append(b);
    }
    setTimeout(() => b.remove(), 1700);
  }
  function pop(s, html) {
    const el = document.createElement('div');
    el.className = 'pop';
    el.style.setProperty('--x', L.seats[s].x + 'px');
    el.style.setProperty('--y', (s ? L.seats[s].y : L.handTop - 14) + 'px');
    el.style.setProperty('--f', clamp(L.W * 0.085, 32, 56) + 'px');
    el.innerHTML = html;
    $('pops').append(el);
    setTimeout(() => el.remove(), 1150);
  }

  // ---------- particles ----------
  const fx = $('fx'), pen = fx.getContext('2d');
  const shapes = A.SUITS.map((d) => new Path2D(d));
  let bits = [], waves = [], last = 0, drawing = false;
  function burst(x, y, n, { colours = [0, 1, 2, 3], power = 260, size = 5, fall = 520, span = 0.8, up = 0 } = {}) {
    if (still) return;
    const b = stage.getBoundingClientRect();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = power * (0.35 + Math.random() * 0.75);
      bits.push({ x: b.left + x, y: b.top + y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: colours[i % colours.length], light: Math.random() < 0.4, s: size * (0.6 + Math.random() * 0.8), t: 0, span: span * (0.7 + Math.random() * 0.6), fall });
    }
    go();
  }
  function wave(x, y, colour, to) {
    if (still) return;
    const b = stage.getBoundingClientRect();
    waves.push({ x: b.left + x, y: b.top + y, colour, to, t: 0 });
    go();
  }
  function confetti() {
    if (still) return;
    for (let i = 0; i < 150; i++) {
      bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.7, vx: (Math.random() - 0.5) * 60, vy: 160 + Math.random() * 180, r: Math.random() * 6, vr: (Math.random() - 0.5) * 9, c: i % 4, light: i % 3 === 0, s: 5 + Math.random() * 5, t: 0, span: 4.5, fall: 40, flip: Math.random() * 6 });
    }
    go();
  }
  function go() { if (!drawing) { drawing = true; last = performance.now(); requestAnimationFrame(paint); } }
  function paint(now) {
    const dt = clamp((now - last) / 1000, 0, 0.04), d = Math.min(devicePixelRatio || 1, 2);
    last = now;
    const w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    waves = waves.filter((v) => (v.t += dt / 0.55) < 1);
    if (waves.length) {
      // the waves stay on the table
      const b = stage.getBoundingClientRect();
      pen.save();
      pen.beginPath();
      pen.roundRect(b.left * d, b.top * d, b.width * d, b.height * d, 26 * d);
      pen.clip();
    }
    for (const v of waves) {
      pen.setTransform(d, 0, 0, d, 0, 0);
      pen.globalAlpha = (1 - v.t) * 0.8;
      pen.strokeStyle = v.colour;
      pen.lineWidth = 10 * (1 - v.t) + 1;
      pen.beginPath();
      pen.arc(v.x, v.y, v.to * (1 - Math.pow(1 - v.t, 3)), 0, 7);
      pen.stroke();
    }
    if (waves.length) pen.restore();
    bits = bits.filter((b) => (b.t += dt) < b.span && b.y < innerHeight + 30);
    for (const b of bits) {
      b.vy += b.fall * dt;
      b.vx *= 1 - 1.4 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += b.vr * dt;
      const k = (b.s / 10) * d, co = Math.cos(b.r) * k, si = Math.sin(b.r) * k, f = b.flip === undefined ? 1 : Math.cos(b.flip + b.t * 6);
      pen.setTransform(co, si, -si * f, co * f, b.x * d, b.y * d);
      pen.globalAlpha = Math.min(1, (b.span - b.t) * 3);
      pen.fillStyle = A.PAINT[b.c][b.light ? 0 : 1];
      pen.fill(shapes[b.c]);
    }
    pen.globalAlpha = 1;
    if (bits.length || waves.length) requestAnimationFrame(paint);
    else { drawing = false; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); }
  }
  function shake(px) {
    if (still) return;
    stage.animate([0, -1, 0.8, -0.6, 0.4, -0.2, 0].map((v, i) => ({ transform: `translate(${v * px}px, ${(i % 2 ? 0.5 : -0.4) * v * px}px)` })), { duration: 380, easing: 'ease-out' });
  }

  // ---------- the table ----------
  const hash = (id, k) => ((Math.sin(id * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;
  const pileSpot = (id) => ({ x: (hash(id, 1) - 0.5) * L.pw * 0.12, y: (hash(id, 2) - 0.5) * L.pw * 0.12, r: (hash(id, 3) - 0.5) * 26 });
  function toPile(id, colour) {
    const el = card(id), p = pileSpot(id);
    el.style.transform = at(p.x, p.y, p.r);
    pileEl.append(el);
    while (pileEl.children.length > 5) pileEl.firstChild.remove();
    if (E.CARDS[id].c === E.WILD && colour >= 0) { void el.offsetWidth; el.classList.add('is' + colour); }
    return el;
  }
  let live = -1;
  function tint(c, quiet) {
    if (c === live) return;
    live = c;
    stage.style.setProperty('--live', A.TABLE[c][0]);
    stage.style.setProperty('--edge', A.TABLE[c][1]);
    const s = $('sigil');
    s.firstElementChild.setAttribute('d', A.SUITS[c]);
    s.classList.remove('pop');
    if (!quiet) { void s.getBoundingClientRect(); s.classList.add('pop'); }
  }
  $('ring').firstElementChild.innerHTML = [0, 120, 240].map((a) => `<path transform="rotate(${a})" d="M0 -92 A92 92 0 0 1 72.5 -56.6 M60.5 -59 L72.5 -56.6 L73.5 -69"/>`).join('');

  let spin = 90;
  /** Points the light at whoever's turn it is, turning the short way round. */
  function aim() {
    const p = L.seats[g.turn], to = (Math.atan2(p.y - L.cy, p.x - L.cx) * 180) / Math.PI;
    spin += ((((to - spin) % 360) + 540) % 360) - 180;
    $('beam').style.setProperty('--turn', spin + 'deg');
    $('beam').style.setProperty('--reach', Math.hypot(p.x - L.cx, p.y - L.cy) + 'px');
  }
  function showOwed() {
    $('owed').hidden = !g.owed;
    $('owed').textContent = '+' + g.owed;
  }
  const say = (t) => { $('say').textContent = t; };
  /** What fits now, in words: "green or a 7". */
  const matching = () => {
    const k = E.CARDS[E.top(g)];
    const what = { skip: 'a Skip', turn: 'a Reverse', plus2: 'a +2' }[k.v] || (k.c === E.WILD ? '' : `${k.v === '8' ? 'an' : 'a'} ${k.v}`);
    return `${A.NAMES[g.colour]}${what ? ` or ${what}` : ''}`;
  };

  function showTurn() {
    const s = g.turn;
    [...seatsEl.children].forEach((el, i) => el.classList.toggle('now', i + 1 === s));
    $('beam').classList.add('on');
    $('glow').classList.toggle('on', s === 0);
    $('ring').classList.toggle('back', g.dir < 0);
    aim();
    GS.head({ title: s ? `${nameOf(s)}'s turn` : 'Your turn' });
    if (s) GS.head({ tip: g.owed ? `${nameOf(s)} must add a draw card or take ${g.owed}.` : `${nameOf(s)} needs ${matching()}.` });
  }
  function head() {
    GS.head({ game: 'Last Card', eyebrow: `${players()} players, ${g ? g.level : save.level}` });
    $('wins').textContent = save.wins;
    $('best').textContent = save.best;
  }

  // ---------- moves ----------
  /** Cards from the deck into someone's hand, one after another. `deal`: part of the first deal. */
  async function give(seat, ids, deal) {
    const gap = Math.min(130, 800 / Math.max(1, ids.length)) * pace();
    const from = { ...L.deck, r: -2, s: 1 };
    if (!seat && !deal) { ids.forEach((id) => addCard(id, true)); regrid(); }
    await Promise.all(ids.map(async (id, i) => {
      if (!deal) { await wait(i * gap); S.play('draw'); }
      if (seat) {
        await fly({ id, from, to: { ...L.seats[seat], r: 14, s: 0.35 }, down: true, ms: 360 });
        setCount(seat, counts[seat] + 1);
      } else {
        await fly({ id, from, to: { ...slot(shown.indexOf(id)), s: L.cw / L.pw }, up: true, ms: 400 });
        cards.get(id)?.classList.remove('wait');
      }
    }));
  }
  /** A quick riffle when the pile goes back under the deck. */
  async function reshuffle() {
    S.play('shuffle');
    while (pileEl.children.length > 1) pileEl.firstChild.remove();
    GS.head({ tip: 'The pile is shuffled back into the deck.' });
    await Promise.all([0, 1, 2, 3, 4].map(async (i) => { await wait(i * 50); await fly({ id: E.top(g), from: L.pile, to: { ...L.deck, r: -2 }, down: true, ms: 260, lift: 0.3 }); }));
  }

  /** Whole hands change places: the packs fly face down, and the one that reaches you opens up in your hand. */
  async function trade(seat, moves) {
    const turn = moves.length > 2 ? g.dir : 0, old = [];
    const name = (s) => (s ? nameOf(s) : 'you');
    const seatOf = (s, r = 0) => (s ? { ...L.seats[s], r, s: 0.42 } : { x: L.W / 2, y: L.handTop + L.ch * 0.6, r, s: 0.8 });
    const text = turn ? 'Every hand moves on to the next player.' : `${nameOf(seat)} ${seat ? 'swaps' : 'swap'} hands with ${name(moves[0].to)}.`;
    GS.head({ title: turn ? 'Hands rotate!' : 'Hands swap!', tip: text });
    say(text);
    S.play('swap');
    if (turn && !still) $('ring').animate({ rotate: ['0deg', `${turn * 360}deg`], scale: [1, 1.35, 1], opacity: [1, 2, 1] }, { duration: 1100 * pace(), easing: 'ease-in-out' });
    for (const { from } of moves) {
      old[from] = from ? counts[from] : shown.length;
      if (from) setCount(from, 0);
    }
    const mine = moves.find((m) => m.to === 0);
    if (mine) {
      grab = null;
      selected = -1;
      shown = [];
      cards.clear();
      handEl.innerHTML = '';
      g.hands[0].forEach((id) => addCard(id, true));
      regrid();
    }
    const round = turn || 0, ms = turn ? 900 : 700;
    await Promise.all(moves.map(async ({ from, to }) => {
      if (!to) {
        const list = shown.slice(), gap = Math.min(60, 420 / list.length) * pace();
        await Promise.all(list.map(async (id, i) => {
          await wait(i * gap);
          await fly({ id, from: seatOf(from, (i % 5) * 5 - 10), to: { ...slot(shown.indexOf(id)), s: L.cw / L.pw }, up: true, ms, round });
          cards.get(id)?.classList.remove('wait');
        }));
        return;
      }
      const n = Math.min(old[from], 6);
      await Promise.all(Array.from({ length: n }, async (_, i) => {
        const tilt = (i - (n - 1) / 2) * 9;
        await wait(i * 45 * pace());
        await fly({ id: -1, from: seatOf(from, tilt), to: seatOf(to, tilt), ms, round });
      }));
      setCount(to, g.hands[to].length);
      if (!turn) mood(to, g.hands[to].length < old[to] ? 'glad' : 'hurt', 2000);
    }));
    S.play('slap');
    for (const { to } of moves) if (g.hands[to].length === 1) bubble(to, 'Last card!', true);
    await wait(450 * pace());
  }

  async function playCard(id, colour, grabbed, other) {
    const seat = g.turn, k = E.CARDS[id];
    let from;
    if (seat) {
      from = { ...L.seats[seat], r: -16, s: 0.35 };
      setCount(seat, counts[seat] - 1);
    } else {
      const p = slot(shown.indexOf(id));
      from = grabbed || { x: p.x, y: p.y - L.ch * 0.24, r: p.r, s: L.cw / L.pw };
      dropCard(id);
    }
    const e = E.play(g, id, colour, Math.random, other);
    keep();
    hush();
    S.play('flick');
    const spot = pileSpot(id);
    await fly({ id, from, to: { x: L.pile.x + spot.x, y: L.pile.y + spot.y, r: spot.r, s: 1 }, up: !!seat, ms: seat ? 480 : 330 });
    const el = toPile(id, colour);
    if (!still) el.firstElementChild.animate([{ transform: 'scale(1.14)' }, { transform: 'scale(0.97)', offset: 0.5 }, { transform: 'none' }], { duration: 220 });
    S.play('slap');
    tint(e.colour);
    const big = k.v.length > 1;
    wave(L.pile.x, L.pile.y, A.PAINT[e.colour][0], L.pw * (big ? 3.4 : 1.8));
    burst(L.pile.x, L.pile.y, big ? 26 : 10, { colours: k.c === E.WILD ? [0, 1, 2, 3] : [k.c], power: big ? 380 : 240 });
    say(`${nameOf(seat)} played ${A.name(id)}${k.c === E.WILD ? `, now ${A.NAMES[e.colour]}` : ''}`);

    if (k.v === 'turn') {
      S.play('reverse');
      $('ring').classList.toggle('back', g.dir < 0);
      await wait(380 * pace());
    } else if (k.v === 'skip') {
      S.play('skip');
      skipped(e.skipped);
      await wait(520 * pace());
    } else if (k.v === 'wild') {
      S.play('wild');
      await wait(300 * pace());
    } else if (k.v === 'plus2' || k.v === 'plus4') {
      if (k.v === 'plus4') S.play('wild');
      shake(k.v === 'plus4' ? 9 : 5);
      S.play('plus', e.owed || e.take.cards.length);
      mood(seat, 'glad');
      showOwed();
      if (e.take) {
        pop(e.take.seat, '+' + e.take.cards.length);
        mood(e.take.seat, 'hurt', 2200);
        if (e.take.shuffled) await reshuffle();
        await give(e.take.seat, e.take.cards);
      } else await wait(360 * pace());
    }
    if (e.moves) await trade(seat, e.moves);
    else if (E.exposed(g, seat)) await lastCard(seat);
    else if (!seat && !e.won && g.hands[0].length === 1) { bubble(0, 'Last card!', true); S.play('call'); }
  }
  function skipped(s) {
    pop(s, '<svg viewBox="-20 -20 40 40" fill="none" stroke-linecap="round"><g stroke="#1b1630" stroke-width="11"><circle r="15"/><path d="M-10.6 10.6 L10.6 -10.6"/></g><g stroke="#ff5a5f" stroke-width="6"><circle r="15"/><path d="M-10.6 10.6 L10.6 -10.6"/></g></svg>');
    if (!s) return;
    const el = seatEl(s);
    mood(s, 'hurt');
    el.classList.add('out');
    setTimeout(() => el.classList.remove('out'), 1100);
  }

  async function drawCards() {
    const seat = g.turn, e = E.draw(g);
    keep();
    hush();
    showOwed();
    if (e.owed) {
      pop(seat, '+' + e.cards.length);
      S.play('plus', e.cards.length);
      mood(seat, 'hurt', 2200);
    }
    if (e.shuffled) await reshuffle();
    say(`${nameOf(seat)} drew ${plural(e.cards.length, 'card')}`);
    await give(seat, e.cards);
    if (!seat && !e.owed && e.ends) { GS.head({ tip: 'No match. Your turn passes.' }); await wait(450 * pace()); }
  }

  // ---------- the last card call ----------
  let shout = null; // the button that is waiting to be pressed
  const button = (id, ms) => hold((done) => {
    const b = $(id);
    const close = () => { b.hidden = true; b.classList.remove('urgent'); shout = null; };
    const timer = setTimeout(() => { if (shout === mine) { close(); done(false); } }, ms);
    const mine = shout = { id, press: () => { clearTimeout(timer); close(); done(true); } };
    b.hidden = false;
    b.classList.add('urgent');
  });
  async function lastCard(seat) {
    if (!seat) {
      GS.head({ title: 'Call it!', tip: 'Tap Last card! before someone notices.' });
      if (await button('bCall', 1700 + Math.random() * 900)) {
        E.call(g, 0);
        bubble(0, 'Last card!', true);
        S.play('call');
        await wait(350 * pace());
      } else if (Math.random() < E.NOTICES[g.level]) {
        const s = 1 + Math.floor(Math.random() * (players() - 1));
        bubble(s, 'Got you! +2');
        mood(s, 'glad');
        await penalty(0);
      } else g.called[0] = true;
      return;
    }
    if (Math.random() >= E.FORGETS[g.level]) {
      E.call(g, seat);
      bubble(seat, 'Last card!', true);
      S.play('call');
      await wait(650 * pace());
      return;
    }
    $('bCatch').textContent = `Catch ${nameOf(seat)}!`;
    GS.head({ title: `${nameOf(seat)} forgot!`, tip: `${nameOf(seat)} has one card and didn't call it.` });
    if (await button('bCatch', 2300)) {
      bubble(0, 'Got you! +2');
      await penalty(seat);
    } else if (Math.random() < 0.35) {
      const others = BOTS.map((_, i) => i + 1).filter((s) => s < players() && s !== seat);
      bubble(others[Math.floor(Math.random() * others.length)], 'Got you! +2');
      await penalty(seat);
    } else g.called[seat] = true;
  }
  async function penalty(seat) {
    const e = E.caught(g, seat);
    if (!e) return;
    keep();
    S.play('caught');
    mood(seat, 'hurt', 2200);
    shake(5);
    if (e.shuffled) await reshuffle();
    await give(seat, e.cards);
  }
  function press(id) {
    if (shout) { if (shout.id === id) shout.press(); return; }
    // called early, with two cards in hand
    if (id === 'bCall' && asked && E.call(g, 0)) { $('bCall').hidden = true; S.play('lift'); keep(); GS.head({ tip: 'Called. Now play your card.' }); }
  }
  $('bCall').onclick = () => press('bCall');
  $('bCatch').onclick = () => press('bCatch');

  // ---------- your turn ----------
  let asked = null, can = [], selected = -1;
  /** Ends your say in the turn: no card is lit and no button waits. */
  function hush() {
    asked = null;
    can = [];
    select(-1);
    handEl.classList.remove('mine');
    deckEl.classList.remove('can', 'must');
    $('bKeepCard').hidden = true;
    $('bCall').hidden = true;
    for (const el of cards.values()) el.classList.remove('can');
  }
  function answer(a) { const f = asked; if (f) { asked = null; f(a); } }

  async function yourTurn() {
    can = E.options(g);
    if (g.owed && !can.length) {
      GS.head({ tip: `Nothing to answer with. You take ${g.owed}.` });
      await wait(900 * pace());
      return drawCards();
    }
    const held = g.drawn >= 0;
    if (!held) S.play('turn');
    say(held ? `You drew ${A.name(g.drawn)}. Play it or keep it.` : `Your turn. Match ${matching()}.`);
    handEl.classList.add('mine');
    for (const [id, el] of cards) el.classList.toggle('can', can.includes(id));
    $('deckLabel').textContent = g.owed ? `Take ${g.owed}` : 'Draw';
    deckEl.setAttribute('aria-label', g.owed ? `Take ${g.owed} cards` : 'Draw a card');
    deckEl.classList.toggle('can', !held);
    deckEl.classList.toggle('must', !can.length);
    $('bKeepCard').hidden = !held;
    $('bCall').hidden = !(g.hands[0].length === 2 && can.length && !g.called[0]);
    GS.head({ tip: held ? 'It fits! Play it or keep it.' : g.owed ? `Add a draw card, or take ${g.owed}.` : can.length ? `Match ${matching()}.` : `You have no ${matching()}. Draw a card.` });
    const a = await hold((done) => { asked = done; });
    if (a.act === 'play') return playCard(a.id, a.colour, a.from, a.other);
    if (a.act === 'draw') return drawCards();
    hush();
    E.keep(g);
  }
  async function botTurn() {
    const held = g.drawn >= 0;
    await wait((held ? 350 : 620 + Math.random() * 620) * pace());
    await calm();
    const m = E.think(g, g.level);
    if (m.act === 'play') return playCard(m.id, m.colour, undefined, m.other);
    if (m.act === 'draw') return drawCards();
    E.keep(g);
  }

  /** You want to play this card. Returns false when it can't be played, or you changed your mind about the colour or the player. */
  async function choose(id, from) {
    if (!asked) return false;
    if (!can.includes(id)) {
      const el = cards.get(id);
      el.classList.remove('no');
      void el.offsetWidth;
      el.classList.add('no');
      S.play('no');
      GS.head({ tip: g.drawn >= 0 ? 'Only the card you just drew can be played.' : g.owed ? `Only a draw card works now. Or take ${g.owed}.` : `That doesn't match. You need ${matching()}.` });
      return false;
    }
    let colour = E.CARDS[id].c;
    if (colour === E.WILD) {
      // the very last card needs no colour
      colour = shown.length === 1 ? g.colour : await pickColour();
      if (colour < 0 || !asked) return false;
    }
    let other = -1;
    if (E.swaps(g, id)) {
      other = await pickSeat();
      if (other < 1 || !asked) return false;
    }
    answer({ act: 'play', id, colour, from, other });
    return true;
  }

  // ---------- choosing a colour or a player ----------
  const picker = $('picker');
  let picked = null;
  function pickColour() {
    const n = [0, 1, 2, 3].map((c) => g.hands[0].filter((x) => E.CARDS[x].c === c).length);
    picker.innerHTML = `<p>Pick a colour</p><div>${[0, 1, 2, 3].map((c) => `<button type="button" data-c="${c}" style="--c:${A.PAINT[c][1]};--k:${A.PAINT[c][3]}" aria-label="${A.NAMES[c]}, you have ${n[c]}"><svg viewBox="-10 -10 20 20"><path d="${A.SUITS[c]}" fill="#fff"/></svg><small>${n[c] || ''}</small></button>`).join('')}</div>`;
    picker.setAttribute('aria-label', 'Choose a colour');
    return pickOne(false);
  }
  /** Who to swap hands with: a seat, or -1 if you changed your mind. */
  function pickSeat() {
    picker.innerHTML = `<p>Swap hands with?<small>You give ${plural(shown.length - 1, 'card')}</small></p><div>${BOTS.slice(0, players() - 1).map(([name, who], i) => {
      const n = g.hands[i + 1].length;
      return `<button type="button" data-c="${i + 1}" aria-label="${name}, ${plural(n, 'card')}">${A.avatar(who)}<b class="cnt">${n}</b><span class="nm">${name}</span></button>`;
    }).join('')}</div>`;
    picker.setAttribute('aria-label', 'Choose who to swap hands with');
    return pickOne(true);
  }
  function seatPicks() {
    if (!picker.classList.contains('who')) return;
    [...picker.querySelectorAll('button')].forEach((b, i) => { if (L.seats[i + 1]) { b.style.left = L.seats[i + 1].x + 'px'; b.style.top = L.seats[i + 1].y + 'px'; } });
  }
  function pickOne(who) {
    picker.classList.toggle('who', who);
    seatPicks();
    picker.hidden = false;
    S.play('lift');
    return hold((done) => { picked = (c) => { picker.hidden = true; picked = null; done(c); }; });
  }
  picker.addEventListener('click', (e) => { const b = e.target.closest('button'); if (picked) picked(b ? +b.dataset.c : -1); });

  // ---------- touch and mouse ----------
  // Tap a card to play it. Or hold and slide along the hand to look through it, and pull a card up to throw it.
  function select(id) {
    if (id === selected) return;
    cards.get(selected)?.classList.remove('sel');
    selected = id;
    cards.get(id)?.classList.add('sel');
  }
  let grab = null;
  const cardAt = (x, y) => { const el = document.elementFromPoint(x, y)?.closest('.hand .pc'); return el ? +el.dataset.id : -1; };
  handEl.addEventListener('pointerdown', (e) => {
    const id = cardAt(e.clientX, e.clientY);
    if (e.button || id < 0 || grab || !picker.hidden) return;
    e.preventDefault();
    handEl.setPointerCapture(e.pointerId);
    grab = { p: e.pointerId, id, x: e.clientX, y: e.clientY, slid: false, up: false, box: stage.getBoundingClientRect() };
    select(id);
    S.play('lift');
  });
  handEl.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.p) return;
    const el = cards.get(grab.id);
    if (!el) { grab = null; return; }
    const x = e.clientX - grab.box.left, y = e.clientY - grab.box.top;
    const above = y < L.handTop + L.ch * (grab.up ? 0.4 : 0.12) || (!grab.slid && grab.y - e.clientY > L.ch * 0.3);
    if (above && asked && can.includes(grab.id)) {
      grab.up = true;
      grab.at = { x, y, r: clamp((e.clientX - grab.x) * 0.04, -14, 14), s: (L.cw / L.pw) * 1.08 };
      el.classList.add('drag');
      el.style.transform = at(x, y, grab.at.r, 1.08);
      return;
    }
    if (grab.up) { grab.up = false; grab.slid = true; el.classList.remove('drag'); layHand(); }
    const id = cardAt(e.clientX, e.clientY);
    if (id >= 0 && id !== grab.id) { grab.id = id; grab.slid = true; select(id); S.play('lift'); }
  });
  const release = async (e, cancel) => {
    if (!grab || e.pointerId !== grab.p) return;
    const { id, up, slid, at: from } = grab;
    grab = null;
    if (!cancel && (up || !slid) && cards.has(id) && await choose(id, up ? from : undefined)) return;
    cards.get(id)?.classList.remove('drag');
    layHand();
    // after a slide the card stays up, so a tap can play it
    if ((!slid || cancel || up) && selected === id) select(-1);
  };
  handEl.addEventListener('pointerup', (e) => release(e));
  handEl.addEventListener('pointercancel', (e) => release(e, true));
  // a screen reader's press comes as a click without a pointer
  handEl.addEventListener('click', (e) => { const el = e.target.closest('.pc'); if (el && e.detail === 0) choose(+el.dataset.id); });
  const drawNow = () => { if (asked && picker.hidden && g.drawn < 0) answer({ act: 'draw' }); };
  const keepNow = () => { if (asked && picker.hidden && g.drawn >= 0) answer({ act: 'keep' }); };
  deckEl.onclick = drawNow;
  $('bKeepCard').onclick = keepNow;

  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (sheetOpen()) {
      if (e.key !== 'Escape') return;
      if (!$('rulesSheet').hidden) show('rulesSheet', false);
      else if (!$('newSheet').hidden && going()) show('newSheet', false);
      return;
    }
    const k = e.key.toLowerCase();
    if (!picker.hidden) {
      if (k === 'escape') picked(-1);
      else if (k >= '1' && k <= '4') { const b = picker.querySelectorAll('button')[k - 1]; if (b) picked(+b.dataset.c); }
      else if (k.startsWith('arrow')) {
        e.preventDefault();
        const all = [...picker.querySelectorAll('button')], i = all.indexOf(document.activeElement);
        if (picker.classList.contains('who')) all[(Math.max(i, k === 'arrowleft' || k === 'arrowup' ? 0 : -1) + (k === 'arrowleft' || k === 'arrowup' ? -1 : 1) + all.length) % all.length].focus();
        else all[i < 0 ? 0 : k === 'arrowleft' || k === 'arrowright' ? i ^ 1 : i ^ 2].focus();
      }
      return;
    }
    const onButton = e.target.closest?.('button');
    if (k === 'arrowleft' || k === 'arrowright') {
      e.preventDefault();
      if (!shown.length) return;
      const i = shown.indexOf(selected), by = k === 'arrowright' ? 1 : -1;
      const id = shown[i < 0 ? (by > 0 ? 0 : shown.length - 1) : (i + by + shown.length) % shown.length];
      onButton?.blur();
      select(id);
      S.play('lift');
      say(A.name(id) + (asked && !can.includes(id) ? ', does not match' : ''));
    } else if ((k === 'enter' || k === ' ') && !onButton && selected >= 0) { e.preventDefault(); choose(selected); }
    else if (k === 'd') drawNow();
    else if (k === 'k') keepNow();
    else if (k === 'l') { if (!$('bCall').hidden) press('bCall'); }
    else if (k === 'c') { if (!$('bCatch').hidden) press('bCatch'); }
  });

  // ---------- a round ----------
  const going = () => !!g && g.over < 0;
  function keep() { save.round = going() ? g : null; store(); }

  function reset() {
    life++;
    asked = picked = shout = grab = null;
    can = [];
    selected = live = -1;
    shown = [];
    cards.clear();
    for (const el of [handEl, pileEl, flyEl, $('pops')]) el.innerHTML = '';
    for (const id of ['bKeepCard', 'bCall', 'bCatch', 'owed', 'picker']) $(id).hidden = true;
    for (const id of ['bCall', 'bCatch']) $(id).classList.remove('urgent');
    handEl.classList.remove('mine');
    deckEl.classList.remove('can', 'must');
    $('beam').classList.remove('on');
    $('glow').classList.remove('on');
    $('ring').classList.toggle('back', g.dir < 0);
    moodTimers.forEach(clearTimeout);
    seatRow();
    counts = Array(players()).fill(0);
  }
  async function loop() {
    while (going()) {
      await calm();
      showTurn();
      showOwed();
      await (g.turn ? botTurn() : yourTurn());
      keep();
    }
    await finish();
  }
  async function start() {
    g = Object.assign(E.fresh({ players: save.players, stack: save.stack, swap: save.swap, rotate: save.rotate }), { level: save.level });
    keep();
    reset();
    tint(g.colour, true);
    head();
    g.hands[0].forEach((id) => addCard(id, true));
    place();
    GS.level(1);
    GS.head({ title: 'Dealing', tip: 'Seven cards each.' });
    S.play('shuffle');
    const n = players(), gap = 36 * pace(), mine = shown.slice();
    await wait(260);
    await Promise.all(Array.from({ length: E.HAND * n }, async (_, i) => {
      const s = i % n, r = Math.floor(i / n);
      await wait(i * gap);
      if (i % 2 === 0) S.play('deal');
      await give(s, [s ? g.hands[s][r] : mine[r]], true);
    }));
    const up = E.top(g), spot = pileSpot(up);
    await fly({ id: up, from: { ...L.deck, r: -2 }, to: { x: L.pile.x + spot.x, y: L.pile.y + spot.y, r: spot.r }, up: true, lift: 0.4 });
    toPile(up);
    S.play('slap');
    wave(L.pile.x, L.pile.y, A.PAINT[g.colour][0], L.pw * 3);
    burst(L.pile.x, L.pile.y, 16, { colours: [g.colour], power: 300 });
    await wait(300 * pace());
    loop();
  }
  /** Carries on with the round that was saved. */
  function resume() {
    g = save.round;
    g.hands.forEach((h, s) => { if (h.length === 1) g.called[s] = true; });
    reset();
    g.hands[0].forEach((id) => addCard(id));
    tint(g.colour, true);
    head();
    place();
    g.hands.forEach((h, s) => { if (s) setCount(s, h.length); });
    g.pile.slice(-4).forEach((id, i, a) => toPile(id, i === a.length - 1 ? g.colour : -1));
    GS.level(1);
    loop();
  }

  async function finish() {
    const w = g.over, pts = E.points(g, g.level), won = w === 0, record = won && pts > save.best;
    hush();
    showOwed();
    $('beam').classList.remove('on');
    $('glow').classList.remove('on');
    [...seatsEl.children].forEach((el, i) => { el.classList.remove('now', 'last'); mood(i + 1, i + 1 === w ? 'glad' : 'hurt', 0); });
    save.played++;
    if (won) { save.wins++; save.best = Math.max(save.best, pts); }
    keep();
    if (won) GS.score(pts);
    else GS.fail('lost');
    head();
    if (won) GS.bump('wins');
    if (record) GS.bump('best');
    GS.head({ title: won ? 'You win!' : `${nameOf(w)} wins`, tip: won ? 'Your hand is empty. Well played.' : `${nameOf(w)} played the last card.` });
    say(won ? `You win with ${pts} points` : `${nameOf(w)} wins`);
    S.play(won ? 'win' : 'lose');
    if (won) { confetti(); burst(L.W / 2, L.handTop, 60, { power: 560, size: 8, up: 260, span: 1.3 }); }
    else burst(L.seats[w].x, L.seats[w].y, 36, { power: 380, size: 6 });
    await wait(won ? 1500 : 1300);
    await calm();

    const times = E.TIMES[g.level], value = (h) => h.reduce((sum, id) => sum + E.CARDS[id].pts, 0);
    $('overKick').textContent = record ? 'New best score' : won ? 'First to finish' : 'Round over';
    $('champ').className = 'champ glad';
    $('champ').innerHTML = A.avatar(won ? 'you' : BOTS[w - 1][1]);
    $('overTitle').textContent = won ? 'You win!' : `${nameOf(w)} wins`;
    $('overScore').textContent = won ? '0' : '';
    $('overNote').textContent = !won ? `You had ${plural(g.hands[0].length, 'card')} left. Win a round to score what everyone else is holding.`
      : times > 1 ? `The cards left over are worth ${pts / times}, times ${times} for ${g.level} bots.` : 'The points of every card left over.';
    const rows = g.hands.map((h, s) => ({ s, h, v: value(h) })).sort((a, b) => (b.s === w) - (a.s === w) || a.v - b.v);
    $('overTable').innerHTML = rows.map(({ s, h, v }) => `<li class="${s === w ? 'first glad' : ''}"><span class="who">${A.avatar(s ? BOTS[s - 1][1] : 'you')}</span><span>${nameOf(s)}</span><span class="left" role="img" aria-label="${plural(h.length, 'card')} left"></span><span class="pt">${s === w ? 'Winner' : v}</span></li>`).join('');
    [...$('overTable').children].forEach((li, i) => li.querySelector('.left').append(...rows[i].h.slice().sort((a, b) => order(a) - order(b)).map((id) => card(id))));
    show('overSheet', true);
    if (won) countUp($('overScore'), pts);
  }
  function countUp(el, to) {
    const t0 = performance.now(), mine = life;
    const tick = () => {
      const t = still ? 1 : clamp((performance.now() - t0) / 900, 0, 1);
      if (mine !== life) return;
      el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3)));
      if (t < 1) setTimeout(tick, 30);
    };
    tick();
  }

  // ---------- popups and buttons ----------
  function show(id, open) {
    $(id).hidden = !open;
    if (open) $(id).querySelector('.primary').focus({ preventScroll: true });
    else document.activeElement?.blur();
  }
  const only = (id) => { for (const s of sheets) if (s !== id) $(s).hidden = true; };
  const table = {};
  function setup() {
    Object.assign(table, { players: save.players, level: save.level, stack: save.stack, swap: save.swap, rotate: save.rotate });
    drawSetup();
    $('newTitle').textContent = save.played || going() ? 'New game' : 'Last Card';
    $('newNote').textContent = going() ? 'This starts over. The round you are in is lost.' : 'Match the colour or the number. First to empty their hand wins.';
    $('bBack').hidden = !going();
    $('newFan').innerHTML = '';
    FAN.forEach((id, i) => {
      const el = card(id);
      el.style.transform = at((i - 2) * 38, (i - 2) ** 2 * 4, (i - 2) * 11);
      el.style.animationDelay = i * 50 + 'ms';
      $('newFan').append(el);
    });
    only('newSheet');
    show('newSheet', true);
  }
  const SWITCHES = [['oStack', 'stack'], ['oSwap', 'swap'], ['oRotate', 'rotate']];
  function drawSetup() {
    for (const b of document.querySelectorAll('.seg button')) b.setAttribute('aria-pressed', String(table[b.parentNode.dataset.opt]) === b.dataset.v);
    for (const [id, k] of SWITCHES) $(id).setAttribute('aria-checked', !!table[k]);
  }
  for (const b of document.querySelectorAll('.seg button')) {
    b.onclick = () => { const k = b.parentNode.dataset.opt; table[k] = k === 'players' ? +b.dataset.v : b.dataset.v; drawSetup(); S.play('lift'); };
  }
  for (const [id, k] of SWITCHES) $(id).onclick = () => { table[k] = !table[k]; drawSetup(); S.play('lift'); };
  const deal = () => { only(''); document.activeElement?.blur(); start(); };
  $('bDeal').onclick = () => { Object.assign(save, table); deal(); };
  $('bBack').onclick = () => show('newSheet', false);
  $('bNew').onclick = setup;
  $('bTable').onclick = setup;
  $('bAgain').onclick = deal;
  $('bRules').onclick = () => show('rulesSheet', true);
  $('bGot').onclick = () => show('rulesSheet', false);
  $('rulesSheet').addEventListener('click', (e) => { if (e.target === $('rulesSheet')) show('rulesSheet', false); });
  $('newSheet').addEventListener('click', (e) => { if (e.target === $('newSheet') && going()) show('newSheet', false); });

  const pick = (c, v) => E.CARDS.findIndex((k) => k.c === c && k.v === v);
  const FAN = [pick(0, '7'), pick(1, 'turn'), pick(E.WILD, 'wild'), pick(2, '2'), pick(3, 'plus2')];
  const RULES = [
    [pick(3, '7'), '<b>Match it.</b> Play a card with the same colour, number or symbol. Nothing fits? Draw one.'],
    [pick(0, 'skip'), '<b>Skip.</b> The next player misses a turn.'],
    [pick(2, 'turn'), '<b>Reverse.</b> Play goes the other way round.'],
    [pick(1, 'plus2'), '<b>Draw two.</b> The next player takes two and misses a turn. With stacking on, they can add their own and pass it on.'],
    [pick(E.WILD, 'wild'), '<b>Wild.</b> Fits on anything. You choose the colour.'],
    [pick(E.WILD, 'plus4'), '<b>Wild +4.</b> Choose the colour, and the next player takes four.'],
    [pick(1, '7'), '<b>7 swaps hands.</b> If you switch this on for a new game, whoever plays a 7 must swap all their cards with a player they choose.'],
    [pick(2, '0'), '<b>0 rotates hands.</b> If you switch this on, a 0 passes every hand on to the next player, the way the arrows are turning. Going out on a 7 or a 0 simply wins.'],
    [-1, '<b>Last card!</b> Call it when you play down to one card. If someone notices that you forgot, you take two. Bots forget too, so catch them.'],
  ];
  for (const [c, html] of RULES) {
    const li = document.createElement('li'), pic = document.createElement('span'), p = document.createElement('div');
    if (c < 0) pic.innerHTML = '<span class="one">1</span>';
    else pic.append(card(c));
    p.innerHTML = html;
    li.append(pic, p);
    $('rules').append(li);
  }

  function drawButtons() {
    $('bSound').setAttribute('aria-pressed', save.sound);
    $('soundLabel').textContent = save.sound ? 'Sound' : 'Muted';
    $('bFast').setAttribute('aria-pressed', save.fast);
  }
  $('bSound').onclick = () => { save.sound = S.on = !save.sound; drawButtons(); store(); S.play('turn'); };
  $('bFast').onclick = () => { save.fast = !save.fast; drawButtons(); store(); S.play('lift'); };
  S.on = save.sound;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));

  drawButtons();
  if (whole(save.round)) resume();
  else {
    save.round = null;
    tint(3, true);
    seatRow();
    head();
    place();
    setup();
  }
  GS.onResize(place);
})();
