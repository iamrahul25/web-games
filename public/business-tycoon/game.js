/*
 * Business Tycoon: the board on screen, the decisions in its middle, the popups and the flow of a game. Rules and bots live
 * in engine.js, drawings in art.js, sounds in sound.js.
 *
 * The loop asks whoever has to decide for an action, gives it to the engine and shows what happened, event by event.
 */
(function () {
  'use strict';
  const E = window.TycoonEngine, A = window.TycoonArt, S = window.TycoonSound, GS = window.GS;
  const KEY = 'business-tycoon-v1', $ = (id) => document.getElementById(id);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
  const BLURB = {
    easy: 'Easy bots skip good cities and sell theirs too cheaply.',
    medium: 'Medium bots buy most of what they land on, but plan little.',
    hard: 'Hard bots collect regions, bargain well and keep money for what lies ahead.',
    elite: 'Elite bots play out the next rounds in their heads before they decide.',
    adaptive: 'Adaptive bots follow how you play, so the game stays open.',
  };
  /** The lengths of a game: rounds, and about how many minutes for 2, 3 and 4 players. */
  const LENGTHS = { quick: { name: 'Quick', limit: 15, min: [5, 7, 9] }, normal: { name: 'Normal', limit: 30, min: [10, 14, 18] }, full: { name: 'Full', limit: 0, min: [18, 25, 30] } };
  const CROWN = '<path d="M5 18 3.5 8l5 4L12 5.5l3.5 6.5 5-4L19 18z"/>';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${A.STAR}"/></svg>`).join('')}</span>`;
  const rup = (n) => `₹${Math.round(n).toLocaleString('en-IN')}`;
  /** A purse on its card: on a phone with three or more players a lakh and more is written short. */
  const tight = matchMedia('(orientation: portrait) and (max-width: 599px)');
  const purseText = (n) => (n >= 1e5 && G.g.n > 2 && tight.matches ? `₹${(n / 1e5).toFixed(2)}L` : rup(n));
  const T = E.TILES, kindClass = (at) => `k-${T[at].kind === 'city' ? T[at].group : T[at].kind}`;
  const CITY_SETS = E.GROUPS.length, SET_NAMES = [...E.GROUPS.map((g) => g.name), 'Transport', 'Utilities'];
  const setClass = (k) => `k-${k < CITY_SETS ? k : k === CITY_SETS ? 'line' : 'works'}`;

  // ---------- saved progress ----------
  // Bot levels count from 1, like the levels of the other games, and all are open from the start.
  let save = { stars: {}, level: 'easy', people: 1, bots: 2, length: 'normal', piece: 0, fast: false, sound: true, skill: 1, wins: 0, played: 0, streak: 0, next: 0, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start fresh */ }
  if (!E.LEVELS.includes(save.level)) save.level = 'easy';
  if (![1, 2, 3, 4].includes(save.people)) save.people = 1;
  if (![0, 1, 2, 3].includes(save.bots)) save.bots = 2;
  if (!LENGTHS[save.length]) save.length = 'normal';
  if (![0, 1, 2, 3].includes(save.piece)) save.piece = 0;
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  if (!(save.skill >= E.BASE_MIN && save.skill <= E.BASE_MAX)) save.skill = 1;
  if (!Number.isInteger(save.next) || save.next < 0) save.next = 0;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is full or off */ } };

  // ---------- the game and its time ----------
  /** The game on the board: { g: the engine's game, colours: the colour of each seat, level, log }. */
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
  const nameOf = (s) => (!human(s) ? A.BOTS[colour(s)] : solo() ? 'You' : A.NAMES[colour(s)]);
  const tag = (s) => `<b class="p${colour(s)}">${nameOf(s)}</b>`;
  /** "You pay" or "Meera pays". */
  const Tag = (s, mine, theirs = mine) => `${tag(s)} ${you(s) ? mine : theirs}`;
  const whom = (s) => (s < 0 ? 'the bank' : you(s) ? `<b class="p${colour(s)}">you</b>` : tag(s));
  const faceOf = (s) => A.face(colour(s), !human(s));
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
  const UNIT = 100 / 11; // a square is one part, a corner one and a half
  /** The row and column (from 1) and the side (0 bottom, 1 left, 2 top, 3 right) of a square. Start is at the bottom right. */
  function cell(i) {
    const side = Math.floor(i / 9), k = i % 9;
    return side === 0 ? [10, 10 - k, 0] : side === 1 ? [10 - k, 1, 1] : side === 2 ? [1, 1 + k, 2] : [1 + k, 10, 3];
  }
  const mid = (n) => (n === 1 ? 0.75 : n === 10 ? 10.25 : n) * UNIT; // the middle of a row or column, in parts of a hundred
  const HOUSE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.500L19 9.500H16.500V18.500H3.500V9.500H1Z" fill="#1c9c4a" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
  const HOTEL = '<svg class="hotel" viewBox="0 0 32 20" aria-hidden="true"><path d="M2 6H8V1.500H24V6H30V18.500H2Z" fill="#e0262f" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M11.500 5.500H14.500V9H11.500ZM17.500 5.500H20.500V9H17.500ZM11.500 12H20.500V18H11.500Z" fill="#fff"/></svg>';
  const buildings = (n) => (n === E.HOTEL ? HOTEL : HOUSE.repeat(n));
  $('floor').innerHTML = A.rangoli();
  $('tiles').innerHTML = T.map((t, i) => {
    const [r, c, side] = cell(i), corner = i % 9 === 0;
    return `<button type="button" class="tile s${side} ${kindClass(i)}${corner ? ' corner bare' : t.price ? '' : ' bare'}" data-at="${i}" aria-label="${t.name}" style="grid-area:${r}/${c}">${t.price ? '<span class="band"></span>' : ''}<span class="nm"><span class="lg">${t.name}</span><span class="sh">${t.code}</span></span>${A.place(t)}${t.price ? `<span class="pr">${rup(t.price)}</span>` : ''}</button>`;
  }).join('');
  const tileEls = [...$('tiles').children];
  function paint(at) {
    const g = G.g, t = T[at], el = tileEls[at], o = g.own[at], n = g.lv[at];
    for (let c = 0; c < 4; c++) el.classList.toggle('p' + c, o >= 0 && colour(o) === c);
    el.classList.toggle('own', o >= 0);
    el.classList.toggle('loan', g.mort[at]);
    const band = el.querySelector('.band');
    if (band.dataset.n !== String(n)) { band.dataset.n = n; band.innerHTML = buildings(n); }
    let lock = el.querySelector('.lock');
    if (g.mort[at] && !lock) { lock = document.createElement('span'); lock.className = 'lock'; lock.textContent = 'Loan'; el.append(lock); } else if (!g.mort[at] && lock) lock.remove();
    const whose = o < 0 ? 'for sale' : you(o) ? 'yours' : `owned by ${nameOf(o)}`, what = n === E.HOTEL ? ', hotel' : n ? `, ${n} house${n > 1 ? 's' : ''}` : '';
    el.setAttribute('aria-label', `${t.name}, ${rup(t.price)}, ${whose}${what}${g.mort[at] ? ', on loan' : ''}`);
  }
  const light = (at) => tileEls.forEach((el, i) => el.classList.toggle('here', i === at));
  const flash = (at) => tileEls[at].animate([{ transform: 'none' }, { transform: 'scale(1.16)', zIndex: 5, offset: 0.4 }, { transform: 'none' }], { duration: motion.matches ? 1 : 420, easing: 'ease-out' });

  // ---------- the players ----------
  let shown = { cash: [], pos: [] }, pieceEls = [];
  function build() {
    const g = G.g;
    $('players').dataset.n = g.n;
    $('players').innerHTML = g.players.map((p, s) => `<button type="button" class="seat p${colour(s)}" id="seat${s}"><span class="avatar">${faceOf(s)}${human(s) ? '' : `<span class="own">${A.piece(colour(s))}</span>`}</span><span class="who"><span class="name">${nameOf(s)}</span><b id="cash${s}">${purseText(p.cash)}</b></span><span class="holds" id="holds${s}"></span></button>`).join('');
    $('pieces').innerHTML = g.players.map((_, s) => `<div class="piece p${colour(s)}">${A.piece(colour(s))}</div>`).join('');
    pieceEls = [...$('pieces').children];
    $('log').innerHTML = G.log.map((l) => `<li${l.turn ? ' class="t"' : ''}>${l.html}</li>`).join('');
    shown = { cash: g.players.map((p) => p.cash), pos: g.players.map((p) => p.pos) };
    for (const at of E.DEEDS) paint(at);
    g.players.forEach((p, s) => { holds(s); $('seat' + s).classList.toggle('out', !!p.out); pieceEls[s].classList.toggle('out', !!p.out); });
    place();
    marks();
  }
  /** The small squares on a player's card: what they own, region by region. */
  function holds(s) {
    const g = G.g;
    $('holds' + s).innerHTML = E.SETS.map((set, k) => {
      const n = E.inSet(g, s, set[0]);
      return n ? `<span class="${setClass(k)}${n === set.length ? ' full' : ''}" title="${SET_NAMES[k]}">${set.map((t) => `<i${g.own[t] === s ? ' class="on"' : ''}></i>`).join('')}</span>` : '';
    }).join('') + (g.players[s].pass ? '<span class="bail">Bail</span>' : '');
  }
  /** Jail, rest and bankruptcy as a flag on the card, and the round. */
  function marks() {
    G.g.players.forEach((p, s) => {
      const el = $('seat' + s), text = p.out ? 'Bankrupt' : p.jail ? 'In jail' : p.rest ? 'Resting' : '';
      let flag = el.querySelector('.flag');
      if (!text) { flag?.remove(); return; }
      if (!flag) { flag = document.createElement('span'); flag.className = 'flag'; el.append(flag); }
      flag.textContent = text;
    });
    $('round').textContent = `Round ${G.g.round}${G.g.limit ? ` of ${G.g.limit}` : ''}`;
  }
  function money(cash) {
    cash.forEach((v, s) => {
      if (shown.cash[s] === v) return;
      const el = $('cash' + s), from = shown.cash[s], t0 = performance.now(), ms = motion.matches ? 1 : 450, mine = life;
      shown.cash[s] = v;
      el.classList.remove('up', 'down');
      void el.offsetWidth;
      el.classList.add(v > from ? 'up' : 'down');
      (function step(now) {
        if (mine !== life || shown.cash[s] !== v) return;
        const k = document.hidden ? 1 : clamp((now - t0) / ms, 0, 1);
        el.textContent = purseText(from + (v - from) * k);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
      setTimeout(() => { if (mine === life && shown.cash[s] === v) el.textContent = purseText(v); }, ms + 60);
    });
  }
  tight.addEventListener('change', () => shown.cash.forEach((v, s) => { const el = $('cash' + s); if (el) el.textContent = purseText(v); }));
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

  // ---------- the pieces ----------
  const SPREAD = [[[0, 0]], [[0, 0]], [[-0.24, 0], [0.24, 0]], [[-0.26, -0.2], [0.26, -0.2], [0, 0.24]], [[-0.26, -0.2], [0.26, -0.2], [-0.26, 0.24], [0.26, 0.24]]];
  /** Where a piece stands, in parts of a hundred of the board; several on one square stand side by side. */
  function standing(s) {
    const at = shown.pos[s], [r, c] = cell(at), here = shown.pos.map((_, i) => i).filter((i) => shown.pos[i] === at && !G.g.players[i].out), [x, y] = SPREAD[here.length][Math.max(0, here.indexOf(s))] || [0, 0];
    return [mid(c) + x * UNIT, mid(r) + (y + 0.06) * UNIT];
  }
  function place() {
    pieceEls.forEach((el, s) => { const [x, y] = standing(s); el.style.setProperty('--x', x); el.style.setProperty('--y', y); });
  }
  /** Moves a piece to a square and shows the way there as a hop of this height (a part of the board). */
  async function hop(s, to, ms, high, grow) {
    const size = $('board').clientWidth / 100, a = standing(s);
    shown.pos[s] = to;
    place();
    const b = standing(s), dx = (a[0] - b[0]) * size, dy = (a[1] - b[1]) * size;
    await glide(pieceEls[s], [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 - size * high}px) scale(${grow})`, offset: 0.5 }, { transform: 'none' }], ms, 'linear');
  }
  async function walk(s, from, steps) {
    const n = Math.abs(steps), ms = n > 12 ? 80 : 155;
    for (let k = 1; k <= n; k++) { S.play('step', k - 1); await hop(s, (from + Math.sign(steps) * k + E.N) % E.N, ms, 2.8, 1.08); }
  }

  // ---------- the dice ----------
  const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
  // where each number sits on the cube, and the turn that brings it to the front
  const SIDES = { 1: '', 2: 'rotateY(90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)', 5: 'rotateY(-90deg)', 6: 'rotateY(180deg)' };
  const FRONT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  $('dice').innerHTML = [0, 1].map(() => `<div class="die"><div class="tilt"><div class="cube">${[1, 2, 3, 4, 5, 6].map((n) => `<i data-n="${n}"${n === 1 ? ' class="one"' : ''} style="transform:${SIDES[n]} translateZ(calc(var(--ds) / 2 - .5px))">${PIPS[n].map((p) => `<s style="grid-area:${Math.ceil(p / 3)}/${((p - 1) % 3) + 1}"></s>`).join('')}</i>`).join('')}</div></div></div>`).join('');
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
    const a = purse(from), b = purse(to), n = clamp(Math.round(amount / 300) + 3, 3, 11), near = () => (Math.random() - 0.5) * 30;
    for (let i = 0; i < n; i++) {
      const c = document.createElement('div'), bend = (Math.random() - 0.5) * 130, x = a[0] + near(), y = a[1] + near();
      c.className = 'coin';
      c.textContent = '₹';
      $('fly').append(c);
      c.animate([{ transform: `translate(${x}px,${y}px) scale(.4)`, opacity: 0 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1, offset: 0.15 }, { transform: `translate(${(x + b[0]) / 2 + bend}px,${(y + b[1]) / 2 - 50}px) scale(1.15)`, offset: 0.6 }, { transform: `translate(${b[0]}px,${b[1]}px) scale(.6)`, opacity: 0.9 }], { duration: 620, delay: i * 38, easing: 'ease-in-out', fill: 'both' }).onfinish = () => c.remove();
    }
  }
  function plus(s, amount) {
    if (document.hidden) return;
    const r = $('seat' + s).getBoundingClientRect(), el = document.createElement('div');
    el.className = `plus${amount < 0 ? ' minus' : ''}`;
    el.textContent = `${amount < 0 ? '−' : '+'}${rup(Math.abs(amount))}`;
    $('fly').append(el);
    const x = clamp(r.left + r.width * 0.4, 4, document.documentElement.clientWidth - el.offsetWidth - 6), y = r.top + r.height * 0.3;
    el.animate([{ transform: `translate(${x}px,${y + 14}px) scale(.5)`, opacity: 0 }, { transform: `translate(${x}px,${y}px)`, opacity: 1, offset: 0.16 }, { transform: `translate(${x}px,${y - 4}px)`, opacity: 1, offset: 0.75 }, { transform: `translate(${x}px,${y - 24}px)`, opacity: 0 }], { duration: 1300, easing: 'ease-out', fill: 'both' }).onfinish = () => el.remove();
  }

  // ---------- the panel in the middle ----------
  /** Shows something in the middle of the board. full: 1 takes the place of the dice where there is little room, 2 always. */
  function panel(html, full) {
    $('panel').innerHTML = html;
    $('hub').classList.toggle('full', full === 2 || (full === 1 && $('mid').clientWidth < 420));
  }
  const btn = (key, label, small = '', cls = 'plain', off = false) => `<button type="button" class="${cls}" data-key="${key}"${off ? ' disabled' : ''}>${label}${small ? `<small>${small}</small>` : ''}</button>`;
  const acts = (...b) => `<div class="acts">${b.join('')}</div>`;
  /** The other squares of the region and who has them. */
  const sisters = (at) => `<div class="sister">${E.SETS[E.SET_OF[at]].filter((t) => t !== at).map((t) => { const o = G.g.own[t]; return `<span class="${o >= 0 ? `own p${colour(o)}` : ''}">${T[t].name}${o >= 0 ? `: ${nameOf(o)}` : ''}</span>`; }).join('')}</div>`;
  function deedCard(at, owner = -1) {
    const t = T[at], row = (a, b) => `<div><dt>${a}</dt><dd>${b}</dd></div>`, r = (n, w, p) => rup(E.rentFor(G.g, at, n, w, p));
    const rows = t.kind === 'city' ? row('Rent', r(0)) + row('Whole region', r(0, true)) + row('3 houses', r(3)) + row('Hotel', r(4))
      : t.kind === 'line' ? row('1 line', r(1)) + row('2 lines', r(2)) + row('3 lines', r(3)) + row('4 lines', r(4))
        : row('With one', `dice × ${r(1, false, 1)}`) + row('With both', `dice × ${r(2, false, 1)}`);
    return `<div class="deed ${kindClass(at)}"><header><b>${t.name}</b><span>${SET_NAMES[E.SET_OF[at]]}</span></header>${A.place(t)}<dl>${rows}</dl>${sisters(at)}${owner >= 0 ? `<span class="stamp p${colour(owner)}">Sold!</span>` : ''}</div>`;
  }
  const lot = (at) => `<div class="lot ${kindClass(at)}">${A.place(T[at])}<div><b>${T[at].name}</b><span>${SET_NAMES[E.SET_OF[at]]}, price ${rup(T[at].price)}</span></div></div>`;
  /** An auction as it stands: the lot, the highest bid and everybody's face. */
  const auction = (a) => `${lot(a.at)}<p class="price">${a.by < 0 ? 'No bid yet' : `${rup(a.bid)}<small>${nameOf(a.by)}</small>`}</p><div class="bids">${E.alive(G.g).map((s) => `<div class="p${colour(s)}${a.in.includes(s) ? ' in' : ''}${a.turn === s ? ' now' : ''}${a.by === s ? ' top' : ''}">${faceOf(s)}</div>`).join('')}</div>`;
  const chips = (tiles, cash) => `<div class="chips">${tiles.map((t) => `<span class="${kindClass(t)}">${T[t].name}</span>`).join('')}${cash > 0 || !tiles.length ? `<span class="cash">${cash > 0 ? rup(cash) : 'Nothing'}</span>` : ''}</div>`;

  /** Waiting for a person: { who, done }. Everything a person can do, in the middle or in a popup, ends in `choose`. */
  let asking = null, keyMap = {};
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
  function drawAsk(me) {
    const g = G.g, p = g.players[me], lead = (text) => status(solo() ? up(text) : `${tag(me)}, ${text}`);
    pieceEls[me].classList.toggle('ready', g.phase === 'roll');
    if (g.phase === 'roll' && p.jail) {
      lead('you are in jail');
      question(`<p class="say">Try ${p.jail} of 3 to roll a double</p>${acts(btn('roll', 'Roll for a double', '', 'go'), p.pass ? btn('pass', 'Use bail card') : '', btn('fine', `Pay ${rup(E.FINE)}`, '', 'plain', p.cash < E.FINE))}`, { roll: { do: 'roll' }, pass: { do: 'pass' }, fine: { do: 'fine' } });
    } else if (g.phase === 'roll') {
      lead(g.dbl ? 'a double! Roll again' : 'your turn');
      question(acts(btn('roll', 'Roll', '', 'go roll'), canBuildAny(me) ? btn('build', 'Build') : ''), { roll: { do: 'roll' }, build: () => cities(me) });
    } else if (g.phase === 'buy') {
      const t = T[g.offer], short = t.price - p.cash;
      lead(`${t.name} is for sale`);
      question(`${deedCard(g.offer)}${acts(btn('buy', `Buy ${rup(t.price)}`, short > 0 ? `${rup(short)} short` : '', 'go', short > 0), btn('decline', 'Auction'), short > 0 ? btn('cities', 'Raise money') : '')}`, { buy: { do: 'buy' }, decline: { do: 'decline' }, cities: () => cities(me) }, 1);
    } else if (g.phase === 'auction') {
      const a = g.auction, map = { drop: { do: 'drop' } }, steps = [100, 500, 1000];
      for (const d of steps) map['b' + d] = { do: 'bid', amount: a.bid + d };
      lead('your bid?');
      question(`${auction(a)}<div class="acts bidding">${steps.map((d, i) => btn('b' + d, rup(a.bid + d), '', i ? 'plain' : 'go', a.bid + d > p.cash)).join('')}${btn('drop', 'Out')}</div>`, map, 2);
    } else if (g.phase === 'debt') {
      const d = g.dues[0], can = E.raisable(g, me) >= d.amount;
      lead('you are short of money');
      question(`<p class="say">Owed to ${whom(d.to)}</p><p class="price">${rup(d.amount)}</p><p class="say">In hand: ${rup(p.cash)}. ${can ? 'Sell houses or take loans on your cities.' : 'Every loan and sale together is not enough.'}</p>${can ? acts(btn('auto', 'Raise it for me', '', 'go'), btn('cities', 'Choose myself')) : acts(btn('quit', 'Give up', '', 'go'), btn('trade', 'Try a trade'))}`, { auto: { do: 'auto' }, cities: () => cities(me), quit: { do: 'quit' }, trade: () => trade(me) }, 2);
    } else if (g.phase === 'deal') {
      const d = g.deal;
      status(`${Tag(d.a, 'offer', 'offers')} ${whom(me)} a trade`);
      question(`<div class="swap"><div><h3>You get</h3>${chips(d.give, d.cash)}</div><div><h3>You give</h3>${chips(d.get, -d.cash)}</div></div><p class="say">${dealWords(d, me)}</p>${acts(btn('yes', 'Accept', '', 'go'), btn('no', 'No, thanks'))}`, { yes: { do: 'yes' }, no: { do: 'no' } }, 2);
    } else {
      lead('anything else?');
      question(acts(btn('end', 'End turn', '', 'go'), btn('build', 'Build')), { end: { do: 'end' }, build: () => cities(me) });
    }
  }
  /** What a deal means for the regions, in a line. */
  function dealWords(d, me) {
    const g = G.g, own = g.own.slice(), other = me === d.a ? d.b : d.a;
    for (const t of d.give) own[t] = d.b;
    for (const t of d.get) own[t] = d.a;
    const made = (p) => SET_NAMES.filter((_, k) => k < CITY_SETS && E.SETS[k].every((t) => own[t] === p) && E.setOwner(g, k) !== p).join(' and ');
    const a = made(me), b = made(other);
    return [a && `You complete ${a}.`, b && `${nameOf(other)} completes ${b}.`].filter(Boolean).join(' ');
  }

  // ---------- showing what happened ----------
  /** What a payment was for. */
  const bill = (e) => ({ rent: () => `${rup(e.amount)} rent for ${T[e.at].name}`, tax: () => `${rup(e.amount)} income tax`, club: () => `${rup(e.amount)} for chai`, fine: () => `the fine of ${rup(e.amount)}`, gift: () => `a gift of ${rup(e.amount)}`, card: () => rup(e.amount) }[e.why]());
  const whole = (at) => T[at].kind === 'city' && E.setOwner(G.g, E.SET_OF[at]) >= 0;
  const SHOW = {
    async dice(e, s) {
      panel('');
      pieceEls[s].classList.remove('ready');
      await throwDice(e.d);
      status(Tag(s, `rolled ${e.d[0] + e.d[1]}`));
      note(`${Tag(s, 'rolled')} ${e.d[0]} and ${e.d[1]}`, true);
      await wait(200);
    },
    async move(e, s) { light(-1); await walk(s, e.from, e.steps); },
    async land(e, s, ev) {
      light(e.at);
      status(G.g.own[e.at] === s && !ev.some((x) => x.t === 'buy') ? `${Tag(s, 'are', 'is')} at home in ${T[e.at].name}` : `${Tag(s, 'land', 'lands')} on ${T[e.at].name}`);
      await wait(220);
    },
    async gain(e, s) {
      money(e.cash); plus(s, e.amount); coins(-1, s, e.amount); S.play('coins', 5); mood(s, 'glad');
      if (e.why === 'salary') status(`${Tag(s, 'pass', 'passes')} Start: ${rup(e.amount)}`);
      note(`${Tag(s, 'got')} ${rup(e.amount)}${e.why === 'salary' ? ' at Start' : ''}`);
      await wait(650);
    },
    async pay(e, s) {
      const what = bill(e), to = e.to, mine = life;
      money(e.cash); plus(s, -e.amount); coins(s, to, e.amount);
      if (to >= 0) setTimeout(() => { if (mine === life) plus(to, e.amount); }, 350);
      S.play('pay', clamp(Math.round(e.amount / 400) + 2, 3, 8));
      status(`${Tag(s, 'pay', 'pays')} ${whom(to)} ${what}`);
      note(`${Tag(s, 'paid')} ${whom(to)} ${what}`);
      if (e.amount >= 400) { mood(s, 'hurt'); if (to >= 0) mood(to, 'glad'); }
      if (e.why === 'rent' && e.amount >= 2500) S.play('bad');
      await wait(e.why === 'rent' ? 1050 : to >= 0 ? 480 : 800);
    },
    async card(e, s) {
      const c = E.CARDS[e.pack][e.id], name = e.pack === 'kismat' ? 'Kismat' : 'Khazana', n = c.cash || c.each || 0;
      const sum = n ? `${n > 0 ? '+' : '−'}${rup(Math.abs(n))}${c.each ? ' each' : ''}` : c.house ? `${rup(c.house)} a house, ${rup(c.hotel)} a hotel` : '';
      S.play('card');
      status(`${Tag(s, 'draw', 'draws')} a ${name} card`);
      note(`${Tag(s, 'drew')}: ${c.text}`);
      say(`${name}: ${c.text} ${sum}`);
      panel(`<div class="luck k-${e.pack}">${A.place({ kind: e.pack })}<div><h3>${name}</h3><p>${c.text}${sum ? `<b>${sum}</b>` : ''}</p></div></div>${human(s) ? acts(btn('ok', 'OK', '', 'go')) : ''}`, 1);
      if (human(s)) await hold((done) => { keyMap = { ok: () => { S.play('click'); keyMap = {}; done(); } }; });
      else await wait(2100);
      if (c.pass) holds(s);
      panel('');
    },
    async buy(e, s) {
      money(e.cash);
      if (s < 0) { // an auction without a bid
        S.play('no'); status('No sale'); note(`Nobody bid for ${T[e.at].name}`);
        panel(`${lot(e.at)}<p class="say big">Nobody wants it</p>`, 2);
        await wait(900);
        panel('');
        return;
      }
      paint(e.at); holds(s); plus(s, -e.amount); flash(e.at); mood(s, 'glad');
      panel(deedCard(e.at, s), 1);
      S.play(e.t === 'buy' ? 'buy' : 'hammer');
      status(`${Tag(s, 'buy', 'buys')} ${T[e.at].name} for ${rup(e.amount)}`);
      note(`${Tag(s, 'bought')} ${T[e.at].name} for ${rup(e.amount)}`);
      await wait(e.t === 'sold' ? 1250 : human(s) ? 800 : 1050);
      if (whole(e.at)) await complete(s, e.at);
      panel('');
    },
    async auction(e) {
      S.play('hammer'); light(e.at);
      status(`${T[e.at].name} goes to the highest bidder`); note(`${T[e.at].name} went to auction`);
      panel(`${lot(e.at)}<p class="price">Auction</p>`, 2);
      await wait(800);
    },
    async bid(e, s) {
      S.play('bid', Math.round(e.amount / 400));
      status(`${Tag(s, 'bid', 'bids')} ${rup(e.amount)}`);
      if (G.g.auction) panel(auction(G.g.auction), 2);
      await wait(human(s) ? 120 : 420);
    },
    async drop(e, s) {
      S.play('no');
      status(Tag(s, 'are out', 'is out'));
      if (G.g.auction) panel(auction(G.g.auction), 2);
      await wait(human(s) ? 120 : 320);
    },
    async build(e, s) {
      const what = `${e.lv === E.HOTEL ? 'a hotel' : 'a house'} in ${T[e.at].name}`;
      money(e.cash); paint(e.at); flash(e.at); S.play(e.lv === E.HOTEL ? 'hotel' : 'build');
      status(`${Tag(s, 'build', 'builds')} ${what}`); note(`${Tag(s, 'built')} ${what}`);
      await wait(human(s) ? 150 : 620);
    },
    sell: (e, s) => books(e, s, 'sell', 'sells', 'sold', `a building in ${T[e.at].name}`),
    mortgage: (e, s) => books(e, s, 'take', 'takes', 'took', `a loan on ${T[e.at].name}`),
    redeem: (e, s) => books(e, s, 'pay', 'pays', 'paid', `off the loan on ${T[e.at].name}`),
    async third(e, s) { status(`${Tag(s, 'rolled')} a third double: too lucky!`); await wait(900); },
    async jail(e, s) {
      S.play('jail'); marks(); mood(s, 'hurt', 2500);
      status(`${Tag(s, 'go', 'goes')} to jail`); note(`${Tag(s, 'went')} to jail`);
      await hop(s, E.JAIL, 620, 10, 1.4);
      light(E.JAIL);
      await wait(500);
    },
    async free(e, s) {
      marks(); holds(s); S.play('deal');
      status(`${Tag(s, 'are', 'is')} free again`);
      note(`${Tag(s, 'left')} jail${{ double: ' with a double', card: ' with a bail card', served: ' after three tries' }[e.how] || ''}`);
      await wait(500);
    },
    async stay(e, s) { S.play('no'); status(`No double: ${you(s) ? 'you stay' : Tag(s, 'stays')} in jail`); await wait(900); },
    async rest(e, s) { marks(); status(`${Tag(s, 'sit', 'sits')} out the next turn`); await wait(900); },
    async skip(e, s) { marks(); status(`${Tag(s, 'are', 'is')} still resting`); note(`${Tag(s, 'sat')} out this turn`, true); await wait(900); },
    async turn(e, s) { marks(); light(-1); turnTo(s); if (human(s)) S.play('turn'); },
    async boom(e) {
      marks(); S.play('region');
      status(`Round ${G.g.round}`); note(`Prices went up: rents are now ${e.part}% higher`);
      panel(`<p class="say big">Prices are up!</p><p class="say">Every rent is now ${e.part}% higher than at the start.</p>`);
      await wait(1900);
      panel('');
    },
    async short(e, s) { S.play('bad'); mood(s, 'hurt', 3000); status(`${Tag(s, 'owe', 'owes')} ${rup(e.amount)} and ${you(s) ? 'are' : 'is'} short of money`); await wait(human(s) ? 300 : 900); },
    async offer(e, s) { if (human(e.deal.b)) S.play('ask'); else { status(`${Tag(s, 'offer', 'offers')} ${whom(e.deal.b)} a trade`); await wait(700); } },
    async refuse(e) { S.play('no'); panel(''); status(Tag(e.deal.b, 'say no', 'says no')); await wait(500); },
    async deal(e) {
      const d = e.deal, tiles = [...d.give, ...d.get], list = (x, c) => [...x.map((t) => T[t].name), ...(c > 0 ? [rup(c)] : [])].join(', ') || 'nothing';
      const html = `${Tag(d.a, 'gave')} ${whom(d.b)} ${list(d.give, d.cash)} for ${list(d.get, -d.cash)}`;
      for (const t of tiles) { paint(t); flash(t); }
      holds(d.a); holds(d.b); money(e.cash); mood(d.a, 'glad'); mood(d.b, 'glad'); S.play('deal');
      if (d.cash) coins(d.cash > 0 ? d.a : d.b, d.cash > 0 ? d.b : d.a, Math.abs(d.cash));
      status('It’s a deal!'); note(html); say(plain(html));
      panel(`<p class="say big">Deal!</p><p class="say">${html}</p>`);
      await wait(2000);
      for (const k of new Set(tiles.map((t) => E.SET_OF[t]))) if (whole(E.SETS[k][0])) await complete(G.g.own[E.SETS[k][0]], E.SETS[k][0]);
      panel('');
    },
    async bankrupt(e, s) {
      const n = e.tiles.length;
      S.play('broke');
      for (const t of e.tiles) paint(t);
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
    money(e.cash); paint(e.at); S.play(e.t === 'redeem' ? 'coins' : 'pay', 3);
    status(`${Tag(s, mine, theirs)} ${what}`); note(`${Tag(s, past)} ${what}`);
    await wait(human(s) ? 150 : 480);
  }
  async function show(ev) {
    for (const e of ev) { if (SHOW[e.t]) await SHOW[e.t](e, e.p, ev); money(e.cash); }
    marks();
  }
  async function complete(s, at) {
    const name = SET_NAMES[E.SET_OF[at]];
    S.play('region');
    E.SETS[E.SET_OF[at]].forEach((t, i) => setTimeout(() => flash(t), i * 110));
    status(`${Tag(s, 'own', 'owns')} all of ${name}`); note(`${Tag(s, 'completed')} ${name}`);
    panel(`<p class="say big">${name} complete!</p><p class="say">${Tag(s, 'get', 'gets')} double rent there and can build now.</p>`);
    await wait(1600);
  }

  // ---------- the flow of a game ----------
  const THINK = { roll: 420, buy: 450, auction: 380, end: 200, deal: 500, debt: 400 };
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
    $('bCities').disabled = !on;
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
    $('fly').replaceChildren();
    panel('');
    build();
    showDice(G.g.dice);
    light(-1);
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
    panel(`<p class="say">Everyone starts with ${rup(E.START_CASH)} and gets ${rup(E.SALARY)} at every pass of Start. ${G.g.limit ? `The richest after ${G.g.limit} rounds wins.` : 'The last one left wins.'}</p>`);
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
        && [g.own, g.lv, g.mort].every((a) => a.length === E.N) && x.colours.length === n && new Set(x.colours).size === n && Array.isArray(x.log) && !!THINK[g.phase] && !g.players[E.actor(g)].out;
    } catch { return false; }
  }

  async function finish() {
    const g = G.g, alone = solo(), me = g.players.findIndex((p) => p.human), top = g.rank[0], won = alone && top === me, value = g.rank.map((s) => E.worth(g, s));
    const feats = [['Win the game', true], ['Build a hotel', g.players[me].hotels > 0], ['Be worth twice the next', value[0] >= 2 * value[1]]], stars = won ? feats.filter((f) => f[1]).length : 0;
    on = false;
    asking = null;
    buttons();
    turnTo(-1);
    light(-1);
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
      <table class="table"><thead><tr><th>Player</th><th>Rent</th><th>Hotels</th><th>Worth</th></tr></thead><tbody>${g.rank.map((s) => `<tr class="p${colour(s)}${you(s) ? ' you' : ''}"><td>${faceOf(s)}${nameOf(s)}</td><td>${rup(g.players[s].rent)}</td><td>${g.players[s].hotels}</td><td>${g.players[s].out ? `Out, round ${g.players[s].left}` : rup(E.worth(g, s))}</td></tr>`).join('')}</tbody></table>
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

  /** Marigold petals. */
  function confetti() {
    if (motion.matches) return;
    const cv = $('fx'), ctx = cv.getContext('2d'), w = (cv.width = innerWidth), h = (cv.height = innerHeight), t0 = performance.now(), COLOURS = ['#ffb21c', '#ff8a0a', '#e5246f', '#ffd75e', '#ffffff'];
    const bits = Array.from({ length: 130 }, (_, i) => ({ x: Math.random() * w, y: -20 - Math.random() * h * 0.7, r: 5 + Math.random() * 8, v: 130 + Math.random() * 170, a: Math.random() * 6, s: (Math.random() - 0.5) * 5, c: COLOURS[i % 5] }));
    (function frame(now) {
      const t = Math.max(0, now - t0) / 1000;
      ctx.clearRect(0, 0, w, h);
      if (t > 4.2) return;
      ctx.globalAlpha = clamp((4.2 - t) / 0.8, 0, 1);
      for (const b of bits) {
        ctx.save();
        ctx.translate(b.x + Math.sin(t * 2 + b.a) * 24, b.y + b.v * t);
        ctx.rotate(b.a + b.s * t);
        ctx.scale(1, Math.cos(t * 3 + b.a) * 0.8);
        ctx.fillStyle = b.c;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r, b.r * 0.6, 0, 0, 7);
        ctx.fill();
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
  /** Is it this player's moment to build, take loans and trade? */
  const mayAct = (s) => on && !!asking && asking.who === s && E.open(G.g, s);
  /** Whose cities the person at the screen wants to see. */
  const viewer = () => (asking ? asking.who : Math.max(0, G.g.players.findIndex((p) => p.human && !p.out)));

  // one square
  let deedAt = 0;
  const ABOUT = {
    start: `Every time you pass or reach Start, the bank pays you ${rup(E.SALARY)}.`, jail: `Landing here is only a visit. Sent here, you need a double, a bail card or ${rup(E.FINE)} to leave. Your rents still come in.`,
    club: `You pay for the chai: ${rup(E.CLUB)} to every other player.`, rest: 'You sit out your next turn. Your rents still come in.', raid: 'Straight to jail, without passing Start.',
    tax: `Pay a tenth of your money to the bank, at most ${rup(E.TAX_MAX)}.`, kismat: 'Draw a Kismat card. Fate decides, for better or worse.', khazana: 'Draw a Khazana card. Most of them bring money.',
  };
  function drawDeed() {
    const at = deedAt, t = T[at], g = G.g, o = g.own[at];
    let body = `<p class="note">${ABOUT[t.kind]}</p>`;
    if (t.price) {
      const full = o >= 0 && E.setOwner(g, E.SET_OF[at]) === o, n = o >= 0 ? E.inSet(g, o, at) : 0, lv = g.lv[at], r = (k, w, p) => rup(E.rentFor(g, at, k, w, p));
      const line = (a, b, now) => `<div${now && !g.mort[at] ? ' class="now"' : ''}><span>${a}</span><b>${b}</b></div>`;
      const rows = t.kind === 'city'
        ? line('Rent', r(0), o >= 0 && !full) + line('With the whole region', r(0, true), full && !lv) + [1, 2, 3].map((k) => line(`With ${k} house${k > 1 ? 's' : ''}`, r(k), lv === k)).join('') + line('With a hotel', r(4), lv === 4)
        : t.kind === 'line' ? ['Rent with one line', 'With two lines', 'With three lines', 'With all four'].map((x, k) => line(x, r(k + 1), n === k + 1)).join('')
          : line('Rent with one utility', `dice × ${r(1, false, 1)}`, n === 1) + line('With both', `dice × ${r(2, false, 1)}`, n === 2);
      body = `<div class="lines">${rows}<div class="rule"></div>${line('Price', rup(t.price))}${t.kind === 'city' ? line('A house, or the hotel', `${rup(E.houseCost(at))} each`) : ''}${line('Loan on it', rup(E.loan(at)))}</div>
        <p class="note">${o < 0 ? 'For sale to whoever lands here.' : `Owned by ${you(o) ? 'you' : nameOf(o)}.${g.mort[at] ? ' It is on loan, so there is no rent.' : ''}`}</p>${sisters(at)}${o >= 0 && mayAct(o) ? `<div class="row">${works(at, o, true)}</div>` : ''}`;
    }
    $('deedCard').innerHTML = `<div class="title ${kindClass(at)}"><div><h2 id="deedTitle">${t.name}</h2><p>${t.price ? SET_NAMES[E.SET_OF[at]] : ''}</p></div>${A.place(t)}</div><div class="${kindClass(at)}">${body}</div><div class="row"><button type="button" class="plain" data-close>Close</button></div>`;
  }
  /** The buttons for what can be done with a square of your own. */
  function works(at, s, large) {
    const g = G.g, lv = g.lv[at], yes = large ? 'go' : 'yes', calmOne = large ? 'plain' : '', broke = g.phase === 'debt';
    const b = (act, label, small, ok, cls = calmOne) => `<button type="button" class="${cls}" data-act="${act}" data-at="${at}" aria-label="${label}: ${T[at].name}, ${small}"${ok ? '' : ' disabled'}>${label}<small>${small}</small></button>`;
    if (g.mort[at]) return b('redeem', 'Pay off', rup(E.redeemCost(at)), E.canRedeem(g, s, at) && !broke, yes);
    const full = T[at].kind === 'city' && E.setOwner(g, E.SET_OF[at]) === s;
    return (lv ? b('sell', 'Sell', `+${rup(E.houseCost(at) / 2)}`, E.canSell(g, s, at)) : b('mortgage', 'Loan', `+${rup(E.loan(at))}`, E.canMortgage(g, s, at)))
      + (full && lv < E.HOTEL ? b('build', lv === 3 ? 'Hotel' : 'House', rup(E.houseCost(at)), E.canBuild(g, s, at) && !broke, yes) : '');
  }
  for (const id of ['deedSheet', 'citySheet', 'tradeSheet']) $(id).addEventListener('click', (e) => {
    if (e.target === $(id) || e.target.closest('[data-close]')) { $(id).close(); return; }
    const b = e.target.closest('[data-act]');
    if (b && !b.disabled) choose({ do: b.dataset.act, at: +b.dataset.at });
  });

  // all cities of a player
  let cityOf = 0;
  function cities(s) { S.play('click'); cityOf = s; drawCities(); open('citySheet'); }
  function drawCities() {
    const g = G.g, s = cityOf, may = mayAct(s), p = g.players[s], sets = E.SETS.map((set, k) => [k, set.filter((t) => g.own[t] === s), set.length]).filter((x) => x[1].length);
    const item = (t, n) => `<li class="${g.mort[t] ? 'loan' : ''}">${A.place(T[t])}<div><b>${T[t].name}<span>${buildings(g.lv[t])}</span></b><small>${g.mort[t] ? 'On loan, no rent' : T[t].kind === 'works' ? `Rent: dice × ${rup(E.rentFor(g, t, n, false, 1))}` : `Rent ${rup(E.rent(g, t))}`}</small></div>${may ? `<div class="mini">${works(t, s)}</div>` : ''}</li>`;
    const rows = sets.map(([k, have, n]) => `<section class="region ${setClass(k)}"><h3>${SET_NAMES[k]}<span>${have.length === n ? 'Complete' : `${have.length} of ${n}`}</span></h3><ul>${have.map((t) => item(t, have.length)).join('')}</ul></section>`).join('');
    const tip = !may ? '' : g.phase === 'debt' ? `You need ${rup(g.dues[0].amount)}.` : sets.some(([k, have, n]) => k < CITY_SETS && have.length === n) ? 'Build evenly: no city may be two houses ahead.' : 'Complete a region to build houses there.';
    $('cityCard').innerHTML = `<h2 id="cityTitle">${you(s) ? 'Your cities' : `${nameOf(s)}’s cities`}</h2><p class="note">${rup(p.cash)} in hand, worth ${rup(E.worth(g, s))} in all. ${tip}</p>${rows || '<p class="empty">No cities yet.</p>'}<div class="row sticky"><button type="button" class="go" data-close>Done</button></div>`;
  }
  $('bCities').onclick = () => cities(viewer());
  $('players').addEventListener('click', (e) => { const el = e.target.closest('.seat'); if (el && on) cities(+el.id.slice(4)); });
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
    const g = G.g, d = D, card = $('tradeCard'), max = Math.floor(g.players[d.a].cash / 100) * 100, min = -Math.floor(g.players[d.b].cash / 100) * 100;
    const list = (p, picked, side) => {
      const own = E.DEEDS.filter((t) => g.own[t] === p).sort((x, y) => E.built(g, x) - E.built(g, y)); // what can't be traded comes last
      return own.map((t) => `<li><button type="button" class="goods ${kindClass(t)}" data-side="${side}" data-t="${t}" aria-pressed="${picked.includes(t)}"${E.built(g, t) ? ' disabled' : ''}><span>${T[t].name}<small>${E.built(g, t) ? 'Houses in the region' : g.mort[t] ? 'On loan' : `${rup(T[t].price)}, has ${E.inSet(g, p, t)} of ${E.SETS[E.SET_OF[t]].length}`}</small></span></button></li>`).join('') || '<li class="empty">No cities</li>';
    };
    const scroll = [...card.querySelectorAll('.sides ul')].map((u) => u.scrollTop);
    d.cash = clamp(d.cash, min, max);
    card.innerHTML = `<h2 id="tradeTitle">Trade</h2>
      <div class="with">${E.alive(g).filter((i) => i !== d.a).map((i) => `<button type="button" class="p${colour(i)}" data-with="${i}" aria-pressed="${i === d.b}">${faceOf(i)}${nameOf(i)}</button>`).join('')}</div>
      <div class="sides"><div><h3>You give</h3><ul>${list(d.a, d.give, 'give')}</ul></div><div><h3>You get</h3><ul>${list(d.b, d.get, 'get')}</ul></div></div>
      <div class="money"><p id="cashLine"></p><div><button type="button" data-step="-100" aria-label="₹100 less">−</button><input type="range" id="cash" min="${min}" max="${max}" step="100" value="${d.cash}" aria-label="Money you add or ask for"><button type="button" data-step="100" aria-label="₹100 more">+</button></div></div>
      <div class="bubble p${colour(d.b)}">${faceOf(d.b)}<div>${d.reply || dealWords(d, d.a) || 'What do you have in mind?'}</div></div>
      <div class="row sticky"><button type="button" class="plain" data-close>Close</button><button type="button" class="go" id="bOffer">Offer</button></div>`;
    card.querySelectorAll('.sides ul').forEach((u, i) => { u.scrollTop = scroll[i] || 0; });
    cashLine();
  }
  function cashLine() {
    $('cashLine').innerHTML = D.cash ? `${D.cash > 0 ? 'You add' : 'You ask for'} <b>${rup(Math.abs(D.cash))}</b>` : 'No money <b>₹0</b>';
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
  const NO = ['No, that does not work for me.', 'You must be joking.', 'I like my cities better.'];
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
    D.reply = a.more ? `That is not enough for me. <button type="button" class="go" data-more="${a.more}">Add ${rup(a.more)}</button>` : `${NO[(d.give.length + d.get.length) % 3]} ${d.give.length ? '' : 'What about one of your cities?'}`;
    drawTrade();
  }
  $('bTrade').onclick = () => { if (asking) trade(asking.who); };

  /** Draws the open popup again after something changed. */
  function refresh() {
    if ($('deedSheet').open) drawDeed();
    if ($('citySheet').open) drawCities();
    if ($('tradeSheet').open) drawTrade();
  }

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
    $('newTitle').textContent = busy ? 'New game' : 'Business Tycoon';
    $('newNote').textContent = busy ? 'The game you are in will be lost.' : 'Buy cities, build hotels, bargain hard.';
    $('bBack').hidden = !busy;
    drawSetup();
    open('newSheet');
  }
  function drawSetup() {
    pick.bots = clamp(pick.bots, pick.people === 1 ? 1 : 0, 4 - pick.people);
    const n = pick.people + pick.bots, one = pick.people === 1;
    const button = (key, v, html, more = '') => `<button type="button" data-v="${v}" aria-pressed="${pick[key] === v}"${more}>${html}</button>`;
    const row = (opt, html) => { const box = document.querySelector(`[data-opt="${opt}"]`), i = [...box.children].indexOf(document.activeElement); box.innerHTML = html; if (i >= 0) box.children[i].focus(); };
    row('people', [1, 2, 3, 4].map((k) => button('people', k, k)).join(''));
    row('bots', [0, 1, 2, 3].map((k) => button('bots', k, k, k + pick.people < 2 || k + pick.people > 4 ? ' disabled' : '')).join(''));
    row('level', E.LEVELS.map((l, i) => button('level', l, `${LEVEL_NAMES[l]}${starRow(save.stars[i + 1] || 0)}`, pick.bots ? '' : ' disabled')).join(''));
    row('length', Object.entries(LENGTHS).map(([k, l]) => button('length', k, `${l.name}<small>${l.limit ? `${l.limit} rounds` : 'Last one left'}</small>`)).join(''));
    row('piece', A.PIECES.map((x, c) => button('piece', c, A.piece(c), ` class="p${c}" aria-label="${x.name}"`)).join(''));
    $('oPiece').textContent = one ? 'Your piece' : 'First piece';
    const t = table(pick);
    $('crew').innerHTML = t.colours.map((c, i) => `<div class="p${c}">${A.face(c, i >= pick.people)}${i >= pick.people ? A.BOTS[c] : one ? 'You' : A.NAMES[c]}</div>`).join('');
    $('newHint').textContent = `${pick.bots ? BLURB[pick.level] + (pick.level === 'adaptive' ? ` Now: ${near()}.` : '') : 'Pass the device round: the board shows whose turn it is.'} About ${LENGTHS[pick.length].min[n - 2]} minutes.`;
    // before the first game, the board behind already shows the choice
    if (!on) { G = t; reset(); status(''); }
  }
  for (const seg of document.querySelectorAll('.seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button'), k = seg.dataset.opt;
      if (!b || b.disabled) return;
      pick[k] = k === 'level' || k === 'length' ? b.dataset.v : +b.dataset.v;
      S.play('click');
      drawSetup();
    });
  }
  $('bPlay').onclick = () => { Object.assign(save, pick); S.play('click'); $('newSheet').close(); document.activeElement?.blur(); start(); };
  $('bBack').onclick = () => $('newSheet').close();
  $('bNew').onclick = () => { S.play('click'); setup(); };
  $('bRules').onclick = () => { S.play('click'); open('rulesSheet'); };
  $('bGot').onclick = () => $('rulesSheet').close();
  for (const id of ['newSheet', 'rulesSheet']) $(id).addEventListener('click', (e) => { if (e.target === $(id) && (on || id !== 'newSheet')) $(id).close(); });
  for (const id of ['newSheet', 'overSheet']) $(id).addEventListener('cancel', (e) => { if (!on) e.preventDefault(); });
  for (const id of ['rulesSheet', 'deedSheet', 'citySheet', 'tradeSheet']) $(id).addEventListener('close', () => {
    // with no game going on, closing a popup leads back to the result or the start
    if (!on && !sheetOpen()) { if ($('overCard').childElementCount) open('overSheet'); else setup(); }
    if (asking && !sheetOpen()) { drawAsk(asking.who); document.activeElement?.blur(); }
  });

  const pic = (name) => { const at = T.findIndex((t) => t.name === name); return `<span class="pics ${kindClass(at)}">${A.place(T[at])}</span>`; };
  const RULES = [
    [pic('Start'), `<b>Roll and move.</b> You start with ${rup(E.START_CASH)} and get ${rup(E.SALARY)} each time you pass Start. A double rolls again, the third in a row means jail.`],
    [pic('Jaipur'), '<b>Buy what you land on,</b> or let everyone bid for it. Others who land there pay you rent.'],
    [`<span class="pics">${HOTEL}</span>`, '<b>Complete a region</b> for double rent, then build: up to three houses, then a hotel. Keep the cities of a region level.'],
    ['<span class="pics"><svg viewBox="0 0 24 24" fill="none" stroke="var(--pick)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></span>', '<b>Trade on your turn,</b> cities and money in any mix. Bots name their price when an offer is too low.'],
    [pic('Khazana'), '<b>Short of money?</b> Sell buildings for half, or take a loan on a city for half its price. Whoever can’t pay is out.'],
    [pic('Rest House'), `<b>Corners:</b> Jail costs ${rup(E.FINE)} or a double, the Club House ${rup(E.CLUB)} to each player, and the Rest House your next turn.`],
    [`<span class="pics"><svg viewBox="-11 -11 22 22" fill="var(--star)" aria-hidden="true"><path d="${A.STAR}"/></svg></span>`, '<b>Three stars against bots:</b> win, build a hotel, and be worth twice as much as the next player.'],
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
