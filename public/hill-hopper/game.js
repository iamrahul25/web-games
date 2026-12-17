/* Hill Hopper: the loop, the camera, dust and sparks, the dashboard and the screens. The car itself lives in engine.js. */
(function () {
  'use strict';
  const { min, max, abs, floor, round, sin, cos, PI, hypot, random } = Math, TAU = PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, $ = (id) => document.getElementById(id);
  // ?rich plays on a separate save with a full purse, to try everything without earning it first.
  const rich = /[?&]rich/.test(location.search), KEY = rich ? 'hill-hopper-rich' : 'hill-hopper-v1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const save = Object.assign({ best: {}, coins: rich ? 999999 : 0, gems: rich ? 99 : 0, runs: 0, scene: 'meadow', ride: 'jeep', scenes: ['meadow'], rides: ['jeep'], up: {}, set: {}, paint: {}, paints: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })());
  if (typeof save.best === 'number') save.best = { meadow: save.best }; // the first version had one scene

  // ------------------------------------------------------------------ the purse, and the account
  // Coins and gems are kept as what each copy of the save earned and spent (purse.l[copy] = { c, cs, g, gs, runs }); the
  // balance is the sum over the copies. This device's copy is purse.me, new whenever a save starts from nothing. So the
  // account can add up play from every device without one device's purse ever replacing another's.
  const copyId = () => (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
  if (!save.purse?.me) save.purse = { me: copyId(), l: {} };
  // a save from before the purse: what it holds was earned here
  const mine = () => (save.purse.l[save.purse.me] ||= { c: 0, cs: 0, g: 0, gs: 0, runs: 0 });
  if (!save.purse.l[save.purse.me]) Object.assign(mine(), { c: save.coins, g: save.gems, runs: save.runs });
  function tally() { let c = 0, g = 0, r = 0; for (const x of Object.values(save.purse.l)) { c += (x.c || 0) - (x.cs || 0); g += (x.g || 0) - (x.gs || 0); r += x.runs || 0; } save.coins = max(0, c); save.gems = max(0, g); save.runs = r; }
  tally();
  const earn = (c, gems, run) => { const m = mine(); m.c += c; m.g += gems; m.runs += run ? 1 : 0; tally(); };
  const spend = (c, gems = 0) => { const m = mine(); m.cs += c; m.gs += gems; tally(); };

  // Signed in, the site sends this to the account and puts the account's back (public/shared/gshell.js, GS.sync).
  const SYNC = !rich && window.GS?.sync ? GS.sync('hill-hopper') : null;
  /** The save in the form that merges across devices: bests and upgrades only go up, what was bought stays, choices go to the newest. */
  function toSync() {
    const m = {}, has = [], v = { scene: save.scene, ride: save.ride };
    for (const [k, d] of Object.entries(save.best)) if (d > 0) m['best.' + k] = floor(d);
    for (const [r, parts] of Object.entries(save.up)) for (const [p, n] of Object.entries(parts || {})) if (n > 0) m[`up.${r}.${p}`] = n;
    for (const k of save.scenes) has.push('scene:' + k); for (const k of save.rides) has.push('ride:' + k);
    for (const [r, list] of Object.entries(save.paints)) for (const i of list || []) has.push(`paint:${r}:${i}`);
    for (const [r, i] of Object.entries(save.paint)) v['paint.' + r] = i;
    for (const [r, o] of Object.entries(save.set)) { if (o?.height) v['height.' + r] = o.height; if (o?.stiff) v['stiff.' + r] = o.stiff; }
    return { max: m, has, cnt: save.purse.l, pick: save.at ? { at: save.at, v } : undefined };
  }
  /** Takes in the merged form: whatever it has that this save lacks. True when anything changed. */
  function fromSync(f) {
    if (!f) return false; const was = JSON.stringify(save), S = Hill.SCENES, V = Hill.VEHICLES, int = (n) => Number.isInteger(n) ? n : null;
    for (const [k, n] of Object.entries(f.max || {})) {
      const [kind, a, b] = k.split('.');
      if (kind === 'best' && S[a]) save.best[a] = max(save.best[a] || 0, n);
      else if (kind === 'up' && V[a] && b in Hill.PARTS) { const u = (save.up[a] ||= {}); u[b] = max(u[b] || 0, min(Hill.LEVELS, n)); }
    }
    for (const k of f.has || []) {
      const [kind, a, b] = k.split(':'), i = +b;
      if (kind === 'scene' && S[a] && !save.scenes.includes(a)) save.scenes.push(a);
      else if (kind === 'ride' && V[a] && !save.rides.includes(a)) save.rides.push(a);
      else if (kind === 'paint' && Car.ART[a]?.paints[i] && !(save.paints[a] ||= [0]).includes(i)) save.paints[a].push(i);
    }
    for (const [id, c] of Object.entries(f.cnt || {})) { const x = (save.purse.l[id] ||= {}); for (const [k, n] of Object.entries(c)) x[k] = max(x[k] || 0, n); }
    const p = f.pick;
    if (p && p.at > (save.at || 0)) {
      save.at = p.at;
      for (const [k, x] of Object.entries(p.v || {})) {
        const [kind, r] = k.split('.');
        if (kind === 'scene' && save.scenes.includes(x)) save.scene = x;
        else if (kind === 'ride' && save.rides.includes(x)) save.ride = x;
        else if (kind === 'paint' && (save.paints[r] || [0]).includes(x)) save.paint[r] = x;
        else if ((kind === 'height' || kind === 'stiff') && V[r] && int(x) !== null && abs(x) <= 2) (save.set[r] ||= {})[kind] = x;
      }
    }
    tally(); return JSON.stringify(save) !== was;
  }
  fromSync(SYNC?.get());
  /** Save. `chose`: the player picked a vehicle, scene, paint or set-up just now, so this choice is the newest one. */
  const keep = (chose) => { if (chose === true) save.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } SYNC?.put(toSync()); };
  try { Snd.mute(localStorage.getItem('oolo.sound.muted') === '1'); } catch { /* private mode */ }

  // ------------------------------------------------------------------ graphics
  // dpr: the most canvas pixels per screen point. parts: the most dust and sparks at once; puffs: how much dust. The rest goes to
  // Scene.quality: how sharp the far hills are, and which small things are drawn at all.
  const GFX = {
    low: { dpr: 1, parts: 70, puffs: .45, layer: .75, blades: 0, small: false, bands: false, clouds: 2, birds: false, weather: .4, glint: false },
    medium: { dpr: 1.5, parts: 150, puffs: .75, layer: 1, blades: .5, clouds: 3, weather: .7 },
    high: { dpr: 2, parts: 260, puffs: 1 },
  };
  /** Until the player picks, phones start on medium, and slow ones on low. */
  const guess = () => { const n = navigator, slow = (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 3; return matchMedia('(pointer:coarse)').matches ? (slow ? 'low' : 'medium') : slow ? 'medium' : 'high'; };
  let gfxName = GFX[save.gfx] ? save.gfx : guess(), gfx = GFX[gfxName]; Scene.quality(gfx);

  const stage = $('stage'), cv = $('cv'), g = cv.getContext('2d', { alpha: false });
  let W = 0, HH = 0, D = 1, S = 60, tall = false, w, d, titleY = .6, mode = 'title', panel = '', shown = save.ride, paused = false, clock = 0, last = 0, endT = 0, shot = false, lowT = 0;
  let parts = [], flying = [], shake = 0, shownCoins = 0, bestAtStart = 0, beaten = false;
  const cam = { x: 0, y: 0, z: 1, sx: 0, sy: 0 };

  const vehicle = (id) => Hill.tune(id, save.up[id], save.set[id]), coat = (id) => Car.ART[id].paints[save.paint[id] || 0], VOICE = { jeep: 1, bike: 1.45, truck: .68, racer: 1.2 };

  // ------------------------------------------------------------------ size
  let painted = '';
  /** Size the canvas to the stage. True when the pictures need painting again. */
  function measure() {
    W = stage.clientWidth; HH = stage.clientHeight; if (!W || !HH) return false;
    D = min(gfx.dpr, window.devicePixelRatio || 1); tall = HH > W; S = min(W / (tall ? 12.4 : 18.5), HH / 9.4);
    const key = [W, HH, D, save.scene, gfxName].join(); if (key === painted) return false;
    painted = key; cv.width = round(W * D); cv.height = round(HH * D); return true;
  }
  /** Paint the scene for this size: only if the size changed, unless forced (the fonts came late). */
  function resize(force) { if ((!measure() && !force) || !W) return; Scene.setup(save.scene, W, HH, S, D); fit(); }
  /** What goes with a new paint: the wheels and the dashboard at this size, and the title kept clear of the car. */
  function fit() { Car.setup(vehicle(shown)); makeDash(); clear(); }

  // ------------------------------------------------------------------ loading
  // The stage starts with the loading screen up (index.html). The pictures are painted behind it a piece at a time, so its
  // bar moves, and it lifts once a frame of the scene is on screen.
  let busy = true;
  const later = (ms) => new Promise((r) => setTimeout(r, ms)), nextFrame = () => new Promise((r) => requestAnimationFrame(r));
  function progress(p, text) { $('loadBar').style.setProperty('--p', clamp(p, 0, 1).toFixed(3)); if (text) txt('loadTxt', text); }
  async function rebuild(text) {
    if (!stage.classList.contains('loading')) { stage.classList.add('loading'); await later(200); }
    busy = true; progress(.12, text); measure();
    await Scene.prepare(save.scene, W, HH, S, D, (p) => progress(.12 + p * .7)); fit();
  }
  async function lift() { progress(1); busy = false; await nextFrame(); await nextFrame(); stage.classList.remove('loading'); }

  // ------------------------------------------------------------------ the dashboard
  const dash = $('dash'), dg = dash.getContext('2d'); let face, R = 50, dials = [0, 0];
  function makeDash() {
    const pedals = parseFloat(getComputedStyle($('gas')).width) || 100, room = W - pedals * 2.16 - 24 - (tall ? 22 : 60);
    R = clamp(room / 4.3, 30, min(66, HH * .115)); const w0 = R * 4.2, h = R * 2.1; dash.style.width = w0 + 'px'; dash.style.height = h + 'px'; dash.width = w0 * D; dash.height = h * D;
    face = Scene.canvas(w0 * D, h * D); const f = face.getContext('2d'); f.scale(D, D);
    [['RPM', 8, 6.5, 1], ['km/h', 80, 99, 10]].forEach(([name, top, red, step], i) => {
      f.save(); f.translate(R * (1.05 + i * 2.1), R * 1.05); const disc = (r, c) => { f.fillStyle = c; f.beginPath(); f.arc(0, 0, r, 0, TAU); f.fill(); };
      disc(R, '#33211f'); const rim = f.createLinearGradient(0, -R, 0, R); rim.addColorStop(0, '#f4f6f4'); rim.addColorStop(.5, '#99a2a5'); rim.addColorStop(1, '#d4dadb'); disc(R * .94, rim); disc(R * .83, '#33211f'); disc(R * .8, '#fff3d6');
      const n = top / step, at = (k) => A0 + A1 * k / n;
      if (red < top) { f.strokeStyle = '#e8452e'; f.lineWidth = R * .1; f.beginPath(); f.arc(0, 0, R * .72, A0 + A1 * red / top, A0 + A1); f.stroke(); }
      f.strokeStyle = f.fillStyle = '#33211f'; f.textAlign = 'center'; f.textBaseline = 'middle'; f.font = `900 ${R * .2}px Nunito, sans-serif`;
      for (let k = 0; k <= n * 2; k++) { const a = at(k / 2), long = k % 2 === 0; f.lineWidth = R * (long ? .05 : .025); f.beginPath(); f.moveTo(cos(a) * R * .77, sin(a) * R * .77); f.lineTo(cos(a) * R * (long ? .64 : .7), sin(a) * R * (long ? .64 : .7)); f.stroke(); if (long && (step === 1 || k % 4 === 0)) f.fillText(k / 2 * step, cos(a) * R * .48, sin(a) * R * .48); }
      f.font = `${R * .24}px "Lilita One", sans-serif`; f.fillStyle = '#9a7458'; f.fillText(name, 0, R * .6); f.restore();
    });
  }
  const A0 = PI * .77, A1 = PI * 1.46;
  function drawDash(dt) {
    const want = [w.rpm * 7.6 / 8 + (w.rpm > .9 ? sin(clock * 60) * .012 : 0), abs(w.speed) * 3.6 / 80]; dg.setTransform(1, 0, 0, 1, 0, 0); dg.clearRect(0, 0, dash.width, dash.height); dg.drawImage(face, 0, 0);
    want.forEach((v, i) => {
      dials[i] += (clamp(v, 0, 1.02) - dials[i]) * min(1, dt * 16); dg.setTransform(D, 0, 0, D, R * (1.05 + i * 2.1) * D, R * 1.05 * D); dg.rotate(A0 + A1 * dials[i]);
      dg.fillStyle = '#33211f'; dg.beginPath(); dg.moveTo(-R * .18, -R * .07); dg.lineTo(R * .68, 0); dg.lineTo(-R * .18, R * .07); dg.fill(); dg.fillStyle = '#e8452e'; dg.beginPath(); dg.moveTo(-R * .12, -R * .035); dg.lineTo(R * .6, 0); dg.lineTo(-R * .12, R * .035); dg.fill();
      dg.fillStyle = '#33211f'; dg.beginPath(); dg.arc(0, 0, R * .13, 0, TAU); dg.fill(); dg.fillStyle = '#f2ddb0'; dg.beginPath(); dg.arc(0, 0, R * .06, 0, TAU); dg.fill();
    });
  }

  // ------------------------------------------------------------------ dust, sparks and flying coins
  const add = (p) => { if (parts.length < gfx.parts) parts.push(Object.assign({ t: 0, vx: 0, vy: 0, a: 0, va: 0, g: 0 }, p)); };
  let puffAcc = 0, smokeAcc = 0; const fall = () => w.scene.gravity * 1.1;
  function emit(dt) {
    const c = w.car;
    for (const q of w.wheels) {
      if (!q.ground) continue; const v = hypot(q.vx, q.vy), dig = max(0, abs(q.slip) - 1.4), x = q.x - q.nx * .4, y = q.y - q.ny * .4; puffAcc += dt * (min(46, dig * 7) + (v > 6 ? v * .55 : 0)) * gfx.puffs;
      const back = dig ? Math.sign(q.w) : -Math.sign(q.vx);
      while (puffAcc > 1) { puffAcc--; add({ k: 'dust', x: x + (random() - .5) * .2, y, vx: back * (1 + min(5, dig) * random()) + q.vx * .25, vy: .4 + random() * 1.1, r: .13 + random() * .16, grow: .85, life: .45 + random() * .4, alpha: dig ? .6 : .3 }); if (dig > 1 && random() < .5) add({ k: 'clod', x, y, vx: back * (2 + random() * 5) + q.vx * .3, vy: 1.5 + random() * 3.6, g: fall(), r: .03 + random() * .05, life: .7, c: Scene.look.clods[random() < .4 ? 0 : 1], va: 9 }); }
    }
    if (w.fuel > 0 && !w.over) { smokeAcc += dt * (4 + w.gas * 16) * gfx.puffs; while (smokeAcc > 1) { smokeAcc--; const p = w.veh.hull[0], [x, y] = w.point(p[0] - .12, p[1] + .02); add({ k: w.gas && random() < .35 ? 'soot' : 'smoke', x, y, vx: c.vx * .45 - 1.2 * cos(c.a), vy: c.vy * .3 + .35 - 1.2 * sin(c.a), r: .07 + random() * .05, grow: .6, life: .5 + random() * .4, alpha: .38 }); } }
    if (w.over === 'crash' && random() < dt * 14) { const [x, y] = w.point(1, .4); add({ k: 'smoke', x, y, vx: .3, vy: 1 + random(), r: .15, grow: .6, life: 1.2, alpha: .45 }); }
  }
  function burst(x, y, v) { const n = min(16, 3 + v * 1.6); for (let i = 0; i < n; i++) { const s = random() < .5 ? -1 : 1; add({ k: 'dust', x: x + s * .2, y, vx: s * (1 + random() * v * .45) + w.car.vx * .4, vy: random() * v * .16, r: .16 + random() * .16, grow: 1, life: .4 + random() * .4, alpha: .6 }); if (i % 3 === 0) add({ k: 'clod', x, y, vx: s * random() * 4 + w.car.vx * .5, vy: 1 + random() * v * .4, g: fall(), r: .04 + random() * .04, life: .7, c: Scene.look.clods[0], va: 8 }); } }
  function drawParts(dt) {
    parts = parts.filter((p) => (p.t += dt) < p.life);
    for (const p of parts) {
      const k = p.t / p.life; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt; if (!p.g) { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; }
      if (p.k === 'clod') { if (p.y < w.track.h(p.x)) p.t = p.life; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * .7, p.r * 2, p.r * 1.4); g.restore(); }
      else if (p.k === 'spark') { g.globalAlpha = 1 - k; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r * (1 - k * .6), 0, TAU); g.fill(); g.globalAlpha = 1; }
      else { const r = p.r + p.grow * p.t; g.globalAlpha = p.alpha * (1 - k) * min(1, p.t * 22); g.drawImage(Scene.puffs[p.k], p.x - r, p.y - r, r * 2, r * 2); g.globalAlpha = 1; }
    }
  }
  const screen = (x, y) => [cam.sx + (x - cam.x) * S * cam.z, cam.sy - (y - cam.y) * S * cam.z];
  /** Coins fly from the road to the counter. */
  function drawFlying(dt) {
    if (!flying.length) return; const to = $('coinPill').getBoundingClientRect(), gemTo = $('gemPill').getBoundingClientRect(), box = stage.getBoundingClientRect(); g.setTransform(D, 0, 0, D, 0, 0);
    flying = flying.filter((f) => { f.t += dt / .5; const t = f.t >= 1; if (t) { const el = $(f.gem ? 'gemPill' : 'coinPill'); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); if (f.gem) $('gems').textContent = w.gems; else shownCoins += f.v; } return !t; });
    for (const f of flying) { const r = f.gem ? gemTo : to, tx = r.right - 15 - box.left, ty = r.top + 15 - box.top, e = f.t * f.t * (3 - 2 * f.t), x = lerp(f.x, tx, e), y = lerp(f.y, ty, e) - sin(f.t * PI) * 46, s = lerp(S * .42, 15, e); g.save(); g.translate(x, y); if (f.gem) { g.scale(s * 2.1, -s * 2.1); Scene.paintGem(g); } else { g.scale(1, -1); Scene.paintCoin(g, f.v, s); } g.restore(); }
  }

  // ------------------------------------------------------------------ what happened in the engine
  function pop(text, small, kind = '') { const el = document.createElement('div'); el.className = 'pop ' + kind; el.textContent = text; if (small) { const s = document.createElement('small'); s.textContent = small; el.append(s); } $('pops').append(el); while ($('pops').children.length > 3) $('pops').firstChild.remove(); setTimeout(() => el.remove(), 1500); }
  function events() {
    for (const e of w.events) {
      if (e.t === 'coin' || e.t === 'gem') { const [x, y] = screen(e.x, e.y); flying.push({ x, y, v: e.v, t: 0, gem: e.t === 'gem' }); Snd.play(e.t); for (let i = 0; i < 5; i++) { const a = random() * TAU; add({ k: 'spark', x: e.x, y: e.y, vx: cos(a) * 2.6 + w.car.vx * .5, vy: sin(a) * 2.6, r: .06, life: .35, c: e.t === 'gem' ? '#f9d9ff' : '#fff0a8' }); } }
      else if (e.t === 'fuel') { Snd.play('fuel'); pop('Full tank', '', 'fuel'); }
      else if (e.t === 'land') { if (e.v > 2) { burst(e.w.x, w.track.h(e.w.x) + .05, e.v); shake = max(shake, min(.5, (e.v - 2) * .045)); } if (e.v > 1.2) Snd.play('land', e.v); }
      else if (e.t === 'scrape') { if (clock - (events.s || 0) > .12) { events.s = clock; Snd.play('scrape', e.v); shake = max(shake, min(.35, e.v * .04)); for (let i = 0; i < 4; i++) add({ k: 'clod', x: e.x, y: e.y, vx: (random() - .5) * 5, vy: random() * 4, g: fall(), r: .05, life: .6, c: Scene.look.clods[1], va: 8 }); } }
      else if (e.t === 'bonus') { pop(e.kind === 'air' || e.kind === 'wheelie' ? `${e.name} ${e.n.toFixed(1)}s` : e.name + (e.kind === 'flip' ? '!' : ''), '+' + e.v, e.kind); shownCoins += e.v; Snd.play(e.kind === 'mile' ? 'mile' : 'bonus'); }
      else if (e.t === 'crash') { Snd.play('crash'); shake = .75; burst(e.x, e.y, 8); endT = 0; if (navigator.vibrate) navigator.vibrate(90); }
      else if (e.t === 'empty') endT = 0;
    }
    w.events.length = 0;
    if (w.fuel <= 0 && !w.dryTold) { w.dryTold = true; Snd.play('empty'); pop('Out of fuel', '', 'warn'); }
    if (!beaten && bestAtStart > 30 && w.dist > bestAtStart && !w.over) { beaten = true; pop('New best!', '', 'mile'); Snd.play('best'); }
  }

  // ------------------------------------------------------------------ one frame
  function follow(dt, snap) {
    const c = w.car, k = (r) => snap ? 1 : 1 - Math.exp(-dt * r), gap = max(0, c.y - w.track.h(c.x) - 1);
    const ahead = panel === 'garage' ? 0 : mode === 'title' ? (tall ? .6 : 1.6) : clamp(c.vx * .2, -1, tall ? 1.1 : 2.6), z = panel === 'garage' ? (tall ? 1.12 : 1.3) : w.over === 'crash' ? 1.12 : clamp(1.04 - abs(c.vx) * .011 - gap * .035, .7, 1.04);
    cam.x += (c.dx + ahead - cam.x) * k(w.over ? 3 : 14); cam.lag = snap ? ahead : lerp(cam.lag, ahead, k(1.8)); cam.x = c.dx + cam.lag;
    const ground = (w.track.h(c.x) + w.track.h(c.x + 5)) / 2 + .9; cam.y += (lerp(c.dy, ground, .35) - cam.y) * k(7); cam.z += (z - cam.z) * k(1.6);
    const portY = tall ? .55 : .6; const side = panel === 'garage' && !tall ? (W - $('shop').offsetWidth) / 2 / W : 0; cam.sx = W * (side || (mode === 'title' ? .5 : w.over ? .44 : .34)); cam.px = snap ? cam.sx : lerp(cam.px, cam.sx, k(panel ? 6 : 2.4)); cam.sx = cam.px; const py = panel === 'garage' ? (tall ? .3 : .66) : mode === 'title' ? min(portY, titleY) : portY; cam.sy = HH * (cam.py = snap ? py : lerp(cam.py, py, k(5)));
    shake = max(0, shake - dt * 1.5); if (shake && !calm) { const a = shake * shake * 26; cam.sx += sin(clock * 71) * a; cam.sy += sin(clock * 83 + 1) * a; }
  }
  function place() { const t = w.alpha || 0; for (const b of [w.car, ...w.wheels]) { b.dx = lerp(b.px, b.x, t); b.dy = lerp(b.py, b.y, t); b.da = lerp(b.pa, b.a, t); } }

  function draw(dt) {
    const t = clock; Scene.backdrop(g, cam, t); Scene.world(g, cam); Scene.view(w.track, cam); Scene.scenery(g, t); Scene.signs(g, save.best[save.scene] || 0, t); Scene.ground(g); Scene.shadow(g, w); Scene.pickups(g, w, t);
    const c = w.car; Car.draw(g, w, { x: c.dx, y: c.dy, a: c.da }, d, t, coat(w.veh.id)); Scene.blades(g, t, c); drawParts(dt); Scene.weather(g, cam, t); drawFlying(dt);
  }
  const txt = (id, v) => { const el = $(id); if (el.textContent !== v) el.textContent = v; };
  function hud(dt) {
    drawDash(dt); txt('dist', String(floor(max(0, w.dist)))); txt('coins', String(shownCoins));
    // aim for the best run, then for the next flag
    const past = w.dist >= bestAtStart, from = past ? floor(w.dist / 250) * 250 : 0, to = past ? from + 250 : bestAtStart; $('goalBar').style.width = `calc(${clamp((w.dist - from) / (to - from), 0, 1) * 100}% - 6px)`; txt('goalTxt', past ? `Next flag ${to} m` : `Best ${floor(bestAtStart)} m`); $('goalBar').parentNode.classList.toggle('done', past && bestAtStart > 0);
    const f = w.fuel / w.veh.tank; $('fuelBar').style.transform = `scaleX(${f})`; $('fuelBar').style.setProperty('--h', round(clamp(f * 1.5 - .1, 0, 1) * 105));
    const can = w.track.items.find((o) => o.k === 'fuel' && !o.got && o.x > w.car.x - 1); txt('nextCan', can ? `${max(0, round(can.x - w.car.x))} m to fuel` : '');
    const low = f < .25 && !w.over; stage.classList.toggle('low', low && mode === 'play'); if (low && f > 0) { lowT -= dt; if (lowT <= 0) { lowT = 1.1; Snd.play('low'); } }
    $('gas').classList.toggle('on', !!w.gas); $('brake').classList.toggle('on', !!w.brake);
  }

  /** A resized canvas is empty, and nothing else paints it while the game is paused. */
  function redraw() { if (!W) return; draw(0); drawDash(0); }

  function frame(dt) {
    clock += dt;
    if (mode === 'play') { w.gas = held('gas') ? 1 : 0; w.brake = held('brake') ? 1 : 0; }
    // a crash plays in slow motion
    if (w.over) endT += dt; const rate = w.over === 'crash' ? (endT < .9 ? .28 : min(1, .28 + (endT - .9) * 1.6)) : 1, sdt = dt * rate;
    w.parked = mode === 'title'; w.step(sdt); if (sdt > 0) Car.sway(w, d, sdt); place(); events(); emit(sdt); follow(dt); draw(sdt); if (mode !== 'title') hud(dt);
    const [a, b] = w.wheels; Snd.drive(w.rpm, w.gas, w.speed, a.ground || b.ground, max(abs(a.ground ? a.slip : 0), abs(b.ground ? b.slip : 0)), mode === 'play');
    if (mode === 'play' && w.over) { if (!shot && endT > (w.over === 'crash' ? .22 : .05)) snapshot(); if (endT > (w.over === 'crash' ? 1.7 : .7)) finish(); }
  }
  function tick(now) { requestAnimationFrame(tick); const dt = min(.05, (now - last) / 1000 || 0); last = now; if (!paused && W && !busy) frame(dt); }

  // ------------------------------------------------------------------ the photo and the end of a run
  function snapshot() {
    shot = true; const p = $('photo'), q = p.getContext('2d'), [x, y] = screen(w.car.dx, w.car.dy), sw = min(W, 8.6 * S * cam.z), sh = sw * .75, sx = clamp(x - sw / 2, 0, W - sw), sy = clamp(y - sh * .6, 0, max(0, HH - sh));
    q.drawImage(cv, sx * D, sy * D, sw * D, sh * D, 0, 0, p.width, p.height); const v = q.createRadialGradient(280, 210, 160, 280, 210, 380); v.addColorStop(0, 'rgba(60,25,0,0)'); v.addColorStop(1, 'rgba(60,25,0,.45)'); q.fillStyle = v; q.fillRect(0, 0, p.width, p.height);
  }
  function finish() {
    mode = 'over'; stage.dataset.mode = 'over'; const dist = floor(w.dist), was = save.best[save.scene] || 0, best = dist > floor(was); save.best[save.scene] = max(was, w.dist); earn(w.coins, w.gems, true); keep(); window.GS?.score(dist);
    txt('overTitle', w.over === 'fuel' ? 'Out of fuel' : 'Driver down!'); txt('caption', `${w.scene.name}, ${dist} m`); txt('overDist', String(dist)); $('overBest').hidden = !best; txt('overPick', String(w.coins - w.stats.bonus)); txt('overTricks', String(w.stats.bonus)); txt('overCoins', String(w.coins));
    const s = w.stats, bits = [`Top speed ${round(s.top * 3.6)} km/h`]; if (s.air > .4) bits.push(`longest jump ${s.air.toFixed(1)} s`); if (s.flips) bits.push(`${s.flips} flip${s.flips > 1 ? 's' : ''}`); txt('overExtra', bits.join(', ') + '.'); txt('overNext', Menu.goal()); Menu.refresh(); show('over'); stage.classList.remove('low');
    release();
  }
  const show = (id) => { for (const s of ['title', 'over', 'paused', 'garage', 'scenes']) $(s).classList.toggle('show', s === id); };

  function reset(to) {
    if (shown !== save.ride) { shown = save.ride; Car.setup(vehicle(shown)); } panel = ''; Snd.voice(VOICE[shown]);
    w = new Hill.World({ scene: save.scene, vehicle: vehicle(shown) }); d = Car.newDriver(); parts = []; flying = []; shake = 0; endT = 0; shot = false; lowT = 0; shownCoins = 0; beaten = false; bestAtStart = save.best[save.scene] || 0; paused = false; mode = to; stage.dataset.mode = to; stage.classList.remove('low'); $('pops').textContent = ''; $('gems').textContent = '0'; release();
    place(); follow(0, true);
  }
  function title() {
    // the account moved this player to another scene while they were driving: paint it first
    if (Scene.look !== Scene.LOOKS[save.scene] && !busy) { travel(save.scene, false); return; }
    reset('title'); show('title'); Menu.refresh(); clear(); follow(0, true);
  }
  /** Keep the parked car above the buttons of the title. */
  function clear() { titleY = ($('sceneBtn').getBoundingClientRect().top - stage.getBoundingClientRect().top - S * 1.15) / HH; }
  /** Open the garage or the scene list over the parked car. */
  function open(name) { if (mode !== 'title') reset('title'); panel = name; show(name); }
  /** Put a vehicle in front of the garage, dropped from a little way up so its springs get to work. */
  function park(id) { if (id !== shown) { shown = id; Car.setup(vehicle(id)); } Snd.voice(VOICE[id]); w = new Hill.World({ scene: save.scene, vehicle: vehicle(id) }); d = Car.newDriver(); for (const b of [w.car, ...w.wheels]) b.y += .7; w.snap(); parts = []; place(); }
  /** Show a new set-up or upgrade on the parked car at once, with a push on the roof. */
  function refit() { w.refit(vehicle(shown)); w.car.vy -= w.scene.gravity < 9 ? 1.2 : 2; }
  /** Change scenes; its pictures are painted behind the loading screen. `chose`: the player picked it (not the account). */
  async function travel(id, chose = true) { save.scene = id; keep(chose); await rebuild(`Driving to ${Hill.SCENES[id].name}`); title(); await lift(); }
  function start() {
    if (panel === 'garage' && !save.rides.includes(shown)) { Snd.play('no'); return; }
    if (mode === 'title') { const px = cam.px; reset('play'); cam.px = px; } else reset('play');
    show(''); window.GS?.level(1); document.activeElement?.blur?.();
  }
  function pause(on) { if (mode !== 'play' || w.over || on === paused) return; paused = on; show(on ? 'paused' : ''); release(); if (on) Snd.drive(0, 0, 0, false, 0, false); }

  // ------------------------------------------------------------------ pedals: keys, fingers, or either half of the screen
  const keys = new Set(), touches = new Map(), PEDAL = { ArrowRight: 'gas', KeyD: 'gas', ArrowUp: 'gas', KeyW: 'gas', ArrowLeft: 'brake', KeyA: 'brake', ArrowDown: 'brake', KeyS: 'brake' };
  const held = (p) => { for (const k of keys) if (PEDAL[k] === p) return true; for (const v of touches.values()) if (v === p) return true; return false; };
  const release = () => { keys.clear(); touches.clear(); };
  stage.addEventListener('pointerdown', (e) => { Snd.init(); if (mode !== 'play' || paused || e.target.closest('button') || e.button > 0) return; e.preventDefault(); touches.set(e.pointerId, e.clientX - stage.getBoundingClientRect().left > W / 2 ? 'gas' : 'brake'); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => touches.delete(e.pointerId));
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || busy) return; Snd.init();
    if ($('gfx').classList.contains('show')) { if (e.code === 'Escape' || (e.code === 'KeyG' && !e.repeat)) gfxSheet(false); return; }
    if ($('turn').classList.contains('show')) { if (e.code === 'Escape' || e.code === 'Enter') hint(false); return; }
    const go = e.code === 'Enter' || e.code === 'Space', onButton = e.target.closest?.('button');
    if (e.target.matches?.('input')) return;
    if (PEDAL[e.code]) { e.preventDefault(); if (mode === 'title' && !panel && !e.repeat) start(); if (mode === 'play' && !paused) keys.add(e.code); }
    else if (e.repeat) return;
    else if (go && !onButton) { e.preventDefault(); if (panel === 'scenes') title(); else if (mode !== 'play') start(); else if (paused) pause(false); }
    else if (e.code === 'KeyR' && (mode === 'over' || mode === 'play')) start();
    else if (e.code === 'Escape' && panel) title();
    else if (e.code === 'Escape' || e.code === 'KeyP') pause(!paused);
    else if (e.code === 'KeyM') mute();
    else if (e.code === 'KeyG') gfxSheet(true, true);
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => { release(); pause(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); Snd.hush(document.hidden); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  function mute() { Snd.init(); Snd.mute(!Snd.muted); try { localStorage.setItem('oolo.sound.muted', Snd.muted ? '1' : '0'); } catch { /* private mode */ } icon(); }
  function icon() { $('muteIcon').innerHTML = '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z" fill="currentColor"/>' + (Snd.muted ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4 4 0 0 1 0 6M18.300 6.500a7.500 7.500 0 0 1 0 11"/>'); $('muteBtn').setAttribute('aria-label', Snd.muted ? 'Turn sound on' : 'Mute sound'); }
  for (const [id, f] of [['playBtn', start], ['againBtn', start], ['homeBtn', title], ['quitBtn', title], ['restartBtn', start], ['resumeBtn', () => pause(false)], ['pauseBtn', () => pause(true)], ['muteBtn', mute], ['sceneBtn', () => Menu.scenes()], ['garageBtn', () => Menu.garage()], ['overGarageBtn', () => Menu.garage()], ['shopHome', title], ['shopDrive', start], ['scenesHome', title], ['gfxBtn', () => gfxSheet(true)], ['gfxDone', () => gfxSheet(false)]]) $(id).addEventListener('click', () => { Snd.init(); Snd.play('click'); f(); });

  // ------------------------------------------------------------------ the graphics setting
  const GFX_NOTE = { low: 'Lightest on the phone: softer pictures, no grass blades, less dust. Pick this if the game stutters.', medium: 'A balance of looks and smoothness, for most phones.', high: 'Every detail, at full sharpness. Best on a computer.' };
  function gfxSheet(on, byKey) {
    if (on) { pause(true); for (const b of document.querySelectorAll('#gfxPick button')) b.setAttribute('aria-checked', String(b.dataset.q === gfxName)); txt('gfxNote', GFX_NOTE[gfxName]); }
    $('gfx').classList.toggle('show', on); if (on && byKey) $('gfxDone').focus({ preventScroll: true });
  }
  async function setGfx(name) {
    if (!GFX[name] || name === gfxName || busy) return; gfxName = name; gfx = GFX[name]; save.gfx = name; keep(); Scene.quality(gfx); gfxSheet(true);
    if (parts.length > gfx.parts) parts.length = gfx.parts;
    await rebuild('Repainting'); follow(0, true); redraw(); await lift();
  }
  for (const b of document.querySelectorAll('#gfxPick button')) b.addEventListener('click', () => { Snd.init(); Snd.play('click'); setGfx(b.dataset.q); });

  // ------------------------------------------------------------------ landscape
  // On a phone the turn button fills the screen with the game and holds it sideways. A page cannot turn an iPhone (it has
  // no full screen for pages), so there the button asks the player to turn the phone instead. Inside the site's frame
  // the frame itself goes full screen, which hides the site's bar too.
  const docs = [document, window.frameElement?.ownerDocument].filter(Boolean), canFull = docs.some((x) => x.fullscreenEnabled || x.webkitFullscreenEnabled);
  const full = () => docs.some((x) => x.fullscreenElement || x.webkitFullscreenElement), upright = () => innerHeight > innerWidth, touchy = matchMedia('(pointer:coarse)');
  function turnState() {
    const on = full(); $('turnBtn').hidden = !touchy.matches || (!canFull && !upright()); $('turnBtn').setAttribute('aria-label', on ? 'Leave full screen' : 'Play in landscape');
    $('turnIcon').innerHTML = on ? '<path d="M9 4v3.500A1.500 1.500 0 0 1 7.500 9H4M20 9h-3.500A1.500 1.500 0 0 1 15 7.500V4M15 20v-3.500a1.500 1.500 0 0 1 1.500-1.500H20M4 15h3.500A1.500 1.500 0 0 1 9 16.500V20"/>' : '<rect x="3" y="10.500" width="18" height="10" rx="2.500"/><path d="M7 7a7 7 0 0 1 10 0M17 3.500V7h-3.500"/>';
    if (!upright()) hint(false);
  }
  const hint = (on) => $('turn').classList.toggle('show', on);
  async function turn() {
    if (full()) { try { window.screen.orientation?.unlock?.(); } catch { /* nothing locked */ } for (const x of docs) if (x.fullscreenElement || x.webkitFullscreenElement) (x.exitFullscreen || x.webkitExitFullscreen)?.call(x)?.catch?.(() => {}); return; }
    // the game's own page, or in the site's frame the frame, with the site's lock on the screen
    const el = window.frameElement || document.documentElement, scr = (window.frameElement ? parent : window).screen, go = el.requestFullscreen || el.webkitRequestFullscreen;
    if (canFull && go) { try { await go.call(el, { navigationUI: 'hide' }); } catch { /* refused */ } }
    if (full()) { try { await scr.orientation.lock('landscape'); return; } catch { /* no lock: tablets, computers */ } }
    if (upright()) hint(true);
  }
  for (const x of docs) for (const t of ['fullscreenchange', 'webkitfullscreenchange']) x.addEventListener(t, turnState);
  touchy.addEventListener?.('change', turnState);
  $('turnBtn').addEventListener('click', () => { Snd.init(); Snd.play('click'); turn(); }); $('turnDone').addEventListener('click', () => { Snd.init(); Snd.play('click'); hint(false); });

  // ------------------------------------------------------------------ go
  function icons() {
    for (const c of document.querySelectorAll('.coinPic')) { const q = c.getContext('2d'); q.setTransform(1, 0, 0, -1, 30, 30); q.clearRect(-30, -30, 60, 60); Scene.paintCoin(q, 100, 28); }
    for (const c of document.querySelectorAll('.gemPic')) { const q = c.getContext('2d'); q.setTransform(72, 0, 0, -72, 30, 30); Scene.paintGem(q); }
    const q = $('canPic').getContext('2d'); q.setTransform(78, 0, 0, -78, 42, 52); Scene.paintCan(q);
  }
  const fit2 = () => { if (busy) return; resize(); follow(0, true); redraw(); };
  let wait; addEventListener('resize', () => { turnState(); clearTimeout(wait); wait = setTimeout(fit2, 120); });
  Menu.init({ save, keep, spend, open, park, refit, travel, title, vehicle, coat, get shown() { return shown; } });
  // The account's progress arrived while the game is open (another device played, or this one just signed in).
  SYNC?.on((f) => {
    if (busy || !fromSync(f)) return;
    keep(); if (mode === 'play' || paused) return; // nothing moves under a player mid-run; the title shows it next
    if (mode === 'title' && !panel) title(); else Menu.refresh();
  });
  const FONTS = ['40px "Lilita One"', '900 20px Nunito'], fontsIn = () => !document.fonts || FONTS.every((f) => document.fonts.check(f));
  async function boot() {
    // the font sheet loads without holding up the first paint (index.html); the coins and the dials want its letters
    progress(.04, 'Warming up the engine'); await nextFrame();
    const css = $('fonts'), sheet = css?.sheet ? null : new Promise((r) => { css?.addEventListener('load', r); css?.addEventListener('error', r); });
    const loaded = (async () => { await sheet; await Promise.all(FONTS.map((f) => document.fonts?.load(f))); })().catch(() => {});
    await Promise.race([loaded, later(2500)]);
    const early = fontsIn();
    await rebuild('Painting the hills'); progress(.88, 'Parking the car'); await nextFrame();
    icons(); icon(); turnState(); title(); requestAnimationFrame((t) => { last = t; tick(t); }); await lift(); fit2();
    // fonts that came after the loading screen: the coins and the dials are painted again with them
    if (!early) loaded.then(() => { if (!fontsIn() || busy) return; resize(true); icons(); Menu.refresh(); redraw(); });
  }
  boot();

  // ?debug: drive from the console, also in a background tab. __hill.run(20) lets the autopilot drive for 20 seconds.
  if (/[?&]debug/.test(location.search)) window.__hill = {
    get world() { return w; }, start, title, frame, cam, save, travel, park, open,
    run(seconds, pilot = Hill.autopilot) { for (let i = 0; i < seconds * 60 && mode === 'play'; i++) { if (pilot) pilot(w); keys.clear(); if (w.gas) keys.add('KeyD'); if (w.brake) keys.add('KeyA'); frame(1 / 60); } keys.clear(); return { x: w.car.x, over: w.over, fuel: w.fuel }; },
    pause(p) { paused = p; },
  };
})();
