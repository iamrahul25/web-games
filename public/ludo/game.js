/*
 * Ludo: the board on screen, the die, the pawns on their way and the flow of a game. Rules and bots live in engine.js,
 * drawings in art.js. With friends online (shared/online.js) the server throws the die and moves for everyone, and this
 * page shows it.
 */
(function () {
  'use strict';
  const E = window.LudoEngine, A = window.LudoArt, S = window.LudoSound, GS = window.GS;
  const KEY = 'ludo-v1', $ = (id) => document.getElementById(id);
  const boardEl = $('board'), die = $('die'), tokensEl = $('tokens');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LEVEL_NAMES = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };
  /** Which seats are used by 2, 3 and 4 players, and in which order people take them: two sit opposite each other. */
  const TABLES = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] }, PEOPLE_FIRST = [0, 2, 1, 3];
  /** About how many minutes a game takes, for 2, 3 and 4 players. */
  const MINUTES = { classic: { 2: 5, 3: 9, 4: 14 }, quick: { 2: 3, 3: 5, 4: 8 } };
  const WHERE = [[0, 1], [0, 0], [1, 0], [1, 1]]; // the corner of each seat
  const CROWN = '<path d="M5 18 3.5 8l5 4L12 5.5l3.5 6.5 5-4L19 18z"/>';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${A.STAR}"/></svg>`).join('')}</span>`;

  // ---------- saved progress ----------
  // Bot levels count from 1, like the levels of the other games, and all are open from the start.
  let save = { stars: {}, unlocked: 3, last: 2, people: 1, bots: 3, colour: 0, length: 'classic', fast: false, sound: true, wins: 0, played: 0, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  save.unlocked = 3;
  if (!E.LEVELS[save.last - 1]) save.last = 2;
  if (![1, 2, 3, 4].includes(save.people)) save.people = 1;
  if (![0, 1, 2, 3].includes(save.bots)) save.bots = 3;
  if (![0, 1, 2, 3].includes(save.colour)) save.colour = 0;
  if (!MINUTES[save.length]) save.length = 'classic';
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  // ---------- the game and its time ----------
  /**
   * The game on the board: { g: the engine's game, human: [bool], colours: [0 to 3 per seat], level }. With friends online
   * `human` is only this player, and `net` has the others: { seats: the seat of each chair, names, bots } per seat.
   */
  let G = null, on = false, life = 0;
  const going = () => on && !G.g.over;
  // A game with friends is kept by the server. The one against bots stays saved meanwhile.
  const keep = () => { if (!G.net) { save.game = going() ? G : null; store(); } };
  // Everything that waits belongs to one game. When another game starts, the waits of the old one never finish, so its
  // half-played turn simply stops.
  const hold = (start) => { const mine = life; return new Promise((done) => start((v) => { if (mine === life) done(v); })); };
  const pace = () => (save.fast ? 0.55 : 1);
  const wait = (ms) => hold((done) => setTimeout(done, ms * pace()));
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  /** The game stands still behind a popup and in a hidden tab. */
  const calm = async () => { while (sheetOpen() || document.hidden) await hold((done) => setTimeout(done, 150)); };

  const used = () => [0, 1, 2, 3].filter((s) => G.g.tokens[s]);
  const solo = () => G.human.filter(Boolean).length === 1;
  const colour = (s) => G.colours[s];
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

  // ---------- where things stand ----------
  let shown = []; // per seat, the place each pawn is drawn at; it lags behind the engine while a pawn is on its way
  let pawns = []; // per seat, the four elements
  const at = (x, y) => `translate(${(x * 100).toFixed(1)}%, ${(y * 100).toFixed(1)}%)`;
  /** Column and row for pawn i of a seat at place p. */
  function spot(s, i, p) {
    if (p === E.YARD) { const [x, y] = A.nests(s)[i]; return [x - 0.5, y - 0.56]; }
    if (p < E.HOME) return E.cell(s, p);
    // at home they line up along their side of the middle
    const k = shown[s].slice(0, i).filter((q) => q === E.HOME).length - 1.5;
    return [[7 + k * 0.5, 7.98], [6.02, 7 + k * 0.46], [7 + k * 0.5, 5.94], [7.98, 7 + k * 0.46]][s];
  }
  const keyOf = (s, p) => (p <= E.LAST ? 'r' + E.square(s, p) : `${s}.${p}`);
  /** How pawns share a square: [right, down, size] for each, by how many they are. */
  const SHARE = {
    1: [[0, 0, 1]],
    2: [[-0.2, -0.04, 0.84], [0.2, 0.06, 0.84]],
    3: [[-0.24, -0.1, 0.74], [0.24, -0.1, 0.74], [0, 0.12, 0.74]],
    4: [[-0.23, -0.16, 0.68], [0.23, -0.16, 0.68], [-0.23, 0.14, 0.68], [0.23, 0.14, 0.68]],
  };
  /** Puts every pawn where it belongs and lets those on one square make room for each other. */
  function settlePawns() {
    const groups = new Map();
    for (const s of used()) shown[s].forEach((p, i) => {
      if (p === E.YARD || p === E.HOME) return;
      const k = keyOf(s, p);
      groups.set(k, [...(groups.get(k) || []), [s, i]]);
    });
    for (const s of used()) shown[s].forEach((p, i) => {
      const el = pawns[s][i], [x, y] = spot(s, i, p), group = groups.get(keyOf(s, p)) || [];
      let dx = 0, dy = 0, size = 1;
      if (p === E.HOME) size = 0.62;
      else if (p === E.YARD) size = 1.12;
      else if (group.length > 1) {
        const k = group.findIndex(([a, b]) => a === s && b === i);
        [dx, dy, size] = SHARE[group.length]?.[k] || [((k % 4) - 1.5) * 0.2, (Math.floor(k / 4) - 0.8) * 0.2, 0.5];
      }
      el.style.transform = at(x, y);
      el.style.zIndex = 10 + Math.round((y + dy) * 10);
      el.firstElementChild.style.transform = `translate(${dx * 100}%, ${dy * 100}%) scale(${size})`;
    });
  }

  // ---------- building the table ----------
  function seatCard(s) {
    const el = $('seat' + s);
    el.className = `seat p${colour(s)}${s > 1 ? ' right' : ''}`;
    if (!G.g.tokens[s]) { el.innerHTML = ''; return; }
    el.innerHTML = `<div class="avatar">${A.face(colour(s), isBot(s))}</div><div class="who"><p>${nameOf(s)}</p><span class="pips" role="img"></span></div><div class="tray"></div>`;
    drawPips(s);
  }
  function drawPips(s) {
    const home = shown[s].filter((p) => p === E.HOME).length, box = $('seat' + s).querySelector('.pips');
    box.setAttribute('aria-label', `${home} of ${G.g.goal} tokens home`);
    while (box.children.length < G.g.goal) box.append(document.createElement('i'));
    [...box.children].forEach((x, i) => x.classList.toggle('in', i < home));
  }
  function build() {
    $('face').innerHTML = A.board(G.colours, used());
    shown = G.g.tokens.map((t) => t && t.slice());
    tokensEl.textContent = '';
    $('ranks').textContent = '';
    $('pops').textContent = '';
    $('goals').textContent = '';
    $('lamp').classList.remove('on');
    pawns = G.g.tokens.map((t, s) => t && t.map(() => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = `token p${colour(s)}`;
      el.tabIndex = -1;
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = `<span class="sit"><span class="halo"></span><span class="dark"></span><span class="hop">${A.pawn(colour(s))}</span></span>`;
      tokensEl.append(el);
      return el;
    }));
    for (let s = 0; s < 4; s++) seatCard(s);
    settlePawns();
    G.g.places.forEach((s, i) => rank(s, i));
  }
  function rank(s, place) {
    const b = document.createElement('b');
    b.className = `p${colour(s)}`;
    b.style.setProperty('--x', WHERE[s][0]);
    b.style.setProperty('--y', WHERE[s][1]);
    b.innerHTML = `${place ? '' : `<svg viewBox="0 0 24 24">${CROWN}</svg>`}${['1st', '2nd', '3rd', '4th'][place]}`;
    $('ranks').append(b);
  }
  const moods = [];
  function mood(s, m, ms = 1500) {
    const el = $('seat' + s);
    clearTimeout(moods[s]);
    el.classList.remove('glad', 'hurt');
    el.classList.add(m);
    if (ms) moods[s] = setTimeout(() => el.classList.remove(m), ms);
  }

  // ---------- the die ----------
  /** How the cube has to turn so that a side faces you. */
  const TURNS = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  const SIDES = { 1: '', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };
  let spin = [0, 0], atSeat = 0;
  const cubeAt = ([x, y]) => `rotateX(${x}deg) rotateY(${y}deg)`;
  $('cube').innerHTML = Object.entries(SIDES).map(([n, t]) => `<span class="core" style="transform:${t} translateZ(calc(var(--ds) * .465))"></span>${A.side(+n).replace('<svg ', `<svg style="transform:${t} translateZ(calc(var(--ds) * .5))" `)}`).join('');
  function showSide(n) {
    spin = TURNS[n];
    $('cube').style.transform = cubeAt(spin);
    $('cube').querySelectorAll('.side').forEach((el, i) => el.classList.toggle('up', i === n - 1));
  }
  showSide(6);
  /** Lays the die on the card of the player whose turn it is. */
  function layDie(quiet) {
    const tray = $('seat' + atSeat).querySelector('.tray');
    if (!tray) return;
    die.classList.remove('p0', 'p1', 'p2', 'p3', 'gone');
    die.classList.add(`p${colour(atSeat)}`);
    const a = $('app').getBoundingClientRect(), t = tray.getBoundingClientRect();
    if (quiet) die.style.transition = 'none';
    die.style.translate = `${t.left - a.left + (t.width - die.offsetWidth) / 2}px ${t.top - a.top + (t.height - die.offsetHeight) / 2}px`;
    if (quiet) { void die.offsetWidth; die.style.transition = ''; }
  }
  /** Ends when the animation does. A timer as well: animations stand still in a hidden tab, the game should not hang. */
  const ended = (a, ms) => hold((done) => Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + 300))]).then(() => done()));
  async function tumble(n) {
    const ms = save.fast ? 420 : 680, from = spin, base = TURNS[n];
    if (motion.matches) { showSide(n); await wait(250); return; }
    S.play('roll', ms / 1000);
    const turns = () => (Math.random() < 0.5 ? -1 : 1) * 360 * (Math.random() < 0.4 ? 1 : 2);
    // from the side that shows now, through a few whole turns, to the side that was rolled
    const start = [from[0] + turns(), from[1] + turns()];
    showSide(n);
    const a = $('cube').animate([{ transform: cubeAt(start) }, { transform: cubeAt(base) }], { duration: ms, easing: 'cubic-bezier(0.15, 0.6, 0.35, 1)' });
    $('toss').animate([
      { transform: 'none', easing: 'ease-out' }, { transform: 'translateY(-62%) scale(1.12) rotate(14deg)', offset: 0.3, easing: 'ease-in' },
      { transform: 'none', offset: 0.6, easing: 'ease-out' }, { transform: 'translateY(-16%) scale(1.03)', offset: 0.75, easing: 'ease-in' }, { transform: 'none', offset: 0.9 }, { transform: 'none' },
    ], { duration: ms });
    die.firstElementChild.animate([{ opacity: 1, transform: 'none' }, { opacity: 0.35, transform: 'scale(0.7)', offset: 0.3 }, { opacity: 1, transform: 'none', offset: 0.6 }, { opacity: 1, transform: 'none' }], { duration: ms });
    await ended(a, ms);
  }

  // ---------- pawns on their way ----------
  /** One hop from the pawn's place on the board to another. */
  async function hop(el, from, to, ms, high) {
    el.style.transform = at(...to);
    if (motion.matches) { await wait(30); return; }
    const a = el.animate([{ transform: at(...from) }, { transform: at(...to) }], { duration: ms, easing: 'cubic-bezier(0.4, 0.1, 0.6, 0.9)' });
    el.querySelector('.hop').animate([
      { transform: 'scale(1.08, 0.9)', easing: 'ease-out' }, { transform: `translateY(${-high}%) scale(0.95, 1.07)`, offset: 0.5, easing: 'ease-in' }, { transform: 'scale(1.05, 0.94)', offset: 0.95 }, { transform: 'none' },
    ], { duration: ms });
    el.querySelector('.dark').animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(0.7)', opacity: 0.5 }, { transform: 'none', opacity: 1 }], { duration: ms });
    await ended(a, ms);
  }
  /** A captured pawn runs all the way back and drops into its yard. */
  async function sendHome(s, i, from) {
    const el = pawns[s][i], path = [];
    for (let p = from; p >= 0; p--) path.push(E.cell(s, p));
    shown[s][i] = E.YARD;
    const end = spot(s, i, E.YARD), ms = (260 + Math.min(700, from * 22)) * pace();
    el.style.zIndex = 290;
    el.style.transform = at(...end);
    if (motion.matches) { await wait(120); return; }
    const run = path.map((c, k) => ({ transform: at(...c), offset: (k / Math.max(1, path.length)) * 0.82 }));
    const a = el.animate([...run, { transform: at(...end), offset: 1 }], { duration: ms, easing: 'cubic-bezier(0.35, 0, 0.5, 1)' });
    el.querySelector('.hop').animate([{ transform: 'none' }, { transform: 'translateY(-70%) rotate(-40deg) scale(0.9)', offset: 0.2 }, { transform: 'translateY(-20%) rotate(24deg) scale(0.85)', offset: 0.7 }, { transform: 'none' }], { duration: ms });
    await ended(a, ms);
    S.play('step', 0);
  }
  /** `settled`: with friends online, the server says when nobody is left in the race. */
  async function play(token, settled) {
    const n = G.g.die, m = E.move(G.g, token), s = m.seat, el = pawns[s][token];
    // when no person is left in the race, the bots don't play on among themselves
    if (m.finished && !G.g.over && (G.net ? settled : !E.playing(G.g).some((k) => G.human[k]))) E.settle(G.g);
    keep();
    stopAsking();
    el.style.zIndex = 300;
    el.firstElementChild.style.transform = 'none';
    const step = 150 * pace();
    if (m.from === E.YARD) {
      S.play('out');
      const from = spot(s, token, E.YARD);
      shown[s][token] = m.to;
      await hop(el, from, E.cell(s, 0), 380 * pace(), 110);
      burst(...E.cell(s, 0), 8, [colour(s)], 0.6);
    } else {
      for (let p = m.from + 1; p <= m.to; p++) {
        const from = spot(s, token, p - 1);
        shown[s][token] = p;
        const last = p === m.to;
        await hop(el, from, spot(s, token, p), m.home && last ? step * 2 : step, m.home && last ? 120 : 46);
        if (!last || !(m.hits.length || m.home)) S.play('step', p - m.from - 1);
      }
    }
    const [x, y] = spot(s, token, m.to);
    if (m.hits.length) {
      S.play('hit');
      mood(s, 'glad');
      shake();
      burst(x, y, 22, [colour(m.hits[0][0]), colour(s)], 1.5);
      const lost = [...new Set(m.hits.map(([o]) => o))];
      for (const o of lost) mood(o, 'hurt', 2200);
      status(`${tag(s)} captured ${lost.map(tag).join(' and ').replace(/>You</g, '>you<')}!`);
      await Promise.all(m.hits.map(([o, i]) => sendHome(o, i, shown[o][i])));
    } else if (m.home) {
      S.play('home');
      mood(s, 'glad');
      burst(x, y, 30, [colour(s), colour(s), 4], 1.7);
      drawPips(s);
      if (!m.finished) status(`${tag(s)} brought one home!`);
    } else if (m.from >= 0 && m.to <= E.LAST && E.isSafe(E.square(s, m.to))) S.play('safe');
    settlePawns();
    say(`${nameOf(s)} rolled ${n}${m.from === E.YARD ? ' and brought a token out' : m.home ? ' and brought a token home' : ` and moved to ${place(s, m.to)}`}${m.hits.length ? `, capturing ${[...new Set(m.hits.map(([o]) => nameOf(o)))].join(' and ')}` : ''}.`);
    if (m.finished) {
      const won = G.g.places.indexOf(s);
      rank(s, won);
      if (G.human[s]) { confetti(); S.play('win'); }
      if (!G.g.over) {
        status(`${tag(s)} ${you(s) ? 'are' : 'is'} home ${['first', 'second', 'third'][won]}!`);
        await wait(1500);
      }
    } else if (m.hits.length || m.home) await wait(350);
    else await wait(60);
  }
  const place = (s, p) => (p === E.HOME ? 'home' : p > E.LAST ? `square ${p - E.LAST} of the home column` : `square ${p + 1} of 51${E.isSafe(E.square(s, p)) ? ', safe' : ''}`);

  // ---------- asking a person ----------
  let rolling = null, picking = null, options = [], byKey = false;
  function stopAsking() {
    rolling = picking = null;
    options = [];
    die.classList.remove('ask');
    die.setAttribute('aria-disabled', 'true');
    for (const s of used()) $('seat' + s).classList.remove('mine');
    $('goals').textContent = '';
    for (const el of tokensEl.children) {
      el.classList.remove('can', 'sel');
      el.tabIndex = -1;
      el.setAttribute('aria-hidden', 'true');
    }
  }
  const askRoll = (s) => hold((done) => {
    die.classList.add('ask');
    die.removeAttribute('aria-disabled');
    $('seat' + s).classList.add('mine');
    rolling = () => { stopAsking(); done(); };
  });
  const askPick = (s) => hold((done) => {
    options = E.choices(G.g).map((i) => {
      const from = G.g.tokens[s][i], to = E.target(from, G.g.die), goal = document.createElement('i'), el = pawns[s][i], hits = E.hitsAt(G.g, s, to);
      const [x, y] = E.cell(s, to);
      goal.className = `p${colour(s)}${to > E.LAST || to === 0 ? ' own' : ''}${hits.length ? ' hit' : ''}`;
      goal.style.setProperty('--x', x);
      goal.style.setProperty('--y', y);
      $('goals').append(goal);
      el.classList.add('can');
      el.tabIndex = 0;
      el.removeAttribute('aria-hidden');
      el.setAttribute('aria-label', `${from === E.YARD ? 'Bring a token out' : `Token on ${place(s, from)}, moves to ${place(s, to)}`}${hits.length ? `, captures ${nameOf(hits[0][0])}` : ''}`);
      return { i, el, goal, to: [x, y], from: spot(s, i, from) };
    });
    picking = (i) => done(i);
    if (byKey) options[0].el.focus();
  });
  function light(o) {
    for (const k of options) { k.el.classList.toggle('sel', k === o); k.goal.classList.toggle('over', k === o); }
  }
  const choose = (o) => { if (picking && o) { const f = picking; picking = null; f(o.i); } };
  /** The pawn (or the square it would go to) nearest to a point on the screen, so fingers needn't be exact. */
  function nearest(cx, cy, reach = 1.25) {
    const b = boardEl.getBoundingClientRect(), x = ((cx - b.left) / b.width) * 15 - 0.5, y = ((cy - b.top) / b.height) * 15 - 0.5;
    let best = null, far = reach;
    for (const o of options) {
      const d = Math.min(Math.hypot(o.from[0] - x, o.from[1] - 0.15 - y), Math.hypot(o.to[0] - x, o.to[1] - y) + 0.15);
      if (d < far) { far = d; best = o; }
    }
    return best;
  }
  const tapRoll = () => { if (rolling) { const f = rolling; rolling = null; f(); } };
  boardEl.addEventListener('click', (e) => {
    if (!picking) return;
    const own = e.detail === 0 && options.find((o) => o.el === e.target.closest('.token'));
    choose(own || (e.detail ? nearest(e.clientX, e.clientY) : null));
  });
  boardEl.addEventListener('pointermove', (e) => { if (picking && e.pointerType === 'mouse') { const o = nearest(e.clientX, e.clientY); light(o); boardEl.style.cursor = o ? 'pointer' : ''; } else boardEl.style.cursor = ''; });
  boardEl.addEventListener('pointerleave', () => light(null));
  tokensEl.addEventListener('focusin', (e) => { if (picking && byKey) light(options.find((o) => o.el === e.target)); });
  die.addEventListener('click', tapRoll);
  for (let s = 0; s < 4; s++) $('seat' + s).addEventListener('click', () => { if (s === atSeat) tapRoll(); });

  addEventListener('pointerdown', () => { byKey = false; }, true);
  addEventListener('keydown', (e) => {
    byKey = true;
    if (e.ctrlKey || e.metaKey || e.altKey || sheetOpen()) return;
    const onButton = e.target.closest?.('button'), idle = !onButton || onButton === die || onButton.classList.contains('token');
    if (e.key.startsWith('Arrow') && picking) {
      e.preventDefault();
      const k = options.findIndex((o) => o.el.classList.contains('sel')), by = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : -1;
      options[k < 0 ? 0 : (k + by + options.length) % options.length].el.focus();
    } else if ((e.key === ' ' || e.key === 'Enter') && idle) {
      if (rolling) { e.preventDefault(); if (!e.repeat) tapRoll(); }
      else if (picking && !options.some((o) => o.el === onButton)) { e.preventDefault(); options[0].el.focus(); }
      else if (!picking) e.preventDefault();
    }
  });

  // ---------- a turn ----------
  let lit = -1;
  function showTurn(s) {
    const c = colour(s), fresh = s !== lit;
    lit = s;
    for (const k of used()) $('seat' + k).classList.toggle('now', k === s);
    const lamp = $('lamp');
    lamp.className = `lamp on p${c}`;
    lamp.style.setProperty('--x', WHERE[s][0]);
    lamp.style.setProperty('--y', WHERE[s][1]);
    atSeat = s;
    layDie();
    return fresh;
  }
  /** Asks for the die. */
  function askDie(s, fresh) {
    if (fresh) S.play('turn');
    status(solo() ? (fresh ? 'Your turn. Tap the die' : 'Roll again!') : fresh ? `${tag(s)}, roll the die` : `${tag(s)}, roll again!`);
    say(`${you(s) ? 'Your turn' : `${nameOf(s)}'s turn`}. Press Space to roll.`);
    return askRoll(s);
  }
  /** Asks which token moves. */
  function askToken(s) {
    status(solo() ? 'Choose a token' : `${tag(s)}, choose a token`);
    say(`${you(s) ? 'You' : nameOf(s)} rolled ${G.g.die}. Choose one of ${E.choices(G.g).length} tokens with the arrow keys.`);
    return askPick(s);
  }
  /** Shows a roll. True when the player can move with it. */
  async function show(r, waiting) {
    const s = r.seat, human = G.human[s];
    await tumble(r.die);
    if (r.burnt) {
      S.play('lost');
      mood(s, 'hurt');
      pop(s, 'Three sixes!');
      status('Three sixes: the turn is lost');
      say(`${nameOf(s)} rolled a third six and lost the turn.`);
      await wait(1200);
      return false;
    }
    if (r.stuck) {
      if (human) S.play('no');
      status(r.die === 6 ? 'No move, but a six rolls again' : human ? (waiting ? 'Only a 6 brings a token out' : `No token can move ${r.die}`) : `${tag(s)} can't move`);
      say(`${nameOf(s)} rolled ${r.die} and can't move.`);
      await wait(human ? 800 : 420);
      return false;
    }
    if (r.die === 6) S.play('six');
    return true;
  }
  const allIn = (s) => G.g.tokens[s].every((p) => p === E.YARD || p === E.HOME);
  async function turn() {
    const g = G.g, s = g.turn, human = G.human[s], fresh = showTurn(s), waiting = allIn(s);
    if (!g.die) {
      if (human) await askDie(s, fresh);
      else {
        status(fresh ? `${tag(s)} is rolling` : `${tag(s)} rolls again`);
        await wait(fresh ? 420 : 260);
        await calm();
      }
      const r = E.roll(g);
      keep();
      if (!(await show(r, waiting))) return;
    } else showSide(g.die);
    const all = E.choices(g);
    let token;
    if (!human) {
      await wait(200);
      token = E.think(g, G.level);
    } else if (all.length < 2) {
      await wait(160);
      token = all[0];
    } else token = await askToken(s);
    await play(token);
  }
  async function loop() {
    while (going()) { await calm(); await turn(); }
    await finish();
  }

  // ---------- starting and ending ----------
  function table({ people, bots, colour: first, length }) {
    const seats = TABLES[people + bots], chairs = PEOPLE_FIRST.filter((s) => seats.includes(s)).slice(0, people);
    return { g: E.fresh({ seats, quick: length === 'quick' }), human: [0, 1, 2, 3].map((s) => chairs.includes(s)), colours: [0, 1, 2, 3].map((s) => (first + s) % 4), level: E.LEVELS[save.last - 1] };
  }
  function reset() {
    life++;
    rolling = picking = null;
    options = [];
    bits = [];
    lit = -1;
    moods.forEach(clearTimeout);
    build();
    stopAsking();
  }
  function report() { GS.level(solo() ? E.LEVELS.indexOf(G.level) + 1 : 0); }
  async function start() {
    G = table(save);
    on = true;
    reset();
    keep();
    report();
    await opening();
    loop();
  }
  /** The players come in, and whoever starts gets the die. */
  async function opening() {
    const first = G.g.turn;
    atSeat = first;
    layDie(true);
    status(`${tag(first)} ${you(first) ? 'go' : 'goes'} first`);
    // the pawns drop in, one player after another
    if (!motion.matches) used().forEach((s, k) => pawns[s].forEach((el, i) => el.querySelector('.hop').animate([{ transform: 'translateY(-160%)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.7 }, { transform: 'scale(1.12, 0.86)', offset: 0.82 }, { transform: 'none' }], { duration: 420, delay: k * 90 + i * 45, fill: 'backwards', easing: 'ease-in' })));
    used().forEach((s, k) => setTimeout(() => S.play('step', k * 2), 300 + k * 110));
    await wait(1300);
  }
  function resume() {
    G = save.game;
    on = true;
    reset();
    report();
    atSeat = G.g.turn;
    layDie(true);
    loop();
  }

  // ---------- with friends online ----------
  function seatNames(chairs) {
    const { seats } = G.net;
    G.net.names = [0, 1, 2, 3].map((s) => chairs[seats.indexOf(s)]?.name || '');
    G.net.bots = [0, 1, 2, 3].map((s) => !!(chairs[seats.indexOf(s)]?.bot || chairs[seats.indexOf(s)]?.away));
  }
  const net = window.Online?.game({
    slug: 'ludo', title: 'Ludo',
    options: [
      { key: 'length', label: 'Game', values: [['classic', 'Classic', '4 tokens home'], ['quick', 'Quick', '2 tokens home']] },
      { key: 'bots', label: 'Add bots', values: [[0, 'None'], [1, '1'], [2, '2']] },
    ],
    face: (i, bot, n) => A.face((TABLES[n] || TABLES[4])[i], bot),
    async start({ me, chairs, state, fresh }) {
      const seats = TABLES[chairs.length];
      G = { g: state, human: [0, 1, 2, 3].map((s) => s === seats[me]), colours: [0, 1, 2, 3], level: 'normal', net: { seats } };
      seatNames(chairs);
      on = true;
      for (const d of document.querySelectorAll('dialog.sheet[open]')) d.close();
      reset();
      GS.level(0);
      atSeat = G.g.turn;
      layDie(true);
      if (fresh) { await opening(); return; }
      if (G.g.die) showSide(G.g.die);
      if (!G.g.over) { showTurn(G.g.turn); status(`${tag(G.g.turn)}${you(G.g.turn) ? 'r turn' : ' is playing'}`); }
    },
    async step({ die: n, token, settled }) {
      const s = G.g.turn, waiting = allIn(s);
      stopAsking();
      if (showTurn(s) && !G.human[s]) status(`${tag(s)} is playing`);
      if (n) {
        if (!(await show(E.roll(G.g, () => n), waiting))) { next(); return; }
      }
      if (token !== undefined) { await play(token, settled); next(); } else if (!G.human[s]) status(`${tag(s)} chooses a token`);
    },
    async ask() {
      const s = G.g.turn, mine = G;
      stopAsking();
      const fresh = showTurn(s) || G.net.told !== s;
      G.net.told = s;
      const move = G.g.die ? { token: await askToken(s) } : (await askDie(s, fresh), { roll: true });
      if (G !== mine) return;
      stopAsking();
      net.act(move);
    },
    seats({ chairs }) {
      seatNames(chairs);
      for (const s of used()) {
        const el = $('seat' + s);
        el.querySelector('.who p').textContent = nameOf(s);
        el.querySelector('.avatar').innerHTML = A.face(colour(s), isBot(s));
      }
    },
    end: () => finish(),
    home() { on = false; opened(); },
  });
  /** The die goes on to the next player. */
  function next() {
    if (G.g.over) return;
    const s = G.g.turn;
    if (!G.human[s]) G.net.told = -1;
    if (showTurn(s) && !G.human[s]) status(`${tag(s)} is playing`);
  }
  const whole = (x) => x && E.valid(x.g) && E.LEVELS.includes(x.level) && Array.isArray(x.human) && x.human.length === 4 && x.human.some(Boolean)
    && Array.isArray(x.colours) && x.colours.slice().sort().join() === '0,1,2,3' && x.g.tokens.every((t, s) => t || !x.human[s]);

  async function finish() {
    const g = G.g, me = G.human.indexOf(true), alone = solo(), at1 = g.places.indexOf(me), online = !!G.net, stars = alone && !online ? g.places.length - 1 - at1 : 0, last = alone && at1 === g.places.length - 1;
    on = false;
    for (const s of used()) { $('seat' + s).classList.remove('now'); mood(s, g.places[0] === s || (you(s) && !last) ? 'glad' : g.places.at(-1) === s ? 'hurt' : 'calm', 0); }
    $('lamp').classList.remove('on');
    die.classList.add('gone');
    if (alone && !online) {
      const id = E.LEVELS.indexOf(G.level) + 1;
      save.played++;
      if (!at1) save.wins++;
      if (stars) {
        save.stars[id] = Math.max(save.stars[id] || 0, stars);
        GS.win(stars, { moves: g.rolls[me].reduce((a, b) => a + b, 0) });
      } else GS.fail('lost');
    }
    keep();
    const title = !alone ? `${nameOf(g.places[0])} wins!` : !at1 ? 'You win!' : at1 === g.places.length - 1 ? (g.places.length === 2 ? `${nameOf(g.places[0])} wins` : 'Last one home') : ['', 'Second place', 'Third place'][at1];
    status(title);
    say(title);
    if (last) S.play('lose');
    await wait(!alone || !at1 ? 1700 : 1100);
    if (!online) await calm();
    const top = alone ? me : g.places[0], crown = alone ? !at1 : true;
    const note = !alone || online ? '' : !at1 ? 'First home, and a star for every bot behind you.' : stars ? 'One star for every bot you finished ahead of.' : 'Finish ahead of a bot to earn a star.';
    $('overCard').innerHTML = `
      <div class="headline"><div class="champ ${last ? 'hurt' : 'glad'}">${A.face(colour(top), isBot(top))}${crown ? `<svg class="crown" viewBox="0 0 24 24">${CROWN}</svg>` : ''}</div>
      <h2 id="overTitle">${title}</h2>
      ${alone && !online ? starRow(stars, true) : ''}${note ? `<p class="note">${note}</p>` : ''}</div>
      <table class="table"><thead><tr><th>Player</th><th>Captures</th><th>Sixes</th></tr></thead><tbody>${g.places.map((s, i) => `<tr class="p${colour(s)}${G.human[s] ? ' you' : ''}"><td><i>${i + 1}</i>${A.face(colour(s), isBot(s))}${nameOf(s)}</td><td>${g.hits[s]}</td><td>${g.rolls[s][5]} of ${g.rolls[s].reduce((a, b) => a + b, 0)} rolls</td></tr>`).join('')}</tbody></table>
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
  /** Little marks fly off a square of the board. */
  function burst(x, y, n, colours, power) {
    if (motion.matches) return;
    const b = boardEl.getBoundingClientRect(), u = b.width / 15;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = u * 6 * power * (0.3 + Math.random() * 0.8);
      bits.push({ x: b.left + (x + 0.5) * u, y: b.top + (y + 0.4) * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v - u * 3, r: Math.random() * 6, vr: (Math.random() - 0.5) * 12, c: colours[i % colours.length], l: Math.random() < 0.4 ? 1 : 0, s: u * 0.017 * (0.7 + Math.random() * 0.8), t: 0, span: 0.5 + Math.random() * 0.5, g: u * 22 });
    }
    go();
  }
  function confetti() {
    if (motion.matches) return;
    for (let i = 0; i < 160; i++) bits.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * 0.8, vx: (Math.random() - 0.5) * 70, vy: 170 + Math.random() * 190, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, c: i % 5, l: i % 3 ? 0 : 1, s: 0.45 + Math.random() * 0.45, t: 0, span: 4.5, g: 40, flip: Math.random() * 6 });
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
  function shake() {
    if (motion.matches) return;
    boardEl.animate([0, -1, 0.8, -0.6, 0.4, -0.2, 0].map((v, i) => ({ transform: `translate(${v * 0.9}%, ${(i % 2 ? 0.5 : -0.4) * v}%)` })), { duration: 340, easing: 'ease-out' });
  }
  /** A word over a player's yard. */
  function pop(s, text) {
    const b = document.createElement('b');
    b.className = `p${colour(s)}`;
    b.textContent = text;
    b.style.setProperty('--x', WHERE[s][0] ? 11 : 4);
    b.style.setProperty('--y', WHERE[s][1] ? 12 : 3);
    $('pops').append(b);
    setTimeout(() => b.remove(), 1150);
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
    for (const k of ['people', 'bots', 'colour', 'length', 'last']) pick[k] = save[k];
    const busy = going();
    $('newTitle').textContent = busy ? 'New game' : 'Ludo';
    $('newNote').textContent = busy ? 'The game you are in will be lost.' : 'Roll, race, and bring your tokens home.';
    $('bBack').hidden = !busy;
    drawSetup();
    open('newSheet');
  }
  function drawSetup() {
    pick.bots = clamp(pick.bots, pick.people === 1 ? 1 : 0, 4 - pick.people);
    const button = (key, v, html, more = '') => `<button type="button" data-v="${v}" aria-pressed="${pick[key] === v}"${more}>${html}</button>`;
    const row = (opt, html) => { const el = document.querySelector(`[data-opt="${opt}"]`), i = [...el.children].indexOf(document.activeElement); el.innerHTML = html; if (i >= 0) el.children[i].focus(); };
    row('people', [1, 2, 3, 4].map((n) => button('people', n, n)).join(''));
    row('bots', [0, 1, 2, 3].map((n) => button('bots', n, n, n + pick.people < 2 || n + pick.people > 4 ? ' disabled' : '')).join(''));
    row('level', E.LEVELS.map((l, i) => button('last', i + 1, `${LEVEL_NAMES[l]}${starRow(save.stars[i + 1] || 0)}`, pick.bots ? '' : ' disabled')).join(''));
    row('colour', [0, 1, 2, 3].map((c) => button('colour', c, A.pawn(c), ` class="p${c}" aria-label="${A.NAMES[c]}"`)).join(''));
    row('length', [['classic', 'Classic', '4 tokens home'], ['quick', 'Quick', '2 tokens home']].map(([k, n, m]) => button('length', k, `${n}<small>${m}</small>`)).join(''));
    $('oColour').textContent = pick.people > 1 ? 'First colour' : 'Your colour';
    const T = table(pick), one = pick.people === 1;
    $('crew').innerHTML = TABLES[players()].map((s) => `<div>${A.face(T.colours[s], !T.human[s])}${T.human[s] ? (one ? 'You' : A.NAMES[T.colours[s]]) : A.BOTS[T.colours[s]]}</div>`).join('');
    $('newHint').textContent = `${one ? 'You get a star for every bot you finish ahead of.' : 'Pass the device on: the die goes to whoever is next.'} About ${MINUTES[pick.length][players()]} minutes.`;
    if (!on) preview(T);
  }
  /** Before the first game, the board behind the popup already shows the choice. */
  function preview(T) { G = T; atSeat = 0; reset(); layDie(true); status(''); }
  for (const seg of document.querySelectorAll('.seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      const k = seg.dataset.opt === 'level' ? 'last' : seg.dataset.opt;
      pick[k] = k === 'length' ? b.dataset.v : +b.dataset.v;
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

  const icon = (d, cls = 'p3') => `<svg viewBox="-12 -12 24 24" class="${cls}">${d}</svg>`;
  const RULES = [
    [A.side(6, 'up'), '<b>Roll a 6 to start.</b> It brings a token out of your yard. Then move clockwise round the board, as many squares as you rolled.'],
    [`<span class="p0">${A.pawn(0)}</span>`, '<b>Capture.</b> Land on another colour and all its tokens there go back to their yard.'],
    [icon(`<path d="${A.STAR}" fill="var(--star)"/>`), '<b>Stars are safe.</b> Nobody is captured on the eight star squares. Tokens can share any square, and they never block the way.'],
    [icon('<path d="M8 1a8 8 0 1 1-2.5-6.5M6-10v5H1" fill="none" stroke="var(--go)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'), '<b>Roll again</b> after a 6, after a capture and when a token gets home. A third 6 in a row loses the turn.'],
    [icon(`<g fill="#ffd04d" stroke="#b07a10" stroke-linejoin="round" transform="translate(-12 -12)">${CROWN}</g>`), '<b>Bring them home.</b> After one lap a token turns into its own column. The last step needs the exact number. All four tokens home wins.'],
    [`<span class="p2">${A.pawn(2)}</span>`, '<b>Quick game.</b> One token is already out, and two tokens home are enough.'],
  ];
  $('rules').innerHTML = RULES.map(([pic, html]) => `<li><span class="pic">${pic}</span><span>${html}</span></li>`).join('');

  function drawButtons() { $('bSound').setAttribute('aria-pressed', save.sound); $('bFast').setAttribute('aria-pressed', save.fast); }
  $('bSound').onclick = () => { save.sound = !save.sound; S.set(save.sound); drawButtons(); store(); S.play('turn'); };
  $('bFast').onclick = () => { save.fast = !save.fast; drawButtons(); store(); S.play('click'); };
  S.set(save.sound);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));
  new ResizeObserver(() => { if (!G.g.over) layDie(true); }).observe($('app'));

  drawButtons();
  /** The game as it opens: the one that was left unfinished, or a new one. */
  function opened() {
    if (whole(save.game)) resume();
    else { save.game = null; setup(); }
  }
  if (net?.invited) preview(table(save));
  else opened();
  $('bFriends').hidden = !net;
})();
