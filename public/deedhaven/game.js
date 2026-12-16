/*
 * Deedhaven: the harbour on screen, the decisions in its middle, the popups and the flow of a game. Rules and bots live in
 * engine.js, drawings in art.js, sounds in sound.js.
 *
 * The loop asks whoever has to decide for an action, gives it to the engine and shows what happened, event by event.
 */
(function () {
  'use strict';
  const E = window.HavenEngine, A = window.HavenArt, S = window.HavenSound, GS = window.GS;
  const KEY = 'deedhaven-v1', $ = (id) => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
  const BLURB = {
    easy: 'Easy bots pass up good plots and sell theirs too cheaply.',
    medium: 'Medium bots buy most of what they land on, but plan little.',
    hard: 'Hard bots collect districts, use the wind well and keep money back.',
    elite: 'Elite bots play out the next rounds in their heads before they decide.',
    adaptive: 'Adaptive bots follow how you play, so the game stays open.',
  };
  /** The lengths of a game: rounds, and about how many minutes for 2, 3 and 4 players. */
  const LENGTHS = { quick: { name: 'Quick', limit: 12, min: [5, 7, 9] }, normal: { name: 'Normal', limit: 24, min: [10, 14, 18] }, full: { name: 'Full', limit: 0, min: [18, 25, 30] } };
  /** The colour themes. Their colours are in style.css. */
  const LOOKS = { lagoon: 'Lagoon', ember: 'Ember', meadow: 'Meadow', midnight: 'Midnight', sherbet: 'Sherbet' };
  const CROWN = '<path d="M5 18 3.5 8l5 4L12 5.5l3.5 6.5 5-4L19 18z"/>';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${A.STAR}"/></svg>`).join('')}</span>`;
  const num = (n) => Math.round(n).toLocaleString('en-US');
  /** An amount of clams: the number and a shell. `clams` is the same in words, for labels. */
  const amt = (n) => `<span class="amt">${num(n)}${A.SHELL}<span class="sr"> clams</span></span>`;
  const clams = (n) => `${num(n)} clams`;
  const T = E.TILES, kindClass = (at) => `k-${T[at].kind === 'plot' ? T[at].group : T[at].kind}`;
  const SET_NAMES = [...E.DISTRICTS.map((d) => d.name), 'Ferries'], setClass = (k) => `k-${k < E.ROUTES ? k : 'ferry'}`;
  const floorsText = (n) => `${n} floor${n === 1 ? '' : 's'}`;

  // ---------- saved progress ----------
  // Bot levels count from 1, like the levels of the other games, and all are open from the start.
  let save = { stars: {}, level: 'easy', people: 1, bots: 2, length: 'normal', piece: 0, look: 'lagoon', fast: false, sound: true, skill: 1, wins: 0, played: 0, streak: 0, next: 0, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start fresh */ }
  if (!E.LEVELS.includes(save.level)) save.level = 'easy';
  if (![1, 2, 3, 4].includes(save.people)) save.people = 1;
  if (![0, 1, 2, 3].includes(save.bots)) save.bots = 2;
  if (!LENGTHS[save.length]) save.length = 'normal';
  if (![0, 1, 2, 3].includes(save.piece)) save.piece = 0;
  if (!LOOKS[save.look]) save.look = 'lagoon';
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  if (!(save.skill >= E.BASE_MIN && save.skill <= E.BASE_MAX)) save.skill = 1;
  if (!Number.isInteger(save.next) || save.next < 0) save.next = 0;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is full or off */ } };
  function look(name) { save.look = name; document.documentElement.dataset.look = name; store(); }
  look(save.look);

  // ---------- the game and its time ----------
  /** The game on the board: { g: the engine's game, colours: the animal of each seat, level, log }. */
  let G = null, on = false, life = 0;
  const going = () => on && G.g.phase !== 'over';
  const keep = () => { save.game = going() ? G : null; store(); };
  // Everything that waits belongs to one game. When another game starts, the waits of the old one never finish, so its
  // half-played turn simply stops.
  const hold = (begin) => { const mine = life; return new Promise((done) => begin((v) => { if (mine === life) done(v); })); };
  const wait = (ms) => hold((done) => setTimeout(done, ms * (save.fast ? 0.5 : 1)));
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  /** The game stands still behind a popup and in a hidden tab. */
  const calm = async () => { while (sheetOpen() || document.hidden) await hold((done) => setTimeout(done, 150)); };
  const glide = (el, frames, ms, easing = 'ease') => hold((done) => {
    const long = motion.matches ? 1 : ms * (save.fast ? 0.5 : 1);
    el.animate(frames, { duration: long, easing });
    setTimeout(done, long); // a hidden tab stops animations, but not the game
  });

  const people = () => G.g.players.filter((p) => p.human).length;
  const solo = () => people() === 1;
  const human = (s) => G.g.players[s].human;
  const you = (s) => human(s) && solo();
  const colour = (s) => G.colours[s];
  const nameOf = (s) => (!human(s) ? A.BOTS[colour(s)] : solo() ? 'You' : A.ANIMALS[colour(s)]);
  const tag = (s) => `<b class="p${colour(s)}">${nameOf(s)}</b>`;
  /** "You pay" or "Maple pays". */
  const Tag = (s, mine, theirs = mine) => `${tag(s)} ${you(s) ? mine : theirs}`;
  const whom = (s) => (s < 0 ? 'the bank' : you(s) ? `<b class="p${colour(s)}">you</b>` : tag(s));
  const faceOf = (s) => A.face(colour(s));
  const skill = () => (G.level === 'adaptive' ? E.adapt(G.g, save.skill) : E.skillOf(G.level));
  const plain = (html) => html.replace(/<[^>]+>/g, '');
  const say = (text) => { $('say').textContent = text; };
  function status(html) {
    const line = document.createElement('span');
    line.innerHTML = html;
    $('status').replaceChildren(line);
    say(plain(html));
  }
  const LOG = 24;
  function note(html, turn) {
    G.log = [{ html, turn: !!turn }, ...G.log].slice(0, LOG);
    const li = document.createElement('li');
    li.innerHTML = html;
    if (turn) li.className = 't';
    $('log').prepend(li);
    while ($('log').children.length > LOG) $('log').lastChild.remove();
  }

  // ---------- the board ----------
  const UNIT = 100 / 8;
  /** The row and column (from 0) of a square. The gate is at the top left, and the way round goes clockwise. */
  function cell(i) {
    const side = Math.floor(i / E.SIDE), k = i % E.SIDE;
    return side === 0 ? [0, k] : side === 1 ? [k, 7] : side === 2 ? [7, 7 - k] : [7 - k, 0];
  }
  $('water').innerHTML = A.chart();
  $('tiles').innerHTML = T.map((t, i) => {
    const [r, c] = cell(i);
    return `<button type="button" class="tile ${kindClass(i)}${t.price ? '' : ' bare'}" data-at="${i}" aria-label="${t.name}" style="grid-area:${r + 1}/${c + 1}"><span class="art">${A.place(t)}</span><span class="nm"><span class="lg">${t.name}</span><span class="sh">${t.code}</span></span>${t.price ? `<span class="pr">${num(t.price)}</span>` : ''}${t.kind === 'plot' ? A.GLIM : ''}</button>`;
  }).join('');
  const tileEls = [...$('tiles').children];
  function paint(at) {
    const g = G.g, t = T[at], el = tileEls[at], o = g.own[at], n = g.lv[at];
    for (let c = 0; c < 4; c++) el.classList.toggle('p' + c, o >= 0 && colour(o) === c);
    el.classList.toggle('own', o >= 0);
    el.classList.toggle('pawned', g.pawn[at]);
    el.classList.toggle('lit', t.kind === 'plot' && g.lantern === t.group);
    const art = el.querySelector('.art');
    if (t.kind === 'plot' && art.dataset.n !== String(n)) { art.dataset.n = n; art.innerHTML = A.place(t, n); }
    const pr = el.querySelector('.pr');
    pr.textContent = g.pawn[at] ? 'Pawned' : o >= 0 ? `Rent ${num(E.rent(g, at))}` : num(t.price);
    const whose = o < 0 ? 'for sale' : you(o) ? 'yours' : `owned by ${nameOf(o)}`;
    el.setAttribute('aria-label', `${t.name}, ${clams(t.price)}, ${whose}${n ? `, ${floorsText(n)}` : ''}${g.pawn[at] ? ', pawned' : ''}`);
  }
  const paintAll = () => E.DEEDS.forEach(paint);
  const light = (...at) => tileEls.forEach((el, i) => el.classList.toggle('here', at.includes(i)));
  const flash = (at) => tileEls[at].animate([{ transform: 'none' }, { transform: 'scale(1.16)', zIndex: 5, offset: 0.4 }, { transform: 'none' }], { duration: motion.matches ? 1 : 420, easing: 'ease-out' });

  // ---------- the players ----------
  let shown = { cash: [], pos: [] }, pieceEls = [];
  function build() {
    const g = G.g;
    $('players').dataset.n = g.n;
    $('players').innerHTML = g.players.map((p, s) => `<button type="button" class="seat p${colour(s)}" id="seat${s}"><span class="avatar">${faceOf(s)}</span><span class="who"><span class="name">${nameOf(s)}</span><b><span id="cash${s}">${num(p.cash)}</span>${A.SHELL}</b></span><span class="holds" id="holds${s}"></span></button>`).join('');
    $('pieces').innerHTML = g.players.map((_, s) => `<div class="piece p${colour(s)}">${A.piece(colour(s))}</div>`).join('');
    pieceEls = [...$('pieces').children];
    $('log').innerHTML = G.log.map((l) => `<li${l.turn ? ' class="t"' : ''}>${l.html}</li>`).join('');
    shown = { cash: g.players.map((p) => p.cash), pos: g.players.map((p) => p.pos) };
    paintAll();
    g.players.forEach((p, s) => { holds(s); $('seat' + s).classList.toggle('out', !!p.out); pieceEls[s].classList.toggle('out', !!p.out); });
    place();
    marks();
  }
  /** On a player's card: the wind tokens, and small squares for what they own, district by district. */
  function holds(s) {
    const g = G.g, w = g.players[s].wind;
    $('holds' + s).innerHTML = `<span class="winds" title="${w} wind token${w === 1 ? '' : 's'}" aria-label="${w} wind token${w === 1 ? '' : 's'}">${A.PUFF}${w}</span>` + E.SETS.map((set, k) => {
      const n = E.count(g, s, k);
      return n ? `<span class="${setClass(k)}${n === set.length ? ' full' : ''}" title="${SET_NAMES[k]}">${set.map((t) => `<i${g.own[t] === s ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
    }).join('');
  }
  /** Fog and bankruptcy as a flag on the card, and the round. */
  function marks() {
    G.g.players.forEach((p, s) => {
      const el = $('seat' + s), text = p.out ? 'Bankrupt' : p.fog ? 'In the fog' : '';
      let flag = el.querySelector('.flag');
      pieceEls[s].classList.toggle('misty', !!p.fog);
      if (!text) { flag?.remove(); return; }
      if (!flag) { flag = document.createElement('span'); flag.className = 'flag'; el.append(flag); }
      flag.textContent = text;
    });
    $('round').textContent = `Round ${G.g.round}${G.g.limit ? ` of ${G.g.limit}` : ''}`;
  }
  function money(cash) {
    cash.forEach((v, s) => {
      if (shown.cash[s] === v) return;
      const el = $('cash' + s), from = shown.cash[s], t0 = performance.now(), ms = motion.matches ? 1 : 450, mine = life, box = el.parentElement;
      shown.cash[s] = v;
      box.classList.remove('up', 'down');
      void box.offsetWidth;
      box.classList.add(v > from ? 'up' : 'down');
      (function step(now) {
        if (mine !== life || shown.cash[s] !== v) return;
        const k = document.hidden ? 1 : clamp((now - t0) / ms, 0, 1);
        el.textContent = num(from + (v - from) * k);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
      setTimeout(() => { if (mine === life && shown.cash[s] === v) el.textContent = num(v); }, ms + 60);
    });
  }
  const moods = [];
  function mood(s, m, ms = 1800) {
    const el = $('seat' + s);
    clearTimeout(moods[s]);
    el.classList.remove('glad', 'hurt');
    if (m) el.classList.add(m);
    if (m && ms) moods[s] = setTimeout(() => el.classList.remove(m), ms);
  }
  function turnTo(s) {
    pieceEls.forEach((el, i) => { $('seat' + i).classList.toggle('now', i === s); el.classList.toggle('now', i === s); el.classList.remove('ready'); });
  }

  // ---------- the boats ----------
  const SPREAD = [[[0, 0]], [[0, 0]], [[-0.22, 0], [0.22, 0]], [[-0.24, -0.16], [0.24, -0.16], [0, 0.2]], [[-0.24, -0.16], [0.24, -0.16], [-0.24, 0.2], [0.24, 0.2]]];
  /** Where a boat lies, in parts of a hundred of the board; several on one square lie side by side. */
  function standing(s) {
    const at = shown.pos[s], [r, c] = cell(at), here = shown.pos.map((_, i) => i).filter((i) => shown.pos[i] === at && !G.g.players[i].out), [x, y] = SPREAD[here.length][Math.max(0, here.indexOf(s))] || [0, 0];
    return [(c + 0.5 + x) * UNIT, (r + 0.5 + y) * UNIT];
  }
  function place() {
    pieceEls.forEach((el, s) => { const [x, y] = standing(s); el.style.setProperty('--x', x); el.style.setProperty('--y', y); });
  }
  /** Moves a boat to a square and shows the way there as a hop of this height (a part of the board). */
  async function hop(s, to, ms, high, grow) {
    const size = $('board').clientWidth / 100, a = standing(s);
    shown.pos[s] = to;
    place();
    const b = standing(s), dx = (a[0] - b[0]) * size, dy = (a[1] - b[1]) * size;
    await glide(pieceEls[s], [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 - size * high}px) scale(${grow}) rotate(${dx > 0 ? -7 : 7}deg)`, offset: 0.5 }, { transform: 'none' }], ms, 'linear');
  }
  async function walk(s, from, steps) {
    const n = Math.abs(steps), ms = n > 12 ? 90 : 165;
    for (let k = 1; k <= n; k++) { S.play('step', k - 1); await hop(s, (from + Math.sign(steps) * k + E.N) % E.N, ms, 2.6, 1.08); }
  }

  // ---------- the dice ----------
  const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  // where each number sits on the cube, and the turn that brings it to the front
  const SIDES = { 1: '', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };
  const FRONT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  $('dice').innerHTML = [0, 1].map(() => `<div class="die"><div class="tilt"><div class="cube">${[1, 2, 3, 4, 5, 6].map((n) => `<i data-n="${n}" style="transform:${SIDES[n]} translateZ(calc(var(--ds) / 2 - .5px))">${PIPS[n].map((p) => `<s style="grid-area:${Math.ceil(p / 3)}/${((p - 1) % 3) + 1}"></s>`).join('')}</i>`).join('')}</div></div></div>`).join('');
  const cubes = [...document.querySelectorAll('.cube')];
  function showDice(d) {
    cubes.forEach((c, i) => { c.style.transform = `rotateX(${FRONT[d[i]][0]}deg) rotateY(${FRONT[d[i]][1]}deg)`; c.querySelectorAll('i').forEach((f) => f.classList.toggle('side', +f.dataset.n !== d[i])); });
  }
  async function throwDice(d) {
    S.play('dice');
    const before = cubes.map((c) => c.style.transform);
    showDice(d);
    await Promise.all(cubes.map((c, i) => {
      const [x, y] = FRONT[d[i]], ms = 680 + i * 70;
      glide(c.closest('.die'), [{ transform: 'none' }, { transform: `translateY(-42%) rotate(${i ? 14 : -14}deg)`, offset: 0.4 }, { transform: 'translateY(6%)', offset: 0.82 }, { transform: 'none' }], ms, 'ease-in-out');
      return glide(c, [{ transform: before[i] }, { transform: `rotateX(${x + 720}deg) rotateY(${y + (i ? -720 : 720)}deg)` }], ms, 'cubic-bezier(.15,.6,.3,1)');
    }));
  }

  // ---------- money on its way ----------
  const purse = (s) => { const r = (s < 0 ? $('status') : $('seat' + s).querySelector('.avatar')).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  function coins(from, to, amount) {
    if (motion.matches || document.hidden) return;
    const a = purse(from), b = purse(to), n = clamp(Math.round(amount / 25) + 3, 3, 11), near = () => (Math.random() - 0.5) * 30;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'), bend = (Math.random() - 0.5) * 130, x = a[0] + near(), y = a[1] + near();
      c.className = 'coin';
      c.innerHTML = A.SHELL;
      $('fly').append(c);
      c.animate([{ transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: 0.15 }, { transform: `translate(${(x + b[0]) / 2 + bend}px,${(y + b[1]) / 2 - 50}px) scale(1.15) rotate(180deg)`, offset: 0.6 }, { transform: `translate(${b[0]}px,${b[1]}px) scale(.6) rotate(360deg)`, opacity: 0.9 }], { duration: 620, delay: i * 38, easing: 'ease-in-out', fill: 'both' }).onfinish = () => c.remove();
    }
  }
  function plus(s, amount) {
    if (document.hidden) return;
    const r = $('seat' + s).getBoundingClientRect(), el = document.createElement('div');
    el.className = `plus${amount < 0 ? ' minus' : ''}`;
    el.textContent = `${amount < 0 ? '−' : '+'}${num(Math.abs(amount))}`;
    $('fly').append(el);
    const x = clamp(r.left + r.width * 0.4, 4, document.documentElement.clientWidth - el.offsetWidth - 6), y = r.top + r.height * 0.3;
    el.animate([{ transform: `translate(${x}px,${y + 14}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: 0.16 }, { transform: `translate(${x}px,${y - 4}px)`, opacity: 1, offset: 0.75 }, { transform: `translate(${x}px,${y - 24}px)`, opacity: 0 }], { duration: 1300, easing: 'ease-out', fill: 'both' }).onfinish = () => el.remove();
  }

  // ---------- the panel in the middle ----------
  /** Shows something in the middle of the board. full: 1 takes the place of the dice where there is little room, 2 always. */
  function panel(html, full) {
    $('panel').innerHTML = html;
    $('hub').classList.toggle('full', full === 2 || (full === 1 && $('mid').clientWidth < 460));
  }
  const btn = (key, label, small = '', cls = 'plain', off = false) => `<button type="button" class="${cls}" data-key="${key}"${off ? ' disabled' : ''}>${label}${small ? `<small>${small}</small>` : ''}</button>`;
  const acts = (...b) => `<div class="acts">${b.join('')}</div>`;
  /** The other squares of the district and who has them. */
  const sisters = (at) => `<div class="sister">${E.SETS[E.SET_OF[at]].filter((t) => t !== at).map((t) => { const o = G.g.own[t]; return `<span class="${o >= 0 ? `own p${colour(o)}` : ''}">${T[t].name}${o >= 0 ? `: ${nameOf(o)}` : ''}</span>`; }).join('')}</div>`;
  function deedCard(at, owner = -1) {
    const t = T[at], g = G.g, row = (a, n, lv) => `<div><dt>${a}</dt><dd>${num(E.rentFor(g, at, n, lv))}</dd></div>`;
    const rows = t.kind === 'plot' ? row('Rent', 1) + row('All 3 plots', 3) + row('2 floors', 2, 2) + row('4 floors', 3, 4) : row('1 ferry', 1) + row('2 ferries', 2) + row('All 3', 3);
    return `<div class="deed ${kindClass(at)}"><header><b>${t.name}</b><span>${SET_NAMES[E.SET_OF[at]]}</span></header>${A.place(t, owner < 0 && t.kind === 'plot' ? 2 : 0)}<dl>${rows}</dl>${sisters(at)}${owner >= 0 ? `<span class="stamp p${colour(owner)}">Sold!</span>` : ''}</div>`;
  }
  const lot = (at) => `<div class="lot ${kindClass(at)}">${A.place(T[at], 0)}<div><b>${T[at].name}</b><span>${SET_NAMES[E.SET_OF[at]]}, price ${num(T[at].price)}</span></div></div>`;
  /** Everybody in the auction: a sealed letter for those who have written their bid. */
  const letters = (a) => `<div class="bids">${a.order.map((s) => `<div class="p${colour(s)}${a.bids[s] !== undefined ? ' in' : ''}">${faceOf(s)}<span>${a.bids[s] !== undefined ? 'Sealed' : '…'}</span></div>`).join('')}</div>`;
  const chips = (tiles, cash) => `<div class="chips">${tiles.map((t) => `<span class="${kindClass(t)}">${T[t].name}</span>`).join('')}${cash > 0 || !tiles.length ? `<span class="cash">${cash > 0 ? amt(cash) : 'Nothing'}</span>` : ''}</div>`;

  /** Waiting for a person: { who, done }. Everything a person can do, in the middle or in a popup, ends in `choose`. */
  let asking = null, keyMap = {}, peeked = '';
  function choose(a) {
    if (!asking) return;
    const q = asking;
    asking = null;
    keyMap = {};
    q.done(a);
  }
  const ask = (who) => hold((done) => { asking = { who, done }; drawAsk(who); buttons(); });
  /** Draws a question with its answers: key to action, or to a function that opens something. */
  function question(html, map, full) { keyMap = map; panel(html, full); }
  $('panel').addEventListener('click', (e) => {
    const b = e.target.closest('[data-key]'), a = b && !b.disabled && keyMap[b.dataset.key];
    if (!a) return;
    if (typeof a === 'function') { a(); return; }
    if (a.do !== 'roll' && a.do !== 'bid') S.play('click');
    choose(a);
  });

  const canBuildAny = (s) => E.DEEDS.some((t) => E.canBuild(G.g, s, t));
  const up = (text) => text[0].toUpperCase() + text.slice(1);
  /** What waits on a square for the player whose turn it is, in a few words. */
  function fate(at, me) {
    const g = G.g, t = T[at], o = g.own[at];
    if (t.price) return o < 0 ? `Buy for ${num(t.price)}` : o === me ? (solo() ? 'Yours' : 'Your own') : g.pawn[at] ? 'Pawned, no rent' : `Rent ${num(E.rent(g, at))}`;
    return { gate: `Get ${E.SALARY}`, bottle: 'A message', dues: 'Pay a tenth', break: 'A wind token', lantern: 'Hang lanterns', fog: 'Lost in fog' }[t.kind];
  }
  /** The bid slip: everybody writes a number, and nobody else sees it. */
  function bidSlip(me) {
    const g = G.g, a = g.auction, p = g.players[me], max = Math.floor(p.cash / 5) * 5;
    let bid = clamp(Math.round((T[a.at].price * 0.7) / 5) * 5, E.LEAST, max);
    const draw = () => { $('bidNow').innerHTML = amt(bid); $('bid').value = bid; };
    question(`${lot(a.at)}<p class="price" id="bidNow"></p>
      <div class="slide"><button type="button" data-key="less" aria-label="5 clams less">−</button><input type="range" id="bid" min="${E.LEAST}" max="${max}" step="5" aria-label="Your bid"><button type="button" data-key="more" aria-label="5 clams more">+</button></div>
      ${acts(btn('bid', 'Seal the bid', '', 'go'), btn('none', 'No bid'))}<p class="say hint">The highest bid wins and pays what it says.</p>`, {
      less: () => { bid = clamp(bid - 5, E.LEAST, max); draw(); }, more: () => { bid = clamp(bid + 5, E.LEAST, max); draw(); },
      bid: () => choose({ do: 'bid', amount: bid }), none: { do: 'bid', amount: 0 },
    }, 2);
    $('bid').oninput = (e) => { bid = +e.target.value; draw(); };
    draw();
  }
  function drawAsk(me) {
    const g = G.g, p = g.players[me], lead = (text) => status(solo() ? up(text) : `${tag(me)}, ${text}`);
    pieceEls[me].classList.toggle('ready', g.phase === 'roll');
    if (g.phase === 'roll' && p.fog) {
      lead('you are lost in the fog');
      question(`<p class="say">Roll ${E.CLEAR} or more to find the way out${p.fog > 1 ? '. After this try it lifts by itself' : ''}.</p>${acts(btn('roll', 'Roll', '', 'go'), btn('breeze', 'Use the wind', '1 token', 'plain', !p.wind), btn('pilot', 'Call a pilot', num(E.PILOT), 'plain', p.cash < E.PILOT))}`, { roll: { do: 'roll' }, breeze: { do: 'breeze' }, pilot: { do: 'pilot' } });
    } else if (g.phase === 'roll') {
      lead('your turn');
      question(acts(btn('roll', 'Roll', '', 'go roll'), canBuildAny(me) ? btn('build', 'Build') : ''), { roll: { do: 'roll' }, build: () => plots(me) });
    } else if (g.phase === 'shift') {
      const sum = g.dice[0] + g.dice[1], goal = (by) => (p.pos + sum + by) % E.N;
      lead(`where to? You have ${p.wind} wind token${p.wind > 1 ? 's' : ''}`);
      light(goal(-1), goal(0), goal(1));
      question(`<div class="ways">${[-1, 0, 1].map((by) => { const at = goal(by); return `<button type="button" class="way ${kindClass(at)}${by ? '' : ' go'}" data-key="w${by}"><span class="cost">${by ? `${A.PUFF}${sum + by}` : `Rolled ${sum}`}</span>${A.place(T[at], g.lv[at])}<b>${T[at].name}</b><small>${fate(at, me)}</small></button>`; }).join('')}</div>`, { 'w-1': { do: 'go', by: -1 }, w0: { do: 'go', by: 0 }, w1: { do: 'go', by: 1 } }, 1);
    } else if (g.phase === 'lantern') {
      lead('where shall the lanterns hang?');
      const map = {};
      question(`<p class="say">Rents there go up by half, until somebody moves them.</p><div class="spots">${E.DISTRICTS.map((d, k) => {
        map['d' + k] = { do: 'hang', set: k };
        return `<button type="button" class="spot ${setClass(k)}" data-key="d${k}"><b>${d.name}</b><span>${d.tiles.map((t) => `<i class="${g.own[t] >= 0 ? `p${colour(g.own[t])} own` : ''}"></i>`).join('')}${g.lantern === k ? ' lit now' : ''}</span></button>`;
      }).join('')}</div>`, map, 2);
    } else if (g.phase === 'buy') {
      const t = T[g.offer], short = t.price - p.cash;
      lead(`${t.name} is for sale`);
      question(`${deedCard(g.offer)}${acts(btn('buy', `Buy for ${num(t.price)}`, short > 0 ? `${num(short)} short` : '', 'go', short > 0), btn('decline', 'Auction'), short > 0 ? btn('plots', 'Raise money') : '')}`, { buy: { do: 'buy' }, decline: { do: 'decline' }, plots: () => plots(me) }, 1);
    } else if (g.phase === 'auction') {
      const key = `${life}/${g.round}/${g.turn}/${g.auction.at}/${me}`;
      lead('write your bid');
      // with several people at one device, the slip waits until the right one has it
      if (solo() || peeked === key) bidSlip(me);
      else question(`${lot(g.auction.at)}${letters(g.auction)}<p class="say">Hand the device to ${tag(me)}. Everyone else looks away.</p>${acts(btn('ready', 'I’m ready', '', 'go'))}`, { ready: () => { S.play('click'); peeked = key; bidSlip(me); } }, 2);
    } else if (g.phase === 'debt') {
      const d = g.dues[0], can = E.raisable(g, me) >= d.amount;
      lead('you are short of money');
      question(`<p class="say">Owed to ${whom(d.to)}</p><p class="price">${amt(d.amount)}</p><p class="say">In hand: ${num(p.cash)}. ${can ? 'Sell floors or pawn your plots.' : 'Selling and pawning everything is not enough.'}</p>${can ? acts(btn('auto', 'Raise it for me', '', 'go'), btn('plots', 'Choose myself')) : acts(btn('quit', 'Give up', '', 'go'), btn('trade', 'Try a trade'))}`, { auto: { do: 'auto' }, plots: () => plots(me), quit: { do: 'quit' }, trade: () => trade(me) }, 2);
    } else if (g.phase === 'deal') {
      const d = g.deal;
      status(`${Tag(d.a, 'offer', 'offers')} ${whom(me)} a trade`);
      question(`<div class="swap"><div><h3>You get</h3>${chips(d.give, d.cash)}</div><div><h3>You give</h3>${chips(d.get, -d.cash)}</div></div><p class="say">${dealWords(d, me)}</p>${acts(btn('yes', 'Accept', '', 'go'), btn('no', 'No, thanks'))}`, { yes: { do: 'yes' }, no: { do: 'no' } }, 2);
    } else {
      lead('anything else?');
      question(acts(btn('end', 'End turn', '', 'go'), btn('build', 'Build')), { end: { do: 'end' }, build: () => plots(me) });
    }
  }
  /** What a deal means for the districts, in a line. */
  function dealWords(d, me) {
    const g = G.g, own = g.own.slice(), other = me === d.a ? d.b : d.a;
    for (const t of d.give) own[t] = d.b;
    for (const t of d.get) own[t] = d.a;
    const grown = (p) => E.DISTRICTS.map((x, k) => [x.name, E.count(g, p, k, own), E.count(g, p, k)]).filter(([, now, was]) => now > was && now > 1).map(([name, now]) => (now === 3 ? `all of ${name}` : `two plots in ${name}`)).join(' and ');
    const a = grown(me), b = grown(other);
    return [a && `You will have ${a}.`, b && `${nameOf(other)} will have ${b}.`].filter(Boolean).join(' ');
  }

  // ---------- showing what happened ----------
  /** What a payment was for. */
  const bill = (e) => ({ rent: () => `${amt(e.amount)} rent for ${T[e.at].name}`, dues: () => `${amt(e.amount)} harbour dues`, pilot: () => `the pilot’s ${amt(e.amount)}`, gift: () => amt(e.amount), card: () => amt(e.amount) }[e.why]());
  const whole = (at) => T[at].kind === 'plot' && G.g.own[at] >= 0 && E.count(G.g, G.g.own[at], E.SET_OF[at]) === 3;
  const SHOW = {
    async dice(e, s) {
      panel('');
      pieceEls[s].classList.remove('ready');
      await throwDice(e.d);
      status(Tag(s, `rolled ${e.d[0] + e.d[1]}`));
      note(`${Tag(s, 'rolled')} ${e.d[0]} and ${e.d[1]}`, true);
      await wait(200);
    },
    async wind(e, s) {
      S.play('wind'); holds(s);
      status(`${e.why === 'double' ? 'A double! ' : ''}${Tag(s, 'get', 'gets')} a wind token`); note(`${Tag(s, 'got')} a wind token`);
      await wait(750);
    },
    async shift(e, s) {
      S.play('wind'); holds(s);
      status(`The wind takes ${whom(s)} one square ${e.by > 0 ? 'further' : 'less far'}`); note(`${Tag(s, 'used')} a wind token`);
      await wait(600);
    },
    async move(e, s) { panel(''); light(); await walk(s, e.from, e.steps); },
    async land(e, s, ev) {
      light(e.at);
      status(G.g.own[e.at] === s && !ev.some((x) => x.t === 'buy') ? `${Tag(s, 'are', 'is')} at home: ${T[e.at].name}` : `${Tag(s, 'land', 'lands')} on ${T[e.at].name}`);
      await wait(220);
    },
    async gain(e, s) {
      money(e.cash); plus(s, e.amount); coins(-1, s, e.amount); S.play('coins', 5); mood(s, 'glad');
      if (e.why === 'salary') status(`${Tag(s, 'pass', 'passes')} the Gate: ${amt(e.amount)}`);
      note(`${Tag(s, 'got')} ${amt(e.amount)}${e.why === 'salary' ? ' at the Harbour Gate' : ''}`);
      await wait(650);
    },
    async pay(e, s) {
      const what = bill(e), to = e.to, mine = life;
      money(e.cash); plus(s, -e.amount); coins(s, to, e.amount);
      if (to >= 0) setTimeout(() => { if (mine === life) plus(to, e.amount); }, 350);
      S.play('pay', clamp(Math.round(e.amount / 35) + 2, 3, 8));
      status(`${Tag(s, 'pay', 'pays')} ${whom(to)} ${what}`);
      note(`${Tag(s, 'paid')} ${whom(to)} ${what}`);
      if (e.amount >= 40) { mood(s, 'hurt'); if (to >= 0) mood(to, 'glad'); }
      if (e.why === 'rent' && e.amount >= 200) S.play('bad');
      await wait(e.why === 'rent' ? 1050 : to >= 0 ? 480 : 800);
    },
    async card(e, s) {
      const c = E.CARDS[e.id], n = c.cash || c.each || 0;
      const sum = n ? `${n > 0 ? '+' : '−'}${num(Math.abs(n))}${c.each ? ' each' : ''}` : c.floor ? `${c.floor} a floor` : c.wind ? '+1 wind token' : '';
      S.play('card');
      status(`${Tag(s, 'open', 'opens')} a bottle`);
      note(`${Tag(s, 'read')}: ${c.text}`);
      say(`The message says: ${c.text} ${sum}`);
      panel(`<div class="luck k-bottle">${A.place({ kind: 'bottle' })}<div><h3>Message in a bottle</h3><p>${c.text}${sum ? `<b>${sum}</b>` : ''}</p></div></div>${human(s) ? acts(btn('ok', 'OK', '', 'go')) : ''}`, 1);
      if (human(s)) await hold((done) => { keyMap = { ok: () => { S.play('click'); keyMap = {}; done(); } }; });
      else await wait(2100);
      panel('');
    },
    async buy(e, s) {
      money(e.cash);
      if (s < 0) { // an auction without a bid
        S.play('no'); status('No sale'); note(`Nobody bid for ${T[e.at].name}`);
        await wait(700);
        panel('');
        return;
      }
      paintAll(); holds(s); plus(s, -e.amount); flash(e.at); mood(s, 'glad');
      panel(deedCard(e.at, s), 1);
      S.play(e.t === 'buy' ? 'buy' : 'hammer');
      status(`${Tag(s, 'buy', 'buys')} ${T[e.at].name} for ${amt(e.amount)}`);
      note(`${Tag(s, 'bought')} ${T[e.at].name} for ${amt(e.amount)}`);
      await wait(e.t === 'sold' ? 1100 : human(s) ? 800 : 1050);
      if (whole(e.at)) await complete(s, e.at);
      panel('');
    },
    async auction(e) {
      S.play('hammer'); light(e.at);
      status(`${T[e.at].name} goes to auction`); note(`${T[e.at].name} went to auction`);
      panel(`${lot(e.at)}<p class="price">Auction</p><p class="say">One secret bid each</p>`, 2);
      await wait(1000);
    },
    async sealed(e, s) {
      S.play('seal');
      status(`${Tag(s, 'have', 'has')} sealed ${you(s) ? 'your' : 'a'} bid`);
      if (G.g.auction) panel(`${lot(G.g.auction.at)}${letters(G.g.auction)}`, 2);
      await wait(human(s) ? 150 : 420);
    },
    async open(e) {
      S.play('ask');
      status('The bids are opened');
      panel(`${lot(e.at)}<div class="bids open">${e.order.map((s) => `<div class="in p${colour(s)}${e.by === s ? ' top' : ''}">${faceOf(s)}<span>${e.bids[s] ? num(e.bids[s]) : 'No bid'}</span></div>`).join('')}</div>`, 2);
      await wait(1900);
    },
    async build(e, s) {
      const what = e.lv === E.TOP ? `the top floor of ${T[e.at].name}` : `a floor on ${T[e.at].name}`;
      money(e.cash); paint(e.at); flash(e.at); S.play(e.lv === E.TOP ? 'top' : 'build');
      status(`${Tag(s, 'build', 'builds')} ${what}`); note(`${Tag(s, 'built')} ${what}`);
      await wait(human(s) ? 150 : 620);
    },
    sell: (e, s) => books(e, s, 'sell', 'sells', 'sold', `a floor of ${T[e.at].name}`),
    pawn: (e, s) => books(e, s, 'pawn', 'pawns', 'pawned', T[e.at].name),
    redeem: (e, s) => books(e, s, 'get', 'gets', 'got', `${T[e.at].name} back from the pawnbroker`),
    async fog(e, s) {
      S.play('fog'); mood(s, 'hurt', 2500);
      status(`${Tag(s, 'are', 'is')} lost in the fog`); note(`${Tag(s, 'got')} lost in the fog`);
      if (e.from !== E.FOG) await hop(s, E.FOG, 620, 10, 1.4);
      marks(); light(E.FOG);
      await wait(800);
    },
    async clear(e, s) {
      marks(); holds(s); S.play(e.how === 'wind' ? 'wind' : 'deal');
      status(e.how === 'lift' ? 'The fog lifts' : `${Tag(s, 'are', 'is')} out of the fog`);
      note(`${Tag(s, 'left')} the fog${{ wind: ' with a wind token', pilot: ' with a pilot' }[e.how] || ''}`);
      await wait(600);
    },
    async stay(e, s) { S.play('no'); status(`Not enough: ${you(s) ? 'you stay' : Tag(s, 'stays')} in the fog`); await wait(900); },
    async hang(e, s) {
      S.play('lantern'); paintAll();
      status(`${Tag(s, 'hang', 'hangs')} the lanterns in ${SET_NAMES[e.set]}`); note(`${Tag(s, 'hung')} the lanterns in ${SET_NAMES[e.set]}`);
      E.SETS[e.set].forEach((t, i) => setTimeout(() => flash(t), i * 130));
      panel('');
      await wait(1200);
    },
    async turn(e, s) { marks(); light(); turnTo(s); if (human(s)) S.play('turn'); },
    async boom(e) {
      marks(); paintAll(); S.play('whole');
      status(`Round ${G.g.round}`); note(`Rents went up: they are now ${e.part}% higher`);
      panel(`<p class="say big">Rents are rising!</p><p class="say">Every rent is now ${e.part}% higher than at the start.</p>`);
      await wait(1900);
      panel('');
    },
    async short(e, s) { S.play('bad'); mood(s, 'hurt', 3000); status(`${Tag(s, 'owe', 'owes')} ${amt(e.amount)} and ${you(s) ? 'are' : 'is'} short of money`); await wait(human(s) ? 300 : 900); },
    async offer(e, s) { if (human(e.deal.b)) S.play('ask'); else { status(`${Tag(s, 'offer', 'offers')} ${whom(e.deal.b)} a trade`); await wait(700); } },
    async refuse(e) { S.play('no'); panel(''); status(Tag(e.deal.b, 'say no', 'says no')); await wait(500); },
    async deal(e) {
      const d = e.deal, tiles = [...d.give, ...d.get], list = (x, c) => [...x.map((t) => T[t].name), ...(c > 0 ? [amt(c)] : [])].join(', ') || 'nothing';
      const html = `${Tag(d.a, 'gave')} ${whom(d.b)} ${list(d.give, d.cash)} for ${list(d.get, -d.cash)}`;
      paintAll();
      for (const t of tiles) flash(t);
      holds(d.a); holds(d.b); money(e.cash); mood(d.a, 'glad'); mood(d.b, 'glad'); S.play('deal');
      if (d.cash) coins(d.cash > 0 ? d.a : d.b, d.cash > 0 ? d.b : d.a, Math.abs(d.cash));
      status('It’s a deal!'); note(html); say(plain(html));
      panel(`<p class="say big">Deal!</p><p class="say">${html}</p>`);
      await wait(2000);
      for (const k of new Set(tiles.map((t) => E.SET_OF[t]))) if (whole(E.SETS[k][0]) && tiles.some((t) => E.SET_OF[t] === k)) await complete(G.g.own[E.SETS[k][0]], E.SETS[k][0]);
      panel('');
    },
    async bankrupt(e, s) {
      const n = e.tiles.length;
      S.play('broke');
      paintAll();
      G.g.players.forEach((_, i) => holds(i));
      money(e.cash); marks(); mood(s, 'hurt', 0);
      $('seat' + s).classList.add('out'); pieceEls[s].classList.add('out');
      status(`${Tag(s, 'are', 'is')} out of the game`); note(`${Tag(s, 'went')} bankrupt`);
      panel(`<p class="say big">${plain(Tag(s, 'are', 'is'))} bankrupt</p>${n ? `<p class="say">${e.to >= 0 ? Tag(e.to, 'take', 'takes') : 'The bank takes'} over ${n} square${n > 1 ? 's' : ''}.</p>` : ''}`);
      await wait(2200);
      panel('');
    },
  };
  SHOW.sold = SHOW.buy;
  async function books(e, s, mine, theirs, past, what) {
    money(e.cash); paintAll(); S.play(e.t === 'redeem' ? 'coins' : 'pay', 3);
    status(`${Tag(s, mine, theirs)} ${what}`); note(`${Tag(s, past)} ${what}`);
    await wait(human(s) ? 150 : 480);
  }
  async function show(ev) {
    for (const e of ev) { if (SHOW[e.t]) await SHOW[e.t](e, e.p, ev); money(e.cash); }
    marks();
  }
  async function complete(s, at) {
    const name = SET_NAMES[E.SET_OF[at]];
    S.play('whole');
    E.SETS[E.SET_OF[at]].forEach((t, i) => setTimeout(() => flash(t), i * 110));
    status(`${Tag(s, 'own', 'owns')} all of ${name}`); note(`${Tag(s, 'completed')} ${name}`);
    panel(`<p class="say big">${name} is complete!</p><p class="say">${Tag(s, 'can', 'can')} now build up to four floors there.</p>`);
    await wait(1600);
  }

  // ---------- the flow of a game ----------
  const THINK = { roll: 420, shift: 350, buy: 450, auction: 260, lantern: 500, end: 200, deal: 500, debt: 400 };
  async function loop() {
    for (;;) {
      const g = G.g;
      if (g.phase === 'over') { finish(); return; }
      keep();
      const me = E.actor(g);
      let a;
      if (g.phase === 'roll' || g.phase === 'end') turnTo(me);
      if (!human(me)) {
        await calm();
        await wait(THINK[g.phase]);
        await calm();
        a = E.bot(g, skill());
      } else if (g.phase === 'end' && !sheetOpen() && !canBuildAny(me)) {
        // nothing left to do: the turn passes on by itself
        panel('');
        await wait(450);
        a = { do: 'end' };
      } else {
        const answer = ask(me);
        refresh();
        a = await answer;
        buttons();
        if (a.do === 'again') continue;
        if (a.do === 'auto') {
          while (g.phase === 'debt' && E.actor(g) === me) { const r = E.raise(g, me, 3); if (!r) break; await show(E.act(g, r)); }
          continue;
        }
      }
      await show(E.act(g, a));
    }
  }
  function buttons() {
    $('bPlots').disabled = !on;
    $('bTrade').disabled = !(asking && mayAct(asking.who));
    $('bSound').setAttribute('aria-pressed', save.sound);
    $('bFast').setAttribute('aria-pressed', save.fast);
  }
  function table(o) {
    const n = o.people + o.bots, colours = [o.piece, ...[0, 1, 2, 3].filter((c) => c !== o.piece)].slice(0, n);
    return { g: E.fresh({ humans: colours.map((_, i) => i < o.people), limit: LENGTHS[o.length].limit, first: save.next % n }), colours, level: o.level, log: [] };
  }
  function reset() {
    life++;
    asking = null;
    peeked = '';
    $('fly').replaceChildren();
    panel('');
    build();
    showDice(G.g.dice);
    light();
    turnTo(-1);
    buttons();
  }
  const levelId = () => E.LEVELS.indexOf(G.level) + 1;
  const report = () => GS.level(solo() ? levelId() : 0);
  async function start() {
    G = table(save);
    on = true;
    reset();
    keep();
    report();
    const first = G.g.turn;
    status(Tag(first, 'begin', 'begins'));
    panel(`<p class="say">Everyone starts with ${amt(E.START_CASH)} and gets ${amt(E.SALARY)} at every pass of the Harbour Gate. ${G.g.limit ? `The richest after ${G.g.limit} rounds wins.` : 'The last one left wins.'}</p>`);
    turnTo(first);
    S.play('turn');
    await wait(1900);
    loop();
  }
  function resume() {
    G = save.game;
    on = true;
    reset();
    report();
    loop();
  }
  /** A saved game is used only when nothing is missing from it. */
  function sound(x) {
    try {
      const g = x.g, n = g.n;
      return E.LEVELS.includes(x.level) && n >= 2 && n <= 4 && g.players.length === n && g.players.some((p) => p.human) && g.players.every((p) => Number.isFinite(p.cash) && p.pos >= 0 && p.pos < E.N)
        && [g.own, g.lv, g.pawn].every((a) => a.length === E.N) && x.colours.length === n && new Set(x.colours).size === n && Array.isArray(x.log) && !!THINK[g.phase] && !g.players[E.actor(g)].out;
    } catch { return false; }
  }

  async function finish() {
    const g = G.g, alone = solo(), me = g.players.findIndex((p) => p.human), top = g.rank[0], won = alone && top === me, value = g.rank.map((s) => E.worth(g, s));
    const feats = [['Win the game', true], ['Build a fourth floor', g.players[me].tops > 0], ['Be worth twice the next', value[0] >= 2 * value[1]]], stars = won ? feats.filter((f) => f[1]).length : 0;
    on = false;
    asking = null;
    buttons();
    turnTo(-1);
    light();
    g.players.forEach((_, s) => mood(s, s === top ? 'glad' : 'hurt', 0));
    const more = [];
    if (alone) {
      save.played++;
      if (won) { save.wins++; save.streak++; save.stars[levelId()] = Math.max(save.stars[levelId()] || 0, stars); GS.win(stars, { moves: g.round }); } else { save.streak = 0; GS.fail('lost'); }
      if (won && save.streak > 1) more.push(`${save.streak} wins in a row.`);
      if (G.level === 'adaptive') { save.skill = E.learn(save.skill, won, g.n); more.push(`Next game the bots play at ${near()}.`); }
    }
    save.next = (save.next + 1) % 12;
    keep();
    const title = you(top) ? 'You win!' : `${nameOf(top)} wins!`;
    const why = g.why === 'limit' ? `After ${g.limit} rounds ${you(top) ? 'you are' : `${nameOf(top)} is`} the richest.` : g.why === 'last' ? 'Everyone else is bankrupt.' : alone ? 'You went bankrupt.' : 'Only bots are left.';
    status(title);
    panel('');
    if (human(top)) { confetti(); S.play('win'); } else S.play('lose');
    await wait(won ? 1400 : 1100);
    await calm();
    const head = alone ? me : top, crown = head === top;
    $('overCard').innerHTML = `
      <div class="headline"><div class="champ p${colour(head)} ${crown ? 'glad' : 'hurt'}">${faceOf(head)}${crown ? `<svg class="crown" viewBox="0 0 24 24" aria-hidden="true">${CROWN}</svg>` : ''}</div>
      <h2 id="overTitle">${title}</h2>
      ${won ? `${starRow(stars, true)}<p class="feats">${feats.map(([f, ok]) => `<span class="${ok ? 'ok' : ''}">${f}</span>`).join('')}</p>` : ''}<p class="note">${[why, ...more].join(' ')}</p></div>
      <table class="table"><thead><tr><th>Player</th><th>Rent</th><th>Top floors</th><th>Worth</th></tr></thead><tbody>${g.rank.map((s) => `<tr class="p${colour(s)}${you(s) ? ' you' : ''}"><td>${faceOf(s)}${nameOf(s)}</td><td>${num(g.players[s].rent)}</td><td>${g.players[s].tops}</td><td>${g.players[s].out ? `Out, round ${g.players[s].left}` : num(E.worth(g, s))}</td></tr>`).join('')}</tbody></table>
      <div class="row"><button class="plain" type="button" data-do="new">Change players</button><button class="go" type="button" data-do="again">Play again</button></div>`;
    open('overSheet');
    for (let i = 0; i < stars; i++) setTimeout(() => $('overSheet').open && S.play('star', i), 400 + i * 220);
  }
  $('overCard').addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do;
    if (!what) return;
    S.play('click');
    if (what === 'again') { $('overSheet').close(); start(); } else setup();
  });

  /** Paper lanterns that rise over the harbour. */
  function confetti() {
    if (motion.matches) return;
    const cv = $('fx'), ctx = cv.getContext('2d'), w = (cv.width = innerWidth), h = (cv.height = innerHeight), t0 = performance.now(), COLOURS = ['#ffb84d', '#ff7a59', '#ff5d8f', '#ffd97a', '#8fd6ff'];
    const bits = Array.from({ length: 46 }, (_, i) => ({ x: Math.random() * w, y: h + 20 + Math.random() * h * 0.6, r: 8 + Math.random() * 12, v: 190 + Math.random() * 170, a: Math.random() * 6, c: COLOURS[i % 5] }));
    (function frame(now) {
      const t = Math.max(0, now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (t > 4.6) return;
      for (const b of bits) {
        ctx.save();
        ctx.globalAlpha = clamp((4.6 - t) / 0.9, 0, 1) * 0.95;
        ctx.translate(b.x + Math.sin(t * 1.4 + b.a) * 22, b.y - b.v * t);
        ctx.rotate(Math.sin(t * 1.8 + b.a) * 0.14);
        ctx.shadowColor = b.c; ctx.shadowBlur = 18;
        ctx.fillStyle = b.c;
        ctx.beginPath(); ctx.roundRect(-b.r * 0.8, -b.r, b.r * 1.6, b.r * 2, b.r * 0.6); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,250,220,.75)';
        ctx.beginPath(); ctx.ellipse(0, b.r * 0.25, b.r * 0.35, b.r * 0.6, 0, 0, 7); ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(frame);
    })(t0);
  }

  // ---------- popups ----------
  let byKey = false;
  addEventListener('keydown', () => { byKey = true; }, true);
  addEventListener('pointerdown', () => { byKey = false; }, true);
  function open(id) {
    for (const d of document.querySelectorAll('dialog[open]')) if (d.id !== id) d.close();
    if (!$(id).open) $(id).showModal();
    $(id).scrollTop = 0;
    ($(id).querySelector('.go:not(:disabled)') || $(id).querySelector('.plain'))?.focus({ preventScroll: true, focusVisible: byKey });
  }
  /** Is it this player's moment to build, pawn and trade? */
  const mayAct = (s) => on && !!asking && asking.who === s && E.open(G.g, s);
  /** Whose plots the person at the screen wants to see. */
  const viewer = () => (asking ? asking.who : Math.max(0, G.g.players.findIndex((p) => p.human && !p.out)));

  // one square
  let deedAt = 0;
  const ABOUT = {
    gate: `Every time you pass or reach the Harbour Gate, the bank pays you ${clams(E.SALARY)}.`,
    break: `There is always a breeze here: take a wind token. You can hold up to ${E.WIND_MAX}.`,
    lantern: 'Hang the lanterns in a district of your choice. Every rent there goes up by half, until somebody moves them.',
    fog: `Whoever lands here is lost. On your next turn, roll ${E.CLEAR} or more, spend a wind token or pay a pilot ${clams(E.PILOT)}. After two tries the fog lifts. Your rents still come in.`,
    dues: `Pay a tenth of your money to the bank, at most ${clams(E.DUES_MAX)}.`,
    bottle: 'Open the bottle and read the message. Most of them are good news.',
  };
  function drawDeed() {
    const at = deedAt, t = T[at], g = G.g, o = g.own[at];
    let body = `<p class="note">${ABOUT[t.kind]}</p>`;
    if (t.price) {
      const n = o >= 0 ? E.count(g, o, E.SET_OF[at]) : 0, lv = g.lv[at];
      const line = (a, b, now) => `<div${now && !g.pawn[at] ? ' class="now"' : ''}><span>${a}</span><b>${b}</b></div>`, r = (k, l) => num(E.rentFor(g, at, k, l));
      const rows = t.kind === 'plot'
        ? [1, 2, 3].map((k) => line(['Rent', 'With two plots here', 'With all three'][k - 1], r(k), n === k && !lv)).join('') + [1, 2, 3, 4].map((k) => line(`With ${floorsText(k)}`, r(3, k), lv === k)).join('')
        : ['Rent with one ferry', 'With two ferries', 'With all three'].map((x, k) => line(x, r(k + 1), n === k + 1)).join('');
      body = `<div class="lines">${rows}<div class="rule"></div>${line('Price', num(t.price))}${t.kind === 'plot' ? line('A floor', num(E.floorCost(at))) : ''}${line('Pawned for', num(Math.floor(E.loan(at))))}</div>
        <p class="note">${o < 0 ? 'For sale to whoever lands here.' : `Owned by ${you(o) ? 'you' : nameOf(o)}.${g.pawn[at] ? ' It is pawned, so there is no rent.' : ''}`}${t.kind === 'plot' && g.lantern === t.group ? ' The lanterns hang here: rents are up by half.' : ''}</p>${sisters(at)}${o >= 0 && mayAct(o) ? `<div class="row">${works(at, o, true)}</div>` : ''}`;
    }
    $('deedCard').innerHTML = `<div class="title ${kindClass(at)}"><div><h2 id="deedTitle">${t.name}</h2><p>${t.price ? SET_NAMES[E.SET_OF[at]] : ''}</p></div>${A.place(t, g.lv[at])}</div><div class="${kindClass(at)}">${body}</div><div class="row"><button type="button" class="plain" data-close>Close</button></div>`;
  }
  /** The buttons for what can be done with a square of your own. */
  function works(at, s, large) {
    const g = G.g, lv = g.lv[at], yes = large ? 'go' : 'yes', calmOne = large ? 'plain' : '', broke = g.phase === 'debt';
    const b = (act, label, small, ok, cls = calmOne) => `<button type="button" class="${cls}" data-act="${act}" data-at="${at}" aria-label="${label}: ${T[at].name}, ${small} clams"${ok ? '' : ' disabled'}>${label}<small>${small}</small></button>`;
    if (g.pawn[at]) return b('redeem', 'Get back', num(E.redeemCost(at)), E.canRedeem(g, s, at) && !broke, yes);
    return (lv ? b('sell', 'Sell', `+${num(E.salvage(at))}`, E.canSell(g, s, at)) : b('pawn', 'Pawn', `+${num(Math.floor(E.loan(at)))}`, E.canPawn(g, s, at)))
      + (lv < E.cap(g, s, at) ? b('build', 'Floor', num(E.floorCost(at)), E.canBuild(g, s, at) && !broke, yes) : '');
  }
  for (const id of ['deedSheet', 'plotSheet', 'tradeSheet', 'rulesSheet', 'lookSheet']) $(id).addEventListener('click', (e) => {
    if (e.target === $(id) || e.target.closest('[data-close]')) { $(id).close(); return; }
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) choose({ do: b.dataset.act, at: +b.dataset.at });
  });

  // all plots of a player
  let plotsOf = 0;
  function plots(s) { S.play('click'); plotsOf = s; drawPlots(); open('plotSheet'); }
  function drawPlots() {
    const g = G.g, s = plotsOf, may = mayAct(s), p = g.players[s], sets = E.SETS.map((set, k) => [k, set.filter((t) => g.own[t] === s), set.length]).filter((x) => x[1].length);
    const item = (t) => `<li class="${g.pawn[t] ? 'pawned' : ''}">${A.place(T[t], g.lv[t])}<div><b>${T[t].name}</b><small>${g.pawn[t] ? 'Pawned, no rent' : `Rent ${num(E.rent(g, t))}${g.lv[t] ? `, ${floorsText(g.lv[t])}` : ''}`}</small></div>${may ? `<div class="mini">${works(t, s)}</div>` : ''}</li>`;
    const rows = sets.map(([k, have, n]) => `<section class="region ${setClass(k)}"><h3>${SET_NAMES[k]}${g.lantern === k ? ' (lanterns)' : ''}<span>${have.length === n ? 'Complete' : `${have.length} of ${n}`}</span></h3><ul>${have.map(item).join('')}</ul></section>`).join('');
    const tip = !may ? '' : g.phase === 'debt' ? `You need ${num(g.dues[0].amount)}.` : 'Two plots of a district can have two floors each, all three can have four.';
    $('plotCard').innerHTML = `<h2 id="plotTitle">${you(s) ? 'Your plots' : `${nameOf(s)}’s plots`}</h2><p class="note">${num(p.cash)} in hand, worth ${num(E.worth(g, s))} in all. ${tip}</p>${rows || '<p class="empty">No plots yet.</p>'}<div class="row sticky"><button type="button" class="go" data-close>Done</button></div>`;
  }
  $('bPlots').onclick = () => plots(viewer());
  $('players').addEventListener('click', (e) => { const el = e.target.closest('.seat'); if (el && on) plots(+el.id.slice(4)); });
  $('tiles').addEventListener('click', (e) => { const el = e.target.closest('.tile'); if (el) { S.play('click'); deedAt = +el.dataset.at; drawDeed(); open('deedSheet'); } });

  // trading
  let D = null; // the deal on the table: { a, b, give, get, cash, reply }
  function trade(s) {
    S.play('click');
    D = { a: s, b: E.alive(G.g).find((i) => i !== s), give: [], get: [], cash: 0, reply: '' };
    drawTrade();
    open('tradeSheet');
  }
  function drawTrade() {
    const g = G.g, d = D, card = $('tradeCard'), max = Math.floor(g.players[d.a].cash / 10) * 10, min = -Math.floor(g.players[d.b].cash / 10) * 10;
    const list = (p, picked, side) => {
      const own = E.DEEDS.filter((t) => g.own[t] === p).sort((x, y) => E.loose(g, y) - E.loose(g, x)); // what can't be traded comes last
      return own.map((t) => `<li><button type="button" class="goods ${kindClass(t)}" data-side="${side}" data-t="${t}" aria-pressed="${picked.includes(t)}"${E.loose(g, t) ? '' : ' disabled'}><span>${T[t].name}<small>${!E.loose(g, t) ? 'Floors in the district' : g.pawn[t] ? 'Pawned' : `${num(T[t].price)}, has ${E.count(g, p, E.SET_OF[t])} of 3`}</small></span></button></li>`).join('') || '<li class="empty">No plots</li>';
    };
    const scroll = [...card.querySelectorAll('.sides ul')].map((u) => u.scrollTop);
    d.cash = clamp(d.cash, min, max);
    card.innerHTML = `<h2 id="tradeTitle">Trade</h2>
      <div class="with">${E.alive(g).filter((i) => i !== d.a).map((i) => `<button type="button" class="p${colour(i)}" data-with="${i}" aria-pressed="${i === d.b}">${faceOf(i)}${nameOf(i)}</button>`).join('')}</div>
      <div class="sides"><div><h3>You give</h3><ul>${list(d.a, d.give, 'give')}</ul></div><div><h3>You get</h3><ul>${list(d.b, d.get, 'get')}</ul></div></div>
      <div class="money"><p id="cashLine"></p><div><button type="button" data-step="-10" aria-label="10 clams less">−</button><input type="range" id="cash" min="${min}" max="${max}" step="10" value="${d.cash}" aria-label="Money you add or ask for"><button type="button" data-step="10" aria-label="10 clams more">+</button></div></div>
      <div class="bubble p${colour(d.b)}">${faceOf(d.b)}<div>${d.reply || dealWords(d, d.a) || 'What do you have in mind?'}</div></div>
      <div class="row sticky"><button type="button" class="plain" data-close>Close</button><button type="button" class="go" id="bOffer">Offer</button></div>`;
    card.querySelectorAll('.sides ul').forEach((u, i) => { u.scrollTop = scroll[i] || 0; });
    cashLine();
  }
  function cashLine() {
    $('cashLine').innerHTML = D.cash ? `${D.cash > 0 ? 'You add' : 'You ask for'} <b>${amt(Math.abs(D.cash))}</b>` : 'No money <b>0</b>';
    $('bOffer').disabled = !E.canDeal(G.g, D) || !mayAct(D.a);
  }
  $('tradeCard').addEventListener('input', (e) => { if (e.target.id === 'cash') { D.cash = +e.target.value; D.reply = ''; cashLine(); } });
  $('tradeCard').addEventListener('click', (e) => {
    const b = e.target.closest('button'), d = D;
    if (!b || b.disabled || !d) return;
    if (b.id === 'bOffer') { offer(); return; }
    if (b.dataset.more) { d.cash += +b.dataset.more; offer(); return; }
    if (b.dataset.with) Object.assign(d, { b: +b.dataset.with, get: [], cash: 0 });
    else if (b.dataset.step) d.cash += +b.dataset.step;
    else if (b.dataset.t) { const l = d[b.dataset.side], t = +b.dataset.t, i = l.indexOf(t); if (i < 0) l.push(t); else l.splice(i, 1); } else return;
    d.reply = '';
    S.play('click');
    const again = b.dataset.t ? `[data-t="${b.dataset.t}"]` : b.dataset.step ? `[data-step="${b.dataset.step}"]` : `[data-with="${b.dataset.with}"]`;
    drawTrade();
    $('tradeCard').querySelector(again)?.focus({ preventScroll: true, focusVisible: byKey });
  });
  const NO = ['No, that does not float my boat.', 'I would rather keep my plots.', 'Not for all the herring in the harbour.'];
  async function offer() {
    const g = G.g, d = { a: D.a, b: D.b, give: D.give.slice(), get: D.get.slice(), cash: D.cash };
    if (!E.canDeal(g, d) || !mayAct(d.a)) return;
    if (human(d.b)) { $('tradeSheet').close(); choose({ do: 'offer', deal: d }); return; }
    const a = E.answer(g, d, skill());
    if (a.yes) {
      // both steps at once; then the question on the board is asked again
      const q = asking;
      asking = null;
      $('tradeSheet').close();
      E.act(g, { do: 'offer', deal: d });
      const ev = E.act(g, { do: 'yes' });
      buttons();
      await show(ev);
      q.done({ do: 'again' });
      return;
    }
    S.play('no');
    D.reply = a.more ? `That is not enough for me. <button type="button" class="go" data-more="${a.more}">Add ${num(a.more)}</button>` : `${NO[(d.give.length + d.get.length) % 3]} ${d.give.length ? '' : 'What about one of your plots?'}`;
    drawTrade();
  }
  $('bTrade').onclick = () => { if (asking) trade(asking.who); };

  /** Draws the open popup again after something changed. */
  function refresh() {
    if ($('deedSheet').open) drawDeed();
    if ($('plotSheet').open) drawPlots();
    if ($('tradeSheet').open) drawTrade();
  }

  // the colours
  const swatch = (k) => `<span class="swatch" data-look="${k}"><i></i><i></i><i></i></span>`;
  function drawLooks() {
    $('swatches').innerHTML = Object.entries(LOOKS).map(([k, name]) => `<button type="button" data-v="${k}" aria-pressed="${k === save.look}">${swatch(k)}${name}</button>`).join('');
  }
  $('swatches').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    S.play('click');
    look(b.dataset.v);
    drawLooks();
    $('swatches').querySelector(`[data-v="${save.look}"]`).focus({ focusVisible: byKey });
  });
  $('bLook').onclick = () => { S.play('click'); drawLooks(); open('lookSheet'); };

  // a new game
  /** The fixed level nearest to the adaptive one, in words. */
  function near() {
    const s = clamp(save.skill, 0, 3), i = Math.round(s), name = LEVEL_NAMES[E.LEVELS[i]];
    return Math.abs(s - i) < 0.2 ? name : s > i ? `${name} and a bit` : `just under ${name}`;
  }
  const pick = {};
  function setup() {
    for (const k of ['people', 'bots', 'level', 'length', 'piece']) pick[k] = save[k];
    const busy = going();
    $('newTitle').textContent = busy ? 'New game' : 'Deedhaven';
    $('newNote').textContent = busy ? 'The game you are in will be lost.' : 'Buy plots, build up, and catch the wind.';
    $('bBack').hidden = !busy;
    drawSetup();
    open('newSheet');
  }
  function drawSetup() {
    pick.bots = clamp(pick.bots, pick.people === 1 ? 1 : 0, 4 - pick.people);
    const n = pick.people + pick.bots, one = pick.people === 1;
    const button = (key, v, html, more = '') => `<button type="button" data-v="${v}" aria-pressed="${(key === 'look' ? save.look : pick[key]) === v}"${more}>${html}</button>`;
    const row = (opt, html) => { const box = document.querySelector(`[data-opt="${opt}"]`), i = [...box.children].indexOf(document.activeElement); box.innerHTML = html; if (i >= 0) box.children[i].focus(); };
    row('people', [1, 2, 3, 4].map((k) => button('people', k, k)).join(''));
    row('bots', [0, 1, 2, 3].map((k) => button('bots', k, k, k + pick.people < 2 || k + pick.people > 4 ? ' disabled' : '')).join(''));
    row('level', E.LEVELS.map((l, i) => button('level', l, `${LEVEL_NAMES[l]}${starRow(save.stars[i + 1] || 0)}`, pick.bots ? '' : ' disabled')).join(''));
    row('length', Object.entries(LENGTHS).map(([k, l]) => button('length', k, `${l.name}<small>${l.limit ? `${l.limit} rounds` : 'Last one left'}</small>`)).join(''));
    row('piece', A.ANIMALS.map((x, c) => button('piece', c, A.piece(c), ` class="p${c}" aria-label="${x}"`)).join(''));
    row('look', Object.entries(LOOKS).map(([k, name]) => button('look', k, swatch(k), ` aria-label="${name}" title="${name}"`)).join(''));
    $('oPiece').textContent = one ? 'You are' : 'First player';
    const t = table(pick);
    $('crew').innerHTML = t.colours.map((c, i) => `<div class="p${c}">${A.face(c)}${i >= pick.people ? A.BOTS[c] : one ? 'You' : A.ANIMALS[c]}</div>`).join('');
    $('newHint').textContent = `${pick.bots ? BLURB[pick.level] + (pick.level === 'adaptive' ? ` Now: ${near()}.` : '') : 'Pass the device round: the board shows whose turn it is.'} About ${LENGTHS[pick.length].min[n - 2]} minutes.`;
    // before the first game, the board behind already shows the choice
    if (!on) { G = t; reset(); status(''); }
  }
  for (const seg of document.querySelectorAll('.seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button'), k = seg.dataset.opt;
      if (!b || b.disabled) return;
      if (k === 'look') look(b.dataset.v); else pick[k] = k === 'level' || k === 'length' ? b.dataset.v : +b.dataset.v;
      S.play('click');
      drawSetup();
    });
  }
  $('bPlay').onclick = () => { Object.assign(save, pick); S.play('click'); $('newSheet').close(); document.activeElement?.blur(); start(); };
  $('bBack').onclick = () => $('newSheet').close();
  $('bNew').onclick = () => { S.play('click'); setup(); };
  $('bRules').onclick = () => { S.play('click'); open('rulesSheet'); };
  $('newSheet').addEventListener('click', (e) => { if (e.target === $('newSheet') && on) $('newSheet').close(); });
  for (const id of ['newSheet', 'overSheet']) $(id).addEventListener('cancel', (e) => { if (!on) e.preventDefault(); });
  for (const id of ['rulesSheet', 'deedSheet', 'plotSheet', 'tradeSheet', 'lookSheet']) $(id).addEventListener('close', () => {
    // with no game going on, closing a popup leads back to the result or the start
    if (!on && !sheetOpen()) { if ($('overCard').childElementCount) open('overSheet'); else setup(); }
    if (asking && !sheetOpen()) { if (G.g.phase !== 'auction') drawAsk(asking.who); document.activeElement?.blur(); }
  });

  const pic = (name, lv = 0) => { const at = T.findIndex((t) => t.name === name); return `<span class="pics ${kindClass(at)}">${A.place(T[at], lv)}</span>`; };
  const RULES = [
    [pic('Harbour Gate'), `<b>Roll and sail.</b> You start with ${num(E.START_CASH)} clams and get ${num(E.SALARY)} each time you pass the Harbour Gate.`],
    [`<span class="pics">${A.PUFF}</span>`, `<b>Catch the wind.</b> After a roll, a wind token takes you one square more or less. A double brings a new one; you can hold ${E.WIND_MAX}.`],
    [pic('Fern House'), '<b>Buy where you land,</b> or send it to auction: everyone seals one secret bid, and the highest wins. Others who land there pay you rent.'],
    [pic('Midnight Tower', 3), '<b>Build up.</b> Two plots of a district can have two floors each, and all three can have four. Every floor brings more rent.'],
    [pic('Lantern Square'), '<b>Hang the lanterns.</b> Land on Lantern Square and choose a district: rents there go up by half.'],
    [pic('Fog Bank'), `<b>Mind the fog.</b> To leave it, roll ${E.CLEAR} or more, spend a wind token or pay ${num(E.PILOT)}.`],
    ['<span class="pics"><svg viewBox="0 0 24 24" fill="none" stroke="var(--pick)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></span>', '<b>Trade on your turn.</b> Short of money? Pawn plots or sell floors for half. Whoever can’t pay is out.'],
    [`<span class="pics"><svg viewBox="-11 -11 22 22" fill="var(--star)" aria-hidden="true"><path d="${A.STAR}"/></svg></span>`, '<b>Three stars against bots:</b> win, build a fourth floor, and be worth twice as much as the next player.'],
  ];
  $('rules').innerHTML = RULES.map(([p, html]) => `<li>${p}<span>${html}</span></li>`).join('');

  $('bSound').onclick = () => { save.sound = !save.sound; S.set(save.sound); buttons(); store(); S.play('turn'); };
  $('bFast').onclick = () => { save.fast = !save.fast; buttons(); store(); S.play('click'); };
  S.set(save.sound);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));
  // Enter and Space press the main button in the middle, unless something else has the focus
  addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || e.repeat || sheetOpen() || (document.activeElement && document.activeElement !== document.body)) return;
    const b = $('panel').querySelector('.go:not(:disabled)');
    if (b) { e.preventDefault(); b.click(); }
  });

  if (sound(save.game)) resume();
  else { save.game = null; setup(); }
})();
