/* Knuckle Riot: the loop, the camera, what each blow sets off, the menus and the controls. */
(() => {
  'use strict';
  const KR = globalThis.KR, { clamp, lerp, smooth, damp, mix3, add, hex } = KR, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], box = $('#stage'), cv = $('#cv'), Snd = KR.Sound, params = new URLSearchParams(location.search);
  const touch = matchMedia('(pointer: coarse)').matches, small = touch && Math.min(screen.width, screen.height) < 820, WHITE = [1, 1, 1], SPECIAL = new Set(['u', 'fu', 'du', 'x']);
  const KEY = 'knuckle-riot-v1', GS = window.GS || { level() {}, win() {}, fail() {} }, saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })(), set = { level: 1, sound: true, music: true, flash: true, pick: 0, stars: {}, ...saved }, keep = () => { try { localStorage.setItem(KEY, JSON.stringify(set)); } catch { /* not kept */ } };
  if (touch) { box.classList.add('thumbs'); $('#goDuo').hidden = true; }

  let stage = null, fx = null, mode = 'load', S = null, A = [], prev = [[0, 0], [0, 0]], acc = 0, clock = 0, last = 0, paused = false, sheet = null; const actors = {}, faces = {};
  // what the picture is doing; all of it fades by itself
  const V = { shake: 0, punch: 0, kick: [0, 0], ink: 0, inkC: WHITE, white: 0, blur: 0, ca: 0, at: [0, 1, 0], wind: 1, hype: .2, tod: 0, sup: 0, supMode: 0, supC: [[0, 0, 0], [1, 1, 1]], dim: 1, slow: 0, rate: 1, orbit: 0, swing: 0 };
  const M = { kind: 'title', picks: ['raze', 'zari'], wins: [0, 0], round: 1, phase: '', pt: 0, said: 0, ladder: [], brains: [], meters: [0, 0], stats: null, guide: 0 };

  // ---------- controls ----------
  const down = new Set(), taps = new Set(), MAPS = { one: { l: ['KeyA', 'ArrowLeft'], r: ['KeyD', 'ArrowRight'], u: ['KeyW', 'ArrowUp'], d: ['KeyS', 'ArrowDown'], p: ['KeyJ'], k: ['KeyK'], s: ['KeyL'], x: ['KeyU'], g: ['KeyI'], v: ['KeyO', 'Space'] }, a: { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], p: ['KeyF'], k: ['KeyG'], s: ['KeyH'], x: ['KeyR'], g: ['KeyT'], v: ['KeyY'] }, b: { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], p: ['KeyJ', 'Numpad1'], k: ['KeyK', 'Numpad2'], s: ['KeyL', 'Numpad3'], x: ['KeyU', 'Numpad4'], g: ['KeyI', 'Numpad5'], v: ['KeyO', 'Numpad6'] } };
  const thumb = { l: false, r: false, u: false, d: false }, PAD = { 0: 'k', 1: 's', 2: 'p', 3: 'x', 4: 'v', 5: 'g', 6: 'v', 7: 'v' }; let padWas = {};
  const pads = () => { try { return [...navigator.getGamepads()].filter(Boolean); } catch { return []; } };
  const read = (map, pad, thumbs) => {
    const o = {}; for (const k in map) if (map[k].some((c) => down.has(c) || taps.has(c))) o[k] = true; if (thumbs) { for (const k in thumb) if (thumb[k]) o[k] = true; for (const k of 'pksxgv') if (down.has('t' + k) || taps.has('t' + k)) o[k] = true; }
    if (pad) { const [x, y] = pad.axes, b = (i) => pad.buttons[i] && pad.buttons[i].pressed; if (x < -.45 || b(14)) o.l = true; if (x > .45 || b(15)) o.r = true; if (y < -.55 || b(12)) o.u = true; if (y > .55 || b(13)) o.d = true; for (const i in PAD) if (b(i)) o[PAD[i]] = true; } return o;
  };
  const inputs = () => {
    if (mode !== 'fight') return M.brains.map((b, i) => { if (!b) return {}; const n = { ...b.think(S, i) }; delete n.v; return n; });
    const P = pads(), one = M.kind === 'duo' ? read(MAPS.a, P[1] && P[0], true) : read(MAPS.one, P[0], true), two = M.kind === 'duo' ? read(MAPS.b, P[1] || P[0], false) : M.brains[1] ? M.brains[1].think(S, 1) : {}; return [one, two];
  };
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; if (/^(Arrow|Space)/.test(e.code) && (mode === 'fight' || mode === 'select')) e.preventDefault(); if (e.repeat) return; Snd.start(); down.add(e.code); taps.add(e.code);
    if (e.code === 'KeyM') $('#muteBtn').click(); if (e.code === 'Escape' || e.code === 'KeyP') { if (sheet === 'how') $('#howDone').click(); else if (mode === 'fight') pause(!paused); else if (mode === 'select' && e.code === 'Escape') $('#selBack').click(); return; }
    if (sheet || paused) { if (e.code === 'Enter' && document.activeElement === document.body) $(sheet === 'how' ? '#howDone' : '#resume').click(); return; }
    if (mode === 'select') { if (['ArrowLeft', 'KeyA'].includes(e.code)) move(-1); if (['ArrowRight', 'KeyD'].includes(e.code)) move(1); } if (e.code === 'Enter' && (document.activeElement === document.body || document.activeElement.classList.contains('card'))) { e.preventDefault(); confirm(); }
  });
  addEventListener('keyup', (e) => down.delete(e.code)); const drop = () => { down.clear(); taps.clear(); for (const k in thumb) thumb[k] = false; }; addEventListener('blur', () => { drop(); if (mode === 'fight' && M.phase === 'play') pause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'fight') pause(true); Snd.sleep(true); } else Snd.sleep(false); }); addEventListener('pointerdown', () => Snd.start()); document.addEventListener('contextmenu', (e) => e.preventDefault());
  { const st = $('#stick'), nub = $('#stick i'); let id = null; const go = (e) => { const r = st.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } thumb.l = x < -.34; thumb.r = x > .34; thumb.u = y < -.56; thumb.d = y > .52; nub.style.transform = `translate(${x * 40}px,${y * 40}px)`; }, off = (e) => { if (e.pointerId !== id) return; id = null; for (const k in thumb) thumb[k] = false; nub.style.transform = ''; }; st.addEventListener('pointerdown', (e) => { id = e.pointerId; st.setPointerCapture(id); go(e); }); st.addEventListener('pointermove', (e) => { if (e.pointerId === id) go(e); }); st.addEventListener('pointerup', off); st.addEventListener('pointercancel', off);
    for (const b of $$('#pad button')) { const k = 't' + b.dataset.k; b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); down.add(k); taps.add(k); b.classList.add('down'); }); const up = () => { down.delete(k); b.classList.remove('down'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); } }
  const padMenu = () => { const p = pads()[0]; if (!p) return; const now = {}; for (const i of [0, 1, 9, 14, 15]) { now[i] = p.buttons[i] && p.buttons[i].pressed; if (now[i] && !padWas[i]) { if (i === 9 && mode === 'fight') pause(!paused); else if (mode !== 'fight' || paused || sheet) { if (i === 0) { if (sheet) $('#howDone').click(); else if (paused) $('#resume').click(); else confirm(); } if (i === 1 && mode === 'select') $('#selBack').click(); if (mode === 'select' && i > 13) move(i === 14 ? -1 : 1); } } } padWas = now; };
  const buzz = (n) => { if (touch && navigator.vibrate && mode === 'fight') try { navigator.vibrate(n); } catch { /* no motor */ } };

  // ---------- words over the picture ----------
  const call = (t, cls = '', s = 1.1, sub = '') => { const c = $('#call'); c.replaceChildren(); const b = document.createElement('span'); b.textContent = t; if (sub) { const q = document.createElement('small'); q.textContent = sub; b.append(q); } b.className = cls; b.style.setProperty('--for', s + 's'); c.append(b); void b.offsetWidth; b.classList.add('on'); };
  const note = (who, t) => { const n = $('.note.' + 'ab'[who]); n.textContent = t; n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); };
  const side = [0, 1].map((i) => { const q = 'ab'[i], s = $('.side.' + q); return { nm: s.querySelector('.nm'), pips: [...s.querySelectorAll('.pips i')], hp: s.querySelector('.hp'), now: s.querySelector('.now'), lag: s.querySelector('.lag'), meter: $('.meter.' + q), fill: $('.meter.' + q + ' i'), combo: $('.combo.' + q), n: $('.combo.' + q + ' b'), d: $('.combo.' + q + ' em'), v: { lag: 1, hp: -1, m: -1, t: 0, off: 0 } }; }); let shown = '';
  const PRAISE = [[18, 'Full riot'], [12, 'Unreal'], [8, 'Savage'], [5, 'Brutal'], [3, 'Nice']];
  const combo = (who, n, dmg) => { if (n < 2 || mode !== 'fight') return; const q = side[who]; q.n.textContent = n; q.d.textContent = dmg + ' damage'; q.combo.classList.add('on'); q.n.classList.remove('pop'); void q.n.offsetWidth; q.n.classList.add('pop'); q.v.off = 1.2; };
  const hud = (dt) => {
    side.forEach((q, i) => { const f = S.f[i], v = q.v, hp = f.hp / f.max; if (hp !== v.hp) { if (hp > v.hp) v.lag = hp; v.hp = hp; v.t = .5; q.now.style.transform = `scaleX(${hp})`; q.hp.classList.toggle('low', hp < .28); } if (S.f[1 - i].combo < 1 || !f.taken) v.t -= dt; if (v.t <= 0 && v.lag > hp) v.lag = Math.max(hp, v.lag - dt * .9); if (v.lag !== v.l) { v.l = v.lag; q.lag.style.transform = `scaleX(${v.lag})`; }
      const m = Math.round(f.meter); if (m !== v.m) { v.m = m; q.fill.style.transform = `scaleX(${m / 100})`; q.meter.classList.toggle('full', m >= 100); if (i === 0) box.classList.toggle('superA', m >= 100); } if (v.off > 0 && !(S.f[1 - i].taken > 1 && f.combo > 1)) { v.off -= dt; if (v.off <= 0) q.combo.classList.remove('on'); } });
    const t = S.endless ? '∞' : String(Math.max(0, Math.ceil(S.time / 60))); if (t !== shown) { shown = t; $('#clock').textContent = t; const low = !S.endless && +t <= 10; $('#clock').classList.toggle('low', low); if (low && S.live) Snd.play('tick'); }
  };

  // ---------- what a blow sets off ----------
  const jolt = (k, at) => { V.shake = Math.min(1.5, Math.max(V.shake, k)); if (at) V.at = at; };
  const inkFlash = (c, s = .09) => { if (set.flash && mode === 'fight') { V.ink = s; V.inkC = mix3(c, WHITE, .35); } }, flashWhite = (k) => { if (set.flash && mode === 'fight') V.white = Math.max(V.white, k); }, slow = (r, s) => { if (mode === 'fight') { V.rate = r; V.slow = s; } };
  const snd = (...a) => { if (mode === 'fight') Snd.play(...a); };
  const onEvent = (e) => {
    const me = e.who === undefined ? 0 : e.who, act = A[me], C = act.col, F = act.D.fx, p = [e.x || 0, e.y || 1, .14], foe = A[1 - me];
    if (mode === 'select' && (me !== 1 || !['swing', 'shot', 'whoosh', 'land'].includes(e.k))) return;
    switch (e.k) {
      case 'swing': snd('swing', e.w); if (SPECIAL.has(e.m) && e.m !== 'x') { if (mode === 'fight') note(me, act.D.names[e.m]); snd('element', F, 1); } break;
      case 'whoosh': snd('swing', 3); fx.dust(S.f[me].x, 6, { v: 2 }); break;
      case 'jump': snd('jump'); fx.dust(S.f[me].x, 4, { v: 1.4 }); break;
      case 'land': snd('land'); fx.dust(e.x, act.id === 'mammoth' ? 9 : 4, { v: 1.7 }); if (act.id === 'mammoth') jolt(.12); break;
      case 'shot': snd('shot', e.kind); fx.put(KR.FXK.ring, [e.x, e.y, 0], { s: .12, gr: 4, l: .2, c: C.a, a: 1.5 }); fx.light([e.x, e.y, .5], C.a, 2.6, 10); if (e.kind === 'quake') { fx.slam(e.x - .3 * Math.sign(S.f[me].face), C, false, F); jolt(.5); } else if (e.kind === 'fist') jolt(.14); break;
      case 'fizzle': case 'burst': fx.element(F, p, 1, .4, C); if (e.k === 'burst') snd('element', F, 2); break;
      case 'clash': snd('clash'); fx.hit(p, 1, 3, A[0].col, A[0].D.fx); fx.hit(p, -1, 2, A[1].col, A[1].D.fx); jolt(.5, p); slow(.35, .2); break;
      case 'tech': snd('tech'); fx.block([e.x, 1.2, .2], 1, 1, true); if (mode === 'fight') note(0, 'Throw escaped'); jolt(.2); break;
      case 'grab': snd('grab'); break;
      case 'block': snd('block', e.w); fx.block(p, e.dir, e.w, false); jolt(.05 + e.w * .06, p); foe.knock(e.dir, 0, 1); break;
      case 'perfect': snd('perfect'); fx.block(p, e.dir, e.w, true); slow(.35, .22); V.ca = .006; V.punch = .6; if (mode === 'fight') { note(1 - me, 'Perfect guard'); if (me === 1 && M.stats) M.stats.guard++; } break;
      case 'armor': snd('armor'); fx.block(p, e.dir, e.w, false); foe.flash = [...mix3(foe.col.a, WHITE, .4), .3]; if (mode === 'fight') note(1 - me, 'Shrugged off'); break;
      case 'super': snd('charge'); V.sup = 0; if (mode === 'fight') { const c = $('#cut'), D = act.D; c.className = 'ab'[me]; c.style.setProperty('--c', D.a); c.children[0].textContent = D.names.x; c.children[1].textContent = D.name; void c.offsetWidth; c.classList.add('on'); } flashWhite(.2); break;
      case 'rush': snd('swing', 3); V.blur = .2; V.at = [e.x, 1.2, 0]; break;
      case 'hit': hit(e, me, act, foe, C, F, p); break;
      case 'wall': { const o = A[1 - me].col; snd('wall'); fx.wall(e.x, e.y, e.side, o); jolt(.75, [e.x, e.y, 0]); V.ca = .008; V.punch = 1; act.knock(1, 3, 1.4); if (mode === 'fight') note(1 - me, 'Wall splat'); V.hype += .2; buzz(30); break; }
      case 'ground': snd('ground', e.hard); fx.dust(e.x, e.hard ? 16 : 8, { v: e.hard ? 3.4 : 2.2 }); if (e.hard) { fx.crack(e.x, 1, foe.col.a, 3); fx.wave(e.x, 0, 1.3, [.7, .6, .55], .6); fx.rocks(e.x, 8); } jolt(e.hard ? .5 : .2); break;
      case 'comboEnd': { const w = PRAISE.find((q) => e.n >= q[0]); if (w && mode === 'fight') { note(me, w[1]); if (e.n >= 8) Snd.roar(); } break; }
      case 'over': break;
    }
  };
  const hit = (e, me, act, foe, C, F, p) => {
    const big = e.hit === 'boom' || e.hit === 'crater', slam = e.hit === 'slam', w = e.w, kick = e.limb && e.limb[0] === 'f'; snd('hit', w, kick); if (e.sup || w > 1 || e.shot) snd('element', F, w); foe.knock(e.dir, Math.min(3, w), e.y - S.f[1 - me].y); foe.flash = [...(e.counter ? [1, .25, .1] : WHITE), .14 + w * .05];
    V.kick = [e.dir * (.03 + w * .035), 0]; V.at = p; V.hype = Math.min(1, V.hype + .03 + w * .035); V.orbit = clamp(V.orbit + e.dir * (.02 + w * .035), -.34, .34); buzz(8 + w * 10);
    if (slam || e.hit === 'crater') { fx.slam(e.x, C, e.hit === 'crater', F); jolt(slam ? .8 : 1.5, p); V.wind = slam ? 3 : 9; } else { fx.hit(p, e.dir, e.hit === 'squeeze' ? 1 : w, C, F, { counter: e.counter, sup: e.sup, many: e.scr && w < 3 }); jolt([.07, .17, .36, .62][w] + (e.counter ? .18 : 0), p); }
    if (w > 1) { V.punch = Math.max(V.punch, w * .4); V.ca = Math.max(V.ca, .002 + w * .002); } if (w > 2) V.blur = Math.max(V.blur, .10);
    if (big) { inkFlash(C.a, .13); V.blur = .34; V.ca = .014; V.wind = 8; slow(.25, .42); jolt(1.4, p); fx.slam(e.x, C, true, F); Snd.roar(); snd('ko'); buzz(80); } else if (e.counter && w > 1) { inkFlash([1, .2, .08], .06); slow(.4, .16); } if (e.counter && mode === 'fight') note(me, 'Counter');
    if (e.dead && mode === 'fight') { if (!big) inkFlash([1, .16, .05], .15); V.blur = .3; V.punch = 2; slow(.14, 1.15); jolt(1.1, p); snd('ko'); Snd.roar(); V.hype = 1; V.swing = e.dir; buzz([60, 40, 120]); } combo(me, e.n, S.f[me].run || e.dmg);
  };

  // ---------- one step of the fight ----------
  const step = () => {
    S.f.forEach((f, i) => { prev[i][0] = f.x; prev[i][1] = f.y; }); if (mode === 'select') { S.f[0].inv = 99; S.f[0].hp = S.f[0].max; S.f[0].x = -5.9; } S.step(mode === 'select' ? [{}, showcase()] : inputs()); taps.clear(); const ev = S.events; S.events = []; for (const e of ev) onEvent(e);
    if (mode === 'title' || M.kind === 'train') for (const f of S.f) { if (f.hp < f.max * .3 && f.st === 'stand') f.hp = f.max; if (M.kind === 'train' && f === S.f[0] && f.st === 'stand') f.meter = 100; } if (mode === 'select') { const f = S.f[1]; f.meter = 0; if (f.st === 'stand') f.x = damp(f.x, 1.35, 4, 1 / 60); }
    S.f.forEach((f, i) => { if (f.st === 'dash' && f.t === 1) { fx.dust(f.x, 6, { v: 1.8 }); if (mode === 'fight') Snd.play('swing', 1); } const s = S.scr; if (s && s.f === f && s.d.blink && Math.abs(f.x - prev[i][0]) > .5) { const C = A[i].col; for (const x of [f.x, prev[i][0]]) fx.element('bolt', [x, f.y + 1, 0], 1, 2, C); } if (s && s.f === f && s.d.strike === s.t && S.stop === 0 && s.lit !== s.t) { s.lit = s.t; strike(s.x + s.face * 1.1, A[i].col); } });
  };
  const strike = (x, C) => { for (let i = 0; i < 4; i++) { let a = [x + (Math.random() - .5) * 2, 9, -.4]; for (let k = 1; k <= 5; k++) { const b = [lerp(a[0], x, k / 5) + (k < 5 ? (Math.random() - .5) * .9 : 0), 9 - k * 1.8, 0]; fx.bolt(a, b, i ? .22 : .5, i % 2 ? C.b : C.a, .22 + i * .03, 3); a = b; } } fx.light([x, 2, .6], C.a, 8, 6); flashWhite(.35); snd('element', 'bolt', 4); };
  let showT = 0, showI = 0; const SHOW = [['p', 'p', 'p'], ['x'], ['s'], ['k', 'k', 'k'], ['x>'], ['xv'], []];
  const showcase = () => { const f = S.f[1], o = {}; showT++; const L = SHOW[showI % SHOW.length], at = showT - 46; if (at >= 0) { const i = Math.floor(at / 13); if (L[i] && at % 13 < 4) { o[L[i][0]] = true; if (L[i][1] === '>') o.l = true; if (L[i][1] === 'v') o.d = true; } if (i > L.length && f.st === 'stand') { showT = 0; showI++; } } return o; };

  // ---------- limbs that leave light behind ----------
  const glowLimbs = (i, dt) => {
    const f = S.f[i], a = A[i], C = a.col, m = f.st === 'atk' ? f.mv : null, s = S.scr && S.scr.f === f ? S.scr : null, want = {}; let hot = 0;
    if (m && !m.sup && m.limb) { const last = m.hits ? m.hits[m.hits.length - 1] + 4 : m.s + m.a; if (f.t >= m.s - 4 && f.t <= last + 2) for (const l of [m.limb, m.limb2]) if (l) want[l] = SPECIAL.has(m.id) ? 1 : .45 + (m.w || 0) * .28; if (SPECIAL.has(m.id) && f.t < last + 4) { hot = 1; const t = a.end(m.limb || 'hdR').tip; fx.burn(a.D.fx, t, C, dt, 1); if (m.limb2) fx.burn(a.D.fx, a.end(m.limb2).tip, C, dt, 1); } }
    if (m && m.sup) { hot = 1; if (S.flash) fx.gather(a.mid, C, dt || 1 / 60); else fx.burn(a.D.fx, a.mid, C, dt, 2); } if (m && m.shot && f.t < m.s) { hot = 1; if (!m.limb) fx.burn(a.D.fx, mix3(a.end('hdL').tip, a.end('hdR').tip, .5), C, dt, 2.2); }
    if (s) { for (const h of s.d.hits) if (s.t >= h[0] - 5 && s.t <= h[0] + 2 && h[3]) want[h[3]] = s.key === 'super' ? .9 : .7; if (s.key === 'super') { hot = 1; const c = s.d.charge; if (c && s.t > c[0] && s.t < c[1]) { const t = a.end('hdR').tip; fx.gather(t, C, dt); fx.burn(a.D.fx, t, C, dt, 1.3); if (a.id === 'mammoth') fx.burn('rock', [f.x, .1, 0], C, dt, 3); } else for (const l in want) fx.burn(a.D.fx, a.end(l).tip, C, dt, .6); } }
    for (const l of ['hdL', 'hdR', 'ftL', 'ftR', 'uaR']) { if (want[l]) { const e = a.end(l); fx.streak(i + l, e.tip, e.base, mix3(WHITE, C.a, hot ? .95 : .6), want[l], hot ? .20 : .13); } else fx.cut(i + l); }
    const full = f.meter >= 100 && mode === 'fight'; a.heat = damp(a.heat, hot ? .6 : full ? .35 : 0, 9, dt); const au = hot ? .34 : full ? .20 + .10 * Math.sin(clock * 7) : 0; a.aura = [...C.a, damp(a.aura[3], au, 10, Math.max(dt, .008))]; const g = m && m.ghost; a.hidden = !!(g && f.t >= g[0] && f.t < g[1]); if (a.hidden) fx.burn('bolt', [f.x, f.y + 1, 0], C, dt, 3);
    const hurt = S.stop > 0 && (f.st === 'hit' || f.st === 'air' || f.st === 'splat' || S.scr && S.scr.o === f), k = hurt ? .035 : 0; a.shake = [Math.sin(clock * 190) * k, Math.sin(clock * 151) * k * .3, 0];
  };

  // ---------- the camera ----------
  const cam = { src: '', cur: null, off: null, mid: 0, gap: 2.7, top: 0, ko: 0 }; const aspect = () => innerWidth / innerHeight;
  const key = (cams, t) => { let i = 0; while (i < cams.length - 1 && cams[i + 1][0] <= t) i++; const a = cams[i], b = cams[Math.min(i + 1, cams.length - 1)], q = clamp((t - a[0]) / Math.max(1, b[0] - a[0])), k = b === a || b[2] === 'cut' ? 0 : b[2] === 'i' ? q ** 3 : b[2] === 'o' ? 1 - (1 - q) ** 3 : smooth(q); return { eye: mix3(a[1].eye, b[1].eye, k), at: mix3(a[1].at, b[1].at, k), fov: lerp(a[1].fov, b[1].fov, k) }; };
  const camera = (real, alpha) => {
    const asp = aspect(), pos = S.f.map((f, i) => [lerp(prev[i][0], f.x, alpha), lerp(prev[i][1], f.y, alpha)]), tall = asp < 1, lens = tall ? .86 : .60; let want, src = 'fight', cut = false; const widen = (f) => asp >= 1.5 ? f : 2 * Math.atan(Math.tan(f / 2) * Math.min(2.2, 1.5 / asp));
    const x0 = mode === 'select' ? pos[1][0] : (pos[0][0] + pos[1][0]) / 2, gap = mode === 'select' ? 0 : Math.abs(pos[0][0] - pos[1][0]), top = Math.max(pos[0][1], pos[1][1]); cam.mid = damp(cam.mid, x0, 9, real); cam.gap = damp(cam.gap, gap, gap > cam.gap ? 9 : 3.2, real); cam.top = damp(cam.top, top, 7, real);
    const t = Math.tan(lens / 2), dist = Math.max(tall ? 5.4 : 4.75, (cam.gap / 2 + (tall ? .62 : 1.15)) / (t * asp), (cam.top + 1.9) / (2 * t) * .86 + .7), an = V.orbit + Math.sin(clock * .31) * .025;
    want = { eye: [cam.mid + Math.sin(an) * dist, 1.02 + dist * .055, Math.cos(an) * dist], at: [cam.mid, (tall ? .9 : 1.06) + cam.top * .44, 0], fov: lens };
    if (mode === 'title') { src = 'title'; const d = Math.max(5.4, dist * 1.05), a = .30 + Math.sin(clock * .13) * .18, sh = tall ? 0 : -d * t * asp * .40; want = { eye: [cam.mid + Math.sin(a) * d + sh * Math.cos(a), .85, Math.cos(a) * d - sh * Math.sin(a)], at: [cam.mid + sh * Math.cos(a), tall ? .5 : 1.16, -sh * Math.sin(a)], fov: lens }; }
    else if (mode === 'select') { src = 'select'; const d = tall ? 6.6 : 4.9, a = -.12 + Math.sin(clock * .4) * .10, sh = tall ? 0 : -d * t * asp * .26; want = { eye: [cam.mid + Math.sin(a) * d + sh, .95, Math.cos(a) * d], at: [cam.mid + sh, (tall ? .45 : .86) + cam.top * .4, 0], fov: lens }; }
    else if (mode === 'result') { src = 'result'; const w = M.winner < 0 ? 0 : M.winner, d = tall ? 5.4 : 3.9, a = .22 + Math.sin(clock * .25) * .15, sh = tall ? 0 : -d * t * asp * .36; want = { eye: [pos[w][0] + Math.sin(a) * d + sh, .92, Math.cos(a) * d], at: [pos[w][0] + sh, tall ? .6 : 1.08, 0], fov: lens }; }
    else if (S.flash) { src = 'flash'; cut = cam.src !== 'flash'; const i = S.flash.who, f = S.f[i], k = S.flash.t / S.flash.len, a = lerp(.95, .45, smooth(k)) * f.face, d = lerp(2.9, 2.15, smooth(k)) * (A[i].id === 'mammoth' ? 1.25 : 1); want = { eye: [f.x + Math.sin(a) * d, lerp(.55, 1.15, k), Math.cos(a) * d], at: [f.x + .04 * f.face, A[i].id === 'mammoth' ? 1.32 : 1.18, 0], fov: widen(.70) }; }
    else if (S.scr && S.scr.d.cams.length) { const s = S.scr; src = 'scr' + (s.key === 'super'); const c = key(s.d.cams, s.t + (S.stop > 0 ? 0 : alpha)); cut = cam.src !== src && s.d.cams[0][2] === 'cut'; const at = (v) => [s.x + v[0] * s.face, v[1], v[2]]; want = { eye: at(c.eye), at: at(c.at), fov: widen(c.fov) }; }
    else if (M.phase === 'over' && M.pt > 2.1 && M.winner >= 0 && S.f[M.winner].st === 'win') { src = 'win'; const f = S.f[M.winner], d = tall ? 5 : 3.3, a = .34 * f.face * (1 - M.pt * .06); want = { eye: [f.x + Math.sin(a) * d, .78, Math.cos(a) * d], at: [f.x, 1.12, 0], fov: lens }; }
    else if (M.phase === 'over' && S.over && S.over.how === 'ko' && M.pt < 2.1) { src = 'ko'; const l = 1 - S.over.win, a = V.swing * lerp(.2, .75, smooth(M.pt / 1.8)), d = dist * lerp(.86, .78, smooth(M.pt)); want.at = [lerp(cam.mid, pos[l][0], .4), want.at[1], 0]; want.eye = [want.at[0] + Math.sin(a) * d, lerp(1.1, .55, smooth(M.pt)), Math.cos(a) * d]; }
    else if (M.phase === 'intro' && M.round === 1) { const k = smooth(M.pt / 1.5), a = lerp(-1.0, V.orbit, k), d = lerp(3.1, dist, k); want.eye = [cam.mid + Math.sin(a) * d, lerp(.5, want.eye[1], k), Math.cos(a) * d]; }
    if (cam.src !== src) { if (!cam.cur || cut || cam.src === 'flash' || mode === 'select' && cam.src !== 'select' || cam.hard) cam.off = null; else cam.off = { e: KR.sub(cam.cur.eye, want.eye), a: KR.sub(cam.cur.at, want.at), f: cam.cur.fov - want.fov }; cam.src = src; cam.hard = false; } if (cam.off) { const q = Math.exp(-5.5 * real); cam.off.e = KR.mul(cam.off.e, q); cam.off.a = KR.mul(cam.off.a, q); cam.off.f *= q; want = { eye: add(want.eye, cam.off.e), at: add(want.at, cam.off.a), fov: want.fov + cam.off.f }; }
    want.eye[1] = Math.max(.22, want.eye[1]); cam.cur = { eye: want.eye.slice(), at: want.at.slice(), fov: want.fov };
    const k = V.shake ** 1.6 * .11 * Math.min(1.6, KR.len(KR.sub(want.eye, want.at)) / 4.5), T = clock, n = (a, b) => Math.sin(T * a) * .6 + Math.sin(T * b + 1.7) * .4, sx = n(71, 113) * k + V.kick[0], sy = n(83, 97) * k; return { eye: add(want.eye, [sx, sy, 0]), at: add(want.at, [sx * .5 + V.kick[0] * .5, sy * .6, 0]), fov: want.fov * (1 - V.punch * .05), roll: n(59, 89) * k * .22 };
  };

  // ---------- each picture ----------
  const qual = { scale: 1, ms: small ? 2 : 4, ref: small ? .33 : .5 }, heavy = { t: 0, n: 0, hold: 2 }; let Q = { ...qual }, dpr = 1; if (params.has('q')) { const [s, m, r] = params.get('q').split(',').map(Number); Object.assign(Q, { scale: s, ms: m, ref: r }); heavy.hold = 1e9; }
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75); const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const cap = small ? 1.3e6 : 2.9e6, s = Math.min(1, Math.sqrt(cap / (w * h))) * Q.scale; stage.resize(w * s, h * s, Q); };
  const watch = (real) => { if (document.hidden || real > .2 || paused) return; if (heavy.hold > 0) { heavy.hold -= real; return; } heavy.t += real; if (++heavy.n < 50) return; const ms = heavy.t / heavy.n * 1000; heavy.t = heavy.n = 0; if (ms > 19.5) { heavy.hold = 1; if (Q.ms > 2) Q = { ...Q, ms: 2 }; else if (Q.scale > .72) Q = { ...Q, scale: Q.scale * .86 }; else if (Q.ref > .34) Q = { ...Q, ref: .33 }; else if (Q.ms) Q = { ...Q, ms: 0 }; else if (Q.scale > .5) Q = { ...Q, scale: Q.scale * .86 }; else if (Q.ref) Q = { ...Q, ref: 0 }; if (Q.scale < .8) fx.rich = .6; } };
  const draw = (real) => {
    const fade = (k, r) => V[k] = damp(V[k], 0, r, real); for (const [k, r] of [['shake', 5.5], ['punch', 8], ['blur', 7], ['ca', 7], ['white', 9], ['orbit', .55]]) fade(k, r); V.kick[0] = damp(V.kick[0], 0, 12, real); V.wind = damp(V.wind, 1 + .5 * Math.sin(clock * .7), 1.6, real); V.hype = clamp(damp(V.hype, M.phase === 'over' ? .9 : .18, .22, real)); V.ink -= real;
    const held = S.flash ? 0 : S.stop > 0 ? .12 : 1, dt = real * V.rate * held, alpha = acc; S.f.forEach((f, i) => { const v = Object.create(f, { self: { value: f } }), far = Math.abs(f.x - prev[i][0]) > .5; v.x = far ? f.x : lerp(prev[i][0], f.x, alpha); v.y = lerp(prev[i][1], f.y, alpha); A[i].update(v, S, alpha, dt, real * (S.flash ? 1 : V.rate), V.wind); glowLimbs(i, real * V.rate * (S.flash ? 1 : held)); });
    for (const s of S.shots) if (!s.dead) fx.shot(s, A[S.f[0] === s.own ? 0 : 1].col, dt); fx.motes(cam.mid, real, mix3([1, .55, .2], [.5, .5, 1], V.tod / 2)); fx.update(dt, real); V.tod = damp(V.tod, clamp(M.round - 1, 0, 2), .7, real);
    // the backdrop of a super
    let amt = 0, dark = 1; if (S.flash) { amt = smooth(S.flash.t / 8); dark = 1 - amt * .9; const w = A[S.flash.who]; V.supMode = 0; V.supC = [KR.mul(w.col.a, .22), KR.mul(w.col.b, .30)]; V.supAt = [S.f[S.flash.who].x, 1.1, 0]; } else if (S.scr && S.scr.key === 'super') { const s = S.scr, D = s.f.D, end = s.d.free, sky = D.id === 'mammoth' ? s.t > 42 : s.t > end; amt = sky ? 0 : .88; dark = sky ? 1 : .12; V.supMode = D.super.mode; V.supC = [KR.mul(A[S.who(s.f)].col.a, .22), KR.mul(A[S.who(s.f)].col.b, .30)]; V.supAt = [(s.f.x + s.o.x) / 2, s.f.y + 1.1, 0]; } V.sup = damp(V.sup, amt, 13, real); V.dim = damp(V.dim, dark, 13, real);
    const c = camera(real, alpha), people = A.filter((a, i) => !(S.flash && i !== S.flash.who) && !(mode === 'select' && i === 0)); if (mode === 'select') for (const a of A) if (a !== A[1]) a.x = A[1].x;
    const ink = V.ink > 0 ? 1 : 0, F = { cam: c, time: clock, tod: V.tod, hype: V.hype, people, fx: { n: fx.n, flat: fx.flat, data: fx.data }, ribs: fx.rib, points: fx.lights.slice(-4), rings: fx.rings, sup: { amt: V.sup, a: V.supC[0], b: V.supC[1], at: V.supAt || [0, 1, 0], mode: V.supMode }, dim: V.dim, lit: 1, post: { at: V.at, blur: V.blur, ca: V.ca, ink, inkC: V.inkC, white: V.white * .8, sat: V.slow > 0 && M.phase === 'over' ? .8 : 1.08 } }; fit(); stage.draw(F);
  };
  const frame = (now) => {
    requestAnimationFrame(frame); const real = Math.min(.05, Math.max(0, (now - last) / 1000)); watch((now - last) / 1000); last = now; padMenu(); if (paused || !S || mode === 'load') return; advance(real);
  };
  const advance = (real) => { clock += real; if (V.slow > 0) { V.slow -= real; if (V.slow <= 0) V.rate = 1; } else V.rate = 1; acc += real * 60 * V.rate; let n = 0; while (acc >= 1 && n++ < 4) { acc -= 1; step(); } if (acc > 1) acc = 0; if (mode === 'fight') { referee(real); if (mode === 'fight') hud(real); } Snd.hype = V.hype; draw(real); };

  // ---------- rounds ----------
  const begin = (o = {}) => { const ids = o.ids || M.picks; S = new KR.Fight(ids[0], ids[1], { endless: o.endless }); A = ids.map((id) => actors[id]); for (const a of A) { a.reset(); a.hidden = false; } prev = S.f.map((f) => [f.x, f.y]); acc = 0; V.rate = 1; V.slow = 0; V.orbit = 0; V.sup = 0; V.dim = 1; V.swing = 0; fx.clear(); cam.hard = true; cam.src = ''; cam.mid = 0; cam.gap = 2.7; cam.top = 0; };
  const round = () => { begin({ endless: M.kind === 'train' }); S.f.forEach((f, i) => { f.meter = M.meters[i]; side[i].v.lag = 1; side[i].v.off = 0; side[i].combo.classList.remove('on'); }); const seed = Math.floor(Math.random() * 1e9); M.brains = M.kind === 'solo' ? [null, new KR.Brain(set.level, seed)] : [null, null]; M.phase = 'intro'; M.pt = 0; M.said = 0; M.winner = -1; marks(); drop(); };
  const marks = () => side.forEach((q, i) => { q.nm.textContent = A[i].D.name; q.pips.forEach((p, k) => { p.classList.toggle('on', k < M.wins[i]); p.style.display = M.kind === 'train' ? 'none' : ''; }); });
  const referee = (real) => {
    M.pt += real; const say = (n, t, f) => { if (M.said === n && M.pt > t) { M.said++; f(); } };
    if (M.phase === 'intro') { if (M.kind === 'train') { if (M.pt > .6) { M.phase = 'play'; S.live = true; call('Go', 'hot', .8); Snd.play('call'); } return; } say(0, .25, () => { call(M.wins[0] === 1 && M.wins[1] === 1 ? 'Final round' : 'Round ' + M.round, '', 1.1); Snd.play('call'); }); say(1, 1.45, () => { call('Fight!', 'hot', .9); Snd.play('gong'); Snd.roar(); }); if (M.pt > 1.7) { M.phase = 'play'; S.live = true; } return; }
    if (M.guide > 0) { M.guide -= real; if (M.guide <= 0) $('#moves').hidden = true; }
    if (M.phase === 'play' && S.over) { M.phase = 'over'; M.pt = 0; M.said = 0; M.winner = S.over.win; M.stats.best = Math.max(M.stats.best, S.f[0].best); }
    if (M.phase === 'over') {
      const ko = S.over.how === 'ko', w = M.winner; say(0, ko ? .30 : .05, () => { call(ko ? 'K.O.' : 'Time', 'red', 1.6); Snd.play('gong'); if (w >= 0) { M.wins[w]++; marks(); } }); if (S.scr) { M.pt = Math.min(M.pt, 1.9); return; }
      if (M.pt > 1.7) S.f.forEach((f, i) => { if (f.st === 'stand' && !f.ko) S.set(f, i === w || w < 0 ? 'win' : 'lose'); }); say(1, 2.35, () => { if (w < 0) call('Draw'); else { const f = S.f[w], flaw = f.hp === f.max; call(A[w].D.name + ' wins', 'hot', 1.7, flaw ? 'Not a scratch' : ''); Snd.roar(); } }); if (M.pt > 4.3) { M.meters = S.f.map((f) => Math.min(f.meter, 100)); if (Math.max(...M.wins) >= 2) finish(); else { M.round++; wipe(round); } }
    }
  };
  const wipe = (f) => { V.white = 0; f(); };
  const match = () => { GS.level(M.kind === 'solo' ? set.level + 1 : 0); M.wins = [0, 0]; M.round = 1; V.tod = 0; M.meters = [0, 0]; M.stats = { best: 0, guard: 0, from: clock }; go('fight'); round(); const g = $('#moves'); g.hidden = true; if (!touch && M.kind !== 'duo' && (M.kind === 'train' || !set.seen)) { guide(); M.guide = M.kind === 'train' ? 0 : 11; if (M.kind !== 'train') { set.seen = 1; keep(); } } };
  const guide = () => { const D = KR.fighter(M.picks[0]), g = $('#moves'), L = [['J', 'Punch'], ['K', 'Kick'], ['L', 'Smash'], ['U', D.names.u], ['D U', D.names.fu], ['S U', D.names.du], ['S L', 'Launcher'], ['I', 'Throw'], ['O', D.names.x]]; g.replaceChildren(); const b = document.createElement('b'), d = document.createElement('div'); b.textContent = D.name; for (const [k, t] of L) { const s = document.createElement('span'), u = document.createElement('span'); for (const c of k.split(' ')) { const q = document.createElement('kbd'); q.textContent = c; s.append(q); } u.textContent = t; d.append(s, u); } g.append(b, d); g.hidden = false; };
  const finish = () => { // the match is decided
    const w = M.wins[0] >= 2 ? 0 : 1, solo = M.kind === 'solo', won = solo && w === 0, more = won && M.ladder.length; M.winner = w; go('result'); if (won) { const st = 3 - M.ladder.length, n = set.level + 1; set.stars = { ...set.stars, [n]: Math.max(set.stars[n] || 0, st) }; keep(); GS.win(st); } else if (solo) GS.fail('lost'); const N = A[w].D.name, L = A[1 - w].D.name; $('#resTitle').textContent = solo ? won ? more ? 'You win' : 'Roof king' : 'Knocked out' : N + ' wins'; $('#resLine').textContent = solo ? won ? more ? `${L} is down. ${KR.fighter(M.ladder[0]).name} is next.` : 'All three are down. The roof is yours.' : `${N} holds the roof. Get up and swing again.` : `${L} wants a rematch.`;
    const s = M.stats, t = Math.round(clock - s.from), li = [['Rounds', M.wins.join(' to ')], ['Longest combo', s.best + (s.best === 1 ? ' hit' : ' hits')], ...(solo ? [['Perfect guards', s.guard]] : []), ['Time', Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')]]; $('#resStats').replaceChildren(...li.map(([a, b]) => { const l = document.createElement('li'), q = document.createElement('b'); q.textContent = b; l.append(q, a); return l; })); $('#resNext').hidden = !more; $('#resAgain').classList.toggle('big', !more); for (const f of S.f) if (f.st === 'stand') S.set(f, S.who(f) === w ? 'win' : 'lose');
  };

  // ---------- screens ----------
  const SCREENS = { title: '#title', select: '#select', vs: '#versus', result: '#result' }; const go = (m) => { mode = m; box.dataset.mode = m; for (const k in SCREENS) $(SCREENS[k]).classList.toggle('show', k === m); box.classList.remove('cine'); pause(false); if (m !== 'fight') { $('#moves').hidden = true; M.phase = ''; $('#call').replaceChildren(); } Snd.mode(m === 'fight' ? 'fight' : 'title'); document.activeElement && document.activeElement.blur && document.activeElement.blur(); };
  const pause = (v) => { if (v === paused || v && mode !== 'fight') return; paused = v; $('#paused').classList.toggle('show', v); if (v) drop(); Snd.mode(v ? 'quiet' : mode === 'fight' ? 'fight' : 'title'); };
  const how = (v) => { sheet = v ? 'how' : null; $('#how').classList.toggle('show', v); };
  const title = () => { const I = KR.IDS, a = Math.floor(Math.random() * 4), b = (a + 1 + Math.floor(Math.random() * 3)) % 4; go('title'); M.round = 1; V.tod = 0; begin({ ids: [I[a], I[b]], endless: true }); S.live = true; M.brains = [new KR.Brain(2, Math.random() * 1e6 | 0), new KR.Brain(2, Math.random() * 1e6 | 0)]; };
  let chosen = 0, turn = 0; const cards = [];
  const select = (kind) => { M.kind = kind; turn = 0; go('select'); M.round = 1; V.tod = 0; chosen = clamp(set.pick | 0, 0, 3); for (const c of cards) c.classList.remove('one'); $('#level').style.display = kind === 'solo' ? '' : 'none'; $('#selTitle').textContent = kind === 'duo' ? 'Player 1, pick a fighter' : 'Choose your fighter'; show(); };
  const move = (d) => { let n = chosen; do n = (n + d + 4) % 4; while (turn && KR.IDS[n] === M.picks[0]); if (n !== chosen) { chosen = n; Snd.play('tick'); show(); } };
  const show = () => {
    const id = KR.IDS[chosen], D = KR.fighter(id); cards.forEach((c, i) => { c.classList.toggle('on', i === chosen); c.setAttribute('aria-checked', i === chosen); }); begin({ ids: [KR.IDS[(chosen + 1) % 4], id], endless: true }); S.live = true; showT = 0; showI = 0; const bio = $('.bio'); bio.style.setProperty('--c', D.a); $('#bioName').textContent = D.name; $('#bioStyle').textContent = D.style; $('#bioLine').textContent = D.line;
    $('#bioStats').replaceChildren(...['Speed', 'Power', 'Reach'].flatMap((n, i) => { const a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = n; b.setAttribute('aria-label', D.stats[i] + ' of 5'); for (let k = 0; k < 5; k++) { const q = document.createElement('i'); if (k < D.stats[i]) q.className = 'on'; b.append(q); } return [a, b]; })); $('#bioMoves').replaceChildren(...[['U', 'u'], ['D U', 'fu'], ['S U', 'du'], ['O', 'x']].map(([k, n]) => { const l = document.createElement('li'); for (const c of k.split(' ')) { const q = document.createElement('kbd'); q.textContent = c; if (!touch && M.kind !== 'duo') l.append(q); } l.append(D.names[n]); return l; }));
  };
  const confirm = () => {
    if (mode === 'title') return select('solo'); if (mode === 'result') return ($('#resNext').hidden ? $('#resAgain') : $('#resNext')).click(); if (mode !== 'select') return; const id = KR.IDS[chosen]; Snd.play('pick');
    if (M.kind === 'duo') { if (!turn) { M.picks[0] = id; turn = 1; cards[chosen].classList.add('one'); $('#selTitle').textContent = 'Player 2, pick a fighter'; move(1); return; } M.picks[1] = id; return versus(); }
    set.pick = chosen; keep(); M.picks[0] = id; const others = KR.IDS.filter((q) => q !== id); for (let i = 2; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [others[i], others[j]] = [others[j], others[i]]; } M.ladder = others; M.picks[1] = M.ladder.shift(); if (M.kind === 'train') match(); else versus();
  };
  const versus = () => { go('vs'); [0, 1].forEach((i) => { const D = KR.fighter(M.picks[i]), e = $('.vs.' + 'ab'[i]); e.style.setProperty('--c', D.a); e.querySelector('b').textContent = D.name; e.querySelector('canvas').getContext('2d').drawImage(faces[M.picks[i]], 0, 0, 520, 640); }); Snd.play('hit', 3); Snd.play('gong'); const k = ++vsN; setTimeout(() => { if (mode === 'vs' && k === vsN) match(); }, 1900); }; let vsN = 0;

  $('#goFight').onclick = () => select('solo'); $('#goDuo').onclick = () => select('duo'); $('#goTrain').onclick = () => select('train'); $('#goHow').onclick = () => how(true); $('#pHow').onclick = () => how(true); $('#howDone').onclick = () => how(false); $('#selBack').onclick = () => { if (turn) select('duo'); else title(); }; $('#selGo').onclick = confirm; $('#pauseBtn').onclick = () => pause(true); $('#resume').onclick = () => pause(false); $('#quit').onclick = title; $('#resHome').onclick = title; $('#resAgain').onclick = versus; $('#resNext').onclick = () => { M.picks[1] = M.ladder.shift(); versus(); };
  const knob = (id, k) => { const b = $(id), f = () => { b.classList.toggle('off', !set[k]); Snd.toggle(k, set[k]); }; b.onclick = () => { set[k] = !set[k]; keep(); f(); b.blur(); }; f(); }; knob('#muteBtn', 'sound'); knob('#musicBtn', 'music'); { const b = $('#pFlash'), f = () => b.textContent = 'Flashes: ' + (set.flash ? 'on' : 'off'); if (saved.flash === undefined && matchMedia('(prefers-reduced-motion: reduce)').matches) set.flash = false; b.onclick = () => { set.flash = !set.flash; keep(); f(); }; f(); }
  const lev = $$('#level button'), showLev = () => lev.forEach((b) => { b.classList.toggle('on', +b.dataset.v === set.level); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', +b.dataset.v === set.level); }); for (const b of lev) b.onclick = () => { set.level = +b.dataset.v; keep(); showLev(); b.blur(); }; showLev();

  // ---------- getting ready ----------
  const portrait = (id) => { // a picture of each for the cards
    const a = actors[id], D = a.D, big = id === 'mammoth', f = { st: 'stand', t: 0, face: 1, x: 0, y: 0, vx: 0, n: 0, kind: '' }, W = cv.width, H = cv.height, asp = W / H, want = .82, fov = .40 * (asp < want ? want / asp : 1); for (let i = 0; i < 14; i++) a.update(f, { stop: 0, flash: null, scr: null }, 0, 1 / 60, 1 / 60, 1.4); const y = big ? 1.52 : 1.45, d = big ? 3.1 : 2.6;
    stage.draw({ cam: { eye: [1.3, y - .12, d], at: [.06, y, 0], fov }, time: 3, tod: 0, hype: 0, people: [a], fx: { n: 0, flat: 0, data: fx.data }, ribs: { n: 0, data: fx.rib.data }, points: [{ p: [-.7, 1.6, -.6], c: a.col.a, k: 3 }], rings: [], sup: { amt: 1, a: a.col.a, b: a.col.b, at: [0, 1.4, 0], mode: 0 }, dim: 0, lit: 1, post: {} });
    const c = document.createElement('canvas'); c.width = 520; c.height = 640; const h = asp < want ? W / want : H, w = h * want; c.getContext('2d').drawImage(cv, (W - w) / 2, (H - h) / 2, w, h, 0, 0, 520, 640); a.reset(); faces[id] = c; void D;
  };
  const sculpt = (id, fine) => new Promise((ok) => {
    const here = async () => ok(await KR.buildBody(id, fine, () => new Promise((r) => setTimeout(r, 0)))); let w; try { w = new Worker('worker.js'); } catch { here(); return; }
    w.onmessage = (e) => { w.terminate(); ok({ rig: KR.rig(KR.LOOKS[id].rig), mesh: e.data.mesh, tails: e.data.tails }); }; w.onerror = () => { w.terminate(); here(); }; w.postMessage({ id, fine });
  });
  const load = async () => {
    const bar = (v, t) => { $('#bar').style.transform = `scaleX(${v})`; if (t) $('#loadTxt').textContent = t; }, stuck = (t) => { $('#loadTxt').textContent = t; $('.bar').style.display = 'none'; }; bar(.06); const ids = KR.IDS, fine = +params.get('fine') || (small ? 1.8 : 1.25); let n = 0; const names = () => bar(.1 + n * .2, n < 4 ? 'Waking ' + KR.FIGHTERS[ids[n]].name : 'Lighting the roof'); names();
    const bodies = Promise.all(ids.map((id) => sculpt(id, fine).then((b) => { n++; names(); return b; }))); await new Promise((r) => setTimeout(r, 30)); try { stage = KR.makeStage(cv); } catch (e) { console.error(e); } if (!stage) { stuck('This game needs WebGL 2, and this browser has it off. Try another browser or turn on hardware acceleration.'); return; }
    cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); fx = new KR.FX(stage.FXN); if (small) fx.rich = .6; const B = await bodies; ids.forEach((id, i) => { actors[id] = new KR.Actor(id, B[i], stage.mesh(B[i].mesh)); });
    // the phone took back the graphics memory while the player was in another app: build the roof and the fighters again, and the fight goes on
    cv.addEventListener('webglcontextrestored', () => { const again = KR.makeStage(cv); if (!again) { location.reload(); return; } stage = again; ids.forEach((id, i) => { actors[id].mesh = stage.mesh(B[i].mesh); }); fit(); });
    if (document.fonts) Promise.race([document.fonts.load('40px Anton'), new Promise((r) => setTimeout(r, 2500))]).then(() => stage.redraw()).catch(() => {});
    fit(); for (const id of ids) portrait(id); ids.forEach((id, i) => { const c = document.createElement('button'), q = document.createElement('canvas'), b = document.createElement('b'); c.className = 'card'; c.setAttribute('role', 'radio'); c.style.setProperty('--c', KR.FIGHTERS[id].a); q.width = 260; q.height = 320; q.getContext('2d').drawImage(faces[id], 0, 0, 260, 320); b.textContent = KR.FIGHTERS[id].name; c.append(q, b); c.onclick = () => { if (turn && id === M.picks[0]) return; if (chosen === i && c.classList.contains('on')) return; chosen = i; Snd.play('tick'); show(); }; cards.push(c); $('#cards').append(c); });
    bar(1); title(); last = performance.now(); requestAnimationFrame(frame); setTimeout(() => $('#loading').classList.add('gone'), 120);
  };
  if (params.has('test')) KR.test = { get S() { return S; }, get A() { return A; }, M, V, cam, set, go, match, round, advance, down, taps, draw, get fx() { return fx; }, get Q() { return Q; }, get mode() { return mode; }, get stage() { return stage; }, hold(v) { paused = v; }, still(n = 1) { for (let i = 0; i < n; i++) advance(1 / 60); } };
  load().catch((e) => { console.error(e); $('#loadTxt').textContent = 'Something went wrong while loading. Reload to try again.'; });
})();
