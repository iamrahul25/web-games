/*
 * Crater Duel: the screen, the controls and the flow of a match. The rules, physics and bots live in engine.js and the
 * drawings in art.js.
 */
(function () {
  'use strict';
  const E = window.CraterEngine, A = window.CraterArt, S = window.CraterSound, GS = window.GS;
  const KEY = 'crater-duel-v1', $ = (id) => document.getElementById(id);
  const W = E.W, H = E.H, DT = E.DT, MAX = E.MAX_HP;
  const cv = $('cv'), g = cv.getContext('2d');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard', elite: 'Elite', adaptive: 'Adaptive' };
  const BOT_NAMES = { easy: 'Pip', medium: 'Marlo', hard: 'Viper', elite: 'Titan', adaptive: 'Echo' };
  const LEVEL_TEXT = {
    easy: 'Pip aims loosely, ignores the wind and grabs weapons at random.',
    medium: 'Marlo aims fairly well, half allows for the wind and knows most weapons.',
    hard: 'Viper reads the wind, picks good weapons and walks to better spots.',
    elite: 'Titan weighs every weapon from every spot, and misses by very little.',
    adaptive: 'Echo starts in the middle and keeps up with you: sharper when you win, gentler when you lose.',
  };
  const WINDS = { off: 0, light: 5, strong: 12 };
  const OPTIONS = {
    mode: [['bot', 'Vs bot'], ['friend', 'Two players'], ['practice', 'Practice']],
    level: E.LEVELS.map((l) => [l, LEVEL_NAMES[l]]),
    rounds: [[1, '1 round'], [3, 'Best of 3'], [5, 'Best of 5']],
    wind: [['off', 'Off'], ['light', 'Light'], ['strong', 'Strong']],
    land: [['random', 'Random'], ['rolling', 'Hills'], ['peaks', 'Peaks'], ['valley', 'Valley'], ['plateau', 'Steps'], ['dunes', 'Dunes']],
  };
  const MODE_HINT = { bot: '', friend: 'Two players on one device. Pass it over after each shot.', practice: 'A target that never shoots, and every weapon without limit. Learn them all.' };
  const RULES = [
    '<b>Win rounds.</b> Each tank has 150 health. Bring the other tank to zero, and win as many rounds as the match needs.',
    '<b>Aim.</b> Drag from your tank on the field, or use the Angle and Power sliders. The arrow buttons change them by one. Keys: ← → angle, ↑ ↓ power, Shift for bigger steps.',
    '<b>Move.</b> Hold the Move arrows (or A and D) before you shoot. You get 100 fuel a turn and steep hills cost more.',
    '<b>Choose a weapon.</b> Tap the weapon to see all 20. Strong ones run out; the Pebble never does. Q and E flip through them.',
    '<b>Use the land.</b> Craters drop whoever stands on them, and dirt can bury a tank so its shots hit the heap. Jump Jets fly you out.',
    '<b>Mind the wind.</b> The arrow at the top shows how hard and which way it pushes. Heavy, fast shells feel it less.',
    '<b>Last shot.</b> The cross on the ground is where your last shell landed. Press R to bring back your last angle and power.',
  ];

  // ---------- saved settings ----------
  let save = { mode: 'bot', level: 'medium', rounds: 3, wind: 'light', land: 'random', sound: true, fast: false, stars: {}, skill: 0.4, wins: 0, played: 0, tipped: false };
  try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* start fresh */ }
  if (!OPTIONS.mode.some(([v]) => v === save.mode)) save.mode = 'bot';
  if (!E.LEVELS.includes(save.level)) save.level = 'medium';
  if (![1, 3, 5].includes(save.rounds)) save.rounds = 3;
  if (!(save.wind in WINDS)) save.wind = 'light';
  if (!OPTIONS.land.some(([v]) => v === save.land)) save.land = 'random';
  if (!save.stars || typeof save.stars !== 'object') save.stars = {};
  save.skill = clamp(Number(save.skill) || 0.4, 0.04, 0.98);
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* storage is full or off */ } };

  // ---------- the match ----------
  let M = null; // { mode, level, need, wins, round, names, human, shots, dmg, hitShots, targets, over }
  let world = null, sim = null, phase = 'idle', turn = 0, timer = 0, acc = 0, bot = null, holdDir = 0, moveAcc = 0;
  let theme = 'meadow', backdrop = null, ground = null, gctx = null, scorch = new Float32Array(W), specks = [], dirty = true, px = 1;
  let last = [null, null], lastHit = [null, null], shotHit = false, firstBoom = true, prevTheme = '';
  const fx = { parts: [], rings: [], flashes: [], pops: [], fires: [], shake: 0, recoil: [0, 0], flash: [0, 0], tilt: [0, 0], clouds: [], streaks: [], t: 0 };
  const sheetOpen = () => !!document.querySelector('dialog[open]');
  const hold = () => sheetOpen() || document.hidden;
  const say = (text) => { $('say').textContent = text; };
  const human = (i) => !!(M && M.human[i]);
  const yourTurn = () => phase === 'aim' && human(turn);
  const solo = () => M && M.mode === 'bot';
  const pace = () => (save.fast ? 1.8 : 1);

  // ---------- sizing ----------
  function fit() {
    const f = $('field'), s = Math.min(f.clientWidth / W, f.clientHeight / H);
    if (!(s > 0)) return;
    const cw = Math.floor(W * s), ch = Math.floor(H * s), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    if (cv.width !== Math.round(cw * dpr)) {
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
      ground = document.createElement('canvas');
      ground.width = cv.width; ground.height = cv.height;
      gctx = ground.getContext('2d');
      dirty = true;
    }
    px = cv.width / W;
  }
  new ResizeObserver(fit).observe($('field'));

  // ---------- starting things ----------
  function newWorld() {
    world = E.newRound({ style: M ? save.land : 'random', windMax: M ? WINDS[save.wind] : 0, practice: !!M && M.mode === 'practice' });
    do theme = A.THEME_IDS[Math.floor(Math.random() * A.THEME_IDS.length)]; while (theme === prevTheme);
    prevTheme = theme;
    backdrop = A.makeBackdrop(theme, Math.floor(Math.random() * 1e9));
    scorch = new Float32Array(W);
    specks = Array.from({ length: 260 }, () => [Math.random() * W, 120 + Math.random() * 420, 1 + Math.random() * 3]);
    fx.parts.length = fx.rings.length = fx.flashes.length = fx.pops.length = fx.fires.length = 0;
    fx.recoil = [0, 0]; fx.flash = [0, 0]; fx.tilt = [0, 0]; fx.shake = 0;
    fx.clouds = Array.from({ length: 6 }, (_, i) => ({ x: (i / 6) * (W + 200) - 100, y: 30 + Math.random() * 160, s: 0.7 + Math.random() * 0.8 }));
    fx.streaks = Array.from({ length: 16 }, () => ({ x: Math.random() * W, y: Math.random() * 330, l: 18 + Math.random() * 40 }));
    last = [null, null]; lastHit = [null, null];
    sim = E.newSim(world);
    dirty = true;
  }
  function startMatch() {
    const mode = save.mode, level = save.level;
    M = {
      mode, level, need: (save.rounds + 1) / 2, wins: [0, 0], round: 1, over: false,
      names: mode === 'bot' ? ['You', BOT_NAMES[level]] : mode === 'friend' ? ['Player 1', 'Player 2'] : ['You', 'Target'],
      human: [true, mode !== 'bot' && mode !== 'practice'], shots: [0, 0], dmg: [0, 0], hitShots: [0, 0], targets: 0,
    };
    if (GS) GS.level(mode === 'bot' ? E.LEVELS.indexOf(level) + 1 : 0);
    save.played++; store();
    buildCards();
    startRound();
  }
  function startRound() {
    newWorld();
    fit();
    buildCards();
    hud(true);
    const practice = M.mode === 'practice';
    banner(practice ? (M.targets ? 'Next target' : 'Practice') : `Round ${M.round}`, practice ? '' : (M.round === 1 && M.need > 1 ? `First to ${M.need} wins` : ''));
    S.round();
    startTurn(practice ? 0 : (M.round - 1) % 2, true);
  }
  function startTurn(i, first) {
    turn = i;
    const t = world.tanks[i], res = E.beginTurn(world, i);
    sim = E.newSim(world);
    holdDir = 0; moveAcc = 0;
    if (res.burn) { pop(t.x, t.y - 34, `-${res.burn}`, '#ff8a3a'); fx.flash[i] = 1; S.hit(res.burn); for (let k = 0; k < 8; k++) flame(t.x + (Math.random() - 0.5) * 20, t.y - 8); }
    if (t.ammo[t.weapon] <= 0 || t.weapon === undefined) t.weapon = 0;
    if (!t.alive) { phase = 'after'; timer = 0.9; hud(); return; }
    if (t.dummy) { phase = 'dummy'; timer = 0.5; hud(); return; }
    if (human(i)) {
      phase = 'aim';
      if (!first && M.mode === 'friend') banner(`${M.names[i]}`, 'your turn', 900);
      else if (!first && !solo()) banner(`${M.names[i]}`, '', 700);
      S.turn();
    } else {
      phase = 'bot';
      bot = { stage: 'think', timer: 0, act: null, moved: 0, wait: 0 };
      const b = bot;
      setTimeout(() => {
        if (phase !== 'bot' || bot !== b) return;
        const foe = world.tanks[1 - i];
        const skill = M.level === 'adaptive' ? E.drift(save.skill, t.hp, foe.hp) : save.skill;
        b.act = E.plan(world, i, M.level, skill);
      }, 120);
    }
    hud(true);
    syncControls();
    status();
    say(human(i) ? `${M.names[i]}'s turn. Wind ${windText()}.` : `${M.names[i]} is thinking.`);
  }
  function launch(i) {
    const t = world.tanks[i], w = E.WEAPONS[t.weapon];
    last[i] = { angle: t.angle, power: t.power, weapon: t.weapon };
    if (!E.fire(sim, i, w.id, t.angle, t.power)) return false;
    phase = 'fly';
    firstBoom = true; shotHit = false;
    if (w.kind !== 'heal' && w.kind !== 'shield' && w.kind !== 'jump') M.shots[i]++;
    drain();
    syncControls();
    status();
    return true;
  }

  // ---------- events from the engine ----------
  function drain() {
    if (!sim) return;
    for (const ev of sim.events.splice(0)) onEvent(ev);
  }
  function onEvent(ev) {
    switch (ev.type) {
      case 'fire': {
        const k = ev.w.kind;
        fx.recoil[ev.tank] = 1;
        if (k === 'heal' || k === 'shield') break;
        if (k === 'jump') { S.jets(); break; }
        S.fire(ev.power, ev.w.id === 'sniper' ? 'sniper' : '');
        fx.shake += 2 + ev.power / 40;
        const a = (ev.angle * Math.PI) / 180;
        for (let k2 = 0; k2 < 9; k2++) {
          const s = 60 + Math.random() * 170, aa = a + (Math.random() - 0.5) * 0.5;
          part({ x: ev.x, y: ev.y, vx: Math.cos(aa) * s, vy: -Math.sin(aa) * s, life: 0.3 + Math.random() * 0.2, size: 1.5 + Math.random() * 2, color: k2 % 2 ? '#fff2a8' : '#ffb347', grav: 60, kind: 'dot' });
        }
        for (let k2 = 0; k2 < 3; k2++) part({ x: ev.x, y: ev.y, vx: Math.cos(a) * 30 + (Math.random() - 0.5) * 30, vy: -Math.sin(a) * 30 - 10, life: 0.7, size: 5, color: '#e9edf5', grav: -10, kind: 'smoke' });
        break;
      }
      case 'boom': boom(ev); break;
      case 'heal': pop(world.tanks[ev.tank].x, world.tanks[ev.tank].y - 36, `+${ev.amount}`, '#3ddc84'); S.heal(); sparkles(world.tanks[ev.tank].x, world.tanks[ev.tank].y - 10, '#7dffb0'); break;
      case 'shield-up': S.shield(); fx.rings.push({ x: world.tanks[ev.tank].x, y: world.tanks[ev.tank].y - 10, r1: 40, t: 0, life: 0.5, color: '#8ccaff' }); pop(world.tanks[ev.tank].x, world.tanks[ev.tank].y - 38, 'Shield up', '#8ccaff'); break;
      case 'bounce': S.bounce(); dust(ev.x, ev.y, 6); break;
      case 'land': S.thud(); dust(ev.x, ev.y, 9); break;
      case 'split': S.split(); sparkles(ev.x, ev.y, '#ffd24a'); break;
      case 'flare': S.flare(); break;
      case 'drop': S.drop(); break;
      case 'lost': pop(clamp(ev.x, 24, W - 24), clamp(ev.y, 24, H - 30), 'Out of range', '#ffffff'); break;
      case 'thud': S.thud(); dust(ev.x, ev.y, 10); if (ev.dmg) { pop(ev.x, ev.y - 34, `-${ev.dmg}`, '#ffb066'); fx.flash[ev.tank] = 1; M.dmg[1 - ev.tank] += 0; } break;
      case 'ko': {
        const t = world.tanks[ev.tank];
        bigBoom(t.x, t.y - 10, 60);
        S.boom(90);
        fx.shake += 10;
        break;
      }
      default:
    }
  }
  function boom(ev) {
    const sp = ev.spec, r = sp.mound ? sp.mound.r * 0.8 : sp.rx ? sp.rx * 0.55 : sp.r || 14;
    const owner = ev.w ? lastOwner() : turn;
    if (firstBoom) { lastHit[owner] = { x: ev.x, y: ev.y }; firstBoom = false; }
    if (sp.mound) {
      S.dirt();
      fx.shake += 3;
      for (let k = 0; k < 26; k++) part({ x: ev.x + (Math.random() - 0.5) * sp.mound.r, y: ev.y, vx: (Math.random() - 0.5) * 150, vy: -80 - Math.random() * 200, life: 0.6 + Math.random() * 0.5, size: 2 + Math.random() * 3, color: A.THEMES[theme].dirt[0], grav: 520, kind: 'dot' });
      const a = Math.max(0, Math.floor(ev.x - sp.mound.r)), b = Math.min(W - 1, Math.ceil(ev.x + sp.mound.r));
      for (let x = a; x <= b; x++) scorch[x] = 0;
    } else if (sp.r > 0 || sp.rx) {
      bigBoom(ev.x, ev.y, r);
      S.boom(r);
      fx.shake += Math.min(14, r * 0.16);
      if (sp.dig !== false) {
        const rx = (sp.rx || sp.r) * 0.95, a = Math.max(0, Math.floor(ev.x - rx)), b = Math.min(W - 1, Math.ceil(ev.x + rx));
        for (let x = a; x <= b; x++) scorch[x] = 1;
      }
    } else bigBoom(ev.x, ev.y, 14);
    if (sp.burn) for (let k = 0; k < 18; k++) fx.fires.push({ x: ev.x + (Math.random() - 0.5) * sp.burn.r * 1.6, y: ev.y, life: 1.2 + Math.random() * 1.3, t: 0 });
    dirty = true;
    for (const h of ev.hits) {
      const t = world.tanks[h.tank];
      if (h.dmg > 0) {
        pop(t.x + (Math.random() - 0.5) * 12, t.y - 34, `-${h.dmg}`, h.dmg >= 30 ? '#ff4f3a' : '#ffd24a', h.dmg >= 30);
        fx.flash[h.tank] = 1;
        S.hit(h.dmg);
        if (h.tank !== owner) { M.dmg[owner] += h.dmg; if (!shotHit) { shotHit = true; M.hitShots[owner]++; } }
      }
      if (h.soaked > 0) { pop(t.x, t.y - 50, 'Blocked', '#8ccaff'); fx.rings.push({ x: t.x, y: t.y - 10, r1: 36, t: 0, life: 0.4, color: '#8ccaff' }); }
    }
  }
  const lastOwner = () => turn;
  // ---------- effects ----------
  function part(p) { if (fx.parts.length < 900) { p.max = p.life; fx.parts.push(p); } }
  function pop(x, y, text, color, big) { fx.pops.push({ x, y, text, color, t: 0, life: big ? 1.5 : 1.1, big }); }
  function dust(x, y, n) {
    for (let k = 0; k < n; k++) part({ x: x + (Math.random() - 0.5) * 10, y: y - 2, vx: (Math.random() - 0.5) * 90, vy: -20 - Math.random() * 60, life: 0.45 + Math.random() * 0.3, size: 3 + Math.random() * 3, color: '#d9cdb8', grav: 80, kind: 'smoke' });
  }
  function sparkles(x, y, color) {
    for (let k = 0; k < 14; k++) part({ x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 60, life: 0.7 + Math.random() * 0.5, size: 2 + Math.random() * 2, color, grav: -20, kind: 'dot' });
  }
  function flame(x, y) {
    part({ x, y, vx: (Math.random() - 0.5) * 30, vy: -50 - Math.random() * 60, life: 0.5 + Math.random() * 0.4, size: 4 + Math.random() * 4, color: Math.random() < 0.5 ? '#ff9a3a' : '#ffd25a', grav: -60, kind: 'ember' });
  }
  function bigBoom(x, y, r) {
    fx.flashes.push({ x, y, r, t: 0, life: 0.42 });
    fx.rings.push({ x, y, r1: r * 1.5, t: 0, life: 0.5, color: '#ffe9b0' });
    const n = Math.min(60, 10 + r * 0.6);
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.283, s = 40 + Math.random() * (160 + r * 2.4);
      part({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.4 + Math.random() * 0.6, size: 1.5 + Math.random() * 2.5, color: k % 3 ? '#ffd24a' : '#ff7a3a', grav: 300, kind: 'dot' });
    }
    for (let k = 0; k < Math.min(24, 5 + r * 0.25); k++) {
      const a = Math.random() * 6.283, s = 30 + Math.random() * (100 + r);
      part({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 90, life: 0.5 + Math.random() * 0.5, size: 2 + Math.random() * 3.5, color: A.THEMES[theme].dirt[0], grav: 560, kind: 'dot' });
    }
    for (let k = 0; k < 4 + r * 0.12; k++) part({ x: x + (Math.random() - 0.5) * r, y: y + (Math.random() - 0.5) * r * 0.6, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 40, life: 0.9 + Math.random() * 0.8, size: 6 + r * 0.12 + Math.random() * 6, color: '#6b6670', grav: -14, kind: 'smoke' });
  }

  // ---------- the turn, frame by frame ----------
  function update(dt) {
    fx.t += dt;
    fx.shake = Math.max(0, fx.shake - dt * 36);
    for (let i = 0; i < 2; i++) { fx.recoil[i] = Math.max(0, fx.recoil[i] - dt * 5); fx.flash[i] = Math.max(0, fx.flash[i] - dt * 3); }
    for (const p of fx.parts) {
      p.life -= dt; p.vy += (p.grav || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.kind === 'smoke') { p.vx *= 1 - dt * 1.4; p.size += dt * 9; }
    }
    fx.parts = fx.parts.filter((p) => p.life > 0);
    for (const o of [fx.rings, fx.flashes, fx.pops]) for (const r of o) r.t += dt;
    fx.rings = fx.rings.filter((r) => r.t < r.life); fx.flashes = fx.flashes.filter((r) => r.t < r.life); fx.pops = fx.pops.filter((r) => r.t < r.life);
    for (const f of fx.fires) { f.t += dt; if (Math.random() < dt * 14) flame(f.x, groundY(f.x) - 2); }
    fx.fires = fx.fires.filter((f) => f.t < f.life);
    if (!world) return;
    const wind = world.wind;
    for (const c of fx.clouds) { c.x += (5 + wind * 3.2) * dt; if (c.x > W + 120) c.x = -140; if (c.x < -160) c.x = W + 100; }
    for (const s of fx.streaks) { s.x += wind * 26 * dt; if (s.x > W + 60) s.x = -60; if (s.x < -60) s.x = W + 60; }
    for (const t of world.tanks) {
      if (!t.alive && Math.random() < dt * 5) part({ x: t.x + (Math.random() - 0.5) * 16, y: t.y - 12, vx: (Math.random() - 0.5) * 10, vy: -26, life: 1.4, size: 5, color: '#4a4750', grav: -12, kind: 'smoke' });
      else if (t.alive && t.burn && Math.random() < dt * 12) flame(t.x + (Math.random() - 0.5) * 18, t.y - 10);
    }
    if (!sim || (phase === 'idle')) return;
    // the world moves on at the speed of the shots
    acc += Math.min(dt, 0.05) * (phase === 'fly' ? pace() : 1);
    let n = 0;
    while (acc >= DT && n++ < 16) {
      E.step(sim, DT);
      acc -= DT;
      if (sim.events.length) drain();
    }
    const t = world.tanks[turn];
    switch (phase) {
      case 'aim':
        if (holdDir && yourTurn()) walk(t, holdDir, dt);
        break;
      case 'bot': botStep(t, dt); break;
      case 'dummy': timer -= dt; if (timer <= 0) startTurn(1 - turn); break;
      case 'fly':
        if (!E.active(sim)) { phase = 'after'; timer = 0.75 / pace(); }
        break;
      case 'after':
        timer -= dt;
        if (timer <= 0 && !E.active(sim)) {
          const r = E.roundWinner(world);
          if (r !== null) endRound(r); else startTurn(1 - turn);
        }
        break;
      case 'between': timer -= dt; if (timer <= 0) { if (M.over) showOver(); else startRound(); } break;
      default:
    }
    if (phase === 'aim' || phase === 'bot') for (const tank of world.tanks) fx.tilt[tank.i] += (targetTilt(tank) - fx.tilt[tank.i]) * Math.min(1, dt * 12);
  }
  function walk(t, dir, dt) {
    moveAcc += dt * 75;
    let moved = false;
    while (moveAcc >= 1) {
      moveAcc -= 1;
      if (t.fuel <= 0) { holdDir = 0; syncMoveButtons(); break; }
      const cost = E.move(world, t, dir);
      if (!cost) { moveAcc = 0; break; }
      t.fuel = Math.max(0, t.fuel - cost);
      moved = true;
    }
    if (moved) { dirty = false; syncControls(); if (Math.random() < 0.2) dust(t.x - dir * 14, t.y, 1); }
  }
  function botStep(t, dt) {
    const b = bot, k = pace();
    b.timer += dt * k;
    if (b.stage === 'think') {
      if (b.act && b.timer >= Math.max(0.5, b.act.think / 1000 * 0.9)) {
        const a = b.act;
        if (a.move) { b.stage = 'walk'; b.dir = a.move.dir; b.target = a.move.px; }
        else b.stage = 'aim';
        t.weapon = E.BY_ID[a.weapon].index;
        syncControls();
        S.click();
      }
      return;
    }
    if (b.stage === 'walk') {
      moveAcc += dt * 80 * k;
      while (moveAcc >= 1 && b.stage === 'walk') {
        moveAcc -= 1;
        const cost = E.move(world, t, b.dir);
        if (!cost || b.moved >= b.target || t.fuel <= 0) { b.stage = 'aim'; break; }
        b.moved++; t.fuel = Math.max(0, t.fuel - cost);
        if (Math.random() < 0.1) dust(t.x - b.dir * 14, t.y, 1);
      }
      syncControls();
      return;
    }
    if (b.stage === 'aim') {
      const a = b.act, da = a.angle - t.angle, dp = a.power - t.power;
      t.angle += Math.sign(da) * Math.min(Math.abs(da), 80 * dt * k);
      t.power += Math.sign(dp) * Math.min(Math.abs(dp), 55 * dt * k);
      syncControls();
      if (Math.abs(da) < 0.01 && Math.abs(dp) < 0.01) { b.stage = 'fire'; b.wait = 0.35; }
      return;
    }
    if (b.stage === 'fire') {
      b.wait -= dt * k;
      if (b.wait <= 0) {
        t.angle = Math.round(t.angle * 10) / 10; t.power = Math.round(t.power * 10) / 10;
        if (!launch(turn)) { t.weapon = 0; launch(turn); }
      }
    }
  }
  const groundY = (x) => E.groundAt(world, x);
  const targetTilt = (t) => (t.fall || t.flying ? 0 : clamp(Math.atan2(groundAt(t.x + 11) - groundAt(t.x - 11), 22), -0.7, 0.7));
  const groundAt = (x) => E.groundAt(world, x);

  // ---------- rounds and the end ----------
  function endRound(r) {
    phase = 'between';
    const practice = M.mode === 'practice';
    if (practice) {
      if (r === 0) { M.targets++; banner('Target down!', `${M.targets} so far`); } else banner('Oops', 'Try again');
      S.round(); timer = 2.1;
      return;
    }
    const bots = M.mode === 'bot';
    if (r >= 0) M.wins[r]++;
    if (bots && M.level === 'adaptive') {
      const margin = r >= 0 ? Math.abs(world.tanks[0].hp - world.tanks[1].hp) / MAX : 0;
      if (r >= 0) save.skill = E.adapt(save.skill, { botWon: r === 1, margin });
      store();
    }
    M.round++;
    const done = M.wins[0] >= M.need || M.wins[1] >= M.need;
    const name = r >= 0 ? M.names[r] : '';
    banner(r < 0 ? 'Draw' : bots ? (r === 0 ? 'You win the round' : `${name} wins the round`) : `${name} wins the round`, r < 0 ? 'Both tanks went down' : `${M.wins[0]} – ${M.wins[1]}`, 1800);
    if (r === 0 && bots) S.win(); else if (r === 1 && bots) S.lose(); else S.round();
    say(r < 0 ? 'Draw.' : `${name} wins the round. ${M.wins[0]} to ${M.wins[1]}.`);
    hud();
    if (done) { M.over = true; timer = 2.2; } else timer = 2.3;
    status();
    syncControls();
  }
  function showOver() {
    phase = 'over';
    const bots = M.mode === 'bot', won = M.wins[0] > M.wins[1];
    let stars = 0;
    if (bots) {
      const t = world.tanks[0];
      if (won) {
        stars = 1 + (M.wins[1] === 0 ? 1 : 0) + (M.wins[1] === 0 && t.hp >= MAX / 2 ? 1 : 0);
        const idx = E.LEVELS.indexOf(M.level) + 1;
        save.stars[idx] = Math.max(save.stars[idx] || 0, stars);
        save.wins++;
        if (GS) GS.win(stars, { moves: M.shots[0] });
      } else if (GS) GS.fail('lost');
      store();
    }
    const title = bots ? (won ? 'You win!' : `${M.names[1]} wins`) : `${M.names[won ? 0 : 1]} wins!`;
    const acc = (i) => (M.shots[i] ? Math.round((M.hitShots[i] / M.shots[i]) * 100) + '%' : '–');
    $('overBox').innerHTML = `
      <p class="big ${bots ? (won ? 'win' : 'lose') : 'win'}" id="overTitle">${title}</p>
      <p class="sub">${M.wins[0]} – ${M.wins[1]} in ${M.need > 1 ? `a best of ${M.need * 2 - 1}` : 'one round'}${bots ? ` against ${LEVEL_NAMES[M.level]}${M.level === 'adaptive' ? ` (now ${E.skillName(save.skill)})` : ''}` : ''}</p>
      ${bots && won ? starRow(stars, true) : ''}
      <div class="tally"><span class="h p0">${M.names[0]}</span><span></span><span class="h p1">${M.names[1]}</span>
        <span>${M.wins[0]}</span><span>rounds</span><span>${M.wins[1]}</span>
        <span>${M.shots[0]}</span><span>shots</span><span>${M.shots[1]}</span>
        <span>${M.dmg[0]}</span><span>damage</span><span>${M.dmg[1]}</span>
        <span>${acc(0)}</span><span>accuracy</span><span>${acc(1)}</span></div>
      <div class="row"><button class="plain" id="oMenu" type="button">Settings</button><button class="go" id="oAgain" type="button">Play again</button></div>`;
    $('oMenu').onclick = () => { $('overSheet').close(); openNew(); };
    $('oAgain').onclick = () => { $('overSheet').close(); startMatch(); };
    $('overSheet').setAttribute('aria-labelledby', 'overTitle');
    $('overSheet').showModal();
    $('oAgain').focus();
    if (won) S.win(); else if (bots) S.lose();
  }
  const STAR = 'M0 -10L2.7 -3.7L9.5 -3.1L4.4 1.4L5.9 8.1L0 4.6L-5.9 8.1L-4.4 1.4L-9.5 -3.1L-2.7 -3.7Z';
  const starRow = (n, delay) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map((i) => `<svg viewBox="-11 -11 22 22" aria-hidden="true"${i < n ? ' class="on"' : ''}${delay ? ` style="--w:${0.35 + i * 0.22}s"` : ''}><path d="${STAR}"/></svg>`).join('')}</span>`;

  // ---------- the screen around the field ----------
  const avatar = (i) => `<svg viewBox="-22 -22 44 36" aria-hidden="true"><rect x="-18" y="-1" width="36" height="9" rx="4.5" fill="#1d2232"/><path d="M-15 0l5-10h20l5 10z" fill="#fff" opacity=".95"/><circle cy="-10" r="7" fill="#fff"/><path d="M0-10l18-9" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
  function buildCards() {
    for (let i = 0; i < 2; i++) {
      const c = $('card' + i);
      c.innerHTML = `<div class="av">${avatar(i)}</div><div class="who"><p></p><small></small></div><div class="hp"><i></i><b></b></div><div class="meta"><span class="pips"></span><span class="chips"></span></div>`;
    }
  }
  let hudKey = '';
  function hud(force) {
    if (!world || !M) return;
    for (let i = 0; i < 2; i++) {
      const c = $('card' + i), t = world.tanks[i];
      if (!c.firstElementChild) continue;
      c.classList.toggle('turn', turn === i && phase !== 'between' && phase !== 'over');
      const sub = i === 1 && M.mode === 'bot' ? (M.level === 'adaptive' ? `Adaptive · ${E.skillName(save.skill)}` : `${LEVEL_NAMES[M.level]} bot`) : M.mode === 'practice' && i === 1 ? 'Never shoots' : '';
      const key = [i, M.names[i], sub, Math.ceil(t.hp), t.shield, t.burn ? t.burn.turns : 0, M.wins[i], M.need, M.mode].join('|');
      if (!force && hudKey.includes(`#${key}#`)) continue;
      hudKey = hudKey.replace(new RegExp(`#${i}\\|[^#]*#`), '') + `#${key}#`;
      c.querySelector('.who p').textContent = M.names[i];
      c.querySelector('.who small').textContent = sub;
      const bar = c.querySelector('.hp i');
      bar.style.width = clamp((t.hp / MAX) * 100, 0, 100) + '%';
      bar.classList.toggle('low', t.hp / MAX < 0.3);
      c.querySelector('.hp b').textContent = Math.ceil(t.hp);
      c.querySelector('.pips').innerHTML = M.mode === 'practice' ? (i === 1 ? '' : `<span class="chip">Targets ${M.targets}</span>`) : Array.from({ length: M.need }, (_, k) => `<i class="${k < M.wins[i] ? 'in' : ''}"></i>`).join('');
      c.querySelector('.chips').innerHTML = (t.shield > 0 ? `<span class="chip sh">Shield ${t.shield}</span>` : '') + (t.burn ? `<span class="chip burn">Burning ${t.burn.turns}</span>` : '');
    }
    const w = world.wind, arrow = $('windArrow');
    arrow.style.transform = `scale(${w < 0 ? -1 : 1}, 1) scaleX(${w ? 0.4 + 0.6 * Math.abs(w) / 12 : 0.3})`;
    arrow.style.opacity = w ? 1 : 0.35;
    $('windText').textContent = windText();
    $('wind').setAttribute('aria-label', w ? `Wind ${Math.abs(w)} to the ${w < 0 ? 'left' : 'right'}` : 'No wind');
  }
  const windText = () => (world.wind ? `${Math.abs(world.wind)} ${world.wind < 0 ? 'left' : 'right'}` : 'Calm');
  function status() {
    const el = $('status');
    if (!M || !world) { el.textContent = ''; return; }
    if (phase === 'aim' && human(turn)) {
      const name = solo() || M.mode === 'practice' ? 'Your turn' : `${M.names[turn]}'s turn`;
      el.innerHTML = `${name}${!save.tipped ? ' · drag from your tank to aim' : ''}`;
    } else if (phase === 'bot') el.textContent = `${M.names[turn]} is thinking…`;
    else el.textContent = '';
  }
  function banner(text, sub, ms) {
    const b = $('banner');
    b.innerHTML = `<span>${text}${sub ? `<small>${sub}</small>` : ''}</span>`;
    b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    void ms;
  }

  // ---------- the controls ----------
  const ammoText = (a) => (a === Infinity ? '∞' : a);
  function syncControls() {
    if (!world) return;
    const t = world.tanks[turn] || world.tanks[0], w = E.WEAPONS[t.weapon], ok = yourTurn();
    const a = Math.round(t.angle), p = Math.round(t.power);
    $('rAngle').value = a; $('rPower').value = p;
    $('oAngle').textContent = a; $('oPower').textContent = p;
    $('rAngle').style.setProperty('--fill', (a / 180) * 100 + '%');
    $('rPower').style.setProperty('--fill', ((p - 5) / 95) * 100 + '%');
    $('wIcon').innerHTML = A.icon(w.id);
    $('wName').textContent = w.name;
    $('wAmmo').textContent = ammoText(t.ammo[w.index]);
    $('fuel').firstElementChild.style.width = clamp(t.fuel, 0, E.FUEL) + '%';
    $('panel').classList.toggle('off', !ok);
    $('bFire').disabled = !ok || !(t.ammo[w.index] > 0);
    for (const id of ['rAngle', 'rPower']) $(id).disabled = !ok;
  }
  function syncMoveButtons() { $('bLeft').classList.toggle('on', holdDir < 0); $('bRight').classList.toggle('on', holdDir > 0); }
  const me = () => world.tanks[turn];
  function setAngle(v) { if (!yourTurn()) return; me().angle = clamp(Math.round(v), 0, 180); syncControls(); }
  function setPower(v) { if (!yourTurn()) return; me().power = clamp(Math.round(v), 5, 100); syncControls(); }
  function cycle(dir) {
    if (!yourTurn()) return;
    const t = me();
    let i = t.weapon;
    for (let k = 0; k < E.WEAPONS.length; k++) {
      i = (i + dir + E.WEAPONS.length) % E.WEAPONS.length;
      if (t.ammo[i] > 0) break;
    }
    t.weapon = i;
    S.click(); syncControls();
  }
  function recall() {
    if (!yourTurn() || !last[turn]) return;
    const t = me(), l = last[turn];
    t.angle = l.angle; t.power = l.power;
    if (t.ammo[l.weapon] > 0) t.weapon = l.weapon;
    S.click(); syncControls();
  }
  function humanFire() {
    if (!yourTurn()) return;
    holdDir = 0; syncMoveButtons();
    S.wake();
    save.tipped = true; store();
    launch(turn);
  }
  /** A button that keeps repeating while it is held. */
  function repeat(btn, fn) {
    let wait = 0, iv = 0;
    const stop = () => { clearTimeout(wait); clearInterval(iv); wait = iv = 0; };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); S.wake(); fn(); stop(); wait = setTimeout(() => { iv = setInterval(fn, 60); }, 380); });
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) btn.addEventListener(ev, stop);
    btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); } });
  }
  repeat($('aUp'), () => setAngle(me().angle + 1));
  repeat($('aDown'), () => setAngle(me().angle - 1));
  repeat($('pUp'), () => setPower(me().power + 1));
  repeat($('pDown'), () => setPower(me().power - 1));
  // "Angle up" lifts the barrel: towards 90 from both sides
  $('aUp').onclick = null;
  for (const [id, dir] of [['bLeft', -1], ['bRight', 1]]) {
    const b = $(id);
    const on = (e) => { e.preventDefault(); S.wake(); if (yourTurn()) { holdDir = dir; syncMoveButtons(); } };
    const off = () => { if (holdDir === dir) { holdDir = 0; syncMoveButtons(); } };
    b.addEventListener('pointerdown', on);
    for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, off);
  }
  $('rAngle').addEventListener('input', (e) => setAngle(+e.target.value));
  $('rPower').addEventListener('input', (e) => setPower(+e.target.value));
  $('wPrev').onclick = () => cycle(-1);
  $('wNext').onclick = () => cycle(1);
  $('wPick').onclick = openArms;
  $('bRecall').onclick = recall;
  $('bFire').onclick = humanFire;

  // aiming by dragging on the field
  let dragging = false;
  const fieldPos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]; };
  function dragAim(e) {
    const t = me(), [x, y] = fieldPos(e), dx = x - t.x, dy = t.y - E.PIVOT - y, d = Math.hypot(dx, dy);
    let a = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (a < 0) a = dx >= 0 ? 0 : 180;
    t.angle = clamp(Math.round(a), 0, 180);
    t.power = clamp(Math.round((d - 16) / 2.1), 5, 100);
    syncControls();
  }
  cv.addEventListener('pointerdown', (e) => {
    S.wake();
    if (!yourTurn()) return;
    const t = me(), [x, y] = fieldPos(e);
    if (Math.hypot(x - t.x, y - (t.y - 14)) > 190) return;
    dragging = true;
    cv.setPointerCapture(e.pointerId);
    dragAim(e);
  });
  cv.addEventListener('pointermove', (e) => { if (dragging && yourTurn()) dragAim(e); });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, () => { dragging = false; });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (sheetOpen()) return;
    const k = e.key, big = e.shiftKey ? 5 : 1, tag = document.activeElement && document.activeElement.tagName;
    if (k === 'm' || k === 'M') { toggleSound(); return; }
    if (k === 'f' || k === 'F') { toggleFast(); return; }
    if (!yourTurn()) return;
    if (k === 'ArrowLeft') { e.preventDefault(); setAngle(me().angle + big); } else if (k === 'ArrowRight') { e.preventDefault(); setAngle(me().angle - big); } else if (k === 'ArrowUp') { e.preventDefault(); setPower(me().power + big); } else if (k === 'ArrowDown') { e.preventDefault(); setPower(me().power - big); } else if (k === 'a' || k === 'A') { if (!e.repeat) { holdDir = -1; syncMoveButtons(); } } else if (k === 'd' || k === 'D') { if (!e.repeat) { holdDir = 1; syncMoveButtons(); } } else if (k === 'q' || k === 'Q') cycle(-1);
    else if (k === 'e' || k === 'E') cycle(1);
    else if (k === 'w' || k === 'W') openArms();
    else if (k === 'r' || k === 'R') recall();
    else if ((k === ' ' || k === 'Enter') && tag !== 'BUTTON') { e.preventDefault(); humanFire(); }
  });
  document.addEventListener('keyup', (e) => {
    if ((e.key === 'a' || e.key === 'A') && holdDir < 0) { holdDir = 0; syncMoveButtons(); }
    if ((e.key === 'd' || e.key === 'D') && holdDir > 0) { holdDir = 0; syncMoveButtons(); }
  });

  function toggleSound() { save.sound = !save.sound; S.mute(!save.sound); $('bSound').setAttribute('aria-pressed', String(save.sound)); store(); S.wake(); }
  function toggleFast() { save.fast = !save.fast; $('bFast').setAttribute('aria-pressed', String(save.fast)); store(); }
  $('bSound').onclick = toggleSound;
  $('bFast').onclick = toggleFast;

  // ---------- popups ----------
  const pick = { ...save };
  function seg(name) {
    const box = document.querySelector(`.seg[data-opt="${name}"]`);
    box.innerHTML = OPTIONS[name].map(([v, label]) => {
      const stars = name === 'level' ? starRow(v === 'adaptive' ? Math.max(...[1, 2, 3, 4, 5].map((i) => save.stars[i] || 0), 0) && save.stars[5] || 0 : save.stars[E.LEVELS.indexOf(v) + 1] || 0) : '';
      return `<button type="button" data-v="${v}" class="${String(pick[name]) === String(v) ? 'on' : ''}">${label}${stars}</button>`;
    }).join('');
  }
  function refreshNew() {
    for (const n of Object.keys(OPTIONS)) seg(n);
    $('levelRow').hidden = pick.mode !== 'bot';
    $('oMatch').parentElement.hidden = pick.mode === 'practice';
    $('newHint').textContent = pick.mode === 'bot' ? LEVEL_TEXT[pick.level] + (pick.level === 'adaptive' ? ` Right now: ${E.skillName(save.skill)}.` : '') : MODE_HINT[pick.mode];
  }
  document.querySelectorAll('.seg').forEach((box) => box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const name = box.dataset.opt, raw = b.dataset.v;
    pick[name] = name === 'rounds' ? +raw : raw;
    S.click();
    refreshNew();
  }));
  function openNew() {
    Object.assign(pick, { mode: save.mode, level: save.level, rounds: save.rounds, wind: save.wind, land: save.land });
    refreshNew();
    $('bBack').hidden = !(M && !M.over);
    $('newSheet').showModal();
    $('bPlay').focus();
  }
  $('bNew').onclick = openNew;
  $('bPlay').onclick = () => {
    S.wake();
    Object.assign(save, { mode: pick.mode, level: pick.level, rounds: pick.rounds, wind: pick.wind, land: pick.land });
    store();
    $('newSheet').close();
    startMatch();
  };
  $('bBack').onclick = () => $('newSheet').close();
  $('bRules').onclick = () => { $('rules').innerHTML = RULES.map((r) => `<li><span>${r}</span></li>`).join(''); $('rulesSheet').showModal(); };
  $('bGot').onclick = () => $('rulesSheet').close();
  function openArms() {
    const t = me();
    $('arms').innerHTML = E.WEAPONS.map((w) => `<button type="button" class="arm${t.weapon === w.index ? ' on' : ''}" data-i="${w.index}"${t.ammo[w.index] > 0 ? '' : ' disabled'}><span class="ic">${A.icon(w.id)}</span><b>${w.name}<em>${ammoText(t.ammo[w.index])}</em></b><small>${w.blurb}</small></button>`).join('');
    $('armSheet').showModal();
  }
  $('arms').addEventListener('click', (e) => {
    const b = e.target.closest('.arm');
    if (!b || !yourTurn()) return;
    me().weapon = +b.dataset.i;
    S.click(); syncControls();
    $('armSheet').close();
  });
  $('bArmClose').onclick = () => $('armSheet').close();
  document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => { if (e.target === d && d.id !== 'overSheet') d.close(); }));
  document.addEventListener('visibilitychange', () => S.sleep(document.hidden));

  // ---------- drawing ----------
  function draw(dt) {
    if (!world || !backdrop) return;
    g.setTransform(px, 0, 0, px, 0, 0);
    g.save();
    if (fx.shake > 0.3 && !motion.matches) g.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake);
    const T = A.THEMES[theme];
    g.drawImage(backdrop, 0, 0, W, H);
    for (const c of fx.clouds) A.cloud(g, c.x, c.y, c.s, T.cloud, theme === 'night' ? 0.35 : 0.8);
    if (world.wind) {
      g.strokeStyle = theme === 'night' ? 'rgba(180,200,255,.22)' : 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; g.lineCap = 'round';
      for (const s of fx.streaks) { g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x + Math.sign(world.wind) * s.l, s.y); g.stroke(); }
    }
    if (dirty && gctx) { A.drawGround(gctx, world.top, scorch, theme, specks, px); dirty = false; }
    if (ground) g.drawImage(ground, 0, 0, W, H);
    // where the last shells landed
    for (let i = 0; i < 2; i++) {
      const l = lastHit[i];
      if (!l || !human(i)) continue;
      g.strokeStyle = A.PAINT[i].light; g.lineWidth = 3; g.lineCap = 'round'; g.globalAlpha = 0.85;
      const y = Math.min(l.y, groundY(l.x)) - 2;
      g.beginPath(); g.moveTo(l.x - 6, y - 6); g.lineTo(l.x + 6, y + 6); g.moveTo(l.x + 6, y - 6); g.lineTo(l.x - 6, y + 6); g.stroke();
      g.globalAlpha = 1;
    }
    drawTanks();
    for (const p of sim ? sim.projectiles : []) {
      if (p.tr && p.tr.length > 3) {
        g.lineCap = 'round'; g.lineJoin = 'round';
        const n = p.tr.length / 2;
        for (let k = 1; k < n; k++) {
          g.strokeStyle = p.w.color; g.globalAlpha = (k / n) * 0.7; g.lineWidth = 1 + (k / n) * 2.4;
          g.beginPath(); g.moveTo(p.tr[k * 2 - 2], p.tr[k * 2 - 1]); g.lineTo(p.tr[k * 2], p.tr[k * 2 + 1]); g.stroke();
        }
        g.globalAlpha = 1;
      }
      A.drawShell(g, p, p.vx, p.vy);
      if (p.y < 6 && p.w.kind !== 'jump') {
        g.fillStyle = '#fff'; g.globalAlpha = 0.9; g.beginPath(); g.moveTo(p.x, 4); g.lineTo(p.x - 7, 16); g.lineTo(p.x + 7, 16); g.closePath(); g.fill(); g.globalAlpha = 1;
      }
    }
    for (const f of fx.flashes) {
      const k = f.t / f.life, r = f.r * (0.6 + k * 0.7), gr = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
      gr.addColorStop(0, `rgba(255,255,255,${1 - k})`); gr.addColorStop(0.35, `rgba(255,214,90,${0.9 * (1 - k)})`); gr.addColorStop(0.75, `rgba(255,110,40,${0.6 * (1 - k)})`); gr.addColorStop(1, 'rgba(255,80,20,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(f.x, f.y, r, 0, 6.3); g.fill();
    }
    for (const r of fx.rings) {
      const k = r.t / r.life;
      g.strokeStyle = r.color; g.globalAlpha = 1 - k; g.lineWidth = 3 * (1 - k) + 1;
      g.beginPath(); g.arc(r.x, r.y, r.r1 * Math.sqrt(k), 0, 6.3); g.stroke(); g.globalAlpha = 1;
    }
    for (const p of fx.parts) {
      const k = p.life / p.max;
      if (p.kind === 'smoke') { g.globalAlpha = 0.5 * k; g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.size, 0, 6.3); g.fill(); } else if (p.kind === 'ember') { g.globalAlpha = k; g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.size * k, 0, 6.3); g.fill(); } else { g.globalAlpha = Math.min(1, k * 1.6); g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.size * (0.5 + k * 0.5), 0, 6.3); g.fill(); }
    }
    g.globalAlpha = 1;
    if (yourTurn()) drawAim(me(), turn);
    g.textAlign = 'center';
    for (const p of fx.pops) {
      const k = p.t / p.life, y = p.y - k * 28, a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
      g.globalAlpha = a; g.font = `700 ${p.big ? 21 : 15}px Fredoka, Geist, sans-serif`; g.lineWidth = 4; g.strokeStyle = 'rgba(20,24,40,.75)'; g.lineJoin = 'round';
      g.strokeText(p.text, p.x, y); g.fillStyle = p.color; g.fillText(p.text, p.x, y);
    }
    g.globalAlpha = 1;
    g.restore();
  }
  function drawTanks() {
    const flyers = new Map();
    for (const p of sim ? sim.projectiles : []) if (p.w.kind === 'jump') flyers.set(p.owner, p);
    world.tanks.forEach((t, i) => {
      const fly = flyers.get(i);
      let tank = t, tilt = fx.tilt[i];
      if (fly) {
        tank = { x: fly.x, y: fly.y + E.PIVOT, angle: t.angle };
        tilt = Math.atan2(fly.vy, Math.abs(fly.vx)) * 0.2 * Math.sign(fly.vx || 1);
        for (let k = 0; k < 2; k++) part({ x: fly.x + (Math.random() - 0.5) * 8, y: fly.y + 16, vx: (Math.random() - 0.5) * 40, vy: 120 + Math.random() * 80, life: 0.35, size: 4 + Math.random() * 3, color: k ? '#ffd25a' : '#ff8a3a', grav: 0, kind: 'ember' });
      }
      A.drawTank(g, tank, i, tilt, { recoil: fx.recoil[i] * 5, flash: fx.flash[i], shield: t.shield, dead: !t.alive });
      if (t.alive && !fly) {
        const bw = 38, hx = t.x - bw / 2, hy = t.y - 48;
        g.fillStyle = 'rgba(20,24,40,.6)'; A.rr(g, hx - 1.5, hy - 1.5, bw + 3, 8, 4); g.fill();
        g.fillStyle = t.hp / MAX < 0.3 ? '#ff5a3c' : A.PAINT[i].body; A.rr(g, hx, hy, Math.max(2, (bw * t.hp) / MAX), 5, 2.5); g.fill();
        if (turn === i && (phase === 'aim' || phase === 'bot')) {
          const bob = Math.sin(fx.t * 6) * 2.5;
          g.fillStyle = A.PAINT[i].light; g.strokeStyle = 'rgba(20,24,40,.7)'; g.lineWidth = 2;
          g.beginPath(); g.moveTo(t.x, hy - 7 + bob); g.lineTo(t.x - 6, hy - 16 + bob); g.lineTo(t.x + 6, hy - 16 + bob); g.closePath(); g.stroke(); g.fill();
        }
        if (E.isBuried(world, t)) { g.font = '700 12px Fredoka, sans-serif'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(20,24,40,.8)'; g.strokeText('Buried!', t.x, hy - 20); g.fillStyle = '#ffd24a'; g.fillText('Buried!', t.x, hy - 20); }
      }
    });
  }
  function drawAim(t, i) {
    const a = (t.angle * Math.PI) / 180, ux = Math.cos(a), uy = -Math.sin(a), px0 = t.x, py0 = t.y - E.PIVOT;
    const len = 34 + t.power * 1.5;
    g.save();
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(20,24,40,.35)'; g.lineWidth = 5; g.setLineDash([1, 9]);
    g.beginPath(); g.moveTo(px0 + ux * E.BARREL, py0 + uy * E.BARREL); g.lineTo(px0 + ux * len, py0 + uy * len); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(px0 + ux * E.BARREL, py0 + uy * E.BARREL); g.lineTo(px0 + ux * len, py0 + uy * len); g.stroke();
    g.setLineDash([]);
    g.fillStyle = A.PAINT[i].light; g.strokeStyle = 'rgba(20,24,40,.7)'; g.lineWidth = 2;
    g.beginPath(); g.arc(px0 + ux * len, py0 + uy * len, 5.5, 0, 6.3); g.fill(); g.stroke();
    // a little protractor
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.5;
    g.beginPath(); g.arc(px0, py0, 40, 0, -a, true); g.stroke();
    g.font = '700 13px Fredoka, Geist, sans-serif'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(20,24,40,.8)'; g.lineJoin = 'round';
    const lx = px0 + ux * (len + 20), ly = py0 + uy * (len + 20) + 4, txt = `${Math.round(t.angle)}° · ${Math.round(t.power)}`;
    g.strokeText(txt, lx, ly); g.fillStyle = '#fff'; g.fillText(txt, lx, ly);
    g.restore();
  }

  // ---------- the loop ----------
  let lastTs = 0, hudTick = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    if (!hold()) {
      update(motion.matches ? dt : dt);
      hudTick += dt;
      if (hudTick > 0.12) { hudTick = 0; hud(); if (yourTurn() || phase === 'bot') syncControls(); }
    }
    draw(dt);
  }

  // ---------- start ----------
  $('bSound').setAttribute('aria-pressed', String(save.sound));
  $('bFast').setAttribute('aria-pressed', String(save.fast));
  S.mute(!save.sound);
  M = null;
  newWorld();
  buildCards();
  for (let i = 0; i < 2; i++) $('card' + i).innerHTML = `<div class="av">${avatar(i)}</div><div class="who"><p>${i ? 'Rival' : 'You'}</p><small></small></div><div class="hp"><i style="width:100%"></i><b>${MAX}</b></div><div class="meta"></div>`;
  fit();
  phase = 'idle';
  syncControls();
  $('windText').textContent = 'Calm';
  requestAnimationFrame(frame);
  openNew();
  window.addEventListener('pointerdown', () => S.wake(), { once: true });
  // handy for tests and for people who like to peek
  window.CraterDuel = { get world() { return world; }, get phase() { return phase; }, get match() { return M; }, get sim() { return sim; } };
})();
