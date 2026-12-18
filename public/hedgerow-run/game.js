/* Hedgerow Run: a three-lane runner down a country lane, painted in code on a 2D canvas.
   The lane is drawn in pseudo-3D: world x is across the lane, y is up and z is metres ahead of the runner. Everything that stands
   in the world is either a flat picture facing the camera (trees, cottages) or a box with a painted front (bales, carts). */
(() => {
  'use strict';
  const { sin, cos, PI, min, max, abs, floor, ceil, sqrt, exp, random, hypot } = Math, TAU = PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);
  const hash = (n, k = 0) => { let t = Math.imul(n | 0, 374761393) + Math.imul(k + 11, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  const rnd = (a, b) => a + random() * (b - a), pick = (a) => a[floor(random() * a.length)];
  const $ = (id) => document.getElementById(id);

  // ------------------------------------------------------------------ the world's measurements, in metres
  const LANE = 1.9, ROAD = 3.05, HEDGE = 3.95, HEDGE_W = .95, HEDGE_H = 1.2, ZC = 5.2, FAR = 150, SEG = 2.5, ZONE_LEN = 700;
  const GRAV = 34, JUMP_V = 9.9, BOOT_V = 15.2, SLIDE_T = .62, INK = '#33211f';

  // ------------------------------------------------------------------ the three stretches of the lane, as the day goes by
  const ZONES = [
    { name: 'Clover Lane', tag: 'Morning in the meadows', pip: '#8fe06a', sky: ['#3d9fdc', '#7cc9ec', '#c9ecec', '#fff0cd'], sun: '#fff6d0', sunY: .66, far: '#a9cfe0', mid: '#8cc06a', near: '#5fa447',
      grassA: '#8fcd55', grassB: '#84c34c', verge: '#6aae43', roadA: '#e3bd84', roadB: '#dab37a', edgeA: '#b88a58', edgeB: '#f3dcab', rut: '#c49a66', pebble: '#b89062',
      hedgeA: '#3f8a3c', hedgeB: '#387f36', hedgeTop: '#5aa548', fog: '#d4ecee', tint: '#ffffff', cloud: '#ffffff', night: 0,
      trees: ['#2f7440', '#469249', '#79bb52', '#a7d765'], trunk: '#6b432e', wall: '#fff3d6', roof: '#d9573b', glass: '#8cc7e0', flowers: ['#ffffff', '#ffd84a', '#ff8fb1'] },
    { name: 'Golden Fields', tag: 'The afternoon turns amber', pip: '#ffb347', sky: ['#e2794a', '#f2a35e', '#ffd08a', '#ffeac4'], sun: '#fff1c2', sunY: .26, far: '#d8a08a', mid: '#c9a64e', near: '#a69a3e',
      grassA: '#c2c450', grassB: '#b6b947', verge: '#a3a83d', roadA: '#ebb676', roadB: '#e0ab6c', edgeA: '#b77f4c', edgeB: '#f8d7a0', rut: '#cc9658', pebble: '#b98552',
      hedgeA: '#6c8a30', hedgeB: '#627f2b', hedgeTop: '#8fa83e', fog: '#ffd8a6', tint: '#fff0dc', cloud: '#fff1dc', night: 0,
      trees: ['#8a3f1f', '#c0602a', '#e08a35', '#f2b84a'], trunk: '#5e3a26', wall: '#fbe4bb', roof: '#7a4a8a', glass: '#f6c27a', flowers: ['#fff0c0', '#ff9b3d', '#e8452e'] },
    { name: 'Firefly Hollow', tag: 'Lanterns on, eyes open', pip: '#c9a6ff', sky: ['#1b2456', '#3b3a78', '#8a5487', '#e99573'], sun: '#fff3d6', sunY: .74, far: '#5b5a8c', mid: '#3f5a6a', near: '#2f4d45',
      grassA: '#5a8a55', grassB: '#53814f', verge: '#4a7a4c', roadA: '#c39c84', roadB: '#b9937b', edgeA: '#7a5f58', edgeB: '#e0c2a6', rut: '#a4826f', pebble: '#8f7062',
      hedgeA: '#2e6247', hedgeB: '#295a41', hedgeTop: '#40785a', fog: '#7a6a98', tint: '#b2a6dc', cloud: '#b9a8d8', night: 1,
      trees: ['#1d4a40', '#2a6052', '#3d7862', '#5a9676'], trunk: '#3a2a2a', wall: '#e3d2b8', roof: '#5a3a5e', glass: '#ffd25a', flowers: ['#e8f0ff', '#b3a0ff', '#ffd84a'] },
  ];
  const h2r = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const PAL_KEYS = ['sun', 'far', 'mid', 'near', 'grassA', 'grassB', 'verge', 'roadA', 'roadB', 'edgeA', 'edgeB', 'rut', 'pebble', 'hedgeA', 'hedgeB', 'hedgeTop', 'fog', 'tint', 'cloud'];
  for (const z of ZONES) { z.c = {}; for (const k of PAL_KEYS) z.c[k] = h2r(z[k]); z.c.sky = z.sky.map(h2r); }
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, a = 1) => a < 1 ? `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})` : `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
  let P = {}; // the palette this frame
  function setPalette(a, b, t) {
    for (const k of PAL_KEYS) P[k] = mixc(a.c[k], b.c[k], t);
    P.sky = a.c.sky.map((c, i) => mixc(c, b.c.sky[i], t));
    P.night = lerp(a.night, b.night, t); P.sunY = lerp(a.sunY, b.sunY, t);
  }
  const fogc = (c, f) => css(f > 0 ? mixc(c, P.fog, f) : c);
  const fogAt = (z) => { if (!Q.fog) return 0; const f = clamp((z - 55) / 92, 0, 1); return f * f * (3 - 2 * f); };

  // ------------------------------------------------------------------ graphics quality: 0 low, 1 medium, 2 high
  // Kept under its own key, apart from the saved progress. m: the player picked it, so it is never changed for them.
  const GFX_KEY = 'hedgerow-run-gfx', GFX_NAMES = ['Low', 'Medium', 'High'];
  let gfx = { q: 2, m: false };
  try { const s = JSON.parse(localStorage.getItem(GFX_KEY)); if (!(s.q >= 0 && s.q <= 2)) throw 0; gfx = { q: s.q | 0, m: !!s.m }; }
  catch {
    // first visit: medium on small or weak devices, high otherwise
    const weak = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || (matchMedia('(hover:none)').matches && min(screen.width, screen.height) < 500);
    gfx.q = weak ? 1 : 2;
  }
  const Q = {}; // what the level means, read while painting
  function setGfx(q, manual) {
    gfx.q = clamp(q | 0, 0, 2); if (manual) gfx.m = true; const L = gfx.q;
    try { localStorage.setItem(GFX_KEY, JSON.stringify(gfx)); } catch { /* no storage, no matter */ }
    Q.dpr = [1, 1.5, 2][L]; Q.fog = L > 0; Q.shadows = L > 0; Q.haze = L > 0; Q.glow = L > 0; Q.patches = L > 0; Q.parts = L; // parts: 0 none, 1 fewer, 2 all
    Q.tuft = [0, 40, 55][L]; Q.flower = [35, 55, 55][L]; Q.farScen = [0, 115, FAR][L]; Q.bumps = [20, 45, 45][L]; Q.pebbles = [25, 50, 50][L];
    Q.band2 = [40, 60, 60][L]; Q.band4 = [80, 100, 100][L]; Q.clouds = L ? 6 : 4; Q.stars = L ? 70 : 30; Q.flies = [16, 36, 36][L];
    for (const b of document.querySelectorAll('[data-q]')) b.setAttribute('aria-checked', String(+b.dataset.q === L));
    resize();
  }
  // steps the graphics down a level when a run is clearly struggling (frames over 28 ms for 3 s); never once the player has chosen
  let slowT = 0, slowAcc = 0, slowN = 0, gfxCool = 0;
  function watchFrames(ms) {
    if (gfx.m || gfx.q === 0 || state !== 'play' || runT < 2) { slowT = slowAcc = slowN = 0; return; }
    if (gfxCool > 0) { gfxCool -= ms / 1000; return; }
    ms = min(ms, 200); slowAcc += ms; slowN++; slowT += ms / 1000;
    if (slowT < 3) return;
    if (slowAcc / slowN > 28) { setGfx(gfx.q - 1); gfxCool = 8; popUp(`Graphics: ${GFX_NAMES[gfx.q]}<small>Lightened for a smoother run</small>`, 'gfx'); }
    slowT = slowAcc = slowN = 0;
  }

  // ------------------------------------------------------------------ canvas and camera
  const cv = $('cv'), g = cv.getContext('2d'), stage = $('stage');
  let W = 0, H = 0, DPR = 1, F = 600, HZ = 200, CAMH = 3.5;
  function resize() {
    DPR = min(window.devicePixelRatio || 1, Q.dpr || 2); W = innerWidth; H = innerHeight;
    cv.width = round(W * DPR); cv.height = round(H * DPR);
    const portrait = H > W * 1.05;
    const roadPx = portrait ? min(W * 1.15, H * .62) : min(W * .95, H * 1.08);
    F = roadPx * ZC / (2 * ROAD + .6);
    const feet = H * (portrait ? .83 : .87), hz = H * (portrait ? .37 : .3);
    CAMH = clamp((feet - hz) * ZC / F, 2.4, 7.2); HZ = feet - CAMH * F / ZC;
  }
  function round(v) { return Math.round(v); }

  // projection: sets qx, qy (screen) and qs (pixels per metre at that depth)
  let qx = 0, qy = 0, qs = 1, camX = 0, camY = 3.5, bend = 0, shake = 0;
  function proj(x, y, z) { const d = max(z + ZC, .3); qs = F / d; qx = W / 2 + (x - camX + bend * d * d) * qs; qy = HZ + (camY - y) * qs; return qs; }

  // ------------------------------------------------------------------ brushes
  const PX = 72;
  /** A picture w x h metres kept as a bitmap. Its origin is the middle of the bottom edge, y up. */
  function sprite(w, h, draw, pad = .08) {
    const c = document.createElement('canvas'); c.width = ceil((w + pad * 2) * PX); c.height = ceil((h + pad * 2) * PX);
    const x = c.getContext('2d'); x.setTransform(PX, 0, 0, -PX, (w / 2 + pad) * PX, (h + pad) * PX); x.lineJoin = x.lineCap = 'round'; draw(x);
    return { c, w: w + pad * 2, h: h + pad * 2, pad };
  }
  const dot = (x, cx, cy, r, f) => { if (f) x.fillStyle = f; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); };
  const ell = (x, cx, cy, rx, ry, a = 0) => { x.beginPath(); x.ellipse(cx, cy, max(.0001, rx), max(.0001, ry), a, 0, TAU); };
  const poly = (x, pts, f) => { x.beginPath(); pts.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } };
  const rrect = (x, l, b, w, h, r) => { x.beginPath(); x.roundRect(l, b, w, h, r); };

  /** A leafy mass: the same cluster of circles painted once per colour, each smaller and shifted towards the sun. */
  function leaves(x, blobs, cols, seed) {
    cols.forEach((c, k) => {
      x.fillStyle = c;
      blobs.forEach(([bx, by, r], b) => {
        const sh = 1 - k * .19, ox = k * r * .12, oy = k * r * .16;
        dot(x, bx + ox, by + oy, r * sh * .88);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU + hash(seed + b, i) * .5; if (k && sin(a + .6) < -.2) continue;
          dot(x, bx + ox + cos(a) * r * sh * .8, by + oy + sin(a) * r * sh * .8, r * (.22 + .12 * hash(seed + i, b + k * 7)) * (1 - k * .12));
        }
      });
    });
  }
  function trunk(x, col, w, h, branches = []) {
    x.fillStyle = col; x.beginPath(); x.moveTo(-w * .9, 0); x.quadraticCurveTo(-w * .45, h * .12, -w * .4, h); x.lineTo(w * .4, h); x.quadraticCurveTo(w * .45, h * .12, w * .9, 0); x.fill();
    x.strokeStyle = col; x.lineWidth = w * .4;
    for (const [y, x2, y2] of branches) { x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(x2 * .4, y2 * .8 + y * .2, x2, y2); x.stroke(); }
  }

  // ------------------------------------------------------------------ scenery, painted once for each stretch of the lane
  function zoneSprites(Z) {
    const S = {};
    S.oak = [0, 1].map((v) => sprite(4.6, 5.8, (x) => {
      x.fillStyle = 'rgba(30,40,20,.22)'; ell(x, 0, .05, 1.6, .22); x.fill();
      trunk(x, Z.trunk, .42, 2.6, [[1.4, -.9, 2.4], [1.6, .9, 2.6]]);
      leaves(x, [[-1.15, 2.9, .95], [1.2, 3, .9], [-.5, 3.9, 1.1], [.65, 4.1, 1.05], [0, 2.9, 1]].map(([a, b, r]) => [v ? -a : a, b + (v ? .12 : 0), r]), Z.trees, 5 + v * 9);
    }));
    S.poplar = sprite(2, 7, (x) => {
      x.fillStyle = 'rgba(30,40,20,.2)'; ell(x, 0, .05, .8, .16); x.fill();
      trunk(x, Z.trunk, .26, 2.2);
      leaves(x, [[0, 2.2, .75], [0, 3.3, .85], [0, 4.5, .8], [0, 5.6, .62], [0, 6.4, .4]], Z.trees, 31);
    });
    S.bush = sprite(2.4, 1.5, (x) => leaves(x, [[-.6, .55, .55], [.5, .5, .6], [0, .85, .6]], Z.trees, 47));
    S.flowers = [0, 1, 2].map((v) => sprite(.8, .45, (x) => {
      x.strokeStyle = Z.trees[2]; x.lineWidth = .04;
      for (let i = 0; i < 9; i++) { const a = -.35 + i / 8 * .7, l = .22 + hash(v, i) * .15; x.beginPath(); x.moveTo(a * .5, 0); x.quadraticCurveTo(a * .6, l * .5, a * 1.05, l); x.stroke(); }
      for (let i = 0; i < 4; i++) { const fx = (hash(v, i + 20) - .5) * .6, fy = .22 + hash(v, i + 30) * .16; dot(x, fx, fy, .065, Z.flowers[(i + v) % 3]); dot(x, fx, fy, .025, '#ffd84a'); }
    }));
    // tufts of long grass along the verge, in the hedge's greens
    S.tuft = [0, 1, 2].map((v) => sprite(.6, .4, (x) => {
      x.lineWidth = .045;
      for (let i = 0; i < 9; i++) { const a = -.4 + i / 8 * .8, l = .16 + hash(v + 3, i) * .22; x.strokeStyle = i & 1 ? Z.hedgeTop : Z.trees[2]; x.beginPath(); x.moveTo(a * .35, 0); x.quadraticCurveTo(a * .5, l * .55, a * 1.1, l); x.stroke(); }
    }));
    S.cottage = sprite(5.4, 5, (x) => {
      x.lineWidth = .07; x.strokeStyle = 'rgba(51,33,31,.65)';
      x.fillStyle = 'rgba(30,40,20,.22)'; ell(x, 0, .05, 2.8, .3); x.fill();
      x.fillStyle = '#8a5a45'; x.fillRect(1, 3.1, .5, 1.3); x.fillStyle = '#6f4535'; x.fillRect(.95, 4.3, .6, .18);
      x.fillStyle = Z.wall; x.fillRect(-2.2, 0, 4.4, 2.5); x.strokeRect(-2.2, 0, 4.4, 2.5);
      x.fillStyle = 'rgba(80,50,30,.1)'; x.fillRect(-2.2, 0, 4.4, .35);
      poly(x, [[-2.65, 2.35], [2.65, 2.35], [1.75, 4.15], [-1.75, 4.15]], Z.roof); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.15)'; x.lineWidth = .05;
      for (let r = 2.75; r < 4.1; r += .42) { const k = (r - 2.35) / 1.8, hw = lerp(2.65, 1.75, k); x.beginPath(); x.moveTo(-hw, r); x.lineTo(hw, r); x.stroke(); }
      x.strokeStyle = 'rgba(51,33,31,.65)'; x.lineWidth = .07;
      x.fillStyle = '#6b4330'; rrect(x, -.42, 0, .84, 1.55, [0, 0, .42, .42]); x.fill(); x.stroke(); dot(x, .22, .78, .05, '#ffc93c');
      for (const wx of [-1.4, 1.4]) {
        x.fillStyle = Z.glass; x.fillRect(wx - .38, 1, .76, .76); x.strokeRect(wx - .38, 1, .76, .76);
        x.strokeStyle = Z.wall; x.lineWidth = .07; x.beginPath(); x.moveTo(wx, 1); x.lineTo(wx, 1.76); x.moveTo(wx - .38, 1.38); x.lineTo(wx + .38, 1.38); x.stroke();
        x.strokeStyle = 'rgba(51,33,31,.65)';
        x.fillStyle = '#7a5a3a'; x.fillRect(wx - .48, .92, .96, .1);
        leaves(x, [[wx - .25, .55, .32], [wx + .25, .5, .3]], Z.trees, 9 + wx);
      }
    });
    S.stack = sprite(2.8, 2.3, (x) => {
      x.fillStyle = 'rgba(30,40,20,.2)'; ell(x, 0, .05, 1.4, .2); x.fill();
      x.fillStyle = '#d9a845'; x.beginPath(); x.moveTo(-1.3, 0); x.bezierCurveTo(-1.3, 1.6, -.6, 2.2, 0, 2.2); x.bezierCurveTo(.6, 2.2, 1.3, 1.6, 1.3, 0); x.fill();
      x.fillStyle = '#efc766'; x.beginPath(); x.moveTo(-.9, .2); x.bezierCurveTo(-.9, 1.5, -.3, 2, .2, 2.05); x.bezierCurveTo(-.2, 1.5, -.3, .8, -.1, .2); x.fill();
      x.strokeStyle = '#b8862e'; x.lineWidth = .04;
      for (let i = 0; i < 14; i++) { const a = -1.1 + hash(i, 3) * 2.2, y = .2 + hash(i, 5) * 1.6; x.beginPath(); x.moveTo(a, y); x.lineTo(a + .18, y - .1); x.stroke(); }
    });
    S.mill = sprite(3, 7.4, (x) => {
      x.lineWidth = .08; x.strokeStyle = 'rgba(51,33,31,.6)';
      poly(x, [[-1.35, 0], [1.35, 0], [.85, 6.3], [-.85, 6.3]], Z.wall); x.stroke();
      x.fillStyle = 'rgba(80,50,30,.12)'; poly(x, [[.2, 0], [1.35, 0], [.85, 6.3], [.3, 6.3]]); x.fill();
      x.fillStyle = Z.roof; x.beginPath(); x.moveTo(-1.05, 6.2); x.quadraticCurveTo(0, 7.9, 1.05, 6.2); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = '#6b4330'; rrect(x, -.35, 0, .7, 1.2, [0, 0, .35, .35]); x.fill();
      x.fillStyle = Z.glass; x.fillRect(-.22, 3.4, .44, .55); x.fillRect(-.2, 4.9, .4, .5);
    });
    S.lantern = sprite(1.1, 2.6, (x) => {
      x.fillStyle = '#5a3e2c'; x.fillRect(-.08, 0, .16, 2.45); x.fillRect(-.08, 2.3, .62, .1);
      x.strokeStyle = '#33211f'; x.lineWidth = .03; x.beginPath(); x.moveTo(.42, 2.3); x.lineTo(.42, 2.18); x.stroke();
      x.fillStyle = '#33211f'; poly(x, [[.28, 2.18], [.56, 2.18], [.5, 2.08], [.34, 2.08]]); x.fill();
      x.fillStyle = Z.night ? '#ffd25a' : '#f3e6c4'; x.fillRect(.32, 1.82, .2, .26);
      x.strokeStyle = '#33211f'; x.lineWidth = .04; x.strokeRect(.32, 1.82, .2, .26); x.fillStyle = '#33211f'; x.fillRect(.3, 1.78, .24, .05);
    });
    return S;
  }

  // ------------------------------------------------------------------ obstacle faces, painted once
  const OB = {};
  function obstacleSprites() {
    OB.bale = sprite(1.56, .95, (x) => {
      const gr = x.createLinearGradient(0, 0, 0, .95); gr.addColorStop(0, '#d69c3d'); gr.addColorStop(1, '#f3cd6c'); x.fillStyle = gr; x.fillRect(-.78, 0, 1.56, .95);
      x.strokeStyle = 'rgba(160,100,30,.55)'; x.lineWidth = .025;
      for (let i = 0; i < 46; i++) { const a = -.74 + hash(i, 1) * 1.48, y = .05 + hash(i, 2) * .85, l = .08 + hash(i, 3) * .12; x.beginPath(); x.moveTo(a, y); x.lineTo(a + l, y + (hash(i, 4) - .5) * .06); x.stroke(); }
      x.fillStyle = '#7a4a2a'; x.fillRect(-.42, 0, .06, .95); x.fillRect(.36, 0, .06, .95);
      x.fillStyle = 'rgba(255,255,255,.22)'; x.fillRect(-.4, .3, .04, .65); x.fillRect(.38, .3, .04, .65);
      shade(x, -.78, 1.56, .95);
      x.strokeStyle = INK; x.lineWidth = .045; x.strokeRect(-.78, 0, 1.56, .95);
    }, 0);
    OB.hurdle = sprite(1.7, 1.05, (x) => {
      x.fillStyle = '#7a4f30'; x.fillRect(-.82, 0, .12, 1.05); x.fillRect(.7, 0, .12, 1.05);
      x.strokeStyle = INK; x.lineWidth = .04; x.strokeRect(-.82, 0, .12, 1.05); x.strokeRect(.7, 0, .12, 1.05);
      for (const [y, h] of [[.48, .2], [.78, .24]]) {
        x.save(); x.beginPath(); x.rect(-.85, y, 1.7, h); x.clip();
        x.fillStyle = '#fff6e6'; x.fillRect(-.85, y, 1.7, h); x.fillStyle = '#e8452e';
        for (let i = -6; i < 6; i++) { x.beginPath(); x.moveTo(i * .28, y); x.lineTo(i * .28 + .14, y); x.lineTo(i * .28 + .14 + h, y + h); x.lineTo(i * .28 + h, y + h); x.fill(); }
        x.restore(); x.strokeRect(-.85, y, 1.7, h);
      }
    }, 0);
    OB.plank = sprite(1.9, .5, (x) => {
      x.save(); x.beginPath(); x.rect(-.95, 0, 1.9, .5); x.clip();
      x.fillStyle = '#ffc93c'; x.fillRect(-.95, 0, 1.9, .5); x.fillStyle = '#33211f';
      for (let i = -6; i < 6; i++) { x.beginPath(); x.moveTo(i * .36, 0); x.lineTo(i * .36 + .18, 0); x.lineTo(i * .36 + .68, .5); x.lineTo(i * .36 + .5, .5); x.fill(); }
      x.restore(); x.strokeStyle = INK; x.lineWidth = .05; x.strokeRect(-.95, 0, 1.9, .5);
    }, 0);
    OB.bunting = sprite(1.9, .3, (x) => {
      const cols = ['#e8452e', '#ffc93c', '#4aa3e0', '#7cc04a', '#ff8fb1'];
      x.strokeStyle = '#33211f'; x.lineWidth = .025; x.beginPath(); x.moveTo(-.95, .3); x.quadraticCurveTo(0, .2, .95, .3); x.stroke();
      for (let i = 0; i < 7; i++) { const a = -.82 + i * .27, y = .3 - .1 * (1 - ((a / .95) ** 2)); poly(x, [[a - .1, y], [a + .1, y], [a, y - .24]], cols[i % 5]); x.stroke(); }
    }, 0);
    OB.cart = sprite(1.72, 1.1, (x) => {
      x.fillStyle = '#a8643a'; x.fillRect(-.86, 0, 1.72, 1.1);
      // the grain of the planks, then the gaps between them
      x.strokeStyle = 'rgba(60,30,15,.22)'; x.lineWidth = .02;
      for (let i = 0; i < 28; i++) { const a = -.8 + hash(i, 11) * 1.5, y = .03 + hash(i, 12) * 1.02, l = .12 + hash(i, 13) * .3; x.beginPath(); x.moveTo(a, y); x.lineTo(a + l, y + (hash(i, 14) - .5) * .02); x.stroke(); }
      x.strokeStyle = 'rgba(60,30,15,.55)'; x.lineWidth = .035;
      for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(-.86, i * .275); x.lineTo(.86, i * .275); x.stroke(); }
      x.fillStyle = 'rgba(255,230,200,.16)'; for (let i = 0; i < 4; i++) x.fillRect(-.86, i * .275 + .22, 1.72, .04);
      shade(x, -.86, 1.72, 1.1);
      x.fillStyle = '#7a4527'; x.fillRect(-.86, 0, .14, 1.1); x.fillRect(.72, 0, .14, 1.1); x.fillRect(-.86, .98, 1.72, .12);
      x.fillStyle = '#ffd84a'; for (const a of [-.62, .62]) { dot(x, a, .78, .09); x.strokeStyle = INK; x.lineWidth = .03; x.stroke(); }
      x.fillStyle = '#e8452e'; for (const a of [-.62, .62]) { dot(x, a, .3, .07); }
      x.strokeStyle = INK; x.lineWidth = .045; x.strokeRect(-.86, 0, 1.72, 1.1);
    }, 0);
    OB.hay = sprite(1.6, .7, (x) => {
      x.fillStyle = '#e8bd55'; x.beginPath(); x.moveTo(-.8, 0); x.lineTo(-.8, .35); x.quadraticCurveTo(-.6, .72, 0, .7); x.quadraticCurveTo(.6, .72, .8, .35); x.lineTo(.8, 0); x.fill();
      x.strokeStyle = 'rgba(160,100,30,.6)'; x.lineWidth = .025;
      for (let i = 0; i < 30; i++) { const a = -.72 + hash(i, 7) * 1.44, y = .05 + hash(i, 8) * .55; x.beginPath(); x.moveTo(a, y); x.lineTo(a + .1, y + .05); x.stroke(); }
      x.fillStyle = 'rgba(255,255,220,.28)'; for (let i = 0; i < 12; i++) { const a = -.6 + hash(i, 9) * 1.2; x.fillRect(a, .42 + hash(i, 10) * .2, .09, .025); }
      shade(x, -.8, 1.6, .25);
      x.strokeStyle = INK; x.lineWidth = .04; x.beginPath(); x.moveTo(-.8, 0); x.lineTo(-.8, .35); x.quadraticCurveTo(-.6, .72, 0, .7); x.quadraticCurveTo(.6, .72, .8, .35); x.lineTo(.8, 0); x.stroke();
    }, .06);
    coinSheet();
    // soft blobs: the ground shadow under things, and a pale one for sun-bleached patches of lane
    for (const [k, c] of [['sh', '40,25,20'], ['lt', '255,250,230']]) {
      const c2 = document.createElement('canvas'); c2.width = 128; c2.height = 64; const x = c2.getContext('2d');
      const gr = x.createRadialGradient(64, 32, 0, 64, 32, 32); gr.addColorStop(0, `rgba(${c},1)`); gr.addColorStop(.45, `rgba(${c},.8)`); gr.addColorStop(1, `rgba(${c},0)`);
      x.setTransform(2, 0, 0, 1, -64, 0); x.fillStyle = gr; x.fillRect(0, 0, 128, 64); OB[k] = c2;
    }
    // the "+1" that floats off a taken coin
    OB.lbl = [1, 2].map((n) => { const c2 = document.createElement('canvas'); c2.width = 96; c2.height = 64; const x = c2.getContext('2d');
      x.font = '400 60px "Lilita One",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 12; x.strokeStyle = INK; x.strokeText('+' + n, 48, 36); x.fillStyle = '#fff6b0'; x.fillText('+' + n, 48, 36); return c2; });
    // the pickups are painted y down, in pixels, the same as their icons in the display
    const pickup = (paint) => sprite(.8, .8, (x) => { x.translate(0, .4); x.scale(1 / PX, -1 / PX); paint(x, 0, 0, .36 * PX); }, .04);
    OB.magnet = pickup(paintMagnet); OB.shield = pickup(paintShield); OB.boots = pickup(paintBoots); OB.double = pickup(paintDouble);
    OB.goose = sprite(1.05, .95, (x) => {
      x.strokeStyle = '#f08a24'; x.lineWidth = .05; x.beginPath(); x.moveTo(-.02, .26); x.lineTo(-.06, .02); x.moveTo(.12, .26); x.lineTo(.16, .02); x.stroke();
      x.fillStyle = '#f08a24'; ell(x, -.04, .02, .08, .03); x.fill(); ell(x, .18, .02, .08, .03); x.fill();
      x.strokeStyle = INK; x.lineWidth = .035;
      poly(x, [[-.5, .56], [-.3, .42], [-.34, .62]], '#fbfbf6'); x.stroke();
      x.fillStyle = '#fbfbf6'; ell(x, -.04, .42, .36, .2, -.12); x.fill(); x.stroke();
      x.fillStyle = '#dfe3e6'; ell(x, -.1, .46, .2, .09, -.2); x.fill();
      x.lineWidth = .16; x.beginPath(); x.moveTo(.2, .5); x.quadraticCurveTo(.3, .65, .3, .82); x.stroke();
      x.strokeStyle = '#fbfbf6'; x.lineWidth = .1; x.stroke();
      x.strokeStyle = INK; x.lineWidth = .035; x.fillStyle = '#fbfbf6'; dot(x, .32, .84, .085); x.stroke();
      poly(x, [[.38, .88], [.53, .83], [.38, .79]], '#f08a24'); x.stroke();
      dot(x, .33, .87, .018, INK);
    }, .05);
    OB.tractor = sprite(1.2, 1, (x) => {
      x.fillStyle = '#d93a2a'; rrect(x, -.6, 0, 1.2, 1, .12); x.fill();
      x.fillStyle = '#2a2224'; x.fillRect(-.32, .12, .64, .6);
      x.strokeStyle = '#6a5a5a'; x.lineWidth = .04; for (let y = .2; y < .72; y += .1) { x.beginPath(); x.moveTo(-.3, y); x.lineTo(.3, y); x.stroke(); }
      for (const a of [-.46, .46]) { dot(x, a, .8, .1, '#fff3b0'); x.strokeStyle = INK; x.lineWidth = .035; x.stroke(); }
      x.fillStyle = '#9a2418'; x.fillRect(-.6, 0, 1.2, .1);
      x.strokeStyle = INK; x.lineWidth = .045; rrect(x, -.6, 0, 1.2, 1, .12); x.stroke();
    }, 0);
  }
  function paintBoots(x, cx, cy, r) {
    x.save(); x.translate(cx, cy); x.lineJoin = x.lineCap = 'round';
    const zig = () => { x.beginPath(); for (let i = 0; i <= 5; i++) x.lineTo(i & 1 ? r * .3 : -r * .3, r * .22 + i * r * .13); x.stroke(); };
    x.strokeStyle = INK; x.lineWidth = r * .22; zig(); x.strokeStyle = '#d6dde0'; x.lineWidth = r * .11; zig();
    x.fillStyle = '#5cb03c'; x.beginPath(); x.moveTo(-r * .5, -r * .8); x.lineTo(r * .08, -r * .8); x.lineTo(r * .08, -r * .18); x.quadraticCurveTo(r * .72, -r * .12, r * .74, r * .12); x.lineTo(r * .74, r * .26); x.lineTo(-r * .5, r * .26); x.closePath();
    x.fill(); x.strokeStyle = INK; x.lineWidth = r * .1; x.stroke();
    x.fillStyle = '#3f8a2a'; x.fillRect(-r * .45, r * .1, r * 1.15, r * .12); x.fillStyle = '#fff'; x.fillRect(-r * .5, -r * .64, r * .58, r * .12);
    x.restore();
  }
  function paintDouble(x, cx, cy, r) {
    paintCoin(x, cx - r * .12, cy - r * .1, r * .84);
    x.save(); x.font = `400 ${r * .95}px "Lilita One",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = r * .24; x.strokeStyle = INK; x.strokeText('x2', cx + r * .42, cy + r * .5); x.fillStyle = '#fff'; x.fillText('x2', cx + r * .42, cy + r * .5);
    x.restore();
  }
  /** Ground shade along the foot of a painted face, and a touch of light along its top. l, w: left and width; h: height. */
  function shade(x, l, w, h) {
    x.fillStyle = 'rgba(70,35,10,.1)'; x.fillRect(l, 0, w, h * .16); x.fillStyle = 'rgba(70,35,10,.08)'; x.fillRect(l, 0, w, h * .07);
    x.fillStyle = 'rgba(255,255,230,.14)'; x.fillRect(l, h * .9, w, h * .1);
  }
  /** Which way is up in this context: 1 when y runs up (the world's sprites), -1 when it runs down (icons). */
  const upOf = (x) => x.getTransform().d < 0 ? 1 : -1;
  /** The coin: gold with a star stamp, a sliver of its edge showing below. Drawn in whatever units the context uses, y up or down alike. */
  function paintCoin(x, cx, cy, r) {
    x.save(); x.translate(cx, cy); const dn = -upOf(x) * r * .1;
    dot(x, 0, 0, r, INK); dot(x, 0, dn, r, INK); dot(x, 0, dn, r * .84, '#b9720e');
    coinFace(x, r * .84, -.6);
    x.restore();
  }
  /** The gold face of a coin, radius r, with its ring, star stamp and shine. hl: where the shine sits round the rim, -1 (left) to 1 (right). */
  function coinFace(x, r, hl) {
    const up = upOf(x);
    const gr = x.createRadialGradient(-r * .3, r * .3 * up, r * .1, 0, 0, r); gr.addColorStop(0, '#fff3a8'); gr.addColorStop(.55, '#ffc93c'); gr.addColorStop(1, '#e0901a');
    dot(x, 0, 0, r, gr);
    x.strokeStyle = '#d98a14'; x.lineWidth = r * .09; x.beginPath(); x.arc(0, 0, r * .7, 0, TAU); x.stroke();
    x.beginPath(); for (let i = 0; i < 10; i++) { const a = up * PI / 2 + i * PI / 5, rr = i & 1 ? r * .19 : r * .45; x[i ? 'lineTo' : 'moveTo'](cos(a) * rr, sin(a) * rr); } x.closePath();
    x.fillStyle = '#fff0a0'; x.fill(); x.lineWidth = r * .07; x.stroke();
    const ph = up * (PI / 2 - hl * .95);
    x.fillStyle = 'rgba(255,255,255,.6)'; ell(x, cos(ph) * r * .64, sin(ph) * r * .64, r * .26, r * .09, ph + PI / 2); x.fill();
  }
  // ------------------------------------------------------------------ the coin in the round
  const COIN_R = .31, COIN_TH = .075, NCF = 16; // radius and thickness in metres, and how many steps of a half turn are kept
  let COINS = null; // the spin sheet: frame i is the coin turned i / NCF of a half turn, fw pixels square, m metres across
  function coinSheet() {
    const K = 160, fw = ceil((COIN_R * 2 + COIN_TH + .12) * K), c = document.createElement('canvas'); c.width = fw * NCF; c.height = fw;
    const x = c.getContext('2d'); x.lineJoin = x.lineCap = 'round';
    for (let i = 0; i < NCF; i++) { x.setTransform(K, 0, 0, -K, (i + .5) * fw, fw / 2); coinTurn(x, COIN_R, COIN_TH, i / NCF * PI); }
    COINS = { c, fw, m: fw / K };
  }
  /** The outline of a coin seen part way round: the near face at x = d, the far face at -d and the edge between them, as one shape. */
  function hull(x, d, rx, ry) { d = abs(d); x.beginPath(); x.ellipse(-d, 0, rx, ry, 0, 0, TAU); x.ellipse(d, 0, rx, ry, 0, 0, TAU); x.rect(-d, -ry, d * 2, ry * 2); x.fill(); }
  /** A coin turned by a about its upright axis. The face narrows as it turns, the edge shows as a band beside it and the shine slides round. */
  function coinTurn(x, r, th, a) {
    const c = cos(a), k = max(abs(c), .05), d = th / 2 * sin(a) * (c < 0 ? -1 : 1), rx = r * k; // d: where the near face sits, left or right of the middle
    x.fillStyle = INK; hull(x, d, rx + .035, r + .035);
    x.fillStyle = '#b9720e'; hull(x, d, rx, r);
    x.fillStyle = '#dd9a2c'; hull(x, d, rx * .8, r * .42);
    x.save(); x.beginPath(); x.ellipse(d, 0, rx, r, 0, 0, TAU); x.clip();
    x.translate(d, 0); x.scale(k, 1); coinFace(x, r, -sin(a) * (c < 0 ? -1 : 1));
    x.fillStyle = `rgba(120,60,0,${(1 - k) * .35})`; x.fillRect(-r, -r, r * 2, r * 2);
    x.restore();
    x.strokeStyle = INK; x.lineWidth = .028; x.beginPath(); x.ellipse(d, 0, rx, r, 0, 0, TAU); x.stroke();
  }
  function paintMagnet(x, cx, cy, r) {
    x.save(); x.translate(cx, cy); x.lineCap = 'butt';
    x.strokeStyle = INK; x.lineWidth = r * .62; x.beginPath(); x.arc(0, -r * .05, r * .55, PI * .05, PI * .95, false); x.stroke();
    x.strokeStyle = '#e8452e'; x.lineWidth = r * .42; x.beginPath(); x.arc(0, -r * .05, r * .55, PI * .05, PI * .95, false); x.stroke();
    x.lineWidth = r * .05;
    for (const s of [-1, 1]) { x.fillStyle = '#e9eef0'; x.fillRect(s * r * .55 - r * .22, -r * .05, r * .44, -r * .45); x.strokeStyle = INK; x.strokeRect(s * r * .55 - r * .22, -r * .05, r * .44, -r * .45); }
    x.restore();
  }
  function paintShield(x, cx, cy, r) {
    x.save(); x.translate(cx, cy);
    dot(x, 0, 0, r, INK);
    const gr = x.createRadialGradient(-r * .3, r * .3, r * .1, 0, 0, r); gr.addColorStop(0, '#e6f6ff'); gr.addColorStop(.6, '#6cc0f0'); gr.addColorStop(1, '#2f7fc4');
    dot(x, 0, 0, r * .84, gr);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, r * .5); x.lineTo(r * .4, r * .32); x.lineTo(r * .34, -r * .1); x.quadraticCurveTo(r * .2, -r * .42, 0, -r * .55); x.quadraticCurveTo(-r * .2, -r * .42, -r * .34, -r * .1); x.lineTo(-r * .4, r * .32); x.closePath(); x.fill();
    x.strokeStyle = INK; x.lineWidth = r * .07; x.stroke();
    x.restore();
  }

  // ------------------------------------------------------------------ obstacles
  // hw: half width, h: height, d: depth. jump: clear it by jumping, slide: clear it by rolling under, wall: switch lanes.
  const KIND = {
    bale: { hw: .78, h: .95, d: 1.25, jump: true, stand: true },
    hurdle: { hw: .85, h: 1.05, d: .22, jump: true, stand: true },
    bar: { hw: .95, h: 1.55, d: .3, slide: true },
    cart: { hw: .86, h: 2.15, d: 3.9, wall: true, stand: true },
    roll: { hw: .82, h: 1.64, d: 1.64, wall: true },
    ramp: { hw: .86, h: 2.15, d: 3.4, ramp: true },
    goose: { hw: .42, h: .7, d: .6, jump: true },
    tractor: { hw: .95, h: 2.45, d: 3.2, wall: true },
  };
  const CAUSE = {
    bale: ['Face-first into a hay bale', 'Jump the bales!'], hurdle: ['Clipped the hurdle', 'Hurdles want a jump'], bar: ['Should have rolled', 'Roll under the bunting'],
    cart: ['Met the hay cart', 'Carts only move aside for no one'], roll: ['Flattened by a runaway bale', 'Rolling bales come at you: dodge them'], side: ['Barged a cart twice', 'Bump twice and down you go'],
    goose: ['Tripped over a goose', 'Geese wander: jump them'], tractor: ['Ran into a tractor', 'Tractors drive at you: step aside'],
  };

  // ------------------------------------------------------------------ state
  let state = 'title', last = 0, t = 0, dist = 0, speed = 7, runT = 0, startDist = 0, hillX = 0;
  let lane = 0, prevLane = 0, px = 0, py = 0, vy = 0, slideT = 0, jumpBuf = 0, slideQ = false, ph = 0, stumbleT = 0, lean = 0;
  let bootsT = 0, doubleT = 0, magMax = 8, bootMax = 8, dblMax = 10, camLift = 0, mult = 1, checkT = 0, R = {};
  let coins = 0, score = 0, nearN = 0, bonus = 0, magnetT = 0, shieldOn = false, deadT = 0, cause = 'bale', zoneIdx = 0, photoDone = false;
  let obs = [], items = [], scen = [], parts = [], flies = [], lines = [];
  let nextRow = 0, nextScen = 0, nextPower = 0, calm = 0, reserved = null, coinStreak = 0, lastCoinT = 0, lastNearT = 0;
  let ZS = []; // scenery sprites, one set per zone
  let zoneA = 0, zoneB = 0, zoneT = 0;
  // ?skip=1400 starts each run that far down the lane, to look at the later stretches
  const SKIP = clamp(+new URLSearchParams(location.search).get('skip') || 0, 0, 5000);
  const runDist = () => max(0, dist - startDist);

  // ------------------------------------------------------------------ sound (sound.js)
  const sfx = Snd.fx;
  let musicStarted = false;
  /** Sound can only start after the player touches the page: the first touch also starts the tune. */
  function audio() {
    Snd.init();
    if (!musicStarted) { musicStarted = true; Snd.music(state === 'play' ? 'play' : 'title', zoneA); }
  }

  // ------------------------------------------------------------------ the runners
  // All four share one body; they differ in colours, ears, tail and, for the hedgehog, spines. Drawn in metres with y up.
  const STYLES = {
    hare: { fur: '#c98f5b', fur2: '#a86d40', light: '#d9a26c', pad: '#f3dcc0', foot: '#a86d40', tail: 'puff', ear: 'long', tip: '#6b4130' },
    fox: { fur: '#e8792e', fur2: '#b8541a', light: '#f5a05a', pad: '#5a3428', foot: '#3a2520', tail: 'brush', ear: 'point', tip: '#3a2520' },
    badger: { fur: '#8d9299', fur2: '#5f646b', light: '#b5b9be', pad: '#4a4448', foot: '#3a3438', tail: 'stub', ear: 'round', tip: '#3a3438', head: 'badger' },
    hedgehog: { fur: '#a07858', fur2: '#7a5a40', light: '#c49a74', pad: '#e9c9a6', foot: '#c49a74', tail: 'none', ear: 'round', tip: '#5a4030', spikes: '#5c4632' },
  };
  /** The scarf: one colour, or hard stripes across it. */
  function scarfPaint(c, cols) {
    if (cols.length === 1) return cols[0];
    const n = cols.length === 2 ? 8 : cols.length, gr = c.createLinearGradient(-.3, .75, .5, 1.05);
    for (let i = 0; i < n; i++) { const col = cols[i % cols.length]; gr.addColorStop(i / n, col); gr.addColorStop(min(1, (i + 1) / n - .001), col); }
    return gr;
  }
  /** Spines around the top of an ellipse, from angle a0 to a1. */
  function spines(c, cx, cy, rx, ry, col, n, a0 = -.35, a1 = PI + .35) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < n; i++) {
      const a = lerp(a0, a1, i / (n - 1)), w = (a1 - a0) / n * .7;
      c.moveTo(cx + cos(a - w) * rx * .92, cy + sin(a - w) * ry * .92); c.lineTo(cx + cos(a) * rx * 1.32, cy + sin(a) * ry * 1.32); c.lineTo(cx + cos(a + w) * rx * .92, cy + sin(a + w) * ry * .92);
    }
    c.fill(); c.lineWidth = .03; c.stroke(); c.lineWidth = .05;
  }
  function quills(c, cx, cy, col, r = .26) {
    c.strokeStyle = col; c.lineWidth = .03;
    for (let i = 0; i < 16; i++) { const a = hash(i, 4) * TAU, d = sqrt(hash(i, 5)) * r, x = cx + cos(a) * d, y = cy + sin(a) * d * 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + .03, y - .08); c.stroke(); }
    c.strokeStyle = INK; c.lineWidth = .05;
  }
  /** o: style, scarf (colours), ph (stride), air, roll, spin, lean, shield, dizzy, boots, tt (time) */
  function drawRunner(c, sx, sy, s, o) {
    const S = STYLES[o.style] || STYLES.hare;
    c.save(); c.translate(sx, sy); c.scale(s, -s); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = .05;
    if (o.lean) c.rotate(o.lean);
    if (o.boots) c.translate(0, .14);
    if (o.roll > 0) drawBall(c, S, o); else drawBody(c, S, o);
    if (o.shield) {
      const k = 1 + sin(o.tt * 6) * .03;
      c.fillStyle = 'rgba(140,210,255,.2)'; ell(c, 0, .72, .92 * k, .95 * k); c.fill();
      c.strokeStyle = 'rgba(220,245,255,.9)'; c.lineWidth = .05; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .06; c.beginPath(); c.arc(0, .72, .74 * k, 1.9, 2.6); c.stroke();
    }
    c.restore();
  }
  function spring(c, x, y) {
    c.save(); c.lineWidth = .06; c.strokeStyle = INK;
    const zig = () => { c.beginPath(); for (let i = 0; i <= 4; i++) c.lineTo(x + (i & 1 ? .08 : -.08), y - i * .035); c.stroke(); };
    zig(); c.lineWidth = .03; c.strokeStyle = '#d6dde0'; zig(); c.restore();
  }
  function drawBody(c, S, o) {
    const fl = sin(o.ph), air = o.air, b = air ? .04 : abs(fl) * .07, tt = o.tt;
    const foot = (x, lift) => {
      const k = max(.45, 1 - lift * 1.5);
      if (o.boots) spring(c, x, lift + .02);
      c.fillStyle = o.boots ? '#5cb03c' : S.foot; ell(c, x, lift + .11, .13, .14 * k); c.fill(); c.stroke();
      c.fillStyle = o.boots ? '#3f8a2a' : S.pad; ell(c, x, lift + .08, .075, .07 * k); c.fill();
    };
    if (air) { foot(-.16, .02); foot(.16, .06); } else { foot(-.17, max(0, fl) * .22); foot(.17, max(0, -fl) * .22); }
    // body
    if (S.spikes) spines(c, 0, .6 + b, .33, .4, S.spikes, 22);
    const gr = c.createLinearGradient(-.33, 0, .33, 0); gr.addColorStop(0, S.fur2); gr.addColorStop(.45, S.fur); gr.addColorStop(1, S.light);
    c.fillStyle = gr; ell(c, 0, .6 + b, .33, .4); c.fill(); c.stroke();
    if (S.spikes) quills(c, 0, .64 + b, S.spikes);
    // arms swing opposite the feet
    for (const sd of [-1, 1]) {
      const sw = air ? .22 : fl * sd * .08;
      c.fillStyle = S.fur; ell(c, sd * .31, .72 + b + sw, .08, .15, sd * (air ? -.5 : .2)); c.fill(); c.stroke();
    }
    // the tail
    if (S.tail === 'puff') { c.fillStyle = '#fffaf0'; dot(c, 0, .35 + b, .12); c.stroke(); }
    else if (S.tail === 'stub') { c.fillStyle = S.fur2; dot(c, 0, .36 + b, .08); c.stroke(); }
    else if (S.tail === 'brush') {
      c.save(); c.translate(0, .42 + b); c.rotate(sin(tt * 7) * .18);
      c.fillStyle = S.fur; c.beginPath(); c.moveTo(-.08, .02); c.quadraticCurveTo(-.24, -.3, -.02, -.58); c.quadraticCurveTo(.24, -.3, .08, .02); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#fffaf0'; c.beginPath(); c.moveTo(-.1, -.42); c.quadraticCurveTo(-.08, -.55, -.02, -.58); c.quadraticCurveTo(.1, -.52, .11, -.4); c.quadraticCurveTo(0, -.46, -.1, -.42); c.fill();
      c.restore();
    }
    // ears go behind the head
    const ew = air ? .05 : sin(o.ph + 1) * .07;
    for (const sd of [-1, 1]) {
      if (S.ear === 'long') {
        c.save(); c.translate(sd * .1, 1.22 + b); c.rotate(-sd * (.16 + ew * sd + (air ? .12 : 0)));
        c.fillStyle = S.fur; ell(c, 0, .25, .085, .28); c.fill(); c.stroke();
        c.fillStyle = S.tip; ell(c, 0, .45, .055, .07); c.fill(); c.restore();
      } else if (S.ear === 'point') {
        c.save(); c.translate(sd * .15, 1.2 + b); c.rotate(-sd * (.28 + ew * .5));
        poly(c, [[-.1, 0], [.1, 0], [0, .3]], S.fur); c.stroke(); poly(c, [[-.045, .18], [.045, .18], [0, .3]], S.tip); c.restore();
      } else { c.fillStyle = S.fur2; dot(c, sd * .2, 1.25 + b, .075); c.stroke(); }
    }
    // the head
    if (S.spikes) spines(c, 0, 1.07 + b, .27, .245, S.spikes, 14, -.1, PI + .1);
    c.fillStyle = S.fur; ell(c, 0, 1.07 + b, .27, .245); c.fill(); c.stroke();
    if (S.head === 'badger') {
      c.save(); ell(c, 0, 1.07 + b, .27, .245); c.clip();
      c.fillStyle = '#2a2628'; ell(c, -.15, 1.12 + b, .1, .24, .2); c.fill(); ell(c, .15, 1.12 + b, .1, .24, -.2); c.fill();
      c.fillStyle = '#f4f1ea'; ell(c, 0, 1.14 + b, .085, .25); c.fill(); c.restore();
      ell(c, 0, 1.07 + b, .27, .245); c.stroke();
    } else if (S.spikes) quills(c, 0, 1.1 + b, S.spikes, .16);
    else { c.fillStyle = S.light; ell(c, .08, 1.12 + b, .1, .07, .3); c.fill(); }
    // the scarf and its two tails
    const wv = sin(tt * 18) * .05;
    c.fillStyle = scarfPaint(c, o.scarf);
    for (const [x0, ex] of [[.05, .3], [.12, .42]]) {
      c.beginPath(); c.moveTo(x0, .93 + b); c.quadraticCurveTo(ex * .7, .82 + b + wv, ex + wv, .7 + b - wv); c.lineTo(ex + .08 + wv, .76 + b - wv); c.quadraticCurveTo(ex * .7 + .1, .9 + b + wv, x0 + .1, .95 + b); c.closePath(); c.fill(); c.stroke();
    }
    ell(c, 0, .93 + b, .25, .075); c.fill(); c.stroke();
    if (o.dizzy) {
      for (let i = 0; i < 3; i++) {
        const a = tt * 4 + i * TAU / 3, x = cos(a) * .35, y = 1.6 + sin(a) * .08;
        c.save(); c.translate(x, y); c.rotate(tt * 3); c.beginPath();
        for (let k = 0; k < 10; k++) { const aa = PI / 2 + k * PI / 5, rr = k & 1 ? .04 : .1; c[k ? 'lineTo' : 'moveTo'](cos(aa) * rr, sin(aa) * rr); }
        c.closePath(); c.fillStyle = '#ffd84a'; c.fill(); c.lineWidth = .025; c.stroke(); c.restore();
      }
    }
  }
  function drawBall(c, S, o) {
    const r = .42;
    if (o.boots) spring(c, 0, .02);
    c.save(); c.translate(0, r); c.rotate(-o.spin);
    if (S.spikes) spines(c, 0, 0, r, r, S.spikes, 20, 0, TAU);
    const gr = c.createRadialGradient(-.12, .12, .05, 0, 0, r); gr.addColorStop(0, S.light); gr.addColorStop(1, S.fur2);
    c.fillStyle = gr; dot(c, 0, 0, r); c.stroke();
    c.strokeStyle = 'rgba(40,25,15,.45)'; c.lineWidth = .06; c.beginPath(); c.arc(0, 0, r * .62, 0, 2.2); c.stroke();
    c.strokeStyle = INK; c.lineWidth = .05;
    if (S.tail === 'puff') { c.fillStyle = '#fffaf0'; dot(c, r * .55, -r * .45, .1); c.stroke(); }
    if (S.tail === 'brush') { c.fillStyle = S.fur; ell(c, 0, -r * .2, r * .9, .14, .4); c.fill(); c.stroke(); c.fillStyle = '#fffaf0'; dot(c, r * .75, -r * .5, .07); }
    c.restore();
    // ears flat along the top, scarf trailing
    for (const sd of [-1, 1]) {
      if (S.ear === 'long') { c.fillStyle = S.fur; ell(c, sd * .12, .82, .07, .2, sd * .5); c.fill(); c.stroke(); }
      else if (S.ear === 'point') { poly(c, [[sd * .06, .74], [sd * .24, .76], [sd * .16, .94]], S.fur); c.stroke(); }
      else { c.fillStyle = S.fur2; dot(c, sd * .18, .8, .06); c.stroke(); }
    }
    const wv = sin(o.tt * 20) * .05;
    c.fillStyle = scarfPaint(c, o.scarf); c.beginPath(); c.moveTo(.1, .7); c.quadraticCurveTo(.35, .7 + wv, .55, .55 - wv); c.lineTo(.56, .64 - wv); c.quadraticCurveTo(.35, .8 + wv, .12, .8); c.closePath(); c.fill(); c.stroke();
  }

  // ------------------------------------------------------------------ painting the world
  function quad(x0, x1, zN, zF, col) {
    proj(x0, 0, zN); const ax = qx, ay = qy; proj(x1, 0, zN); const bx = qx;
    proj(x1, 0, zF); const cx = qx, cy = qy; proj(x0, 0, zF); const dx = qx;
    g.fillStyle = col; g.beginPath(); g.moveTo(ax, ay + .6); g.lineTo(bx, ay + .6); g.lineTo(cx, cy); g.lineTo(dx, cy); g.closePath(); g.fill();
  }
  let skyG = null, skyKey = '', glowG = null, glowKey = '';
  function drawSky() {
    const key = css(P.sky[0]) + css(P.sky[2]) + HZ;
    if (key !== skyKey) { skyKey = key; skyG = g.createLinearGradient(0, 0, 0, HZ + 2); skyG.addColorStop(0, css(P.sky[0])); skyG.addColorStop(.45, css(P.sky[1])); skyG.addColorStop(.8, css(P.sky[2])); skyG.addColorStop(1, css(P.sky[3])); }
    g.fillStyle = skyG; g.fillRect(0, 0, W, HZ + 2);
    // stars come out at dusk
    if (P.night > .05) {
      g.fillStyle = '#fff';
      for (let i = 0; i < Q.stars; i++) {
        const x = hash(i, 1) * W, y = hash(i, 2) * HZ * .7, a = P.night * (.35 + .65 * (.5 + .5 * sin(t * (1 + hash(i, 3) * 2) + i)));
        g.globalAlpha = a; g.fillRect(x, y, 1.6 + hash(i, 4) * 1.4, 1.6 + hash(i, 4) * 1.4);
      }
      g.globalAlpha = 1;
    }
    // the sun, or the moon later on
    const u = min(W, H), sx = W * .72 - hillX * .02 % W, sy = HZ - P.sunY * HZ * .82, sr = u * (P.night > .5 ? .045 : .06);
    const gk = css(P.sun) + sr;
    if (gk !== glowKey) { glowKey = gk; glowG = g.createRadialGradient(0, 0, sr * .5, 0, 0, sr * 5); glowG.addColorStop(0, css(P.sun, .55)); glowG.addColorStop(1, css(P.sun, 0)); }
    if (Q.glow) { g.save(); g.translate(sx, sy); g.fillStyle = glowG; g.fillRect(-sr * 5, -sr * 5, sr * 10, sr * 10); g.restore(); }
    g.fillStyle = css(P.sun); g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
    if (P.night > .02) { g.globalAlpha = P.night; g.fillStyle = css(P.sky[1]); g.beginPath(); g.arc(sx + sr * .45, sy - sr * .25, sr * .85, 0, TAU); g.fill(); g.globalAlpha = 1; }
    // clouds drift and slide round the bends
    for (let i = 0; i < Q.clouds; i++) {
      const cw = u * (.16 + hash(i, 5) * .14), span = W + cw * 2;
      let x = (hash(i, 6) * span + t * (6 + i * 2) + hillX * .25) % span; if (x < 0) x += span; x -= cw;
      const y = HZ * (.12 + hash(i, 7) * .45);
      g.fillStyle = css(mixc(P.cloud, P.sky[1], .08 + P.night * .35));
      for (let k = 0; k < 5; k++) { const cx = x + (k - 2) * cw * .22, r = cw * (.16 + .1 * sin(k * 1.7 + i)); g.beginPath(); g.arc(cx, y - (k === 2 ? r * .4 : 0), r, 0, TAU); g.fill(); }
      g.fillRect(x - cw * .44, y, cw * .88, cw * .14);
    }
    g.globalAlpha = 1;
    // three rows of hills
    hills(P.far, .12, HZ * .2, .004, 1, false);
    hills(P.mid, .3, HZ * .12, .009, 2, true);
    hills(P.near, .55, HZ * .06, .016, 3, false);
  }
  function hills(col, k, amp, freq, seed, trees) {
    const off = hillX * k - camX * F * .02 * k;
    g.fillStyle = css(mixc(col, P.fog, .15)); g.beginPath(); g.moveTo(0, HZ + 1);
    const step = 12;
    const hAt = (x) => { const w = (x + off) * freq * (600 / max(400, W)); return amp * (.55 + .3 * sin(w + seed) + .15 * sin(w * 2.3 + seed * 3) + .1 * sin(w * 5.1 + seed)); };
    for (let x = 0; x <= W + step; x += step) g.lineTo(x, HZ - hAt(x));
    g.lineTo(W, HZ + 1); g.closePath(); g.fill();
    if (trees) {
      g.fillStyle = css(mixc(col, [20, 40, 30], .25));
      for (let x = -((off) % 22 + 22) % 22; x < W; x += 22) {
        const id = floor((x + off) / 22); if (hash(id, seed) < .55) continue;
        const r = 5 + hash(id, 9) * 6; g.beginPath(); g.arc(x, HZ - hAt(x) - r * .5, r, 0, TAU); g.fill();
      }
    }
  }
  function drawGround() {
    // the bands below paint the rest; only the strip between the horizon and the farthest band needs a fill of its own
    proj(0, 0, FAR - 10); g.fillStyle = css(Q.fog ? mixc(P.grassA, P.fog, .9) : P.grassA); g.fillRect(0, HZ, W, qy - HZ + 1);
    const i0 = floor((dist - ZC + .5) / SEG), i1 = floor((dist + FAR) / SEG);
    for (let i = i1; i >= i0; i--) {
      const n = bandN(i); if (i % n) continue;
      let zN = i * SEG - dist; const zF = zN + SEG * n; if (zF < -ZC + .5) continue; zN = max(zN, -ZC + .45);
      const f = fogAt(zN), par = (i / n) & 1;
      proj(0, 0, zN); const yN = qy; proj(0, 0, zF); const yF = qy;
      g.fillStyle = fogc(par ? P.grassA : P.grassB, f); g.fillRect(0, yF, W, yN - yF + 1);
      quad(-HEDGE - .3, HEDGE + .3, zN, zF, fogc(P.verge, f));
      quad(-ROAD, ROAD, zN, zF, fogc(par ? P.roadA : P.roadB, f));
      const ec = fogc(par ? P.edgeA : P.edgeB, f);
      quad(-ROAD - .06, -ROAD + .16, zN, zF, ec); quad(ROAD - .16, ROAD + .06, zN, zF, ec);
      if (par) { const rc = fogc(P.rut, f); quad(-LANE / 2 - .05, -LANE / 2 + .05, zN, zF, rc); quad(LANE / 2 - .05, LANE / 2 + .05, zN, zF, rc); }
      if (zN < Q.pebbles) {
        g.fillStyle = fogc(P.pebble, f);
        for (let k = 0; k < 3; k++) {
          if (hash(i, k + 3) < .45) continue;
          proj((hash(i, k + 9) - .5) * 2 * ROAD * .92, 0, zN + hash(i, k + 5) * SEG);
          g.beginPath(); g.ellipse(qx, qy, .07 * qs, .028 * qs, 0, 0, TAU); g.fill();
        }
        // worn patches: damp hollows and sun-bleached spots, one soft blob each
        const pk = hash(i, 17);
        if (Q.patches && pk < .5 && zN > 1.5) {
          proj((hash(i, 18) - .5) * 2 * ROAD * .75, 0, zN + hash(i, 19) * SEG); const w = min(110, (.5 + hash(i, 20) * .7) * qs), h = w * .3;
          g.globalAlpha = pk < .25 ? .07 : .13; g.drawImage(pk < .25 ? OB.sh : OB.lt, qx - w, qy - h, w * 2, h * 2); g.globalAlpha = 1;
        }
      }
    }
  }
  // a band of haze over the horizon, its gradient remade only when the light changes
  let hazeG = null, hazeKey = '';
  function drawHaze() {
    if (!Q.haze) return;
    const top = HZ - H * .065, h = H * .095, key = css(P.fog) + top + h;
    if (key !== hazeKey) { hazeKey = key; hazeG = g.createLinearGradient(0, top, 0, top + h); hazeG.addColorStop(0, css(P.fog, 0)); hazeG.addColorStop(.62, css(P.fog, .34)); hazeG.addColorStop(1, css(P.fog, 0)); }
    g.fillStyle = hazeG; g.fillRect(0, top, W, h);
  }
  // far bands of lane and hedge are under a pixel tall, so from 60 m they are painted two segments at a time and from 100 m four
  // (on multiples of four, so the bands tile without gaps). I2, I4: the first segment of each stretch, set once a frame.
  let I2 = 0, I4 = 0;
  const bandN = (i) => i >= I4 ? 4 : i >= I2 ? 2 : 1;
  const hedgeOn = (i, side) => hash(floor(i / 7), side + 5) > .2;
  function drawHedge(i, side, zN, zF) {
    const f = fogAt(zN), x0 = side * HEDGE, x1 = side * (HEDGE + HEDGE_W);
    proj(x0, 0, zN); const nx = qx, nb = qy; proj(x0, HEDGE_H, zN); const nt = qy;
    proj(x0, 0, zF); const fx = qx, fb = qy; proj(x0, HEDGE_H, zF); const ft = qy;
    proj(x1, HEDGE_H, zN); const ox = qx; proj(x1, HEDGE_H, zF); const ofx = qx;
    const face = fogc((i / bandN(i)) & 1 ? P.hedgeA : P.hedgeB, f), top = fogc(P.hedgeTop, f);
    g.fillStyle = top; g.beginPath(); g.moveTo(nx, nt + .5); g.lineTo(ox, nt + .5); g.lineTo(ofx, ft); g.lineTo(fx, ft); g.closePath(); g.fill();
    g.fillStyle = face; g.beginPath(); g.moveTo(nx, nb + .5); g.lineTo(nx, nt); g.lineTo(fx, ft); g.lineTo(fx, fb); g.closePath(); g.fill();
    if (!hedgeOn(i - 1, side)) { g.fillRect(min(nx, ox), nt, abs(ox - nx), nb - nt); }
    if (zN < Q.bumps) {
      g.fillStyle = top;
      for (let k = 0; k < 2; k++) { const zz = lerp(zN, zF, k * .5 + .25); proj(x0 + side * .12, HEDGE_H - .05, zz); g.beginPath(); g.arc(qx, qy, .26 * qs, 0, TAU); g.fill(); }
    }
  }
  function drawFence(i, side, zN, zF) {
    const f = fogAt(zN), x = side * (HEDGE + .3);
    g.strokeStyle = fogc([122, 82, 52], f); g.lineCap = 'round';
    proj(x, 0, zN); const nx = qx, nb = qy, s = qs; proj(x, 1, zN); const nt = qy; proj(x, .5, zN); const nm = qy;
    proj(x, 1, zF); const fx = qx, ft = qy; proj(x, .5, zF); const fm = qy;
    g.lineWidth = max(1, .09 * s); g.beginPath(); g.moveTo(nx, nt); g.lineTo(fx, ft); g.moveTo(nx, nm); g.lineTo(fx, fm); g.stroke();
    g.lineWidth = max(1, .13 * s); g.beginPath(); g.moveTo(nx, nb); g.lineTo(nx, nt - .08 * s); g.stroke();
  }

  /** A sprite stood at world x, z. o: flip, k (scale), alpha. */
  function drawSpr(sp, x, z, k = 1, alpha = 1, flip = false) {
    proj(x, 0, z); const s = qs * k, w = sp.w * s, h = sp.h * s;
    if (qx + w < 0 || qx - w > W) return;
    g.globalAlpha = alpha;
    if (flip) { g.save(); g.translate(qx, 0); g.scale(-1, 1); g.drawImage(sp.c, -w / 2, qy - h + sp.pad * s, w, h); g.restore(); }
    else g.drawImage(sp.c, qx - w / 2, qy - h + sp.pad * s, w, h);
    g.globalAlpha = 1;
  }
  /** Draws a scenery picture from both zones' sets while one stretch of the lane fades into the next. */
  function drawZoneSpr(name, v, x, z, k, alpha, flip) {
    const a = ZS[zoneA][name], b = ZS[zoneB][name];
    const sa = Array.isArray(a) ? a[v % a.length] : a, sb = Array.isArray(b) ? b[v % b.length] : b;
    if (zoneT < 1) drawSpr(sa, x, z, k, alpha, flip);
    if (zoneT > 0) drawSpr(sb, x, z, k, alpha * zoneT, flip);
  }
  const glows = [];
  function drawScen(o, z) {
    const f = fogAt(z), a = 1 - f;
    if (o.k === 'mill') {
      drawZoneSpr('mill', 0, o.x, z, o.sc, a);
      proj(o.x, 6.3 * o.sc, z); const cx = qx, cy = qy, L = 3.4 * o.sc * qs, rot = t * .9 + o.x;
      g.globalAlpha = a; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const an = rot + i * PI / 2, ex = cx + cos(an) * L, ey = cy + sin(an) * L, nx = -sin(an), ny = cos(an), wd = .45 * o.sc * qs;
        g.strokeStyle = '#6b4a35'; g.lineWidth = max(1, .1 * o.sc * qs); g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex, ey); g.stroke();
        g.fillStyle = css(mixc([255, 246, 225], P.fog, f * .7)); g.beginPath();
        g.moveTo(cx + cos(an) * L * .2, cy + sin(an) * L * .2); g.lineTo(ex, ey); g.lineTo(ex + nx * wd, ey + ny * wd); g.lineTo(cx + cos(an) * L * .2 + nx * wd, cy + sin(an) * L * .2 + ny * wd); g.closePath(); g.fill();
      }
      g.fillStyle = '#4a3226'; g.beginPath(); g.arc(cx, cy, .2 * o.sc * qs, 0, TAU); g.fill();
      g.globalAlpha = 1; return;
    }
    drawZoneSpr(o.k, o.v || 0, o.x, z, o.sc || 1, a, o.flip);
    if (P.night > .05 && Q.glow) {
      if (o.k === 'lantern') { const lx = o.x + (o.flip ? -.42 : .42); proj(lx, 1.95, z); glows.push(qx, qy, 1.5 * qs, P.night * a); }
      if (o.k === 'cottage') for (const wx of [-1.4, 1.4]) { proj(o.x + wx * o.sc, 1.38 * o.sc, z); glows.push(qx, qy, 1.1 * o.sc * qs, P.night * a * .8); }
    }
  }

  /** A box in the world: draws its visible top and side and then its front, with an ink outline. */
  function box(x0, x1, y0, y1, zN, zF, front, side, top, spr, alpha = 1) {
    zN = max(zN, -ZC + .5); if (zF <= zN) return;
    proj(x0, y0, zN); const nl = qx, nb = qy, s = qs; proj(x1, y1, zN); const nr = qx, nt = qy;
    proj(x0, y0, zF); const fl = qx, fb = qy; proj(x1, y1, zF); const fr = qx, ft = qy;
    g.globalAlpha = alpha; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = clamp(.035 * s, .6, 3.5);
    if (y1 < camY) { g.fillStyle = top; g.beginPath(); g.moveTo(nl, nt); g.lineTo(nr, nt); g.lineTo(fr, ft); g.lineTo(fl, ft); g.closePath(); g.fill(); g.stroke(); }
    if (fl < nl) { g.fillStyle = side; g.beginPath(); g.moveTo(nl, nb); g.lineTo(nl, nt); g.lineTo(fl, ft); g.lineTo(fl, fb); g.closePath(); g.fill(); g.stroke(); }
    if (fr > nr) { g.fillStyle = side; g.beginPath(); g.moveTo(nr, nb); g.lineTo(nr, nt); g.lineTo(fr, ft); g.lineTo(fr, fb); g.closePath(); g.fill(); g.stroke(); }
    if (spr) g.drawImage(spr.c, nl - spr.pad * s, nt - spr.pad * s, spr.w * s, spr.h * s);
    else if (front) { g.fillStyle = front; g.fillRect(nl, nt, nr - nl, nb - nt); g.strokeRect(nl, nt, nr - nl, nb - nt); }
    g.globalAlpha = 1;
  }
  /** A soft shadow on the ground at x, z (or at height y): the blob, rx metres wide, flattened for the ground. */
  function shadow(x, z, rx, a = .3, y = 0, always = false) {
    if (!Q.shadows && !always) return; // only the runner's own shadow stays at every level
    proj(x, y, z); const w = rx * qs, h = w * .36; if (qx + w < 0 || qx - w > W) return;
    g.globalAlpha = a; g.drawImage(OB.sh, qx - w, qy - h, w * 2, h * 2); g.globalAlpha = 1;
  }
  /** The shadow under a box: stretched from its near edge to its far one, a little wider than its foot. */
  function shadowBox(x, z, d, hw, a) {
    if (!Q.shadows) return;
    proj(x, 0, max(z, -ZC + .5)); const yN = qy, w = hw * 1.3 * qs, cx = qx; proj(x, 0, z + d); const yF = qy, h = max(yN - yF, w * .4) * .5;
    g.globalAlpha = a; g.drawImage(OB.sh, cx - w, (yN + yF) / 2 - h + w * .12, w * 2, h * 2); g.globalAlpha = 1;
  }
  function drawOb(o, z) {
    const a = 1 - fogAt(z), x = o.x, zF = z + o.d;
    if (z < 34) shadowBox(x, z, o.d, o.hw, .3 * a);
    if (o.k === 'bale') box(x - o.hw, x + o.hw, 0, o.h, z, zF, null, '#c98d35', '#efc766', OB.bale, a);
    else if (o.k === 'hurdle') box(x - .85, x + .85, 0, o.h, z, zF, null, '#e8d6bb', '#fff6e6', OB.hurdle, a);
    else if (o.k === 'bar') {
      box(x - .95, x - .8, 0, 1.55, z, zF, '#7a4f30', '#5e3a22', '#8a5a38', null, a);
      box(x + .8, x + .95, 0, 1.55, z, zF, '#7a4f30', '#5e3a22', '#8a5a38', null, a);
      box(x - .95, x + .95, 1.03, 1.53, z, zF, null, '#c99a24', '#ffd863', OB.plank, a);
      proj(x - .95, 1.03, max(z, -ZC + .5)); const s = qs; g.globalAlpha = a; g.drawImage(OB.bunting.c, qx, qy, 1.9 * s, .3 * s); g.globalAlpha = 1;
    } else if (o.k === 'cart') {
      const wl = (wx, za) => box(wx - .07, wx + .07, 0, .82, za, za + .82, '#4a3226', '#3a261c', '#5a3e2e', null, a);
      box(x - .86, x + .86, .42, 1.52, z, zF, null, '#8e5230', '#b0703f', OB.cart, a);
      box(x - .8, x + .8, 1.52, 2.15, z + .15, zF - .2, null, '#d8a845', '#efc766', OB.hay, a);
      const sd = proj(x, 0, z) && qx > W / 2 ? -1 : 1;
      wl(x + sd * .93, z + .35); wl(x + sd * .93, zF - 1.25);
    } else if (o.k === 'roll') drawRoll(o, z, a);
    else if (o.k === 'ramp') drawRamp(o, z, a);
    else if (o.k === 'tractor') drawTractor(o, z, a);
    else if (o.k === 'goose') {
      const w8 = sin(t * 11 + o.s); proj(o.x, abs(w8) * .04, z); const sp = OB.goose, s = qs, w = sp.w * s, h = sp.h * s;
      g.globalAlpha = a; g.save(); g.translate(qx, qy); g.rotate(w8 * .08); if (o.vx < 0) g.scale(-1, 1); g.drawImage(sp.c, -w / 2, -h + sp.pad * s, w, h); g.restore(); g.globalAlpha = 1;
    }
  }
  /** A red "!" over something coming the other way, while it is still far off. */
  function warn(x, h, z) {
    if (z < 18) return;
    proj(x, h + .9 + sin(t * 10) * .1, z); const s2 = max(qs, 9);
    g.fillStyle = '#e8452e'; g.strokeStyle = INK; g.lineWidth = .08 * s2; g.beginPath(); g.arc(qx, qy, .42 * s2, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(qx - .06 * s2, qy - .26 * s2, .12 * s2, .3 * s2); g.beginPath(); g.arc(qx, qy + .17 * s2, .07 * s2, 0, TAU); g.fill();
  }
  /** A plank ramp up to the back of a cart. */
  function drawRamp(o, z, a) {
    const x0 = o.x - o.hw, x1 = o.x + o.hw, zF = z + o.d, zN = max(z, -ZC + .5); if (zF <= zN) return;
    const hN = o.h * clamp((zN - z) / o.d, 0, 1);
    proj(x0, hN, zN); const nl = qx, nt = qy, s = qs; proj(x1, hN, zN); const nr = qx; proj(x0, 0, zN); const nb = qy;
    proj(x0, o.h, zF); const fl = qx, ft = qy; proj(x1, o.h, zF); const fr = qx; proj(x0, 0, zF); const fb = qy;
    g.globalAlpha = a; g.strokeStyle = INK; g.lineWidth = clamp(.035 * s, .6, 3.5); g.lineJoin = 'round'; g.fillStyle = '#7a4d2c';
    if (fl < nl) { g.beginPath(); g.moveTo(nl, nb); g.lineTo(nl, nt); g.lineTo(fl, ft); g.lineTo(fl, fb); g.closePath(); g.fill(); g.stroke(); }
    if (fr > nr) { g.beginPath(); g.moveTo(nr, nb); g.lineTo(nr, nt); g.lineTo(fr, ft); g.lineTo(fr, fb); g.closePath(); g.fill(); g.stroke(); }
    if (nb - nt > 1) { g.fillRect(nl, nt, nr - nl, nb - nt); g.strokeRect(nl, nt, nr - nl, nb - nt); }
    g.fillStyle = '#c99258'; g.beginPath(); g.moveTo(nl, nt); g.lineTo(nr, nt); g.lineTo(fr, ft); g.lineTo(fl, ft); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(90,55,30,.55)'; g.lineWidth = max(1, .03 * s);
    for (let k = 1; k < 9; k++) { const u = k / 9, zz = z + u * o.d; if (zz <= zN) continue; proj(x0, o.h * u, zz); const lx = qx, ly = qy; proj(x1, o.h * u, zz); g.beginPath(); g.moveTo(lx, ly); g.lineTo(qx, qy); g.stroke(); }
    g.globalAlpha = 1;
  }
  /** A tractor driving the wrong way down the lane. */
  function drawTractor(o, z, a) {
    const x = o.x, dk = '#2a2426', ds = '#1e1a1c', dt = '#3a3436';
    box(x - .72, x + .72, .5, 1.6, z + 1.5, z + 3.1, '#c8321f', '#a82a1a', '#e04a30', null, a);
    box(x - .64, x + .64, 1.6, 2.35, z + 1.7, z + 3, '#5f8597', '#4d7080', '#e8452e', null, a);
    box(x - .76, x + .76, 2.35, 2.47, z + 1.6, z + 3.1, '#e8452e', '#b02a1e', '#f05a40', null, a);
    box(x - 1.08, x - .74, 0, 1.4, z + 1.9, z + 3.1, dk, ds, dt, null, a); box(x + .74, x + 1.08, 0, 1.4, z + 1.9, z + 3.1, dk, ds, dt, null, a);
    box(x + .3, x + .4, 1.45, 2.1, z + .8, z + .9, '#555', '#444', '#666', null, a);
    box(x - .6, x + .6, .45, 1.45, z, z + 1.6, null, '#a82a1a', '#e04a30', OB.tractor, a);
    box(x - .84, x - .6, 0, .72, z + .25, z + 1.05, dk, ds, dt, null, a); box(x + .6, x + .84, 0, .72, z + .25, z + 1.05, dk, ds, dt, null, a);
    if (P.night > .05) for (const sd of [-1, 1]) { proj(x + sd * .46, 1.25, max(z, -ZC + .5)); glows.push(qx, qy, 2.2 * qs, a); }
    g.globalAlpha = a; warn(x, 2.47, z); g.globalAlpha = 1;
  }
  function drawRoll(o, z, a) {
    const r = .82, x = o.x, zz = max(z, -ZC + .5);
    g.globalAlpha = a;
    // the end cap that faces the camera's side
    for (const sd of [-1, 1]) {
      proj(x + sd * o.hw, r, zz); const nx = qx; proj(x + sd * o.hw, r, zz + r); const cx = qx, cy = qy, s = qs; proj(x + sd * o.hw, r, zz + 2 * r); const fx = qx;
      const vis = sd < 0 ? fx < nx : fx > nx; if (!vis) continue;
      g.fillStyle = '#d9a845'; g.strokeStyle = INK; g.lineWidth = clamp(.035 * s, .6, 3.5);
      g.beginPath(); g.ellipse(cx, cy, abs(nx - fx) / 2, r * s, 0, 0, TAU); g.fill(); g.stroke();
      g.strokeStyle = '#a8752a'; g.lineWidth = max(1, .04 * s); g.beginPath();
      for (let k = 0; k < 40; k++) { const an = k * .45 - o.rot, rr = k / 40; const ex = cx + cos(an) * rr * abs(nx - fx) / 2, ey = cy + sin(an) * rr * r * s; k ? g.lineTo(ex, ey) : g.moveTo(ex, ey); }
      g.stroke();
    }
    // the rolling face
    proj(x - o.hw, 2 * r, zz + r * .25); const l = qx, tp = qy, s = qs; proj(x + o.hw, 0, zz + r * .25); const rt = qx, bt = qy;
    const gr = g.createLinearGradient(0, tp, 0, bt); gr.addColorStop(0, '#b8862e'); gr.addColorStop(.3, '#f0c866'); gr.addColorStop(.7, '#e0b050'); gr.addColorStop(1, '#a8752a');
    g.fillStyle = gr; g.strokeStyle = INK; g.lineWidth = clamp(.035 * s, .6, 3.5);
    g.beginPath(); g.roundRect(l, tp, rt - l, bt - tp, (bt - tp) * .28); g.fill(); g.stroke();
    g.save(); g.clip(); g.strokeStyle = 'rgba(140,90,30,.5)'; g.lineWidth = max(1, .04 * s);
    const off = (o.rot * .25) % .2;
    for (let yy = -.2; yy < 2 * r; yy += .2) { const y = tp + (yy + off) * s; const k = abs(((yy + off) / (2 * r)) - .5) * 2; g.beginPath(); g.moveTo(l + (1 - k) * 4, y); g.lineTo(rt, y + (1 - k) * 2); g.stroke(); }
    g.fillStyle = '#7a4a2a'; g.fillRect(l + (rt - l) * .25, tp, .06 * s, bt - tp); g.fillRect(l + (rt - l) * .72, tp, .06 * s, bt - tp);
    g.restore();
    warn(x, 2 * r, z);
    g.globalAlpha = 1;
  }
  const GLOW = { magnet: 'rgba(255,120,100,.9)', shield: 'rgba(140,210,255,.9)', boots: 'rgba(150,240,120,.9)', double: 'rgba(255,220,90,.9)' };
  function drawItem(c, z) {
    const a = 1 - fogAt(z), bob = sin(t * 4 + c.s) * .08;
    if (c.k === 'coin') {
      if (z < 40 && !c.mag && c.y < 1.6) shadow(c.x, z, .26 - c.y * .06, .22 * a);
      // the spin: one frame of the sheet, picked by the coin's own phase
      proj(c.x, c.y + bob, z); const w = COINS.m * qs, fi = floor((((t * 5 + c.s * .4) / PI) % 1 + 1) % 1 * NCF) % NCF;
      if (qx + w < 0 || qx - w > W) return;
      g.globalAlpha = a; g.drawImage(COINS.c, fi * COINS.fw, 0, COINS.fw, COINS.fw, qx - w / 2, qy - w / 2, w, w); g.globalAlpha = 1;
    } else {
      shadow(c.x, z, .4, .26 * a);
      proj(c.x, c.y + bob, z); const s = qs;
      if (Q.glow) { g.globalAlpha = a * .5; const gl = g.createRadialGradient(qx, qy, 0, qx, qy, .8 * s); gl.addColorStop(0, GLOW[c.k]); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(qx - .8 * s, qy - .8 * s, 1.6 * s, 1.6 * s); }
      g.globalAlpha = a; const sp = OB[c.k], k = 1 + sin(t * 6) * .06; g.drawImage(sp.c, qx - sp.w * s * k / 2, qy - sp.h * s * k / 2, sp.w * s * k, sp.h * s * k); g.globalAlpha = 1;
    }
  }
  function drawPlayer() {
    const dead = state === 'dead';
    shadow(px, 0, .48, .42 * clamp(1 - (py - groundY) * .4, .3, 1), groundY, true);
    proj(px, py, 0);
    drawRunner(g, qx, qy, qs, { style: Meta.save.runner, scarf: Meta.scarf().cols, ph, air: py > groundY + .02, roll: slideT > 0 && !dead ? 1 : 0, spin: t * 16, tt: t,
      lean: dead ? sin(deadT * 9) * .12 * exp(-deadT * 3) + .18 : lean, shield: shieldOn, dizzy: dead, boots: bootsT > 0 && !dead });
  }

  // ------------------------------------------------------------------ particles, in screen space
  const few = (n) => Q.parts === 2 ? n : Q.parts ? ceil(n / 2) : 0; // how many particles this level gets
  function puff(x, y, n, col, sz, spread = 1, up = 1) {
    n = few(n);
    for (let i = 0; i < n; i++) parts.push({ x, y, vx: rnd(-1, 1) * 60 * spread, vy: -rnd(10, 60) * up, life: 0, max: rnd(.35, .6), r: sz * rnd(.6, 1.2), col, k: 'dust' });
  }
  function sparkle(x, y, n, col = '#fff6b0') {
    n = few(n);
    for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(60, 180); parts.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, life: 0, max: rnd(.3, .5), r: rnd(3, 6), col, k: 'spark' }); }
  }
  function straw(x, y, n) {
    n = Q.parts ? n : ceil(n / 3);
    for (let i = 0; i < n; i++) { const a = rnd(-PI, 0), v = rnd(120, 380); parts.push({ x, y, vx: cos(a) * v, vy: sin(a) * v, life: 0, max: rnd(.6, 1), r: rnd(6, 12), col: pick(['#efc766', '#d9a845', '#f6dc8a']), k: 'straw', a: rnd(0, TAU), va: rnd(-12, 12) }); }
  }
  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
      const k = p.life / p.max; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.k === 'straw') { p.vy += 900 * dt; p.a += p.va * dt; }
      else if (p.k === 'spark') { p.vx *= .9; p.vy *= .9; } else { p.vx *= .94; p.vy *= .94; }
      g.globalAlpha = 1 - k;
      if (p.k === 'pop') {
        // a ring that swells and a "+1" that floats off where a coin was taken
        const r = p.r * (.6 + k * 1.6); g.strokeStyle = '#fffbe0'; g.lineWidth = max(2, p.r * .22 * (1 - k)); g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.stroke();
        const lw = p.r * 1.9, lh = lw * 2 / 3; g.drawImage(OB.lbl[p.n - 1], p.x - lw / 2, p.y - p.r * 1.7 - lh / 2 - k * p.r * 3, lw, lh);
      }
      else if (p.k === 'dust') { g.fillStyle = p.col; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + k), 0, TAU); g.fill(); }
      else if (p.k === 'spark') { g.fillStyle = p.col; const r = p.r * (1 - k * .5); g.beginPath(); g.moveTo(p.x, p.y - r); g.lineTo(p.x + r * .3, p.y); g.lineTo(p.x, p.y + r); g.lineTo(p.x - r * .3, p.y); g.closePath(); g.fill(); g.beginPath(); g.moveTo(p.x - r, p.y); g.lineTo(p.x, p.y + r * .3); g.lineTo(p.x + r, p.y); g.lineTo(p.x, p.y - r * .3); g.closePath(); g.fill(); }
      else { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.col; g.fillRect(-p.r / 2, -1.5, p.r, 3); g.restore(); }
    }
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ one frame of painting
  const dl = [];
  function render(dt) {
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    camY = CAMH + camLift + (shake > 0 ? sin(t * 70) * shake * .12 : 0);
    const sxk = shake > 0 ? sin(t * 53) * shake * 8 : 0;
    g.translate(sxk, 0);
    I2 = ceil((dist + Q.band2) / SEG / 4) * 4; I4 = ceil((dist + Q.band4) / SEG / 4) * 4;
    drawSky();
    drawGround();
    drawHaze();
    // everything that stands up, far to near
    dl.length = 0; glows.length = 0;
    const i0 = floor((dist - ZC + .5) / SEG), i1 = floor((dist + FAR) / SEG);
    for (let i = i0; i <= i1; i++) {
      const n = bandN(i); if (i % n) continue;
      const zN = max(i * SEG - dist, -ZC + .45), zF = i * SEG + SEG * n - dist; if (zF < -ZC + .5) continue;
      for (const side of [-1, 1]) dl.push({ z: zN + .01, t: hedgeOn(i, side) ? 1 : 2, i, side, zN, zF });
    }
    // the small stuff by the verge only while it is more than a few pixels; the trees out in the fields as far as the level allows
    for (const o of scen) {
      const z = o.s - dist; if (z <= -ZC + .3) continue;
      const lim = o.k === 'tuft' ? Q.tuft : o.k === 'flowers' ? Q.flower : o.far ? (Q.farScen || (o.lo ? FAR : 0)) : FAR;
      if (z < lim) dl.push({ z, t: 3, o });
    }
    for (const o of obs) {
      if (o.dead) continue;
      const z = o.s - dist; if (z + o.d < -ZC + .3 || z > FAR) continue;
      let key = z;
      if (z < .6 && z + o.d > -.6 && abs(o.x - px) < 1.2) { const K = KIND[o.k]; key = K.ramp || (K.stand && py >= o.h - .4) || (o.k === 'goose' && py >= .45) ? .4 : -.3; }
      dl.push({ z: key, t: 4, o, zz: z });
    }
    // coins up on the carts go after the cart they sit on
    for (const c of items) { const z = c.s - dist; if (z > -ZC + .5 && z < FAR) dl.push({ z: c.y > 1.15 && !c.mag ? z - 4.2 : z, t: 5, o: c, zz: z }); }
    dl.push({ z: 0, t: 6 });
    dl.sort((a, b) => b.z - a.z);
    for (const d of dl) {
      if (d.t === 1) drawHedge(d.i, d.side, d.zN, d.zF);
      else if (d.t === 2) drawFence(d.i, d.side, d.zN, d.zF);
      else if (d.t === 3) drawScen(d.o, d.z);
      else if (d.t === 4) drawOb(d.o, d.zz);
      else if (d.t === 5) drawItem(d.o, d.zz);
      else drawPlayer();
    }
    drawParts(dt);
    // the light of the hour over everything, then what glows through it
    if (P.tint[0] + P.tint[1] + P.tint[2] < 762) { g.globalCompositeOperation = 'multiply'; g.fillStyle = css(P.tint); g.fillRect(-20, 0, W + 40, H); g.globalCompositeOperation = 'source-over'; }
    if (P.night > .05) {
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < glows.length; i += 4) {
        const x = glows[i], y = glows[i + 1], r = glows[i + 2], a = glows[i + 3];
        const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,200,90,${.55 * a})`); gr.addColorStop(1, 'rgba(255,160,60,0)');
        g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      for (const f of flies) {
        const z = f.s - dist; if (z < -ZC + .5 || z > 70) continue;
        proj(f.x + sin(t * f.w + f.p) * .4, f.y + sin(t * f.w * 1.3 + f.p) * .25, z);
        const a = P.night * (.4 + .6 * (.5 + .5 * sin(t * 3 + f.p))) * (1 - fogAt(z)), r = max(2, .22 * qs);
        if (Q.parts === 2) { const gr = g.createRadialGradient(qx, qy, 0, qx, qy, r); gr.addColorStop(0, `rgba(240,255,150,${a})`); gr.addColorStop(1, 'rgba(200,255,100,0)'); g.fillStyle = gr; g.fillRect(qx - r, qy - r, r * 2, r * 2); }
        else { g.fillStyle = `rgba(240,255,150,${a * .8})`; g.beginPath(); g.arc(qx, qy, r * .55, 0, TAU); g.fill(); } // a plain dot on the lighter levels
      }
      g.globalCompositeOperation = 'source-over';
    }
    // speed lines once the pace picks up
    if (state === 'play' && speed > 17) {
      const k = clamp((speed - 17) / 8, 0, 1);
      if (random() < k * .9) { const side = random() < .5 ? -1 : 1, y = rnd(HZ + 20, H * .95); lines.push({ x: side < 0 ? rnd(0, W * .18) : rnd(W * .82, W), y, life: 0 }); }
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineCap = 'round';
      for (let i = lines.length - 1; i >= 0; i--) {
        const l = lines[i]; l.life += dt; if (l.life > .25) { lines.splice(i, 1); continue; }
        const dx = l.x - W / 2, dy = l.y - HZ, n = hypot(dx, dy), ux = dx / n, uy = dy / n, len = 60 + 80 * k;
        const p = l.life / .25; g.globalAlpha = (1 - p) * k; g.lineWidth = 3;
        g.beginPath(); g.moveTo(l.x + ux * p * 120, l.y + uy * p * 120); g.lineTo(l.x + ux * (p * 120 + len), l.y + uy * (p * 120 + len)); g.stroke();
      }
      g.globalAlpha = 1;
    } else lines.length = 0;
  }

  // ------------------------------------------------------------------ building the lane ahead
  function spawnScenery(upto) {
    while (nextScen < upto) {
      const s = nextScen; nextScen += rnd(2.4, 4.6);
      for (const side of [-1, 1]) {
        const r = random();
        if (r < .5) scen.push({ s: s + rnd(0, 2), x: side * rnd(5.7, 9.5), k: random() < .72 ? 'oak' : 'poplar', v: floor(random() * 2), sc: rnd(.85, 1.2) });
        else if (r < .62) scen.push({ s: s + rnd(0, 2), x: side * rnd(5.3, 6.4), k: 'bush', sc: rnd(.8, 1.2) });
        if (random() < .3) scen.push({ s: s + rnd(0, 3), x: side * rnd(11, 22), k: random() < .8 ? 'oak' : 'poplar', v: floor(random() * 2), sc: rnd(.9, 1.4), far: true, lo: random() < .5 });
        if (random() < .55) scen.push({ s: s + rnd(0, 3), x: side * rnd(3.25, 3.75), k: 'flowers', v: floor(random() * 3), sc: rnd(.8, 1.2) });
        if (random() < .7) scen.push({ s: s + rnd(0, 3), x: side * rnd(3.12, 3.6), k: 'tuft', v: floor(random() * 3), sc: rnd(.8, 1.3), flip: random() < .5 });
      }
      if (random() < .028) { const side = random() < .5 ? -1 : 1; scen.push({ s: s + 4, x: side * rnd(10, 13), k: 'cottage', sc: rnd(.9, 1.1) }); }
      if (random() < .03) { const side = random() < .5 ? -1 : 1; scen.push({ s: s + 4, x: side * rnd(13, 22), k: 'stack', sc: rnd(.8, 1.2) }); }
      if (random() < .012) { const side = random() < .5 ? -1 : 1; scen.push({ s: s + 10, x: side * rnd(26, 40), k: 'mill', sc: rnd(.9, 1.15) }); }
      if (floor(s / 26) !== floor(nextScen / 26)) { const side = floor(s / 26) & 1 ? 1 : -1; scen.push({ s: floor(nextScen / 26) * 26, x: side * 3.55, k: 'lantern', flip: side > 0 }); }
    }
  }
  const diff = () => clamp(runT / 140, 0, 1);
  function make(k, l, s) { const K = KIND[k]; return { k, l, x: l * LANE, s, hw: K.hw, h: K.h, d: K.d, rot: 0, v: 0 }; }
  function coinLine(l, s, n, gap = 2.3) { for (let i = 0; i < n; i++) items.push({ k: 'coin', x: l * LANE, y: .75, s: s + i * gap }); }
  function coinArc(l, s, h) { for (let i = 0; i < 7; i++) { const u = (i - 3) / 3.4; items.push({ k: 'coin', x: l * LANE, y: .75 + (h + .5) * (1 - u * u), s: s + u * 4.6 }); } }
  function spawnRow() {
    const s = nextRow, df = diff();
    const resv = reserved && s < reserved.until ? reserved.lane : 99;
    const open = [-1, 0, 1].filter((l) => l !== resv);
    let gap = max(14, speed * lerp(1.75, 1.0, df)) * rnd(.95, 1.2);
    let type;
    if (calm > 0) { calm--; type = random() < .6 ? 'single' : 'coins'; }
    else {
      const w = { single: 1.2 - df * .7, pair: .5 + df * .7, wall: resv === 99 && df > .18 ? .55 * df + .1 : 0, train: df > .08 ? .4 + df * .3 : 0, roll: resv === 99 && df > .12 ? .3 + df * .35 : 0,
        ramp: resv === 99 && df > .04 ? .45 + df * .25 : 0, geese: df > .1 ? .3 + df * .2 : 0, coins: .3 };
      let r = random() * Object.values(w).reduce((a, b) => a + b, 0);
      for (const k in w) { r -= w[k]; if (r <= 0) { type = k; break; } }
      type = type || 'single';
    }
    let free = null;
    if (type === 'single') {
      const k = pick(df < .1 ? ['bale', 'hurdle', 'bar', 'cart'] : ['bale', 'hurdle', 'bar', 'cart', 'cart']), l = pick(open);
      obs.push(make(k, l, s));
      if (KIND[k].jump && random() < .6) coinArc(l, s + KIND[k].d / 2, KIND[k].h);
      else { free = pick(open.filter((x) => x !== l)); }
    } else if (type === 'pair') {
      const ls = open.slice().sort(() => random() - .5), fl = [-1, 0, 1].find((l) => !ls.slice(0, 2).includes(l));
      const kinds = ['bale', 'hurdle', 'bar', 'cart'];
      for (const l of ls.slice(0, 2)) obs.push(make(fl === resv ? pick(['bale', 'hurdle', 'bar']) : pick(kinds), l, s));
      free = fl === resv ? null : fl;
    } else if (type === 'wall') {
      const style = random();
      for (const l of [-1, 0, 1]) obs.push(make(style < .4 ? 'bar' : style < .75 ? pick(['bale', 'hurdle']) : pick(['bale', 'bar', 'hurdle']), l, s));
      if (random() < .5) coinArc(pick([-1, 0, 1]), s + .6, 1);
    } else if (type === 'train') {
      const ls = open.slice().sort(() => random() - .5), n = open.length === 3 && random() < .6 ? 2 : 1;
      for (let i = 0; i < n; i++) { obs.push(make('cart', ls[i], s + i * 3)); if (random() < .5) { obs.push(make('cart', ls[i], s + i * 3 + 4.6)); } }
      free = ls[n]; gap += 6;
    } else if (type === 'ramp') {
      // a ramp up onto a cart or two: the way up, with the coins along the top
      const ls = [-1, 0, 1].sort(() => random() - .5), l = ls[0], two = random() < .6, c0 = s + 3.4;
      obs.push(make('ramp', l, s)); obs.push(make('cart', l, c0)); if (two) obs.push(make('cart', l, c0 + 4.6));
      for (let i = 1; i < 4; i++) { const u = .25 + i * .22; items.push({ k: 'coin', x: l * LANE, y: .75 + 2.15 * u, s: s + u * 3.4 }); }
      coinLine(l, c0 + .6, two ? 4 : 2, 2.1); for (const c of items.slice(two ? -4 : -2)) c.y = 2.9;
      if (random() < .7) obs.push(make('cart', ls[1], c0 + rnd(-1, 2)));
      free = ls[2]; gap += 3.4 + (two ? 4.6 : 0) + 4;
    } else if (type === 'geese') {
      const n = random() < .5 ? 1 : 2;
      for (let i = 0; i < n; i++) { const o = make('goose', 0, s + i * 7); o.x = rnd(-LANE, LANE); o.vx = pick([-1, 1]) * rnd(1.1, 1.9); obs.push(o); }
      coinLine(pick(open), s - 3, 5); gap += n * 4;
    } else if (type === 'roll') {
      const k = random() < .5 ? 'roll' : 'tractor', l = pick(open), v = (k === 'roll' ? 7 : 6) + df * 4, est = (s - dist) / max(8, speed);
      const o = make(k, l, s + v * est); o.v = v; obs.push(o);
      reserved = { lane: l, until: o.s + 4 };
      free = pick(open.filter((x) => x !== l));
    } else {
      // a snake of coins that changes lanes
      let l = pick([-1, 0, 1]);
      for (let i = 0; i < 12; i++) { if (i && i % 4 === 0) { const n = l + pick([-1, 1]); l = clamp(n, -1, 1); } if (l !== resv) items.push({ k: 'coin', x: l * LANE, y: .75, s: s + i * 2.3 }); }
      gap += 10;
    }
    if (free !== null && free !== undefined) {
      if (runDist() + (s - dist) > nextPower && free !== resv) {
        const r = random(), k = r < .3 ? 'magnet' : r < .55 ? 'double' : r < .78 ? 'boots' : 'shield';
        items.push({ k, x: free * LANE, y: .95, s: s + 2 }); nextPower += Meta.upValue('luck') + rnd(-60, 100);
      }
      else if (random() < .85) coinLine(free, s - 4, 5 + floor(random() * 4));
    }
    nextRow = s + gap;
  }

  // ------------------------------------------------------------------ the game going on
  let groundY = 0;
  function vertHit(o) {
    switch (o.k) {
      case 'bale': case 'hurdle': return py < o.h - .22;
      case 'goose': return py < .62;
      case 'bar': { const top = py + (slideT > 0 ? .62 : 1.3); return top > 1.03 && py < 1.53; }
      case 'cart': return py < o.h - .3;
      case 'ramp': return false;
      default: return py < o.h - .15;
    }
  }
  /** What the runner stands on: the lane, a bale, a cart top, or a ramp part of the way up. */
  function groundAt() {
    let gy = 0;
    for (const o of obs) {
      const K = KIND[o.k]; if (o.dead || (!K.stand && !K.ramp)) continue;
      const z = o.s - dist; if (z > .4 || z + o.d < -.4 || abs(px - o.x) > o.hw + .3) continue;
      if (K.ramp) gy = max(gy, o.h * clamp(-z / o.d, 0, 1));
      else if (py >= o.h - (o.k === 'cart' ? .4 : .25)) gy = max(gy, o.h);
    }
    return gy;
  }
  function update(dt) {
    t += dt;
    if (state === 'play') { runT += dt; const target = 11 + 15 * (1 - exp(-runT / 110)); speed = lerp(speed, target, min(1, dt * 2.5)); }
    else if (state === 'title') speed = lerp(speed, 6.5, min(1, dt * 2));
    else if (state === 'dead') speed *= exp(-dt * 10);
    dist += speed * dt;
    bend = .0034 * sin(dist / 230) * (.55 + .45 * sin(dist / 91 + 1));
    hillX += bend * speed * dt * 900;
    // which stretch of the lane we are in
    const rd = state === 'title' ? 0 : runDist(), zi = floor(rd / ZONE_LEN), into = rd - zi * ZONE_LEN;
    zoneA = zi % 3; zoneB = (zi + 1) % 3; zoneT = smooth(clamp((into - (ZONE_LEN - 90)) / 90, 0, 1));
    setPalette(ZONES[zoneA], ZONES[zoneB], zoneT);
    if (state === 'play' && zi !== zoneIdx) {
      zoneIdx = zi; R.zone = zi; const Z = ZONES[zi % 3]; popUp(`${Z.name}<small>${Z.tag}</small>`, 'zone'); sfx.zone(); zonePill(Z);
      bonus += 100; Snd.music('play', zi % 3);
    }

    // the runner
    if (state !== 'dead') {
      const tx = lane * LANE; px += (tx - px) * min(1, dt * 15);
      lean = lerp(lean, clamp((tx - px) * .16, -.22, .22), min(1, dt * 12));
      groundY = groundAt();
      const wasAir = py > groundY + .001 || vy > 0;
      if (wasAir) {
        vy -= GRAV * dt * (vy < 0 ? 1.25 : 1); py += vy * dt;
        if (py <= groundY) { py = groundY; if (vy < -2) land(); vy = 0; }
      } else { py = groundY; vy = 0; }
      if (slideT > 0) slideT -= dt;
      if (jumpBuf > 0) { jumpBuf -= dt; if (py <= groundY + .001 && vy <= 0) doJump(); }
      const before2 = sin(ph); ph += dt * (6 + speed * .45);
      if (state === 'play' && py <= groundY + .001 && slideT <= 0 && (before2 < 0) !== (sin(ph) < 0)) { proj(px + (sin(ph) > 0 ? .17 : -.17), 0, 0); puff(qx, qy, 1, 'rgba(200,170,120,.5)', .1 * qs, .6, .3); }
      if (stumbleT > 0) stumbleT -= dt;
      if (state === 'play' && py >= 2 && py <= groundY + .01) R.carts += speed * dt;
    } else {
      deadT += dt;
      if (deadT > .45 && !photoDone) { photoDone = true; takePhoto(); }
      if (deadT > 1.15 && !$('over').classList.contains('show')) showOver();
    }
    camX += (px * .55 - camX) * min(1, dt * 6);
    camLift += (min(max(py, groundY), 2.6) * .5 - camLift) * min(1, dt * 3);
    if (shake > 0) shake = max(0, shake - dt * 2.2);

    if (state === 'play') world(dt);
    // scenery comes and goes in every state
    spawnScenery(dist + FAR + 10);
    if (scen.length && scen[0].s - dist < -ZC - 2) scen = scen.filter((o) => o.s - dist > -ZC - 1);
    // fireflies drift along in the evening
    if (P.night > .05) {
      while (flies.length < Q.flies) flies.push({ s: dist + rnd(-2, 70), x: pick([-1, 1]) * rnd(3.2, 9), y: rnd(.4, 2.6), w: rnd(1, 2.4), p: rnd(0, TAU) });
      for (const f of flies) if (f.s - dist < -ZC) { f.s = dist + rnd(50, 70); f.x = pick([-1, 1]) * rnd(3.2, 9); }
    } else flies.length = 0;
  }
  function world(dt) {
    // obstacles: hits, side bumps and close calls
    for (const o of obs) {
      if (o.dead) continue;
      if (o.v && o.s - dist < 75) { o.s -= o.v * dt; }
      if (o.k === 'roll') o.rot += (speed + o.v) * dt / .82;
      // geese wander from lane to lane
      if (o.vx && o.s - dist < 70) { o.x += o.vx * dt; if (abs(o.x) > LANE * 1.05) { o.x = clamp(o.x, -LANE * 1.05, LANE * 1.05); o.vx *= -1; } }
      const z = o.s - dist;
      if (!o.called && ((o.k === 'goose' && z < 26) || (o.k === 'tractor' && z < 48))) { o.called = true; o.k === 'goose' ? sfx.honk() : sfx.horn(); }
      const zov = z < .35 && z + o.d > -.35, lat = abs(px - o.x) < o.hw + .28;
      if (zov && lat && vertHit(o)) {
        if (o.zov && !o.lat) sideBump(o); else frontHit(o);
        if (state !== 'play') return;
      }
      o.zov = zov; o.lat = abs(px - o.x) < o.hw + .28;
      if (!o.passed && z + o.d < -.4) {
        o.passed = true;
        if (KIND[o.k].wall && abs(px - o.x) < 2.4 && py < 1.5 && t - lastNearT > .8) { lastNearT = t; nearN++; R.near = nearN; bonus += 25; sfx.near(); popUp('Close call!<small>+25</small>', 'near'); }
        if (o.k === 'goose' && abs(px - o.x) < o.hw + .5 && py > .4) R.geese++;
        if (o.k === 'bar' && abs(px - o.x) < o.hw + .3 && slideT > 0) R.bars++;
      }
    }
    obs = obs.filter((o) => o.s + o.d - dist > -ZC - 1);
    // coins and power-ups
    for (const c of items) {
      if (magnetT > 0 && c.k === 'coin' && c.s - dist < 30 && c.s - dist > -1) c.mag = true;
      if (c.mag) { const k = min(1, dt * 9); c.x += (px - c.x) * k; c.y += (py + .7 - c.y) * k; c.s += (dist + .2 - c.s) * k; }
      const z = c.s - dist;
      if (!c.got && abs(z) < .8 && abs(c.x - px) < .8 && abs(c.y - (py + .6)) < 1) {
        c.got = true; proj(c.x, c.y, z);
        if (c.k === 'coin') {
          coins += doubleT > 0 ? 2 : 1; coinStreak = t - lastCoinT < .6 ? coinStreak + 1 : 0; lastCoinT = t; sfx.coin(coinStreak); sparkle(qx, qy, 5);
          if (Q.parts) parts.push({ x: qx, y: qy, vx: 0, vy: 0, life: 0, max: .42, r: COIN_R * qs, n: doubleT > 0 ? 2 : 1, k: 'pop' });
          const pill = $('coins').parentElement; pill.classList.remove('hit'); void pill.offsetWidth; pill.classList.add('hit');
        } else {
          R.powers++; sfx.power(); sparkle(qx, qy, 12, '#fff');
          if (c.k === 'magnet') { magnetT = magMax = Meta.upValue('magnet'); popUp('Coin magnet!', 'mag'); }
          else if (c.k === 'boots') { bootsT = bootMax = Meta.upValue('boots'); popUp('Spring boots!<small>Jump onto the carts</small>', 'boots'); }
          else if (c.k === 'double') { doubleT = dblMax = Meta.upValue('double'); popUp('Double coins!', 'dbl'); }
          else { shieldOn = true; popUp('Shield up!', 'shield'); }
        }
      }
    }
    items = items.filter((c) => !c.got && c.s - dist > -ZC);
    if (magnetT > 0) magnetT -= dt;
    if (bootsT > 0) bootsT -= dt;
    if (doubleT > 0) doubleT -= dt;
    while (nextRow < dist + FAR - 8) spawnRow();
    score = floor((runDist() - SKIP) * mult) + coins * 5 + bonus;
    // missions, a few times a second
    R.coins = coins; R.dist = runDist() - SKIP; R.score = score;
    if ((checkT -= dt) <= 0 && !SKIP) {
      checkT = .3;
      for (const m of Meta.check(R)) { popUp(`Mission done!<small>${m.text} +${m.reward}</small>`, 'mission'); sfx.mission(); }
    }
  }
  function doJump() {
    jumpBuf = 0; vy = bootsT > 0 ? BOOT_V : JUMP_V; py = max(py, groundY) + .001; slideT = 0; sfx.jump(bootsT > 0); R.jumps++;
    proj(px, 0, 0); puff(qx, qy, 4, 'rgba(210,180,130,.55)', .12 * qs);
  }
  function land() {
    sfx.land(); proj(px, py, 0); puff(qx, qy, 5, 'rgba(210,180,130,.6)', .13 * qs, 1.4, .4);
    if (slideQ) { slideQ = false; slideT = SLIDE_T; sfx.roll(); R.rolls++; }
  }
  function sideBump(o) {
    if (stumbleT > 0) { crash('side'); return; }
    lane = prevLane; stumbleT = 3; shake = .5; sfx.bump(); popUp('Watch it!', 'warn');
    if (navigator.vibrate) navigator.vibrate(30);
    proj((px + o.x) / 2, 1, 0); sparkle(qx, qy, 6, '#fff');
  }
  function frontHit(o) {
    if (shieldOn) {
      shieldOn = false; o.dead = true; sfx.shieldPop(); shake = .6; popUp('Shield saved you!', 'shield');
      proj(o.x, .8, max(o.s - dist, 0)); straw(qx, qy, 26); sparkle(qx, qy, 10, '#bfe6ff'); flash();
      return;
    }
    crash(o.k);
    proj(o.x, .8, max(o.s - dist, .2)); if (o.k !== 'cart') straw(qx, qy, 18);
  }
  function crash(k) {
    state = 'dead'; stage.dataset.mode = 'dead'; cause = k; deadT = 0; photoDone = false; slideT = 0;
    shake = 1; sfx.crash(); Snd.music('off'); flash(); if (navigator.vibrate) navigator.vibrate([40, 30, 60]);
    if (py > groundY) { vy = 0; }
    dist -= .5;
  }
  function flash() { const f = $('flash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

  // ------------------------------------------------------------------ input
  function act(dir) {
    if (state !== 'play') return;
    audio();
    if (dir === 'left' || dir === 'right') {
      const n = clamp(lane + (dir === 'left' ? -1 : 1), -1, 1);
      if (n !== lane) { prevLane = lane; lane = n; sfx.lane(); }
      else { shake = .25; sfx.bump(); }
    } else if (dir === 'up') {
      if (py <= groundY + .001 && vy <= 0) doJump(); else jumpBuf = .16;
    } else if (dir === 'down') {
      if (py > groundY + .05) { vy = min(vy, -16); slideQ = true; }
      else { slideT = SLIDE_T; sfx.roll(); R.rolls++; proj(px, 0, 0); puff(qx, qy, 4, 'rgba(210,180,130,.55)', .12 * qs, 1.5, .2); }
    }
  }
  const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' };
  addEventListener('keydown', (e) => {
    if (e.code === 'Escape' || e.code === 'KeyP') { if (state === 'play') pause(); else if (state === 'paused') resume(); return; }
    if (e.code === 'KeyM') { toggleMute(); return; }
    if (e.target.dataset?.q !== undefined && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
      e.preventDefault(); const q = clamp(gfx.q + (e.code === 'ArrowLeft' ? -1 : 1), 0, 2); if (q === gfx.q) return;
      setGfx(q, true); sfx.tick(); e.target.parentElement.querySelector(`[data-q="${q}"]`)?.focus(); return;
    }
    const onBtn = e.target.tagName === 'BUTTON' && e.target.id !== 'playBtn' && e.target.id !== 'againBtn';
    if ((e.code === 'Enter' || e.code === 'Space') && !onBtn && ((state === 'title' && shownScreen() === 'title') || (state === 'dead' && shownScreen() === 'over'))) { e.preventDefault(); start(); return; }
    const d = KEYS[e.code]; if (!d) return; e.preventDefault(); if (!e.repeat) act(d);
  });
  let touch = null;
  cv.addEventListener('pointerdown', (e) => { touch = { x: e.clientX, y: e.clientY, used: false, id: e.pointerId }; audio(); });
  addEventListener('pointermove', (e) => {
    if (!touch || touch.used || e.pointerId !== touch.id) return;
    const dx = e.clientX - touch.x, dy = e.clientY - touch.y;
    if (hypot(dx, dy) < 22) return;
    touch.used = true; act(abs(dx) > abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'));
  });
  addEventListener('pointerup', () => { touch = null; });
  addEventListener('pointercancel', () => { touch = null; });

  // ------------------------------------------------------------------ screens
  function show(id) { for (const el of document.querySelectorAll('.screen')) el.classList.toggle('show', el.id === id); }
  const shownScreen = () => document.querySelector('.screen.show')?.id || '';
  function popUp(html, cls = '') {
    const el = document.createElement('div'); el.className = 'pop ' + cls; el.innerHTML = html; $('pops').appendChild(el);
    setTimeout(() => el.remove(), cls === 'mission' ? 2200 : 1500);
  }
  function start() {
    audio();
    obs = []; items = []; parts = []; reserved = null; calm = 2;
    lane = 0; prevLane = 0; px = camX = 0; py = 0; vy = 0; slideT = 0; jumpBuf = 0; slideQ = false; stumbleT = 0;
    coins = 0; score = 0; bonus = 0; nearN = 0; magnetT = 0; bootsT = 0; doubleT = 0; shieldOn = false; runT = 0; zoneIdx = 0; groundY = 0;
    R = { coins: 0, dist: 0, score: 0, jumps: 0, rolls: 0, near: 0, carts: 0, geese: 0, powers: 0, bars: 0, zone: 0 };
    mult = Meta.mult(); checkT = 0;
    startDist = dist - SKIP; nextRow = dist + 48; nextPower = 220 + rnd(0, 120);
    if (state !== 'title') speed = 8;
    state = 'play'; stage.dataset.mode = 'play'; show(null);
    zonePill(ZONES[0]); $('powers').innerHTML = ''; powEls = {}; $('mult').textContent = 'x' + mult;
    $('hint').hidden = Meta.runs() >= 3; if (!$('hint').hidden) { const h = $('hint'); h.style.animation = 'none'; void h.offsetWidth; h.style.animation = ''; }
    Snd.music('play', 0); window.GS?.level(1);
    hud(true); document.activeElement?.blur?.();
  }
  function pause() { if (state !== 'play') return; state = 'paused'; missionList($('pauseMissions')); show('paused'); Snd.music('title'); }
  function resume() { if (state !== 'paused') return; state = 'play'; show(null); last = performance.now(); Snd.music('play'); }
  function home() { state = 'title'; stage.dataset.mode = 'title'; obs = []; items = []; startDist = dist; titleText(); show('title'); Snd.music('title', 0); }
  function titleText() {
    const S = Meta.save;
    $('titleBest').textContent = S.best.toLocaleString(); $('titleFar').textContent = S.far.toLocaleString() + ' m'; $('titleMult').textContent = 'x' + Meta.mult();
    $('walletCoins').textContent = Meta.coins().toLocaleString();
    $('missionsBtn').classList.toggle('new', S.done.some(Boolean) && !S.done.every(Boolean));
  }
  /** The three missions as a list: ticked when done, the ones just finished picked out. */
  function missionList(el, fresh = []) {
    el.innerHTML = '';
    for (const m of Meta.missions()) {
      const li = document.createElement('li'); li.className = (m.done ? 'done' : '') + (fresh.includes(m.text) ? ' fresh' : '');
      const v = m.done ? 1 : m.have / m.target;
      li.innerHTML = `<i></i><div><b></b><span class="prog"><u style="--v:${v.toFixed(3)}"></u></span><small></small></div><em><span class="cn"></span>${m.reward}</em>`;
      li.querySelector('b').textContent = m.text;
      li.querySelector('small').textContent = m.done ? 'Done' : `${m.have.toLocaleString()} of ${m.target.toLocaleString()}${m.run ? ', best run' : ''}`;
      el.append(li);
    }
  }
  function openMissions() {
    const m = Meta.mult();
    $('mMult').textContent = 'x' + m;
    $('mNote').textContent = m >= 30 ? 'Your score multiplier is at its top: x30. Missions still pay coins.' : `Set ${Meta.save.set + 1}. Finish all three to raise your score multiplier to x${m + 1}.`;
    missionList($('mList')); show('missions');
  }
  function showOver() {
    const d = floor(runDist() - SKIP), before = Meta.save.best;
    R.coins = coins; R.dist = d; R.score = score;
    // a run started down the lane with ?skip is only for looking, so it keeps no records
    const res = SKIP ? { finished: [], setDone: false, bonus: 0, newBest: false } : Meta.endRun(R);
    if (!SKIP) window.GS?.score(score);
    for (const m of res.finished) { popUp(`Mission done!<small>${m.text}</small>`, 'mission'); }
    $('overTitle').textContent = pick(['Bonk!', 'Oof!', 'Thud!', 'Splat!']);
    $('overScore').textContent = score.toLocaleString(); $('overBest').hidden = !(score > before && !SKIP);
    $('overDist').textContent = d.toLocaleString() + ' m'; $('overZone').textContent = ZONES[zoneIdx % 3].name;
    $('overMult').textContent = 'x' + mult; $('overCoins').textContent = coins;
    $('caption').textContent = CAUSE[cause][0];
    $('overUp').hidden = !res.setDone;
    if (res.setDone) { $('overUp').innerHTML = `All three missions done! Multiplier <b>x${Meta.mult()}</b> <span>+${res.bonus} <span class="cn"></span></span>`; sfx.mission(); }
    missionList($('overMissions'), res.finished.map((m) => m.text));
    titleText(); show('over');
  }
  /** The snapshot on the report: a crop of the canvas around the runner at the moment of the tumble. */
  function takePhoto() {
    const p = $('photo'), x = p.getContext('2d');
    proj(px, py + .7, 0);
    const cw = min(W, H * 1.3) * .62, ch = cw * .75, sx = clamp(qx - cw / 2, 0, W - cw), sy = clamp(qy - ch * .62, 0, H - ch);
    x.drawImage(cv, sx * DPR, sy * DPR, cw * DPR, ch * DPR, 0, 0, p.width, p.height);
    x.fillStyle = 'rgba(255,230,180,.12)'; x.fillRect(0, 0, p.width, p.height);
  }

  // ------------------------------------------------------------------ the heads-up display
  let shown = {}, powEls = {};
  const PAINT = { magnet: paintMagnet, shield: paintShield, boots: paintBoots, double: paintDouble };
  /** The zone's name in its pill, with a dot in the colour of the hour. */
  function zonePill(Z) { $('zoneName').textContent = Z.name; $('zone').style.setProperty('--zc', Z.pip); }
  function hud(force) {
    const set = (id, v) => { if (force || shown[id] !== v) { shown[id] = v; $(id).textContent = v; } };
    const best = Meta.save.best;
    set('score', score.toLocaleString()); set('coins', String(coins));
    const g2 = $('goalBar'), goal = $('goalTxt');
    if (best > 0) { const k = clamp(score / best, 0, 1); g2.style.width = `calc(${k * 100}% - ${k * 6}px)`; set('goalTxt', score > best ? 'New best!' : `Best ${best.toLocaleString()}`); goal.parentElement.classList.toggle('done', score > best); }
    else { g2.style.width = '0'; set('goalTxt', 'First run!'); }
    power('magnet', magnetT > 0, magnetT / magMax, '#e8452e');
    power('double', doubleT > 0, doubleT / dblMax, '#ffc93c');
    power('boots', bootsT > 0, bootsT / bootMax, '#5cb03c');
    power('shield', shieldOn, 1, '#6cc0f0');
  }
  function power(k, on, v, col) {
    let el = powEls[k];
    if (on && !el) {
      el = powEls[k] = document.createElement('div'); el.className = 'power';
      const c = document.createElement('canvas'); c.width = c.height = 68; PAINT[k](c.getContext('2d'), 34, 34, 24);
      el.append(c, document.createElement('i')); el.style.setProperty('--c', col); $('powers').append(el);
    }
    if (!on && el) { el.remove(); delete powEls[k]; }
    if (on) { el.style.setProperty('--v', clamp(v, 0, 1).toFixed(3)); el.classList.toggle('end', k !== 'shield' && v < .25); }
  }

  // ------------------------------------------------------------------ the shop
  let tab = 'runners', idx = 0, tryScarf = 'red';
  function openShop() {
    idx = max(0, Meta.RUNNERS.findIndex((r) => r.id === Meta.save.runner)); tryScarf = Meta.save.scarf;
    renderShop(); show('shop');
  }
  const coinTag = (n) => `<span class="cn"></span>${n.toLocaleString()}`;
  function buyButton(el, owned, inUse, price, useText) {
    el.classList.toggle('dear', !owned && price > Meta.coins());
    el.disabled = inUse;
    el.innerHTML = inUse ? 'In use' : owned ? useText : `Buy ${coinTag(price)}`;
  }
  function renderShop() {
    $('shopCoins').textContent = Meta.coins().toLocaleString();
    for (const b of document.querySelectorAll('#tabs button')) b.setAttribute('aria-checked', String(b.dataset.tab === tab));
    for (const [k, id] of [['runners', 'paneRunners'], ['scarves', 'paneScarves'], ['ups', 'paneUps']]) $(id).hidden = tab !== k;
    $('shopBox').dataset.tab = tab;
    const r = Meta.RUNNERS[idx];
    $('rName').textContent = `${r.name} the ${r.kind}`; $('rNote').textContent = r.note;
    buyButton($('rBtn'), Meta.owns('runner', r.id), Meta.save.runner === r.id, r.price, `Run as ${r.name}`);
    const list = $('scarfList'); list.innerHTML = '';
    for (const sc of Meta.SCARVES) {
      const b = document.createElement('button'); b.className = 'scarf' + (sc.id === tryScarf ? ' on' : '') + (Meta.save.scarf === sc.id ? ' worn' : '');
      const sw = sc.cols.length === 1 ? sc.cols[0] : `repeating-linear-gradient(120deg,${sc.cols.map((c, i) => `${c} ${i * 8}px ${(i + 1) * 8}px`).join(',')})`;
      b.innerHTML = `<i style="background:${sw}"></i><b>${sc.name}</b><small>${Meta.owns('scarf', sc.id) ? (Meta.save.scarf === sc.id ? 'Wearing' : 'Yours') : coinTag(sc.price)}</small>`;
      b.onclick = () => { tryScarf = sc.id; sfx.tick(); renderShop(); };
      list.append(b);
    }
    const sc = Meta.SCARVES.find((x) => x.id === tryScarf);
    buyButton($('sBtn'), Meta.owns('scarf', sc.id), Meta.save.scarf === sc.id, sc.price, `Wear ${sc.name}`);
    const ups = $('upList'); ups.innerHTML = '';
    for (const u of Meta.UPGRADES) {
      const lv = Meta.upLevel(u.id), row = document.createElement('div'); row.className = 'up';
      const c = document.createElement('canvas'); c.width = c.height = 80;
      (u.id === 'luck' ? paintClover : PAINT[u.id])(c.getContext('2d'), 40, 40, 28);
      const now = u.base + u.per * lv, next = lv < Meta.UP_MAX ? u.base + u.per * (lv + 1) : null;
      row.innerHTML = `<div class="ut"><b>${u.name}</b><small>${u.note}: ${fmt(now, u)}${next !== null ? ` → ${fmt(next, u)}` : ''}</small><span class="pips">${'<i></i>'.repeat(Meta.UP_MAX)}</span></div>`;
      row.prepend(c);
      row.querySelectorAll('.pips i').forEach((p, i) => p.classList.toggle('on', i < lv));
      const b = document.createElement('button'); b.className = 'price';
      if (lv >= Meta.UP_MAX) { b.textContent = 'Full'; b.classList.add('full'); }
      else { const cost = Meta.UP_COST[lv]; b.innerHTML = coinTag(cost); b.classList.toggle('dear', cost > Meta.coins()); b.onclick = () => tryBuy('up', u.id); }
      row.append(b); ups.append(row);
    }
  }
  const fmt = (v, u) => (u.unit === 's' ? `${+v.toFixed(1)} s` : `every ${v} m`);
  function paintClover(x, cx, cy, r) {
    x.save(); x.translate(cx, cy); x.strokeStyle = INK; x.lineWidth = r * .1;
    x.strokeStyle = '#3f8a2a'; x.lineWidth = r * .14; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(r * .2, r * .5, r * .1, r * .85); x.stroke();
    x.strokeStyle = INK; x.lineWidth = r * .08;
    for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * PI / 2 + PI / 4); x.fillStyle = i & 1 ? '#5cb03c' : '#6fc24a'; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-r * .55, -r * .2, -r * .4, -r * .75, 0, -r * .5); x.bezierCurveTo(r * .4, -r * .75, r * .55, -r * .2, 0, 0); x.fill(); x.stroke(); x.restore(); }
    x.restore();
  }
  function tryBuy(kind, id) {
    audio();
    if (Meta.buy(kind, id)) { sfx.buy(); renderShop(); titleText(); return; }
    sfx.nope(); const w = $('shopWallet'); w.classList.remove('poor'); void w.offsetWidth; w.classList.add('poor');
  }
  $('rBtn').onclick = () => { const r = Meta.RUNNERS[idx]; if (Meta.owns('runner', r.id)) { Meta.choose('runner', r.id); sfx.tick(); renderShop(); } else tryBuy('runner', r.id); };
  $('sBtn').onclick = () => { if (Meta.owns('scarf', tryScarf)) { Meta.choose('scarf', tryScarf); sfx.tick(); renderShop(); } else tryBuy('scarf', tryScarf); };
  $('prevR').onclick = () => { idx = (idx + Meta.RUNNERS.length - 1) % Meta.RUNNERS.length; sfx.tick(); renderShop(); };
  $('nextR').onclick = () => { idx = (idx + 1) % Meta.RUNNERS.length; sfx.tick(); renderShop(); };
  for (const b of document.querySelectorAll('#tabs button')) b.onclick = () => { tab = b.dataset.tab; sfx.tick(); renderShop(); };
  // the runner trying on what is picked, running on a little patch of lane
  const pv = $('pv'), pg = pv.getContext('2d'); let pvPh = 0;
  function drawPreview(dt) {
    const w = pv.clientWidth, h = pv.clientHeight; if (!w || !h) return;
    if (pv.width !== round(w * DPR) || pv.height !== round(h * DPR)) { pv.width = round(w * DPR); pv.height = round(h * DPR); }
    pg.setTransform(DPR, 0, 0, DPR, 0, 0);
    const hz = h * .42, sky = pg.createLinearGradient(0, 0, 0, hz); sky.addColorStop(0, '#5fb3e6'); sky.addColorStop(1, '#d4ecee');
    pg.fillStyle = sky; pg.fillRect(0, 0, w, hz); pg.fillStyle = '#84c34c'; pg.fillRect(0, hz, w, h - hz);
    pg.fillStyle = '#5fa447'; pg.beginPath(); pg.moveTo(0, hz); for (let x = 0; x <= w; x += 10) pg.lineTo(x, hz - 14 - 10 * sin(x * .02 + 1)); pg.lineTo(w, hz); pg.fill();
    pvPh += dt * 11;
    // the lane comes towards you in bands
    for (let i = 7; i >= 0; i--) {
      const z0 = i - (pvPh * .25) % 1, z1 = z0 + 1, y0 = hz + (h - hz) * (1 / (1 + max(0, z0) * .55)), y1 = hz + (h - hz) * (1 / (1 + z1 * .55));
      const hw0 = w * .42 * (y0 - hz) / (h - hz), hw1 = w * .42 * (y1 - hz) / (h - hz);
      pg.fillStyle = (i + floor(pvPh * .25)) & 1 ? '#e3bd84' : '#dab37a';
      pg.beginPath(); pg.moveTo(w / 2 - hw0, y0); pg.lineTo(w / 2 + hw0, y0); pg.lineTo(w / 2 + hw1, y1); pg.lineTo(w / 2 - hw1, y1); pg.fill();
    }
    pg.fillStyle = 'rgba(40,25,20,.22)'; pg.beginPath(); pg.ellipse(w / 2, h * .9, h * .16, h * .045, 0, 0, TAU); pg.fill();
    const r = Meta.RUNNERS[idx], sc = Meta.SCARVES.find((x) => x.id === (tab === 'scarves' ? tryScarf : Meta.save.scarf));
    drawRunner(pg, w / 2, h * .9, h * .48, { style: r.id, scarf: sc.cols, ph: pvPh, tt: t, air: false, roll: 0, lean: 0 });
  }

  // ------------------------------------------------------------------ buttons
  $('playBtn').onclick = start; $('againBtn').onclick = start; $('homeBtn').onclick = home;
  $('pauseBtn').onclick = pause; $('resumeBtn').onclick = resume; $('restartBtn').onclick = start; $('quitBtn').onclick = home;
  $('shopBtn').onclick = () => { audio(); openShop(); }; $('overShopBtn').onclick = () => { home(); openShop(); };
  $('missionsBtn').onclick = () => { audio(); openMissions(); }; $('mBack').onclick = () => show('title'); $('shopBack').onclick = () => { titleText(); show('title'); };
  const MUTE_ON = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>';
  const MUTE_OFF = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>';
  function icons() {
    $('muteIcon').innerHTML = Snd.muted ? MUTE_OFF : MUTE_ON; $('muteBtn').setAttribute('aria-label', Snd.muted ? 'Unmute sound' : 'Mute sound');
    $('musicBtn').classList.toggle('off', !Snd.musicOn); $('musicBtn').setAttribute('aria-label', Snd.musicOn ? 'Music off' : 'Music on');
  }
  function toggleMute() { audio(); Snd.mute(!Snd.muted); icons(); }
  $('muteBtn').onclick = toggleMute;
  for (const b of document.querySelectorAll('[data-q]')) b.onclick = () => { audio(); sfx.tick(); setGfx(+b.dataset.q, true); };
  $('musicBtn').onclick = () => { audio(); Snd.setMusic(!Snd.musicOn, state === 'play' ? 'play' : 'title'); Meta.save.music = Snd.musicOn; Meta.keep(); icons(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('resize', resize);
  Meta.onSync(() => { titleText(); if (shownScreen() === 'shop') renderShop(); });

  // ------------------------------------------------------------------ the loop
  function frame(now) {
    const dt = min(.05, (now - last) / 1000 || 0); watchFrames(now - last || 0); last = now;
    if (state !== 'paused') update(dt);
    render(state === 'paused' ? 0 : dt);
    if (state === 'play') hud(false);
    if (shownScreen() === 'shop') drawPreview(dt);
    requestAnimationFrame(frame);
  }

  // ?debug: a handle for testing in a browser whose frames do not run (a hidden tab): step the game by hand and read its state
  if (/[?&]debug/.test(location.search)) window.HR = {
    tick(sec, inputs = {}) { for (let i = 0; i < sec * 60; i++) { const k = inputs[i]; if (k) act(k); update(1 / 60); } render(1 / 60); if (state === 'play') hud(false); if (shownScreen() === 'shop') drawPreview(1 / 60); },
    act, start, openShop, openMissions, setGfx,
    get gfx() { return { ...gfx, slowT, slowAcc, slowN, gfxCool }; },
    get s() { return { state, dist: runDist(), speed, px, py, groundY, lane, score, coins, R: { ...R }, obs: obs.map((o) => [o.k, o.l, +(o.s - dist).toFixed(1)]), bootsT, magnetT, doubleT, shieldOn, mult }; },
    set(o) { if ('bootsT' in o) bootsT = o.bootsT; if ('shieldOn' in o) shieldOn = o.shieldOn; if ('runT' in o) runT = o.runT; },
    spawn(kind, l, ahead) { const o = make(kind, l, dist + ahead); if (kind === 'goose') o.vx = 1.4; if (kind === 'tractor' || kind === 'roll') o.v = 6; obs.push(o); return o; },
    clear() { obs = []; items = []; nextRow = dist + 400; },
  };

  // ------------------------------------------------------------------ loading
  const step = (p, txt) => new Promise((r) => { $('loadBar').style.setProperty('--p', p); $('loadTxt').textContent = txt; setTimeout(r, 40); });
  (async () => {
    setGfx(gfx.q); Snd.setMusic(Meta.save.music !== false, 'title'); icons();
    for (const c of document.querySelectorAll('.coinPic')) paintCoin(c.getContext('2d'), 30, 30, 26);
    await step(.15, 'Lacing up');
    try { await Promise.race([document.fonts.load('400 40px "Lilita One"'), new Promise((r) => setTimeout(r, 2500))]); } catch { /* no font, no matter */ }
    await step(.35, 'Painting the hay bales'); obstacleSprites();
    for (let i = 0; i < ZONES.length; i++) { await step(.45 + i * .17, ['Planting the hedgerows', 'Turning the leaves', 'Lighting the lanterns'][i]); ZS[i] = zoneSprites(ZONES[i]); }
    setPalette(ZONES[0], ZONES[0], 0);
    spawnScenery(FAR + 10);
    titleText();
    await step(1, 'Off we go');
    last = performance.now(); requestAnimationFrame(frame);
    setTimeout(() => stage.classList.remove('loading'), 250);
  })();
})();
