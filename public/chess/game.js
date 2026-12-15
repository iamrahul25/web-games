/*
 * Chess: the board, the clocks, the bots' moves, the score and the review. The rules live in engine.js; `E` always
 * holds the latest position of the game, while `view` says which earlier one is on screen.
 */
(function () {
  'use strict';
  const E = window.Chess, BOTS = window.ChessBots, S = window.ChessSound, GS = window.GS;
  const KEY = 'chess-v1', $ = (id) => document.getElementById(id);
  const KIND = '.PNBRQK', POINTS = [0, 1, 3, 3, 5, 9, 0], SQUARES = [];
  for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) SQUARES.push(r * 16 + f);
  const code = (p) => (p >> 3 ? 'b' : 'w') + KIND[p & 7];
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const starRow = (n, d) => [0, 1, 2].map((i) => `<svg viewBox="0 0 24 24" aria-hidden="true"${i < n ? ' class="on"' : ''}${d ? ` style="--d:${0.5 + i * 0.22}s"` : ''}><use href="#i-star"/></svg>`).join('');

  /** Time controls: milliseconds for each player, added per move, and the extra points for winning at that speed. */
  const TIMES = {
    m1: { label: '1 min', ms: 60e3, add: 0, bonus: 300 },
    m3: { label: '3 | 2', ms: 180e3, add: 2e3, bonus: 220 },
    m5: { label: '5 min', ms: 300e3, add: 0, bonus: 160 },
    m10: { label: '10 min', ms: 600e3, add: 0, bonus: 100 },
    m15: { label: '15 | 10', ms: 900e3, add: 10e3, bonus: 50 },
    free: { label: 'No clock', ms: 0, add: 0, bonus: 0 },
  };
  const THEMES = { meadow: 'Meadow', walnut: 'Walnut', harbour: 'Harbour', graphite: 'Graphite', plum: 'Plum' };
  const SWITCHES = { sound: 'Sound', dots: 'Show where a piece can go', coords: 'Letters and numbers on the board', chat: 'Bots say something now and then' };
  const WHY = { mate: 'by checkmate', time: 'on time', resign: 'by resignation', stalemate: 'by stalemate', material: 'not enough pieces to win', fifty: 'fifty moves without progress', threefold: 'the same position three times' };

  // ---------- saved progress ----------
  // stars and last are counted from 1, like the levels of the other games. Every bot is open from the start.
  let save = { stars: {}, unlocked: BOTS.length, last: 1, best: {}, record: {}, rating: 800, rated: 0, color: 'w', time: 'm10', theme: 'meadow', sound: true, dots: true, coords: true, chat: true, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  save.unlocked = BOTS.length;
  if (!BOTS[save.last - 1]) save.last = 1;
  if (!TIMES[save.time]) save.time = 'm10';
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  const book = window.ChessBook.build(E);
  E.load();

  // ---------- state ----------
  let G = null; // the game: bot, you (0 white, 1 black), time, moves, clocks, used, log, hints, undos, over
  let boards = [], sans = [], names = [], view = 0;
  let flipped = false, picked = -1, targets = [], ahead = null, tip = null, cursor = -1, hover = -1;
  let paints = new Set(), drawn = [], drag = null, judged = null, busy = false;

  const snapshot = () => Uint8Array.from({ length: 128 }, (_, i) => (i & 0x88 ? 0 : E.at(i)));
  const live = () => G && !G.over;
  const yourTurn = () => live() && E.turn() === G.you;
  const colX = (sq) => (flipped ? 7 - (sq & 7) : sq & 7);
  const rowY = (sq) => (flipped ? sq >> 4 : 7 - (sq >> 4));
  const put = (el, sq) => { el.style.setProperty('--x', colX(sq)); el.style.setProperty('--y', rowY(sq)); return el; };
  const make = (tag, cls, sq) => { const el = document.createElement(tag); if (cls) el.className = cls; if (sq !== undefined) put(el, sq); return el; };
  const speak = (text) => { $('say').textContent = text; };
  let toastTimer = 0;
  function toast(text) {
    $('toast').textContent = text;
    $('toast').classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200);
  }

  // ---------- pieces ----------
  let pieces = new Map(); // square -> element
  /** Shows a position: pieces that moved slide, pieces that are gone fade. `drop` is a square the hand already reached. */
  function place(board, drop = -1) {
    const next = new Map(), spare = [], home = $('pieces');
    for (const [sq, el] of pieces) if (board[sq] === el.piece) next.set(sq, el); else spare.push({ sq, el });
    const nearest = (sq, want) => {
      let best = null, far = 99;
      for (const s of spare) {
        if (s.el.piece !== want) continue;
        const d = Math.max(Math.abs((s.sq & 7) - (sq & 7)), Math.abs((s.sq >> 4) - (sq >> 4)));
        if (d < far) { far = d; best = s; }
      }
      if (best) spare.splice(spare.indexOf(best), 1);
      return best;
    };
    for (const sq of SQUARES) {
      const p = board[sq];
      if (!p || next.has(sq)) continue;
      let s = nearest(sq, p), grow = false;
      // a pawn that reaches the last row becomes the new piece there
      if (!s && sq >> 4 === (p >> 3 ? 0 : 7) && (p & 7) !== 1) { s = nearest(sq, (p & 8) | 1); grow = !!s; }
      if (!s) {
        const el = make('div', `pc in ${code(p)}`, sq);
        el.piece = p;
        home.append(el);
        next.set(sq, el);
        continue;
      }
      const el = s.el;
      el.classList.remove('in', 'deal');
      el.classList.toggle('now', sq === drop);
      el.classList.add('slide');
      put(el, sq);
      clearTimeout(el.timer);
      el.timer = setTimeout(() => el.classList.remove('slide', 'now'), 260);
      if (grow) {
        el.piece = p;
        setTimeout(() => { el.className = `pc grown ${code(el.piece)}`; }, sq === drop ? 0 : 170);
      }
      next.set(sq, el);
    }
    for (const { el } of spare) { el.classList.add('out'); setTimeout(() => el.remove(), 420); }
    pieces = next;
  }
  /** Puts the pieces on the board one after another. */
  function deal(board) {
    $('pieces').textContent = '';
    pieces = new Map();
    for (const sq of SQUARES) {
      const p = board[sq];
      if (!p) continue;
      const el = make('div', `pc deal ${code(p)}`, sq);
      el.style.setProperty('--d', `${(colX(sq) + (rowY(sq) % 6) * 1.6) * 0.022}s`);
      el.piece = p;
      $('pieces').append(el);
      pieces.set(sq, el);
    }
  }
  function turnBoard(to) {
    flipped = to;
    $('app').classList.toggle('flipped', flipped);
    for (const [sq, el] of pieces) put(el, sq);
    let out = '';
    for (let i = 0; i < 8; i++) {
      const f = flipped ? 7 - i : i, r = flipped ? i : 7 - i;
      out += `<span class="r" style="top:${i * 12.5 + 0.8}%;--c:var(--${i % 2 ? 'light' : 'dark'})">${r + 1}</span><span class="f" style="left:${i * 12.5 + 10.4}%;--c:var(--${i % 2 ? 'dark' : 'light'})">${'abcdefgh'[f]}</span>`;
    }
    $('coords').innerHTML = out;
  }

  // ---------- everything drawn over and under the pieces ----------
  function arrow(from, to, cls = '') {
    const x1 = colX(from) + 0.5, y1 = rowY(from) + 0.5, x2 = colX(to) + 0.5, y2 = rowY(to) + 0.5;
    const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, w = 0.1, h = 0.26, neck = len - 0.42;
    const at = (a, b) => `${(x1 + ux * a - uy * b).toFixed(3)} ${(y1 + uy * a + ux * b).toFixed(3)}`;
    return `<path class="${cls}" d="M${at(0.32, w)}L${at(neck, w)}L${at(neck, h)}L${at(len - 0.04, 0)}L${at(neck, -h)}L${at(neck, -w)}L${at(0.32, -w)}Z"/>`;
  }
  function paint() {
    const marks = [], board = boards[view], now = view === boards.length - 1;
    const mark = (cls, sq) => marks.push(make('i', cls, sq));
    const m = G && view ? G.moves[view - 1] : 0;
    if (m) { mark('last', m & 127); mark('last', m >> 7 & 127); }
    for (const sq of paints) mark('paint', sq);
    if (now && ahead) { mark('pre', ahead.from); mark('pre', ahead.to); }
    if (picked >= 0) mark('sel', picked);
    if (now && tip) { mark('tip', tip & 127); mark('tip', tip >> 7 & 127); }
    if (G && view && /[+#]/.test(sans[view - 1])) {
      const king = 6 | (view % 2 ? 8 : 0);
      mark('chk', SQUARES.find((sq) => board[sq] === king));
    }
    if (hover >= 0) mark('over', hover);
    if (cursor >= 0) mark('cur', cursor);
    $('marks').replaceChildren(...marks);
    $('dots').replaceChildren(...targets.map((sq) => make('i', board[sq] ? 'hit' : '', sq)));

    let lines = drawn.map(([a, b]) => arrow(a, b)).join('');
    if (now && tip) lines += arrow(tip & 127, tip >> 7 & 127, 'best');
    const note = judged?.done && m ? judged.notes[view - 1] : null;
    if (note && !['best', 'book'].includes(note.kind) && judged[view - 1].best) lines += arrow(judged[view - 1].best & 127, judged[view - 1].best >> 7 & 127, 'best');
    $('arrows').innerHTML = lines;

    const badges = [];
    const badge = (sq, html, color) => {
      const el = make('i', colX(sq) === 7 || rowY(sq) === 0 ? 'edge' : '', sq);
      el.innerHTML = `<b style="--k:${color}">${html}</b>`;
      badges.push(el);
    };
    if (note) badge(m >> 7 & 127, GRADES[note.kind].sign, GRADES[note.kind].color);
    else if (G?.over && now) {
      const king = (c) => SQUARES.find((sq) => board[sq] === (6 | c << 3)), w = G.over.winner;
      if (w < 0) { badge(king(0), '½', '#77736b'); badge(king(1), '½', '#77736b'); }
      else { badge(king(w), '<svg viewBox="0 0 24 24"><path d="M4 18h16M5 15 3.5 7l5 4L12 5l3.5 6 5-4L19 15z"/></svg>', '#5d8f33'); badge(king(w ^ 1), G.over.why === 'mate' ? '#' : G.over.why === 'time' ? icon('clock') : icon('flag'), '#c8372d'); }
    }
    $('badges').replaceChildren(...badges);
    const can = live() && now;
    $('board').classList.toggle('can', can);
  }
  function burst(sq) {
    const el = make('div', 'ring', sq);
    $('board').append(el);
    setTimeout(() => el.remove(), 700);
  }

  // ---------- the two bars ----------
  const bars = [$('foeBar'), $('myBar')];
  const barOf = (c) => bars[(c === 1) === !flipped ? 0 : 1]; // black sits at the top unless the board is turned
  const botSide = () => (G ? G.you ^ 1 : save.color === 'b' ? 0 : 1);
  function drawBars() {
    const b = BOTS[G ? G.bot : save.last - 1], bot = botSide();
    for (const c of [0, 1]) {
      const who = c === bot
        ? `<div class="face"><img src="art/${b.id}.svg" alt=""></div><div class="who"><p>${b.name} <span>${b.rating}</span><i class="think"><i></i><i></i><i></i></i></p><div class="won"></div></div>`
        : `<div class="face you"><img src="art/${c ? 'b' : 'w'}P.svg" alt=""></div><div class="who"><p>You <span>${save.rating}</span></p><div class="won"></div></div>`;
      barOf(c).innerHTML = `${who}<div class="clock">${icon('clock')}<span></span></div>`;
    }
    drawTaken();
    drawClocks();
  }
  function drawTaken() {
    const board = boards[view] || boards[0], have = [new Uint8Array(7), new Uint8Array(7)], START = [0, 8, 2, 2, 2, 1, 1];
    let lead = 0;
    for (const sq of SQUARES) if (board[sq]) { have[board[sq] >> 3][board[sq] & 7]++; lead += (board[sq] >> 3 ? -1 : 1) * POINTS[board[sq] & 7]; }
    for (const c of [0, 1]) {
      let html = '';
      for (let t = 1; t <= 5; t++) for (let n = have[c ^ 1][t], first = true; n < START[t]; n++, first = false) html += `<img${first && html ? ' class="gap"' : ''} src="art/${code(t | (c ^ 1) << 3)}.svg" alt="">`;
      const plus = c ? -lead : lead;
      if (plus > 0) html += `<b>+${plus}</b>`;
      const box = barOf(c).querySelector('.won');
      if (box.kept !== html) { box.innerHTML = html; box.kept = html; }
    }
  }
  function clockText(ms) {
    if (ms < 20e3) return (Math.ceil(Math.max(0, ms) / 100) / 10).toFixed(1);
    const s = Math.ceil(ms / 1000);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  const span = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  function drawClocks() {
    const t = TIMES[G ? G.time : save.time];
    for (const c of [0, 1]) {
      const el = barOf(c).querySelector('.clock');
      const left = G ? G.clocks[c] : t.ms, text = t.ms ? clockText(left) : span(G ? G.used[c] : 0);
      const label = el.lastElementChild;
      if (label.textContent !== text) label.textContent = text;
      el.classList.toggle('free', !t.ms);
      el.classList.toggle('run', !!(live() && E.turn() === c && t.ms));
      el.classList.toggle('low', !!(t.ms && left < Math.min(20e3, t.ms * 0.2)));
    }
  }
  let bubbleTimer = 0, lastSaid = -9;
  function say(kind, sure) {
    if (!G || !save.chat) return;
    if (!sure && (G.moves.length - lastSaid < 6 || Math.random() < 0.35)) return;
    const said = BOTS[G.bot].say[kind];
    lastSaid = G.moves.length;
    document.querySelectorAll('.bubble').forEach((b) => b.remove());
    const el = make('div', 'bubble');
    el.textContent = Array.isArray(said) ? said[Math.random() * said.length | 0] : said;
    barOf(botSide()).append(el);
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { el.classList.add('bye'); setTimeout(() => el.remove(), 260); }, 3000);
  }

  // ---------- the list of moves ----------
  const GRADES = {
    book: { sign: '≡', color: '#a07f56', name: 'Book' },
    best: { sign: '★', color: '#5d9a2f', name: 'Best' },
    good: { sign: '✓', color: '#6f9b7a', name: 'Good' },
    slip: { sign: '?!', color: '#d9a215', name: 'Inaccuracy' },
    mistake: { sign: '?', color: '#e07a22', name: 'Mistake' },
    blunder: { sign: '??', color: '#cf3328', name: 'Blunder' },
  };
  function drawMoves() {
    const list = $('moves');
    if (!sans.length) { list.innerHTML = `<li class="none">${G && G.you ? `${BOTS[G.bot].name} has the white pieces and starts.` : 'You have the white pieces. Your move!'}</li>`; return; }
    let html = '';
    const cell = (i) => {
      if (i >= sans.length) return '';
      const s = sans[i], p = 'NBRQK'.includes(s[0]) ? `<i style="--m:url(art/w${s[0]}.svg)" role="img" aria-label="${SPOKEN[s[0]]}"></i>` : '';
      const g = judged?.done ? judged.notes[i].kind : '';
      return `<button type="button" data-ply="${i + 1}">${p}${p ? s.slice(1) : s}${['slip', 'mistake', 'blunder'].includes(g) ? `<u style="--k:${GRADES[g].color}">${GRADES[g].sign}</u>` : ''}</button>`;
    };
    for (let i = 0; i < sans.length; i += 2) html += `<li${i === sans.length - 1 ? ' class="fresh"' : ''}><span>${i / 2 + 1}.</span>${cell(i)}${cell(i + 1)}</li>`;
    list.innerHTML = html;
    markMove();
  }
  function markMove() {
    const list = $('moves');
    list.querySelector('.on')?.classList.remove('on');
    const el = list.querySelector(`[data-ply="${view}"]`);
    el?.classList.add('on');
    if (el) {
      const a = el.getBoundingClientRect(), b = list.getBoundingClientRect();
      if (a.bottom > b.bottom) list.scrollTop += a.bottom - b.bottom + 6; else if (a.top < b.top) list.scrollTop -= b.top - a.top + 6;
      if (a.right > b.right || a.left < b.left) list.scrollLeft += a.left - b.left - b.width / 2;
    }
    let name = '';
    for (let i = view; i > 0 && !name; i--) name = names[i];
    $('opening').textContent = view ? name || 'Unusual opening' : 'Starting position';
    for (const b of document.querySelectorAll('[data-step]')) b.disabled = /first|back/.test(b.dataset.step) ? view === 0 : view === boards.length - 1;
  }
  /** Looks at the position after `n` half moves. */
  function look(n, quiet) {
    n = Math.max(0, Math.min(boards.length - 1, n));
    if (n === view) return;
    const on = n - view === 1;
    view = n;
    unpick();
    for (const el of pieces.values()) el.classList.remove('dead', 'joy');
    place(boards[view]);
    paint(); drawTaken(); markMove(); drawReviewAt();
    if (!quiet) { const s = on ? sans[n - 1] : ''; if (s.includes('x')) S.capture(true); else S.move(true); }
  }

  // ---------- the bots ----------
  let worker = null, job = 0, replyTo = null;
  function ask(data, onReply) {
    if (replyTo && worker) { worker.terminate(); worker = null; } // it is still busy with something nobody needs
    if (!worker) {
      worker = new Worker('worker.js');
      worker.onerror = () => { worker = null; replyTo = null; busy = false; toast('The bot could not think of a move. Please reload the page.'); };
    }
    data.id = ++job;
    worker.onmessage = (e) => { if (e.data.id !== job || !replyTo) return; const f = replyTo; if (data.type !== 'review' || e.data.done) replyTo = null; f(e.data); };
    replyTo = onReply;
    worker.postMessage(data);
  }
  let replyTimer = 0;
  function dropJob() {
    clearTimeout(replyTimer);
    job++;
    if (replyTo && worker) { worker.terminate(); worker = null; }
    replyTo = null;
    busy = false;
    document.querySelectorAll('.bar.busy').forEach((b) => b.classList.remove('busy'));
  }
  function botMoves() {
    const t = TIMES[G.time], mine = G.you ^ 1, left = G.clocks[mine], from = performance.now();
    busy = true;
    barOf(mine).classList.add('busy');
    // an answer in no time feels like a machine, so even a quick thought takes a moment
    let wait = G.moves.length < 8 ? 380 + Math.random() * 500 : 480 + Math.random() * 1000;
    if (t.ms && t.ms <= 180e3) wait *= 0.55;
    if (t.ms && left < 15e3) wait = 90;
    ask({ type: 'move', moves: G.moves, bot: G.bot, ms: t.ms ? Math.max(40, left / 25 + t.add * 0.6) : 0 }, (r) => {
      replyTimer = setTimeout(() => {
        busy = false;
        barOf(mine).classList.remove('busy');
        if (!live() || E.turn() !== mine) return;
        play(r.move);
        if (r.score !== null && live()) { if (r.score > 500) say('ahead'); else if (r.score < -400) say('behind'); }
      }, Math.max(0, wait - (performance.now() - from)));
    });
  }

  // ---------- playing ----------
  function open(game) {
    dropJob();
    G = game;
    judged = null; ahead = null; tip = null; drawn = []; paints = new Set(); cursor = -1; lastSaid = -9;
    E.load();
    boards = [snapshot()]; sans = []; names = [''];
    for (const m of G.moves) { sans.push(E.san(m)); E.make(m); boards.push(snapshot()); names.push(book.name(E.key())); }
    view = boards.length - 1;
    unpick();
    turnBoard(G.you === 1);
    document.body.dataset.mode = 'play';
    document.querySelectorAll('.bubble').forEach((b) => b.remove());
    $('app').classList.remove('judged');
    $('review').hidden = true;
    deal(boards[view]);
    drawBars(); drawMoves(); markMove(); drawActs(); paint();
    stamp = performance.now();
    GS.level(G.bot + 1);
  }
  function start(bot, color, time) {
    const you = color === 'w' ? 0 : color === 'b' ? 1 : Math.random() * 2 | 0, t = TIMES[time];
    open({ bot, you, time, moves: [], clocks: [t.ms, t.ms], used: [0, 0], log: [], hints: 0, undos: 0, over: null });
    S.start();
    keep();
    setTimeout(() => say('hi', true), 450);
    speak(`Game against ${BOTS[bot].name}, rated ${BOTS[bot].rating}. You have the ${you ? 'black' : 'white'} pieces.`);
    if (you) botMoves();
  }
  const keep = () => { save.game = live() && G.moves.length > 1 ? { ...G } : null; store(); };

  const SPOKEN = { N: 'knight', B: 'bishop', R: 'rook', Q: 'queen', K: 'king' };
  const spoken = (s) => (s === 'O-O' ? 'castles short' : s.startsWith('O-O-O') ? 'castles long' : s.replace(/^[NBRQK]/, (c) => `${SPOKEN[c]} `).replace('x', ' takes ').replace(/=(.)/, (_, c) => ` becomes a ${SPOKEN[c]}`).replace('+', ', check').replace('#', ', checkmate'));

  function play(m, drop = -1) {
    const c = E.turn(), mine = c === G.you, t = TIMES[G.time], took = E.at(m >> 7 & 127) & 7 || (m >> 17 === 1 ? 1 : 0);
    const s = E.san(m);
    G.log.push([...G.clocks]);
    E.make(m);
    G.moves.push(m); sans.push(s); boards.push(snapshot()); names.push(book.name(E.key()));
    if (t.add && G.moves.length > 2) G.clocks[c] += t.add;
    tip = null; drawn = []; paints = new Set();
    unpick();
    view = boards.length - 1;
    place(boards[view], drop);
    if (took) burst(m >> 7 & 127);
    const at = drop >= 0 ? 0 : 130;
    setTimeout(() => { if (took) S.capture(mine); else if (m >> 17 === 2) S.castle(); else if (m >> 14 & 7) S.promote(); else S.move(mine); if (/[+#]/.test(s)) S.check(); }, at);
    drawMoves(); drawTaken(); drawClocks();
    if (!mine) speak(`${BOTS[G.bot].name}: ${spoken(s)}`);
    const end = E.result();
    if (end) { finish(end); return; }
    paint(); drawActs(); keep();
    if (mine) {
      if (took >= 2) say('lose'); else if (s.includes('+')) say('checked');
      botMoves();
    } else {
      if (took >= 2) say('take'); else if (s.includes('+')) say('check');
      if (ahead) {
        const p = ahead;
        ahead = null;
        const next = E.legal().find((x) => (x & 127) === p.from && (x >> 7 & 127) === p.to && (!(x >> 14 & 7) || (x >> 14 & 7) === 5));
        if (next) setTimeout(() => { if (yourTurn()) play(next); }, 110); else paint();
      }
    }
  }

  // clocks run from the second move on, and stand still while the page is hidden
  let stamp = performance.now(), lastTick = 0;
  setInterval(() => {
    const now = performance.now(), dt = now - stamp;
    stamp = now;
    if (!live() || document.hidden || document.querySelector('#askSheet[open]')) return;
    const c = E.turn(), t = TIMES[G.time];
    G.used[c] += dt;
    if (t.ms && G.moves.length >= 2) {
      const before = G.clocks[c];
      G.clocks[c] = Math.max(0, before - dt);
      if (c === G.you) {
        const limit = Math.min(20e3, t.ms * 0.2);
        if (before > limit && G.clocks[c] <= limit) S.low();
        const sec = Math.ceil(G.clocks[c] / 1000);
        if (sec <= 5 && sec !== lastTick) { lastTick = sec; S.tick(); }
      }
      if (!G.clocks[c]) { drawClocks(); finish(E.canMate(c ^ 1) ? { why: 'time', winner: c ^ 1 } : { why: 'material', winner: -1 }); return; }
    }
    drawClocks();
  }, 100);
  addEventListener('pagehide', () => { if (G) keep(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G) keep(); });

  function undo() {
    if (!live()) return;
    const n = E.turn() === G.you ? 2 : 1;
    if (G.moves.length < n || (n === 2 && G.moves.length < 2)) return;
    dropJob();
    for (let i = 0; i < n; i++) { E.unmake(); G.moves.pop(); sans.pop(); boards.pop(); names.pop(); G.clocks = G.log.pop(); }
    G.undos++;
    ahead = null; tip = null;
    unpick();
    view = boards.length - 1;
    place(boards[view]);
    S.move(true);
    drawMoves(); markMove(); drawTaken(); drawClocks(); paint(); drawActs(); keep();
    if (E.turn() !== G.you) botMoves();
  }
  function hint() {
    if (!yourTurn() || busy) return;
    if (view !== boards.length - 1) look(boards.length - 1);
    busy = true;
    drawActs();
    const n = G.moves.length;
    ask({ type: 'hint', moves: G.moves }, (r) => {
      busy = false;
      if (!live() || G.moves.length !== n) return;
      G.hints++;
      tip = r.move;
      GS.hint(); S.hint();
      paint(); drawActs(); keep();
      speak(`Hint: ${spoken(E.san(r.move))}`);
    });
  }
  function drawActs() {
    const on = live();
    $('acts').hidden = !on;
    $('after').hidden = on;
    for (const b of $('acts').children) {
      const d = b.dataset.do;
      if (d === 'undo') b.disabled = G.moves.length < (E.turn() === G.you ? 2 : 1);
      if (d === 'hint') b.disabled = !yourTurn() || busy;
      if (d === 'resign') b.disabled = G.moves.length < 2;
    }
  }

  // ---------- the end of a game ----------
  function points() {
    const t = TIMES[G.time], rows = [[`Beat ${BOTS[G.bot].name}`, BOTS[G.bot].rating]], turns = Math.ceil((G.moves.length + (G.you ? 0 : 1)) / 2);
    if (t.ms) {
      rows.push([`${t.label.replace(' | ', ' + ')} clock`, t.bonus]);
      const left = G.clocks[G.you];
      rows.push([`Time left ${span(left)}`, Math.round(Math.min(1, left / t.ms) * 400)]);
    }
    if (turns < 60) rows.push([`Won in ${turns} moves`, (60 - turns) * 5]);
    const helps = G.hints + G.undos;
    rows.push(helps ? [`${helps} ${helps > 1 ? 'helps' : 'help'} used`, -Math.min(BOTS[G.bot].rating, helps * 75)] : ['No hints or undos', 200]);
    return { rows: rows.filter((r) => r[1]), total: rows.reduce((s, r) => s + r[1], 0), turns };
  }
  function finish(over) {
    dropJob();
    G.over = over;
    ahead = null; tip = null;
    unpick(); closePromo();
    const id = G.bot + 1, won = over.winner === G.you, drawnGame = over.winner < 0, clean = !(G.hints + G.undos), timed = !!TIMES[G.time].ms;
    const rec = save.record[id] || (save.record[id] = [0, 0, 0]);
    rec[won ? 0 : drawnGame ? 1 : 2]++;
    const r = { won, draw: drawnGame, stars: 0, change: 0, record: false, fastest: false };
    if (clean) {
      const expect = 1 / (1 + 10 ** ((BOTS[G.bot].rating - save.rating) / 400));
      r.change = Math.round((save.rated < 10 ? 40 : 24) * ((won ? 1 : drawnGame ? 0.5 : 0) - expect));
      save.rating = Math.max(100, save.rating + r.change);
      save.rated++;
    }
    const ms = Math.round(G.used[G.you]);
    if (won) {
      Object.assign(r, points());
      r.stars = clean ? (timed ? 3 : 2) : 1;
      r.first = !save.stars[id];
      save.stars[id] = Math.max(save.stars[id] || 0, r.stars);
      const best = save.best[id] || {};
      r.record = !(best.score >= r.total);
      r.fastest = !r.first && best.ms > ms;
      save.best[id] = { score: Math.max(best.score || 0, r.total), ms: Math.min(best.ms || Infinity, ms), turns: Math.min(best.turns || Infinity, r.turns) };
      GS.win(r.stars, { moves: r.turns, ms });
    } else GS.fail(drawnGame ? 'draw' : over.why);
    save.game = null;
    store();
    drawMoves(); drawBars(); drawActs(); paint();
    const board = boards[view], king = (c) => pieces.get(SQUARES.find((sq) => board[sq] === (6 | c << 3)));
    if (over.winner >= 0) {
      if (over.why === 'mate') king(over.winner ^ 1)?.classList.add('dead');
      king(over.winner)?.classList.add('joy');
    }
    setTimeout(() => (won ? S.win() : drawnGame ? S.draw() : S.lose()), over.why === 'mate' ? 550 : 150);
    if (won) setTimeout(confetti, 700);
    const game = G;
    setTimeout(() => { if (G === game) showEnd(r); }, over.why === 'mate' ? 1900 : 900);
    const b = BOTS[G.bot];
    speak(`${won ? 'You won' : drawnGame ? 'A draw' : `${b.name} won`}, ${WHY[over.why]}.`);
  }
  function showEnd(r) {
    const b = BOTS[G.bot], next = BOTS[G.bot + 1], crown = '<svg viewBox="0 0 24 24"><path d="M5 18 3.5 8l5 4L12 5.5l3.5 6.5 5-4L19 18z"/></svg>';
    const title = r.won ? (r.first ? `You beat ${b.name}!` : 'You won!') : r.draw ? 'Draw' : `${b.name} won`;
    const goal = !r.won ? '' : r.stars === 3 ? (next ? `Next: ${next.name}, rated ${next.rating}.` : 'You beat the strongest bot with full stars.') : r.stars === 2 ? 'Play on a clock without help for the third star.' : 'Win without hints or undo for more stars.';
    const change = G.hints + G.undos ? 'Your rating stays the same when you use help.' : `Your rating: ${save.rating} <b>(${r.change >= 0 ? '+' : ''}${r.change})</b>`;
    $('endCard').innerHTML = `
      <div class="hero ${r.won ? 'win' : r.draw ? 'draw' : 'loss'}">
        <div class="duel"><div class="face you${r.won ? ' top1' : ''}">${r.won ? crown : ''}<img src="art/${G.you ? 'b' : 'w'}P.svg" alt=""></div><span>${r.won ? '1 : 0' : r.draw ? '½ : ½' : '0 : 1'}</span><div class="face${!r.won && !r.draw ? ' top1' : ''}">${!r.won && !r.draw ? crown : ''}<img src="art/${b.id}.svg" alt=""></div></div>
        <h2 id="endTitle">${title}</h2><p>${WHY[G.over.why]}</p>
      </div>
      ${r.won ? `<div class="stars" role="img" aria-label="${r.stars} of 3 stars">${starRow(r.stars, true)}</div><div class="total" id="total">0</div>` : `<p class="quote">“${r.draw ? b.say.draw : b.say.win}”</p>`}
      ${r.won ? `<p>${r.record ? '<b>New best score</b> · ' : ''}${change}</p><div class="sum">${r.rows.map(([k, v], i) => `<div style="--d:${0.5 + i * 0.12}s"><span>${k}</span><b class="${v < 0 ? 'minus' : 'plus'}">${v < 0 ? '−' : '+'}${Math.abs(v)}</b></div>`).join('')}</div>${goal ? `<p class="next">${goal}</p>` : ''}` : `<p class="next">${change}</p>`}
      <div class="row">
        ${r.won && next ? `<button class="go small wide" type="button" data-do="next">Play ${next.name} (${next.rating})</button>` : '<button class="go small wide" type="button" data-do="rematch">Rematch</button>'}
        <button class="plain" type="button" data-do="judge">Review game</button>
        ${r.won && next ? '<button class="plain" type="button" data-do="rematch">Rematch</button>' : '<button class="plain" type="button" data-do="new">Choose a bot</button>'}
      </div>`;
    $('endSheet').showModal();
    if (r.won) {
      for (let i = 0; i < r.stars; i++) setTimeout(() => $('endSheet').open && S.star(i), 620 + i * 220);
      const t0 = performance.now(), el = $('total');
      const count = (now) => { const p = Math.min(1, Math.max(0, (now - t0 - 400) / 1100)); el.textContent = Math.round(r.total * (1 - (1 - p) ** 3)).toLocaleString('en-US'); if (p < 1 && el.isConnected) requestAnimationFrame(count); };
      requestAnimationFrame(count);
      setTimeout(() => { el.textContent = r.total.toLocaleString('en-US'); }, 1700);
    }
  }

  let bits = [], raining = false;
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = $('confetti'), cx = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight, hues = ['#f6b73c', '#8fc25f', '#5b8def', '#e0707e', '#ffffff', '#8a6fe8'];
    for (let i = 0; i < 150; i++) {
      const left = i % 2;
      bits.push({ x: left ? -10 : W + 10, y: H * 0.72, vx: (left ? 1 : -1) * (3 + Math.random() * 11) * Math.min(1.4, W / 900 + 0.4), vy: -9 - Math.random() * 12, r: Math.random() * 6, s: 5 + Math.random() * 7, v: (Math.random() - 0.5) * 0.3, c: hues[i % hues.length], o: i % 3 });
    }
    if (raining) return;
    raining = true;
    let last = performance.now();
    const step = (now) => {
      const k = Math.min(3, (now - last) / 16.7);
      last = now;
      cx.clearRect(0, 0, W, H);
      bits = bits.filter((b) => b.y < H + 20);
      for (const b of bits) {
        b.vy += 0.33 * k; b.vx *= 0.985 ** k; b.vy = Math.min(b.vy, 5 + b.s * 0.25); b.x += b.vx * k; b.y += b.vy * k; b.r += b.v * k;
        cx.save(); cx.translate(b.x, b.y); cx.rotate(b.r); cx.scale(1, Math.cos(b.r * 2.3)); cx.fillStyle = b.c;
        if (b.o) cx.fillRect(-b.s / 2, -b.s / 3, b.s, b.s * 0.66); else { cx.beginPath(); cx.arc(0, 0, b.s / 2.4, 0, 7); cx.fill(); }
        cx.restore();
      }
      if (bits.length) requestAnimationFrame(step); else { raining = false; cx.clearRect(0, 0, W, H); }
    };
    requestAnimationFrame(step);
  }

  // ---------- review ----------
  /** White's chance to win, 0 to 100, for a score in hundredths of a pawn. */
  const chance = (cp) => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1200, Math.min(1200, cp)))) - 1);
  function review() {
    if (!G?.over || judged) return;
    judged = [];
    $('review').hidden = false;
    $('review').innerHTML = '<div class="graph"><div class="wait" style="--p:0">Looking at your game<span></span></div></div>';
    ask({ type: 'review', moves: G.moves, ms: Math.max(60, Math.min(160, 9000 / G.moves.length)) }, (r) => {
      if (!judged) return;
      if (!r.done) { judged[r.at] = r; $('review').querySelector('.wait')?.style.setProperty('--p', r.at / G.moves.length); return; }
      judged.done = true;
      judged.notes = G.moves.map((m, i) => {
        const sign = i % 2 ? -1 : 1, lost = Math.max(0, sign * (chance(judged[i].score) - chance(judged[i + 1].score)));
        const known = judged[i].book && (judged[i + 1].book || names[i + 1]);
        const kind = known ? 'book' : m === judged[i].best || lost < 0.6 ? 'best' : lost < 6 ? 'good' : lost < 12 ? 'slip' : lost < 22 ? 'mistake' : 'blunder';
        return { kind, right: kind === 'book' ? 100 : Math.max(0, Math.min(100, 103.17 * Math.exp(-0.0435 * lost) - 3.17)) };
      });
      drawReview();
    });
  }
  function drawReview() {
    const n = G.moves.length, up = flipped ? -1 : 1, b = BOTS[G.bot];
    const y = (i) => (up > 0 ? 100 - chance(judged[i].score) : chance(judged[i].score));
    const pts = Array.from({ length: n + 1 }, (_, i) => `${(i / Math.max(1, n) * 100).toFixed(2)} ${y(i).toFixed(1)}`);
    const floor = up > 0 ? 100 : 0;
    const side = (c) => judged.notes.filter((_, i) => i % 2 === c);
    const right = (c) => { const s = side(c); return s.length ? (s.reduce((a, x) => a + x.right, 0) / s.length).toFixed(1) : '–'; };
    const many = (c, ...k) => side(c).filter((x) => k.includes(x.kind)).length;
    const you = G.you, bot = you ^ 1, row = (k) => `<span>${many(you, k)}</span><span><u style="--k:${GRADES[k].color}">${GRADES[k].sign}</u>${GRADES[k].name}</span><span>${many(bot, k)}</span>`;
    $('review').innerHTML = `<div class="graph" id="graph" aria-label="Who was ahead during the game"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 ${floor}L${pts.join('L')}L100 ${floor}Z" fill="#f6f4ef"/><path d="M0 50H100" style="stroke:#8a857b;stroke-width:1;vector-effect:non-scaling-stroke"/></svg><i></i></div>
      <p class="better" id="better"></p>
      <div class="score"><b>${right(you)}%</b><span>Accuracy</span><b>${right(bot)}%</b><span>You</span><span></span><span>${b.name}</span>${row('best')}${row('slip')}${row('mistake')}${row('blunder')}</div>`;
    const g = $('graph');
    g.onpointerdown = (e) => { const r = g.getBoundingClientRect(); look(Math.round((e.clientX - r.left) / r.width * n)); };
    $('app').classList.add('judged');
    drawMoves(); paint(); drawReviewAt();
  }
  function drawReviewAt() {
    if (!judged?.done) return;
    $('graph').querySelector('i').style.left = `${view / Math.max(1, G.moves.length) * 100}%`;
    $('evalbar').querySelector('i').style.height = `${chance(judged[view].score)}%`;
    const note = view ? judged.notes[view - 1] : null, best = view ? judged[view - 1].san : '', s = sans[view - 1];
    const text = { book: 'is a known opening move.', best: 'is the best move.', good: 'is a good move.', slip: 'is an inaccuracy.', mistake: 'is a mistake.', blunder: 'is a blunder.' };
    $('better').innerHTML = note ? `<b>${s}</b> ${text[note.kind]}${['good', 'slip', 'mistake', 'blunder'].includes(note.kind) && best && best !== s ? ` Best was <b>${best}</b>.` : ''}` : 'Step through the moves with the arrows.';
  }

  // ---------- the hand: tapping, dragging, drawing ----------
  function unpick() { picked = -1; targets = []; hover = -1; }
  /** Where a piece could go if nothing stood in its way: the squares offered for a move planned during the bot's turn. */
  function reach(from) {
    const p = E.at(from), t = p & 7, up = p >> 3 ? -1 : 1, r0 = from >> 4;
    return SQUARES.filter((sq) => {
      const dx = Math.abs((sq & 7) - (from & 7)), dy = (sq >> 4) - r0, ay = Math.abs(dy);
      if (sq === from) return false;
      if (t === 1) return (dy === up && dx <= 1) || (dx === 0 && dy === 2 * up && r0 === (p >> 3 ? 6 : 1));
      if (t === 2) return dx * ay === 2;
      if (t === 6) return (dx <= 1 && ay <= 1) || (dy === 0 && dx === 2 && (from === 4 || from === 116));
      return (t !== 4 && dx === ay) || (t !== 3 && (dx === 0 || ay === 0));
    });
  }
  function pick(sq) {
    picked = sq;
    targets = yourTurn() ? [...new Set(E.legal().filter((m) => (m & 127) === sq).map((m) => m >> 7 & 127))] : reach(sq);
  }
  const own = (sq) => sq >= 0 && E.at(sq) && E.at(sq) >> 3 === G.you;
  /** Tries to bring the picked piece to a square. */
  function go(to, drop) {
    const from = picked;
    if (!yourTurn()) {
      unpick();
      ahead = { from, to };
      S.lift(); paint();
      return true;
    }
    const all = E.legal().filter((m) => (m & 127) === from && (m >> 7 & 127) === to);
    if (!all.length) return false;
    if (all.length > 1) { askPromo(all, to, drop); return true; }
    play(all[0], drop ? to : -1);
    return true;
  }
  function askPromo(all, to, drop) {
    const box = $('promo'), top = rowY(to) === 0;
    box.style.setProperty('--x', colX(to));
    box.className = `promo${top ? '' : ' up'}`;
    box.innerHTML = [5, 2, 4, 3].map((t) => `<button type="button" data-t="${t}" aria-label="${SPOKEN[KIND[t]]}" style="background-image:url(art/${code(t | G.you << 3)}.svg)"></button>`).join('');
    box.hidden = false;
    unpick(); paint();
    // the pawn waits on its new square
    const pawn = pieces.get(all[0] & 127);
    if (pawn) { pawn.classList.toggle('now', !!drop); put(pawn, to); pieces.get(to)?.style.setProperty('opacity', 0); }
    box.back = () => { if (pawn) put(pawn, all[0] & 127); pieces.get(to)?.style.removeProperty('opacity'); };
    box.onclick = (e) => {
      const t = +e.target.dataset.t;
      if (!t) return;
      box.back = null;
      closePromo();
      if (yourTurn()) play(all.find((m) => (m >> 14 & 7) === t), to);
    };
    box.firstElementChild.focus({ preventScroll: true });
  }
  function closePromo() { const b = $('promo'); if (b.hidden) return; b.hidden = true; b.back?.(); b.back = null; }

  const board = $('board');
  let rect = null;
  const squareAt = (e) => {
    const x = Math.floor((e.clientX - rect.left) / rect.width * 8), y = Math.floor((e.clientY - rect.top) / rect.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return -1;
    return (flipped ? y : 7 - y) * 16 + (flipped ? 7 - x : x);
  };
  board.addEventListener('contextmenu', (e) => e.preventDefault());
  board.addEventListener('pointerdown', (e) => {
    S.wake();
    if (!G || e.target.closest('.promo') || drag) return;
    rect = board.getBoundingClientRect();
    const sq = squareAt(e);
    cursor = -1;
    if (e.button === 2) {
      if (ahead) { ahead = null; paint(); return; }
      drag = { id: e.pointerId, draw: true, from: sq };
      board.setPointerCapture(e.pointerId);
      return;
    }
    if (e.button) return;
    const open = !$('promo').hidden;
    closePromo();
    if (drawn.length || paints.size) { drawn = []; paints = new Set(); }
    if (open || !live()) { paint(); return; }
    if (view !== boards.length - 1) { look(boards.length - 1); return; }
    ahead = null;
    const again = picked === sq;
    if (picked >= 0 && !again && targets.includes(sq) && !(yourTurn() && own(sq))) { go(sq, false); return; }
    if (!own(sq)) { unpick(); paint(); return; }
    if (!again) { pick(sq); S.lift(); }
    const el = pieces.get(sq);
    drag = { id: e.pointerId, from: sq, el, x: e.clientX, y: e.clientY, again, moved: false, lift: e.pointerType === 'touch' ? 0.55 : 0 };
    board.setPointerCapture(e.pointerId);
    paint();
  });
  board.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id || drag.draw) return;
    if (!drag.moved) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5) return;
      drag.moved = true;
      drag.el.classList.remove('deal', 'in');
      drag.el.classList.add('drag', 'now');
      board.classList.add('held');
    }
    const size = rect.width / 8;
    drag.el.style.transform = `translate(${e.clientX - rect.left - size / 2}px, ${e.clientY - rect.top - size / 2 - size * drag.lift}px) scale(1.28)`;
    const sq = squareAt(e), over = targets.includes(sq) ? sq : -1;
    if (over !== hover) { hover = over; paint(); }
  });
  function release(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag, sq = squareAt(e);
    drag = null;
    if (d.draw) {
      if (cancelled || sq < 0 || d.from < 0) return;
      if (sq === d.from) { if (!paints.delete(sq)) paints.add(sq); } else {
        const i = drawn.findIndex(([a, b]) => a === d.from && b === sq);
        if (i >= 0) drawn.splice(i, 1); else drawn.push([d.from, sq]);
      }
      paint();
      return;
    }
    board.classList.remove('held');
    hover = -1;
    if (!d.moved) { if (d.again) unpick(); paint(); return; }
    const ok = !cancelled && live() && picked === d.from && targets.includes(sq) && !(yourTurn() && own(sq));
    const planned = ok && !yourTurn();
    d.el.classList.remove('drag');
    if (ok && !planned) { d.el.style.removeProperty('transform'); go(sq, true); return; }
    void d.el.offsetWidth;
    d.el.classList.remove('now');
    d.el.style.removeProperty('transform');
    if (planned) go(sq, true);
    else {
      if (!cancelled && sq >= 0 && sq !== d.from) { S.wrong(); if (yourTurn() && E.inCheck()) toast('Your king is in check.'); }
      paint();
    }
  }
  board.addEventListener('pointerup', (e) => release(e, false));
  board.addEventListener('pointercancel', (e) => release(e, true));

  addEventListener('keydown', (e) => {
    if (document.querySelector('dialog[open]') || !G || document.body.dataset.mode !== 'play' || e.ctrlKey || e.metaKey || e.altKey) return;
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (document.activeElement === board && (e.key === 'Enter' || e.key === ' ') && live()) {
      e.preventDefault();
      S.wake();
      if (view !== boards.length - 1) look(boards.length - 1);
      if (cursor < 0) cursor = E.king(G.you);
      else if (picked >= 0 && targets.includes(cursor)) go(cursor, false);
      else if (picked === cursor || !own(cursor)) unpick();
      else { ahead = null; pick(cursor); S.lift(); }
      paint();
    } else if (step && cursor >= 0 && document.activeElement === board) {
      e.preventDefault();
      const k = flipped ? -1 : 1, f = (cursor & 7) + step[0] * k, r = (cursor >> 4) - step[1] * k;
      if (f >= 0 && f < 8 && r >= 0 && r < 8) cursor = r * 16 + f;
      const p = E.at(cursor);
      speak(`${E.name(cursor)}${p ? `, ${p >> 3 ? 'black' : 'white'} ${SPOKEN[KIND[p & 7]] || 'pawn'}` : ''}`);
      paint();
    } else if (e.key === 'Escape') { cursor = -1; closePromo(); unpick(); ahead = null; paint(); }
    else if (step || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      look(e.key === 'Home' || e.key === 'ArrowUp' ? 0 : e.key === 'End' || e.key === 'ArrowDown' ? boards.length - 1 : view + step[0]);
    } else if (e.key === 'f') act('flip');
  });

  // ---------- choosing a bot ----------
  function setup() {
    dropJob();
    if (G?.over) judged = null;
    G = null; ahead = null; tip = null; drawn = []; paints = new Set(); cursor = -1;
    unpick(); closePromo();
    E.load();
    boards = [snapshot()]; sans = []; names = ['']; view = 0;
    document.body.dataset.mode = 'setup';
    $('app').classList.remove('judged');
    turnBoard(save.color === 'b');
    place(boards[0]);
    for (const el of pieces.values()) el.classList.remove('dead', 'joy');
    paint(); drawSetup(); drawBars();
  }
  function drawSetup() {
    const won = Object.keys(save.stars).length, total = Object.values(save.best).reduce((s, b) => s + b.score, 0);
    $('mine').innerHTML = `<span>Your rating <b>${save.rating}</b></span><span>Beaten <b>${won}/${BOTS.length}</b></span>${total ? `<span>Score <b>${total.toLocaleString('en-US')}</b></span>` : ''}`;
    $('ladder').innerHTML = BOTS.map((b, i) => {
      const best = save.best[i + 1], rec = save.record[i + 1], on = save.last === i + 1;
      const facts = best ? `<b>Best ${best.score.toLocaleString('en-US')} · fastest win ${span(best.ms)} · ${best.turns} moves</b>` : rec ? `<b>${rec[2]} lost${rec[1] ? ` · ${rec[1]} drawn` : ''}, not beaten yet</b>` : '';
      return `<button class="rung" type="button" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-bot="${i + 1}"><span class="face"><img src="art/${b.id}.svg" alt=""></span><strong>${b.name}</strong><em>${b.title}</em><span class="rate">${b.rating}</span><span class="stars" aria-label="${save.stars[i + 1] || 0} of 3 stars">${starRow(save.stars[i + 1] || 0)}</span><span class="more"><span>${b.about}${facts}</span></span></button>`;
    }).join('');
    const img = (p) => `<img src="art/${p}.svg" alt="">`;
    $('colors').innerHTML = [['w', img('wK'), 'White'], ['r', `<span class="both">${img('wK')}${img('bK')}</span>`, 'Random'], ['b', img('bK'), 'Black']].map(([k, art, name]) => radio(save.color === k, 'color', k, art + name)).join('');
    $('times').innerHTML = Object.entries(TIMES).map(([k, t]) => radio(save.time === k, 'time', k, k === 'free' ? '<span aria-label="No clock">∞</span>' : t.label)).join('');
    drawPlay();
  }
  const radio = (on, key, value, html) => `<button type="button" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" data-key="${key}" data-value="${value}">${html}</button>`;
  function drawPlay() { $('play').textContent = `Play ${BOTS[save.last - 1].name}`; }
  function choose(group, el) {
    for (const x of group.children) { const on = x === el; x.setAttribute('aria-checked', on); x.tabIndex = on ? 0 : -1; }
  }
  $('ladder').addEventListener('click', (e) => {
    const el = e.target.closest('.rung');
    if (!el) return;
    S.wake(); S.lift();
    save.last = +el.dataset.bot;
    store();
    choose($('ladder'), el);
    drawPlay(); drawBars();
    setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 290);
  });
  for (const id of ['colors', 'times']) {
    $(id).addEventListener('click', (e) => {
      const el = e.target.closest('button');
      if (!el) return;
      S.wake(); S.lift();
      save[el.dataset.key] = el.dataset.value;
      store();
      choose($(id), el);
      if (id === 'colors' && flipped !== (save.color === 'b')) turnBoard(save.color === 'b');
      drawBars();
    });
  }
  // arrow keys move within a group of choices
  document.addEventListener('keydown', (e) => {
    const el = e.target.closest?.('[role="radio"]'), d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!el || !d) return;
    e.preventDefault();
    const all = [...el.parentElement.children], to = all[(all.indexOf(el) + d + all.length) % all.length];
    to.focus();
    to.click();
  });
  $('play').addEventListener('click', () => { S.wake(); start(save.last - 1, save.color, save.time); });

  // ---------- buttons and dialogs ----------
  function confirmBox({ title, text, yes, no, bad, img }) {
    const box = $('askSheet');
    $('askCard').innerHTML = `${img ? `<div class="face"><img src="art/${img}.svg" alt=""></div>` : ''}<h2 id="askTitle">${title}</h2><p>${text}</p><div class="row"><button class="plain" type="button" value="">${no}</button><button class="go small${bad ? ' bad' : ''}" type="button" value="yes">${yes}</button></div>`;
    return new Promise((done) => {
      box.returnValue = '';
      $('askCard').querySelectorAll('button').forEach((b) => { b.onclick = () => box.close(b.value); });
      box.addEventListener('close', () => done(box.returnValue === 'yes'), { once: true });
      box.showModal();
    });
  }
  async function act(what) {
    S.wake();
    if (what === 'settings') { drawSettings(); $('setSheet').showModal(); return; }
    if (!G) return;
    if (what === 'undo') undo();
    else if (what === 'hint') hint();
    else if (what === 'flip') { turnBoard(!flipped); drawBars(); paint(); if (busy && live()) barOf(G.you ^ 1).classList.add('busy'); if (judged?.done) drawReview(); S.lift(); }
    else if (what === 'resign' || what === 'new') {
      if (live() && G.moves.length >= 2) {
        const game = G, ok = await confirmBox({ title: what === 'new' ? 'Leave this game?' : 'Resign?', text: `${BOTS[G.bot].name} wins the game if you stop now.`, yes: what === 'new' ? 'Leave' : 'Resign', no: 'Keep playing', bad: true, img: BOTS[G.bot].id });
        if (!ok || G !== game) return;
        if (live()) { finish({ why: 'resign', winner: G.you ^ 1 }); if (what === 'new') setup(); }
      } else { $('endSheet').close(); setup(); }
    } else if (what === 'judge') { $('endSheet').close(); review(); }
    else if (what === 'rematch' || what === 'next') {
      const bot = G.bot + (what === 'next' ? 1 : 0), time = G.time;
      $('endSheet').close();
      save.last = bot + 1;
      // the colours change from game to game, unless the player always wants the same
      start(bot, save.color === 'r' ? (G.you ? 'w' : 'b') : save.color, time);
    }
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (b && !b.disabled) act(b.dataset.do);
    const s = e.target.closest('[data-step]');
    if (s) look({ first: 0, back: view - 1, next: view + 1, last: boards.length - 1 }[s.dataset.step]);
    const p = e.target.closest('[data-ply]');
    if (p) look(+p.dataset.ply);
  });
  for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });

  function applyLook() {
    document.documentElement.dataset.board = save.theme;
    board.classList.toggle('nocoords', !save.coords);
    board.classList.toggle('nodots', !save.dots);
    S.set(save.sound);
  }
  function drawSettings() {
    $('themes').innerHTML = Object.entries(THEMES).map(([k, n]) => `<button type="button" role="radio" aria-checked="${save.theme === k}" tabindex="${save.theme === k ? 0 : -1}" data-theme-id="${k}"><i data-board="${k}"></i>${n}</button>`).join('');
    $('switches').innerHTML = Object.entries(SWITCHES).map(([k, n]) => `<button type="button" role="switch" aria-checked="${!!save[k]}" data-switch="${k}">${n}<i></i></button>`).join('');
  }
  $('themes').addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    save.theme = el.dataset.themeId;
    choose($('themes'), el);
    applyLook(); store(); S.move(true);
  });
  $('switches').addEventListener('click', (e) => {
    const el = e.target.closest('button');
    if (!el) return;
    const k = el.dataset.switch;
    save[k] = !save[k];
    el.setAttribute('aria-checked', save[k]);
    applyLook(); store(); S.move(true);
  });

  // ---------- begin ----------
  applyLook();
  const old = save.game;
  setup();
  const fits = old && BOTS[old.bot] && TIMES[old.time] && Array.isArray(old.moves) && old.moves.length > 1 && (() => {
    // only a game that can be played from the start to its last move is worth offering
    E.load();
    const ok = old.moves.every((m) => E.legal().includes(m) && (E.make(m), true)) && !E.result();
    E.load();
    return ok;
  })();
  if (fits) {
    const b = BOTS[old.bot];
    confirmBox({ title: `Carry on against ${b.name}?`, text: `Your game stopped after ${Math.ceil(old.moves.length / 2)} moves. The clocks waited for you.`, yes: 'Carry on', no: 'New game', img: b.id }).then((yes) => {
      if (!yes) { save.game = null; store(); return; }
      open(old);
      S.start();
      if (!yourTurn()) botMoves();
    });
  }
})();
