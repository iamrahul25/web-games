/* Kettle Corps: drawing, input, HUD and menus. The rules live in engine.js. */
(function () {
  const { World, WEAPONS, ORDER, THROWS, THROW_ORDER, LEVELS, LEVEL_KIND, rollBots, T, W, H } = Engine;
  const $ = (id) => document.getElementById(id), P = Art.PAL;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)), pick = (l) => l[Math.random() * l.length | 0];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- saved choices ----------
  const KEY = 'kettle-corps-v1';
  const save = Object.assign({ xp: 0, guns: ['ticker', 'pepper'], coat: 'coral', sfx: true, music: true, n: 5, top: 'medium', mix: 'random', custom: { easy: 2, medium: 2, hard: 1, elite: 0, adaptive: 0 }, len: 'm3', stars: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })());
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* private mode */ } };
  const RANKS = ['Teaspoon', 'Saucer', 'Strainer', 'Stoker', 'Boiler Hand', 'Valve Captain', 'Steam Major', 'Brass Colonel', 'Grand Samovar'];
  const need = (n) => 60 * n * (n + 1); // xp to reach rank n
  const rankOf = (xp) => { let n = 0; while (n < RANKS.length - 1 && xp >= need(n + 1)) n++; return n; };
  const LENGTHS = { m3: ['3 minutes', 180, 0], m5: ['5 minutes', 300, 0], k15: ['First to 15', 600, 15], k30: ['First to 30', 900, 30] };

  // ---------- canvas ----------
  const cv = $('cv'), g = cv.getContext('2d');
  let VW = 480, VH = 270, scale = 3, bd;
  // SW x SH is the stage in page pixels. On a touch device held upright the stage is turned a quarter, so it is always wide.
  const stage = $('stage'); let SW = innerWidth, SH = innerHeight, rot = false, touchOn = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const loc = (e) => (rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]);
  function resize() {
    const d = window.devicePixelRatio || 1, iw = innerWidth, ih = innerHeight; rot = touchOn && ih > iw; SW = rot ? ih : iw; SH = rot ? iw : ih;
    stage.classList.toggle('rot', rot); stage.style.setProperty('--iw', iw + 'px'); stage.style.width = SW + 'px'; stage.style.height = SH + 'px'; document.body.classList.toggle('touch', touchOn); const w = SW * d, h = SH * d;
    scale = Math.max(1, Math.round(Math.min(h / (touchOn ? 235 : 290), w / 300))); VW = Math.ceil(w / scale); VH = Math.ceil(h / scale);
    cv.width = VW; cv.height = VH; cv.style.width = VW * scale / d + 'px'; cv.style.height = VH * scale / d + 'px'; g.imageSmoothingEnabled = false; bd = Art.backdrop(VH);
  }
  addEventListener('resize', resize); resize();

  // ---------- the arena as a picture ----------
  const mapCv = Art.mk(W * T, H * T), mg = mapCv.getContext('2d'), mini = Art.mk(W, H), ng = mini.getContext('2d');
  let world;
  const tileAt = (x, y) => world.at(x, y), wallAt = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : world.back[y * W + x]);
  function paint(x, y) { if (x < 0 || y < 0 || x >= W || y >= H) return; Art.tile(mg, x, y, tileAt, wallAt); const v = world.at(x, y); ng.clearRect(x, y, 1, 1); if (v) { ng.fillStyle = v === 1 || v === 2 ? '#5d7f8c' : v === 6 ? '#8a7440' : '#8a6a58'; ng.fillRect(x, y, 1, 1); } }
  function paintAll() { for (let y = H - 1; y >= 0; y--) for (let x = 0; x < W; x++) paint(x, y); }
  const repaint = (x, y) => { for (let j = y + 1; j >= y - 1; j--) for (let i = x - 1; i <= x + 1; i++) paint(i, j); };
  function scorch(x, y, r) { // soot stays on whatever solid thing was near the blast
    mg.save(); mg.globalCompositeOperation = 'source-atop'; mg.fillStyle = 'rgba(20,18,28,.5)';
    for (let i = 0; i < r * 1.6; i++) { const a = rnd(Math.PI * 2), d = rnd() * r * .72; mg.fillRect(x + Math.cos(a) * d | 0, y + Math.sin(a) * d | 0, pick([1, 2, 3]), pick([1, 2])); } mg.restore();
  }

  // ---------- effects ----------
  let parts = [], rings = [], bolts = [], nums = [], flashes = [];
  const cam = { x: 700, y: 400, shake: 0, kx: 0, ky: 0 };
  const add = (x, y, o) => { if (parts.length < 900) parts.push({ x, y, vx: 0, vy: 0, t: 0, life: .5, s: 2, c: P.c, g: 0, drag: 0, kind: 'dot', ...o }); };
  const steam = (x, y, n, sp = 30, o = {}) => { for (let i = 0; i < n; i++) add(x + rnd(-3, 3), y + rnd(-3, 3), { vx: rnd(-sp, sp), vy: rnd(-sp, sp) - 12, life: rnd(.3, .75), s: rnd(2, 5), c: pick(['#f6e7c8', '#d7dccb', '#a9bcc2']), g: -50, drag: 2.5, kind: 'puff', ...o }); };
  const bits = (x, y, n, cols, sp = 140, o = {}) => { for (let i = 0; i < n; i++) { const a = rnd(Math.PI * 2), v = rnd(.25, 1) * sp; add(x + rnd(-4, 4), y + rnd(-4, 4), { vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .35, life: rnd(.5, 1.3), s: pick([1, 2, 2, 3]), c: pick(cols), g: 520, kind: 'solid', ...o }); } };
  const sparks = (x, y, a, n, spread = .8, cols = ['#fff6dc', '#f3c766', '#ff8a5c']) => { for (let i = 0; i < n; i++) { const q = a + rnd(-spread, spread), v = rnd(60, 220); add(x, y, { vx: Math.cos(q) * v, vy: Math.sin(q) * v, life: rnd(.1, .3), s: 1, c: pick(cols), g: 260, kind: 'spark' }); } };
  const flash = (x, y, r, c = '#ffd98a', t = .07) => flashes.push({ x, y, r, c, t, t0: t });
  const shake = (v) => { if (!calm) cam.shake = Math.min(9, cam.shake + v); };
  const TILE_BITS = { 3: ['#bd7b4d', '#8a5238', '#e2ad78', '#f3c766'], 4: ['#d8fbf0', '#8fd6d4', '#5fa8a8'], 5: ['#a8664c', '#c98560', '#6b3b3b'] };

  const heard = (x, y) => { const d = Math.hypot(x - cam.x, y - cam.y); return clamp(1.12 - d / 460, 0, 1); };
  const snd = (n, x, y, v = 1) => { if (mode !== 'title') Snd.play(n, x === undefined ? v : heard(x, y) * v, x === undefined ? 0 : (x - cam.x) / 330); };

  let slow = 0, hitT = 0, hitKill = 0, hurtV = 0, hurtDirs = [], jetAny = 0, firstKill = false;
  const onEvent = {
    shot({ u, w, x, y, a }) {
      const q = WEAPONS[w], mine = u === world.me; u.kick = Math.min(4, (u.kick || 0) + (q.recoil > 50 ? 4 : 1.6)); snd(w, x, y, mine ? 1 : .6); if (mine) { shake(q.shake * .45); cam.kx -= Math.cos(a) * q.shake * .8; cam.ky -= Math.sin(a) * q.shake * .8; }
      const gx = x + Math.cos(a) * 4, gy = y + Math.sin(a) * 4;
      if (q.type === 'bullet' || q.type === 'disc') { flash(gx, gy, q.recoil > 50 ? 11 : 6); sparks(gx, gy, a, q.recoil > 50 ? 6 : 1, .4); add(u.x, u.y, { vx: -Math.cos(a) * 50 + rnd(-30, 30), vy: -rnd(90, 150), life: .9, s: 2, c: '#f3c766', g: 520, kind: 'solid', clink: mine }); }
      if (q.type === 'rocket' || q.type === 'lob') { flash(gx, gy, 14); steam(x - Math.cos(a) * 20, y - Math.sin(a) * 20, 6, 50); }
      if (q.type === 'beam') { flash(gx, gy, 12, '#ff8a5c', .1); steam(gx, gy, 10, 70); }
    },
    arc({ pts, u }) { bolts.push({ pts, t: .05 }); const e = pts[pts.length - 1]; sparks(e[0], e[1], rnd(6), 2, 3, ['#cfa6ee', '#fff6dc', '#8fd6b4']); flash(pts[0][0], pts[0][1], 10, '#b58ad6', .04); if (u === world.me) shake(.2); },
    beam({ x, y, x1, y1 }) { bolts.push({ beam: [x, y, x1, y1], t: .26, t0: .26 }); flash(x1, y1, 11, '#ff8a5c', .12); sparks(x1, y1, Math.atan2(y - y1, x - x1), 14, 1); const n = Math.hypot(x1 - x, y1 - y) / 14; for (let i = 0; i < n; i++) steam(x + (x1 - x) * i / n, y + (y1 - y) * i / n, 1, 10); },
    charge({ u }) { snd('charge', u.x, u.y); },
    boom({ x, y, r }) {
      snd('boom', x, y); shake(heard(x, y) * 8); flash(x, y, r * 1.1, '#fff6dc', .1); rings.push({ x, y, r, t: 0 }); scorch(x, y, r);
      for (let i = 0; i < 26; i++) { const a = rnd(Math.PI * 2), v = rnd(20, r * 3); add(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: rnd(.2, .55), s: rnd(4, 9), c: pick(['#fff6dc', '#f3c766', '#ff8a5c', '#d94f3d']), drag: 4, kind: 'puff' }); }
      for (let i = 0; i < 14; i++) add(x + rnd(-12, 12), y + rnd(-12, 12), { vx: rnd(-40, 40), vy: rnd(-70, -10), life: rnd(.7, 1.5), s: rnd(4, 8), c: pick(['#3b4650', '#54616b', '#2a3540']), drag: 1.5, g: -20, kind: 'puff' }); sparks(x, y, 0, 18, 3.2);
    },
    hurt({ u, d, by, w, quiet }) {
      if (!quiet) bits(u.x, u.y, 3, ['#c98560', '#8a5238', P.c], 90, { life: .4, s: 1 }); // a splash of tea
      if (w === 'tea' || w === 'jam') steam(u.x, u.y, 1, 12);
      if (by === world.me && u !== by) { hitT = .12; if (!quiet) snd(d > 30 ? 'crit' : 'hit'); const q = nums.find((n) => n.u === u && n.t < .3); if (q) { q.d += d; q.t = 0; q.x = u.x; q.y = u.y - 16; } else nums.push({ u, d, x: u.x, y: u.y - 16, t: 0 }); }
      if (u === world.me) { hurtV = Math.min(1, hurtV + d / 45); if (!quiet) { snd('hurt'); shake(Math.min(5, d * .12)); } if (by && by !== u) { const q = Math.atan2(by.y - u.y, by.x - u.x); hurtDirs = hurtDirs.filter((h) => h.by !== by); hurtDirs.push({ a: q, t: 1, by }); } }
    },
    kill({ u, by, w, multi, ended }) {
      const c = Art.body(u.kind, u.coat); snd('burst', u.x, u.y); steam(u.x, u.y, 16, 80); bits(u.x, u.y, 16, [c.m, c.s, c.l, P.b], 220, { life: rnd(1, 1.8) }); bits(u.x, u.y, 12, ['#c98560', '#8a5238'], 150, { s: 2 }); flash(u.x, u.y, 26, c.l, .1);
      parts.push({ x: u.x, y: u.y - 8, vx: u.vx * .4 + rnd(-50, 50), vy: -230, t: 0, life: 1.8, s: 5, c: c.l, g: 520, drag: 0, kind: 'lid', rot: 0, vr: rnd(-12, 12) });
      if (world.mode === 'match') feed(u, by, w);
      const me = world.me; if (!me) return;
      if (by === me) {
        hitKill = .3; hitT = .3; snd('kill'); buzz(25); shake(2.5); if (world.mode === 'match') slow = .09;
        const M = { 2: 'Double boil', 3: 'Triple boil', 4: 'Rolling boil' }, S = { 5: 'Full steam', 10: 'Unstoppable brew', 15: 'Whole tea set' };
        if (multi > 1) { shout(M[multi] || 'Boiling over', multi + ' in a row'); snd('big'); } else if (S[me.streak]) { shout(S[me.streak], me.streak + ' without a spill'); snd('big'); } else if (world.mode === 'match' && !firstKill) { shout('First pour', u.name + ' is out'); snd('medal'); } else if (w === 'skillet') { shout('Panned', u.name); snd('medal'); } else if (ended >= 4) { shout('Streak spilled', u.name + ' was on ' + ended); snd('medal'); }
        firstKill = true;
      }
      if (u === me) { shake(7); buzz([40, 40, 70]); $('down').hidden = false; $('downBy').textContent = by ? `${by.name} got you with the ${gunName(w)}` : 'You got yourself'; const f = by || u; Art.stamp($('downPic'), Art.figure(f.kind, f.coat), 2); }
    },
    chip({ x, y, v }) { bits(x, y, 2, TILE_BITS[v] || [P.c], 80, { life: .4 }); snd('clink', x, y, .5); },
    break({ x, y, v }) { const X = x * T + 8, Y = y * T + 8; repaint(x, y); bits(X, Y, 14, TILE_BITS[v], 150); steam(X, Y, 3, 20, { c: '#8a7f74' }); snd(v === 3 ? 'wood' : v === 4 ? 'glass' : 'brick', X, Y); },
    regrow({ x, y }) { repaint(x, y); steam(x * T + 8, y * T + 8, 4, 20); },
    spark({ x, y, a }) { sparks(x, y, a + Math.PI, 4); add(x, y, { life: .25, s: 3, c: '#a9bcc2', kind: 'puff' }); if (Math.random() < .25) snd('ricochet', x, y, .4); },
    impact({ x, y, a }) { sparks(x, y, a + Math.PI, 5, .7); },
    bounce({ x, y, disc }) { if (disc) { sparks(x, y, rnd(6), 6, 3); snd('ricochet', x, y); } else snd('bounce', x, y); },
    deflect({ x, y, u }) { sparks(x, y, u.aim, 14, .6); flash(x, y, 16, '#fff6dc', .1); snd('clang', x, y); if (u === world.me) { slow = Math.max(slow, .05); shake(2); } },
    clang({ x, y }) { snd('clang', x, y, .8); sparks(x, y, rnd(6), 6, 3); shake(heard(x, y) * 1.5); },
    swing({ u }) { snd('swing', u.x, u.y); }, throw({ u }) { snd('throw', u.x, u.y); }, beep({ x, y }) { snd('beep', x, y); },
    splat({ x, y }) { snd('splat', x, y); bits(x, y, 16, ['#d94f3d', '#a5303a', '#ff8a5c'], 120); }, gas({ x, y }) { snd('gas', x, y); snd('glass', x, y, .5); },
    jump({ u }) { if (u === world.me) snd('jump'); steam(u.x, u.y + 10, 3, 24); },
    land({ u, v }) { if (u === world.me) snd('land', undefined, 0, clamp(v / 320, .3, 1)); for (const s of [-1, 1]) add(u.x + s * 4, u.y + 9, { vx: s * 34, vy: -8, life: .3, s: 3, c: '#a9bcc2', kind: 'puff', drag: 3 }); u.squash = .12; },
    dash({ u, d }) { snd('dash', u.x, u.y); for (let i = 0; i < 9; i++) steam(u.x - d * i * 2, u.y + rnd(-6, 8), 1, 12, { vx: -d * rnd(20, 90) }); },
    sputter({ u }) { if (u === world.me) snd('sputter'); },
    empty({ u }) { if (u === world.me) snd('empty'); }, reload({ u }) { if (u === world.me) snd('reload'); }, reloaded({ u }) { if (u === world.me) snd('reloaded'); }, swap({ u }) { if (u === world.me) { snd('swap'); rackSync(); } },
    pick({ u, kind, gun, x, y }) { if (u === world.me) { snd(kind === 'health' ? 'heal' : 'pick'); nums.push({ txt: kind === 'health' ? '+50' : kind === 'pack' ? 'Restock' : WEAPONS[gun].name, x, y: y - 14, t: 0, c: '#8fd6b4' }); } for (let i = 0; i < 8; i++) add(x, y, { vx: rnd(-60, 60), vy: rnd(-90, 0), life: .4, s: 1, c: '#8fd6b4', kind: 'spark' }); },
    stock({ x, y }) { steam(x, y, 5, 20); },
    spawn({ u }) { steam(u.x, u.y, 12, 45); if (u === world.me) { snd('spawn'); $('down').hidden = true; hurtDirs = []; rackSync(); } },
    shielded({ u }) { sparks(u.x, u.y, rnd(6), 3, 3, ['#8fd6b4', '#fff6dc']); },
    over() { endMatch(); },
  };
  const gunName = (w) => WEAPONS[w]?.name || THROWS[w]?.name || (w === 'urn' ? 'tea urn' : 'skillet');

  // ---------- drawing ----------
  const R = Math.round;
  function blob(x, y, r, c) { r = Math.max(1, R(r)); g.fillStyle = c; if (r < 2) { g.fillRect(x, y, r, r); return; } const k = Math.max(1, r * .3 | 0); g.fillRect(x - r + k, y - r, (r - k) * 2, r * 2); g.fillRect(x - r, y - r + k, r * 2, (r - k) * 2); }
  function drawGun(u, x, y) {
    g.save(); g.translate(x, y); const f = u.face;
    if (u.melee > 0) { const k = 1 - u.melee / .26; g.rotate(u.aim + (k * 2.6 - 1.4) * f); if (f < 0) g.scale(1, -1); g.drawImage(Art.item('skillet'), 3, -4); g.restore(); g.save(); g.translate(x, y); g.strokeStyle = 'rgba(246,231,200,.55)'; g.lineWidth = 3; g.beginPath(); const a = u.aim - 1.3 * f, b = u.aim + (k * 2.6 - 1.4) * f; g.arc(0, 0, 20, a, b, f < 0); g.stroke(); g.restore(); return; }
    const s = Art.gun(u.guns[u.slot].id); u.kick = (u.kick || 0) * .8;
    g.rotate(u.aim + (u.reload > 0 ? .55 * f + Math.sin(u.reload * 18) * .06 : 0)); if (f < 0) g.scale(1, -1);
    const jit = u.charge > 0 || (u.spin > .3 && u.in.fire) ? R(rnd(-.8, .8)) : 0; g.drawImage(s.n, R(4 - s.px - u.kick), -s.py + jit);
    g.fillStyle = P.o; g.fillRect(R(3 - u.kick), -1, 4, 4); g.fillStyle = P.G; g.fillRect(R(4 - u.kick), 0, 2, 2); g.restore();
  }
  function drawUnit(u) {
    if (u.dead) return; const x = R(u.x), y = R(u.y), s = Art.body(u.kind, u.coat), t = world.time, run = u.ground && Math.abs(u.vx) > 14;
    if (u.shield > 0 && (t * 14 | 0) % 2) { g.strokeStyle = '#8fd6b4'; g.lineWidth = 1; g.strokeRect(x - 11.5, y - 13.5, 23, 25); }
    u.squash = Math.max(0, (u.squash || 0) - .016); const ph = u.x * .16, bob = run ? Math.abs(Math.sin(ph)) * 1.6 | 0 : u.ground ? (Math.sin(t * 3 + u.id) > .4 ? 1 : 0) : 0;
    if (!u.dummy) for (const k of [0, 1]) { // legs
      let lx = x + (k ? 2 : -4), ly = y + 7; if (run) { lx += R(Math.sin(ph + k * Math.PI) * 3.4); ly -= R(Math.max(0, Math.cos(ph + k * Math.PI)) * 3); } else if (!u.ground) { lx -= R(clamp(u.vx * .02, -3, 3)); ly += u.vy > 60 ? -1 : 0; }
g.fillStyle = P.o; g.fillRect(lx - 2, ly - 1, 7, 5); g.fillStyle = '#6d8592'; g.fillRect(x + (k ? 2 : -3), y + 3, 2, ly - y - 2); g.fillStyle = u.flash > 0 ? '#fff6dc' : P.w; g.fillRect(lx - 1, ly, 5, 3); g.fillStyle = P.W; g.fillRect(lx - 1, ly, 5, 1);
    } else { g.fillStyle = P.o; g.fillRect(x - 1, y + 2, 3, 8); g.fillRect(x - 5, y + 8, 11, 2); }
    g.save(); g.translate(x, y + 3 - (u.squash > 0 ? -1 : bob)); if (!u.ground) g.rotate(clamp(u.vx * .0011, -.2, .2)); if (u.dummy && u.flash > 0) g.rotate(rnd(-.16, .16)); if (u.face < 0) g.scale(-1, 1);
    if (u.squash > 0) g.scale(1.08, .9); g.drawImage(u.flash > 0 ? s.hit : s.n, -8, -13); g.restore();
    if (u.burn > 0) for (let i = 0; i < 2; i++) blob(x + R(rnd(-6, 6)), y + R(rnd(-12, 4)), rnd(1, 3), pick(['#f3c766', '#ff8a5c', '#fff6dc']));
    if (!u.dummy) drawGun(u, x, y + 1);
    if (u !== world.me) { const seen = u.calm < 3 && u.hp < 100, top = y - 19; if (mode !== 'title' && !u.dummy) Art.text(g, u.name, x, top - (seen ? 5 : 0), LV[u.bot] || P.c); if (seen) { g.fillStyle = P.o; g.fillRect(x - 10, top + 1, 20, 3); g.fillStyle = LV[u.bot] || '#8fd6b4'; g.fillRect(x - 9, top + 2, Math.ceil(18 * u.hp / 100), 1); } }
    else { g.fillStyle = '#8fd6b4'; const a = y - 19 + (Math.sin(t * 5) > 0 ? 1 : 0); g.fillRect(x - 2, a, 5, 1); g.fillRect(x - 1, a + 1, 3, 1); g.fillRect(x, a + 2, 1, 1); if (u.steam < 99) { g.fillStyle = P.o; g.fillRect(x - 13, y - 9, 3, 18); g.fillStyle = u.choked || u.steam < 22 ? '#e5493d' : '#f3c766'; const h = R(16 * u.steam / 100); g.fillRect(x - 12, y + 8 - h, 1, h); } }
  }
  const LV = { easy: '#a9c4ca', medium: '#6fb4dc', hard: '#f0a95a', elite: '#f0646a', adaptive: '#c79bee' };

  function render() {
    const w = world, cx = R(cam.x - VW / 2 + cam.kx + (cam.shake ? rnd(-cam.shake, cam.shake) : 0)), cy = R(cam.y - VH / 2 + cam.ky + (cam.shake ? rnd(-cam.shake, cam.shake) : 0)), t = performance.now() / 1000;
    const vis = (x, y, m = 40) => x > cx - m && x < cx + VW + m && y > cy - m && y < cy + VH + m;
    const tileX = (im, par, y) => { let x = -((cx * par) % bd.w); if (x > 0) x -= bd.w; for (; x < VW; x += bd.w) g.drawImage(im, R(x), y); };
    g.setTransform(1, 0, 0, 1, 0, 0); tileX(bd.sky, .02, 0); g.drawImage(bd.moon, R(VW * .7 - cx * .04), R(VH * .13 - cy * .03)); tileX(bd.far, .14, R(14 - cy * .05)); tileX(bd.mid, .3, R(30 - cy * .1));
    g.fillStyle = '#1f3c49'; const low = R(30 - cy * .1) + VH; if (low < VH) g.fillRect(0, low, VW, VH - low);
    g.translate(-cx, -cy); g.drawImage(mapCv, 0, 0); g.fillStyle = '#38232f'; g.fillRect(cx, H * T, VW, 200); g.fillRect(-400, cy, 400, VH); g.fillRect(W * T, cy, 400, VH);
    for (const v of w.map.vents) { if (!vis(v.x, v.y - 60, 200)) continue; g.fillStyle = P.o; g.fillRect(v.x - 13, v.y - 3, 26, 3); g.fillStyle = P.b; g.fillRect(v.x - 12, v.y - 3, 24, 1); for (let i = -9; i < 11; i += 6) { g.fillStyle = P.B; g.fillRect(v.x + i, v.y - 2, 3, 1); } g.fillStyle = 'rgba(246,231,200,.3)'; for (let i = 0; i < 9; i++) { const q = (t * 1.5 + i * .37) % 1, hh = v.h * q; if (!w.blocked(v, v.y - hh)) { const r = 1 + q * 4 | 0; g.fillRect(R(v.x + Math.sin(i * 9 + q * 7) * 9) - r, R(v.y - hh) - r, r * 2, r * 2); } } }
    for (const z of w.zones) if (z.k === 'jam') { const r = R(z.r * Math.min(1, z.t)); g.fillStyle = '#a5303a'; g.fillRect(R(z.x) - r, z.y - 2, r * 2, 3); g.fillStyle = '#ff6f5c'; g.fillRect(R(z.x) - r + 3, z.y - 3, r * 2 - 8, 1); for (let i = -r + 5; i < r - 3; i += 9) g.fillRect(R(z.x) + i, z.y - 4, 3, 2); }
    for (const p of w.pads) {
      if (!vis(p.x, p.y)) continue; const x = R(p.x), y = R(p.y); if (p.home) { g.fillStyle = P.o; g.fillRect(x - 8, y + 5, 16, 3); g.fillStyle = p.live ? P.t : P.g; g.fillRect(x - 7, y + 5, 14, 1); } if (!p.live || (!p.home && p.t < 3 && (t * 8 | 0) % 2)) continue;
      const im = p.kind === 'gun' ? Art.gun(p.gun).n : Art.item(p.kind), o = p.home ? R(Math.sin(t * 3 + p.x) * 2) - 3 : 0; g.drawImage(im, R(x - im.width / 2), R(y - im.height / 2) + o); if (p.home && (t * 2 + p.x) % 3 < .12) { g.fillStyle = '#fff6dc'; g.fillRect(x + 4, y - 7 + o, 1, 5); g.fillRect(x + 2, y - 5 + o, 5, 1); }
    }
    for (const q of w.urns) if (!q.dead && vis(q.x, q.y)) { const s = Art.urn(), hot = q.hp < 16; g.drawImage(q.flash > 0 ? s.hit : s.n, R(q.x) - 6 + (hot ? R(rnd(-1, 1)) : 0), R(q.y) - 6); if (hot && Math.random() < .3) steam(q.x, q.y - 8, 1, 14); }
    for (const b of w.bombs) { g.save(); g.translate(R(b.x), R(b.y)); g.rotate(b.spin); g.drawImage(Art.item(b.k), -4, -4); g.restore(); if (b.k === 'timer' && b.beep > .02 && b.beep < .07) blob(R(b.x), R(b.y), 3, '#ff8a5c'); }
    for (const u of w.units) if (u !== w.me && vis(u.x, u.y)) drawUnit(u); if (w.me) drawUnit(w.me);
    for (const b of w.shots) {
      if (!vis(b.x, b.y)) continue; const x = R(b.x), y = R(b.y), v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v, mine = b.by === w.me;
      if (b.type === 'bullet') { const L = b.w === 'needle' ? 30 : b.w === 'pepper' ? 5 : 9; g.lineWidth = b.w === 'needle' ? 2 : 1; for (let i = 0; i < L; i += 1) { g.fillStyle = i < 3 ? '#fff6dc' : mine ? '#f3c766' : '#ff8a5c'; const s = i < 3 ? 2 : 1; g.fillRect(R(b.x - ux * i), R(b.y - uy * i), s, s); } }
      else if (b.type === 'disc') { g.save(); g.translate(x, y); g.rotate(t * 30); g.fillStyle = P.o; g.fillRect(-4, -4, 8, 8); g.fillStyle = P.G; g.fillRect(-3, -3, 6, 6); g.fillStyle = P.c; g.fillRect(-1, -1, 2, 2); g.restore(); if (!calm) add(b.x, b.y, { life: .12, s: 2, c: '#a9bcc2', kind: 'dot' }); }
      else if (b.type === 'rocket') { g.save(); g.translate(x, y); g.rotate(Math.atan2(b.vy, b.vx)); g.fillStyle = P.o; g.fillRect(-6, -3, 12, 6); g.fillStyle = P.t; g.fillRect(-5, -2, 8, 4); g.fillStyle = P.r; g.fillRect(3, -2, 2, 4); g.restore(); add(b.x - ux * 7, b.y - uy * 7, { vx: -ux * 60 + rnd(-12, 12), vy: -uy * 60 + rnd(-12, 12), life: rnd(.2, .6), s: rnd(2, 4), c: pick(['#f6e7c8', '#ff8a5c', '#f3c766', '#a9bcc2']), kind: 'puff', drag: 2 }); }
      else if (b.type === 'lob') { g.fillStyle = P.o; g.fillRect(x - 4, y - 3, 8, 7); g.fillStyle = P.c; g.fillRect(x - 3, y - 2, 6, 5); g.fillStyle = P.C; g.fillRect(x - 3, y + 1, 6, 2); g.fillStyle = (t * 16 | 0) % 2 ? P.r : P.b; g.fillRect(x - 1, y - 2, 2, 2); }
      else { const k = b.age / (b.age + b.life); blob(x, y, b.r * (k > .7 ? (1 - k) * 2.6 : 1) * .8, k < .2 ? '#fff6dc' : k < .42 ? '#f3c766' : k < .7 ? '#ff8a5c' : '#b5453a'); }
    }
    for (const b of bolts) {
      if (b.beam) { const [x, y, a, c] = b.beam, k = b.t / b.t0; for (const [wd, col] of [[7, '#d94f3d'], [4, '#ff8a5c'], [2, '#fff6dc']]) { g.strokeStyle = col; g.globalAlpha = k; g.lineWidth = Math.max(1, wd * k); g.beginPath(); g.moveTo(x, y); g.lineTo(a, c); g.stroke(); } g.globalAlpha = 1; }
      else for (let i = 1; i < b.pts.length; i++) { const [x0, y0] = b.pts[i - 1], [x1, y1] = b.pts[i], n = Math.max(2, Math.hypot(x1 - x0, y1 - y0) / 9 | 0); for (const [col, wd] of [['#b58ad6', 3], ['#fff6dc', 1]]) { g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); g.moveTo(x0, y0); for (let k = 1; k < n; k++) g.lineTo(x0 + (x1 - x0) * k / n + rnd(-5, 5), y0 + (y1 - y0) * k / n + rnd(-5, 5)); g.lineTo(x1, y1); g.stroke(); } }
    }
    for (const p of parts) {
      if (!vis(p.x, p.y)) continue; const k = p.t / p.life, x = R(p.x), y = R(p.y);
      if (p.kind === 'puff') { g.globalAlpha = k > .6 ? (1 - k) * 2.2 : .88; blob(x, y, p.s * (k < .3 ? .6 + k * 1.4 : 1.1 - k * .5), p.c); g.globalAlpha = 1; }
      else if (p.kind === 'spark') { g.fillStyle = p.c; g.fillRect(x, y, 1, 1); g.fillRect(R(p.x - p.vx * .012), R(p.y - p.vy * .012), 1, 1); }
      else if (p.kind === 'lid') { g.save(); g.translate(x, y); g.rotate(p.rot); g.fillStyle = P.o; g.fillRect(-6, -3, 12, 5); g.fillStyle = p.c; g.fillRect(-5, -2, 10, 2); g.fillStyle = P.b; g.fillRect(-1, -5, 3, 3); g.restore(); }
      else if (k < .75 || (t * 20 | 0) % 2) { g.fillStyle = p.c; g.fillRect(x, y, p.s, p.s); }
    }
    for (const z of w.zones) if (z.k === 'tea') { g.globalAlpha = Math.min(.6, z.t * .4); for (let i = 0; i < 16; i++) { const a = i * 2.4 + t * (.3 + (i % 3) * .2), d = z.r * (.25 + (i * .37 % 1) * .68); blob(R(z.x + Math.cos(a) * d), R(z.y + Math.sin(a) * d * .75), 7 + i % 5 * 2, i % 3 ? '#b98d52' : '#e2c48a'); } g.globalAlpha = 1; }
    g.globalCompositeOperation = 'lighter';
    for (const f of flashes) { const k = f.t / f.t0; g.globalAlpha = .55 * k; blob(R(f.x), R(f.y), f.r, f.c); g.globalAlpha = .22 * k; blob(R(f.x), R(f.y), f.r * 1.8, f.c); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const q of rings) { const k = q.t / .32; g.strokeStyle = k < .5 ? '#fff6dc' : '#f3c766'; g.globalAlpha = 1 - k; g.lineWidth = Math.max(1, 5 * (1 - k)); g.beginPath(); g.arc(R(q.x), R(q.y), q.r * (.4 + k * .9), 0, 7); g.stroke(); g.globalAlpha = 1; }
    for (const n of nums) Art.text(g, n.txt || Math.max(1, R(n.d)), n.x, n.y - 14 * Math.min(1, n.t * 3), n.c || (n.d >= 60 ? '#ff8a5c' : n.d >= 30 ? '#f3c766' : '#fff6dc'));
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (mode === 'play' && w.me) overlay(cx, cy);
  }
  function overlay(cx, cy) {
    const u = w0(), x = u.x - cx, y = u.y - cy;
    for (const h of hurtDirs) { g.globalAlpha = Math.min(1, h.t * 1.6); g.fillStyle = '#e5493d'; for (let i = -3; i <= 3; i++) { const a = h.a + i * .075; for (let r = 0; r < 4 - Math.abs(i); r++) g.fillRect(R(x + Math.cos(a) * (40 + r * 1.4)), R(y + Math.sin(a) * (40 + r * 1.4)), 2, 2); } } g.globalAlpha = 1;
    if (u.dead) return; let mx = mouse.x, my = mouse.y; if (touchOn) { mx = x + Math.cos(u.aim) * 74; my = y + Math.sin(u.aim) * 74; } mx = R(mx); my = R(my);
    const s = u.guns[u.slot], w = WEAPONS[s.id], gap = R(4 + (w.spread * 46 + u.bloom * 3) + (u.kick || 0)), col = hitKill > 0 ? '#ff7a55' : '#fff6dc';
    const tick = (a, b, c, d) => { g.fillStyle = P.o; g.fillRect(a - 1, b - 1, c + 2, d + 2); g.fillStyle = col; g.fillRect(a, b, c, d); };
    if (u.reload > 0) { const k = 1 - u.reload / w.reload; g.fillStyle = P.o; g.fillRect(mx - 11, my - 3, 22, 6); g.fillStyle = '#f3c766'; g.fillRect(mx - 10, my - 2, R(20 * k), 4); }
    else { tick(mx - gap - 4, my, 4, 1); tick(mx + gap + 1, my, 4, 1); tick(mx, my - gap - 4, 1, 4); tick(mx, my + gap + 1, 1, 4); tick(mx, my, 1, 1); if (u.charge > 0 || (w.spin && u.spin > 0 && u.spin < 1)) { const k = w.charge ? u.charge / w.charge : u.spin; g.fillStyle = P.o; g.fillRect(mx - 11, my + gap + 8, 22, 4); g.fillStyle = '#ff7a55'; g.fillRect(mx - 10, my + gap + 9, R(20 * k), 2); } }
    if (hitT > 0) { g.fillStyle = hitKill > 0 ? '#ff7a55' : '#fff6dc'; const o = hitKill > 0 ? 8 : 5; for (let i = 0; i < 4; i++) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) g.fillRect(mx + a * (o + i), my + b * (o + i), 1, 1); }
  }
  const w0 = () => world.me;

  function tickFx(dt) {
    for (const p of parts) { p.t += dt; p.vy += p.g * dt; if (p.drag) { const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k; } if (p.vr) p.rot += p.vr * dt; const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt; if ((p.kind === 'solid' || p.kind === 'lid') && world.solidPx(nx, ny)) { if (world.solidPx(p.x, ny)) { if (p.clink && p.vy > 60) { snd('clink', p.x, p.y, .5); p.clink = false; } p.vy *= -.35; p.vx *= .6; if (p.vr) p.vr *= .5; } else p.vx *= -.5; } else { p.x = nx; p.y = ny; } }
    parts = parts.filter((p) => p.t < p.life); for (const l of [rings, nums]) for (const q of l) q.t += dt; rings = rings.filter((q) => q.t < .32); nums = nums.filter((q) => q.t < .8);
    for (const l of [bolts, flashes, hurtDirs]) for (const q of l) q.t -= dt; bolts = bolts.filter((q) => q.t > 0); flashes = flashes.filter((q) => q.t > 0); hurtDirs = hurtDirs.filter((q) => q.t > 0);
    cam.shake = cam.shake < .15 ? 0 : cam.shake * Math.exp(-9 * dt); cam.kx *= Math.exp(-14 * dt); cam.ky *= Math.exp(-14 * dt); hitT -= dt; hitKill -= dt; hurtV = Math.max(0, hurtV - dt * 1.7);
    for (const u of world.units) if (u.jetting && !u.dead) { for (const s of [-3, 3]) add(u.x + s - u.face * 2, u.y + 10, { vx: rnd(-18, 18) - u.vx * .15, vy: rnd(90, 170), life: rnd(.16, .4), s: rnd(1.5, 3.4), c: pick(['#fff6dc', '#f6e7c8', '#a9bcc2']), drag: 3, kind: 'puff' }); jetAny = Math.max(jetAny, u === world.me ? 1 : 0); }
  }

  let watch = null, watchT = 0;
  function tickCam(dt) {
    let tx, ty; const u = world.me;
    if (mode === 'title' || !u) { watchT -= dt; if (!watch || watch.dead || watchT <= 0) { const l = world.units.filter((q) => !q.dead); watch = l.sort((a, b) => a.calm - b.calm)[0] || watch; watchT = 6; } if (!watch) return; tx = watch.x - (SW > 700 ? VW * .17 : 0); ty = watch.y + (SW > 700 ? 0 : VH * .2); cam.x += (tx - cam.x) * Math.min(1, dt * 1.6); cam.y += (ty - cam.y) * Math.min(1, dt * 1.6); }
    else {
      const look = WEAPONS[u.guns[u.slot].id].look; let ax, ay; if (touchOn) { ax = Math.cos(u.aim) * .62; ay = Math.sin(u.aim) * .62; } else { ax = (mouse.x - VW / 2) / (VW / 2); ay = (mouse.y - VH / 2) / (VH / 2); }
      tx = u.x + (u.dead ? 0 : ax * look * 1.3); ty = u.y - 10 + (u.dead ? 0 : ay * look); const k = 1 - Math.exp(-9 * dt); cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k;
    }
    const hw = VW / 2, hh = VH / 2; const px = touchOn && mode !== 'title' ? 110 : 10, py = touchOn && mode !== 'title' ? 74 : 44; // on phones the view may run past the walls, so nobody hides under a thumb
    cam.x = W * T > VW ? clamp(cam.x, hw - px, W * T - hw + px) : W * T / 2; cam.y = clamp(cam.y, hh - 70, Math.max(hh - 70, H * T - hh + py));
  }

  // ---------- input ----------
  const held = {}, mouse = { x: 300, y: 130, down: false };
  const setTouch = (v) => { if (touchOn === v) return; touchOn = v; $('touch').hidden = !v || mode !== 'play'; resize(); };
  const toLow = (e) => { const d = (window.devicePixelRatio || 1) / scale; const [x, y] = loc(e); mouse.x = x * d; mouse.y = y * d; };
  const once = (k, v = true) => { if (mode === 'play' && world.me) world.me.in[k] = v; };
  addEventListener('keydown', (e) => {
    Snd.init(); if (e.code === 'Tab' && mode === 'play') { e.preventDefault(); if ($('scores').hidden && world.mode === 'match') { table($('tab')); $('scores').hidden = false; } return; }
    if (e.code === 'Escape' || (e.code === 'KeyP' && mode === 'play')) { if (mode === 'play') pause(); else if (mode === 'pause') { if (!$('how').hidden) $('howBack').click(); else resume(); } else if (mode === 'title') go('title'); return; }
    if (mode !== 'play') return; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); if (e.repeat) return; held[e.code] = true;
    const d = /^Digit(\d)$/.exec(e.code); if (d) once('slot', d[1] === '0' ? 9 : +d[1] - 1); if (e.code === 'Minus') once('slot', 10); if (e.code === 'Equal') once('slot', 11);
    ({ KeyR: () => once('reload'), KeyQ: () => once('swap', 1), KeyF: () => once('melee'), KeyV: () => once('melee'), KeyG: () => once('toss'), KeyT: () => once('cycle'), KeyE: () => once('pick'), ShiftLeft: () => once('dash'), ShiftRight: () => once('dash') })[e.code]?.();
  });
  addEventListener('keyup', (e) => { held[e.code] = false; if (e.code === 'Tab') $('scores').hidden = true; });
  addEventListener('pointerdown', (e) => { Snd.init(); if (e.pointerType === 'touch') setTouch(true); });
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'touch') { toLow(e); if (touchOn && e.pointerType === 'mouse' && (e.movementX || e.movementY)) setTouch(false); } });
  cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; toLow(e); if (e.button === 0) mouse.down = true; if (e.button === 2) once('toss'); if (e.button === 1) { e.preventDefault(); once('melee'); } });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch' && e.button === 0) mouse.down = false; });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('wheel', (e) => { if (mode === 'play') once('swap', e.deltaY > 0 ? 1 : -1); }, { passive: true });
  const letGo = () => { for (const k in held) held[k] = false; mouse.down = false; stickEnd(sticks.L); stickEnd(sticks.R); };
  addEventListener('blur', () => { letGo(); if (mode === 'play') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === 'play') pause(); Snd.hush(true); } else Snd.hush(false); });

  const sticks = { L: { el: $('stL'), id: null, x: 0, y: 0 }, R: { el: $('stR'), id: null, x: 0, y: 0 } };
  const REACH = 46, FIRE = .6; // pixels from the middle to full tilt; how far the right stick goes before it fires
  const stickMove = (s, e) => { const [x, y] = loc(e), dx = (x - s.ox) / REACH, dy = (y - s.oy) / REACH, m = Math.max(1, Math.hypot(dx, dy)); s.x = dx / m; s.y = dy / m; s.el.querySelector('i').style.transform = `translate(${s.x * 38}px,${s.y * 38}px)`; if (s === sticks.R) s.el.classList.toggle('hot', Math.hypot(s.x, s.y) > FIRE); };
  const stickEnd = (s) => { s.id = null; s.x = s.y = 0; s.el.querySelector('i').style.transform = ''; s.el.classList.remove('hot'); };
  const buzz = (n) => { if (touchOn && !calm) navigator.vibrate?.(n); };
  $('touch').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button'); if (b) { once(b.dataset.do); b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 110); buzz(8); return; }
    // a thumb may land anywhere on its half: the stick's middle is the pad itself when close, or where the thumb is
    const [x, y] = loc(e), s = x < SW / 2 ? sticks.L : sticks.R; if (s.id !== null) return; s.id = e.pointerId; const cx = s.el.offsetLeft + s.el.offsetWidth / 2, cy = s.el.offsetTop + s.el.offsetHeight / 2, near = Math.hypot(x - cx, y - cy) < 84; s.ox = near ? cx : x; s.oy = near ? cy : y; stickMove(s, e);
  });
  for (const t of ['touchstart', 'touchmove']) $('touch').addEventListener(t, (e) => e.preventDefault(), { passive: false }); // no iOS zoom or scroll under the thumbs
  addEventListener('pointermove', (e) => { for (const k of 'LR') if (sticks[k].id === e.pointerId) stickMove(sticks[k], e); });
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, (e) => { Snd.init(); for (const k of 'LR') if (sticks[k].id === e.pointerId) stickEnd(sticks[k]); });
  for (const [sel, k, v] of [['.arms .gun', 'swap', 1], ['.arms .ammo', 'reload', true], ['#throwBox', 'cycle', true]]) document.querySelector(sel).addEventListener('pointerdown', () => { if (touchOn) { once(k, v); buzz(8); } });

  /** Full screen and landscape where the browser allows it (Android). Elsewhere the turned stage does the same job. */
  async function goWide() { if (!touchOn) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { /* iPhone, or a frame without permission: the stage is turned instead */ } }
  /** A thumb is coarser than a mouse: when the aim is nearly on someone in plain sight, lean it towards them. */
  function assist(u, aim) {
    let best = null, off = .24; const reach = Math.min(330, world.reachOf(WEAPONS[u.guns[u.slot].id])); for (const q of world.units) { if (q === u || q.dead || q.shield > 0) continue; const d = Math.hypot(q.x - u.x, q.y - u.y); if (d > reach) continue; const k = Math.abs(Engine.angDiff(aim, Math.atan2(q.y - u.y - 1, q.x - u.x))); if (k < off && world.clear(u.x, u.y, q.x, q.y)) { off = k; best = q; } }
    return best ? aim + Engine.angDiff(aim, Math.atan2(best.y - u.y - 1, best.x - u.x)) * .62 : aim;
  }

  function readInput() {
    const u = world.me, i = u.in, L = sticks.L, Q = sticks.R;
    i.mx = (held.KeyD || held.ArrowRight ? 1 : 0) - (held.KeyA || held.ArrowLeft ? 1 : 0); i.jet = !!(held.KeyW || held.Space || held.ArrowUp); i.down = !!(held.KeyS || held.ArrowDown);
    if (touchOn) { if (L.id !== null) { i.mx = Math.abs(L.x) > .22 ? L.x : 0; i.jet = L.y < -.36; i.down = L.y > .7; } const m = Math.hypot(Q.x, Q.y); if (m > .18) i.aim = assist(u, Math.atan2(Q.y, Q.x)); else if (i.mx) i.aim = i.mx > 0 ? 0 : Math.PI; i.fire = m > FIRE; }
    else { i.aim = Math.atan2(mouse.y + cam.y - VH / 2 - u.y - 1, mouse.x + cam.x - VW / 2 - u.x); i.fire = mouse.down; }
  }

  // ---------- HUD ----------
  const was = {}; const set = (k, v, f) => { if (was[k] !== v) { was[k] = v; f(v); } };
  const clock = (s) => `${s / 60 | 0}:${String(Math.ceil(s) % 60).padStart(2, '0')}`;
  const standings = () => world.units.filter((u) => !u.dummy).sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
  function shout(a, b) { const d = document.createElement('div'); d.textContent = a; if (b) { const s = document.createElement('small'); s.textContent = b; d.append(s); } $('shout').replaceChildren(d); setTimeout(() => d.remove(), 1700); }
  function feed(u, by, w) {
    const d = document.createElement('div'), n = (q) => { const s = document.createElement('span'); s.textContent = q.name; s.className = q === world.me ? 'me' : ''; if (q.bot) s.style.color = LV[q.bot]; return s; }, c = document.createElement('canvas');
    Art.stamp(c, WEAPONS[w] ? Art.gun(w).n : w === 'urn' ? Art.urn().n : Art.item(THROWS[w] ? w : 'skillet'), 1); if (by) d.append(n(by)); d.append(c, n(u)); $('feed').append(d); while ($('feed').children.length > (SW < 700 ? 2 : 4)) $('feed').firstChild.remove(); setTimeout(() => d.remove(), 4500);
  }
  function rackSync() { const r = $('rack'); r.hidden = world.mode !== 'practice'; if (r.hidden) return; if (!r.children.length) ORDER.forEach((id) => { const d = document.createElement('div'), c = document.createElement('canvas'); Art.stamp(c, Art.gun(id).n, SW > 1150 ? 2 : 1); d.append(c); r.append(d); }); [...r.children].forEach((d, i) => d.classList.toggle('on', i === world.me.slot)); }
  Art.stamp($('bPan').querySelector('canvas'), Art.item('skillet'), 3); Art.stamp($('bDash').querySelector('canvas'), Art.item('dash'), 3);
  const mc = $('map').getContext('2d');
  function hud() {
    const u = world.me, s = u.guns[u.slot], w = WEAPONS[s.id], hp = Math.max(0, Math.ceil(u.dead ? 0 : u.hp));
    set('hp', hp, (v) => { $('hpN').textContent = v; document.querySelector('.hp i').style.width = document.querySelector('.hp u').style.width = v + '%'; $('hud').classList.toggle('low', v <= 30); });
    set('st', R(u.steam), (v) => { document.querySelector('.st i').style.width = v + '%'; }); set('ch', u.choked || u.steam < 22, (v) => document.querySelector('.st').classList.toggle('out', v));
    set('gun', s.id, (v) => { Art.stamp($('gunPic'), Art.gun(v).n, 2); $('gunName').textContent = w.name; });
    set('am', s.ammo, (v) => { $('ammo').textContent = v; }); set('lo', s.ammo <= w.mag * .25, (v) => document.querySelector('.ammo').classList.toggle('low', v)); set('sp', s.spare === Infinity || world.mode === 'practice' ? '' : s.spare, (v) => { $('spare').textContent = v; });
    set('rel', u.reload > 0 ? R(100 * (1 - u.reload / w.reload)) : 0, (v) => { $('relBar').style.width = v + '%'; });
    set('th', u.throwSel, (v) => { Art.stamp($('throwPic'), Art.item(v), 3); Art.stamp($('bToss').querySelector('canvas'), Art.item(v), 3); }); set('tn', u.throws[u.throwSel], (v) => { $('throwN').textContent = v; $('throwBox').classList.toggle('none', !v); $('bToss').classList.toggle('off', !v); $('bToss').querySelector('span').textContent = `Throw ${v}`; });
    set('da', u.steam < 22, (v) => $('bDash').classList.toggle('off', v));
    const st = world.mode === 'match' ? standings() : null; set('ck', st ? clock(world.left) : 'Practice', (v) => { $('clock').textContent = v; document.querySelector('.clock').classList.toggle('hot', !!st && world.left <= 15 && !world.over); if (st && world.left <= 5 && world.left > 0 && !world.over) snd('tick'); });
    if (st) { const i = st.indexOf(u) + 1, top = st[0] === u ? st[1] : st[0], suf = i % 10 === 1 && i !== 11 ? 'st' : i % 10 === 2 && i !== 12 ? 'nd' : i % 10 === 3 && i !== 13 ? 'rd' : 'th'; set('std', `${i}${suf} · ${u.kills}${world.o.target ? ' of ' + world.o.target : ''} · ${top ? (i === 1 ? 'next ' : 'best ') + top.kills : ''}`, (v) => { $('stand').textContent = v; }); } else set('std', `${u.kills} sacks split`, (v) => { $('stand').textContent = v; });
    if (u.dead) set('dt', Math.ceil(u.dead), (v) => { $('downT').textContent = `Refilling in ${v}`; });
    const p = !u.dead && world.mode === 'match' && world.pads.find((q) => q.live && q.kind === 'gun' && Math.abs(q.x - u.x) < 18 && Math.abs(q.y - u.y) < 22 && !u.guns.some((x) => x.id === q.gun)); set('pr', p ? p.gun : '', (v) => { $('prompt').hidden = !v; if (v) { if (touchOn) { const b = document.createElement('button'); b.textContent = `Take ${WEAPONS[v].name}`; b.style.pointerEvents = 'auto'; b.onpointerdown = () => once('pick'); $('prompt').replaceChildren(b); } else { const k = document.createElement('kbd'); k.textContent = 'E'; $('prompt').replaceChildren(k, ` ${WEAPONS[v].name}`); } } });
    $('hurtFx').style.opacity = Math.max(hurtV, u.hp <= 30 && !u.dead ? .28 + Math.sin(performance.now() / 160) * .12 : 0).toFixed(2);
    mc.clearRect(0, 0, W, H); mc.drawImage(mini, 0, 0); for (const q of world.units) { if (q.dead) continue; const near = Math.hypot(q.x - u.x, q.y - u.y) < 230; if (q !== u && !near && !(q.in.fire && q.cd > 0)) continue; mc.fillStyle = q === u ? '#8fd6b4' : q.dummy ? '#d9c08f' : LV[q.bot]; mc.fillRect((q.x / T | 0) - 1, (q.y / T | 0) - 1, q === u ? 3 : 2, q === u ? 3 : 2); }
  }
  function table(el) {
    const l = standings(), rows = l.map((u) => `<tr class="${u === world.me ? 'me' : ''}" style="--c:${LV[u.bot] || '#f3c766'}"><td>${u.name}<em>${u.bot ? u.bot[0].toUpperCase() + u.bot.slice(1) : ''}</em></td><td>${u.kills}</td><td>${u.deaths}</td><td>${u.best}</td></tr>`);
    el.innerHTML = '<tr><th>Pot</th><th>Kills</th><th>Deaths</th><th>Best run</th></tr>' + rows.join('');
  }

  // ---------- match flow ----------
  let mode = 'title', last = null, bots = [], counting = 0, level = 1; // level: 1 Easy to 5 Adaptive, the toughest bot in the match
  function load(o) { world = new World(o); parts = []; rings = []; bolts = []; nums = []; flashes = []; hurtDirs = []; hurtV = 0; slow = 0; firstKill = false; for (const k in was) delete was[k]; paintAll(); world.events.length = 0; $('feed').replaceChildren(); $('shout').replaceChildren(); $('down').hidden = true; }
  function attract() { document.body.classList.remove('play'); $('hud').hidden = true; $('touch').hidden = true; $('hurtFx').style.opacity = 0; Snd.heat(0); Snd.jet(false); load({ mode: 'demo', bots: [...rollBots(2, 'elite'), ...rollBots(5, 'hard')] }); watch = null; const u = world.units[0]; cam.x = u.x; cam.y = u.y; mode = 'title'; }
  function begin(kind) {
    last = kind; const me = { name: 'You', coat: save.coat, guns: [...save.guns] };
    if (kind === 'practice') load({ mode: 'practice', player: me }); else { const [, time, target] = LENGTHS[save.len]; load({ mode: 'match', player: me, bots, time, target, form: save.form }); level = Math.max(...bots.map((b) => LEVELS.indexOf(b.level) + 1)); window.GS?.level(level); }
    for (const s of document.querySelectorAll('.screen')) s.hidden = true; $('tglT').hidden = true; $('hud').hidden = false; document.body.classList.add('play'); $('touch').hidden = !touchOn; letGo(); mode = 'play'; cam.x = world.me.x; cam.y = world.me.y; rackSync(); Snd.heat(1); counting = kind === 'practice' ? 0 : 2.4; cnt = 0; document.activeElement?.blur(); goWide(); $('touch').classList.toggle('used', !!save.played);
  }
  let cnt = 0;
  function pause() { if (mode !== 'play') return; mode = 'pause'; $('pause').hidden = false; $('scores').hidden = true; document.body.classList.remove('play'); Snd.jet(false); letGo(); $('resume').focus(); }
  function resume() { mode = 'play'; $('pause').hidden = true; $('how').hidden = true; document.body.classList.add('play'); letGo(); document.activeElement?.blur(); }
  function endMatch() {
    const u = world.me; if (!u) { setTimeout(() => { if (mode === 'title') attract(); }, 800); return; }
    slow = 1.1; const l = standings(), at = l.indexOf(u) + 1, won = at === 1; snd(won ? 'win' : 'lose'); shout(won ? 'Last pot standing' : 'Time, please'); const w = world;
    setTimeout(() => {
      if (world !== w || mode === 'title') return; const beat = l.filter((q) => q !== u && l.indexOf(q) >= at).reduce((s, q) => s + LEVELS.indexOf(q.bot) + 1, 0), gain = 15 + u.kills * 6 + beat * 3 + (won ? 40 : 0), r0 = rankOf(save.xp); save.xp += gain; save.played = true; const stars = won ? 1 + (u.best >= 5) + (l.length > 5) : 0; if (won) { save.stars[level] = Math.max(save.stars[level] || 0, stars); window.GS?.win(stars, { ms: R(world.time * 1000) }); } else window.GS?.fail('lost'); save.form = world.form * .6 + (save.form ?? 1.2) * .4; keep(); const r1 = rankOf(save.xp);
      mode = 'over'; document.body.classList.remove('play'); $('hud').hidden = true; $('touch').hidden = true; $('hurtFx').style.opacity = 0; Snd.jet(false); Snd.heat(0); $('scores').hidden = true; $('pause').hidden = true;
      $('ovHead').textContent = won ? 'Last pot standing' : `Placed ${at} of ${l.length}`; $('ovStars').replaceChildren(...(won ? starRow(stars) : [])); $('ovSub').textContent = won ? 'The arena is yours. The washing up is theirs.' : `${l[0].name} took it with ${l[0].kills}. ${l[0].kills - u.kills < 4 ? 'That was close.' : 'Back on the hob.'}`;
      const acc = u.shotsN ? Math.min(100, R(100 * u.hitsN / u.shotsN)) : 0; $('ovNums').innerHTML = [['Kills', u.kills], ['Deaths', u.deaths], ['Best run', u.best], ['Accuracy', acc + '%']].map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join('');
      table($('ovTab')); while ($('ovTab').rows.length > 6) { const r = [...$('ovTab').rows].reverse().find((x) => !x.classList.contains('me')); r.remove(); }
      $('over').hidden = false; showRank('ovRank', 'ovBar', 'ovXp', `+${gain} steam${r1 > r0 ? '. New rank!' : ''}`); if (r1 > r0) Snd.play('big'); document.querySelector('#over .go').focus();
    }, 1700);
  }
  function showRank(a, b, c, pre) { const n = rankOf(save.xp), lo = need(n), hi = need(n + 1), top = n === RANKS.length - 1; $(a).textContent = RANKS[n]; $(c).textContent = `${pre ? pre + '  ' : ''}${top ? 'Top rank' : `${hi - save.xp} to ${RANKS[n + 1]}`}`; $(b).style.width = 0; setTimeout(() => { $(b).style.width = (top ? 100 : 100 * (save.xp - lo) / (hi - lo)) + '%'; }, 60); }

  // ---------- menus ----------
  function go(id) { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; $('tglT').hidden = id !== 'title'; if (id === 'title') showRank('rankName', 'rankBar', 'rankNext'); if (id === 'setup') setup(); if (id === 'armoury') armoury(); }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return; Snd.init(); if (!b.dataset.do && b.id !== 'pauseBtn') Snd.play(b.classList.contains('go') ? 'uiGo' : 'ui');
    if (b.dataset.go) go(b.dataset.go); if (b.dataset.snd) { const k = b.dataset.snd; save[k] = !save[k]; keep(); sync(); }
    const a = b.dataset.act; if (a === 'practice') begin('practice'); if (a === 'restart') begin(last); if (a === 'quit') { attract(); go('title'); } if (a === 'change') { attract(); go('setup'); }
  });
  function sync() { for (const k of ['sfx', 'music']) { Snd.set(k, save[k]); document.querySelectorAll(`[data-snd=${k}]`).forEach((b) => { b.classList.toggle('off', !save[k]); b.setAttribute('aria-pressed', save[k]); }); } }
  $('pauseBtn').onclick = pause; $('resume').onclick = resume; $('pHow').onclick = () => { $('pause').hidden = true; $('how').hidden = false; }; $('howBack').onclick = () => { if (mode === 'pause') { $('how').hidden = true; $('pause').hidden = false; } else go('title'); };
  $('start').onclick = () => begin('match'); $('reroll').onclick = () => { roll(); };

  const starRow = (n) => [1, 2, 3].map((i) => { const c = document.createElement('canvas'); Art.stamp(c, Art.item(i <= n ? 'star' : 'unstar'), 3); return c; });
  const cap = (s) => s[0].toUpperCase() + s.slice(1), MAX = 20;
  const seg = (el, items, val, on) => { el.replaceChildren(...items.map(([v, txt, c]) => { const b = document.createElement('button'); b.textContent = txt; b.setAttribute('aria-pressed', v === val); if (c) b.style.setProperty('--c', c); b.onclick = () => on(v); return b; })); };
  function roll() {
    bots = rollBots(save.n, save.top, save.mix === 'custom' ? save.custom : null); const n = bots.length, cnts = LEVELS.map((l) => [l, bots.filter((b) => b.level === l).length]).filter((q) => q[1]);
    $('lineTxt').textContent = n ? cnts.map(([l, k]) => `${k} ${cap(l)}`).join(', ') : 'Add at least one bot'; $('start').disabled = !n; $('start').style.opacity = n ? 1 : .4; $('reroll').hidden = save.mix === 'custom';
    $('lineup').replaceChildren(...bots.map((b, i) => { const d = document.createElement('div'), c = document.createElement('canvas'), q = document.createElement('i'), k = LEVEL_KIND[b.level]; Art.stamp(c, Art.figure(k, k), n > 12 ? 2 : 3); d.style.setProperty('--c', LV[b.level]); d.style.animationDelay = i * 25 + 'ms'; d.title = `${b.name}, ${b.level}`; d.append(c, q); return d; }));
  }
  function setup() {
    const up = () => { keep(); setup(); }, cust = save.mix === 'custom'; if (cust) save.n = clamp(LEVELS.reduce((s, l) => s + save.custom[l], 0), 0, MAX);
    const N = $('nSeg'); seg(N, [[-1, '−'], ['n', String(save.n)], [1, '+'], [3, '3'], [5, '5'], [7, '7'], [10, '10'], [MAX, 'Swarm']], 'n', (v) => { if (v === 'n') return; save.n = clamp(v === 1 || v === -1 ? save.n + v : v, 1, MAX); up(); }); N.parentElement.hidden = cust; N.children[0].setAttribute('aria-label', 'One bot fewer'); N.children[2].setAttribute('aria-label', 'One bot more');
    $('topField').hidden = cust; seg($('topSeg'), LEVELS.map((l) => [l, cap(l), LV[l]]), save.top, (v) => { save.top = v; up(); }); [...$('topSeg').children].forEach((b, i) => { const n = save.stars[i + 1] || 0; if (n) { const s = document.createElement('small'); s.style.setProperty('--n', n); b.append(s); b.setAttribute('aria-label', `${cap(LEVELS[i])}, ${n} of 3 stars`); } });
    for (const b of $('mixSeg').children) { b.setAttribute('aria-pressed', b.dataset.v === save.mix); b.onclick = () => { save.mix = b.dataset.v; if (save.mix === 'random') save.n = Math.max(1, save.n); up(); }; }
    $('custom').hidden = !cust; $('custom').replaceChildren(...LEVELS.map((l) => { const d = document.createElement('div'); d.style.setProperty('--c', LV[l]); const s = document.createElement('span'); s.textContent = cap(l); const mk = (t, k) => { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-label', `${k > 0 ? 'More' : 'Fewer'} ${l} bots`); b.onclick = () => { if (k > 0 && save.n >= MAX) return; save.custom[l] = clamp(save.custom[l] + k, 0, MAX); up(); }; return b; }; const n = document.createElement('b'); n.textContent = save.custom[l]; d.append(s, mk('−', -1), n, mk('+', 1)); return d; }));
    seg($('lenSeg'), Object.entries(LENGTHS).map(([k, v]) => [k, v[0]]), save.len, (v) => { save.len = v; up(); }); roll();
  }

  let slotSel = 0, look = null;
  function armoury() {
    look = look || save.guns[0]; const cell = (id, t) => { const b = document.createElement('button'), c = document.createElement('canvas'), n = document.createElement('span'); Art.stamp(c, t ? Art.item(id) : Art.gun(id).n, t ? 3 : 2); n.textContent = (t ? THROWS : WEAPONS)[id].name; b.append(c, n); b.setAttribute('aria-pressed', look === id); b.classList.toggle('on', save.guns.includes(id)); b.onclick = () => { look = id; armoury(); }; b.ondblclick = () => equip(id); return b; };
    const equip = (id) => { if (WEAPONS[id]?.cls !== 'light') return; const o = 1 - slotSel; if (save.guns[o] === id) save.guns[o] = save.guns[slotSel]; save.guns[slotSel] = id; keep(); Snd.play('reloaded'); armoury(); };
    $('slots').replaceChildren(...save.guns.map((id, i) => { const b = cell(id); const s = document.createElement('small'); s.textContent = i ? 'Second' : 'First'; b.prepend(s); b.classList.remove('on'); b.setAttribute('aria-pressed', i === slotSel); b.onclick = () => { slotSel = i; look = id; armoury(); }; return b; }));
    $('gLight').replaceChildren(...ORDER.filter((k) => WEAPONS[k].cls === 'light').map((k) => cell(k))); $('gHeavy').replaceChildren(...ORDER.filter((k) => WEAPONS[k].cls === 'heavy').map((k) => cell(k))); $('gThrow').replaceChildren(...THROW_ORDER.map((k) => cell(k, 1)));
    const w = WEAPONS[look], t = THROWS[look], d = $('detail'); d.innerHTML = '<div class="pic"><canvas></canvas></div><div class="name"></div><div class="kind"></div><p></p>'; Art.stamp(d.querySelector('canvas'), w ? Art.gun(look).n : Art.item(look), w ? (SW < 820 ? 4 : 8) : 8); d.querySelector('.name').textContent = (w || t).name; d.querySelector('.kind').textContent = (w || t).kind;
    d.querySelector('p').textContent = w ? w.blurb : { timer: 'Ticks, bounces, and takes the wall with it.', jam: 'A puddle that holds boots and stings them.', tea: 'A hot cloud. Nobody stays in it for long.' }[look];
    if (w) { const dps = Math.min(1, w.dmg * (w.pellets || 1) / Math.max(w.cd, w.charge || 0) / 260), reach = Math.min(1, (w.range || w.speed * w.life) / 900); for (const [n, v] of [['Punch', Math.min(1, w.dmg * (w.pellets || 1) / 92)], ['Rate', Math.min(1, .06 / w.cd + .06)], ['Power', dps], ['Reach', reach], ['Magazine', Math.min(1, w.mag / 100 + .04)]]) d.insertAdjacentHTML('beforeend', `<div class="stat">${n}<i style="--v:${R(v * 100)}%"></i></div>`); const b = document.createElement('button'); b.className = 'go wide'; if (w.cls === 'light') { const has = save.guns[slotSel] === look; b.textContent = has ? 'In your hands' : `Carry as ${slotSel ? 'second' : 'first'}`; b.disabled = has; b.style.opacity = has ? .5 : 1; b.onclick = () => equip(look); } else { b.textContent = 'Try in the yard'; b.onclick = () => { const id = look; begin('practice'); world.me.slot = world.keepSlot = ORDER.indexOf(id); rackSync(); }; } d.append(b); }
    $('coats').replaceChildren(...['coral', 'mint', 'brass', 'sky', 'cream', 'plum'].map((k) => { const b = document.createElement('button'), c = document.createElement('canvas'); Art.stamp(c, Art.figure('kettle', k), 2); b.append(c); b.setAttribute('aria-label', cap(k)); b.setAttribute('aria-pressed', save.coat === k); b.onclick = () => { save.coat = k; keep(); armoury(); }; return b; }));
  }

  // ---------- main loop: fixed steps, so the physics is the same on every screen ----------
  const STEP = 1 / 60; let acc = 0, prev = performance.now();
  function advance(dt) {
    if (mode === 'play' && counting > 0) { counting -= dt; const n = Math.ceil(counting / .8); if (n !== cnt) { cnt = n; $('count').hidden = n <= 0; $('count').textContent = n; snd(n > 0 ? 'tick' : 'go'); if (n <= 0) shout('Full steam'); } tickCam(dt); hud(); return; }
    if (mode === 'pause' || mode === 'over') return; slow = Math.max(0, slow - dt); acc += Math.min(dt, .1) * (slow > 0 ? .28 : 1); let n = 0;
    while (acc >= STEP && n++ < 6) { acc -= STEP; if (mode === 'play' && world.me) readInput(); jetAny = 0; world.step(STEP); const ev = world.events; world.events = []; for (const e of ev) onEvent[e.t]?.(e); tickFx(STEP); } if (n > 6) acc = 0;
    if (mode === 'play') { Snd.jet(jetAny > 0, world.me ? clamp(-world.me.vy / 180, 0, 1) : 0); tickCam(dt); if (world.me) hud(); } else tickCam(dt);
  }
  function frame(now) { const dt = Math.min(.1, (now - prev) / 1000); prev = now; advance(dt); render(); requestAnimationFrame(frame); }
  sync(); attract(); go('title'); requestAnimationFrame(frame);
  window.KC = { get world() { return world; }, get mode() { return mode; }, get counting() { return counting; }, advance, render, cam, held, mouse, begin, endMatch, get view() { return [VW, VH, scale]; }, get rot() { return rot; } };
})();
