/*
 * Corner Pocket: the picture on screen, the controls and the flow of a game. How balls move is in physics.js, the rules
 * in rules.js, the computer players in bot.js (run in a worker), the balls' look in balls.js and the table's in art.js.
 */
(function () {
  'use strict';
  const P = window.PoolPhysics, Rules = window.PoolRules, Bot = window.PoolBot, A = window.PoolArt, B = window.PoolBalls, S = window.PoolSound, GS = window.GS;
  const { R, HW, HH, DT, POCKETS } = P;
  const KEY = 'corner-pocket-v1', $ = (id) => document.getElementById(id);
  const stage = $('stage'), worldEl = $('world'), cloth = $('cloth');
  const calmEyes = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);
  const turnBy = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // an angle brought into -pi to pi
  const LEVELS = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard'], ['elite', 'Elite'], ['adaptive', 'Adaptive']];
  const BLURB = {
    easy: 'Easy bots miss a lot and leave you good shots.',
    medium: 'Medium bots make the simple shots and some hard ones.',
    hard: 'Hard bots plan one shot ahead and play safe when nothing is on.',
    elite: 'Elite bots use spin, banks and combinations. They can clear the table from the break.',
    adaptive: 'Adaptive bots follow how you play: sharper when you win, gentler when you lose.',
  };

  // ---------- saved progress ----------
  let save = { n: 2, game: 'eight', people: 1, level: 'medium', guide: 'long', cloth: 'green', sound: true, fast: false, skill: 0.8, stars: {}, played: 0, won: 0, next: 0, match: null };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* start fresh */ }
  if (![2, 3, 4].includes(save.n)) save.n = 2;
  if (!Rules.GAMES[save.game] || !Rules.GAMES[save.game].players.includes(save.n)) save.game = save.n === 3 ? 'cut' : 'eight';
  save.people = clamp(Math.round(save.people) || 1, 1, save.n);
  if (!LEVELS.some(([k]) => k === save.level)) save.level = 'medium';
  if (!A.CLOTHS[save.cloth]) save.cloth = 'green';
  if (!['long', 'short', 'off'].includes(save.guide)) save.guide = 'long';
  if (!(save.skill >= 0 && save.skill <= 3)) save.skill = 0.8;
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage is full or off */ } };

  // ---------- the picture ----------
  const painter = B.painter($('cBalls'));
  if (!painter) { $('nogl').hidden = false; return; }
  const icons = B.icons(80);
  const top2d = $('cTop').getContext('2d');
  /** W, H: the stage in CSS px; turned: it lies sideways on an upright phone; s, cx, cy: the table in CSS px. */
  const V = { W: 0, H: 0, turned: false, dpr: 1, s: 1, cx: 0, cy: 0, small: false };
  let stick = null, stickShade = null, dirty = true;
  function layout() {
    const vw = innerWidth, vh = innerHeight;
    if (!vw || !vh) return;
    V.turned = vh > vw * 1.02 && (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 || vw < 620);
    V.W = V.turned ? vh : vw; V.H = V.turned ? vw : vh;
    Object.assign(stage.style, { width: V.W + 'px', height: V.H + 'px', transform: V.turned ? `translateX(${vw}px) rotate(90deg)` : 'none' });
    V.small = V.H < 520 || V.W < 820;
    stage.classList.toggle('small', V.small);
    const hud = V.small ? 46 : 84, foot = V.small ? 8 : 22, col = V.small ? 54 : 88, right = A.TRAY.x + A.TRAY.w / 2 + 1.5, wide = A.OW + right;
    V.s = Math.min((V.W - col * 2 - (V.small ? 4 : 16)) / wide, (V.H - hud - foot) / (A.OH * 2));
    V.cx = V.W / 2 - ((right - A.OW) / 2) * V.s; V.cy = hud + (V.H - hud - foot) / 2;
    const px = { '--hud': hud, '--col': col, '--tl': V.cx - A.OW * V.s, '--tr': V.cx + right * V.s, '--tt': V.cy - A.OH * V.s, '--tb': V.cy + A.OH * V.s };
    for (const k in px) stage.style.setProperty(k, px[k] + 'px');
    V.dpr = Math.min(devicePixelRatio || 1, 2.5, Math.sqrt(4.2e6 / (V.W * V.H)));
    const w = Math.round(V.W * V.dpr), h = Math.round(V.H * V.dpr);
    for (const id of ['cBalls', 'cTop']) { $(id).width = w; $(id).height = h; }
    paintTable();
    stick = A.cue(V.s * V.dpr, false); stickShade = A.cue(V.s * V.dpr, true);
    dirty = true;
  }
  const view = () => ({ w: $('cBalls').width, h: $('cBalls').height, scale: V.s * V.dpr, x: V.cx * V.dpr, y: V.cy * V.dpr });
  function paintTable() { A.table($('cTable'), view(), save.cloth); dirty = true; }
  /** A pointer event's place on the stage, in CSS px, whichever way the stage lies. */
  const onStage = (e) => (V.turned ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
  const onTable = (e) => { const [x, y] = onStage(e); return [(x - V.cx) / V.s, (V.cy - y) / V.s]; };
  let layoutWait = 0;
  const relayout = () => { clearTimeout(layoutWait); layoutWait = setTimeout(layout, 60); };
  addEventListener('resize', relayout);
  addEventListener('orientationchange', relayout);
  $('cBalls').addEventListener('redraw', () => { dirty = true; });

  // ---------- the game ----------
  /** G: { s: rules state, w: the balls, seats: [{ face, human }], level, stats, tray: [ids], first }. */
  let G = null, on = false, life = 0;
  /** idle, rack, aim (a person), bot, strike, roll. */
  let phase = 'idle';
  const aim = { angle: 0, power: 0, side: 0, up: 0, pull: 0, show: 0 };
  let pace = 1; // how fast time runs: slow for the last ball, quick for fast bots
  const keep = () => {
    save.match = on ? { s: G.s, balls: G.w.balls.map((b) => [b.id, +b.x.toFixed(4), +b.y.toFixed(4), b.st === 0 ? 0 : 2]), seats: G.seats, level: G.level, stats: G.stats, tray: tray.map((b) => b.id) } : null;
    store();
  };
  const sheetOpen = () => !!document.querySelector('.sheet:not([hidden])');
  const stopped = () => sheetOpen() || document.hidden;
  // Everything that waits belongs to one game: when another starts, what the old one waited for never comes.
  const waits = new Set();
  const wait = (ms) => { const mine = life; return new Promise((done) => waits.add({ left: ms / 1000, go: () => { if (mine === life) done(); } })); };
  function runWaits(dt) { for (const w of [...waits]) { w.left -= dt; if (w.left <= 0) { waits.delete(w); w.go(); } } }

  const seat = () => G.s.turn, human = (k = seat()) => G.seats[k].human;
  const people = () => G.seats.filter((p) => p.human).length, solo = () => people() === 1;
  const nameOf = (k) => A.PEOPLE[G.seats[k].face].name === 'You' && !solo() ? 'Player 1' : A.PEOPLE[G.seats[k].face].name;
  const isYou = (k) => G.seats[k].human && solo();
  const cue = () => P.get(G.w, 0);
  const listed = (names) => (names.length < 2 ? names.join('') : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]);
  function botSkill() {
    if (G.level !== 'adaptive') return Bot.LEVELS.indexOf(G.level);
    // it follows the player from game to game, and gives a little or takes a little while one side runs away
    const ids = P.onTable(G.w), me = G.seats.findIndex((p) => p.human);
    let lead = 0;
    if (me >= 0 && G.s.game === 'eight' && G.s.groups[0]) lead = Rules.left(G.s, (me + 1) % G.s.n, ids).length - Rules.left(G.s, me, ids).length;
    return clamp(save.skill + clamp(lead * 0.12, -0.5, 0.5), 0, 3);
  }

  // ---------- words ----------
  let bannerOff = 0;
  function banner(title, text = '', kind = '') {
    const b = $('banner');
    b.innerHTML = `<b></b>${text ? '<span></span>' : ''}`;
    b.firstChild.textContent = title;
    if (text) b.lastChild.textContent = text;
    b.className = `banner on ${kind}`;
    clearTimeout(bannerOff);
    bannerOff = setTimeout(() => b.classList.remove('on'), text ? 2600 : 1700);
  }
  const ballRow = (ids, gone = []) => ids.map((i) => (gone.includes(i) ? '<i></i>' : `<img src="${icons[i]}" alt="${i}">`)).join('');
  function drawSeats() {
    const { s } = G, ids = P.onTable(G.w), blocks = [];
    const teams = s.game === 'eight' ? [0, 1].map((t) => G.seats.map((_, k) => k).filter((k) => k % 2 === t)) : G.seats.map((_, k) => [k]);
    teams.forEach((ks, t) => {
      const now = !s.over && ks.includes(s.turn), lead = now ? s.turn : ks[0];
      let balls = '';
      if (s.game === 'eight') {
        const g = s.groups[t];
        if (!g) balls = `<small>${s.broken ? 'Open table' : 'To be decided'}</small>`;
        else {
          const all = g === 'solid' ? [1, 2, 3, 4, 5, 6, 7] : [9, 10, 11, 12, 13, 14, 15], left = all.filter((i) => ids.includes(i));
          balls = `<div class="rowballs">${left.length ? ballRow(left) : ballRow([8])}</div>`;
        }
      } else if (s.game === 'cut') {
        const own = [1, 2, 3, 4, 5].map((i) => i + lead * 5);
        balls = `<div class="rowballs">${ballRow(own, own.filter((i) => !ids.includes(i)))}</div>`;
      } else balls = `<small class="${G.seats[lead].human ? '' : 'lv'}">${G.seats[lead].human ? 'Person' : levelName()}</small>`;
      const name = ks.length > 1 ? ks.map(nameOf).join(' & ') : nameOf(lead);
      blocks.push(`<div class="seat${now ? ' on' : ''}${s.out[lead] ? ' out' : ''}"><div class="faces">${ks.map((k) => `<span class="${now && k === s.turn && ks.length > 1 ? 'now' : ''}">${A.face(G.seats[k].face)}</span>`).join('')}</div><div class="who"><b>${name}</b>${balls}</div></div>`);
    });
    const half = blocks.length === 3 ? 1 : blocks.length / 2;
    $('sideL').innerHTML = blocks.slice(0, half).join('');
    $('sideR').innerHTML = blocks.slice(half).join('');
    $('shared').hidden = s.game !== 'nine' || (V.small && blocks.length > 3);
    if (s.game === 'nine') $('shared').innerHTML = ballRow(ids);
  }
  const levelName = () => LEVELS.find(([k]) => k === G.level)[1];
  function drawStatus() {
    const k = seat(), busy = phase === 'strike' || phase === 'roll';
    let t = '';
    if (!on) t = '';
    else if (!human()) t = busy ? `${nameOf(k)} shoots` : `${nameOf(k)} is aiming`;
    else if (busy) t = ' ';
    else if (!G.s.broken) t = isYou(k) ? 'Your break' : `${nameOf(k)} breaks`;
    else if (G.s.hand) t = 'Ball in hand: drag the cue ball';
    else t = isYou(k) ? 'Your turn' : `${nameOf(k)}'s turn`;
    $('status').textContent = t;
    const mine = phase === 'aim' && human();
    for (const id of ['power', 'tune']) $(id).classList.toggle('off', !mine);
    cloth.classList.toggle('aim', mine);
    $('spinDot').style.left = 50 + aim.side * 33 + '%'; $('spinDot').style.top = 50 - aim.up * 33 + '%';
    if (!mine) $('spinPop').hidden = true;
  }

  // ---------- the tray ----------
  // Potted balls roll down a channel beside the table and knock against the ones already there.
  let tray = [];
  const SLOT = (i) => A.TRAY.bottom - R - 0.2 - i * P.D;
  function toTray(id, still) {
    const i = tray.length;
    tray.push({ id, x: A.TRAY.x, y: -(still ? SLOT(i) : A.TRAY.top + R), z: 0, v: still ? 0 : 30, m: B.anyWay(), late: still ? 0 : 0.75, rest: !!still, wx: 0, wy: 0, wz: 0, clip: still ? null : { x: A.TRAY.x, y: -(A.TRAY.top + R * 4), r: R * 4 }, clipTo: -(A.TRAY.top + R * 3.4) });
  }
  function rollTray(dt) {
    let busy = false;
    tray.forEach((b, i) => {
      if (b.rest) return;
      busy = true;
      if (b.late > 0) { b.late -= dt; return; }
      const floor = -(i && !tray[i - 1].rest && tray[i - 1].late <= 0 ? Math.min(SLOT(i), -(tray[i - 1].y) - P.D) : SLOT(i));
      b.v += 210 * dt;
      b.y -= b.v * dt;
      if (b.y < b.clipTo) b.clip = null; // out of the pipe
      if (b.y <= floor) {
        b.y = floor;
        if (b.v > 14) S.play('tray', b.v);
        b.v = b.v > 14 ? -b.v * 0.24 : 0;
        if (!b.v && Math.abs(b.y + SLOT(i)) < 0.05) { b.rest = true; b.wx = b.wy = 0; }
      }
      b.wx = b.v / R; // rolls towards the bottom
      if (!b.rest) spinOn(b, dt);
    });
    return busy;
  }
  function spinOn(b, dt) {
    const r = B.spinOf(1, 0, 0, b.wx * dt), m = b.m, o = new Array(9);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = r[i * 3] * m[j] + r[i * 3 + 1] * m[3 + j] + r[i * 3 + 2] * m[6 + j];
    b.m = o;
  }

  // ---------- sparks ----------
  let bits = [], rings = [], shake = 0;
  function puff(x, y, dir, n, col, speed) {
    if (calmEyes.matches) return;
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - 0.5) * 2.4, v = speed * (0.2 + Math.random());
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.25 + Math.random() * 0.8, t: 0, life: 0.35 + Math.random() * 0.5, col });
    }
  }
  function confetti() {
    if (calmEyes.matches) return;
    for (let i = 0; i < 130; i++) bits.push({ x: (Math.random() - 0.5) * 200, y: 62 + Math.random() * 60, vx: (Math.random() - 0.5) * 24, vy: -30 - Math.random() * 34, r: 0.7 + Math.random() * 0.9, t: 0, life: 2.6 + Math.random() * 1.6, col: ['#e9b552', '#fff3d0', '#e8452c', '#2f9fd8', '#37b777'][i % 5], flat: Math.random() * 6 });
  }
  function moveBits(dt) {
    for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.flat) { b.vx *= 1 - 3.5 * dt; b.vy *= 1 - 3.5 * dt; } }
    bits = bits.filter((b) => b.t < b.life);
    for (const r of rings) r.t += dt;
    rings = rings.filter((r) => r.t < r.life);
    shake = Math.max(0, shake - dt * 5);
  }

  // ---------- the close-up of the last ball ----------
  let star = null, zoom = 0; // { t0, t1, x, y }: when and where the deciding ball drops
  function foresee(shot) {
    const w = P.clone(G.w), before = P.onTable(w), s = Rules.copy(G.s);
    w.events = [];
    P.strike(w, shot);
    let at = null;
    while (P.step(w) && w.t < 25) {
      for (const e of w.events) if (e.k === 'pot' && e.a) at = { t: w.t, p: e.p, a: e.a };
      w.events.length = 0;
    }
    for (const b of w.balls) if (b.st === 1) b.st = 2;
    Rules.judge(s, w.log, before);
    if (s.over && at && at.t > 0.5 && !calmEyes.matches) star = { t0: at.t - 0.6, t1: at.t + 0.28, x: POCKETS[at.p].x, y: POCKETS[at.p].y };
  }
  function camera(dt) {
    const near = star && phase === 'roll' && G.w.t > star.t0 && G.w.t < star.t1 + 0.5;
    const want = near ? 1 : 0;
    zoom += (want - zoom) * Math.min(1, dt * (want ? 5 : 3.2));
    if (zoom < 0.002) zoom = 0;
    pace = star && phase === 'roll' && G.w.t > star.t0 && G.w.t < star.t1 ? 0.24 : G && on && !human() && save.fast ? 2.1 : 1;
    const k = 1 + zoom * 0.5, j = shake && !calmEyes.matches ? shake * shake * 3.4 : 0;
    if (!zoom && !j) { if (worldEl.style.transform) worldEl.style.transform = ''; return; }
    if (star) worldEl.style.transformOrigin = `${V.cx + star.x * V.s * 0.82}px ${V.cy - star.y * V.s * 0.82}px`;
    worldEl.style.transform = `translate(${(Math.random() - 0.5) * j}px, ${(Math.random() - 0.5) * j}px) scale(${k})`;
  }

  // ---------- time ----------
  let driven = false; // a test moves time along by itself
  let acc = 0, prev = 0, strikeT = 0, strikeShot = null, rackT = 1, fade = 0, idleFrames = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!driven) tick(now);
  }
  function tick(now) {
    const real = clamp((now - prev) / 1000 || 0, 0, 0.05);
    prev = now;
    if (stopped()) { S.roll(0); if (zoom && phase === 'idle') camera(real); if (dirty) draw(); return; }
    runWaits(real * (on && !human() && save.fast ? 2 : 1));
    camera(real);
    const dt = real * pace;
    let busy = zoom > 0 || shake > 0 || bits.length > 0 || rings.length > 0;
    if (rackT < 1) { rackT = Math.min(1, rackT + real / 0.9); busy = true; }
    if (swing) { swing(real); busy = true; }
    if (phase === 'strike') { stroke(dt); busy = true; }
    if (phase === 'roll') { roll(dt); busy = true; }
    if (fade > 0) { fade = Math.max(0, fade - real * 3.2); busy = true; }
    if (phase === 'aim' && aim.show < 1) { aim.show = Math.min(1, aim.show + real * 5); busy = true; }
    if (G && G.w.balls.some((b) => b.st === 0 && b.wz) && phase !== 'roll') { P.step(G.w, real); busy = true; }
    if (rollTray(real)) busy = true;
    moveBits(real);
    if (busy) idleFrames = 0;
    if (dirty || busy || idleFrames++ < 2) draw();
  }
  /** The cue comes forward: quicker and quicker until it meets the ball. */
  function stroke(dt) {
    strikeT += dt;
    const p = strikeShot.power, len = 0.15 - 0.06 * p, k = Math.min(1, strikeT / len);
    aim.pull = mix(strikeShot.pull, -R * 0.15, k * k);
    if (k < 1) return;
    const c = cue(), shot = strikeShot;
    P.strike(G.w, shot);
    G.w.events = [];
    S.play('cue', p);
    if (navigator.vibrate && human() && matchMedia('(pointer: coarse)').matches) navigator.vibrate(Math.round(6 + 16 * p));
    puff(c.x - Math.cos(shot.angle) * R, c.y - Math.sin(shot.angle) * R, shot.angle + Math.PI, Math.round(5 + 12 * p), '#9fd0ee', 26 + 50 * p);
    phase = 'roll'; acc = 0; fade = 1;
  }
  function roll(dt) {
    acc += dt;
    let alive = true;
    while (acc >= DT && alive) { acc -= DT; alive = P.step(G.w); heard(); }
    let v = 0;
    for (const b of G.w.balls) if (b.st === 0) v += Math.hypot(b.vx, b.vy);
    S.roll(alive ? v : 0);
    if (alive) return;
    G.w.events = null;
    phase = 'idle';
    settle();
  }
  function heard() {
    for (const e of G.w.events) {
      if (e.k === 'ball') { S.play('ball', e.v, e.x / HW); if (e.v > 520) shake = Math.max(shake, Math.min(1, e.v / 850)); }
      else if (e.k === 'rail') { S.play('rail', e.v, e.x / HW); if (e.v > 330) puff(e.x, e.y, Math.atan2(e.ny, e.nx), 3, 'rgba(255,255,255,.5)', 20); }
      else {
        S.play('pocket', e.v, e.x / HW);
        const p = POCKETS[e.p];
        rings.push({ x: p.x, y: p.y, r0: p.r, r1: p.r + 8, t: 0, life: 0.55, col: e.a ? '255,222,150' : '255,120,100' });
        if (e.a) toTray(e.a);
      }
    }
    G.w.events.length = 0;
  }

  // ---------- drawing ----------
  let guideFor = '', guide = null;
  function seeGuide() {
    const c = cue(), key = [aim.angle, aim.side, aim.up, c.x, c.y].join();
    if (key !== guideFor) { guideFor = key; guide = P.firstHit(G.w, { angle: aim.angle, power: 0.5, side: aim.side, up: aim.up }, 420); }
    return guide;
  }
  function draw() {
    dirty = false;
    if (!V.W) return;
    const vw = view(), c = A.CLOTHS[save.cloth].c, on0 = [], falling = [];
    if (G) for (const b of G.w.balls) {
      if (b.st === 2) continue;
      if (!b.m) b.m = B.anyWay();
      const o = { id: b.id, x: b.x, y: b.y, z: b.z, m: b.m, wx: b.wx * pace, wy: b.wy * pace, wz: b.wz * pace, clip: null };
      if (phase === 'roll' && b.st === 0) { o.x += b.vx * acc; o.y += b.vy * acc; }
      if (b.st === 1) { const p = POCKETS[b.pk]; o.clip = { x: p.x, y: p.y, r: p.r + P.D * Math.max(0, 1 + b.z / (R * 1.1)) }; falling.push(o); } else on0.push(o);
      if (rackT < 1 && b.id) { const k = ease(clamp(rackT * 1.7, 0, 1)); o.x += (1 - k) * 30; }
      if (lift && b.id === 0) o.z = 1.6;
    }
    painter.draw(vw, [
      { balls: [...falling, ...on0], cloth: c },
      { balls: tray.filter((b) => b.late <= 0), cloth: [0.03, 0.014, 0.008], flat: true, dim: 0.8 },
    ]);

    const x = top2d, s = vw.scale;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, vw.w, vw.h);
    const X = (v) => vw.x + v * s, Y = (v) => vw.y - v * s;
    for (const r of rings) {
      const k = r.t / r.life;
      x.strokeStyle = `rgba(${r.col},${(1 - k) * 0.8})`; x.lineWidth = (1 - k) * 1.1 * s;
      x.beginPath(); x.arc(X(r.x), Y(r.y), mix(r.r0, r.r1, 1 - (1 - k) ** 2) * s, 0, 7); x.stroke();
    }
    if (rackT < 1 && G) drawRack(x, X, Y, s);
    if (G && (phase === 'aim' || phase === 'bot' || phase === 'strike' || fade > 0)) {
      const b = cue();
      if (phase === 'aim' && human()) drawHelp(x, X, Y, s);
      if (phase === 'aim' || (phase === 'bot' && aim.show > 0)) drawGuide(x, X, Y, s);
      if (b.st === 0 || fade > 0) drawCue(x, X, Y, s);
    }
    for (const b of bits) {
      const k = 1 - b.t / b.life;
      x.globalAlpha = b.flat ? Math.min(1, k * 3) : k * 0.55;
      x.fillStyle = b.col;
      if (b.flat) { x.save(); x.translate(X(b.x), Y(b.y)); x.rotate(b.flat + b.t * 4); x.scale(1, Math.cos(b.t * 7 + b.flat)); x.fillRect(-b.r * s, -b.r * 0.55 * s, b.r * 2 * s, b.r * 1.1 * s); x.restore(); }
      else { x.beginPath(); x.arc(X(b.x), Y(b.y), b.r * (1.5 - k * 0.7) * s, 0, 7); x.fill(); }
    }
    x.globalAlpha = 1;
  }
  /** The wooden triangle that brings the balls in, then slides away. */
  function drawRack(x, X, Y, s) {
    const k = ease(clamp(rackT * 1.7, 0, 1)), off = ease(clamp((rackT - 0.62) / 0.38, 0, 1));
    const nine = G.s.game === 'nine', gap = (P.D * Math.sqrt(3)) / 2, dx = (1 - k) * 30 + off * 10;
    const pts = nine ? [[-7.4, 0], [gap * 2, 2 * R + 7.4], [gap * 4 + 7.4, 0], [gap * 2, -2 * R - 7.4]] : [[-8.2, 0], [gap * 4 + 4.4, 4 * R + 7.4], [gap * 4 + 4.4, -4 * R - 7.4]];
    x.save();
    x.globalAlpha = 1 - off;
    x.beginPath();
    pts.forEach(([a, b], i) => (i ? x.lineTo(X(P.FOOT + a + dx), Y(b)) : x.moveTo(X(P.FOOT + a + dx), Y(b))));
    x.closePath();
    x.lineJoin = 'round';
    x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 1.6 * s; x.shadowOffsetY = 0.7 * s;
    x.strokeStyle = '#4a240f'; x.lineWidth = 2.5 * s; x.stroke();
    x.shadowColor = 'transparent';
    x.strokeStyle = '#9a5a2c'; x.lineWidth = 1.7 * s; x.stroke();
    x.strokeStyle = 'rgba(255,214,160,.5)'; x.lineWidth = 0.4 * s; x.stroke();
    x.restore();
  }
  let pulse = 0;
  /** Which balls to hit first, and the hand on a cue ball that may be moved. */
  function drawHelp(x, X, Y, s) {
    const t = performance.now() / 1000, age = t - pulse, ids = P.onTable(G.w), first = Rules.legal(G.s, ids);
    if (G.s.broken && first.length < ids.length && (age < 1.7 || first.length === 1)) {
      const a = first.length === 1 ? 0.5 + 0.25 * Math.sin(t * 4) : Math.sin(Math.min(1, age / 1.7) * Math.PI) * 0.85;
      x.strokeStyle = `rgba(255,236,190,${a})`; x.lineWidth = 0.42 * s;
      for (const id of first) { const b = P.get(G.w, id); x.beginPath(); x.arc(X(b.x), Y(b.y), (R + 0.9 + 0.35 * Math.sin(t * 4)) * s, 0, 7); x.stroke(); }
      dirty = true;
    }
    if (G.s.hand) {
      const b = cue(), ok = !lift || lift.ok;
      if (G.s.hand === 'head' && lift) { x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(X(-HW), Y(HH), (P.HEAD + HW) * s, HH * 2 * s); }
      x.save();
      x.translate(X(b.x), Y(b.y));
      const d = (R + 2 + 0.3 * Math.sin(t * 4)) * s;
      x.strokeStyle = x.fillStyle = ok ? 'rgba(255,255,255,.85)' : 'rgba(255,110,90,.95)';
      for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 2); x.beginPath(); x.moveTo(d + 1.5 * s, 0); x.lineTo(d, -1.1 * s); x.lineTo(d, 1.1 * s); x.closePath(); x.fill(); }
      if (!ok) { x.lineWidth = 0.5 * s; x.beginPath(); x.arc(0, 0, (R + 0.6) * s, 0, 7); x.stroke(); }
      x.restore();
      dirty = true;
    }
  }
  /** How far one can go from (x, y) towards (dx, dy) before the cushions, at most `max`. */
  const room = (x, y, [dx, dy], max) => Math.max(0, Math.min(max, dx ? (HW - x * Math.sign(dx)) / Math.abs(dx) : max, dy ? (HH - y * Math.sign(dy)) / Math.abs(dy) : max));
  function drawGuide(x, X, Y, s) {
    if (lift) return;
    const g = seeGuide(), first = Rules.legal(G.s, P.onTable(G.w)), good = g.ball === null || first.includes(g.ball), mode = human() ? save.guide : 'short';
    const line = (pts, w, col) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X(a), Y(b)) : x.moveTo(X(a), Y(b)))); x.strokeStyle = col; x.lineWidth = w * s; x.stroke(); };
    x.save();
    x.globalAlpha = aim.show;
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 0.5 * s; x.shadowOffsetY = 0.14 * s;
    const dx = Math.cos(aim.angle), dy = Math.sin(aim.angle);
    let pts = g.path.slice(0, mode === 'long' ? 3 : 2);
    const from = [pts[0][0] + dx * (R + 0.6), pts[0][1] + dy * (R + 0.6)], to = pts[pts.length - 1], last = pts[pts.length - 2], l = Math.hypot(to[0] - last[0], to[1] - last[1]) || 1;
    // a line that only goes part of the way after a cushion fades out
    const ends = g.ball !== null && g.path.length === pts.length, stop = ends ? Math.max(0, l - R) : pts.length > 2 ? Math.min(l, 60) : l;
    pts = [from, ...pts.slice(1, -1), [last[0] + ((to[0] - last[0]) / l) * stop, last[1] + ((to[1] - last[1]) / l) * stop]];
    if (pts.length > 2 || l > 2 * R) line(pts, 0.3, 'rgba(255,255,255,.85)');
    if (ends || pts.length === 2) {
      const at = ends ? [g.x, g.y] : to;
      x.beginPath(); x.arc(X(at[0]), Y(at[1]), (R - 0.15) * s, 0, 7);
      x.strokeStyle = good ? 'rgba(255,255,255,.9)' : 'rgba(255,96,78,.95)'; x.lineWidth = 0.32 * s; x.stroke();
      if (ends && !good) { const q = R * 0.42; line([[at[0] - q, at[1] - q], [at[0] + q, at[1] + q]], 0.4, 'rgba(255,96,78,.95)'); line([[at[0] - q, at[1] + q], [at[0] + q, at[1] - q]], 0.4, 'rgba(255,96,78,.95)'); }
      if (ends && good && mode !== 'off') {
        const b = P.get(G.w, g.ball), L = mode === 'long' ? 46 : 15, q = R + 0.4, a = room(b.x, b.y, g.o, q + 5 + L * Math.min(1, g.full)) - q;
        if (a > 0) line([[b.x + g.o[0] * q, b.y + g.o[1] * q], [b.x + g.o[0] * (q + a), b.y + g.o[1] * (q + a)]], 0.34, 'rgba(255,232,170,.95)');
        const side = Math.sqrt(Math.max(0, 1 - Math.min(1, g.full) ** 2)), e = room(at[0], at[1], g.c, q + L * 0.62 * side) - q;
        if (e > 1.5) line([[at[0] + g.c[0] * q, at[1] + g.c[1] * q], [at[0] + g.c[0] * (q + e), at[1] + g.c[1] * (q + e)]], 0.26, 'rgba(255,255,255,.6)');
      }
    }
    x.restore();
  }
  function drawCue(x, X, Y, s) {
    const b = phase === 'roll' || phase === 'idle' ? strikeShot.from : cue(), a = phase === 'aim' || phase === 'bot' ? aim.angle : strikeShot.angle;
    if (lift) return;
    const gap = R + 1.1 + aim.pull, dx = Math.cos(a), dy = Math.sin(a), off = aim.side * 0.48 * R * 0.75;
    const tx = X(b.x - dx * gap + dy * off), ty = Y(b.y - dy * gap - dx * off);
    x.save();
    x.globalAlpha = phase === 'roll' || phase === 'idle' ? fade : Math.min(1, aim.show * 1.4);
    const put = (img, ox, oy, lean) => { x.save(); x.translate(tx + ox * s, ty + oy * s); x.rotate(-a + lean); x.drawImage(img, -(A.PAD + A.CUE) * s, -A.TALL * s); x.restore(); };
    put(stickShade, 0.5, 1.5, dx > 0 ? -0.018 : 0.018);
    put(stick, 0, 0, 0);
    x.restore();
  }

  // ---------- a turn ----------
  let swing = null, lift = null;
  /** Aim at the nearest ball that may be hit, so a turn never starts pointing at nothing. */
  function lookAhead() {
    const c = cue(), first = Rules.legal(G.s, P.onTable(G.w));
    let best = null, near = Infinity;
    for (const id of first) {
      const b = P.get(G.w, id), d = Math.hypot(b.x - c.x, b.y - c.y), seen = P.firstHit(G.w, { angle: Math.atan2(b.y - c.y, b.x - c.x), power: 0.5 }, 260).ball === id;
      if (d + (seen ? 0 : 500) < near) { near = d + (seen ? 0 : 500); best = b; }
    }
    return best ? Math.atan2(best.y - c.y, best.x - c.x) : 0;
  }
  function nextTurn(first) {
    const c = cue();
    if (c.st || G.s.hand === 'head') {
      // the cue ball comes back: on the head string, or the nearest free place
      Object.assign(c, P.ball(0, 0, 0), { m: B.FACE });
      const free = []; for (let i = 0; i <= 40; i++) free.push([P.HEAD, (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 2.2]);
      const at = free.find(([a, b]) => P.free(G.w, a, b, 0, G.s.hand || 'any')) || [P.HEAD, 0];
      c.x = at[0]; c.y = at[1];
    }
    Object.assign(aim, { power: 0, pull: 0, side: 0, up: 0, show: 0 });
    star = null;
    setPower(0);
    keep();
    if (human()) {
      phase = 'aim';
      aim.angle = settledAim = lookAhead();
      pulse = performance.now() / 1000;
      if (!first && (!solo() || lastSeat !== seat())) S.play('turn');
    } else {
      phase = 'bot';
      botTurn();
    }
    lastSeat = seat();
    drawSeats(); drawStatus();
    dirty = true;
  }
  let lastSeat = -1;

  // the bots think in a worker; without one they think here, between two frames
  let worker = null, asked = 0;
  const answers = new Map();
  try {
    worker = new Worker('bot.js');
    worker.onmessage = (e) => { const go = answers.get(e.data.id); answers.delete(e.data.id); if (go) go(e.data.shot); };
    worker.onerror = () => { worker = null; for (const [, go] of answers) go(null); answers.clear(); };
  } catch { worker = null; }
  async function ask() {
    const state = Rules.copy(G.s), w = P.clone(G.w), skill = botSkill();
    let shot = null;
    if (worker) shot = await new Promise((done) => { answers.set(++asked, done); worker.postMessage({ id: asked, state, balls: w.balls, skill }); });
    return shot || Bot.think(state, w, skill);
  }
  /** Move something smoothly over `time` seconds. */
  const glide = (time, fn) => { const mine = life; return new Promise((done) => { let t = 0; swing = (dt) => { t = Math.min(1, t + (dt * (save.fast ? 2 : 1)) / time); fn(t); if (t >= 1) { swing = null; if (mine === life) done(); } }; }); };
  async function botTurn() {
    const mine = life, [shot] = await Promise.all([ask(), wait(G.s.broken ? 450 : 900)]);
    if (mine !== life) return;
    const c = cue();
    if (shot.place) {
      const x = c.x, y = c.y;
      lift = { ok: true };
      await glide(0.55, (t) => { c.x = mix(x, shot.place.x, ease(t)); c.y = mix(y, shot.place.y, ease(t)); });
      lift = null;
      await wait(150);
    }
    aim.side = shot.side; aim.up = shot.up;
    // the eye goes to the ball first, then the cue settles on the line
    const from = lookAhead() + (Math.random() - 0.5) * 0.25, turn = turnBy(shot.angle - from);
    aim.angle = from;
    await glide(0.3, (t) => { aim.show = t; });
    await glide(0.45 + Math.min(0.6, Math.abs(turn) * 0.5), (t) => { aim.angle = from + turn * (ease(t) + 0.035 * Math.sin(t * Math.PI * 2) * (1 - t)); });
    aim.angle = shot.angle;
    await wait(120 + Math.random() * 200);
    const pull = reach(shot.power);
    for (let i = Math.random() < 0.5 ? 1 : 2; i > 0; i--) await glide(0.42, (t) => { aim.pull = Math.sin(t * Math.PI) * pull * 0.45; });
    await glide(0.35 + 0.3 * shot.power, (t) => { aim.pull = pull * ease(t); setPower(shot.power * ease(t)); });
    await wait(90);
    shoot(shot);
  }
  const reach = (power) => 1.5 + 27 * power;
  function shoot({ angle, power, side, up }) {
    strikeShot = { angle, power, side, up, pull: aim.pull, from: { x: cue().x, y: cue().y } };
    G.before = P.onTable(G.w);
    phase = 'strike'; strikeT = 0; lift = null;
    foresee(strikeShot);
    drawStatus();
  }
  function settle() {
    const k = seat(), st = G.stats[k], r = Rules.judge(G.s, G.w.log, G.before), was = nameOf(k), you = isYou(k);
    for (const id of r.spot) { P.spot(G.w, id); P.get(G.w, id).m = B.anyWay(); tray = tray.filter((b) => b.id !== id); tray.forEach((b) => { b.rest = false; }); }
    st.shots++;
    if (r.foul) st.fouls++;
    if (r.got.length && !r.foul) { st.pots++; st.balls += r.got.length; st.run += r.got.length; st.best = Math.max(st.best, st.run); }
    if (!r.again) st.run = 0;
    setPower(0);
    if (G.s.over) { finish(r); return; }
    const then = nameOf(seat()), thenYou = isYou(seat());
    if (r.knocked.length) banner(`${listed(r.knocked.map(nameOf))} ${r.knocked.length > 1 || isYou(r.knocked[0]) ? 'are' : 'is'} out`, 'No balls left on the table');
    else if (r.foul) { S.play('foul'); banner(Rules.FOULS[r.foul], thenYou ? 'You have the ball in hand' : `${then} has the ball in hand`, 'bad'); }
    else if (r.assigned) { S.play('good', 2); banner(`${you ? 'You have' : was + ' has'} the ${r.assigned === 'solid' ? 'solids' : 'stripes'}`, r.assigned === 'solid' ? 'Balls 1 to 7, then the 8' : 'Balls 9 to 15, then the 8', 'good'); }
    else if (r.breaking && r.spot.includes(8)) banner('The 8 ball comes back');
    else if (r.got.length > 1) { S.play('good', r.got.length); banner(['', '', 'Two in one shot', 'Three in one shot', 'Four in one shot'][Math.min(4, r.got.length)], '', 'good'); }
    else if (r.again && st.run >= 3 && human(k)) { S.play('good', 3); banner(`${st.run} in a row`, '', 'good'); }
    else if (r.again) S.play('good', 1);
    else if (human() && !solo()) banner(`${then} to play`);
    nextTurn();
  }

  // ---------- the end ----------
  const WHY = {
    eight: 'The 8 ball went in last, as it should.', 'eight-early': 'The 8 ball went in too early.', 'eight-scratch': 'The cue ball followed the 8 ball in.',
    nine: 'The 9 ball is down.', 'nine-break': 'The 9 ball went in on the break!', cut: 'The last player with a ball on the table.',
  };
  async function finish() {
    const { s } = G, won = G.seats.map((_, k) => k).filter((k) => Rules.team(s, k) === s.over.team), me = G.seats.findIndex((p) => p.human);
    on = false;
    $('banner').classList.remove('on');
    drawSeats(); drawStatus();
    const happy = won.some((k) => human(k));
    save.played++;
    let stars = 0;
    if (solo()) {
      const st = G.stats[me];
      if (happy) {
        save.won++;
        stars = 1 + (st.fouls <= 1 ? 1 : 0) + (st.pots * 2 >= st.shots ? 1 : 0);
        save.stars[levelId()] = Math.max(save.stars[levelId()] || 0, stars); // bot levels count from 1, like the levels of other games
        GS.win(stars, { moves: st.shots });
      } else GS.fail('lost');
      if (G.level === 'adaptive') save.skill = clamp(save.skill + (happy ? 0.2 + 0.1 * stars : -0.35), 0, 3);
    }
    save.match = null;
    store();
    S.play(happy ? 'win' : 'lose');
    if (happy) confetti();
    await wait(1500);
    const title = solo() ? (happy ? (won.length > 1 ? 'Your team wins' : 'You win') : `${listed(won.map(nameOf))} win${won.length > 1 ? '' : 's'}`) : `${listed(won.map(nameOf))} win${won.length > 1 ? '' : 's'}`;
    const rows = G.seats.map((_, k) => { const t = G.stats[k]; return `<tr><td>${nameOf(k)}</td><td>${t.balls}</td><td>${t.shots ? Math.round((t.pots / t.shots) * 100) : 0}%</td><td>${t.best}</td><td>${t.fouls}</td></tr>`; }).join('');
    $('overCard').className = 'card over';
    $('overCard').innerHTML = `<div class="faces">${won.map((k) => `<span>${A.face(G.seats[k].face)}</span>`).join('')}</div><h2 id="overTitle">${title}</h2><p>${WHY[s.over.why]}</p>
      ${stars ? `<div class="stars" role="img" aria-label="${stars} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="0 0 24 24"${i < stars ? ` class="got" style="--w:${0.25 + i * 0.22}s"` : ''}><path d="M12 2.2l3 6.2 6.8.9-5 4.7 1.2 6.8L12 17.5l-6 3.3 1.2-6.8-5-4.7 6.8-.9z"/></svg>`).join('')}</div>` : ''}
      <table><thead><tr><th>Player</th><th>Balls</th><th>Pots per shot</th><th>Best run</th><th>Fouls</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="row"><button type="button" class="plain" id="bChange">Change game</button><button type="button" class="go" id="bAgain">Play again</button></div>`;
    for (let i = 0; i < stars; i++) setTimeout(() => S.play('star', i), 350 + i * 220);
    $('bAgain').onclick = () => { S.play('click'); start(); };
    $('bChange').onclick = () => { S.play('click'); setup(); };
    show('overSheet', 'bAgain');
  }

  // ---------- starting ----------
  const FACES = ['you', 'p2', 'p3', 'p4'], BOTS = ['rosa', 'miles', 'otto'];
  const seatsFor = (n, humans) => Array.from({ length: n }, (_, k) => (k < humans ? { face: FACES[k], human: true } : { face: BOTS[k - humans], human: false }));
  const blank = () => ({ shots: 0, pots: 0, balls: 0, fouls: 0, run: 0, best: 0 });
  function reset() { life++; waits.clear(); swing = lift = star = null; phase = 'idle'; zoom = fade = acc = 0; bits = []; rings = []; tray = []; worldEl.style.transform = ''; $('banner').classList.remove('on'); hide(); }
  const levelId = () => LEVELS.findIndex(([k]) => k === G.level) + 1;
  function report() { GS.level(solo() ? levelId() : 0); }
  async function start() {
    reset();
    const first = save.played ? save.next % save.n : 0; // the break goes round; the very first one is yours
    save.next = (first + 1) % save.n;
    G = { s: Rules.create(save.game, save.n, first), w: P.rack(save.game), seats: seatsFor(save.n, save.people), level: save.level, stats: Array.from({ length: save.n }, blank) };
    for (const b of G.w.balls) b.m = b.id ? B.anyWay() : B.FACE;
    on = true; rackT = 0; lastSeat = -1;
    report(); drawSeats(); drawStatus();
    S.play('rack');
    keep();
    await wait(950);
    nextTurn(true);
  }
  function resume() {
    const m = save.match;
    try {
      const w = P.world(m.balls.map(([id, x, y, st]) => Object.assign(P.ball(id, x, y), { st, m: B.anyWay() })));
      if (!w.balls.length || w.balls[0].id !== 0 || m.s.over || m.seats.length !== m.s.n || !Rules.GAMES[m.s.game] || m.seats.some((p) => !A.PEOPLE[p.face])) throw new Error('not a game');
      reset();
      G = { s: m.s, w, seats: m.seats, level: m.level, stats: m.stats };
      m.tray.forEach((id) => toTray(id, true));
      on = true; rackT = 1;
      report();
      nextTurn(true);
    } catch { save.match = null; G = null; on = false; tray = []; setup(); }
  }

  // ---------- sheets ----------
  let opener = null;
  function hide() { document.querySelectorAll('.sheet').forEach((s) => { s.hidden = true; }); $('spinPop').hidden = true; dirty = true; }
  function show(id, focus) { hide(); $(id).hidden = false; opener = id; if (focus) $(focus).focus({ preventScroll: true }); }
  let pick = {};
  const heads = (n) => Array.from({ length: n }, (_, i) => [i + 1, i + 1 === n && n > 1 ? `All ${n}` : `${i + 1}`]);
  function drawSetup() {
    if (!Rules.GAMES[pick.game].players.includes(pick.n)) pick.game = pick.n === 3 ? 'cut' : 'eight';
    pick.people = Math.min(pick.people, pick.n);
    const list = { n: [[2, '2'], [3, '3'], [4, '4']], game: Object.entries(Rules.GAMES).filter(([, g]) => g.players.includes(pick.n)).map(([k, g]) => [k, g.name]), people: heads(pick.n), level: LEVELS };
    for (const k in list) document.querySelector(`[data-opt="${k}"]`).innerHTML = list[k].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${pick[k] === v}">${t}</button>`).join('');
    const bots = pick.n - pick.people;
    $('levelRow').hidden = !bots;
    const names = seatsFor(pick.n, pick.people).map((p) => (p.face === 'you' && pick.people > 1 ? 'Player 1' : A.PEOPLE[p.face].name));
    const teams = pick.game === 'eight' && pick.n === 4 ? `${names[0]} and ${names[2]} play against ${names[1]} and ${names[3]}. ` : '';
    $('newHint').textContent = teams + (bots ? (teams && pick.level !== 'adaptive' ? '' : BLURB[pick.level]) : 'Pass the device round, or stand round the same screen.');
    $('newNote').textContent = { eight: 'Pot all your solids or stripes, then the 8.', nine: 'Always hit the lowest ball first. Pot the 9 to win.', cut: 'Five balls each. Pot the others’ and keep yours.' }[pick.game];
  }
  function setup() {
    pick = { n: save.n, game: save.game, people: save.people, level: save.level };
    drawSetup();
    $('bBack').hidden = !on;
    show('newSheet', 'bPlay');
  }
  document.querySelectorAll('[data-opt]').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const k = seg.dataset.opt;
    pick[k] = k === 'n' || k === 'people' ? +b.dataset.v : b.dataset.v;
    S.play('click');
    drawSetup();
    document.querySelector(`[data-opt="${k}"] [aria-pressed="true"]`)?.focus({ preventScroll: true });
  }));
  function drawSettings() {
    const list = { guide: [['long', 'Long'], ['short', 'Short'], ['off', 'Off']], cloth: Object.entries(A.CLOTHS).map(([k, c]) => [k, c.name]) };
    for (const k in list) document.querySelector(`[data-set="${k}"]`).innerHTML = list[k].map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${save[k] === v}" ${k === 'cloth' ? `aria-label="${t}" title="${t}" style="--c:${A.CLOTHS[v].mid}"` : ''}><span>${t}</span></button>`).join('');
    $('bSound').setAttribute('aria-pressed', save.sound); $('bFast').setAttribute('aria-pressed', save.fast);
    $('bFull').setAttribute('aria-pressed', !!(document.fullscreenElement || document.webkitFullscreenElement));
  }
  document.querySelectorAll('[data-set]').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    save[seg.dataset.set] = b.dataset.v;
    if (seg.dataset.set === 'cloth') paintTable();
    S.play('click'); store(); drawSettings(); dirty = true;
  }));
  const tap = (id, fn) => { $(id).onclick = () => { S.play('click'); fn(); }; };
  tap('bPlay', () => { Object.assign(save, pick); document.activeElement?.blur(); start(); });
  tap('bBack', hide);
  tap('bMenu', () => { drawSettings(); show('menuSheet', 'bResume'); });
  tap('bResume', hide);
  tap('bNew', setup);
  tap('bRules', () => show('rulesSheet', 'bGot'));
  tap('bGot', () => { hide(); if (!on) setup(); });
  tap('bFast', () => { save.fast = !save.fast; store(); drawSettings(); });
  $('bSound').onclick = () => { save.sound = !save.sound; S.set(save.sound); store(); drawSettings(); S.play('turn'); };
  const root = document.documentElement, canFill = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  $('bFull').hidden = !canFill;
  tap('bFull', () => {
    if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' });
    const lock = () => { try { screen.orientation.lock('landscape').catch(() => {}); } catch { /* not supported */ } };
    if (p && p.then) p.then(lock).catch(() => {}); else lock();
  });
  document.addEventListener('fullscreenchange', () => { drawSettings(); relayout(); });
  // a click beside a popup closes it, where there is a game to go back to
  for (const id of ['newSheet', 'menuSheet', 'rulesSheet']) $(id).addEventListener('click', (e) => { if (e.target === $(id) && on) hide(); });
  $('rules').innerHTML = [
    ['The shot', ['<b>Aim</b> by moving over the table. The thin ring shows where the cue ball will be when it hits.', '<b>Shoot</b> by pulling the cue on the left down and letting go. With a mouse you can also press on the table, pull back and let go. Push back up to cancel.', '<b>Spin</b>: tap the white ball on the right. High makes the cue ball run on, low brings it back, and the sides change how it leaves a cushion.', 'The wheel below it turns the cue a hair at a time.']],
    ['8 Ball and 9 Ball', ['<b>8 Ball</b>: the first ball potted after the break decides who has solids (1 to 7) and who has stripes (9 to 15). Pot all of yours, then the 8. The 8 too early, or with the cue ball, loses the game.', '<b>Four players</b> play two against two and take turns.', '<b>9 Ball</b>: the lowest ball must be hit first, but any ball may go in. Whoever pots the 9 wins.']],
    ['Cutthroat and fouls', ['<b>Cutthroat</b>: three players own five balls each: 1 to 5, 6 to 10 and 11 to 15. Pot the others’ balls. The last player with a ball on the table wins.', '<b>Fouls</b>: potting the cue ball, hitting nothing or the wrong ball first, or no ball reaching a cushion after the hit. The next player may then put the cue ball anywhere.', 'In Cutthroat a foul also gives each rival a ball back.']],
  ].map(([h, ps]) => `<div><h3>${h}</h3>${ps.map((p) => `<p>${p}</p>`).join('')}</div>`).join('');

  // ---------- controls ----------
  const mine = () => phase === 'aim' && on && human() && !stopped();
  let settledAim = 0, stillT = 0, held = null;
  function setAngle(a) { aim.angle = turnBy(a); dirty = true; }
  function setPower(p) {
    aim.power = clamp(p, 0, 1);
    $('fill').style.clipPath = `inset(0 0 ${100 - aim.power * 100}% 0)`;
    $('stick').style.transform = `translateY(${aim.power * 72}%)`;
    $('pct').hidden = !aim.power || !G || !human();
    $('pct').textContent = Math.round(aim.power * 100);
    $('pct').style.top = `calc(${aim.power * 84}% )`;
    $('power').setAttribute('aria-valuenow', Math.round(aim.power * 100));
    dirty = true;
  }
  function pull(p) { setPower(p); aim.pull = p ? reach(aim.power) : 0; }
  function release() { if (aim.power > 0.03 && mine()) shoot(aim); else pull(0); }
  const toward = (p) => Math.atan2(p[1] - cue().y, p[0] - cue().x);
  const onCue = (p, e) => G.s.hand && Math.hypot(p[0] - cue().x, p[1] - cue().y) < Math.max(R * 1.6, (e.pointerType === 'mouse' ? 14 : 30) / V.s);

  cloth.addEventListener('pointerdown', (e) => {
    if (held || !mine() || e.button > 0) return;
    e.preventDefault();
    cloth.focus({ preventScroll: true });
    $('spinPop').hidden = true;
    const p = onTable(e);
    try { cloth.setPointerCapture(e.pointerId); } catch { /* already gone */ }
    if (onCue(p, e)) { const c = cue(); held = { id: e.pointerId, how: 'ball', x: c.x, y: c.y, dx: c.x - p[0], dy: c.y - p[1] }; lift = { ok: true }; cloth.classList.add('grabbing'); } else if (e.pointerType === 'mouse') { setAngle(toward(p)); held = { id: e.pointerId, how: 'pull', at: onStage(e) }; } else held = { id: e.pointerId, how: 'turn', last: toward(p), at: onStage(e), moved: false };
    dirty = true;
  });
  cloth.addEventListener('pointermove', (e) => {
    if (!G) return;
    const p = onTable(e);
    if (!held) {
      if (e.pointerType !== 'mouse' || !mine()) return;
      const grab = onCue(p, e);
      cloth.classList.toggle('grab', !!grab);
      if (!grab && Math.hypot(p[0] - cue().x, p[1] - cue().y) > R) { setAngle(toward(p)); clearTimeout(stillT); stillT = setTimeout(() => { settledAim = aim.angle; }, 130); }
      return;
    }
    if (held.id !== e.pointerId || !mine()) return;
    if (held.how === 'ball') {
      const c = cue(), x = clamp(p[0] + held.dx, -HW + R + 0.1, (G.s.hand === 'head' ? P.HEAD : HW - R - 0.1)), y = clamp(p[1] + held.dy, -HH + R + 0.1, HH - R - 0.1);
      c.x = x; c.y = y;
      lift.ok = P.free(G.w, x, y, 0, G.s.hand);
      if (lift.ok) { held.x = x; held.y = y; }
      dirty = true;
    } else if (held.how === 'pull') {
      // how far back along the line of the shot, whichever way it points
      const [x, y] = onStage(e), back = -((x - held.at[0]) * Math.cos(aim.angle) - (y - held.at[1]) * Math.sin(aim.angle));
      pull(back / Math.max(130, V.H * 0.3));
    } else {
      const [x, y] = onStage(e), a = toward(p);
      if (Math.hypot(x - held.at[0], y - held.at[1]) > 7) held.moved = true;
      if (held.moved && Math.hypot(p[0] - cue().x, p[1] - cue().y) * V.s > 22) setAngle(aim.angle + turnBy(a - held.last));
      held.last = a;
    }
  });
  function let_go(e, cancelled) {
    if (!held || held.id !== e.pointerId) return;
    const h = held;
    held = null;
    cloth.classList.remove('grabbing', 'grab');
    if (h.how === 'ball') {
      const c = cue();
      c.x = h.x; c.y = h.y;
      lift = null;
      if (mine()) { setAngle(lookAhead()); settledAim = aim.angle; S.play('tick'); keep(); }
    } else if (h.how === 'pull') { if (cancelled) pull(0); else release(); } else if (!h.moved && !cancelled && mine()) setAngle(toward(onTable(e)));
    if (h.how === 'turn') settledAim = aim.angle;
    dirty = true;
  }
  cloth.addEventListener('pointerup', (e) => let_go(e, false));
  cloth.addEventListener('pointercancel', (e) => let_go(e, true));
  // On its way to the buttons the mouse crosses the table; the aim goes back to where it last rested.
  cloth.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !held && mine()) { clearTimeout(stillT); setAngle(settledAim); } });

  /** A strip that is dragged up and down. */
  function strip(el, { down, move, up }) {
    let id = null, y0 = 0, last = 0;
    el.addEventListener('pointerdown', (e) => { if (id !== null || !mine()) return; e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); y0 = last = onStage(e)[1]; $('spinPop').hidden = true; down?.(); });
    el.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const y = onStage(e)[1]; if (mine()) move(y - y0, y - last); last = y; });
    const end = (e, bad) => { if (e.pointerId !== id) return; id = null; up?.(bad); };
    el.addEventListener('pointerup', (e) => end(e, false));
    el.addEventListener('pointercancel', (e) => end(e, true));
  }
  strip($('power'), { move: (d) => pull(d / ($('power').clientHeight * 0.78)), up: (bad) => (bad ? pull(0) : release()) });
  let wheel = 0;
  function fine(d) {
    const was = Math.floor(wheel / 12);
    wheel += d;
    if (Math.floor(wheel / 12) !== was) S.play('tick');
    $('fine').firstElementChild.style.setProperty('--at', wheel + 'px');
    setAngle(aim.angle - d * 0.0011);
    settledAim = aim.angle;
  }
  strip($('fine'), { move: (_, d) => fine(d) });
  for (const el of [cloth, $('fine')]) el.addEventListener('wheel', (e) => { if (mine() && !held) { e.preventDefault(); fine(clamp(e.deltaY, -60, 60) * 0.1); } }, { passive: false });

  const spinName = () => {
    const v = aim.up > 0.2 ? 'Follow' : aim.up < -0.2 ? 'Draw' : '', h = aim.side > 0.2 ? 'right' : aim.side < -0.2 ? 'left' : '';
    return v ? v + (h ? `, ${h}` : '') : h ? `Side, ${h}` : 'Middle';
  };
  function setSpin(x, y) {
    const l = Math.hypot(x, y), k = l > 1 ? 1 / l : 1;
    aim.side = x * k; aim.up = y * k;
    $('spinAt').style.left = 50 + aim.side * 36 + '%'; $('spinAt').style.top = 50 - aim.up * 36 + '%';
    $('spinName').textContent = spinName();
    drawStatus(); dirty = true;
  }
  tap('bSpin', () => { if (!mine()) return; $('spinPop').hidden = !$('spinPop').hidden; setSpin(aim.side, aim.up); });
  tap('bSpinOk', () => { $('spinPop').hidden = true; });
  tap('bMiddle', () => setSpin(0, 0));
  {
    const ball = $('spinBall');
    const at = (e) => {
      const r = ball.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, k = 1 / (r.width * 0.36);
      setSpin(...(V.turned ? [dy * k, dx * k] : [dx * k, -dy * k]));
    };
    ball.addEventListener('pointerdown', (e) => { e.preventDefault(); ball.setPointerCapture(e.pointerId); at(e); });
    ball.addEventListener('pointermove', (e) => { if (ball.hasPointerCapture(e.pointerId)) at(e); });
  }

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('spinPop').hidden) $('spinPop').hidden = true;
      else if (sheetOpen()) { if (on && opener !== 'overSheet') hide(); } else if (on) $('bMenu').click();
      return;
    }
    if (e.key === 'Tab' && sheetOpen()) {
      // the keyboard stays inside an open popup
      const all = [...document.querySelectorAll('.sheet:not([hidden]) button')].filter((b) => b.offsetParent), i = all.indexOf(document.activeElement);
      e.preventDefault();
      all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus();
      return;
    }
    if (!mine() || held || e.ctrlKey || e.metaKey || e.altKey) return;
    const button = e.target.closest && e.target.closest('button'), step = e.shiftKey ? 0.0006 : 0.006;
    if (e.key === 'ArrowLeft') { setAngle(aim.angle + step); settledAim = aim.angle; } else if (e.key === 'ArrowRight') { setAngle(aim.angle - step); settledAim = aim.angle; } else if (e.key === 'ArrowUp') pull(Math.min(1, aim.power + 0.04)); else if (e.key === 'ArrowDown') pull(Math.max(0, aim.power - 0.04)); else if ((e.key === ' ' || e.key === 'Enter') && !button) { if (!aim.power) pull(0.4); else release(); } else return;
    e.preventDefault();
  });

  S.set(save.sound);
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, S.wake, { capture: true });
  document.addEventListener('visibilitychange', () => { S.sleep(document.hidden); dirty = true; });

  // ---------- small pictures ----------
  (function pictures() {
    // the cue in the power strip, standing on its butt
    const c = $('stick'), x = c.getContext('2d'), img = A.cue(4.1, false);
    x.translate(30, 0); x.rotate(-Math.PI / 2); x.scale(1, 2.1);
    x.drawImage(img, -(A.PAD + A.CUE) * 4.1, -A.TALL * 4.1);
    // a rack of balls on the start page
    const h = $('heroArt'), p = B.painter(h);
    if (!p) return;
    const balls = P.rack('eight', () => 0.37).balls.filter((b) => b.id).map((b) => ({ id: b.id, x: b.y, y: 64 - b.x, z: 0, m: B.spinOf(Math.sin(b.id * 3), Math.cos(b.id * 5), 0.2, 0.5) }));
    balls.push({ id: 0, x: -14.5, y: 9.5, z: 0, m: B.FACE });
    p.draw({ w: 420, h: 420, scale: 9.2, x: 210, y: 210 + 6 * 9.2 }, [{ balls: balls.slice(0, 16), cloth: A.CLOTHS.green.c }]);
    const still = new Image();
    still.src = h.toDataURL();
    p.gl.getExtension('WEBGL_lose_context')?.loseContext();
    const flat = document.createElement('canvas');
    flat.width = flat.height = 420; flat.id = 'heroArt';
    still.onload = () => { flat.getContext('2d').drawImage(still, 0, 0); h.replaceWith(flat); };
  })();

  layout();
  requestAnimationFrame(frame);
  if (save.match) resume();
  else { setup(); }
  // for tests in the browser: /corner-pocket/index.html?debug
  if (location.search.includes('debug')) {
    window.__pool = {
      get G() { return G; }, get phase() { return phase; }, aim, V, save, shoot, setAngle, pull,
      /** Play `seconds` of the game at once, for a page in the background, where the browser holds frames back. */
      async run(seconds, until) { driven = true; for (let i = 0; i < seconds * 60 && !(until && until()); i++) { tick(prev + 1000 / 60); await (i % 8 ? 0 : new Promise((go) => setTimeout(go, 0))); } return phase; },
    };
  }
})();
