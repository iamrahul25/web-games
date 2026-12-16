/*
 * Moon Market: the table, your hand, the choices and the flow of a game. Rules and bots live in engine.js, drawings in
 * art.js, sounds in sound.js.
 *
 * The loop asks whoever has to decide for an action, gives it to the engine and shows what happened, event by event.
 * You always sit in seat 0.
 */
(function () {
  'use strict';
  const E = window.MoonEngine, A = window.MoonArt, S = window.MoonSound, GS = window.GS;
  const KEY = 'moon-market-v1', $ = (id) => document.getElementById(id), ME = 0;
  E.AHEAD.ms = 240; // Elite bots think in the pause before their card, without a hitch
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
  const BLURB = {
    easy: 'Easy bots play their cards as they come and miss good chances.',
    medium: 'Medium bots know what they want, but look only at the next card.',
    hard: 'Hard bots weigh every card, pay cleverly and save their Shoo! for what matters.',
    elite: 'Elite bots play the next turns out in their heads before they choose a card.',
    adaptive: 'Adaptive bots follow how you play, so the game stays open.',
  };
  const PHASES = ['New moon', 'Crescent', 'Half moon', 'Full moon'];
  const CROWN = '<path d="M5 18 3.500 8l5 4L12 5.500l3.500 6.500 5-4L19 18z"/>';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${A.STAR}"/></svg>`).join('')}</span>`;
  const C = E.CARDS, LANES = E.LANES, laneName = (l) => `<span class="ln k${l}">${LANES[l].name}</span>`;
  const amt = (n) => `<span class="amt">${n}${A.coin}<span class="sr"> moons</span></span>`;
  const moons = (n) => `${n} moon${n === 1 ? '' : 's'}`;

  // ---------- saved progress ----------
  // Bot levels count from 1, like the levels of the other games, and all are open from the start.
  let save = { stars: {}, level: 'easy', bots: 2, goal: 3, who: 0, fast: false, sound: true, skill: 1, wins: 0, played: 0, streak: 0, next: 0, game: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start fresh */ }
  if (!E.LEVELS.includes(save.level)) save.level = 'easy';
  if (![1, 2, 3].includes(save.bots)) save.bots = 2;
  if (![2, 3].includes(save.goal)) save.goal = 3;
  if (![0, 1, 2, 3].includes(save.who)) save.who = 0;
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  if (!(save.skill >= E.BASE_MIN && save.skill <= E.BASE_MAX)) save.skill = 1;
  if (!Number.isInteger(save.next) || save.next < 0) save.next = 0;
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is full or off */ } };

  // ---------- the game and its time ----------
  /** The game on the table: { g: the engine's game, who: the creature of each seat, level, log }. */
  let G = null, on = false, life = 0;
  const going = () => on && G.g.phase !== 'over';
  const keep = () => { save.game = going() ? G : null; store(); };
  // Everything that waits belongs to one game. When another game starts, the waits of the old one never finish, so its
  // half-played turn simply stops.
  const hold = (begin) => { const mine = life; return new Promise((done) => begin((v) => { if (mine === life) done(v); })); };
  const pace = () => (save.fast ? 0.5 : 1);
  const wait = (ms) => hold((done) => setTimeout(done, ms * pace()));
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  /** The game stands still behind a popup and in a hidden tab. */
  const calm = async () => { while (sheetOpen() || document.hidden) await hold((done) => setTimeout(done, 150)); };

  const P = (s) => G.g.players[s];
  const nameOf = (s) => (s === ME ? 'You' : A.BOTS[G.who[s]]);
  const tag = (s) => `<b class="p${G.who[s]}">${nameOf(s)}</b>`;
  const whom = (s) => (s === ME ? `<b class="p${G.who[s]}">you</b>` : tag(s));
  /** "You pay" or "Soot pays". */
  const Tag = (s, mine, theirs) => `${tag(s)} ${s === ME ? mine : theirs}`;
  const skill = () => (G.level === 'adaptive' ? E.adapt(G.g, save.skill) : E.skillOf(G.level));
  const plain = (html) => html.replace(/<span class="sr">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, '');
  function status(html) {
    const line = document.createElement('span');
    line.innerHTML = html;
    $('status').replaceChildren(line);
    $('say').textContent = plain(html);
  }
  const LOG = 80;
  function note(html, turn) { G.log = [{ html, turn: !!turn }, ...G.log].slice(0, LOG); }

  // ---------- where everything is ----------
  /** The middle and the width of an element: { x, y, w }. */
  const spot = (el, w) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: w || b.width }; };
  const rivalEl = (s) => $('rivals').children[s - 1];
  const slotEl = (l) => $('street').children[l];
  const seatSpot = (s) => (s === ME ? spot($('tillStack'), L.slot) : { ...spot(rivalEl(s).querySelector('.avatar')), w: 30 });
  const laneSpot = (s, l) => {
    if (s !== ME) return { ...spot(rivalEl(s).querySelectorAll('.cell')[l]), w: 26 };
    const b = slotEl(l).getBoundingClientRect(), n = Math.max(0, P(ME).lanes[l].length - 1);
    return { x: b.left + b.width / 2, y: b.top + L.slot * (0.667 + n * 0.4), w: L.slot };
  };
  const L = { slot: 42, hw: 80, hh: 114, W: 0 };
  function place() {
    const app = $('app').getBoundingClientRect(), hand = $('hand').getBoundingClientRect(), street = $('street').getBoundingClientRect();
    if (!app.width || !street.width) return;
    // eight lanes side by side, with room for four cards in each and the fee below
    L.slot = clamp(Math.min((street.width - 7 * 5) / 8, (street.height - 22) / (1.334 + 3 * 0.4)), 26, 116);
    L.hw = clamp(Math.min((hand.height - 14) / 1.5, hand.width / 4), 46, 165);
    L.hh = L.hw * 1.42;
    L.W = hand.width;
    $('app').style.setProperty('--slot', L.slot + 'px');
    $('app').style.setProperty('--hw', L.hw + 'px');
    layHand();
  }

  // ---------- cards that fly ----------
  /** A card flies from one place to another. flip: 'up' turns it face up on the way. */
  function fly(html, from, to, { ms = 420, lift = 0.14, spin = 0, flip = false, fade = false } = {}) {
    const el = document.createElement('div');
    el.className = 'flyer';
    el.style.width = to.w + 'px';
    el.innerHTML = `<div class="in"><div class="f">${html}</div>${flip ? `<div class="b">${A.BACK}</div>` : ''}</div>`;
    $('fly').append(el);
    const h = el.offsetHeight, N = 12, high = Math.hypot(to.x - from.x, to.y - from.y) * lift, path = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, hop = Math.sin(Math.PI * e), mix = (a, b) => a + (b - a) * e;
      path.push({ transform: `translate(${(mix(from.x, to.x) - to.w / 2).toFixed(1)}px, ${(mix(from.y, to.y) - h / 2 - hop * high).toFixed(1)}px) rotate(${(spin * (1 - e) + (to.r || 0) * e).toFixed(1)}deg) scale(${(mix(from.w / to.w, 1) * (1 + hop * 0.12)).toFixed(3)})`, opacity: fade ? 1 - Math.pow(e, 4) : 1 });
    }
    const time = motion.matches ? 1 : ms * pace();
    if (flip && time > 1) el.firstElementChild.animate([{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: 0.2 }, { transform: 'none', offset: 0.85 }, { transform: 'none' }], { duration: time, easing: 'ease-in-out' });
    el.animate(path, { duration: time, fill: 'both' });
    // timers, not the animation's own end: a hidden tab stops animations, but not the game
    setTimeout(() => el.remove(), time + 60);
    return hold((done) => setTimeout(done, time));
  }
  const pop = (el, scale = 1.15) => { if (el && !motion.matches) el.animate([{ transform: 'none' }, { transform: `scale(${scale})`, offset: 0.4 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' }); };
  function shake(px) {
    if (motion.matches) return;
    // not the big card and the panel, which lie above the table
    for (const part of document.querySelectorAll('.rivals, .middle, .mine, .hand')) part.animate([0, -1, 0.8, -0.6, 0.4, -0.2, 0].map((v, i) => ({ transform: `translate(${v * px}px, ${(i % 2 ? 0.5 : -0.4) * v * px}px)` })), { duration: 380, easing: 'ease-out' });
  }
  /** A number that rises where something was won or lost. */
  function float(s, html, bad) {
    const at = s === ME ? spot($('till')) : spot(rivalEl(s)), el = document.createElement('div');
    el.className = `float${bad ? ' bad' : ''}`;
    el.innerHTML = html;
    el.style.left = clamp(at.x, 50, innerWidth - 50) + 'px';
    el.style.top = at.y + 'px';
    $('fly').append(el);
    setTimeout(() => el.remove(), 1300);
  }

  // ---------- sparks ----------
  const fx = $('fx'), pen = fx.getContext('2d');
  const STAR2 = new Path2D('M0-9Q1.200-1.200 9 0 1.200 1.200 0 9-1.200 1.200-9 0-1.200-1.200 0-9Z');
  let bits = [], rings = [], last = 0, drawing = false;
  const GLOW = ['#ffd166', '#fff3c4', '#ff9ec4', '#8ff0dc', '#c5a6ff'];
  function burst(x, y, n, { colours = GLOW, power = 240, size = 6, fall = 320, span = 0.9, up = 60 } = {}) {
    if (motion.matches) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = power * (0.25 + Math.random() * 0.8);
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up, r: Math.random() * 6, vr: (Math.random() - 0.5) * 8, c: colours[i % colours.length], s: size * (0.5 + Math.random()), t: 0, span: span * (0.6 + Math.random() * 0.7), fall, star: i % 3 > 0 });
    }
    go();
  }
  function ring(x, y, c, to = 120) { if (!motion.matches) { rings.push({ x, y, c, to, t: 0 }); go(); } }
  /** Lanterns that rise over the market when the game is won. */
  function lanterns() {
    if (motion.matches) return;
    for (let i = 0; i < 44; i++) bits.push({ x: Math.random() * innerWidth, y: innerHeight + 20 + Math.random() * innerHeight * 0.7, vx: (Math.random() - 0.5) * 30, vy: -150 - Math.random() * 150, r: 0, vr: 0, c: ['#ffb84d', '#ff7fa8', '#ffd166', '#8ff0dc', '#c5a6ff'][i % 5], s: 9 + Math.random() * 9, t: 0, span: 7, fall: 0, lamp: Math.random() * 6 });
    go();
  }
  function go() { if (!drawing) { drawing = true; last = performance.now(); requestAnimationFrame(paintFx); } }
  function paintFx(now) {
    const dt = clamp((now - last) / 1000, 0, 0.04), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
    last = now;
    if (fx.width !== w || fx.height !== h) { fx.width = w; fx.height = h; }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, w, h);
    rings = rings.filter((r) => (r.t += dt / 0.6) < 1);
    for (const r of rings) {
      pen.setTransform(d, 0, 0, d, 0, 0);
      pen.globalAlpha = (1 - r.t) * 0.85;
      pen.strokeStyle = r.c;
      pen.lineWidth = 9 * (1 - r.t) + 1;
      pen.beginPath();
      pen.arc(r.x, r.y, r.to * (1 - Math.pow(1 - r.t, 3)), 0, 7);
      pen.stroke();
    }
    bits = bits.filter((b) => (b.t += dt) < b.span && b.y > -40);
    for (const b of bits) {
      b.vy += b.fall * dt;
      if (b.fall) b.vx *= 1 - 1.6 * dt;
      b.x += (b.vx + (b.lamp === undefined ? 0 : Math.sin(b.t * 1.6 + b.lamp) * 26)) * dt;
      b.y += b.vy * dt;
      b.r += b.vr * dt;
      pen.fillStyle = b.c;
      if (b.lamp !== undefined) {
        pen.setTransform(d, 0, 0, d, b.x * d, b.y * d);
        pen.globalAlpha = 0.22;
        pen.beginPath(); pen.arc(0, 0, b.s * 2.100, 0, 7); pen.fill();
        pen.globalAlpha = 0.95;
        pen.beginPath(); pen.roundRect(-b.s * 0.75, -b.s, b.s * 1.5, b.s * 2, b.s * 0.6); pen.fill();
        pen.fillStyle = '#fff8dc';
        pen.globalAlpha = 0.75;
        pen.beginPath(); pen.ellipse(0, b.s * 0.3, b.s * 0.32, b.s * 0.55, 0, 0, 7); pen.fill();
        continue;
      }
      const k = (b.s / 9) * d, co = Math.cos(b.r) * k, si = Math.sin(b.r) * k;
      pen.setTransform(co, si, -si, co, b.x * d, b.y * d);
      pen.globalAlpha = Math.min(1, (b.span - b.t) * 3);
      if (b.star) pen.fill(STAR2); else { pen.beginPath(); pen.arc(0, 0, 4, 0, 7); pen.fill(); }
    }
    pen.globalAlpha = 1;
    if (bits.length || rings.length) requestAnimationFrame(paintFx);
    else { drawing = false; pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); }
  }
  $('sky').innerHTML = Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 61.8) % 100}%;top:${(i * 37.7) % 92}%;--s:${1 + (i % 3)}px;--t:${2 + (i % 5) * 0.7}s;--d:${-(i % 7) * 0.6}s"></i>`).join('');

  // ---------- the rivals ----------
  function buildRivals() {
    $('rivals').dataset.n = G.g.n - 1;
    $('rivals').innerHTML = G.g.players.slice(1).map((_, i) => `<button type="button" class="rival p${G.who[i + 1]}" data-s="${i + 1}"><span class="avatar">${A.face(G.who[i + 1])}</span><span class="who"><b>${nameOf(i + 1)}</b><span class="has"><span class="cards"></span><span class="cash"></span></span></span><span class="cells">${LANES.map((_, l) => `<span class="cell k${l}">${A.emblemIcon(l)}<i></i></span>`).join('')}</span></button>`).join('');
  }
  /** The lanes that were full the last time we looked, to notice new ones. */
  let fullBefore = [];
  const fullSet = (s) => LANES.map((_, l) => E.isFull(P(s), l));
  function paintSeat(s) {
    const g = G.g, p = P(s);
    if (s === ME) { paintStreet(); paintTill(); return; }
    const el = rivalEl(s), full = E.fullLanes(p);
    el.querySelector('.cards').innerHTML = `<i class="cardicon"></i>${p.hand.length}`;
    el.querySelector('.cash').innerHTML = `${A.coin}${E.tillOf(p)}`;
    el.querySelectorAll('.cell').forEach((c, l) => {
      const n = p.lanes[l].length;
      c.classList.toggle('some', n > 0);
      c.classList.toggle('full', E.isFull(p, l));
      c.classList.toggle('lamps', p.lamps[l] >= 0);
      c.classList.toggle('guard', p.guard[l] >= 0);
      c.querySelector('i').textContent = n ? `${n}/${LANES[l].size}` : '';
    });
    el.classList.toggle('close', g.goal - full === 1);
    el.setAttribute('aria-label', `${nameOf(s)}: ${p.hand.length} cards in hand, ${moons(E.tillOf(p))} in the till, ${full} of ${g.goal} full lanes. ${p.lanes.map((x, l) => (x.length ? `${LANES[l].name} ${x.length} of ${LANES[l].size}.` : '')).join(' ')}`);
  }

  // ---------- your side ----------
  $('street').innerHTML = LANES.map((l, i) => `<button type="button" class="slot k${i}" data-l="${i}"><span class="ghost">${A.emblemIcon(i)}<small>${l.size}</small></span><span class="cardsin"></span><span class="lights"></span><span class="watch"></span><span class="fee"></span></button>`).join('');
  const orderIn = (a, b) => (C[a].kind === 'stall' ? 0 : 1) - (C[b].kind === 'stall' ? 0 : 1) || a - b;
  function paintStreet() {
    const g = G.g, p = P(ME);
    LANES.forEach((lane, l) => {
      const el = slotEl(l), have = p.lanes[l].slice().sort(orderIn), box = el.querySelector('.cardsin'), key = have.join(), full = E.isFull(p, l), fee = E.feeOf(g, p, l);
      if (box.dataset.key !== key) {
        box.dataset.key = key;
        // more than four cards move closer together
        box.style.setProperty('--gap', have.length > 4 ? (3 / (have.length - 1)).toFixed(3) : 1);
        box.innerHTML = have.map((c, i) => `<span class="m" style="--i:${i}">${A.mini(c, l)}</span>`).join('');
      }
      el.style.setProperty('--n', have.length > 4 ? 4 : have.length);
      el.classList.toggle('some', have.length > 0);
      el.classList.toggle('full', full);
      el.querySelector('.lights').innerHTML = p.lamps[l] >= 0 ? A.lampsRow : '';
      el.querySelector('.watch').innerHTML = p.guard[l] >= 0 ? A.guardIcon : '';
      el.querySelector('.fee').innerHTML = have.length ? `${A.coin}${fee}` : '';
      el.setAttribute('aria-label', `${lane.name}: ${have.length} of ${lane.size} stalls${full ? ', full' : ''}${have.length ? `, fee ${fee}` : ''}${p.lamps[l] >= 0 ? ', with lights' : ''}${p.guard[l] >= 0 ? ', guarded' : ''}`);
    });
    const full = E.fullLanes(p);
    $('street').setAttribute('data-full', full);
  }
  function paintTill() {
    const t = P(ME).till.slice().sort((a, b) => C[b].value - C[a].value || a - b), box = $('tillStack');
    if (box.dataset.key !== t.join()) {
      box.dataset.key = t.join();
      box.innerHTML = t.map((c) => `<span>${A.mini(c)}</span>`).join('');
    }
    const v = E.tillOf(P(ME));
    if ($('tillSum').textContent !== String(v)) { $('tillSum').textContent = v; pop($('tillSum'), 1.35); }
    $('till').setAttribute('aria-label', `Your till: ${moons(v)}`);
  }
  function paintMiddle() {
    const g = G.g, m = E.moon(g);
    $('dialMoon').innerHTML = A.moon(m);
    $('dialName').textContent = PHASES[m];
    $('dial').setAttribute('aria-label', `${PHASES[m]}, round ${g.round}`);
    $('app').classList.toggle('fullmoon', m === 3);
    $('deckN').textContent = g.deck.length;
    const top = g.discard.slice(-3);
    $('pile').innerHTML = top.map((c, i) => `<span style="--r:${((c * 47) % 17) - 8}deg;z-index:${i}">${A.mini(c)}</span>`).join('');
    const mine = g.turn === ME && g.phase === 'play' && on;
    $('plays').innerHTML = [0, 1, 2].map((i) => `<i class="${g.phase === 'play' && i < g.left ? 'on' : ''}"></i>`).join('');
    $('plays').setAttribute('aria-label', g.phase === 'play' ? `${g.left} plays left` : '');
    $('plays').classList.toggle('yours', mine);
  }
  const paintAll = () => { G.g.players.forEach((_, s) => paintSeat(s)); paintMiddle(); };
  function turnTo(s) {
    $('app').classList.toggle('myturn', s === ME);
    [...$('rivals').children].forEach((el, i) => el.classList.toggle('now', i + 1 === s));
  }
  const moodTimers = [];
  function mood(s, m, ms = 1700) {
    if (s === ME) return;
    const el = rivalEl(s);
    clearTimeout(moodTimers[s]);
    el.classList.remove('glad', 'hurt');
    if (m) el.classList.add(m);
    if (ms) moodTimers[s] = setTimeout(() => el.classList.remove(m), ms);
  }

  // ---------- your hand ----------
  const cards = new Map(); // id -> its element
  let shown = [], selected = -1;
  const RANK = { stall: 0, shared: 1, wagon: 2, coin: 3, rush: 4, spender: 5, toll: 6, fair: 7, magpie: 8, sneak: 9, swap: 10, flit: 11, restock: 12, rummage: 13, lamps: 14, guard: 15, shoo: 16 };
  const order = (a, b) => RANK[C[a].kind] - RANK[C[b].kind] || (C[a].lane ?? 0) - (C[b].lane ?? 0) || C[a].value - C[b].value || a - b;
  function slot(i, n = shown.length) {
    const step = Math.min(L.hw * 0.9, (L.W - L.hw - 14) / Math.max(1, n - 1)), off = i - (n - 1) / 2, fan = Math.min(2.600, 20 / Math.max(1, n));
    return { x: L.W / 2 + off * step, y: 10 + L.hh / 2 + off * off * Math.min(0.9, 8 / n), r: off * fan };
  }
  function layHand() {
    shown.sort(order);
    shown.forEach((id, i) => {
      const el = cards.get(id), q = slot(i);
      el.style.zIndex = i + 1;
      if (el.classList.contains('drag')) return;
      el.style.transform = `translate(${(q.x - L.hw / 2).toFixed(1)}px, ${(q.y - L.hh / 2).toFixed(1)}px) rotate(${q.r.toFixed(2)}deg)`;
    });
  }
  function addCard(id, from) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'pc';
    el.tabIndex = -1;
    el.dataset.id = id;
    el.setAttribute('aria-label', cardWords(id));
    el.innerHTML = `<div class="in"><div class="f">${A.card(id)}</div></div>`;
    cards.set(id, el);
    shown.push(id);
    $('hand').append(el);
    if (from) el.classList.add('wait');
  }
  const cardWords = (id) => { const k = C[id]; return k.kind === 'stall' ? `${k.name}, a stall for ${LANES[k.lane].name}` : k.kind === 'shared' ? `Shared stall for ${LANES[k.lanes[0]].name} or ${LANES[k.lanes[1]].name}` : k.kind === 'rush' ? `Rush Hour for ${LANES[k.lanes[0]].name} or ${LANES[k.lanes[1]].name}` : k.name; };
  function dropCard(id) {
    cards.get(id)?.remove();
    cards.delete(id);
    shown = shown.filter((x) => x !== id);
    if (selected === id) selected = -1;
  }
  /** Makes the cards on screen the ones in your hand. */
  function syncHand() {
    const hand = P(ME).hand;
    for (const id of [...shown]) if (!hand.includes(id)) dropCard(id);
    for (const id of hand) if (!cards.has(id)) addCard(id);
    layHand();
  }
  const handSpot = (id) => { const b = $('hand').getBoundingClientRect(), q = slot(Math.max(0, shown.indexOf(id))); return { x: b.left + q.x, y: b.top + q.y, w: L.hw, r: q.r }; };

  // ---------- the big card in the middle ----------
  const SCENE_W = () => clamp(Math.min(innerWidth * 0.36, innerHeight * 0.26), 96, 190);
  const sceneSpot = () => { const b = $('app').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height * 0.42, w: SCENE_W() }; };
  let staged = null; // { el, card }
  async function stage(card, from, caption) {
    await unstage();
    const to = sceneSpot();
    $('scene').innerHTML = `<div class="shade"></div><p class="caption">${caption}</p>`;
    $('scene').classList.add('on');
    await fly(A.card(card), from, to, { ms: 400, flip: from.hidden, spin: from.r || 0 });
    const el = document.createElement('div');
    el.className = 'big';
    el.style.cssText = `width:${to.w}px;left:${to.x}px;top:${to.y}px`;
    el.innerHTML = A.card(card);
    $('scene').append(el);
    staged = { el, card };
  }
  const caption = (html) => { const c = $('scene').querySelector('.caption'); if (c) { c.innerHTML = html; pop(c, 1.08); } $('say').textContent = plain(html); };
  async function unstage() {
    if (!staged) return;
    const { el, card } = staged;
    staged = null;
    el.remove();
    $('scene').classList.remove('on');
    $('scene').innerHTML = '';
    await fly(A.card(card), sceneSpot(), spot($('discard')), { ms: 300, lift: 0.05 });
    paintMiddle();
  }
  function stamp(text, cls = '') {
    const el = document.createElement('div');
    el.className = `stamp ${cls}`;
    el.innerHTML = text;
    const q = sceneSpot();
    el.style.left = q.x + 'px';
    el.style.top = q.y + 'px';
    $('fly').append(el);
    setTimeout(() => el.remove(), 1250);
  }

  // ---------- showing what happened ----------
  /** New full lanes are worth a small feast. */
  async function feast(s) {
    const now = fullSet(s), was = fullBefore[s] || [];
    fullBefore[s] = now;
    for (let l = 0; l < E.NL; l++) {
      if (!now[l] || was[l]) continue;
      const at = laneSpot(s, l);
      S.play('full');
      ring(at.x, at.y, A.LANES[l].l, s === ME ? 150 : 90);
      burst(at.x, at.y, s === ME ? 46 : 26, { colours: [A.LANES[l].c, A.LANES[l].l, '#ffd166', '#fff3c4'], power: s === ME ? 330 : 220 });
      const n = E.fullLanes(P(s)), g = G.g;
      status(`${tag(s)} ${s === ME ? 'have' : 'has'} ${laneName(l)} full: ${n} of ${g.goal}.`);
      note(`${laneName(l)} is full for ${whom(s)}: ${n} of ${g.goal}.`);
      if (s === ME) { pop(slotEl(l), 1.1); stamp(`${n} of ${g.goal}`, 'gold'); } else mood(s, 'glad');
      await wait(850);
    }
  }
  function sayPlay(e) {
    const who = tag(e.who), to = e.to === undefined ? '' : whom(e.to);
    switch (e.do) {
      case 'rush': return `Rush Hour in ${laneName(e.lane)}! Everybody pays ${e.who === ME ? whom(ME) : who}.`;
      case 'spender': return `${who} ${e.who === ME ? 'send' : 'sends'} ${to} the bill for a Big Spender in ${laneName(e.lane)}.`;
      case 'toll': return `${who} ${e.who === ME ? 'ask' : 'asks'} ${to} for the Moon Toll.`;
      case 'fair': return `${who} ${e.who === ME ? 'hold' : 'holds'} a Street Fair: ${E.FAIR} from everybody.`;
      case 'magpie': return `${who} ${e.who === ME ? 'send' : 'sends'} the Magpie to ${to}.`;
      case 'sneak': return `${who} ${e.who === ME ? 'sneak' : 'sneaks'} up on ${to}: ${C[e.take].name}.`;
      case 'swap': return `${who} ${e.who === ME ? 'want' : 'wants'} to swap ${C[e.give].name} for ${C[e.take].name} from ${to}.`;
      case 'flit': return `${who} ${e.who === ME ? 'move' : 'moves'} all of ${laneName(e.lane)} away from ${to}!`;
      case 'rummage': return `${who} ${e.who === ME ? 'rummage' : 'rummages'} in the discard pile.`;
      default: return `${who} ${e.who === ME ? 'restock' : 'restocks'}.`;
    }
  }
  let dragFrom = null; // where you let go of a dragged card
  /** Where a card that s plays comes from. */
  function source(s, card) {
    if (s !== ME) return { ...seatSpot(s), hidden: true };
    const at = dragFrom && dragFrom.card === card ? dragFrom : handSpot(card);
    dragFrom = null;
    dropCard(card);
    layHand();
    return at;
  }
  async function show(list) {
    for (const e of list) await SHOW[e.t]?.(e);
    const g = G.g;
    for (let s = 0; s < g.n; s++) paintSeat(s);
    syncHand();
    paintMiddle();
    for (let i = 0; i < g.n; i++) await feast((g.turn + i) % g.n);
  }
  const SHOW = {
    async draw(e) {
      if (e.mixed) { S.play('shuffle'); status('The discard pile is shuffled into a new deck.'); await wait(500); }
      const from = { ...spot($('deck')), w: 40 };
      if (e.who !== ME) {
        e.cards.forEach((_, i) => setTimeout(() => S.play('draw', i), i * 110 * pace()));
        await Promise.all(e.cards.slice(0, 5).map(async (_, i) => { await wait(i * 110); await fly(A.BACK, from, seatSpot(e.who), { ms: 340 }); }));
        paintSeat(e.who);
        return;
      }
      for (const id of e.cards) if (!cards.has(id)) addCard(id, true);
      layHand();
      await Promise.all(e.cards.map(async (id, i) => {
        await wait(i * 130);
        S.play('draw', i);
        await fly(A.card(id), from, handSpot(id), { ms: 430, flip: true });
        cards.get(id)?.classList.remove('wait');
      }));
    },
    async open(e) {
      const from = source(e.who, e.card);
      note(`${Tag(e.who, 'open', 'opens')} ${C[e.card].name} in ${laneName(e.lane)}.`);
      status(`${Tag(e.who, 'open', 'opens')} ${C[e.card].name} in ${laneName(e.lane)}.`);
      const to = laneSpot(e.who, e.lane);
      await fly(e.who === ME ? A.mini(e.card, e.lane) : A.card(e.card), from, e.who === ME ? to : { ...to, w: 34 }, { ms: e.who === ME ? 320 : 620, flip: from.hidden, lift: 0.2 });
      S.play('slap');
      S.play('open', P(e.who).lanes[e.lane].length);
      paintSeat(e.who);
      burst(to.x, to.y, 12, { colours: [A.LANES[e.lane].c, A.LANES[e.lane].l], power: 150 });
      await wait(e.who === ME ? 120 : 480);
    },
    async bank(e) {
      const from = source(e.who, e.card);
      note(`${Tag(e.who, 'put', 'puts')} ${C[e.card].kind === 'coin' ? '' : `${C[e.card].name} as `}${amt(C[e.card].value)} into the till.`);
      status(`${Tag(e.who, 'put', 'puts')} ${amt(C[e.card].value)} into the till.`);
      await fly(e.who === ME ? A.mini(e.card) : A.card(e.card), from, { ...seatSpot(e.who), w: e.who === ME ? 36 : 30 }, { ms: e.who === ME ? 320 : 520, flip: from.hidden });
      S.play('bank', C[e.card].value);
      paintSeat(e.who);
      float(e.who, `+${C[e.card].value}`);
      await wait(e.who === ME ? 80 : 380);
    },
    async move(e) {
      status(`${C[e.card].name} moves to ${laneName(e.lane)}.`);
      note(`${Tag(e.who, 'move', 'moves')} a ${C[e.card].name} to ${laneName(e.lane)}.`);
      await fly(A.mini(e.card, e.lane), laneSpot(e.who, e.from), laneSpot(e.who, e.lane), { ms: 360 });
      S.play('slap');
      paintSeat(e.who);
      await wait(150);
    },
    async lamps(e) {
      const from = source(e.who, e.card), to = laneSpot(e.who, e.lane);
      note(`${Tag(e.who, 'hang', 'hangs')} lights over ${laneName(e.lane)}: the fee goes up by ${E.LAMPS}.`);
      status(`${Tag(e.who, 'hang', 'hangs')} lights over ${laneName(e.lane)}.`);
      await fly(A.card(e.card), from, { ...to, w: Math.max(34, to.w) }, { ms: 480, flip: from.hidden });
      S.play('lights');
      paintSeat(e.who);
      burst(to.x, to.y, 22, { power: 180, fall: 60 });
      await wait(420);
    },
    async guard(e) {
      const from = source(e.who, e.card), to = laneSpot(e.who, e.lane);
      note(`${Tag(e.who, 'post', 'posts')} a Night Guard in ${laneName(e.lane)}.`);
      status(`${Tag(e.who, 'post', 'posts')} a Night Guard in ${laneName(e.lane)}.`);
      await fly(A.card(e.card), from, { ...to, w: Math.max(34, to.w) }, { ms: 480, flip: from.hidden });
      S.play('slap');
      paintSeat(e.who);
      ring(to.x, to.y, '#8ff0dc', 60);
      await wait(420);
    },
    async play(e) {
      const text = sayPlay(e);
      note(text);
      status(text);
      const from = source(e.who, e.card);
      paintSeat(e.who);
      S.play(e.do === 'rush' || e.do === 'fair' ? 'rush' : e.do === 'restock' || e.do === 'rummage' ? 'deal' : 'attack');
      await stage(e.card, from, text);
      const q = sceneSpot();
      burst(q.x, q.y, 18, { power: 300, colours: A.TINT[C[e.card].kind] });
      if (e.who !== ME) mood(e.who, 'glad', 1200);
      await wait(e.who === ME ? 480 : e.to === ME || e.do === 'rush' || e.do === 'fair' ? 1050 : 850);
      if (e.do === 'restock' || e.do === 'rummage') await unstage();
    },
    async rummage(e) {
      note(`${Tag(e.who, 'take', 'takes')} ${C[e.card].name} from the discard pile.`);
      status(`${Tag(e.who, 'take', 'takes')} ${C[e.card].name}.`);
      S.play('deal');
      if (e.who === ME) { addCard(e.card, true); layHand(); await fly(A.card(e.card), spot($('discard')), handSpot(e.card), { ms: 480 }); cards.get(e.card)?.classList.remove('wait'); } else { await fly(A.card(e.card), spot($('discard')), { ...seatSpot(e.who), w: 60 }, { ms: 700 }); paintSeat(e.who); }
    },
    async shoo(e) {
      const from = source(e.who, e.card);
      note(`${tag(e.who)}: <b>Shoo!</b>`);
      status(`${tag(e.who)}: Shoo!`);
      const q = sceneSpot();
      await fly(A.card(e.card), from, { ...q, x: q.x + q.w * 0.35, y: q.y + 14, r: 12 }, { ms: 360, flip: from.hidden });
      S.play('shoo');
      stamp('Shoo!');
      shake(8);
      ring(q.x, q.y, '#ff8a4c', 260);
      burst(q.x, q.y, 50, { colours: ['#ff8a4c', '#ffd166', '#fff3c4'], power: 460, size: 8 });
      mood(e.who, 'glad');
      mood(e.at, 'hurt');
      await wait(900);
    },
    async chased(e) { caption(`${tag(e.who)} ${e.who === ME ? 'are' : 'is'} safe.`); await wait(500); },
    async guarded(e) {
      const at = laneSpot(e.who, e.lane);
      const text = `The Night Guard in ${laneName(e.lane)} sends ${whom(e.from)} home.`;
      note(text);
      status(text);
      caption(text);
      S.play('guard');
      ring(at.x, at.y, '#8ff0dc', 130);
      burst(at.x, at.y, 24, { colours: ['#8ff0dc', '#ffd166'] });
      shake(5);
      paintSeat(e.who);
      await wait(1100);
    },
    async broke(e) { status(`${Tag(e.who, 'have', 'has')} nothing to pay with.`); note(`${Tag(e.who, 'have', 'has')} nothing to pay with.`); if (staged) caption(`${Tag(e.who, 'have', 'has')} nothing to pay with.`); await wait(700); },
    async ask(e) { if (e.who !== ME && e.kind === 'fee') caption(`${Tag(e.who, 'owe', 'owes')} ${amt(e.amount)}.`); },
    async pay(e) {
      const text = `${Tag(e.from, 'pay', 'pays')} ${amt(e.amount)} to ${whom(e.to)}${e.places.some((l) => l >= 0) ? `, with ${e.cards.filter((_, i) => e.places[i] >= 0).map((c) => C[c].name).join(' and ')}` : ''}.`;
      note(text);
      status(text);
      caption(text);
      const from = seatSpot(e.from);
      S.play(e.to === ME ? 'coins' : 'pay', e.cards.length);
      float(e.from, `−${e.amount}`, true);
      mood(e.from, 'hurt');
      const jobs = e.cards.map(async (c, i) => { await wait(i * 90); await fly(A.mini(c, e.places[i] >= 0 ? e.places[i] : undefined), { ...from, w: 34 }, e.places[i] >= 0 ? laneSpot(e.to, e.places[i]) : { ...seatSpot(e.to), w: 34 }, { ms: 480, lift: 0.25 }); });
      paintSeat(e.from);
      await Promise.all(jobs);
      paintSeat(e.to);
      float(e.to, `+${e.amount}`);
      mood(e.to, 'glad');
      if (e.from === ME && e.amount > 3) shake(4);
      await wait(420);
    },
    async magpie(e) {
      const text = `The Magpie takes ${amt(C[e.card].value)} from ${whom(e.from)}.`;
      note(text);
      caption(text);
      S.play('magpie');
      mood(e.from, 'hurt');
      paintSeat(e.from);
      await fly(A.mini(e.card), { ...seatSpot(e.from), w: 36 }, { ...seatSpot(e.to), w: 36 }, { ms: 640, lift: 0.4 });
      S.play('bank', C[e.card].value);
      paintSeat(e.to);
      float(e.to, `+${C[e.card].value}`);
      await wait(350);
    },
    async sneak(e) {
      const text = `${C[e.card].name} ${e.from === ME ? 'slips away from you' : `slips away from ${tag(e.from)}`} to ${laneName(e.lane)}.`;
      note(text);
      caption(text);
      S.play('sneak');
      mood(e.from, 'hurt');
      paintSeat(e.from);
      await fly(A.mini(e.card, e.lane), { ...seatSpot(e.from), w: 44 }, laneSpot(e.to, e.lane), { ms: 700, lift: 0.3 });
      S.play('slap');
      paintSeat(e.to);
      if (e.from === ME) shake(5);
      await wait(400);
    },
    async swap(e) {
      const text = `${C[e.give].name} for ${C[e.card].name}: ${tag(e.to)} and ${whom(e.from)} swap.`;
      note(text);
      caption(text);
      S.play('swap');
      paintSeat(e.from);
      paintSeat(e.to);
      await Promise.all([fly(A.mini(e.card, e.lane), { ...seatSpot(e.from), w: 44 }, laneSpot(e.to, e.lane), { ms: 700, lift: 0.35 }), fly(A.mini(e.give, e.back), { ...seatSpot(e.to), w: 44 }, laneSpot(e.from, e.back), { ms: 700, lift: -0.2 })]);
      await wait(400);
    },
    async flit(e) {
      const text = `All of ${laneName(e.lane)} moves from ${whom(e.from)} to ${whom(e.to)}.`;
      note(text);
      caption(text);
      S.play('flit');
      shake(9);
      mood(e.from, 'hurt', 2600);
      const from = laneSpot(e.from, e.lane);
      paintSeat(e.from);
      await Promise.all(e.cards.map(async (c, i) => { await wait(i * 110); await fly(A.mini(c, e.lane), { ...from, w: 40 }, laneSpot(e.to, e.lane), { ms: 760, lift: 0.4 }); }));
      S.play('slap');
      paintSeat(e.to);
      await wait(450);
    },
    async fall(e) { note(`${C[e.card].name} in ${laneName(e.lane)} ${C[e.card].kind === 'lamps' ? 'come down' : 'goes home'}.`); },
    async discard(e) {
      note(`${Tag(e.who, 'throw', 'throws')} away ${e.cards.length} card${e.cards.length > 1 ? 's' : ''}.`);
      const from = e.cards.map((c) => (e.who === ME ? handSpot(c) : seatSpot(e.who)));
      if (e.who === ME) { for (const c of e.cards) dropCard(c); layHand(); }
      await Promise.all(e.cards.map(async (c, i) => { await wait(i * 90); S.play('deal'); await fly(A.card(c), from[i], spot($('discard')), { ms: 360 }); }));
      paintSeat(e.who);
    },
    async moon(e) {
      paintMiddle();
      G.g.players.forEach((_, s) => paintSeat(s));
      pop($('dialMoon'), 1.4);
      if (e.phase !== 3) { S.play('moon'); return; }
      S.play('full_moon');
      note('Full moon: everybody draws one card more, and fees are 2 higher.');
      status('Full moon!');
      $('scene').innerHTML = `<div class="shade"></div><div class="rise">${A.moon(3)}</div><p class="caption low"><b>Full moon</b><br>Draw one card more. Every lane pays ${E.FULL_FEE} more.</p>`;
      $('scene').classList.add('on');
      await wait(2000);
      $('scene').classList.remove('on');
      $('scene').innerHTML = '';
    },
    async turn(e) { await unstage(); note(e.who === ME ? 'Your turn' : `${plain(tag(e.who))}’s turn`, true); },
  };

  // ---------- your choices ----------
  /** The question on the table: { kind: 'turn', 'answer', 'pay' or 'discard', done }. */
  let asking = null;
  const ask = (kind) => hold((done) => { asking = { kind, done }; });
  function choose(a) { const q = asking; if (!q) return; asking = null; closePanel(); buttons(); q.done(a); }
  const panel = $('panel');
  let P0 = null; // what the panel is about: { card, picked } or { free: lane } or { pay } …
  function openPanel(html, cls = '') {
    panel.className = `panel ${cls}`;
    panel.innerHTML = html;
    if (panel.hidden) { panel.hidden = false; if (!motion.matches) panel.animate([{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.2,1,.4,1)' }); }
    if (byKey) (panel.querySelector('.go:not(:disabled), .choice') || panel.querySelector('button'))?.focus({ preventScroll: true });
  }
  function closePanel() { panel.hidden = true; panel.innerHTML = ''; P0 = null; select(-1); light([]); }
  /** Lights up the lanes where something can be done. */
  const light = (lanes) => [...$('street').children].forEach((el, l) => el.classList.toggle('hot', lanes.includes(l)));

  // The steps of a choice: for each kind of card, what has to be picked, one after another.
  const STEPS = { open: ['lane'], rush: ['lane'], spender: ['lane', 'who'], toll: ['who'], magpie: ['who'], sneak: ['take'], swap: ['take', 'give'], flit: ['flit'], rummage: ['pick'], lamps: ['lane'], guard: ['lane'] };
  const ASK = {
    open: { lane: 'Which lane?' }, rush: { lane: 'Whose fee is due?' }, spender: { lane: 'Which lane do they visit?', who: 'Who pays?' }, toll: { who: 'Who pays?' }, magpie: { who: 'Whose till?' }, sneak: { take: 'Which stall do you take?' },
    swap: { take: 'Which stall do you want?', give: 'What do you give for it?' }, flit: { flit: 'Which lane moves in?' }, rummage: { pick: 'Which card do you take?' }, lamps: { lane: 'Over which lane?' }, guard: { lane: 'In which lane?' },
  };
  const valueOf = (a, key) => (key === 'flit' ? `${a.who}:${a.lane}` : a[key]);
  function drawChoice() {
    const g = G.g, { card, picked } = P0, k = C[card], all = E.uses(g, card), acts = all.filter((a) => a.do !== 'bank'), bank = all.find((a) => a.do === 'bank');
    let fit = acts.filter((a) => picked.every(([key, v]) => valueOf(a, key) === v)), body = '', mainBtn = '';
    const kind = acts[0]?.do, steps = STEPS[kind] || [], step = steps.find((s) => !picked.some(([key]) => key === s));
    const values = step ? [...new Set(fit.map((a) => valueOf(a, step)))] : [];
    if (kind && (!step || (values.length === 1 && step === steps.at(-1)))) {
      const a = fit[0];
      P0.act = a;
      mainBtn = `<button type="button" class="go" data-play>${playWords(a)}</button>`;
    } else if (kind) {
      P0.act = null;
      body = `<p class="q">${picked.length ? '<button type="button" class="link" data-undo>Back</button>' : ''}${ASK[kind][step]}</p>${choices(step, values, kind)}`;
    }
    light(step === 'lane' ? values : fit[0]?.lane !== undefined && kind !== 'flit' ? [fit[0].lane] : []);
    const why = kind ? '' : `<p class="q">${NOT_NOW[k.kind] || ''}</p>`;
    openPanel(`<button type="button" class="x" data-x aria-label="Put the card back"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      <div class="pic">${A.card(card)}</div>
      <div class="what"><h3>${k.name}</h3><p class="note">${about(card)}</p>${why}${body}<div class="row">${bank ? `<button type="button" class="plain" data-bank>Into the till <b>+${k.value}</b></button>` : ''}${mainBtn}</div></div>`);
  }
  const NOT_NOW = {
    rush: 'You need an open stall in one of these lanes, and a rival who can pay.', spender: 'You need an open stall, and a rival who can pay.', toll: 'Nobody has anything to pay with yet.', fair: 'Nobody has anything to pay with yet.', magpie: 'All tills are empty.',
    sneak: 'There is no stall you could take. Full lanes are safe.', swap: 'It takes a stall on both sides that is not in a full lane.', flit: 'Nobody else has a full lane yet.', rummage: 'The discard pile is empty.',
    lamps: 'You need a lane with two stalls and no lights yet.', guard: 'You need a lane with a stall and no guard yet.', shoo: 'Keep it in your hand: when somebody plays against you, you are asked.',
  };
  function about(card) {
    const k = C[card];
    if (k.kind === 'stall') return `A stall for ${laneName(k.lane)}. The lane is full with ${LANES[k.lane].size}.`;
    if (k.kind === 'shared') return `A stall for ${laneName(k.lanes[0])} or ${laneName(k.lanes[1])}. You can move it on your turns, for free.`;
    if (k.kind === 'wagon') return 'Fills a gap in any lane, and can move on your turns for free. Wagons alone are no lane.';
    if (k.kind === 'coin') return 'Money for the till. It pays your fees, so your stalls can stay.';
    if (k.kind === 'rush') return `Every rival pays the fee of your ${laneName(k.lanes[0])} or ${laneName(k.lanes[1])}.`;
    return E.ACTIONS[k.kind].text;
  }
  function playWords(a) {
    switch (a.do) {
      case 'open': return `Open in ${LANES[a.lane].name}`;
      case 'rush': return `Collect ${amt(E.feeOf(G.g, P(ME), a.lane))} from everybody`;
      case 'spender': return `${nameOf(a.who)} pays ${amt(E.feeOf(G.g, P(ME), a.lane))}`;
      case 'toll': return `${nameOf(a.who)} pays ${amt(E.TOLL)}`;
      case 'fair': return `Collect ${amt(E.FAIR)} from everybody`;
      case 'magpie': return `Rob ${nameOf(a.who)}`;
      case 'sneak': return `Take ${C[a.take].name}`;
      case 'swap': return `Swap for ${C[a.take].name}`;
      case 'flit': return `Take ${LANES[a.lane].name} from ${nameOf(a.who)}`;
      case 'restock': return 'Draw two cards';
      case 'rummage': return `Take ${C[a.pick].name}`;
      case 'lamps': return `Light up ${LANES[a.lane].name}`;
      case 'guard': return `Guard ${LANES[a.lane].name}`;
      default: return 'Play';
    }
  }
  /** The things to pick from, as buttons. */
  function choices(step, values, kind) {
    const g = G.g, me = P(ME), btn = (v, html, cls = '') => `<button type="button" class="choice ${cls}" data-v="${v}" data-step="${step}">${html}</button>`;
    if (step === 'lane') {
      const list = values.map((l) => {
        const n = me.lanes[l].length, size = LANES[l].size, fee = E.feeOf(g, me, l);
        const small = kind === 'open' ? (n >= size ? 'Already full' : n + 1 === size ? `${n} of ${size}, this fills it` : `${n} of ${size} so far`) : kind === 'lamps' ? `Fee ${fee} becomes ${fee + E.LAMPS}` : kind === 'guard' ? `${n} of ${size}` : `${fee} from ${kind === 'rush' ? 'everybody' : 'one rival'}`;
        return [l, btn(l, `<span class="ic k${l}">${A.emblemIcon(l)}</span><span><b>${LANES[l].name}</b><small>${small}</small></span>`, `lane${kind === 'open' && n && n + 1 === size ? ' best' : ''}`), kind === 'open' ? (n >= size ? -1 : n / size + n * 0.01) : fee];
      });
      return `<div class="choices">${list.sort((a, b) => b[2] - a[2]).map((x) => x[1]).join('')}</div>`;
    }
    if (step === 'who') return `<div class="choices">${values.map((s) => { const p = P(s), all = E.sum(E.assets(p)); return btn(s, `<span class="ic face p${G.who[s]}">${A.face(G.who[s])}</span><span><b>${nameOf(s)}</b><small>${kind === 'magpie' ? `Best card: ${Math.max(...p.till.map((c) => C[c].value))}` : `${E.tillOf(p)} in the till, ${all} in all`}</small></span>`, 'lane'); }).join('')}</div>`;
    if (step === 'flit') return `<div class="choices">${values.map((v) => { const [s, l] = v.split(':').map(Number); return btn(v, `<span class="ic k${l}">${A.emblemIcon(l)}</span><span><b>${LANES[l].name}</b><small>from ${nameOf(s)}${P(s).guard[l] >= 0 ? ', guarded' : ''}</small></span>`, 'lane'); }).join('')}</div>`;
    const tile = (c, lane, small, guarded) => btn(c, `${A.mini(c, lane)}${guarded ? `<span class="g">${A.guardIcon}</span>` : ''}<small>${small}</small>`, 'tile');
    if (step === 'take') {
      return E.rivals(g, ME).map((s) => {
        const p = P(s), own = values.filter((c) => E.laneOf(p, c) >= 0);
        return own.length ? `<div class="from"><span class="ic face p${G.who[s]}">${A.face(G.who[s])}</span><div class="tiles">${own.sort((a, b) => E.laneOf(p, a) - E.laneOf(p, b)).map((c) => { const l = E.laneOf(p, c), mine = me.lanes[E.bestLane(me, c)].length, size = LANES[E.bestLane(me, c)].size; return tile(c, l, mine ? `You: ${Math.min(mine, size)}/${size}` : LANES[l].name.split(' ')[0], p.guard[l] >= 0); }).join('')}</div></div>` : '';
      }).join('');
    }
    if (step === 'give') return `<div class="tiles">${values.map((c) => { const l = E.laneOf(me, c); return tile(c, l, `${me.lanes[l].length}/${LANES[l].size}`); }).join('')}</div>`;
    return `<div class="tiles">${values.map((c) => btn(c, `${A.card(c)}`, 'tile wide')).join('')}</div>`;
  }
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled || !P0) return;
    const d = b.dataset;
    if (d.x !== undefined) { S.play('lift'); closePanel(); return; }
    if (d.bank !== undefined) { choose({ do: 'bank', card: P0.card }); return; }
    if (d.play !== undefined) { choose(P0.act); return; }
    if (d.undo !== undefined) { P0.picked.pop(); S.play('click'); drawChoice(); return; }
    if (d.step) {
      const v = d.step === 'flit' ? d.v : +d.v;
      P0.picked.push([d.step, v]);
      const fit = E.uses(G.g, P0.card).filter((a) => a.do !== 'bank' && P0.picked.every(([key, x]) => valueOf(a, key) === x));
      if (fit.length === 1) { choose(fit[0]); return; }
      S.play('click');
      drawChoice();
      return;
    }
    if (d.to) { choose({ do: 'move', card: +d.card, to: +d.to }); return; }
    if (d.pay) { const c = +d.pay, i = P0.pay.indexOf(c); if (i < 0) P0.pay.push(c); else P0.pay.splice(i, 1); S.play('click'); drawPay(); return; }
    if (d.out) { const c = +d.out, i = P0.out.indexOf(c); if (i < 0) P0.out.push(c); else P0.out.splice(i, 1); S.play('click'); drawDiscard(); return; }
    if (d.ok) choose(d.ok === 'pay' ? { do: 'pay', cards: P0.pay } : d.ok === 'discard' ? { do: 'discard', cards: P0.out } : { do: d.ok });
  });
  /** Holds a card up to play it. */
  function take(id) {
    if (!asking || asking.kind !== 'turn' || !cards.has(id)) return;
    if (!G.g.left) { S.play('no'); status('No plays left. End your turn, or move a shared stall.'); pop($('bEnd'), 1.1); return; }
    P0 = { card: id, picked: [], act: null };
    select(id);
    S.play('lift');
    drawChoice();
  }
  /** The free moves out of one of your lanes. */
  function drawMoves(l) {
    const me = P(ME), list = E.moves(G.g, ME).filter((m) => me.lanes[l].includes(m.card));
    P0 = { free: l };
    light(list.map((m) => m.to));
    const ids = [...new Set(list.map((m) => m.card))];
    openPanel(`<button type="button" class="x" data-x aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="what"><h3>Move a stall</h3><p class="note">Moving is free. Pick the new lane.</p>${ids.map((c) => `<div class="from"><div class="tile still">${A.mini(c, l)}</div><div class="choices">${list.filter((m) => m.card === c && (me.lanes[m.to].length || C[c].kind === 'shared')).sort((a, b) => me.lanes[b.to].length - me.lanes[a.to].length).map((m) => `<button type="button" class="choice lane" data-card="${c}" data-to="${m.to}"><span class="ic k${m.to}">${A.emblemIcon(m.to)}</span><span><b>${LANES[m.to].name}</b><small>${me.lanes[m.to].length} of ${LANES[m.to].size}</small></span></button>`).join('') || '<p class="note">No other lane has a stall yet.</p>'}</div></div>`).join('')}</div>`, 'only');
  }
  function drawAnswer() {
    const g = G.g, q = g.ask, back = q.chain > 0, fee = q.kind === 'fee';
    P0 = { answer: true };
    const what = back ? `${tag(q.who === ME ? q.from : q.who)} ${q.who === ME ? 'chases your Shoo! off' : 'chases your card off'}.` : fee ? `${tag(q.from)} ${C[q.card].kind === 'fair' || C[q.card].kind === 'toll' ? 'wants' : `collects the fee of ${laneName(q.lane)}:`} ${amt(q.amount)}.` : q.kind === 'magpie' ? `The Magpie of ${tag(q.from)} is after ${amt(Math.max(...P(ME).till.map((c) => C[c].value)))}.` : q.kind === 'sneak' ? `${tag(q.from)} is about to take ${C[q.take].name}.` : q.kind === 'swap' ? `${tag(q.from)} wants ${C[q.take].name} and gives you ${C[q.give].name}.` : `${tag(q.from)} is about to take all of ${laneName(q.lane)}!`;
    const n = P(ME).hand.filter((c) => C[c].kind === 'shoo').length;
    openPanel(`<div class="pic">${A.card(E.shooIn(P(ME)))}</div><div class="what"><h3>Chase it off?</h3><p class="note">${what} You have ${n === 1 ? 'one Shoo!' : `${n} Shoo! cards`} in your hand.</p><div class="row"><button type="button" class="plain" data-ok="accept">${q.who === ME && fee ? 'Pay' : 'Let it be'}</button><button type="button" class="go hotgo" data-ok="shoo">Shoo!</button></div></div>`, 'alert');
  }
  function drawPay() {
    const g = G.g, q = g.ask, me = P(ME);
    if (!P0 || !P0.pay) P0 = { pay: E.cheapest(g, ME, q.amount).slice() };
    const total = E.sum(P0.pay), enough = total >= q.amount, pic = (c, lane) => `<button type="button" class="choice tile" data-pay="${c}" aria-pressed="${P0.pay.includes(c)}" aria-label="${C[c].name}, ${moons(C[c].value)}">${A.mini(c, lane)}</button>`;
    const till = me.till.slice().sort((a, b) => C[b].value - C[a].value || a - b), more = [...me.lamps, ...me.guard].filter((c) => c >= 0);
    const scroll = panel.querySelector('.scroll')?.scrollTop || 0;
    openPanel(`<div class="what"><h3>${tag(q.from)} gets ${amt(q.amount)}</h3><p class="note">Pick what you pay with. There is no change.</p><div class="scroll">
      ${till.length ? `<h4>Till</h4><div class="tiles">${till.map((c) => pic(c)).join('')}</div>` : ''}
      ${me.lanes.some((l) => l.length) ? `<h4>Stalls</h4><div class="tiles">${me.lanes.map((lane, l) => lane.map((c) => pic(c, l)).join('')).join('')}${more.map((c) => pic(c)).join('')}</div>` : ''}</div>
      <div class="row"><span class="total ${enough ? 'ok' : ''}">${total} of ${q.amount}</span><button type="button" class="go" data-ok="pay"${enough ? '' : ' disabled'}>Pay ${amt(total)}</button></div></div>`, 'alert only');
    panel.querySelector('.scroll').scrollTop = scroll;
  }
  function drawDiscard() {
    const hand = P(ME).hand.slice().sort(order), n = hand.length - E.HAND;
    if (!P0 || !P0.out) P0 = { out: [] };
    openPanel(`<div class="what"><h3>Too many cards</h3><p class="note">You can keep ${E.HAND}. Pick ${n} to throw away.</p><div class="scroll"><div class="tiles">${hand.map((c) => `<button type="button" class="choice tile wide" data-out="${c}" aria-pressed="${P0.out.includes(c)}" aria-label="${cardWords(c)}"${P0.out.length >= n && !P0.out.includes(c) ? ' disabled' : ''}>${A.card(c)}</button>`).join('')}</div></div><div class="row"><button type="button" class="go" data-ok="discard"${P0.out.length === n ? '' : ' disabled'}>Throw away</button></div></div>`, 'only');
  }
  $('bEnd').onclick = () => { if (asking && asking.kind === 'turn') { S.play('click'); choose({ do: 'end' }); } };
  $('street').addEventListener('click', (e) => {
    const el = e.target.closest('.slot');
    if (!el || !on) return;
    const l = +el.dataset.l;
    if (P0 && P0.card !== undefined) {
      // with a card held up, a tap on a lane picks the lane
      const b = panel.querySelector(`[data-step="lane"][data-v="${l}"]`) || (P0.act && P0.act.lane === l && P0.act.do !== 'flit' ? panel.querySelector('[data-play]') : null);
      if (b) { b.click(); return; }
    }
    if (asking && asking.kind === 'turn' && E.moves(G.g, ME).some((m) => P(ME).lanes[l].includes(m.card))) { S.play('click'); drawMoves(l); return; }
    look(ME);
  });
  $('till').onclick = () => { if (on) look(ME); };
  $('rivals').addEventListener('click', (e) => {
    const el = e.target.closest('.rival');
    if (!el || !on) return;
    const b = P0 && panel.querySelector(`[data-step="who"][data-v="${el.dataset.s}"]`);
    if (b) { b.click(); return; }
    look(+el.dataset.s);
  });
  // a tap beside the panel puts the card back
  addEventListener('pointerdown', (e) => {
    if (panel.hidden || !P0 || (P0.card === undefined && P0.free === undefined) || e.target.closest('.panel, .hand, .street, .rivals, dialog, .bar, #bEnd')) return;
    closePanel();
  });

  // ---------- touch, mouse and keys for the hand ----------
  function select(id) {
    if (id === selected) return;
    cards.get(selected)?.classList.remove('sel');
    selected = id;
    cards.get(id)?.classList.add('sel');
  }
  let grab = null;
  const hand = $('hand');
  const cardAt = (x, y) => { const el = document.elementFromPoint(x, y)?.closest('.hand .pc'); return el ? +el.dataset.id : -1; };
  hand.addEventListener('pointerdown', (e) => {
    const id = cardAt(e.clientX, e.clientY);
    if (e.button || id < 0 || grab) return;
    e.preventDefault();
    hand.setPointerCapture(e.pointerId);
    grab = { p: e.pointerId, id, x: e.clientX, y: e.clientY, up: false, slid: false };
    select(id);
    S.play('lift');
  });
  const overTill = (x, y) => { const b = $('till').getBoundingClientRect(); return x > b.left - 8 && x < b.right + 8 && y > b.top - 8 && y < b.bottom + 8; };
  const overSlot = (x, y) => [...$('street').children].findIndex((el) => { const b = el.getBoundingClientRect(); return x >= b.left - 2 && x <= b.right + 2 && y >= b.top - 6 && y <= b.bottom + 6; });
  hand.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.p) return;
    const el = cards.get(grab.id), b = hand.getBoundingClientRect();
    if (!el) { grab = null; return; }
    const may = asking && asking.kind === 'turn' && G.g.left > 0;
    if (may && (grab.up || (grab.y - e.clientY > 22 && !grab.slid) || e.clientY < b.top - 4)) {
      if (!grab.up) {
        grab.up = true;
        if (P0) closePanel();
        select(grab.id);
        el.classList.add('drag');
        const all = E.uses(G.g, grab.id);
        light([...new Set(all.filter((a) => a.lane !== undefined && a.do !== 'flit').map((a) => a.lane))]);
        $('till').classList.toggle('hot', all.some((a) => a.do === 'bank'));
      }
      el.style.transform = `translate(${(e.clientX - b.left - L.hw / 2).toFixed(1)}px, ${(e.clientY - b.top - L.hh * 0.6).toFixed(1)}px) rotate(${clamp((e.clientX - grab.x) * 0.04, -12, 12).toFixed(1)}deg) scale(.86)`;
      grab.at = { card: grab.id, x: e.clientX, y: e.clientY - L.hh * 0.1, w: L.hw * 0.86 };
      return;
    }
    if (Math.abs(e.clientX - grab.x) > 12) grab.slid = true;
    const id = cardAt(e.clientX, e.clientY);
    if (grab.slid && id >= 0 && id !== grab.id) { grab.id = id; select(id); S.play('lift'); }
  });
  function release(e, cancel) {
    if (!grab || e.pointerId !== grab.p) return;
    const { id, up, slid, at } = grab;
    grab = null;
    cards.get(id)?.classList.remove('drag');
    $('till').classList.remove('hot');
    light([]);
    if (cancel) { layHand(); select(-1); return; }
    if (up) {
      const back = hand.getBoundingClientRect().top;
      if (asking && asking.kind === 'turn' && G.g.left && e.clientY < back + 6) {
        const all = E.uses(G.g, id), bank = all.find((a) => a.do === 'bank'), lane = overSlot(e.clientX, e.clientY), acts = all.filter((a) => a.do !== 'bank');
        const there = acts.filter((a) => a.lane === lane && a.do !== 'flit');
        const a = overTill(e.clientX, e.clientY) ? bank : C[id].kind === 'coin' ? bank : there.length === 1 ? there[0] : acts.length === 1 ? acts[0] : null;
        if (a) { dragFrom = at; choose(a); return; }
        layHand();
        take(id);
        return;
      }
      layHand();
      select(-1);
      return;
    }
    layHand();
    if (P0 && P0.card === id && !slid) { closePanel(); return; }
    if (asking && asking.kind === 'turn') take(id);
    else if (!slid) { select(-1); showCard(id); } else select(-1);
  }
  hand.addEventListener('pointerup', (e) => release(e));
  hand.addEventListener('pointercancel', (e) => release(e, true));
  // a screen reader's press comes as a click without a pointer
  hand.addEventListener('click', (e) => { const el = e.target.closest('.pc'); if (el && e.detail === 0) take(+el.dataset.id); });
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || sheetOpen() || !on) return;
    if (e.key === 'Escape' && !panel.hidden && P0 && (P0.card !== undefined || P0.free !== undefined)) { closePanel(); return; }
    const free = !document.activeElement || document.activeElement === document.body || document.activeElement.closest('.hand');
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && shown.length && panel.hidden) {
      e.preventDefault();
      const i = shown.indexOf(selected), by = e.key === 'ArrowRight' ? 1 : -1;
      select(shown[i < 0 ? (by > 0 ? 0 : shown.length - 1) : (i + by + shown.length) % shown.length]);
      S.play('lift');
      $('say').textContent = cardWords(selected);
      document.activeElement?.blur();
    } else if ((e.key === 'Enter' || e.key === ' ') && free && !e.repeat) {
      if (!panel.hidden) { const b = panel.querySelector('.go:not(:disabled)'); if (b) { e.preventDefault(); b.click(); } } else if (selected >= 0) { e.preventDefault(); take(selected); }
    } else if (e.key === 'e' && asking && asking.kind === 'turn') $('bEnd').click();
    else if (e.key === 'b' && P0 && P0.card !== undefined) panel.querySelector('[data-bank]')?.click();
  });

  // ---------- the flow of a game ----------
  function buttons() {
    const mine = !!asking && asking.kind === 'turn';
    $('bEnd').disabled = !mine;
    $('bEnd').classList.toggle('call', mine && !G.g.left);
    $('hand').classList.toggle('may', mine && G.g.left > 0);
    $('bLog').disabled = !G || !G.log.length;
    $('bSound').setAttribute('aria-pressed', save.sound);
    $('bFast').setAttribute('aria-pressed', save.fast);
  }
  async function loop() {
    for (;;) {
      const g = G.g;
      if (g.phase === 'over') { finish(); return; }
      keep();
      const s = E.actor(g);
      let a;
      if (g.phase === 'start') {
        turnTo(s);
        paintMiddle();
        await calm();
        if (s === ME) { S.play('turn'); status('Your turn.'); } else status(`${tag(s)} ${G.level === 'elite' ? 'is thinking' : 'is up'}.`);
        await wait(s === ME ? 250 : 420);
        a = { do: 'start' };
      } else if (s !== ME) {
        if (!g.ask && staged) await unstage();
        await calm();
        await wait(g.ask ? 650 : g.phase === 'discard' ? 200 : 560);
        await calm();
        a = E.bot(g, skill());
      } else if (g.ask) {
        const pay = g.ask.step === 'pay';
        S.play('ask');
        const answer = ask(pay ? 'pay' : 'answer');
        if (pay) drawPay(); else drawAnswer();
        buttons();
        a = await answer;
      } else if (g.phase === 'discard') {
        const answer = ask('discard');
        drawDiscard();
        a = await answer;
      } else {
        if (staged) await unstage();
        if (!g.left && !E.moves(g, ME).length) { await wait(350); a = { do: 'end' }; } else {
          const answer = ask('turn');
          status(g.left ? `${g.left === 3 ? 'Your turn: play up to three cards.' : g.left === 1 ? 'One more card, if you like.' : 'Two more cards, if you like.'}` : 'Done. You can still move shared stalls.');
          buttons();
          a = await answer;
        }
      }
      buttons();
      await show(E.act(g, a));
      buttons();
    }
  }
  function table(o) {
    const n = o.bots + 1, others = [0, 1, 2, 3].filter((c) => c !== o.who);
    return { g: E.fresh({ humans: Array.from({ length: n }, (_, i) => i === ME), goal: o.goal, first: save.next % n }), who: [o.who, ...others].slice(0, n), level: o.level, log: [] };
  }
  function reset() {
    life++;
    asking = null;
    grab = null;
    dragFrom = null;
    staged = null;
    $('fly').replaceChildren();
    $('scene').innerHTML = '';
    $('scene').classList.remove('on');
    $('hand').replaceChildren();
    cards.clear();
    shown = [];
    selected = -1;
    closePanel();
    buildRivals();
    fullBefore = G.g.players.map((_, s) => fullSet(s));
    place();
    paintAll();
    turnTo(-1);
    buttons();
  }
  const levelId = () => E.LEVELS.indexOf(G.level) + 1;
  async function start() {
    G = table(save);
    on = true;
    reset();
    keep();
    GS.level(levelId());
    const g = G.g;
    note(`${Tag(g.first, 'begin', 'begins')}. ${g.goal} full lanes win.`);
    status(`First to ${g.goal} full lanes wins.`);
    S.play('shuffle');
    await wait(350);
    P(ME).hand.forEach((c) => addCard(c, true));
    layHand();
    const from = { ...spot($('deck')), w: 40 };
    const order5 = shown.slice();
    await Promise.all(Array.from({ length: E.DEAL * g.n }, async (_, i) => {
      const s = (g.first + i) % g.n, k = Math.floor(i / g.n);
      await wait(i * 60);
      S.play('deal');
      if (s !== ME) { await fly(A.BACK, from, seatSpot(s), { ms: 300 }); return; }
      await fly(A.card(order5[k]), from, handSpot(order5[k]), { ms: 380, flip: true });
      cards.get(order5[k])?.classList.remove('wait');
    }));
    await wait(250);
    loop();
  }
  function resume() {
    G = save.game;
    on = true;
    reset();
    syncHand();
    GS.level(levelId());
    loop();
  }
  /** A saved game is used only when every card is in it. */
  function sound(x) {
    try {
      const g = x.g;
      return E.LEVELS.includes(x.level) && g.n >= 2 && g.n <= 4 && g.players.length === g.n && g.phase !== 'over' && x.who.length === g.n && new Set(x.who).size === g.n && Array.isArray(x.log) && g.players[0].human
        && [...g.deck, ...g.discard, ...g.players.flatMap((p) => [...p.hand, ...E.assets(p)])].sort((a, b) => a - b).join() === C.map((_, i) => i).join();
    } catch { return false; }
  }
  async function finish() {
    const g = G.g, won = g.over === ME, me = P(ME), others = E.rivals(g, ME);
    const feats = [['Win the game', true], ['Take 15 moons in fees', me.fees >= 15], ['Leave every rival two lanes short', others.every((s) => g.goal - E.fullLanes(P(s)) >= 2)]];
    const stars = won ? feats.filter((f) => f[1]).length : 0, more = [];
    on = false;
    asking = null;
    await unstage();
    buttons();
    turnTo(-1);
    others.forEach((s) => mood(s, s === g.over ? 'glad' : 'hurt', 0));
    save.played++;
    if (won) { save.wins++; save.streak++; save.stars[levelId()] = Math.max(save.stars[levelId()] || 0, stars); GS.win(stars, { moves: g.round }); } else { save.streak = 0; GS.fail('lost'); }
    if (won && save.streak > 1) more.push(`${save.streak} wins in a row.`);
    if (G.level === 'adaptive') { save.skill = E.learn(save.skill, won, g.n); more.push(`Next game the bots play at ${near()}.`); }
    save.next = (save.next + 1) % 12;
    keep();
    const head = won ? 'You win!' : `${nameOf(g.over)} wins!`;
    status(head);
    if (won) { S.play('win'); lanterns(); LANES.forEach((_, l) => { if (E.isFull(me, l)) { const q = laneSpot(ME, l); burst(q.x, q.y, 30, { power: 320 }); } }); } else S.play('lose');
    await wait(won ? 1700 : 1200);
    await calm();
    const rank = g.players.map((_, s) => s).sort((a, b) => (b === g.over) - (a === g.over) || E.worth(g, b) - E.worth(g, a));
    const why = g.why === 'late' ? `After ${E.LAST_ROUND} rounds the market closes.` : `${g.goal} full lanes in ${g.round} round${g.round === 1 ? '' : 's'}.`;
    $('overCard').innerHTML = `
      <div class="headline"><div class="champ p${G.who[g.over]} glad">${A.face(G.who[g.over])}<svg class="crown" viewBox="0 0 24 24" aria-hidden="true">${CROWN}</svg></div>
      <h2 id="overTitle">${head}</h2>
      ${won ? `${starRow(stars, true)}<p class="feats">${feats.map(([f, ok]) => `<span class="${ok ? 'ok' : ''}">${f}</span>`).join('')}</p>` : ''}<p class="note">${[why, ...more].join(' ')}</p></div>
      <ol class="table">${rank.map((s) => `<li class="p${G.who[s]}${s === g.over ? ' first' : ''}">${A.face(G.who[s])}<b>${nameOf(s)}</b><span class="lanes">${LANES.map((_, l) => (P(s).lanes[l].length ? `<span class="cell some k${l}${E.isFull(P(s), l) ? ' full' : ''}">${A.emblemIcon(l)}</span>` : '')).join('')}</span><span class="got" title="Taken in fees">${amt(P(s).fees)}</span></li>`).join('')}</ol>
      <div class="row"><button class="plain" type="button" data-do="new">Change table</button><button class="go" type="button" data-do="again">Play again</button></div>`;
    open('overSheet');
    for (let i = 0; i < stars; i++) setTimeout(() => $('overSheet').open && S.play('star', i), 400 + i * 220);
  }
  $('overCard').addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do;
    if (!what) return;
    S.play('click');
    if (what === 'again') { $('overSheet').close(); start(); } else setup();
  });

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
  /** Everything a player has on the table. */
  function look(s) {
    S.play('click');
    const g = G.g, p = P(s), till = p.till.slice().sort((a, b) => C[b].value - C[a].value || a - b);
    const lanes = LANES.map((l, i) => ({ l, i, have: p.lanes[i].slice().sort(orderIn) })).filter((x) => x.have.length).sort((a, b) => E.isFull(p, b.i) - E.isFull(p, a.i) || b.have.length / b.l.size - a.have.length / a.l.size);
    $('lookCard').innerHTML = `<div class="whois p${G.who[s]}">${A.face(G.who[s])}<div><h2 id="lookTitle">${s === ME ? 'Your market' : nameOf(s)}</h2><p class="note">${E.fullLanes(p)} of ${g.goal} full lanes. ${p.hand.length} card${p.hand.length === 1 ? '' : 's'} in hand.</p></div></div>
      ${lanes.map(({ l, i, have }) => `<section class="lanebox k${i}${E.isFull(p, i) ? ' full' : ''}"><h3>${A.emblemIcon(i)}${l.name}<span>${E.isFull(p, i) ? 'Full' : `${have.length} of ${l.size}`}, fee ${amt(E.feeOf(g, p, i))}</span></h3><div class="bigs">${have.map((c) => A.card(c)).join('')}${p.lamps[i] >= 0 ? A.card(p.lamps[i]) : ''}${p.guard[i] >= 0 ? A.card(p.guard[i]) : ''}</div></section>`).join('') || '<p class="empty">No stalls yet.</p>'}
      <section class="lanebox till2"><h3>Till<span>${amt(E.tillOf(p))}</span></h3><div class="bigs small">${till.map((c) => A.mini(c)).join('') || '<p class="empty">Empty</p>'}</div></section>
      <div class="row sticky"><button type="button" class="go" data-close>Close</button></div>`;
    open('lookSheet');
  }
  /** One card, large, while it isn't your turn. */
  function showCard(id) {
    $('lookCard').innerHTML = `<div class="one">${A.card(id)}</div><h2 id="lookTitle" class="mid">${C[id].name}</h2><p class="note mid">${about(id)}</p><div class="row"><button type="button" class="go" data-close>Close</button></div>`;
    open('lookSheet');
  }
  $('discard').onclick = () => {
    if (!on || !G.g.discard.length) return;
    S.play('click');
    $('lookCard').innerHTML = `<h2 id="lookTitle" class="mid">Discard pile</h2><p class="note mid">The last cards, newest first. Rummage can take one of the first ${E.RUMMAGE}.</p><div class="bigs wrap">${G.g.discard.slice(-15).reverse().map((c) => A.card(c)).join('')}</div><div class="row sticky"><button type="button" class="go" data-close>Close</button></div>`;
    open('lookSheet');
  };
  $('dial').onclick = () => {
    S.play('click');
    const m = E.moon(G.g);
    $('lookCard').innerHTML = `<h2 id="lookTitle" class="mid">${PHASES[m]}, round ${G.g.round}</h2><div class="phases">${PHASES.map((n, i) => `<div class="${i === m ? 'now' : ''}">${A.moon(i)}<small>${n}</small></div>`).join('')}</div><p class="note mid">The moon grows by one step each round. Under the full moon, everybody draws one card more and the fee of every lane is ${E.FULL_FEE} higher.</p><div class="row"><button type="button" class="go" data-close>Close</button></div>`;
    open('lookSheet');
  };
  $('bLog').onclick = () => { S.play('click'); $('log').innerHTML = G.log.map((l) => `<li${l.turn ? ' class="t"' : ''}>${l.html}</li>`).join(''); open('logSheet'); };
  for (const id of ['lookSheet', 'logSheet', 'rulesSheet']) {
    $(id).addEventListener('click', (e) => { if (e.target === $(id) || e.target.closest('[data-close]')) $(id).close(); });
    $(id).addEventListener('close', () => {
      // with no game going on, closing a popup leads back to the result or the start
      if (!on && !sheetOpen()) { if ($('overCard').childElementCount) open('overSheet'); else setup(); }
      document.activeElement?.blur();
    });
  }

  // a new game
  /** The fixed level nearest to the adaptive one, in words. */
  function near() {
    const s = clamp(save.skill, 0, 3), i = Math.round(s), name = LEVEL_NAMES[E.LEVELS[i]];
    return Math.abs(s - i) < 0.2 ? name : s > i ? `${name} and a bit` : `just under ${name}`;
  }
  const pick = {};
  function setup() {
    for (const k of ['bots', 'level', 'goal', 'who']) pick[k] = save[k];
    const busy = going();
    $('newTitle').textContent = busy ? 'New game' : 'Moon Market';
    $('newNote').textContent = busy ? 'The game you are in will be lost.' : 'A card game about stalls, fees and nimble paws.';
    $('bBack').hidden = !busy;
    const first = (kind, f = () => true) => C.findIndex((c) => c.kind === kind && f(c));
    $('newFan').innerHTML = [first('stall', (c) => c.lane === 6), first('sneak'), first('wagon'), first('coin', (c) => c.value === 8), first('flit')].map((id, i) => `<div style="--k:${i - 2}">${A.card(id)}</div>`).join('');
    drawSetup();
    open('newSheet');
  }
  function drawSetup() {
    const button = (key, v, html, more = '') => `<button type="button" data-v="${v}" aria-pressed="${pick[key] === v}"${more}>${html}</button>`;
    const row = (opt, html) => { const box = document.querySelector(`[data-opt="${opt}"]`), i = [...box.children].indexOf(document.activeElement); box.innerHTML = html; if (i >= 0) box.children[i].focus(); };
    row('bots', [1, 2, 3].map((k) => button('bots', k, k)).join(''));
    row('level', E.LEVELS.map((l, i) => button('level', l, `${LEVEL_NAMES[l]}${starRow(save.stars[i + 1] || 0)}`)).join(''));
    row('goal', [[2, 'Quick', '2 full lanes'], [3, 'Normal', '3 full lanes']].map(([v, n, s]) => button('goal', v, `${n}<small>${s}</small>`)).join(''));
    row('who', A.NAMES.map((x, c) => button('who', c, A.face(c), ` class="p${c}" aria-label="${x}"`)).join(''));
    $('newHint').textContent = `${BLURB[pick.level]}${pick.level === 'adaptive' ? ` Now: ${near()}.` : ''}`;
    if (!on) { G = table(pick); reset(); status(''); }
  }
  for (const seg of document.querySelectorAll('.seg')) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button'), k = seg.dataset.opt;
      if (!b) return;
      pick[k] = k === 'level' ? b.dataset.v : +b.dataset.v;
      S.play('click');
      drawSetup();
    });
  }
  $('bPlay').onclick = () => { Object.assign(save, pick); $('newSheet').close(); document.activeElement?.blur(); $('overCard').innerHTML = ''; start(); };
  $('bBack').onclick = () => $('newSheet').close();
  $('bNew').onclick = () => { S.play('click'); setup(); };
  $('bRules').onclick = () => { S.play('click'); drawDeck(); open('rulesSheet'); };
  $('newSheet').addEventListener('click', (e) => { if (e.target === $('newSheet') && on) $('newSheet').close(); });
  for (const id of ['newSheet', 'overSheet']) $(id).addEventListener('cancel', (e) => { if (!on) e.preventDefault(); });

  const pic = (kind) => `<span class="pics">${A.mini(C.findIndex((c) => c.kind === kind))}</span>`;
  const RULES = [
    [pic('stall'), '<b>Be the first with three full lanes</b> (two in a quick game). Every lane has its own colour and needs two, three or four stalls.'],
    [`<span class="pics"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="11" height="15" rx="2.500"/><path d="M17 6.500l2.600.7a2 2 0 0 1 1.400 2.500l-2 8"/></svg></span>`, `<b>Your turn:</b> draw two cards, five if your hand is empty. Then play up to three, and keep no more than ${E.HAND}.`],
    [pic('coin'), '<b>Fill the till.</b> Coins go into your till, and any action card can go there too, for the number in its corner.'],
    [pic('rush'), '<b>Collect fees.</b> The more stalls in a lane, the higher its fee. Rivals pay from their till or with stalls, and nobody gives change.'],
    [pic('sneak'), '<b>Mind your stalls.</b> Sneak and Odd Swap take single stalls, but not from full lanes. Moonlight Flit takes a full lane as a whole.'],
    [pic('shoo'), '<b>Shoo!</b> chases off a card that is played against you. The other side may Shoo! back.'],
    [pic('wagon'), '<b>Shared stalls and wagons</b> fit in more than one lane. On your turn you can move them for free: tap the lane.'],
    [`<span class="pics">${A.moon(3)}</span>`, `<b>Watch the moon.</b> Every fourth round it is full: draw one card more, and the fee of every lane is ${E.FULL_FEE} higher.`],
    [`<span class="pics"><svg viewBox="-11 -11 22 22" fill="var(--star)" aria-hidden="true"><path d="${A.STAR}"/></svg></span>`, '<b>Three stars:</b> win, take 15 moons in fees, and leave every rival at least two lanes short.'],
  ];
  $('rules').innerHTML = RULES.map(([p, html]) => `<li>${p}<span>${html}</span></li>`).join('');
  function drawDeck() {
    if ($('deckview').childElementCount) return;
    const seen = new Map();
    C.forEach((c, i) => { const key = c.kind === 'stall' ? `s${c.lane}` : c.kind === 'coin' ? `c${c.value}` : c.kind; if (!seen.has(key)) seen.set(key, { id: i, n: 0 }); seen.get(key).n++; });
    $('deckview').innerHTML = [...seen.values()].map(({ id, n }) => `<figure>${A.card(id)}<figcaption>×${n}</figcaption></figure>`).join('');
  }

  $('bSound').onclick = () => { save.sound = !save.sound; S.set(save.sound); buttons(); store(); S.play('turn'); };
  $('bFast').onclick = () => { save.fast = !save.fast; buttons(); store(); S.play('click'); };
  S.set(save.sound);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));
  new ResizeObserver(place).observe($('app'));

  if (sound(save.game)) resume();
  else { save.game = null; setup(); }
})();
