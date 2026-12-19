/* Dockfall: drawing, controls, screens and saves */
(() => {
  'use strict';
  const { Game, SHAPES, W: COLS, H: ROWS, TOP } = Engine, VIS = 20;
  const $ = (id) => document.getElementById(id), KEY = 'dockfall-v1', calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const touchy = () => matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  const prog = { best: {}, set: { sound: 70, music: 40, ghost: true, touch: 'swipe', buzz: true, das: 160, arr: 35 }, start: 1, coached: false, runs: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); Object.assign(prog, s, { set: { ...prog.set, ...s.set }, best: { ...s.best }, runs: { ...s.runs } }); } catch (e) { /* storage blocked */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const set = prog.set, num = (n) => Math.round(n).toLocaleString('en-US');
  const clock = (ms, dec = 2) => { const s = ms / 1000, m = Math.floor(s / 60), r = s - m * 60; return m + ':' + (dec ? (Math.floor(r * 10 ** dec) / 10 ** dec).toFixed(dec).padStart(3 + dec, '0') : String(Math.floor(r)).padStart(2, '0')); };
  const buzz = (n) => { if (set.buzz && touchy() && navigator.vibrate) try { navigator.vibrate(n); } catch (e) { /* ignore */ } };

  // Play data for the site (public/shared/gshell.js). Only Endless counts for the best score: the other modes have their own goals.
  const GSx = window.GS || { level() {}, score() {}, fail() {} };
  let game = null, state = 'menu', L = null, now = 0;
  const well = $('well'), wg = well.getContext('2d'), sea = $('sea'), sg = sea.getContext('2d'), fx = $('fx'), fg = fx.getContext('2d');

  // ---------- layout ----------
  function layout() {
    const W = innerWidth, H = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2.5), sa = getComputedStyle($('safe')), st = parseFloat(sa.paddingTop) || 0, sb = parseFloat(sa.paddingBottom) || 0;
    const strip = W < 620 || W / H < 0.85, low = !strip && H < 520, pad = touchy() && set.touch === 'buttons', rim = strip ? 4 : 7, lip = strip ? 6 : 10;
    let c, pw, bx, by, band = null, foot = 10;
    if (strip) {
      const head = st + 54, deck = Math.max(34, Math.min(86, H * 0.066)); foot = (pad ? Math.max(72, Math.min(110, H * 0.12)) : 10) + sb;
      pw = Math.max(52, Math.min(130, W * 0.15));
      c = Math.min((H - head - deck - foot - lip - rim) / VIS, (W - 2 * pw - 2 * rim - 6) / COLS); c = Math.floor(c * dpr) / dpr;
      const spare = H - head - deck - foot - lip - rim - c * VIS, d2 = deck + Math.min(spare * 0.45, 70); band = { top: head, h: d2 };
      by = head + d2 + lip + Math.max(0, (H - head - d2 - lip - rim - foot - c * VIS) * 0.3);
      pw = Math.min(pw, (W - c * COLS - 2 * rim) / 2 - 2);
    } else {
      pw = low ? 84 : Math.max(104, Math.min(150, H * 0.17));
      c = Math.min((H - 22 - lip - rim - st - sb) / VIS, (W - 2 * pw - 40) / COLS, 46); c = Math.floor(c * dpr) / dpr; by = st + (H - st - sb - c * VIS - rim + lip) / 2;
    }
    bx = Math.round((W - c * COLS) / 2); by = Math.round(by);
    L = { W, H, dpr, strip, low, pad, c, bx, by, bw: c * COLS, bh: c * VIS, pw, rim, lip, band, st, sb, foot };
    const R = document.documentElement.style; R.setProperty('--c', c + 'px'); R.setProperty('--rim', rim + 'px'); R.setProperty('--lip', lip + 'px'); R.setProperty('--st', st + 'px');
    $('play').className = strip ? 'strip' : low ? 'low' : '';
    const at = (el, x, y, w, h) => { el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.width = w ? w + 'px' : ''; el.style.height = h ? h + 'px' : ''; };
    at($('rig'), bx - rim, by, L.bw + 2 * rim, L.bh + rim); at($('left'), bx - rim - pw, by + 4, pw); at($('right'), bx + L.bw + rim, by + 4, pw); at($('pops'), bx, by + L.bh * 0.3, L.bw);
    at($('bPause'), strip ? 8 : W - 56, st + (strip ? 6 : 12), 44, 44);
    well.width = Math.round(L.bw * dpr); well.height = Math.round(L.bh * dpr); well.style.width = L.bw + 'px'; well.style.height = L.bh + 'px';
    const fd = L.fd = Math.min(dpr, 1.5); for (const cv of [sea, fx]) { cv.width = Math.round(W * fd); cv.height = Math.round(H * fd); }
    $('pad').hidden = !pad;
    if (pad) {
      const b = {}; for (const el of $('pad').children) b[el.dataset.k] = el;
      if (strip) { const gap = 7, w = (W - 16 - gap * 4) / 5, h = foot - sb - 14; ['left', 'right', 'soft', 'hard', 'rot'].forEach((k, i) => at(b[k], 8 + i * (w + gap), H - foot + 7, w, h)); }
      else { const room = bx - rim - 16, sz = Math.min(76, (room - 20) / 3), y = H - sb - sz - 12; at(b.left, 12, y, sz, sz); at(b.right, 22 + sz, y, sz, sz); const x = W - 12 - sz; at(b.rot, x, y, sz, sz); at(b.hard, x - sz - 10, y, sz, sz); at(b.soft, x, y - sz - 10, sz, sz); }
    }
    tiles.clear(); scene.resize(); drawSide(true); if (game) drawWell();
  }

  // ---------- cells ----------
  const tiles = new Map();
  function tile(t, m, g) {
    const k = t + m + '.' + g; let c = tiles.get(k);
    if (!c) { const s = Math.round(L.c * L.dpr); c = Art.canvas(s, s); Art.cell(c.getContext('2d'), t === 'x' ? '#6d7c84' : Art.COLORS[t], m, g, 0, 0, s, t); tiles.set(k, c); }
    return c;
  }

  // ---------- the hold ----------
  const view = { x: 0, y: 0, id: null, flash: [], fall: [], bump: 0, bumpV: 0, grey: 0, trail: null };
  function drawWell() {
    const s = Math.round(L.c * L.dpr), w = well.width, h = well.height, g = wg; g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#121d26'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#16232d'; for (let x = 0; x < COLS; x += 2) g.fillRect(x * s, 0, s, h);                                  // the hold's ribbed wall
    g.fillStyle = 'rgba(160,190,205,.1)'; for (let y = 1; y < VIS; y++) g.fillRect(0, y * s, w, 1);
    g.font = `700 ${Math.round(s * 0.42)}px "Saira Semi Condensed", sans-serif`; g.textBaseline = 'middle'; g.fillStyle = 'rgba(200,215,222,.3)';   // height marks, like a ship's draught
    for (const n of [5, 10, 15]) { g.fillRect(0, (VIS - n) * s, s * 0.35, 2); g.fillText(n, s * 0.12, (VIS - n + 0.5) * s); }
    if (!game) return;
    const p = game.p, live = p && state !== 'over';
    if (live) {                                                                                                         // crane cables
      const cs = game.cells(p), xs = cs.map((c) => c.x), a = Math.min(...xs), b = Math.max(...xs) + 1; g.fillStyle = 'rgba(210,222,228,.34)';
      for (const x of [a + 0.3, b - 0.3]) { const col = Math.floor(x), topY = Math.min(...cs.filter((c) => c.x === col).map((c) => c.y)); g.fillRect(Math.round((x - p.x + view.x) * s), 0, Math.max(1, L.dpr), Math.max(0, (topY - TOP - p.y + view.y) * s)); }
    }
    const gone = game.clearing, prog1 = gone ? 1 - game.clearT / game.clearMs : 0;
    for (let y = TOP; y < ROWS; y++) {
      const off = view.fall[y] ? -view.fall[y] : 0, going = gone && gone.includes(y);
      for (let x = 0; x < COLS; x++) {
        const c = game.b[y][x]; if (!c) continue;
        const grey = view.grey && ROWS - y <= view.grey;
        if (!going) { g.drawImage(tile(grey ? 'x' : c.t, c.m, grey ? 0 : c.g), x * s, Math.round((y - TOP + off) * s)); continue; }
        const k = Math.max(0, Math.min(1, prog1 * 1.7 - Math.abs(x - 4.5) / 4.5 * 0.7)); if (k >= 1) continue;             // rows open from the middle outwards
        g.drawImage(tile(c.t, c.m, c.g), x * s, (y - TOP) * s); g.globalAlpha = Math.min(1, 0.35 + k * 1.2); g.fillStyle = '#fff6dc'; g.fillRect(x * s, (y - TOP + k * 0.5) * s, s, s * (1 - k)); g.globalAlpha = 1;
      }
    }
    if (live && set.ghost) {
      const gy = game.ghostY();
      if (gy > p.y) { const col = Art.COLORS[p.t]; g.lineWidth = Math.max(1.5, s * 0.07); const e = g.lineWidth / 2 + 1; g.strokeStyle = col;
        for (const c of game.cells(p, gy)) { const x = c.x * s, y = (c.y - TOP) * s; if (c.y < TOP) continue; g.globalAlpha = 0.14; g.fillStyle = col; g.fillRect(x, y, s, s); g.globalAlpha = 0.85; g.beginPath();
          const l = c.m & 8 ? 0 : e, r = c.m & 2 ? s : s - e, u = c.m & 1 ? 0 : e, d = c.m & 4 ? s : s - e;
          if (!(c.m & 1)) { g.moveTo(x + l, y + e); g.lineTo(x + r, y + e); } if (!(c.m & 4)) { g.moveTo(x + l, y + s - e); g.lineTo(x + r, y + s - e); } if (!(c.m & 8)) { g.moveTo(x + e, y + u); g.lineTo(x + e, y + d); } if (!(c.m & 2)) { g.moveTo(x + s - e, y + u); g.lineTo(x + s - e, y + d); } g.stroke(); }
        g.globalAlpha = 1; }
    }
    const tr = view.trail;
    if (tr) { const k = 1 - (now - tr.t) / 190; if (k <= 0) view.trail = null; else for (const c of tr.cols) { const y1 = (c.to - TOP) * s, len = c.n * s; const q = g.createLinearGradient(0, y1 - len, 0, y1); q.addColorStop(0, 'rgba(255,246,220,0)'); q.addColorStop(1, `rgba(255,246,220,${0.34 * k})`); g.fillStyle = q; g.fillRect(c.x * s + s * 0.08, y1 - len, s * 0.84, len); } }
    if (live) {
      const dark = game.grounded() ? Math.min(0.32, game.lockT / (game.rule.lock || 500) * 0.32) : 0;
      SHAPES[p.t][p.r].forEach((c, i) => { const x = Math.round((view.x + c.x) * s), y = Math.round((view.y + c.y - TOP) * s); g.drawImage(tile(p.t, c.m, i === 2 ? 1 : 0), x, y); if (dark) { g.fillStyle = `rgba(16,26,34,${dark})`; g.fillRect(x, y, s, s); } });
    }
    for (const f of view.flash) { const k = 1 - (now - f.t) / 150; if (k > 0) { g.fillStyle = `rgba(255,250,235,${0.6 * k})`; for (const c of f.cells) g.fillRect(c.x * s, (c.y - TOP) * s, s, s); } }
    view.flash = view.flash.filter((f) => now - f.t < 150);
  }
  function follow(dt) {                                                                                                  // the piece glides between cells; the rules don't wait for it
    const p = game.p; if (!p) { view.id = null; return; }
    if (view.id !== p || calmMotion.matches) { view.id = p; view.x = p.x; view.y = p.y; return; }
    const k = 1 - Math.exp(-dt / 17); view.x += (p.x - view.x) * k; view.y += (p.y - view.y) * k; if (Math.abs(p.x - view.x) < 0.02) view.x = p.x; if (Math.abs(p.y - view.y) < 0.02) view.y = p.y;
  }

  // ---------- hold, next, numbers ----------
  function preview(g, t, cx, cy, u) {
    const cells = SHAPES[t][0], xs = cells.map((c) => c.x), ys = cells.map((c) => c.y), w = Math.max(...xs) - Math.min(...xs) + 1, h = Math.max(...ys) - Math.min(...ys) + 1, ox = Math.round(cx - w * u / 2), oy = Math.round(cy - h * u / 2);
    cells.forEach((c, i) => Art.cell(g, Art.COLORS[t], c.m, i === 2 ? 1 : 0, ox + (c.x - Math.min(...xs)) * u, oy + (c.y - Math.min(...ys)) * u, u, t));
  }
  let sideKey = '';
  function drawSide(force) {
    if (!game || !L) return; const key = game.held + '|' + game.q.join('') + '|' + game.canHold; if (key === sideKey && !force) return; sideKey = key;
    const inner = L.pw - (L.strip ? 12 : L.low ? 16 : 22), u = Math.max(4, Math.floor(Math.min(inner / 4.1, L.c * 0.82) * L.dpr)), n = L.low || L.strip ? 4 : 5, rowH = u * (L.strip ? 2.7 : 2.85);
    const size = (cv, rows) => { cv.width = Math.round(inner * L.dpr); cv.height = Math.round(rowH * rows); cv.style.height = cv.height / L.dpr + 'px'; cv.style.width = inner + 'px'; return cv.getContext('2d'); };
    const a = size($('holdC'), 1), b = size($('nextC'), n); if (game.held) preview(a, game.held, $('holdC').width / 2, rowH / 2, u);
    else { a.strokeStyle = 'rgba(169,184,191,.35)'; a.setLineDash([u * 0.3, u * 0.25]); a.lineWidth = L.dpr; a.strokeRect(2, rowH * 0.12, $('holdC').width - 4, rowH * 0.76); }
    for (let i = 0; i < n; i++) preview(b, game.q[i], $('nextC').width / 2, rowH * (i + 0.5), u);
    $('hold').classList.toggle('used', !game.canHold);
  }
  const ROWS_OF = {
    endless: [['Score', (g) => num(g.score), 1], ['Level', (g) => g.level], ['Rows', (g) => g.lines], ['Best', (g) => num(Math.max(prog.best.endless || 0, g.score))]],
    rush: [['Time', (g) => clock(g.ms), 1], ['To go', (g) => Math.max(0, 40 - g.lines)], ['Best', () => prog.best.rush ? clock(prog.best.rush) : '–']],
    tide: [['Time left', (g) => clock(Math.max(0, 120000 - g.ms), 1), 1], ['Score', (g) => num(g.score)], ['Rows', (g) => g.lines], ['Best', (g) => num(Math.max(prog.best.tide || 0, g.score))]],
    calm: [['Rows', (g) => g.lines, 1], ['Ships', (g) => g.level - 1], ['Score', (g) => num(g.score)]],
  };
  let cellsOf = [];
  function buildStats() { const s = $('stats'); s.textContent = ''; cellsOf = ROWS_OF[game.mode].map(([name, f, big]) => { const d = document.createElement('div'), l = document.createElement('span'), b = document.createElement('b'); if (big) d.className = 'big'; l.className = 'lab'; l.textContent = name; d.append(l, b); s.append(d); return { b, f, was: '' }; }); }
  function stats() { for (const c of cellsOf) { const v = String(c.f(game)); if (v !== c.was) { c.b.textContent = c.was = v; if (!L.strip && !L.low) c.b.style.fontSize = v.length > 7 ? Math.min(30, (L.pw - 24) / v.length * 1.9) + 'px' : ''; else if (v.length > 6 && !c.b.parentNode.className) c.b.style.fontSize = '14px'; } } }

  // ---------- the port behind ----------
  const scene = (() => {
    let cur = null, old = null, mixT = 0, idx = 0, ship = { n: 0, x: 0, st: 'dock', t: 0, cargo: [] }, queue = [], inflight = 0, glints = [], due = 0;
    const menuMode = () => state === 'menu';
    const hzOf = () => menuMode() ? L.H * 0.7 : L.band ? L.band.top + L.band.h * 0.62 : L.H * 0.7;
    const geo = () => {                                                                                                  // where the ship lies and where its ten containers stand
      if (menuMode() || !L.band) { const len = Math.min(L.W * 0.95, 1500), u = Math.max(22, Math.min(L.H * 0.075, len * 0.05)); return { x: (L.W - len) / 2, y: L.H * (menuMode() ? 0.955 : 0.9), len, u, wide: !menuMode() }; }
      const len = L.W * 0.94; return { x: (L.W - len) / 2, y: L.band.top + L.band.h - 3, len, u: L.band.h * 0.27, wide: false };
    };
    function slot(i, G = geo()) {
      const from = G.x + G.u * 0.35 + Math.max(G.u * 1.15, 18) + G.u * 0.2, to = G.x + G.len * 0.93, deck = G.y - G.u;
      if (!G.wide) { const w = Math.min((to - from) / 10, G.u * 2.6), h = Math.min(w * 0.5, G.u * 0.95); return { x: from + i * w + 1, y: deck - h, w: w - 2, h }; }
      const l1 = L.bx - L.rim - 10, r0 = L.bx + L.bw + L.rim + 10, left = i % 2 === 0, k = i >> 1, room = Math.min(l1 - from, to - r0), w = Math.max(16, Math.min(room / 3, 74)), h = w * 0.46, up = k > 2 ? 1 : 0, col = k > 2 ? k - 3 + 0.5 : k;
      return { x: left ? l1 - (col + 1) * w + 1 : r0 + col * w + 1, y: deck - h * (1 + up), w: w - 2, h: h - 1 };
    }
    return {
      resize() { if (!L) return; old = null; cur = Art.sky(idx, sea.width, sea.height, hzOf() * L.fd); glints = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), l: 0.4 + Math.random(), v: (Math.random() - 0.5) * 0.02, p: Math.random() * 6 })); due = 0; },
      sky(i, hard) { i = ((i % 8) + 8) % 8; if (i === idx && cur && !hard) return; old = hard ? null : cur; idx = i; cur = Art.sky(i, sea.width, sea.height, hzOf() * L.fd); mixT = 0; due = 0; },
      reset(n, cargo) { ship = { n, st: 'dock', t: 0, x: 0, cargo: cargo.slice() }; queue = []; inflight = 0; },
      slotFor() { return slot((ship.cargo.length + queue.length + inflight++) % 10); },
      land(t) { inflight = Math.max(0, inflight - 1); queue.push(t); },
      get ship() { return ship; },
      draw(dt) {
        if (!cur) return; due -= dt; if (due > 0) return; const step = 33 - due; due = calmMotion.matches ? 120 : 30; const d = step / 1000;
        const s = ship; s.t += d;
        if (s.st === 'dock') { while (queue.length && s.cargo.length < 10) { s.cargo.push(queue.shift()); if (state !== 'menu') Sound.play('load'); } if (s.cargo.length >= 10 && s.t > 0.5) { s.st = 'leave'; s.t = 0; } }
        else if (s.st === 'leave') { s.x = (L.W + 80) * Math.min(1, s.t / 2.2) ** 2.4; if (s.t >= 2.2) { s.n++; s.cargo = []; s.st = 'come'; s.t = 0; } }
        else if (s.st === 'come') { const k = Math.min(1, s.t / 1.6); s.x = -(L.W + 80) * (1 - k) ** 3; if (k === 1) { s.st = 'dock'; s.x = 0; } }
        const g = sg, f = L.fd, S = Art.SKIES[idx]; g.setTransform(1, 0, 0, 1, 0, 0);
        if (old) { mixT += d / 1.4; g.globalAlpha = 1; g.drawImage(old, 0, 0); g.globalAlpha = Math.min(1, mixT); g.drawImage(cur, 0, 0); g.globalAlpha = 1; if (mixT >= 1) old = null; } else g.drawImage(cur, 0, 0);
        g.setTransform(f, 0, 0, f, 0, 0); const hz = hzOf(), G = geo(), bob = calmMotion.matches ? 0 : Math.sin(now / 1100) * G.u * 0.035;
        const refl = g.createLinearGradient(0, G.y, 0, G.y + G.u * 1.5); refl.addColorStop(0, 'rgba(8,14,20,.42)'); refl.addColorStop(1, 'rgba(8,14,20,0)'); g.fillStyle = refl; g.fillRect(G.x + s.x + G.u * 0.4, G.y, G.len - G.u * 1.4, G.u * 1.5);
        g.fillStyle = S.sun ? S.sun[0] : '#dfeeea'; for (const q of glints) { q.x = (q.x + q.v * d + 1) % 1; const y = hz + 4 + (L.H - hz) * q.y * q.y, k = 0.4 + q.y; g.globalAlpha = Math.max(0, 0.2 * Math.sin(now / 900 + q.p)); g.fillRect(q.x * L.W, y, q.l * 46 * k, 1 + k); }
        g.globalAlpha = 1;
        g.save(); g.translate(s.x, bob); Art.ship(g, s.n, G.x, G.y, G.len, G.u, S.lamps); s.cargo.forEach((t, i) => { const q = slot(i, G); Art.box(g, Art.COLORS[t], q.x, q.y, q.w, q.h); }); g.restore();
        if (S.rain) { g.strokeStyle = 'rgba(220,232,232,.3)'; g.lineWidth = 1; g.beginPath(); for (let i = 0; i < 90; i++) { const x = (i * 137.5 + now * 0.06) % (L.W + 40) - 20, y = (i * 91.7 + now * (0.75 + (i % 5) * 0.07)) % L.H; g.moveTo(x, y); g.lineTo(x - 3, y + 15); } g.stroke(); }
      },
    };
  })();

  // ---------- things that fly ----------
  let parts = [], crates = [], fxDirty = false;
  function spark(x, y, n, col, pow = 1) { if (calmMotion.matches) return; for (let i = 0; i < n && parts.length < 260; i++) { const a = -Math.PI * Math.random(), v = (60 + Math.random() * 190) * pow; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: 0.35 + Math.random() * 0.4, s: 2 + Math.random() * 4, col, g: 620 }); } }
  function dust(x, y) { if (calmMotion.matches) return; for (let i = 0; i < 3; i++) parts.push({ x: x + (Math.random() - 0.5) * L.c, y, vx: (Math.random() - 0.5) * 90, vy: -12 - Math.random() * 26, t: 0, life: 0.3 + Math.random() * 0.2, s: 3 + Math.random() * 4, col: '#b9c4c6', g: 0, soft: 1 }); }
  function drawFx(dt) {
    if (!parts.length && !crates.length) { if (fxDirty) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.clearRect(0, 0, fx.width, fx.height); fxDirty = false; } return; }
    fxDirty = true; const g = fg, d = dt / 1000; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, fx.width, fx.height); g.setTransform(L.fd, 0, 0, L.fd, 0, 0);
    for (const p of parts) { p.t += d; p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d; const k = 1 - p.t / p.life; if (k <= 0) continue; g.globalAlpha = p.soft ? k * 0.4 : k; g.fillStyle = p.col; g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    g.globalAlpha = 1; parts = parts.filter((p) => p.t < p.life);
    for (const c of crates) {
      c.t += d; if (c.t < 0) continue; const k = Math.min(1, c.t / c.life), e = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2, x = c.x + (c.to.x - c.x) * e, y = c.y + (c.to.y - c.y) * e - Math.sin(Math.PI * k) * c.arc, w = c.w + (c.to.w - c.w) * e, h = c.h + (c.to.h - c.h) * e;
      g.strokeStyle = 'rgba(230,236,238,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + w * 0.15, y); g.lineTo(x + w / 2, y - h * 1.1); g.lineTo(x + w * 0.85, y); g.stroke(); Art.box(g, Art.COLORS[c.col], x, y, w, h);
      if (k === 1) { c.done = true; scene.land(c.col); }
    }
    crates = crates.filter((c) => !c.done);
  }
  function pop(text, sub, hot) { const el = document.createElement('div'); el.className = 'pop' + (hot ? ' hot' : ''); el.textContent = text; if (sub) { const s = document.createElement('small'); s.textContent = sub; el.append(s); } $('pops').textContent = ''; $('pops').append(el); setTimeout(() => el.remove(), 1500); }
  function sign(title, sub) { const was = $('sign'); if (was) was.remove(); const el = document.createElement('div'); el.id = 'sign'; const b = document.createElement('b'); b.textContent = title; el.append(b, sub); $('play').append(el); setTimeout(() => el.remove(), 2800); }

  // ---------- what the rules report ----------
  function on(type, e) {
    if (type === 'move') Sound.play('move'); else if (type === 'rotate') Sound.play('rotate'); else if (type === 'soft') Sound.play('soft'); else if (type === 'hold') { Sound.play('hold'); drawSide(); }
    else if (type === 'spawn') { drawSide(); gest.piece++; }
    else if (type === 'drop') {
      const cols = {}; for (const c of e.cells) if (!cols[c.x] || c.y < cols[c.x].to) cols[c.x] = { x: c.x, to: c.y, n: e.to - e.from };
      view.trail = e.to > e.from ? { t: now, cols: Object.values(cols) } : null; if (!calmMotion.matches) view.bumpV += 1.1; buzz(12);
      for (const c of e.cells) if (!(c.m & 4)) dust(L.bx + (c.x + 0.5) * L.c, L.by + (c.y - TOP + 1) * L.c);
    }
    else if (type === 'lock') { Sound.play(e.hard ? 'drop' : 'lock'); view.flash.push({ t: now, cells: e.cells }); saveSoon = true; }
    else if (type === 'spin') { Sound.play('spin'); pop(e.spin === 2 ? 'T-spin' : 'Small T-spin', '+' + num(e.pts)); }
    else if (type === 'clear') {
      const name = e.spin ? 'T-spin' + ['', ' single', ' double', ' triple'][e.n] : ['', 'One row', 'Two rows', 'Three rows', 'Full load'][e.n], sub = [];
      if (e.b2b) sub.push('Back to back'); if (e.combo > 0) sub.push('Combo ' + (e.combo + 1)); sub.push('+' + num(e.pts));
      pop(e.empty ? 'Clean sweep!' : name, sub.join(' · '), e.n === 4 || e.empty || e.spin === 2);
      Sound.play('clear', e.n, e.combo); if (e.n === 4) Sound.play('four'); buzz(e.n === 4 ? [30, 40, 60] : 25); if (!calmMotion.matches && e.n === 4) view.bumpV += 2;
      e.rows.forEach((y, i) => {
        const py = L.by + (y - TOP) * L.c; for (let x = 0; x < COLS; x++) { const c = game.b[y][x]; spark(L.bx + (x + 0.5) * L.c, py + L.c / 2, e.n === 4 ? 4 : 2, Art.COLORS[c.t], e.n === 4 ? 1.35 : 1); }
        const w = L.c * 4, h = L.c * 1.05; if (calmMotion.matches) scene.land(e.colors[i]); else crates.push({ x: L.bx + L.bw / 2 - w / 2, y: py, w, h, to: scene.slotFor(), col: e.colors[i], t: -0.12 - i * 0.09, life: 0.62, arc: L.H * 0.06 });
      });
      if (e.up) {
        const last = scene.ship.n, fin = game.rule.goal && game.lines >= game.rule.goal; setTimeout(() => Sound.play('ship'), e.n === 4 ? 1000 : 600);
        scene.sky(game.level - 1); if (!fin) sign(Art.SHIPS[last % Art.SHIPS.length] + ' is loaded', game.rule.speedUp ? 'Level ' + game.level : (game.level - 1) + (game.level === 2 ? ' ship' : ' ships') + ' sent'); if (game.rule.speedUp) Sound.tempo(1 + Math.min(0.3, (game.level - 1) * 0.02));
      }
    }
    else if (type === 'collapse') { if (!calmMotion.matches) { const f = []; let n = 0; for (let y = ROWS - 1; y >= 0; y--) { while (e.includes(y - n)) n++; f[y] = n; } view.fall = f; view.fallV = 0; } }
    else if (type === 'relief') { pop('Making room', 'The bottom ten rows are cleared'); Sound.play('load'); }
    else if (type === 'over') finish(e);
  }

  // ---------- keys ----------
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'soft', KeyS: 'soft', ArrowUp: 'rot', KeyW: 'rot', KeyX: 'rot', KeyZ: 'rotL', ControlLeft: 'rotL', ControlRight: 'rotL', KeyF: 'rot2', Space: 'hard', KeyC: 'hold', KeyE: 'hold', ShiftLeft: 'hold', ShiftRight: 'hold', KeyP: 'pause', Escape: 'pause' };
  const held = { left: false, right: false, soft: false, dir: 0, das: 0, arr: 0 };
  function press(k) {
    if (k === 'pause') { pauseGame(); return; }
    if (k === 'left' || k === 'right') { held[k] = true; held.dir = k === 'left' ? -1 : 1; held.das = 0; held.arr = 0; if (state === 'play') game.move(held.dir); return; }
    if (k === 'soft') { held.soft = true; return; }
    if (state !== 'play') return;
    if (k === 'rot') game.rotate(1); else if (k === 'rotL') game.rotate(-1); else if (k === 'rot2') game.rotate(2); else if (k === 'hard') game.hardDrop(); else if (k === 'hold') doHold();
  }
  function doHold() { if (state !== 'play') return; if (!game.hold() && game.state === 'play') Sound.play('deny'); }
  function release(k) { if (k in held && typeof held[k] === 'boolean') held[k] = false; if (k === 'left' || k === 'right') { const d = held.left ? -1 : held.right ? 1 : 0; if (d !== held.dir) { held.dir = d; held.das = held.arr = 0; } } }
  const letGo = () => { held.left = held.right = held.soft = false; held.dir = 0; for (const b of $('pad').children) b.classList.remove('down'); };
  function repeat(dt) {
    game.soft = held.soft; if (!held.dir) return; held.das += dt; if (held.das < set.das) return;
    if (set.arr === 0) { while (game.move(held.dir)); return; }
    held.arr += dt; while (held.arr >= set.arr) { held.arr -= set.arr; game.move(held.dir); }
  }
  addEventListener('keydown', (e) => {
    const k = KEYS[e.code], sheet = topSheet();
    if (sheet) {
      if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); if (sheet.id === 'pause') resume(); else if (sheet.id === 'settings' || sheet.id === 'help') closeSheet(sheet); }
      if (e.code === 'KeyP' && sheet.id === 'pause' && !e.repeat) resume();
      if (e.code === 'Tab') { const f = [...sheet.querySelectorAll('button,input')].filter((b) => b.offsetParent), a = document.activeElement, i = f.indexOf(a); if (i < 0 || (e.shiftKey ? i === 0 : i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } }
      return;
    }
    if (state !== 'play' && state !== 'ready') return;
    if (!k || e.metaKey || e.altKey || (e.ctrlKey && !/^Control/.test(e.code) && k !== 'left' && k !== 'right' && k !== 'soft' && k !== 'rot')) return;
    e.preventDefault(); if (!e.repeat) press(k);
  });
  addEventListener('keyup', (e) => { const k = KEYS[e.code]; if (k) release(k); });

  // ---------- touch ----------
  const gest = { id: null, piece: 0 };
  $('play').addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || set.touch !== 'swipe' || gest.id !== null || e.target.closest('button')) return;
    Object.assign(gest, { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp, axis: 0, moved: false, at: gest.piece, pts: [[e.timeStamp, e.clientX, e.clientY]] }); e.preventDefault();
  });
  addEventListener('pointermove', (e) => {
    if (e.pointerId !== gest.id || state !== 'play') return;
    gest.pts.push([e.timeStamp, e.clientX, e.clientY]); if (gest.pts.length > 12) gest.pts.shift();
    const u = Math.max(18, L.c * 0.92); let dx = e.clientX - gest.x, dy = e.clientY - gest.y;
    const needX = gest.axis === 2 ? u * 1.5 : u * 0.85, needY = gest.axis === 1 ? u * 1.7 : u;
    if (Math.abs(dx) >= needX && Math.abs(dx) > Math.abs(dy)) { const n = Math.max(1, Math.floor(Math.abs(dx) / u)); for (let i = 0; i < n; i++) game.move(Math.sign(dx)); gest.x += Math.sign(dx) * Math.max(needX, n * u); gest.y = e.clientY; gest.axis = 1; gest.moved = true; return; }
    if (dy >= needY && dy > Math.abs(dx) && gest.at === gest.piece) { while (dy >= u) { game.softStep(); dy -= u; gest.y += u; } gest.x = e.clientX; gest.axis = 2; gest.moved = true; }
  });
  function endTouch(e) {
    if (e.pointerId !== gest.id) return; gest.id = null; if (e.type === 'pointercancel' || state !== 'play') return;
    const dt = e.timeStamp - gest.t0, dx = e.clientX - gest.x0, dy = e.clientY - gest.y0, far = Math.hypot(dx, dy);
    const recent = gest.pts.filter((p) => e.timeStamp - p[0] < 90), a = recent[0] || gest.pts[gest.pts.length - 1], vt = Math.max(8, e.timeStamp - a[0]), vy = (e.clientY - a[2]) / vt, vx = (e.clientX - a[1]) / vt;
    if (!gest.moved && far < 12 && dt < 400) { game.rotate(1); return; }
    if (gest.at !== gest.piece) return;                                                                                  // that piece has already landed: never drop the next one by accident
    if (vy > (dt < 320 ? 0.42 : 0.7) && dy > 28 && vy > Math.abs(vx) * 1.4) game.hardDrop(); else if (vy < -0.28 && dy < -28 && Math.abs(dy) > Math.abs(dx) * 1.2) doHold();
  }
  addEventListener('pointerup', endTouch); addEventListener('pointercancel', endTouch);
  for (const b of $('pad').children) {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('down'); Sound.init(); press(b.dataset.k); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { if (b.classList.contains('down')) { b.classList.remove('down'); release(b.dataset.k); } });
  }
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ---------- sheets ----------
  const SHEETS = ['pause', 'over', 'settings', 'help', 'coach'], stack = [];
  const topSheet = () => stack.length ? stack[stack.length - 1].el : null;
  function openSheet(id) { const el = $(id); stack.push({ el, back: document.activeElement }); el.hidden = false; el.style.zIndex = 20 + stack.length; el.scrollTop = 0; const f = el.querySelector('.go') || el.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  function closeSheet(el) { const i = stack.findIndex((s) => s.el === el); if (i < 0) return; const [s] = stack.splice(i, 1); el.hidden = true; if (s.back && s.back.focus && s.back.offsetParent) s.back.focus({ preventScroll: true }); }
  const closeAll = () => { stack.length = 0; for (const id of SHEETS) $(id).hidden = true; if (document.activeElement) document.activeElement.blur(); };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-open],[data-close]'); if (!b) return; if (b.dataset.open) { if (b.dataset.open === 'help') fillHelp(); openSheet(b.dataset.open); } else { store(); closeSheet(b.closest('.sheet')); } });
  function fillHelp() {
    const swipe = [['Slide left or right', 'Move the piece'], ['Tap', 'Turn it'], ['Slide down', 'Lower it faster'], ['Flick down', 'Drop it'], ['Flick up, or tap Hold', 'Keep it for later'], ['Settings', 'Switch to on-screen buttons']];
    const keys = [['← →', 'Move the piece'], ['↑ or X', 'Turn right'], ['Z', 'Turn left'], ['F', 'Half turn'], ['↓', 'Lower it faster'], ['Space', 'Drop it'], ['C or Shift', 'Hold it for later'], ['P or Esc', 'Pause']];
    const T = $('helpKeys'); T.textContent = ''; for (const r of matchMedia('(pointer: coarse)').matches ? swipe : keys) { const tr = T.insertRow(); for (const v of r) tr.insertCell().textContent = v; }
  }

  // ---------- flow ----------
  let saveSoon = false, wait = null, dying = null;
  function saveRun() { saveSoon = false; if (!game || !keeps(game.mode) || !game.pieces) return; const s = game.save(); if (s) prog.runs[game.mode] = s; store(); }
  const keeps = (m) => m === 'endless' || m === 'calm';
  function countdown(words, then) { wait = { words, i: -1, t: 0, then }; state = 'ready'; }
  function runCount(dt) { const w = wait; w.t -= dt; if (w.t > 0) return; w.i++; const c = $('count'); c.textContent = ''; if (w.i >= w.words.length) { wait = null; state = 'play'; Sound.play('go'); w.then(); return; } const s = document.createElement('span'); s.textContent = w.words[w.i]; if (w.words[w.i].length > 1) s.className = 'word'; c.append(s); w.t = w.words[w.i].length > 1 ? 750 : 480; Sound.play('count'); }
  function start(mode, saved) {
    Sound.init(); closeAll(); $('menu').hidden = true; $('play').hidden = false;
    if (touchy() && matchMedia('(pointer: coarse)').matches && !prog.coached && set.touch === 'swipe') { pendingStart = [mode, saved]; state = 'coach'; openSheet('coach'); layoutIfNeeded(); return; }
    game = (saved && Game.load(saved, on)) || new Game(mode, prog.start, on); if (!saved && prog.runs[mode]) { record(prog.runs[mode]); delete prog.runs[mode]; store(); }                              // a run left behind still counts for the best
    Object.assign(view, { id: null, flash: [], fall: [], bump: 0, bumpV: 0, grey: 0, trail: null }); parts = []; crates = []; letGo(); dying = null; sideKey = ''; $('pops').textContent = ''; gest.id = null;
    state = 'ready'; GSx.level(1); buildStats(); layout(); scene.sky(game.level - 1, true); scene.reset(game.level - 1, Array.from({ length: game.lines % 10 }, (_, i) => Engine.NAMES[(i * 3 + game.lines) % 7])); drawSide(true); stats();
    Sound.rewind(); Sound.tempo(game.rule.speedUp ? 1 + Math.min(0.3, (game.level - 1) * 0.02) : 1); Sound.music(true);
    countdown(mode === 'rush' || mode === 'tide' || saved ? ['3', '2', '1'] : ['Ready'], () => game.begin());
  }
  let pendingStart = null;
  const layoutIfNeeded = () => layout();
  function pauseGame() { if (state !== 'play' && state !== 'ready') return; if (state === 'ready' && wait) { wait.i = -1; wait.t = 0; $('count').textContent = ''; } state = 'paused'; letGo(); gest.id = null; Sound.music(false); saveRun(); openSheet('pause'); }
  function resume() { closeAll(); Sound.init(); Sound.music(true); if (wait) { state = 'ready'; return; } countdown(['3', '2', '1'], () => {}); }
  function toMenu() { if (state === 'paused') saveRun(); closeAll(); Sound.music(false); state = 'menu'; game = null; wait = null; dying = null; parts = []; crates = []; $('count').textContent = ''; $('play').hidden = true; $('menu').hidden = false; $('rig').classList.remove('danger'); menu(); layout(); scene.sky(new Date().getDate() % 8, true); scene.reset(new Date().getDate(), ['T', 'J', 'S', 'L', 'O', 'I']); }
  function finish(why) { state = 'over'; letGo(); Sound.music(false); $('rig').classList.remove('danger'); Sound.play(why === 'top' ? 'over' : 'win'); dying = { why, t: 0 }; delete prog.runs[game.mode]; wasBest = record(game, why); store(); if (game.mode === 'endless') GSx.score(game.score); else GSx.fail(game.mode); }
  let wasBest = false;
  function record(g, why) {
    const m = g.mode, v = m === 'rush' ? g.ms : m === 'calm' ? g.lines : g.score, old = prog.best[m];
    if (!v || (m === 'rush' && why !== 'done')) return false; if (old === undefined || (m === 'rush' ? v < old : v > old)) { prog.best[m] = v; return true; } return false;
  }
  function showOver() {
    const g = game, m = g.mode, why = dying.why; dying = null; const pps = (g.pieces / (g.ms / 1000)).toFixed(2), done = why === 'done';
    $('overT').textContent = why === 'time' ? 'The tide is out' : done ? 'Order delivered' : 'Stacked to the top';
    $('overN').textContent = m === 'rush' ? (done ? clock(g.ms) : g.lines + ' of 40 rows') : num(g.score);
    const best = prog.best[m]; $('overS').textContent = wasBest ? (m === 'rush' ? 'Your fastest order yet' : 'Your best score yet') : best === undefined ? (m === 'rush' ? 'Clear all 40 rows to set a time' : '') : 'Best: ' + (m === 'rush' ? clock(best) : num(best));
    const rows = [['Rows', g.lines], ['Ships sent', Math.floor(g.lines / 10)]]; if (m === 'endless') rows.push(['Level reached', g.level]); rows.push(['Full loads (four rows at once)', g.fours], ['Longest combo', g.maxCombo + (g.maxCombo || g.lines ? 1 : 0)]); if (m !== 'rush' || !done) rows.push(['Time', clock(g.ms, 0)]); rows.push(['Pieces per second', pps]);
    const T = $('overTbl'); T.textContent = ''; for (const r of rows) { const tr = T.insertRow(); for (const c of r) tr.insertCell().textContent = c; } openSheet('over');
    document.activeElement.blur(); setTimeout(() => { if (topSheet() === $('over')) $('bAgain').focus({ preventScroll: true }); }, 900);        // a last press of Space must not skip the result
  }
  function menu() {
    const C = $('conts'); C.textContent = '';
    for (const m of ['endless', 'calm']) { const r = prog.runs[m]; if (!r) continue; const b = document.createElement('button'), h = document.createElement('b'), e = document.createElement('em'); b.type = 'button'; b.className = 'box-btn'; h.textContent = 'Continue'; e.textContent = m === 'calm' ? 'Calm water · ' + r.lines + (r.lines === 1 ? ' row' : ' rows') : 'Endless · level ' + (r.start + Math.floor(r.lines / 10)) + ' · ' + num(r.score); b.append(h, e); b.onclick = () => start(m, prog.runs[m]); C.append(b); }
    for (const b of document.querySelectorAll('[data-mode]')) { const m = b.dataset.mode, v = prog.best[m]; b.querySelector('em').textContent = v === undefined ? '' : 'Best: ' + (m === 'rush' ? clock(v) : num(v)); b.querySelector('em').hidden = v === undefined; }
    $('lv').textContent = prog.start; $('lvDown').disabled = prog.start <= 1; $('lvUp').disabled = prog.start >= 15;
  }
  for (const b of document.querySelectorAll('[data-mode]')) b.onclick = () => start(b.dataset.mode);
  $('lvDown').onclick = () => { prog.start = Math.max(1, prog.start - 1); store(); menu(); }; $('lvUp').onclick = () => { prog.start = Math.min(15, prog.start + 1); store(); menu(); };
  // On the press, not the click: a phone browser swallows a tap that comes right after a flick. A click without a press is the keyboard's.
  const onPress = (el, fn) => { el.addEventListener('pointerdown', (e) => { if (e.button === 0) { e.preventDefault(); fn(); } }); el.addEventListener('click', (e) => { if (e.detail === 0) fn(); }); };
  onPress($('bPause'), pauseGame); onPress($('hold'), doHold);
  $('bResume').onclick = resume; $('bRestart').onclick = () => { wait = null; start(game.mode); }; $('bQuit').onclick = toMenu; $('bMenu').onclick = toMenu; $('bAgain').onclick = () => start(game.mode);
  const coached = (t) => { prog.coached = true; set.touch = t; syncSet(); store(); start(...pendingStart); }; $('coachGo').onclick = () => coached('swipe'); $('coachPad').onclick = () => coached('buttons');
  function syncSet() {
    for (const i of document.querySelectorAll('[data-set]')) { if (i.type === 'checkbox') i.checked = set[i.dataset.set]; else i.value = set[i.dataset.set]; }
    for (const b of $('segTouch').children) b.setAttribute('aria-pressed', b.dataset.v === set.touch); Sound.volume(set.sound / 100, set.music / 100);
  }
  for (const i of document.querySelectorAll('[data-set]')) i.oninput = () => { set[i.dataset.set] = i.type === 'checkbox' ? i.checked : +i.value; Sound.init(); syncSet(); store(); if (game) drawWell(); };
  for (const i of document.querySelectorAll('[data-set=sound]')) i.onchange = () => Sound.play('clear', 2, 0);
  for (const b of $('segTouch').children) b.onclick = () => { set.touch = b.dataset.v; syncSet(); store(); layout(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); }); addEventListener('blur', pauseGame); addEventListener('pagehide', () => { if (game && state !== 'over') saveRun(); });
  addEventListener('resize', layout);

  // ---------- the loop ----------
  let last = performance.now();
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(100, Math.max(0, t - last)); last = t; now = t;
    if (game) {
      if (state === 'ready' && wait) runCount(dt);
      if (state === 'play') { repeat(dt); game.tick(dt); }
      if (game) {
        follow(dt); if (view.fall.length) { view.fallV = (view.fallV || 0) + dt * 0.00035 * dt / 16; let any = false; for (let y = 0; y < ROWS; y++) if (view.fall[y]) { view.fall[y] = Math.max(0, view.fall[y] - view.fallV * dt * 0.9 - dt * 0.006); if (view.fall[y]) any = true; } if (!any) { view.fall = []; if (!calmMotion.matches) view.bumpV += 0.5; } }
        view.bumpV += (-view.bump * 0.045 - view.bumpV * 0.26) * dt / 16; view.bump += view.bumpV * dt / 16 * 1.6; $('rig').style.transform = Math.abs(view.bump) > 0.05 ? `translateY(${view.bump.toFixed(2)}px)` : '';
        if (dying) { dying.t += dt; view.grey = dying.why === 'top' ? Math.min(VIS, dying.t / 32) : 0; if (dying.t > (dying.why === 'top' ? 1050 : 900)) showOver(); }
        if (state === 'play') { let high = ROWS; for (let y = 0; y < ROWS && high === ROWS; y++) if (game.b[y].some(Boolean)) high = y; $('rig').classList.toggle('danger', !game.rule.endless && high < TOP + 5); }
        if (state !== 'paused') { drawWell(); stats(); } if (saveSoon && game.state === 'play') saveRun();
      }
    }
    if (L) { scene.draw(dt); drawFx(dt); }
  }
  syncSet(); toMenu(); requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { scene.resize(); if (game) drawSide(true); });
  if (location.hash === '#test') window.DF = { get game() { return game; }, get state() { return state; }, get L() { return L; }, get crates() { return crates.length; }, scene, start, prog, finish };
})();
