/*
 * Corner Pocket: the table, the cue and the faces. The table is painted once per size into a canvas: walnut rails with
 * their own grain, cushions, cloth with a fine weave under three lamps, leather pockets and pearl sights.
 * Lengths are those of physics.js (cm), here with y down.
 */
(function () {
  'use strict';
  const P = window.PoolPhysics, { HW, HH } = P;
  const BACK = 5, RAIL = 14; // the cushion's back and the outer edge of the wood, from the playing edge
  const OW = HW + RAIL, OH = HH + RAIL;
  const TRAY = { x: OW + 8.2, w: 7.6, top: -OH + 10, bottom: OH - 10 }; // where potted balls roll to
  const TAU = Math.PI * 2;

  /** The cloths. c: the cloth in linear light, for the balls' mirror image; the rest are CSS colours. */
  const CLOTHS = {
    green: { name: 'Green', c: [0.015, 0.2, 0.09], lit: '#1f9a5c', mid: '#127444', dark: '#07401f', nose: '#37b777' },
    blue: { name: 'Blue', c: [0.01, 0.15, 0.36], lit: '#2688c9', mid: '#14629b', dark: '#07355b', nose: '#4ba6e0' },
    red: { name: 'Burgundy', c: [0.24, 0.015, 0.035], lit: '#a82a43', mid: '#7c1a2f', dark: '#440a18', nose: '#c94a62' },
    slate: { name: 'Slate', c: [0.07, 0.085, 0.11], lit: '#66707f', mid: '#48505e', dark: '#262b35', nose: '#8590a1' },
    plum: { name: 'Plum', c: [0.12, 0.03, 0.22], lit: '#7446ac', mid: '#52307f', dark: '#2b1547', nose: '#946ac8' },
  };
  const seeded = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  /** The weave of the cloth: light and dark threads, in device pixels. */
  function weaveTile(size, seed) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d'), d = x.createImageData(size, size), rng = seeded(seed);
    for (let i = 0; i < size * size; i++) {
      const px = i % size, py = (i / size) | 0;
      const v = rng() * 0.72 + ((px + py) % 4 < 2 ? 0.2 : 0.04) + ((px - py + size * 4) % 4 === 0 ? 0.08 : 0);
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v > 0.5 ? 255 : 0;
      d.data[i * 4 + 3] = 0.16 * Math.abs(v - 0.5) * 2 * 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  function roundRect(x, l, t, w, h, r) {
    x.beginPath();
    x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r); x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r);
    x.closePath();
  }
  /** Boards of wood inside the current clip: long flowing lines along (horizontal) or across. */
  function grain(x, l, t, w, h, along, seed, tones) {
    const rng = seeded(seed), g = along ? x.createLinearGradient(0, t, 0, t + h) : x.createLinearGradient(l, 0, l + w, 0);
    g.addColorStop(0, tones[0]); g.addColorStop(0.45, tones[1]); g.addColorStop(1, tones[2]);
    x.fillStyle = g; x.fillRect(l, t, w, h);
    const len = along ? w : h, wide = along ? h : w, n = Math.round(wide * 5.5);
    const k1 = 0.02 + rng() * 0.02, k2 = 0.05 + rng() * 0.03, ph = rng() * 9;
    for (let i = 0; i < n; i++) {
      const at = (i / n) * wide + rng() * 0.3, dark = rng() < 0.68, amp = 0.25 + 0.5 * Math.sin(i * 0.13 + ph);
      x.beginPath();
      for (let s = 0; s <= len; s += 3) {
        const o = at + amp * Math.sin(s * k1 + ph + i * 0.05) + 0.16 * Math.sin(s * k2 * 2 + i * 0.4);
        if (along) x.lineTo(l + s, t + o); else x.lineTo(l + o, t + s);
      }
      x.strokeStyle = dark ? `rgba(30,10,3,${0.07 + rng() * 0.2})` : `rgba(255,178,108,${0.03 + rng() * 0.09})`;
      x.lineWidth = 0.05 + rng() * 0.2;
      x.stroke();
    }
  }
  const stops = (g, list) => { for (const [at, c] of list) g.addColorStop(at, c); return g; };

  /** view: { w, h, scale, x, y } in canvas pixels. */
  function table(canvas, view, clothId) {
    const cloth = CLOTHS[clothId] || CLOTHS.green, x = canvas.getContext('2d'), s = view.scale;
    canvas.width = view.w; canvas.height = view.h;
    x.setTransform(s, 0, 0, s, view.x, view.y);
    // the light of the lamps on the floor around the table
    x.fillStyle = stops(x.createRadialGradient(0, 0, 40, 0, 0, 190), [[0, 'rgba(255,214,160,.2)'], [0.55, 'rgba(255,200,140,.07)'], [1, 'rgba(255,200,140,0)']]);
    x.fillRect(-400, -300, 800, 600);

    // ---------- the wood ----------
    x.save();
    x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 11 * s; x.shadowOffsetY = 4 * s;
    x.fillStyle = '#1a0b05';
    roundRect(x, -OW, -OH, OW * 2, OH * 2, 10); x.fill();
    x.restore();
    x.save();
    roundRect(x, -OW, -OH, OW * 2, OH * 2, 10); x.clip();
    const tones = ['#7c3f1d', '#653014', '#45200c'], back = tones.slice().reverse();
    const boards = [
      [[-OW, -OH], [OW, -OH], [HW, -HH], [-HW, -HH], true, 3, tones], [[-OW, OH], [OW, OH], [HW, HH], [-HW, HH], true, 11, back],
      [[-OW, -OH], [-HW, -HH], [-HW, HH], [-OW, OH], false, 5, tones], [[OW, -OH], [HW, -HH], [HW, HH], [OW, OH], false, 8, back],
    ];
    for (const [a, b, c, d, along, seed, shades] of boards) {
      x.save();
      x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.lineTo(...c); x.lineTo(...d); x.closePath(); x.clip();
      const xs = [a, b, c, d].map((p) => p[0]), ys = [a, b, c, d].map((p) => p[1]), l = Math.min(...xs), t = Math.min(...ys);
      grain(x, l, t, Math.max(...xs) - l, Math.max(...ys) - t, along, seed, shades);
      x.restore();
    }
    x.strokeStyle = 'rgba(20,6,0,.5)'; x.lineWidth = 0.18;
    for (const a of [-1, 1]) for (const b of [-1, 1]) { x.beginPath(); x.moveTo(a * OW, b * OH); x.lineTo(a * HW, b * HH); x.stroke(); }
    // varnish: the lamps shine along the rails, and the outer edge rolls away from the light
    const varnish = (k) => [[0, 'rgba(255,214,170,.05)'], [0.3, `rgba(255,222,180,${k})`], [0.5, 'rgba(255,214,170,.06)'], [0.82, 'rgba(0,0,0,.06)'], [1, 'rgba(0,0,0,.64)']];
    for (const sy of [-1, 1]) {
      x.fillStyle = stops(x.createLinearGradient(0, sy * (HH + BACK), 0, sy * OH), varnish(0.3));
      x.beginPath(); x.moveTo(-OW, sy * OH); x.lineTo(OW, sy * OH); x.lineTo(HW, sy * HH); x.lineTo(-HW, sy * HH); x.fill();
    }
    for (const sx of [-1, 1]) {
      x.fillStyle = stops(x.createLinearGradient(sx * (HW + BACK), 0, sx * OW, 0), varnish(0.2));
      x.beginPath(); x.moveTo(sx * OW, -OH); x.lineTo(sx * OW, OH); x.lineTo(sx * HW, HH); x.lineTo(sx * HW, -HH); x.fill();
    }
    x.restore();
    x.lineWidth = 0.35; x.strokeStyle = 'rgba(255,200,150,.2)';
    roundRect(x, -OW + 0.7, -OH + 0.7, OW * 2 - 1.4, OH * 2 - 1.4, 9.4); x.stroke();

    // ---------- the cloth ----------
    const bedBox = () => { x.beginPath(); x.rect(-HW - BACK, -HH - BACK, (HW + BACK) * 2, (HH + BACK) * 2); };
    const tile = weaveTile(256, 4);
    const weave = (a, b, c, d) => {
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
      x.fillStyle = x.createPattern(tile, 'repeat');
      x.globalCompositeOperation = 'overlay';
      x.fillRect(view.x + a * s, view.y + b * s, c * s, d * s);
      x.restore();
    };
    x.save();
    bedBox(); x.clip();
    x.fillStyle = cloth.dark; x.fillRect(-120, -70, 240, 140);
    x.save(); x.scale(1.28, 0.8);
    x.fillStyle = stops(x.createRadialGradient(0, 0, 8, 0, 0, 92), [[0, cloth.lit], [0.5, cloth.mid], [1, cloth.dark]]);
    x.fillRect(-110, -90, 220, 180); x.restore();
    // a pool of light under each lamp
    x.globalCompositeOperation = 'screen';
    for (const lx of [-64, 0, 64]) {
      x.save(); x.translate(lx, 0); x.scale(1, 0.82);
      x.fillStyle = stops(x.createRadialGradient(0, 0, 0, 0, 0, 52), [[0, cloth.lit + '66'], [0.5, cloth.lit + '26'], [1, cloth.lit + '00']]);
      x.fillRect(-60, -70, 120, 140); x.restore();
    }
    x.globalCompositeOperation = 'source-over';
    weave(-HW - BACK, -HH - BACK, (HW + BACK) * 2, (HH + BACK) * 2);
    // the head string and the spots
    x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 0.22;
    x.beginPath(); x.moveTo(P.HEAD, -HH); x.lineTo(P.HEAD, HH); x.stroke();
    for (const sx of [P.FOOT, P.HEAD]) { x.fillStyle = 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(sx, 0, 0.55, 0, TAU); x.fill(); }
    x.restore();

    // ---------- cushions ----------
    const shape = (c) => { x.beginPath(); c.forEach(([px, py], i) => (i ? x.lineTo(px, -py) : x.moveTo(px, -py))); x.closePath(); };
    x.save();
    bedBox(); x.clip();
    for (const c of P.CUSHIONS) { x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 2.6 * s; x.shadowOffsetY = 0.35 * s; x.fillStyle = cloth.dark; shape(c); x.fill(); x.fill(); x.restore(); }
    for (const c of P.CUSHIONS) {
      const long = Math.abs(c[1][1] - c[2][1]) < 1, side = long ? -Math.sign(c[1][1]) : Math.sign(c[1][0]);
      const g = long ? x.createLinearGradient(0, side * HH, 0, side * (HH + BACK)) : x.createLinearGradient(side * HW, 0, side * (HW + BACK), 0);
      x.fillStyle = stops(g, [[0, cloth.nose], [0.16, cloth.lit], [0.55, cloth.mid], [1, cloth.dark]]);
      shape(c); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 0.16;
      x.beginPath(); x.moveTo(c[1][0], -c[1][1]); x.lineTo(c[2][0], -c[2][1]); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 0.25;
      x.beginPath(); x.moveTo(c[0][0], -c[0][1]); x.lineTo(c[1][0], -c[1][1]); x.moveTo(c[2][0], -c[2][1]); x.lineTo(c[3][0], -c[3][1]); x.stroke();
    }
    x.globalAlpha = 0.7;
    weave(-HW - BACK, -HH - BACK, (HW + BACK) * 2, BACK); weave(-HW - BACK, HH, (HW + BACK) * 2, BACK);
    weave(-HW - BACK, -HH, BACK, HH * 2); weave(HW, -HH, BACK, HH * 2);
    x.restore();
    x.strokeStyle = 'rgba(10,3,0,.65)'; x.lineWidth = 0.45;
    x.strokeRect(-HW - BACK, -HH - BACK, (HW + BACK) * 2, (HH + BACK) * 2);
    x.strokeStyle = 'rgba(255,205,155,.22)'; x.lineWidth = 0.2;
    x.strokeRect(-HW - BACK - 0.4, -HH - BACK - 0.4, (HW + BACK) * 2 + 0.8, (HH + BACK) * 2 + 0.8);

    // ---------- pockets ----------
    for (const p of P.POCKETS) {
      const px = p.x, py = -p.y, side = p.x === 0, out = Math.atan2(py, side ? 0 : px / 2), spread = side ? 1.62 : 2.15;
      x.save();
      // the leather collar sits on the wood side only
      x.beginPath(); x.arc(px, py, p.r + 2.1, out - spread, out + spread); x.arc(px, py, p.r - 0.4, out + spread, out - spread, true); x.closePath();
      x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 1.6 * s; x.shadowOffsetY = 0.4 * s;
      x.fillStyle = stops(x.createRadialGradient(px, py, p.r - 0.4, px, py, p.r + 2.1), [[0, '#0b0706'], [0.35, '#3a2a22'], [0.62, '#5d473a'], [1, '#19100c']]);
      x.fill();
      x.restore();
      x.save();
      x.setLineDash([0.55, 0.5]); x.lineWidth = 0.14; x.strokeStyle = 'rgba(236,205,160,.4)';
      x.beginPath(); x.arc(px, py, p.r + 1.55, out - spread + 0.06, out + spread - 0.06); x.stroke();
      x.restore();
      x.fillStyle = stops(x.createRadialGradient(px - Math.cos(out) * 1.4, py - Math.sin(out) * 1.4, p.r * 0.2, px, py, p.r), [[0, '#020202'], [0.72, '#070505'], [0.93, '#17100d'], [1, '#050303']]);
      x.beginPath(); x.arc(px, py, p.r, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.7)'; x.lineWidth = 0.3; x.stroke();
      // a little light on the far wall of the drop
      x.strokeStyle = 'rgba(255,220,180,.13)'; x.lineWidth = 0.4;
      x.beginPath(); x.arc(px, py, p.r - 0.5, out - 0.8, out + 0.8); x.stroke();
    }

    // ---------- sights ----------
    const pearl = (px, py, turn) => {
      x.save(); x.translate(px, py); if (turn) x.rotate(Math.PI / 2);
      x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 0.5 * s;
      x.fillStyle = stops(x.createLinearGradient(-1, -1, 1, 1), [[0, '#fffdf4'], [0.45, '#cfdad6'], [0.6, '#f3e2ea'], [1, '#b7bfae']]);
      x.beginPath(); x.moveTo(0, -1.35); x.lineTo(0.72, 0); x.lineTo(0, 1.35); x.lineTo(-0.72, 0); x.closePath(); x.fill();
      x.restore();
    };
    const mid = BACK + (RAIL - BACK) * 0.5;
    for (const i of [-3, -2, -1, 1, 2, 3]) for (const sy of [-1, 1]) pearl(i * 25, sy * (HH + mid), false);
    for (const i of [-1, 0, 1]) for (const sx of [-1, 1]) pearl(sx * (HW + mid), i * 25, true);

    // ---------- the tray ----------
    const T = TRAY, h = T.bottom - T.top, r = T.w / 2, box = () => roundRect(x, T.x - r - 1.5, T.top - 1.5, T.w + 3, h + 3, r + 1.5);
    x.save();
    x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 5 * s; x.shadowOffsetY = 1.5 * s;
    x.fillStyle = '#2a130a'; box(); x.fill();
    x.restore();
    x.save();
    box(); x.clip();
    grain(x, T.x - r - 1.5, T.top - 1.5, T.w + 3, h + 3, false, 21, ['#6d3719', '#5b2c13', '#3a1a0a']);
    x.restore();
    x.fillStyle = stops(x.createLinearGradient(T.x - r, 0, T.x + r, 0), [[0, '#050302'], [0.3, '#1b100b'], [0.55, '#2a1a12'], [0.8, '#170d09'], [1, '#060302']]);
    roundRect(x, T.x - r, T.top, T.w, h, r); x.fill();
    x.strokeStyle = 'rgba(255,205,155,.16)'; x.lineWidth = 0.25; roundRect(x, T.x - r - 0.3, T.top - 0.3, T.w + 0.6, h + 0.6, r + 0.3); x.stroke();
  }

  // ---------- the cue ----------
  const CUE = 142, PAD = 3, TALL = 3.4;
  /** The cue pointing right, tip at the right end, in a canvas of `scale` px per cm; mono paints only its shadow. */
  function cue(scale, mono) {
    const c = document.createElement('canvas');
    c.width = Math.ceil((CUE + PAD * 2) * scale); c.height = Math.ceil(TALL * 2 * scale);
    const x = c.getContext('2d');
    x.setTransform(scale, 0, 0, scale, PAD * scale, TALL * scale);
    const half = (d) => 0.62 + 0.88 * Math.pow(d / CUE, 1.15); // half the thickness, d cm from the tip
    const outline = (d0, d1) => { x.beginPath(); x.moveTo(CUE - d0, -half(d0)); x.lineTo(CUE - d1, -half(d1)); x.lineTo(CUE - d1, half(d1)); x.lineTo(CUE - d0, half(d0)); x.closePath(); };
    if (mono) { x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 1.1 * scale; x.shadowOffsetY = 50 * scale; x.translate(0, -50); x.fillStyle = '#000'; outline(0, CUE); x.fill(); return c; }
    const part = (d0, d1, fill) => { x.fillStyle = fill; outline(d0, d1); x.fill(); };
    part(0.9, 3.2, '#f4efe2');
    part(3.2, 72, stops(x.createLinearGradient(CUE - 3, 0, CUE - 72, 0), [[0, '#f2d7a0'], [1, '#e3ba76']]));
    part(72, 74.4, '#d8d4cb'); part(74.4, 75.2, '#141414');
    part(75.2, 100, '#2b1210');
    // inlaid points on the forearm
    for (const [o, col, len] of [[0, '#e9dcc0', 21], [0.18, '#7c1f22', 19]]) {
      x.fillStyle = col;
      for (const y of [-0.62, 0.62]) { x.beginPath(); x.moveTo(CUE - 99, y - 0.5 + o); x.lineTo(CUE - 99 + len, y); x.lineTo(CUE - 99, y + 0.5 - o); x.closePath(); x.fill(); }
    }
    part(99, 101, '#d9b25c'); part(101, 124, '#1b1b20');
    x.strokeStyle = 'rgba(230,225,215,.3)'; x.lineWidth = 0.1;
    for (let d = 101.6; d < 124; d += 0.7) { x.beginPath(); x.moveTo(CUE - d, -half(d)); x.lineTo(CUE - d - 0.4, half(d)); x.stroke(); }
    part(124, 126, '#d9b25c'); part(126, 139.4, '#2b1210'); part(139.4, CUE, '#101012');
    // round it: light along the top, dark below
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = stops(x.createLinearGradient(0, -1.5, 0, 1.5), [[0, 'rgba(0,0,0,.45)'], [0.3, 'rgba(255,255,255,.14)'], [0.4, 'rgba(255,255,255,.5)'], [0.5, 'rgba(255,255,255,.06)'], [1, 'rgba(0,0,0,.62)']]);
    x.fillRect(0, -2, 70, 4);
    x.fillStyle = stops(x.createLinearGradient(0, -0.95, 0, 0.95), [[0, 'rgba(60,30,0,.42)'], [0.36, 'rgba(255,255,255,.5)'], [0.55, 'rgba(255,255,255,0)'], [1, 'rgba(60,25,0,.55)']]);
    x.fillRect(70, -2, CUE - 70, 4);
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = '#3f8fc4'; x.beginPath(); x.moveTo(CUE - 1, -0.62); x.quadraticCurveTo(CUE + 0.25, -0.5, CUE + 0.25, 0); x.quadraticCurveTo(CUE + 0.25, 0.5, CUE - 1, 0.62); x.closePath(); x.fill();
    x.fillStyle = 'rgba(0,20,50,.35)'; x.fillRect(CUE - 1, 0.1, 1.2, 0.5);
    return c;
  }

  // ---------- faces ----------
  const PEOPLE = {
    you: { name: 'You', bg: ['#f3b64a', '#c9761c'], skin: '#e2a67c', hair: '#3a241a', top: '#fff3dc', cut: 'short' },
    p2: { name: 'Player 2', bg: ['#5cb4e8', '#23659f'], skin: '#f1c6a4', hair: '#b8652c', top: '#e9f5ff', cut: 'bob' },
    p3: { name: 'Player 3', bg: ['#7ccb7a', '#2f7f45'], skin: '#8a5a3c', hair: '#17110e', top: '#f0ffe9', cut: 'curls' },
    p4: { name: 'Player 4', bg: ['#e58ab4', '#a23f72'], skin: '#d79a70', hair: '#20161c', top: '#ffeef6', cut: 'bun' },
    rosa: { name: 'Rosa', bg: ['#e2685c', '#8f2732'], skin: '#d99a72', hair: '#241412', top: '#1f2a3d', cut: 'bun' },
    miles: { name: 'Miles', bg: ['#4fa7a0', '#1d5a5c'], skin: '#7a4c32', hair: '#15100e', top: '#f4ead6', cut: 'cap' },
    otto: { name: 'Otto', bg: ['#8d82d8', '#46389a'], skin: '#f0c5a2', hair: '#c9c4bb', top: '#2a2230', cut: 'beard' },
  };
  const CUTS = {
    short: '<path d="M17 27c-1-12 6-17 15-17s16 5 15 17c-2-5-4-8-7-9-5 2-12 2-17 0-3 2-5 5-6 9z"/>',
    bob: '<path d="M15 41c-3-20 3-31 17-31s20 11 17 31l-6 1c2-9 2-15-1-21-6 1-13 0-17-3-4 5-5 13-3 24z"/>',
    curls: '<circle cx="20" cy="22" r="7"/><circle cx="27" cy="15" r="7.5"/><circle cx="37" cy="15" r="7.5"/><circle cx="44" cy="22" r="7"/><circle cx="18" cy="31" r="5"/><circle cx="46" cy="31" r="5"/>',
    bun: '<circle cx="32" cy="8" r="6"/><path d="M17 29c-2-13 5-18 15-18s17 5 15 18c-2-6-5-9-9-10-7 3-16 3-21 10z"/>',
    cap: '<path d="M17 24c0-9 6-14 15-14s15 5 15 14z"/><path d="M15 23h34v4H15z" opacity=".75"/>',
    beard: '<path d="M18 25c-1-10 5-14 14-14s15 4 14 14c-3-5-6-6-14-6s-11 1-14 6zM18 32c0 14 6 20 14 20s14-6 14-20c-2 6-6 7-14 7s-12-1-14-7z"/>',
  };
  let faces = 0;
  function face(id) {
    const f = PEOPLE[id], hair = CUTS[f.cut], behind = f.cut === 'curls' || f.cut === 'bob' ? hair : '', g = `face${++faces}`;
    const front = f.cut === 'curls' ? '<path d="M19 25c2-7 7-10 13-10s11 3 13 10c-5-4-8-5-13-5s-9 1-13 5z"/>' : hair;
    return `<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${f.bg[0]}"/><stop offset="1" stop-color="${f.bg[1]}"/></linearGradient></defs><rect width="64" height="64" fill="url(#${g})"/><g fill="${f.hair}">${behind}</g><path d="M8 66c1-13 10-18 24-18s23 5 24 18z" fill="${f.top}"/><path d="M26 40h12v10c-3 4-9 4-12 0z" fill="${f.skin}"/><path d="M26 45c4 3 8 3 12 0v3c-4 4-8 4-12 0z" fill="rgba(0,0,0,.16)"/><path d="M19 27c0-8 5-13 13-13s13 5 13 13c0 11-5 18-13 18s-13-7-13-18z" fill="${f.skin}"/><g fill="${f.hair}">${front}</g><g fill="#23160f"><circle cx="27" cy="30" r="1.7"/><circle cx="37" cy="30" r="1.7"/></g><path d="M28 37.5c2.4 2 5.6 2 8 0" fill="none" stroke="#23160f" stroke-width="1.6" stroke-linecap="round" opacity=".75"/></svg>`;
  }

  window.PoolArt = { CLOTHS, table, cue, CUE, PAD, TALL, TRAY, OW, OH, PEOPLE, face };
})();
