/* Bumper Cup: the loop, controls, match events turned into noise and light, replays, HUD and menus. */
(() => {
  'use strict';
  const { min, max, abs, hypot, sin, cos, atan2, floor, random, PI } = Math;
  const $ = (id) => document.getElementById(id), stage = $('stage'), E = BC, lerp = E.lerp, clamp = E.clamp, S = Club.save, fx = Snd.fx;
  const LEVELS = { easy: ['Easy', .1], medium: ['Medium', .38], hard: ['Hard', .68], elite: ['Elite', 1], adaptive: ['Adaptive', null] };
  const view = new View($('cv'), $('gl')), Q = new URLSearchParams(location.search), DEBUG = Q.has('debug');
  const pickOf = (a) => a[floor(random() * a.length)];

  // ---------- settings ----------
  const GFX = 'bumper-cup-gfx'; let gfx = { q: (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 2, mine: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
  try { Object.assign(gfx, JSON.parse(localStorage.getItem(GFX) || '{}')); } catch { /* private mode */ }
  const setGfx = (o) => { Object.assign(gfx, o); try { localStorage.setItem(GFX, JSON.stringify(gfx)); } catch { /* private mode */ } view.calm = gfx.calm; view.quality(gfx.q); };

  // ---------- state ----------
  let mode = 'title', m = null, kind = 'demo', rival = 0, acc = 0, scale = 1, stop = 0, slow = 0, tape = null, rec = [], recGoal = -1, waitReplay = false, done = false, endIn = 0, paused = false, startAt = 0, cfg = null;
  const prev = { b: null, c: [] };
  const toast = (s) => { const t = $('toast'); t.textContent = s; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2600); };
  const tintOf = (p) => Art.PAINTS[p].tint;
  const far = (a, b) => { const p = Art.rgb(tintOf(a)), q = Art.rgb(tintOf(b)); return hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  /** The rival's own paint, unless it looks like the player's. */
  const unlike = (mine, want) => far(mine, want) > 110 ? want : ['sky', 'tomato', 'lime', 'grape'].find((p) => far(mine, p) > 170);

  function setup(c) {
    cfg = c; kind = c.kind; m = new E.Match({ arena: c.arena, secs: c.secs ?? 120, first: c.first ?? 5, seed: (random() * 1e9) | 0, endless: c.kind === 'demo', cars: c.cars });
    const A = m.cars.find((q) => q.team === 0), B = m.cars.find((q) => q.team === 1); view.load(m, [tintOf(A.paint), tintOf(B.paint)]); stage.style.setProperty('--me', tintOf(A.paint)); stage.style.setProperty('--them', tintOf(B.paint)); view.hot = Art.rgb(tintOf(A.paint)).map((v) => v / 255);
    acc = 0; scale = 1; stop = slow = 0; tape = null; rec = []; recGoal = -1; waitReplay = false; done = false; endIn = 0; snap(); view.shake = view.flash = view.impact = view.blur = 0; view.wantBlur = 0; view.wantSat = 1; view.shocks = []; view.tape = 0; stage.classList.remove('tape'); $('rep').hidden = true; $('call').textContent = ''; $('feed').textContent = ''; view.cam.kick = 0;
    board(true);
  }
  const mine = () => ({ ...S.pick, name: 'You', num: '1' });
  function demo() { const ids = Object.keys(E.ARENAS), bodies = Object.keys(Art.BODIES), other = pickOf(Club.RIVALS); setup({ kind: 'demo', arena: cfg?.kind !== 'demo' && cfg ? cfg.arena : pickOf(ids), cars: [{ team: 0, bot: .9, info: mine() }, { team: 1, bot: .9, info: { body: pickOf(bodies), paint: unlike(S.pick.paint, other.paint), trail: 'flame', boom: 'confetti', name: '', num: '7' } }] }); Snd.music('menu'); frameCam(0, true); }
  function cupMatch(i) { const r = Club.RIVALS[i]; rival = i; return { kind: 'cup', arena: r.arena, cars: [{ team: 0, bot: null, info: mine() }, { team: 1, bot: r.sk, info: { body: r.body, paint: unlike(S.pick.paint, r.paint), trail: ['flame', 'flame', 'floss', 'flame', 'volt', 'stars', 'frost', 'frost', 'flame', 'stars', 'volt', 'rainbow'][i], boom: pickOf(Object.keys(Club.BOOMS)), name: r.name, num: String(i + 2) } }] }; }
  function quickMatch() {
    const q = S.quick, sk = q.bot === 'adaptive' ? S.adapt : LEVELS[q.bot][1], names = Club.RIVALS.slice().sort(() => random() - .5), foe = names[0], paint = unlike(S.pick.paint, foe.paint), cars = [{ team: 0, bot: null, info: mine() }, { team: 1, bot: sk, info: { ...foe, paint, trail: pickOf(Object.keys(Club.TRAILS)), boom: pickOf(Object.keys(Club.BOOMS)), num: '7' } }];
    if (q.team === 2) cars.push({ team: 0, bot: max(.35, sk), info: { body: pickOf(Object.keys(Art.BODIES)), paint: S.pick.paint, trail: 'flame', boom: S.pick.boom, name: 'Mate', num: '2' } }, { team: 1, bot: sk, info: { ...names[1], paint, trail: 'flame', boom: 'confetti', num: '8' } });
    return { kind: 'quick', arena: q.arena, first: q.first, cars };
  }
  const duoMatch = () => ({ kind: 'duo', arena: S.quick.arena, first: S.quick.first, cars: [{ team: 0, bot: null, info: { ...mine(), name: 'Left' } }, { team: 1, bot: null, info: { body: S.pick.body === 'dodgem' ? 'bean' : 'dodgem', paint: unlike(S.pick.paint, 'sky'), trail: 'flame', boom: 'fireworks', name: 'Right', num: '2' } }] });

  // ---------- what is on screen: the match now, or a moment of the tape ----------
  const pack = (c) => ({ x: c.x, y: c.y, a: c.a, f: c.f, spun: c.spin > 0 ? c.spun : 0, vx: c.vx, vy: c.vy });
  function snap() { prev.b = { x: m.ball.x, y: m.ball.y, rot: m.ball.rot }; prev.c = m.cars.map(pack); }
  function now(k) {
    const b = m.ball, p = prev.b, jump = hypot(b.x - p.x, b.y - p.y) > 120, i = (a, q) => jump ? q : lerp(a, q, k);
    return { ball: { x: i(p.x, b.x), y: i(p.y, b.y), rot: i(p.rot, b.rot), vx: b.vx, vy: b.vy, fire: b.fire, last: b.last ? b.last.team : null }, cars: m.cars.map((c, n) => { const q = prev.c[n], j = hypot(c.x - q.x, c.y - q.y) > 90, spun = c.spin > 0 ? c.spun : 0; return { src: c, x: j ? c.x : lerp(q.x, c.x, k), y: j ? c.y : lerp(q.y, c.y, k), a: c.f === q.f ? q.a + E.wrap(c.a - q.a) * k : c.a, f: c.f, spun: spun && q.spun < spun ? lerp(q.spun, spun, k) : spun, vx: c.vx, vy: c.vy, on: c.on, out: c.out > 0, boosting: c.boosting && mode !== 'over', sonic: c.sonic, hype: c.hype }; }) };
  }
  const record = (ev) => { const b = m.ball; rec.push({ b: { x: b.x, y: b.y, rot: b.rot, vx: b.vx, vy: b.vy, fire: b.fire, last: b.last ? b.last.team : null }, c: m.cars.map((c) => ({ src: c, x: c.x, y: c.y, a: c.a, f: c.f, spun: c.spin > 0 ? c.spun : 0, vx: c.vx, vy: c.vy, on: c.on, out: c.out > 0, boosting: c.boosting, sonic: c.sonic, hype: c.hype })), ev }); if (rec.length > 300 && recGoal < 0) rec.shift(); };

  // ---------- events ----------
  const human = (c) => c && c.bot === null && kind !== 'demo', loud = () => mode === 'play';
  const call = (big, small = '', col = 'var(--sun)', cls = '', ms = 1500, fs = '') => { if (!loud()) return; const d = document.createElement('div'); d.className = cls; const b = document.createElement('b'); b.style.setProperty('--c', col); if (fs) b.style.setProperty('--fs', fs); [...big].forEach((ch, i) => { const s = document.createElement('i'); s.style.setProperty('--i', i); s.textContent = ch === ' ' ? '\u00a0' : ch; b.append(s); }); d.append(b); if (small) { const q = document.createElement('small'); q.textContent = small; d.append(q); } $('call').replaceChildren(d); clearTimeout(call.t); call.t = setTimeout(() => { d.classList.add('bye'); call.t = setTimeout(() => d.remove(), 260); }, ms); };
  const feed = (s, col) => { if (!loud()) return; const p = document.createElement('p'); p.textContent = s; p.style.setProperty('--c', col); $('feed').append(p); while ($('feed').children.length > 2) $('feed').firstChild.remove(); setTimeout(() => p.remove(), 1700); };
  const kmh = (v) => Math.round(v * .096);

  function happen(e, replay = false) {
    const L = view.L, snd = (k, a) => { if (kind !== 'demo' && !paused) fx(k, a); }, team = (c) => view.tints[c.team], l = e.c && view.look(e.c);
    switch (e.t) {
      case 'count': call(String(e.n), '', '#fff2d4', 'n', 800); snd('count'); break;
      case 'go': call('Go!', '', '#8bf05a', 'n', 700); snd('go'); hint(); break;
      case 'toss': FX.ring(e.x, e.y, 190, '#ffbe1a', 16, .45, { flat: .3 }); FX.dust(e.x, e.y, 0, -1, L.dust, 12, 300); FX.sparks(e.x, e.y, 0, -1, '#ffd23e', 16, 800, 5); snd('toss'); view.shock(e.x, e.y, .5); break;
      case 'hit': {
        const p = clamp(e.rel / 1700, 0, 1), c = team(e.c); view.squash(atan2(e.ny, e.nx), .2 + p); if (l) l.sv += 3 + p * 5; FX.sparks(e.x, e.y, e.nx, e.ny, mixHot(c), 4 + p * 14, 300 + p * 700, 5); if (p > .25) FX.ring(e.x, e.y, 60 + p * 130, '#ffffff', 10 + p * 8, .28); if (p > .35) FX.flash(e.x, e.y, 30 + p * 60, '#fff6d0', .12);
        if (e.full) {
          FX.flash(e.x, e.y, 260, '#ffffff', .25); FX.ring(e.x, e.y, 420, '#ff3d9a', 34, .5); FX.ring(e.x, e.y, 640, '#ffb11f', 26, .7); FX.stars(e.x, e.y, 16, ['#ffd23e', '#ff3d9a', '#ffffff'], 900); view.hot = Art.rgb(c).map((v) => v / 255); view.shock(e.x, e.y, 1.8, { life: .9 }); view.impact = .11; view.ca = .05; view.bump(.75); view.cam.kick = .16; view.cheer[e.c.team] = 1.2; stop = .13; slow = .34; call('Screamer!', '', '#ff6cb4', '', 900, 'clamp(40px,11vw,130px)'); snd('screamer'); buzz(40);
        } else { if (e.flip) { view.shock(e.x, e.y, .45 + p * .6); view.ca = max(view.ca, .012 * p); view.bump(.14 + p * .24); if (!replay) stop = max(stop, .025 + p * .05); snd('flipHit'); FX.stars(e.x, e.y, 4, ['#ffd23e', '#ffffff'], 420); } else view.bump(p * .18); }
        snd('hit', p); if (human(e.c)) buzz(8 + p * 16); break;
      }
      case 'bounce': { const p = clamp(e.v / 1500, 0, 1); view.squash(atan2(e.ny, e.nx), p * .8); if (e.kind === 'ground') { FX.dust(e.x, e.y, e.nx, e.ny, L.dust, 3 + p * 7, 120 + p * 240); if (p > .5) { FX.chunks(e.x, e.y, L.chunk, 6, 380); view.bump(p * .12); } } else if (e.kind === 'wall') { FX.ring(e.x, e.y, 70 + p * 150, '#ffffff', 8, .3, { flat: .34, tilt: atan2(e.ny, e.nx) + PI / 2 }); } if (e.kind === 'net') { view.net = { side: e.x < 200 ? 0 : 1, t: 1 }; } snd('bounce', p); break; }
      case 'post': FX.sparks(e.x, e.y, e.nx, e.ny, '#ffd23e', 20, 900, 6); FX.ring(e.x, e.y, 200, CREAM_, 14, .4); view.shock(e.x, e.y, .7); view.bump(.35); snd('post'); if (!replay && e.v > 350) { feed('Off the post!', '#fff2d4'); view.cheer = [.5, .5]; } break;
      case 'jump': FX.dust(e.c.x - e.nx * 26, e.c.y - e.ny * 26, e.nx, e.ny, L.dust, 8, 240); FX.ring(e.c.x - e.nx * 26, e.c.y - e.ny * 26, 80, '#ffffff', 7, .25, { flat: .28, tilt: atan2(e.ny, e.nx) + PI / 2 }); l.sv -= 7; if (near(e.c)) snd('jump'); break;
      case 'jump2': FX.ring(e.c.x, e.c.y + 22, 90, team(e.c), 9, .3, { flat: .3 }); l.sv -= 6; if (near(e.c)) snd('jump2'); break;
      case 'flip': FX.ring(e.c.x, e.c.y, 110, team(e.c), 10, .3); for (let i = 0; i < 6; i++) FX.sparks(e.c.x, e.c.y, -e.dx, -e.dy, team(e.c), 2, 500, 5); if (near(e.c)) snd('flip'); break;
      case 'land': { const p = clamp(e.v / 900, 0, 1); l.sv += 5 + p * 9; FX.dust(e.c.x - e.nx * 26, e.c.y - e.ny * 26, e.nx, e.ny, L.dust, 3 + p * 8, 160 + p * 200); if (p > .6 && e.ny < -.7) FX.chunks(e.c.x, e.c.y + 24, L.chunk, 5, 300); if (near(e.c)) snd('land', p); break; }
      case 'scrape': FX.sparks(e.x, e.y, e.nx, e.ny, '#ffd23e', 9, 500, 4); l.sv += 5; if (near(e.c)) snd('clash', .2); break;
      case 'sonic': FX.ring(e.c.x, e.c.y, 170, CREAM_, 12, .35, { flat: .4, tilt: atan2(e.c.vy, e.c.vx) + PI / 2 }); if (human(e.c)) { snd('sonic'); view.shock(e.c.x, e.c.y, .5); } break;
      case 'pad': FX.ring(e.p.x, e.p.y, e.p.big ? 170 : 90, '#ffbe1a', 10, .35); FX.sparks(e.p.x, e.p.y, e.p.nx, e.p.ny, '#ffd23e', e.p.big ? 18 : 7, 500, 5); if (human(e.c)) snd('pad', e.p.big); break;
      case 'clash': { const p = clamp(e.v / 1600, 0, 1); FX.sparks(e.x, e.y, 0, -1, '#ffd23e', 6 + p * 16, 700, 6); FX.ring(e.x, e.y, 90 + p * 100, '#ffffff', 10, .28); for (const c of [e.a, e.b]) view.look(c).sv += 6 + p * 8; view.bump(.12 + p * .3); if (!replay) stop = max(stop, p * .05); snd('clash', p); break; }
      case 'demo': FX.wreck(e.x, e.y, e.c.paint, e.vx, e.vy); view.shock(e.x, e.y, 1.5); view.bump(.8); view.flash = .5; view.ca = .035; view.cam.kick = .1; view.cheer[e.by.team] = 1; snd('demo'); if (!replay) { stop = .1; slow = .4; if (human(e.c)) { feed('Wrecked!', '#ff8a7a'); buzz(60); } else feed(human(e.by) ? 'Demolition!' : `${e.by.name} wrecks ${e.c.name || 'a car'}!`, '#ffbe1a'); } break;
      case 'spawn': FX.flash(e.c.x, e.c.y, 110, team(e.c), .3); FX.ring(e.c.x, e.c.y, 160, '#ffffff', 10, .4); view.cos.delete(e.c.id); break;
      case 'shot': if (!replay) view.cheer[e.c.team] = max(view.cheer[e.c.team], .6); break;
      case 'save': if (!replay) { view.cheer[e.c.team] = 1; feed(e.epic ? 'Epic save!' : 'Save!', '#5fe8d0'); if (e.epic) { slow = .22; view.shock(e.x, e.y, .9); } snd('save'); } break;
      case 'goal': {
        const T = view.tints[e.team], side = e.team ? 0 : 1, c = e.car || m.cars.find((q) => q.team === e.team), x = side ? m.A.W + 40 : -40; FX.boom(c.boom || 'confetti', x, e.y, T, side ? -1 : 1, (k) => snd(k)); view.shock(x, e.y, 2.4, { life: 1.25, size: 1.5 }); view.shock(x, e.y, 1.1, { life: .8 }); view.flash = 1; view.ca = .06; view.bump(1); view.party = side; view.partyT = 3.2; view.hot = Art.rgb(T).map((v) => v / 255); view.impact = .1; view.cheer[e.team] = 2.4; view.net = { side, t: 1.4 };
        if (replay) break; const good = kind === 'duo' || e.team === 0; snd(good ? 'goal' : 'concede'); buzz(good ? 90 : 40); if (kind !== 'demo') { const who = e.own ? 'Own goal' : c.name === 'You' ? 'You score' : `${c.name} scores`, how = e.own ? '' : e.fire ? 'a screamer' : e.airborne ? 'from the air' : e.far > m.A.W * .62 ? 'from way back' : ''; call('Goal!', `${who}${how ? ' ' + how : ''} · ${kmh(e.v)} km/h`, T, '', 2100); board(); const s = $(e.team ? 'scB' : 'scA').parentNode; s.classList.remove('hit'); void s.offsetWidth; s.classList.add('hit'); }
        scale = .2; slow = 1; recGoal = rec.length; waitReplay = kind !== 'demo'; view.wantSat = 1.25; break;
      }
      case 'golden': call('Golden goal', 'Next one wins it', '#ffbe1a', '', 1700, 'clamp(34px,10vw,120px)'); Snd.music('play', 2); break;
      case 'last10': feed('Ten seconds!', '#ff8a7a'); Snd.music('play', 2); break; case 'tick': snd('tick'); break;
      case 'end': finish(e.win); break;
    }
  }
  const CREAM_ = '#fff2d4', mixHot = (c) => Art.mix(c, '#fff3b0', .45), near = (c) => human(c) || (kind !== 'demo' && abs(c.x - view.cam.x) < view.W / view.cam.z / 2), buzz = (n) => { if (touch && !gfx.calm) try { navigator.vibrate?.(n); } catch { /* not allowed */ } };

  // ---------- time ----------
  function advance(dt) {
    if (paused) return;
    if (stop > 0) { stop -= dt; view.step(dt * .1, dt); return; }
    slow = max(0, slow - dt); const goal = m.state === 'goal' && !tape; scale += ((slow > 0 ? (goal ? .2 : .32) : 1) - scale) * min(1, dt * (slow > 0 ? 22 : 5)); if (goal && slow <= 0) scale = min(scale, .8);
    if (tape) { const k = dt * tape.rate; runTape(dt); FX.step(k); view.step(k, dt); return; }
    const sdt = dt * scale; acc += sdt;
    while (acc >= E.STEP) {
      acc -= E.STEP; if (waitReplay && m.state === 'goal' && m.t <= E.STEP * 2) { waitReplay = false; if (startTape()) return; }
      snap(); feedInput(); m.step(); const ev = m.ev; m.ev = []; for (const e of ev) happen(e); if (kind !== 'demo' && (floor(m.clock * 120) & 1 || ev.length)) record(ev.filter((e) => ['hit', 'goal', 'post', 'jump', 'flip', 'jump2', 'bounce', 'demo', 'clash', 'land'].includes(e.t))); if (m.state === 'play' && recGoal >= 0) { rec = []; recGoal = -1; view.wantSat = 1; }
    }
    FX.step(sdt); view.step(sdt, dt); const c = view.cam; FX.weather(view.L.air, c.x, c.y, view.W / c.z, view.H / c.z, view.L.dust, sdt); skids(sdt); if (done && (endIn -= dt) <= 0) { done = false; results(); }
  }
  function skids(dt) { for (const c of m.cars) if (c.on && c.skid > .25 && random() < dt * 50) { const q = m.A.at(c.s); FX.dust(q.x, q.y, q.nx, q.ny, view.L.dust, 2, 200); if (human(c)) fx('skid'); } }

  // ---------- replay ----------
  function startTape() { if (recGoal < 30) return false; const from = max(0, recGoal - 165); tape = { i: from, end: min(rec.length - 1, recGoal + 34), goal: recGoal, rate: 1, last: from }; view.tape = 1; stage.classList.add('tape'); $('rep').hidden = false; $('call').textContent = ''; view.ballTail.clear(); view.cos.clear(); FX.reset(); view.party = -1; view.shocks = []; view.lastRot = undefined; fx('tape'); view.wantSat = 1.1; skipAt = performance.now() + 350; tapeCam(0, true); return true; }
  function runTape(dt) {
    const g = tape.goal - tape.i; tape.rate += ((g < 24 && g > -8 ? .28 : g <= -8 ? .5 : .9) - tape.rate) * min(1, dt * 9); tape.i += dt * 60 * tape.rate;
    while (tape.last < min(floor(tape.i), tape.end)) { tape.last++; for (const e of rec[tape.last].ev) happen(e, true); } if (tape.i >= tape.end) endTape();
  }
  let skipAt = 0; const skip = () => { if (tape && performance.now() > skipAt) endTape(); };
  function endTape() { tape = null; rec = []; recGoal = -1; view.tape = 0; view.wantSat = 1; view.wantBlur = 0; stage.classList.remove('tape'); $('rep').hidden = true; FX.reset(); view.cos.clear(); view.ballTail.clear(); view.party = -1; view.lastRot = undefined; m.t = 0; m.step(); for (const e of m.ev.splice(0)) happen(e); snap(); scale = 1; slow = 0; frameCam(0, true); }
  const tapeView = () => { const i = min(floor(tape.i), rec.length - 2), k = clamp(tape.i - i, 0, 1), p = rec[i], q = rec[i + 1]; return { ball: { ...q.b, x: lerp(p.b.x, q.b.x, k), y: lerp(p.b.y, q.b.y, k), rot: lerp(p.b.rot, q.b.rot, k) }, cars: q.c.map((c, n) => { const o = p.c[n]; return hypot(c.x - o.x, c.y - o.y) > 90 ? c : { ...c, x: lerp(o.x, c.x, k), y: lerp(o.y, c.y, k), a: c.f === o.f ? o.a + E.wrap(c.a - o.a) * k : c.a, spun: c.spun && o.spun < c.spun ? lerp(o.spun, c.spun, k) : c.spun }; }) }; };
  function tapeCam(dt, snapTo) { const V = tapeView(), b = V.ball, g = tape.goal - tape.i, hit = V.cars.filter((c) => !c.out).sort((p, q) => hypot(p.x - b.x, p.y - b.y) - hypot(q.x - b.x, q.y - b.y))[0]; view.fx = b.x; view.fy = b.y; view.wantBlur = g < 24 && g > 0 ? .035 : 0; view.aim(dt, g < -2 ? [[b.x, b.y, 1]] : [[b.x, b.y, 1.6], ...(hit && hypot(hit.x - b.x, hit.y - b.y) < 900 ? [[hit.x, hit.y, 1]] : [])], { tight: true, snap: snapTo, speed: 8, zoom: g < -2 ? .8 : 1 }); return V; }

  // ---------- camera in play ----------
  function frameCam(dt, snapTo) {
    const b = m.ball, o = { snap: snapTo }; let pts;
    if (kind === 'demo') { pts = [[b.x, b.y, 2], [m.A.W / 2, m.A.H - 350, .8]]; o.zoom = view.W > view.H ? .86 : .8; o.speed = 2; }
    else if (m.state === 'goal') { pts = [[clamp(b.x, 0, m.A.W), b.y, 1]]; o.speed = 5; o.zoom = .92; }
    else if (m.state === 'count' && m.t > 1.1) { pts = [[b.x, b.y, 1], ...m.cars.map((c) => [c.x, c.y, 1])]; o.speed = 4; }     // everyone, before it closes in
    else { const hs = m.cars.filter((c) => human(c)); pts = [[b.x, b.y, kind === 'duo' ? 1.2 : .85]]; for (const c of hs) pts.push([c.x + (c.out ? 0 : c.vx * .16), c.y + (c.out ? 0 : c.vy * .05), 1]); }
    view.aim(dt, pts, o); const me = m.cars.find(human); view.wantBlur = me && me.sonic && kind !== 'duo' ? .022 : 0; view.fx = me ? me.x : b.x; view.fy = me ? me.y : b.y; view.speedlines = lerp(view.speedlines || 0, me && me.sonic && kind !== 'duo' && !gfx.calm ? 1 : 0, min(1, dt * 8));
  }
  /** Arrow to a ball out of sight, and a name over the player's car at the kick-off. */
  function over(g, at) {
    if (kind === 'demo') return; const { W, H } = view, b = m.ball, [bx, by] = at(b.x, b.y);
    if (!tape && (bx < -20 || bx > W + 20 || by < -20 || by > H + 20)) { const x = clamp(bx, 46, W - 46), y = clamp(by, 110, H - 60), a = atan2(by - y, bx - x); g.save(); g.translate(x, y); g.fillStyle = Art.INK; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); Art.ball(g, 0, 0, 18, view.M, '#3a1c52'); g.rotate(a); g.fillStyle = '#ffbe1a'; g.strokeStyle = Art.INK; g.lineWidth = 4; g.beginPath(); g.moveTo(42, 0); g.lineTo(27, -11); g.lineTo(27, 11); g.closePath(); g.stroke(); g.fill(); g.restore(); }
    if (tape) return; for (const c of m.cars) { if (!human(c) || c.out) continue; const [x, y0] = at(c.x, c.y), off = y0 < -10; if (m.state !== 'count' && !off && kind !== 'duo' && m.cars.length < 3) continue; const y = max(y0 - 96 * view.z - 8, 96) + sin(view.time * 5) * 4; g.font = `${m.state === 'count' ? 20 : 14}px Bungee, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = Art.INK; const s = m.state === 'count' || kind === 'duo' ? c.name : ''; if (s) { g.strokeText(s, x, y - 14); g.fillStyle = '#fff'; g.fillText(s, x, y - 14); } g.fillStyle = view.tints[c.team]; g.beginPath(); g.moveTo(x - 10, y - 7); g.lineTo(x + 10, y - 7); g.lineTo(x, y + 6); g.closePath(); g.stroke(); g.fill(); }
  }

  // ---------- controls ----------
  const K = new Set(), taps = [0, 0]; let touch = matchMedia('(pointer: coarse)').matches; const thumb = { x: 0, y: 0, id: null, jump: false, boost: false }, pads = [{}, {}];
  const KEYS = { solo: { l: ['ArrowLeft', 'KeyA'], r: ['ArrowRight', 'KeyD'], u: ['ArrowUp', 'KeyW'], d: ['ArrowDown', 'KeyS'], j: ['Space', 'KeyJ', 'KeyZ'], b: ['ShiftLeft', 'ShiftRight', 'KeyK', 'KeyX'] }, p1: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], j: ['Space'], b: ['ShiftLeft'] }, p2: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], j: ['Enter', 'NumpadEnter'], b: ['ShiftRight', 'Slash'] } };
  const any = (a) => a.some((k) => K.has(k));
  function feedInput() {
    const hs = m.cars.filter((c) => c.bot === null); hs.forEach((c, i) => {
      const k = kind === 'duo' ? (i ? KEYS.p2 : KEYS.p1) : KEYS.solo, I = c.in, p = pads[i] || {}; let x = any(k.r) - any(k.l), y = any(k.d) - any(k.u); if (p.x || p.y) { x = p.x; y = p.y; } if (!i && (thumb.x || thumb.y)) { x = thumb.x; y = thumb.y; }
      I.x = x; I.y = y; I.jump = any(k.j) || !!p.jump || (!i && thumb.jump); I.boost = any(k.b) || !!p.boost || (!i && thumb.boost); I.jp += taps[i]; taps[i] = 0;
    });
  }
  const press = (i) => { if (tape) return skip(); if (mode === 'play' && !paused) taps[i]++; };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; Snd.init(); const c = e.code; if (mode === 'play' && !paused && /^(Arrow|Space|Enter|Slash|Shift)/.test(c)) e.preventDefault(); if (e.repeat) return;
    if (c === 'Escape' || (c === 'KeyP' && mode === 'play')) { e.preventDefault(); back(); return; } if (c === 'KeyM') { toggleMute(); return; } if (mode === 'versus') { if (c === 'Space' || c === 'Enter') { e.preventDefault(); goVersus(); } return; }
    if (mode !== 'play' || paused) return; K.add(c); const ks = kind === 'duo' ? [KEYS.p1, KEYS.p2] : [KEYS.solo]; ks.forEach((k, i) => { if (k.j.includes(c)) press(i); }); if (touch) setTouch(false);
  });
  addEventListener('keyup', (e) => K.delete(e.code)); const release = () => { K.clear(); thumb.x = thumb.y = 0; thumb.id = null; thumb.jump = thumb.boost = false; };
  addEventListener('blur', () => { release(); pause(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && !DEBUG) { pause(); Snd.hush(true); } else Snd.hush(false); });
  function setTouch(v) { touch = v; stage.classList.toggle('touch', v); }
  const stick = $('stick'), knob = stick.firstElementChild, at0 = { x: 0, y: 0 }, held = new Map();
  stage.addEventListener('pointerdown', (e) => {
    Snd.init(); if (e.pointerType === 'touch' && !touch) setTouch(true); if (mode === 'versus') return goVersus(); if (mode !== 'play' || paused || e.target.closest('button')) return; if (tape) return skip(); if (e.pointerType === 'mouse' && !touch) return;
    e.preventDefault(); if (e.clientX < innerWidth * .46) { if (thumb.id !== null) return; thumb.id = e.pointerId; const r = stick.getBoundingClientRect(), R = r.width / 2, x = clamp(e.clientX, R + 6, innerWidth * .46), y = clamp(e.clientY, R + 70, innerHeight - R - 6); at0.x = x; at0.y = y; stick.style.cssText = `left:${x - R}px;top:${y - R}px;bottom:auto`; }
    else { const c = (id) => { const r = $(id).getBoundingClientRect(); return hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); }, k = c('tJump') <= c('tBoost') ? 'jump' : 'boost'; held.set(e.pointerId, k); thumb[k] = true; $(k === 'jump' ? 'tJump' : 'tBoost').classList.add('on'); if (k === 'jump') press(0); }
  });
  stage.addEventListener('pointermove', (e) => { if (e.pointerId !== thumb.id) return; const dx = e.clientX - at0.x, dy = e.clientY - at0.y, d = hypot(dx, dy), R = 46, q = min(1, d / R); if (d < 9) { thumb.x = thumb.y = 0; } else { thumb.x = dx / d * q; thumb.y = dy / d * q; if (abs(thumb.y) < .32 * abs(thumb.x)) thumb.y = 0; } knob.style.transform = `translate(${dx / (d || 1) * min(d, R)}px,${dy / (d || 1) * min(d, R)}px)`; });
  const lift = (e) => { if (e.pointerId === thumb.id) { thumb.id = null; thumb.x = thumb.y = 0; knob.style.transform = ''; stick.style.cssText = ''; } const k = held.get(e.pointerId); if (k) { held.delete(e.pointerId); if (![...held.values()].includes(k)) { thumb[k] = false; $(k === 'jump' ? 'tJump' : 'tBoost').classList.remove('on'); } } };
  addEventListener('pointerup', lift); addEventListener('pointercancel', lift); stage.addEventListener('contextmenu', (e) => e.preventDefault());
  function gamepads() { const list = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : []; for (let i = 0; i < 2; i++) { const g = list[i], p = pads[i]; if (!g) { pads[i] = {}; continue; } const b = (n) => !!g.buttons[n]?.pressed, dead = (v) => abs(v) < .28 ? 0 : v; p.x = dead(g.axes[0] || 0) || b(15) - b(14); p.y = dead(g.axes[1] || 0) || b(13) - b(12); const j = b(0); if (j && !p.jump) { Snd.init(); press(i); } p.jump = j; p.boost = b(1) || b(2) || b(7) || b(5); const s = b(9); if (s && !p.start) back(); p.start = s; } }

  // ---------- HUD ----------
  const put = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; if (k === 't') el.textContent = v; else el.style.setProperty(k, v); } };
  function board(all) {
    if (!m) return; const [a, b] = m.score; put($('scA'), 't', String(a)); put($('scB'), 't', String(b)); if (all) { $('nmA').textContent = m.cars[0].name || ''; $('nmB').textContent = m.cars[1].name || ''; const duo = kind === 'duo'; stage.classList.toggle('duo-on', duo); $('g2').hidden = !duo; }
    for (const [id, n] of [['pipA', a], ['pipB', b]]) { const p = $(id), want = m.first || 0; if (p.children.length !== want) p.replaceChildren(...Array.from({ length: want }, () => document.createElement('i'))); [...p.children].forEach((e, i) => e.classList.toggle('on', i < n)); }
  }
  function hud() {
    const early = m.state === 'count'; if (early !== hud.early) stage.classList.toggle('kick', hud.early = early); const s = Math.ceil(m.left), clock = m.golden ? '+' : `${floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; put($('time'), 't', clock); put($('timeNote'), 't', m.golden ? 'Golden goal' : m.left <= 0 && m.state === 'play' ? 'Last touch!' : ''); $('time').parentNode.classList.toggle('hot', !m.golden && m.left <= 10 && m.left > 0);
    m.cars.filter((c) => c.bot === null).forEach((c, i) => { const g = $(i ? 'g2' : 'g1'), v = Math.round(c.boost); put(g, '--v', v); put(g, '--h', Math.round(c.hype)); put(g.querySelector('div b'), 't', String(v)); g.classList.toggle('low', v < 15); const full = c.hype >= 100; if (full !== g.classList.contains('full')) { g.classList.toggle('full', full); if (full && mode === 'play') fx('ready'); } if (!i) put($('tBoost'), '--v', v); });
  }
  function hint() { const h = $('hint'), n = (S.rec.w || 0) + (S.rec.l || 0); if (m.score[0] + m.score[1] || n > 2 || kind === 'duo') { h.hidden = true; return; } const tips = touch ? ['Steer with your left thumb. Hold Boost for speed.', 'Tap Jump twice while steering at the ball to flip into it.'] : ['Arrow keys drive. Hold Shift to boost.', 'Press Space twice near the ball, steering at it, to flip into it.']; let i = 0; const next = () => { h.hidden = i >= tips.length; if (!h.hidden) { h.textContent = tips[i++]; hint.t = setTimeout(next, 5200); } }; clearTimeout(hint.t); next(); }
  function sound() { const a = m.ball, go = mode === 'play' && !paused && !tape; m.cars.slice(0, 2).forEach((c, i) => Snd.engine(i, go && !c.out, min(1, hypot(c.vx, c.vy) / E.TOP), c.boosting, !c.on, (c.x - view.cam.x) / 900)); Snd.crowd(mode !== 'play' ? .1 : clamp(abs(a.x / m.A.W - .5) * 1.5 - .1 + max(...view.cheer) * .5, 0, 1), 1 / 60); }

  // ---------- menus ----------
  const SCREENS = ['title', 'cup', 'quick', 'garage', 'versus', 'over', 'paused', 'how']; let from = 'title';
  function show(s) { for (const k of SCREENS) $(k).classList.toggle('show', k === s); }
  function go(s) {
    mode = s; stage.dataset.mode = s; paused = false; show(s); Snd.quiet(); release(); if (s === 'title') { home(); if (kind !== 'demo') demo(); Snd.music('menu'); } if (s === 'cup') cup(); if (s === 'quick') quick(); if (s === 'garage') garage();
  }
  function play(c) {
    setup(c); $('vsNA').textContent = m.cars[0].name; $('vsNB').textContent = m.cars[1].name; const r = Club.RIVALS[rival], line = kind === 'cup' ? r.line : ''; $('vsLine').textContent = line; $('vsLine').hidden = !line; $('vsPlace').textContent = `${m.A.name}. ${m.A.note}`; const q = (id, c2, f) => Art.portrait($(id), { body: c2.body, paint: c2.paint, num: c2.num, face: f, off: [f * -8, -7] }); q('vsA', m.cars[0], 1); q('vsB', m.cars[1], -1);
    go('versus'); fx('whoosh'); clearTimeout(play.t); play.t = setTimeout(goVersus, 2600);
  }
  function goVersus() { if (mode !== 'versus') return; clearTimeout(play.t); mode = 'play'; stage.dataset.mode = 'play'; show(''); frameCam(0, true); startAt = performance.now(); Snd.music('play'); document.activeElement?.blur?.(); if (kind === 'cup') GS.level(rival + 1); hud(); }
  function pause() { if (mode !== 'play' || paused || done || DEBUG) return; paused = true; show('paused'); Snd.quiet(); }
  function resume() { paused = false; show(''); release(); document.activeElement?.blur?.(); }
  function back() { if (mode === 'play') { if ($('how').classList.contains('show')) return howDone(); paused ? resume() : pause(); } else if (mode === 'how') howDone(); else if (mode !== 'title' && mode !== 'versus') go('title'); }
  const howDone = () => { if (from === 'play') show('paused'); else go('title'); };
  const openHow = () => { from = mode === 'play' ? 'play' : 'title'; settings(); if (from === 'play') show('how'); else { mode = 'how'; stage.dataset.mode = 'how'; show('how'); } };
  const nextRival = () => { for (let i = 0; i < 12; i++) if (!S.stars[i + 1]) return min(i, S.unlocked - 1); return 11; };
  function home() { const i = nextRival(), r = Club.RIVALS[i], l = Club.level(), all = Object.keys(S.stars).length >= 12; $('cupLabel').textContent = Object.keys(S.stars).length ? all ? 'Cup champion' : 'Play the cup' : 'Play the cup'; $('cupNote').textContent = all ? 'Win them all again' : `Match ${i + 1} of 12, against ${r.name}`; Art.portrait($('cupCar'), { body: S.pick.body, paint: S.pick.paint, num: '1' }, 140); bar('lvl', 'xpBar', 'xpNote'); void l; }
  function bar(a, b, c) { const l = Club.level(); $(a).textContent = `Level ${l}`; $(b).style.width = Club.into() * 100 + '%'; let n = l + 1; while (n <= Club.MAX && !Club.UNLOCK[n]) n++; $(c).textContent = n <= Club.MAX ? `Next: ${Club.nameOf(Club.UNLOCK[n][0])}` : 'Everything unlocked'; }
  const stars = (n) => { const d = document.createElement('div'); d.className = 'stars'; d.innerHTML = [0, 1, 2].map((i) => `<i${i < n ? ' class="on"' : ''}></i>`).join(''); d.setAttribute('aria-label', `${n} of 3 stars`); return d; };
  const thumb2 = (cv, arena, o) => { const g = cv.getContext('2d'), w = cv.width, h = cv.height, k = max(w / 1150, h / 640), [sx, sy] = { pier: [900, 330], canyon: [640, 180], frost: [560, 330], moon: [1010, 110] }[arena]; g.drawImage(Art.sky(arena), sx, sy, w / k, h / k, 0, 0, w, h); g.save(); g.scale(k, k); g.translate(-sx, -sy); Art.LOOK[arena].live(g, 3); g.restore(); g.fillStyle = Art.LOOK[arena].floor[0]; g.fillRect(0, h * .84, w, h * .16); g.fillStyle = Art.LOOK[arena].floor[1]; for (let i = 0; i < 6; i++) g.fillRect(i * w / 3 - w * .05, h * .84, w / 6, h * .16); if (o) { const q = w / 168; g.save(); g.translate(w / 2, h * .84 - 18 * q); g.scale(q, q); Art.car(g, { off: [5, -5], face: -1, ...o }); g.restore(); } };
  /** A rival still to come: their shape in front of a dimmed arena. */
  const shady = (cv, r) => { thumb2(cv, r.arena); const g = cv.getContext('2d'), w = cv.width, h = cv.height, s = Art.mk(w, h), q = s.getContext('2d'), k = w / 168; g.fillStyle = 'rgba(42,18,56,.72)'; g.fillRect(0, 0, w, h); q.translate(w / 2, h * .84 - 18 * k); q.scale(k, k); Art.car(q, { body: r.body, paint: r.paint, num: '', face: -1, off: [5, -5] }); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = Art.INK; q.fillRect(0, 0, w, h); g.drawImage(s, 0, 0); g.font = `${w * .3}px Bungee, sans-serif`; g.textAlign = 'center'; g.fillStyle = '#ffbe1a'; g.strokeStyle = Art.INK; g.lineWidth = 16; g.lineJoin = 'round'; g.strokeText('?', w / 2, h * .46); g.fillText('?', w / 2, h * .46); };
  function cup() {
    const box = $('posters'); box.replaceChildren(); let total = 0; Club.RIVALS.forEach((r, i) => { const n = S.stars[i + 1] || 0, open = i < S.unlocked; total += n; const b = document.createElement('button'); b.className = 'poster' + (open ? '' : ' lock') + (open && i === nextRival() ? ' now' : ''); b.disabled = !open; b.setAttribute('aria-label', open ? `Match ${i + 1}: ${r.name}, ${E.ARENAS[r.arena].name}, ${n} of 3 stars` : `Match ${i + 1}, locked`); const cv = Art.mk(336, 330); if (open) thumb2(cv, r.arena, { body: r.body, paint: r.paint, num: String(i + 2) }); else shady(cv, r); const no = document.createElement('span'); no.className = 'no'; no.textContent = i + 1; const d = document.createElement('div'), t = document.createElement('b'), s = document.createElement('small'); t.textContent = open ? r.name : '???'; s.textContent = open ? E.ARENAS[r.arena].name : `Beat ${Club.RIVALS[i - 1].name} first`; d.append(t, s, stars(n)); b.append(cv, no, d); b.onclick = () => { fx('click'); play(cupMatch(i)); }; box.append(b); });
    $('cupStars').textContent = `${total} of 36 stars`; const t = box.children[nextRival()]; box.scrollLeft = t.offsetLeft - box.clientWidth / 2 + t.clientWidth / 2;
  }
  function seg(id, list, val, fn) { const box = $(id); box.replaceChildren(...list.map(([v, s]) => { const b = document.createElement('button'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(v === val)); b.textContent = s; b.onclick = () => { fx('click'); fn(v); }; return b; })); }
  let duo = false; function quick() {
    const q = S.quick; $('quick').classList.toggle('two', duo); $('quickTitle').textContent = duo ? '2 players' : 'Quick match'; const set = (k) => (v) => { q[k] = v; Club.keep(); quick(); };
    if (!$('arenas').children.length) for (const [id, a] of Object.entries(E.ARENAS)) { const b = document.createElement('button'), cv = Art.mk(320, 180), t = document.createElement('b'), s = document.createElement('small'); b.className = 'arena'; b.dataset.id = id; b.setAttribute('role', 'radio'); thumb2(cv, id); t.textContent = a.name; s.textContent = a.note; b.append(cv, t, s); b.onclick = () => { fx('click'); set('arena')(id); }; $('arenas').append(b); } for (const b of $('arenas').children) b.setAttribute('aria-checked', String(b.dataset.id === q.arena));
    seg('segBot', Object.entries(LEVELS).map(([k, v]) => [k, v[0]]), q.bot, set('bot')); seg('segTeam', [[1, '1 v 1'], [2, '2 v 2']], q.team, set('team')); seg('segFirst', [[3, '3'], [5, '5'], [7, '7']], q.first, set('first'));
  }
  let tab = 'body'; function garage() {
    $('gLevel').textContent = `Level ${Club.level()}`; seg('tabs', [['body', 'Cars'], ['paint', 'Paint'], ['trail', 'Boost'], ['boom', 'Goals']], tab, (v) => { tab = v; garage(); }); const src = { body: Art.BODIES, paint: Art.PAINTS, trail: Club.TRAILS, boom: Club.BOOMS }[tab];
    $('items').replaceChildren(...Object.keys(src).map((id) => { const key = `${tab}:${id}`, ok = Club.has(key), b = document.createElement('button'), cv = Art.mk(192, 128), s = document.createElement('span'); b.className = 'item' + (ok ? '' : ' lock'); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(S.pick[tab] === id)); icon(cv, tab, id); s.textContent = ok ? (src[id].name || src[id]) : `Level ${Club.needs(key)}`; b.append(cv, s); b.onclick = () => { if (!ok) { toast(`Reach level ${Club.needs(key)} to unlock it`); return; } fx('pad', true); Club.choose(tab, id); showT = 0; garage(); }; return b; }));
    $('itemName').textContent = Art.BODIES[S.pick.body].name; $('itemNote').textContent = Art.BODIES[S.pick.body].note;
  }
  function icon(cv, k, id) {
    const g = cv.getContext('2d'), w = cv.width, h = cv.height; if (k === 'body') return Art.portrait(cv, { body: id, paint: S.pick.paint, num: '1' }, 146); if (k === 'paint') return Art.portrait(cv, { body: S.pick.body, paint: id, num: '1' }, 146); g.translate(w / 2, h / 2);
    if (k === 'trail') { const c = { flame: ['#ff5a1f', '#ffb11f', '#fff3a8'], bubbles: ['#8fe9ff', '#ffc2ea', '#ffffff'], floss: ['#ff9fd2', '#ffc9e6', '#a9e6ff'], frost: ['#5cb8ff', '#8fe9ff', '#ffffff'], stars: ['#ff7fc0', '#ffd23e', '#ffffff'], volt: ['#2f7bff', '#7fe3ff', '#ffffff'], rainbow: ['#ff4a36', '#ffe03e', '#2f9bff'] }[id]; for (let i = 0; i < 18; i++) { const u = i / 17, x = -70 + u * 140, r = 7 + u * 23, y = sin(i * 2.3) * 13 * (1 - u); g.strokeStyle = Art.INK; g.fillStyle = c[i % 3]; g.lineWidth = 3; if (id === 'stars') Art.star(g, x, y, r * .9, c[i % 3], i); else if (id === 'frost') { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * .5, y); g.lineTo(x, y + r); g.lineTo(x - r * .5, y); g.closePath(); g.fill(); g.stroke(); } else if (id === 'rainbow') { for (let q = 0; q < 6; q++) { g.fillStyle = ['#ff4a36', '#ff9a1f', '#ffe03e', '#4fd65a', '#2f9bff', '#9152ff'][q]; g.fillRect(x - 5, (q - 3) * 9, 12, 9); } } else { g.beginPath(); g.arc(x, y, r * (id === 'volt' ? .6 : 1), 0, 7); g.fill(); g.stroke(); } } return; }
    const T = tintOf(S.pick.paint); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = i % 2 ? 34 : 52; g.fillStyle = [T, '#fff2d4', '#ffbe1a', '#10c4a8'][i % 4]; g.strokeStyle = Art.INK; g.lineWidth = 3; g.save(); g.translate(cos(a) * r * 1.25, sin(a) * r * .9); g.rotate(a); if (id === 'fireworks') { g.beginPath(); g.moveTo(-12, 0); g.lineTo(14, 0); g.lineWidth = 7; g.strokeStyle = [T, '#ffbe1a', '#ff6cb4'][i % 3]; g.stroke(); } else if (id === 'popcorn') { g.fillStyle = '#fff8e2'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.arc(7, 6, 7, 0, 7); g.fill(); g.stroke(); } else if (id === 'confetti') { g.fillRect(-8, -5, 16, 10); g.strokeRect(-8, -5, 16, 10); } g.restore(); }
    if (id === 'ducks') { g.scale(2.3, 2.3); g.fillStyle = '#ffd21f'; g.strokeStyle = Art.INK; g.lineWidth = 3; g.beginPath(); g.ellipse(-2, 6, 20, 13, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(9, -10, 11, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.ellipse(22, -8, 6, 3.5, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = Art.INK; g.beginPath(); g.arc(12, -13, 2.2, 0, 7); g.fill(); } else if (id === 'hole') { g.fillStyle = Art.INK; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { g.strokeStyle = [T, '#ffffff', '#9152ff'][i]; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 44 + i * 9, 15 + i * 3, -.3, 0, 5); g.stroke(); } } else if (id === 'volt') { g.fillStyle = '#ffe03e'; g.lineWidth = 5; g.beginPath(); g.moveTo(14, -50); g.lineTo(-26, 8); g.lineTo(-3, 8); g.lineTo(-13, 50); g.lineTo(27, -9); g.lineTo(4, -9); g.closePath(); g.stroke(); g.fill(); } else Art.star(g, 0, 0, 24, T);
  }
  // the turntable in the garage runs the picked boost and, now and then, the picked goal explosion
  let showT = 0; FX.onshock = (x, y, k) => { if (mode !== 'garage') view.shock(x, y, k); };
  function turntable(dt) {
    const cv = $('show'), r = cv.parentNode.getBoundingClientRect(), k = min(2, devicePixelRatio || 1), w = Math.round(r.width * k), h = Math.round(r.height * k); if (!w || !h) return; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const g = cv.getContext('2d'), t = view.time, T = tintOf(S.pick.paint); showT += dt;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = Art.mix(T, '#2a1238', .35); g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h * .56); for (let i = 0; i < 18; i++) { g.rotate(PI / 9); g.fillStyle = i % 2 ? Art.mix(T, '#fff2d4', .3) : Art.mix(T, '#2a1238', .12); g.save(); g.rotate(t * .15); g.beginPath(); g.moveTo(0, 0); g.lineTo(w + h, -(w + h) * .176); g.lineTo(w + h, (w + h) * .176); g.fill(); g.restore(); } g.restore();
    const q = min(w / 230, h / 170); g.translate(w / 2 + 14 * q, h * .56); g.scale(q, q); g.fillStyle = Art.INK; g.beginPath(); g.ellipse(0, 33, 92, 20, 0, 0, 7); g.fill(); g.fillStyle = '#fff2d4'; g.beginPath(); g.ellipse(0, 28, 86, 17, 0, 0, 7); g.fill(); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + t * .6; g.fillStyle = (i + floor(t * 6)) % 2 ? '#ffbe1a' : T; g.beginPath(); g.arc(cos(a) * 79, 28 + sin(a) * 14, 2.6, 0, 7); g.fill(); }
    const bd = Art.BODIES[S.pick.body], lift2 = -abs(sin(t * 2.2)) * 5; if (tab === 'boom') { if (showT > 2.6 || (showT > .2 && showT - dt <= .2)) { if (showT > 2.6) showT = .2; FX.reset(); FX.room(() => 30, 1); } } FXshow(g, dt, bd, T, lift2); g.save(); g.translate(0, lift2); Art.car(g, { body: S.pick.body, paint: S.pick.paint, num: '1', t, turn: t * 14, off: [sin(t * .8) * 8, -7], squash: sin(t * 4.4) * .05, lean: sin(t) * .5 }); g.restore();
  }
  function FXshow(g, dt, bd, T, y) { if (tab === 'boom') { if (abs(showT - .2) < dt * 1.5) { FX.boom(S.pick.boom, -10, -30, T, 1); FX.boom(S.pick.boom, 10, -30, T, -1); } } else if (random() < dt * 80) FX.boost(S.pick.trail, bd.tailAt[0], bd.tailAt[1] + y, 1, 0, -160, 0, T, false); FX.step(dt); g.save(); if (tab === 'boom') g.scale(.24, .24); else g.scale(1, 1); FX.draw(g, () => {}, 0); FX.draw(g, () => {}, 1); g.restore(); }
  function settings() { seg('segGfx', [[0, 'Low'], [1, 'Medium'], [2, 'High']], gfx.q, (v) => { setGfx({ q: v, mine: true }); settings(); }); seg('segFlash', [[false, 'Full'], [true, 'Gentle']], gfx.calm, (v) => { setGfx({ calm: v }); settings(); }); }

  // ---------- full time ----------
  function finish(win) { if (kind === 'demo') return; done = true; endIn = 2.2; const won = win === 0; Snd.music('menu'); if (kind === 'duo') { call(`${m.cars[win].name} wins!`, '', view.tints[win], '', 2100, 'clamp(40px,10vw,120px)'); fx('win'); } else { call(won ? 'You win!' : 'Full time', won ? '' : `${m.cars[1].name} takes it`, won ? '#8bf05a' : '#fff2d4', '', 2100, 'clamp(44px,11vw,140px)'); fx(won ? 'win' : 'lose'); } for (let i = 0; i < 8; i++) FX.after(i * .22, () => FX.boom('confetti', view.cam.x + (random() - .5) * 1400, m.A.H - 120, view.tints[win], i % 2 ? 1 : -1)); view.cheer[win] = 3; }
  function results() {
    const [a, b] = m.score, won = a > b, c = m.cars[0], d = m.cars[1], lead = a - b, cupGame = kind === 'cup', n = won ? lead >= 4 ? 3 : lead >= 2 ? 2 : 1 : 0; let xp = 0, news = [];
    if (kind !== 'duo') { const sk = cupGame ? Club.RIVALS[rival].sk : S.quick.bot === 'adaptive' ? S.adapt : LEVELS[S.quick.bot][1]; xp = Math.round((30 + (won ? 60 : 0) + c.stat.goals * 10 + c.stat.saves * 8 + c.stat.shots * 3 + c.stat.demos * 6) * (1 + sk * .8)); S.rec[won ? 'w' : 'l']++; S.rec.g += c.stat.goals; news = Club.earn(xp); if (kind === 'quick' && S.quick.bot === 'adaptive') S.adapt = clamp(S.adapt + clamp(lead, -4, 4) * .035, .03, 1); if (cupGame) { if (won) { S.stars[rival + 1] = max(S.stars[rival + 1] || 0, n); S.unlocked = max(S.unlocked, min(12, rival + 2)); GS.win(n, { ms: Math.round(performance.now() - startAt) }); } else GS.fail('lost'); } Club.keep(); }
    const champ = cupGame && won && rival === 11; $('ovTitle').textContent = kind === 'duo' ? `${won ? c.name : d.name} wins!` : champ ? 'Cup champion!' : won ? 'You win!' : `${d.name} wins`; $('over').classList.toggle('lost', !won && kind !== 'duo'); $('ovNA').textContent = c.name; $('ovNB').textContent = d.name; $('ovScore').textContent = `${a} - ${b}`; $('ovStars').hidden = !cupGame; [...$('ovStars').children].forEach((s, i) => s.classList.toggle('on', i < n)); $('ovWhy').textContent = !cupGame ? '' : !won ? 'Win the match to earn stars.' : n < 3 ? `Win by ${n === 1 ? 'two' : 'four'} for ${n === 1 ? 'two' : 'three'} stars.` : 'A full three stars.'; $('ovWhy').hidden = !cupGame;
    const sum = (t, k) => m.cars.filter((q) => q.team === t).reduce((v, q) => v + q.stat[k], 0); $('ovStats').innerHTML = [['shots', 'Shots'], ['saves', 'Saves'], ['demos', 'Demolitions'], ['touches', 'Touches']].map(([k, s]) => `<tr><td>${sum(0, k)}</td><td>${s}</td><td>${sum(1, k)}</td></tr>`).join(''); const xb = $('ovLvl').parentNode; xb.hidden = kind === 'duo'; $('ovBar').style.width = Club.into(S.xp - xp) * 100 + '%'; $('ovNew').hidden = !news.length; $('ovNew').textContent = news.length ? `Unlocked: ${news.map(Club.nameOf).join(', ')}` : ''; $('nextBtn').parentNode.hidden = !(cupGame && won && rival < 11); $('againBtn').className = 'sign ' + (cupGame && won && rival < 11 ? 'plain' : 'big go'); $('againBtn').textContent = cupGame && !won ? 'Rematch' : 'Play again';
    Snd.quiet(); go('over'); setTimeout(() => { bar('ovLvl', 'ovBar', 'ovXp'); $('ovXp').textContent = `+${xp} XP`; if (news.length) fx('unlock'); }, 450);
  }

  // ---------- buttons ----------
  const on = (id, fn) => { $(id).addEventListener('click', () => { Snd.init(); fx('click'); fn(); }); }, again = () => play(kind === 'cup' ? cupMatch(rival) : kind === 'duo' ? duoMatch() : quickMatch());
  on('cupBtn', () => { if (!S.rec.w && !S.rec.l) play(cupMatch(0)); else go('cup'); }); on('quickBtn', () => { duo = false; go('quick'); }); on('duoBtn', () => { duo = true; go('quick'); }); on('garageBtn', () => go('garage')); on('howBtn', openHow); on('pHowBtn', openHow); on('howDone', howDone); on('quickGo', () => play(duo ? duoMatch() : quickMatch())); on('pauseBtn', () => paused ? back() : pause()); on('resumeBtn', resume); on('restartBtn', again); on('quitBtn', () => go('title')); on('homeBtn', () => go('title')); on('againBtn', again); on('nextBtn', () => play(cupMatch(rival + 1))); for (const b of document.querySelectorAll('[data-go]')) b.addEventListener('click', () => { fx('click'); go(b.dataset.go); });
  const marks = () => { $('muteBtn').classList.toggle('off', Snd.muted); $('muteBtn').setAttribute('aria-label', Snd.muted ? 'Sound on' : 'Mute sound'); $('musicBtn').classList.toggle('off', !Snd.musicOn); $('musicBtn').setAttribute('aria-label', Snd.musicOn ? 'Music off' : 'Music on'); }, toggleMute = () => { Snd.mute(!Snd.muted); marks(); }; on('muteBtn', toggleMute); on('musicBtn', () => { Snd.setMusic(!Snd.musicOn); marks(); });
  $('posters').addEventListener('wheel', (e) => { if (!e.deltaX) { $('posters').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false }); Club.on(() => { if (mode === 'title') home(); });

  // ---------- loop ----------
  let last = 0, slowFor = 0, avg = 1 / 60, trial = null;
  /** Too slow for a while: try the next setting down, and go back if that was not the reason. */
  function pace(raw) {
    if (mode !== 'play' || paused || tape || raw > .2 || gfx.mine || pace.off) return; avg += (raw - avg) * .03;
    if (trial) { if ((trial.t += raw) < 3) return; if (avg > trial.was * .86) { setGfx({ q: trial.q }); pace.off = true; } else toast('Graphics lowered to keep it smooth'); trial = null; slowFor = 0; return; }
    slowFor = raw > 1 / 42 ? slowFor + raw : max(0, slowFor - raw * .6); if (slowFor > 2.5 && gfx.q > 0) { trial = { q: gfx.q, was: avg, t: 0 }; setGfx({ q: gfx.q - 1 }); }
  }
  function render(dt) { const V = tape ? tapeCam(dt) : (frameCam(dt), now(clamp(acc / E.STEP, 0, 1))); view.draw(V, paused || stop > 0 ? 0 : dt * (tape ? tape.rate : scale), { over }); if (mode === 'play') hud(); sound(); if (mode === 'garage') turntable(dt); }
  function frame(t) {
    const raw = (t - last) / 1000, dt = min(.05, raw); last = t; gamepads(); const covered = mode === 'garage' || mode === 'cup' || mode === 'quick'; if (covered && mode !== 'garage') { view.time += dt; } else if (mode === 'garage') { view.time += dt; turntable(dt); } else { if (mode !== 'versus') advance(dt); render(dt); }
    pace(raw); requestAnimationFrame(frame);
  }
  addEventListener('resize', () => { view.resize(); if (mode === 'title' || mode === 'play') frameCam(0, true); });
  if (DEBUG) window.__bc = { get m() { return m; }, view, S, play, cupMatch, quickMatch, duoMatch, go, goVersus, happen, E, get mode() { return mode; }, get tape() { return tape; }, auto(sk = 1) { m.cars[0].bot = { sk, t: 0 }; }, run(s, dt = 1 / 60) { for (let i = 0; i < s / dt; i++) { if (mode !== 'versus' && mode !== 'over') advance(dt); render(dt); } } };

  marks(); setGfx({}); setTouch(touch); const fontsReady = new Promise((ok) => { const f = () => document.fonts.load('40px Bungee').then(ok, ok); $('fonts').media === 'all' ? f() : $('fonts').addEventListener('load', f); setTimeout(ok, 2500); });
  demo(); home(); fontsReady.then(() => { home(); stage.classList.remove('loading'); last = performance.now(); requestAnimationFrame(frame); });
})();
