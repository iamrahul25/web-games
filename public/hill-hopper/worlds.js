/* Hill Hopper: the looks of Copper Canyon, Frostbite Pass and Quiet Crater. Clover Valley and the brushes are in scene.js.
   Background painters draw in units of 1% of the screen height, TW wide and 100 tall, y down. Props are in metres, y up. */
(function () {
  'use strict';
  const { sin, cos, PI, min, max, abs, floor } = Math, TAU = PI * 2;
  const { sprite, dot, poly, hash, wave, ridge, haze, TW, LOOKS } = Scene;
  const ink = '#2b1b1e', oval = (g, x, y, a, b, f, r = 0) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
  const stroke = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => q.length === 2 ? g[i ? 'lineTo' : 'moveTo'](q[0], q[1]) : g.quadraticCurveTo(...q)); g.stroke(); };
  /** Draw something at x, and again one tile over where it would be cut by the edge. */
  const tiled = (g, x, half, f) => { for (const o of [-TW, 0, TW]) if (x + o > -half && x + o < TW + half) { g.save(); g.translate(x + o, 0); f(); g.restore(); } };
  const boulders = (cols) => [[[-.6, 0], [-.5, .42], [-.1, .62], [.36, .5], [.6, 0]], [[-.45, 0], [-.4, .3], [-.02, .48], [.4, .26], [.48, 0]]].map((p) => sprite(1.4, .9, (g) => { [1, .84, .55].forEach((k, i) => poly(g, p.map(([x, y]) => [x * k + (1 - k) * .12, y * k + (1 - k) * .2]), cols[i])); }));

  // ================================================================== Copper Canyon
  /** A table mountain with flat bands of rock and a skirt of rubble. */
  function mesa(g, x, base, w, h, cols, seed) {
    tiled(g, x, w, () => {
      const edge = (s) => Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [s * w * (.36 + .05 * t + .035 * hash(seed + i, s + 5)), base - h + h * .66 * t]; }), l = edge(-1), r = edge(1);
      const shape = [...l, [-w * .62, base + 1], [w * .62, base + 1], ...r.reverse()]; poly(g, shape, cols[0]); g.save(); g.clip();
      for (let i = 0; i < 7; i++) { g.fillStyle = cols[1 + i % 2]; const y = base - h + h * (.1 + i * .115); g.globalAlpha = .75; g.fillRect(-w, y, w * 2, h * (.03 + .03 * hash(seed, i))); } g.globalAlpha = 1;
      // the side away from the sun
      poly(g, [[-w, base - h - 1], [-w * .1, base - h - 1], [-w * .2, base - h * .4], [-w * .34, base + 2], [-w, base + 2]], cols[3]);
      for (let i = 0; i < 5; i++) { const cx = (-.28 + i * .15) * w; g.fillStyle = cols[3]; g.fillRect(cx, base - h * (.95 - .2 * hash(seed, i + 20)), w * .012, h * .5); }
      g.restore();
    });
  }
  function farMesas(g) {
    const cols = ['#d9a58f', '#e6b99c', '#cf9684', 'rgba(150,100,120,.25)'];
    for (const [x, w, h, s] of [[28, 44, 15, 1], [96, 30, 21, 2], [150, 58, 12, 3], [222, 34, 18, 4], [262, 26, 24, 5], [316, 40, 14, 6]]) mesa(g, x, 69, w, h, cols, s);
    ridge(g, (x) => 68 + wave(x, TW, 4, [[2, 1.2], [5, .8]]), '#e3b294'); haze(g, 50, 80, .7);
  }
  function midButtes(g) {
    const cols = ['#c9663c', '#dd7d49', '#b55534', 'rgba(110,35,50,.3)'];
    for (const [x, w, h, s] of [[54, 40, 22, 11], [176, 28, 27, 12], [205, 52, 15, 13], [306, 34, 24, 14]]) mesa(g, x, 79, w, h, cols, s);
    // a natural arch
    tiled(g, 118, 24, () => { g.fillStyle = '#c9663c'; g.beginPath(); g.moveTo(-17, 80); g.quadraticCurveTo(-16, 59, -5, 57.5); g.quadraticCurveTo(12, 55, 15, 66); g.lineTo(18, 80); g.lineTo(9, 80); g.quadraticCurveTo(9, 64.500, 1, 64); g.quadraticCurveTo(-7, 64, -8, 80); g.fill(); stroke(g, '#e58b57', 1, [-13, 66], [-11, 60, -4, 59.200], [8, 57, 13, 64]); });
    for (let k = 0; k < 2; k++) { const f = (x) => 75 + k * 7 + wave(x, TW, 30 + k, [[3, 2.6], [5, 1.4], [8, .6]]); ridge(g, f, ['#e9a35f', '#e39450'][k]); g.save(); g.clip(); g.fillStyle = 'rgba(180,80,50,.16)'; for (let i = 0; i < 26; i++) { const x = hash(i, k + 3) * TW; g.beginPath(); g.ellipse(x, f(x) + 3 + hash(i, k + 5) * 12, 9 + hash(i, 6) * 12, .8, -.1, 0, TAU); g.fill(); } g.restore(); }
    haze(g, 76, 100, .35);
  }
  function saguaro(g, s, cols) {
    const arm = (d, y0, x, y1) => [[0, y0], [d * x, y0, d * x, y0 + .35], [d * x, y1]];
    for (const [c, w, o] of [[cols[0], 1, 0], [cols[1], .72, .05], [cols[2], .22, .13]]) { stroke(g, c, .46 * w * s, [o * s, 0], [o * s, 2.9 * s]); for (const a of [arm(-1, 1.1, .62, 2.05), arm(1, 1.5, .6, 2.45)]) stroke(g, c, .3 * w * s, ...a.map((p) => p.map((v, i) => v * s + (i % 2 ? 0 : o * s * .7)))); }
  }
  function nearDunes(g) {
    const f = (x) => 82 + wave(x, TW, 51, [[2, 3.6], [4, 2.2], [7, .8]]);
    for (let i = 0; i < 15; i++) { const x = 8 + i * 22 + hash(i, 1) * 9, k = 1.5 + hash(i, 2) * 1.1; g.save(); g.translate(x, f(x) + 1.5); g.scale(k, -k); g.lineCap = 'round'; saguaro(g, .95, ['#4f7a4c', '#6c9a55', '#93b968']); g.restore(); }
    const q = g.createLinearGradient(0, 74, 0, 100); q.addColorStop(0, '#f1b469'); q.addColorStop(1, '#d88a48'); ridge(g, f, q); g.save(); g.clip();
    // wind ripples
    g.strokeStyle = 'rgba(190,95,50,.28)'; g.lineWidth = .5; for (let k = 1; k < 7; k++) { g.beginPath(); for (let x = 0; x <= TW; x += 2) g[x ? 'lineTo' : 'moveTo'](x, f(x) + k * 2.6 + sin(x / TW * TAU * 23 + k) * .5); g.stroke(); } g.restore();
  }
  function desertProps() {
    const C = ['#2f5f3d', '#4c8a4a', '#8fbf5e'], p = {};
    p.saguaro = [0, 1].map((s) => sprite(2.4, 3.8, (g) => {
      if (s) { g.scale(-1, 1); } saguaro(g, s ? 1.12 : .95, C); g.strokeStyle = 'rgba(30,70,45,.5)'; g.lineWidth = .03; for (const x of [-.1, .02]) { g.beginPath(); g.moveTo(x, .1); g.lineTo(x, 2.7); g.stroke(); }
      if (s) for (const [x, y] of [[0, 3.48], [.1, 3.42], [-.09, 3.42]]) dot(g, x, y, .08, '#ff8fb0');
    }));
    p.barrel = [sprite(1.2, 1, (g) => { for (const [x, r] of [[-.22, .34], [.28, .25]]) { oval(g, x, r * .9, r, r, C[0]); oval(g, x + r * .1, r, r * .8, r * .85, C[1]); g.strokeStyle = C[0]; g.lineWidth = .035; for (let i = -2; i < 3; i++) { g.beginPath(); g.ellipse(x, r * .9, abs(i) * r * .38 + .01, r * .95, 0, i < 0 ? PI / 2 : -PI / 2, i < 0 ? PI * 1.5 : PI / 2); g.stroke(); } dot(g, x, r * 1.85, .07, '#ffd23e'); dot(g, x + .07, r * 1.8, .05, '#ff9c3a'); } })];
    p.agave = [sprite(1.7, 1.1, (g) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = (i + k * .5) / 8.5 * PI, l = .75 - k * .15; poly(g, [[-.06, 0], [cos(a) * l, .05 + sin(a) * l * 1.1], [.08, .02]], k ? '#9cc7a0' : '#5f9277'); } })];
    p.tumble = [sprite(1, .9, (g) => { g.translate(0, .4); g.strokeStyle = '#a97a45'; for (let i = 0; i < 13; i++) { g.lineWidth = .02 + .015 * hash(i, 1); g.strokeStyle = i % 3 ? '#b98a50' : '#8a5f34'; g.beginPath(); g.ellipse(0, 0, .16 + .24 * hash(i, 2), .16 + .24 * hash(i, 3), hash(i, 4) * 3, hash(i, 5) * 6, hash(i, 5) * 6 + 4.5); g.stroke(); } })];
    p.rock = boulders(['#9a4b32', '#c46a41', '#e39763']);
    p.stack = [sprite(2, 2.9, (g) => { [[0, .42, .82, .46], [.08, 1.15, .62, .38], [-.06, 1.75, .74, .3], [.06, 2.3, .4, .32]].forEach(([x, y, a, b]) => { oval(g, x, y, a, b, '#9a4b32'); oval(g, x + .07, y + .06, a * .85, b * .78, '#c96e43'); oval(g, x + .16, y + .13, a * .5, b * .36, '#eba36c'); }); })];
    p.skull = [sprite(1.4, .8, (g) => { stroke(g, '#d9c6a0', .11, [-.1, .42], [-.5, .4, -.55, .72]); stroke(g, '#d9c6a0', .11, [.1, .42], [.5, .4, .55, .72]); g.fillStyle = '#fff3d9'; g.beginPath(); g.moveTo(-.2, .5); g.quadraticCurveTo(0, .6, .2, .5); g.lineTo(.1, .12); g.quadraticCurveTo(0, .02, -.1, .12); g.fill(); dot(g, -.09, .37, .055, '#5a3a2c'); dot(g, .09, .37, .055, '#5a3a2c'); })];
    p.grass = [sprite(.8, .6, (g) => { for (let i = 0; i < 9; i++) { const a = PI / 2 + (i - 4) * .2; stroke(g, i % 2 ? '#d6b04e' : '#b58a38', .03, [(i - 4) * .02, 0], [cos(a) * .2, .25, cos(a) * .42, sin(a) * .5]); } })];
    p.garage = [sprite(7, 4.6, (g) => {
      // a roadside garage of sun-baked clay
      const b = (x, y, w, h, c, r = .08) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
      for (let i = 0; i < 6; i++) { stroke(g, '#7a4a2e', .16, [-2.9 + i * 1.15, 2.9], [-2.75 + i * 1.15, 2.83]); } b(-3.1, 0, 6.2, 3.2, '#c87a4c'); b(-3, 0, 6.1, 3.1, '#e39a66'); b(-3.2, 3.02, 6.4, .3, '#f2b680'); b(-3.1, 0, 1.6, 3, 'rgba(150,70,50,.25)');
      b(-1.3, 0, 2.9, 2.2, '#8f4a32'); b(-1.18, 0, 2.66, 2.1, '#3c2324'); for (let i = 0; i < 3; i++) b(-1.18, 1.75 + i * .12, 2.66, .07, '#6d7d86', .02); b(1.95, 1.1, .75, .75, '#8f4a32'); b(2.02, 1.17, .61, .61, '#7cc3c9'); stroke(g, '#8f4a32', .06, [2.32, 1.15], [2.32, 1.8]);
      g.strokeStyle = '#5a3a2c'; g.lineWidth = .08; g.beginPath(); g.moveTo(-1.5, 3.3); g.lineTo(-1.5, 3.6); g.moveTo(1.5, 3.3); g.lineTo(1.5, 3.6); g.stroke(); b(-1.9, 3.45, 3.8, .95, '#5a3a2c', .12); b(-1.82, 3.53, 3.64, .79, '#2f9a93', .1); g.save(); g.scale(.0125, -.0125); g.font = '44px "Lilita One", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6'; g.fillText('GARAGE', 0, -312); g.restore();
    }, .3)];
    return p;
  }
  function desertPlants(i, big, small, T) {
    const x = i * 2.2 + hash(i, 1) * 1.6, r = hash(i, 2), p = hash(i, 5), k = hash(i, 6), zone = hash(floor(i / 8), 3); if (x < 7) { if (x < -12) big.push(['saguaro', x, p, 1 + .3 * k]); return; }
    const c = zone < .45 ? .3 : .14; if (r < c) big.push(['saguaro', x, p, .8 + .45 * k]); else if (r < c + .07) big.push(['stack', x, 0, .7 + .6 * k]); else if (r < c + .17) big.push(['agave', x, 0, .8 + .5 * k]); else if (r < c + .25) big.push(['barrel', x, 0, .8 + .5 * k]); else if (r > .93) small.push(['tumble', x, p, .8 + .5 * k]); else if (r > .86) small.push(['rock', x, p, .7 + .6 * k]); else if (r > .84 && abs(T.slope(x)) < .3) small.push(['skull', x, 0, 1]);
    for (let q = 0; q < 2; q++) if (hash(i, 20 + q) < .4) small.push(['grass', i * 2.2 + hash(i, 30 + q) * 2.2, 0, .7 + .6 * hash(i, 50 + q)]);
  }
  LOOKS.desert = {
    layers: () => [[.035, farMesas], [.1, midButtes], [.2, nearDunes]], props: desertProps, plants: desertPlants, start: ['garage', -7],
    sky: ['#3f86c4', '#8cc4d0', '#f6dcab', '#ffc486'], sun: [.7, .24], glow: '255,240,190', haze: '250,214,170', under: ['rgb(250,214,170)', '#e39a5c', '#d88a48'], near: ['#f1b469', '#d88a48'],
    clouds: ['#f3cfae', '#fbe6cf', '#fff7ea'], birds: true, weather: 'sand', grass: ['#ffe0a1', '#f3bd6e', '#e2a052', '#c57f3c'], turf: [1, .5], blades: 0, deep: '70,15,20',
    soil: ['#c4683c', '#b55a35', '#8f412b', '#6b2c22'], stones: ['#d58a5c', '#a85c40', '#e0a273'], blots: ['225,130,80', '110,40,35'], dust: '240,200,140', clods: ['#e2a052', '#b55a35'],
  };

  // ================================================================== Frostbite Pass
  function peaks(g) {
    for (let k = 0; k < 2; k++) {
      const n = 9 + k * 4, w = TW / n, base = 78, rock = ['#9aa9d6', '#8093c8'][k], dark = ['#8596c9', '#6b80b8'][k];
      for (let i = 0; i < n; i++) {
        const x = (i + .5) * w + (hash(i, k) - .5) * 8, h = (k ? 17 : 27) + hash(i, k + 4) * 13, hw = w * (.85 + .4 * hash(i, k + 8)), top = base + k * 4 - h;
        tiled(g, x, hw, () => {
          poly(g, [[0, top], [hw, base + 14], [-hw, base + 14]], rock); poly(g, [[0, top], [hw * .12, top + h * .5], [-hw * .1, base + 14], [-hw, base + 14]], dark);
          // a ragged cap of snow, in the light on one side
          const cap = h * (.36 + .14 * hash(i, k + 12)), m = hw * cap / (h + 14); poly(g, [[0, top], [m, top + cap], [m * .62, top + cap * .8], [m * .3, top + cap * 1.12], [0, top + cap * .78], [-m * .35, top + cap * 1.1], [-m * .65, top + cap * .8], [-m, top + cap]], '#ffffff'); poly(g, [[0, top], [m * .1, top + cap * .6], [0, top + cap * .78], [-m * .35, top + cap * 1.1], [-m * .65, top + cap * .8], [-m, top + cap]], '#cfdcf5');
        });
      }
    }
    haze(g, 55, 88, .85);
  }
  function fir(g, x, y, h, cols, snow) { for (let i = 0; i < 4; i++) { const t = i / 4, w = h * .3 * (1 - t * .72), y0 = y - h * (.12 + t * .62), y1 = y0 - h * .38; poly(g, [[x - w, y0], [x, y1], [x + w, y0], [x, y0 + h * .05]], cols[0]); poly(g, [[x, y1], [x + w, y0], [x, y0 + h * .05]], cols[1]); if (snow) poly(g, [[x - w * .55, y0 - h * .17], [x, y1], [x + w * .55, y0 - h * .17], [x + w * .2, y0 - h * .13], [x, y0 - h * .19], [x - w * .25, y0 - h * .12]], snow); } }
  function firHills(g) {
    for (let k = 0; k < 2; k++) {
      const f = (x) => 70 + k * 8 + wave(x, TW, 60 + k, [[2, 3.4], [5, 2], [9, .8]]), cols = [['#7f9fc9', '#92b1d8'], ['#5c86ab', '#719bbd']][k];
      for (let i = 0; i < 70 - k * 12; i++) { const n = 70 - k * 12, x = 4 + (i + hash(i, k) * .8) * 332 / n; if (hash(floor(i / 4), k + 3) < .22) continue; fir(g, x, f(x) + 1.5, (5 + 4 * hash(i, k + 7)) * (1 + k * .35), cols, k ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.5)'); }
      ridge(g, f, ['#cfdff5', '#dfeafa'][k]);
      haze(g, 72 + k * 8, 104, .45);
    }
    // a lodge with its lights on
    for (const [x, s] of [[92, 1.1], [246, 1.35]]) { g.save(); g.translate(x, 79 + wave(x, TW, 61, [[2, 3.4], [5, 2], [9, .8]])); g.scale(s, s); g.fillStyle = '#7b5140'; g.fillRect(-3.5, -3.2, 7, 4); g.fillStyle = '#5e3c32'; g.fillRect(-3.5, -3.2, 2.4, 4); poly(g, [[-4.6, -3], [-2, -6.4], [2.6, -6.4], [4.6, -3]], '#ffffff'); poly(g, [[-4.6, -3], [-2, -6.4], [-1, -6.4], [-3.2, -3]], '#cbdaf2'); g.fillStyle = '#ffd86b'; g.fillRect(-.2, -2.3, 1.2, 1.2); g.fillRect(1.6, -2.3, 1.2, 1.2); g.fillStyle = '#5e3c32'; g.fillRect(1.2, -8, 1, 2.2); g.restore(); }
  }
  function snowHills(g) {
    const f = (x) => 82 + wave(x, TW, 71, [[2, 3.2], [3, 2.2], [7, 1]]);
    for (let i = 0; i < 34; i++) { if (hash(floor(i / 3), 4) < .3) continue; const x = 8 + i * 324 / 34 + hash(i, 2) * 5; fir(g, x, f(x) + 2, 10 + 7 * hash(i, 3), ['#2f6270', '#3f7a82'], '#f7fbff'); }
    const q = g.createLinearGradient(0, 74, 0, 100); q.addColorStop(0, '#ffffff'); q.addColorStop(.4, '#e3eefb'); q.addColorStop(1, '#bcd2ef'); ridge(g, f, q); g.save(); g.clip(); g.fillStyle = 'rgba(140,170,220,.22)'; for (let i = 0; i < 60; i++) { const x = hash(i, 14) * TW; g.beginPath(); g.ellipse(x, f(x) + 3 + hash(i, 15) * 15, 4 + hash(i, 16) * 9, .5, -.05, 0, TAU); g.fill(); } g.restore();
  }
  function snowProps() {
    const p = {}, pine = (h, cols) => (g) => {
      g.fillStyle = '#5d4034'; g.fillRect(-.13, 0, .26, h * .2);
      for (let i = 0; i < 5; i++) {
        const t = i / 5, w = h * .27 * (1 - t * .75), y0 = h * (.1 + t * .68), y1 = y0 + h * .3, tips = 5;
        const skirt = (m, dy) => { const q = [[0, y1 + dy * .3]]; for (let j = 0; j <= tips * 2; j++) { const u = 1 - j / tips; q.push([u * w * m, y0 + dy + (j % 2 ? .12 : 0) + abs(u) * -.06]); } return q; };
        poly(g, skirt(1, 0), cols[0]); g.save(); g.beginPath(); g.rect(0, 0, h, h + 1); g.clip(); poly(g, skirt(.96, .04), cols[1]); g.restore();
        poly(g, [[0, y1 + .04], [w * .74, y0 + h * .085], [w * .5, y0 + h * .11], [w * .28, y0 + h * .06], [0, y0 + h * .115], [-w * .3, y0 + h * .065], [-w * .52, y0 + h * .11], [-w * .74, y0 + h * .085]], '#ffffff'); poly(g, [[0, y1 + .04], [0, y0 + h * .115], [-w * .3, y0 + h * .065], [-w * .52, y0 + h * .11], [-w * .74, y0 + h * .085]], '#d5e4f7');
      }
    };
    p.pine = [sprite(3.4, 5.8, pine(5.4, ['#1f5358', '#2f7370'])), sprite(3, 4.8, pine(4.5, ['#24605c', '#3a8578']))]; p.sapling = [sprite(1.6, 2.3, pine(2.1, ['#2a6a60', '#459180']))];
    p.snowman = [sprite(1.6, 2.3, (g) => { for (const [y, r] of [[.5, .56], [1.2, .4], [1.72, .28]]) { dot(g, 0, y, r, '#c4d7f0'); dot(g, r * .12, y + r * .1, r * .87, '#ffffff'); } stroke(g, '#6b4a3c', .05, [-.34, 1.25], [-.75, 1.55]); stroke(g, '#6b4a3c', .05, [.36, 1.25], [.76, 1.62]); poly(g, [[.04, 1.74], [.42, 1.68], [.05, 1.64]], '#ff8a3a'); for (const [x, y] of [[-.06, 1.82], [.13, 1.82], [.06, 1.3], [.06, 1.1]]) dot(g, x, y, .035, ink); g.fillStyle = '#e8452e'; g.beginPath(); g.roundRect(-.3, 1.42, .62, .13, .06); g.fill(); g.fillRect(-.22, 1.1, .13, .38); g.fillStyle = '#3a3550'; g.fillRect(-.34, 1.95, .68, .07); g.fillRect(-.2, 2, .4, .3); })];
    p.rock = [0, 1].map((s) => sprite(1.4, .9, (g) => { const q = s ? [[-.6, 0], [-.5, .42], [-.1, .62], [.36, .5], [.6, 0]] : [[-.5, 0], [-.4, .32], [0, .5], [.4, .28], [.5, 0]]; poly(g, q, '#66789b'); poly(g, q.map(([x, y]) => [x * .8 + .05, y * .85]), '#8799ba'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(s ? -.02 : 0, s ? .52 : .4, .4, .15, s ? .08 : 0, 0, TAU); g.fill(); }));
    p.crystal = [sprite(1.2, 1.2, (g) => { for (const [x, h, a, w] of [[-.2, .7, .35, .13], [.2, .62, -.4, .12], [0, 1, 0, .16]]) { g.save(); g.translate(x * .5, 0); g.rotate(a); poly(g, [[-w, 0], [-w, h * .75], [0, h], [w, h * .75], [w, 0]], '#8fd0f0'); poly(g, [[0, 0], [0, h], [w, h * .75], [w, 0]], '#c9f0ff'); poly(g, [[-w, 0], [-w, h * .75], [-w * .5, h * .87], [-w * .5, 0]], '#63b3de'); g.restore(); } })];
    p.logs = [sprite(1.9, 1.1, (g) => { for (const [x, y] of [[-.52, .25], [0, .25], [.52, .25], [-.26, .68], [.26, .68]]) { dot(g, x, y, .26, '#5d4034'); dot(g, x, y, .21, '#d9a56c'); g.strokeStyle = '#b07c48'; g.lineWidth = .025; g.beginPath(); g.arc(x, y, .12, 0, TAU); g.stroke(); } g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, .95, .52, .13, 0, 0, TAU); g.fill(); })];
    p.drift = [sprite(2.4, .7, (g) => { oval(g, 0, 0, 1.1, .42, '#c4d7f0'); oval(g, .12, .03, .92, .36, '#ffffff'); })];
    p.cabin = [sprite(6.6, 5, (g) => {
      for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#8a5a42' : '#7b4e3a'; g.beginPath(); g.roundRect(-2.8, i * .38, 5.6, .37, .15); g.fill(); } for (const x of [-2.8, 2.5]) for (let i = 0; i < 7; i++) dot(g, x + .15, i * .38 + .18, .19, '#c08a5c');
      g.fillStyle = '#6a3f30'; g.fillRect(1.3, 3, .6, 1.5); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(1.2, 4.4, .8, .22, .1); g.fill(); poly(g, [[-3.3, 2.4], [0, 4.5], [3.3, 2.4]], '#5d3a2e'); stroke(g, '#c3d6f0', .5, [-3.2, 2.5], [0, 4.5], [3.2, 2.5]); stroke(g, '#ffffff', .34, [-3.15, 2.6], [0, 4.6], [3.15, 2.6]);
      for (let i = 0; i < 9; i++) poly(g, [[-3 + i * .7, 2.35], [-2.85 + i * .7, 1.95 - .25 * hash(i, 3)], [-2.75 + i * .7, 2.35]], '#d9efff'); g.fillStyle = '#3c2522'; g.fillRect(-1.6, 0, 2.5, 2.05); stroke(g, '#e9c08a', .12, [-1.66, 0], [-1.66, 2.1], [.96, 2.1], [.96, 0]); g.fillStyle = '#ffd86b'; g.fillRect(1.45, .95, .75, .75); stroke(g, '#e9c08a', .09, [1.45, .95], [2.2, .95], [2.2, 1.7], [1.45, 1.7], [1.45, .95]); stroke(g, '#e9c08a', .06, [1.82, .95], [1.82, 1.7]);
    }, .3)];
    return p;
  }
  function snowPlants(i, big, small, T) {
    const x = i * 2.2 + hash(i, 1) * 1.6, r = hash(i, 2), p = hash(i, 5), k = hash(i, 6), zone = hash(floor(i / 8), 3); if (x < 7) { if (x < -12) big.push(['pine', x, p, 1 + .25 * k]); return; }
    const c = zone < .5 ? .44 : .16; if (r < c) big.push(['pine', x, p, .75 + .45 * k]); else if (r < c + .14) big.push(['sapling', x, 0, .7 + .6 * k]); else if (r > .965 && abs(T.slope(x)) < .25) big.push(['snowman', x, 0, 1]); else if (r > .93 && abs(T.slope(x)) < .3) big.push(['logs', x, 0, .9]); else if (r > .87) small.push(['rock', x, p, .7 + .6 * k]); else if (r > .83) small.push(['crystal', x, 0, .6 + .5 * k]);
    if (hash(i, 20) < .3) small.push(['drift', i * 2.2 + 1, 0, .5 + .6 * hash(i, 21)]);
  }
  LOOKS.snow = {
    layers: () => [[.035, peaks], [.1, firHills], [.2, snowHills]], props: snowProps, plants: snowPlants, start: ['cabin', -6.8],
    sky: ['#5f82cc', '#9db7ea', '#e2dcf4', '#ffe0d6'], sun: [.72, .26], glow: '255,236,226', haze: '226,232,248', under: ['rgb(226,232,248)', '#dfe8f8', '#bcd2ef'], near: ['#ffffff', '#bcd2ef'],
    clouds: ['#b9c8ea', '#dde5f7', '#ffffff'], weather: 'snow', grass: ['#ffffff', '#f3f8ff', '#d3e3f7', '#a3bfe3'], turf: [1.25, .8], blades: 0, deep: '22,24,60',
    soil: ['#6f7ea6', '#62719b', '#4c5a83', '#39456b'], stones: ['#93a2c6', '#7c8bb2', '#a9b8d8'], blots: ['130,150,195', '45,55,95'], dust: '244,249,255', clods: ['#ffffff', '#b9cfee'],
  };

  // ================================================================== Quiet Crater
  function stars(g, W, H, u) {
    for (let i = 0; i < 190; i++) { const r = .35 + 1.1 * hash(i, 3) ** 4, x = hash(i, 1) * W, y = hash(i, 2) ** 1.3 * H * .8; g.globalAlpha = .35 + .65 * hash(i, 4); dot(g, x, y, r * max(.8, u * .16), ['#ffffff', '#cfe0ff', '#ffe9c9'][i % 3]); } g.globalAlpha = 1;
    g.save(); g.translate(W * .4, H * .22); g.rotate(-.35); for (let i = 0; i < 26; i++) { const x = (hash(i, 7) - .5) * W * 1.3, r = (7 + 14 * hash(i, 8)) * u, q = g.createRadialGradient(x, 0, 0, x, 0, r); q.addColorStop(0, 'rgba(150,130,230,.09)'); q.addColorStop(1, 'rgba(150,130,230,0)'); g.fillStyle = q; g.fillRect(x - r, -r, r * 2, r * 2); } g.restore();
    // home, low over the hills
    const x = W * .72, y = H * .24, r = 10.5 * u, h = g.createRadialGradient(x, y, r * .9, x, y, r * 1.6); h.addColorStop(0, 'rgba(110,190,255,.5)'); h.addColorStop(1, 'rgba(110,190,255,0)'); g.fillStyle = h; g.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); g.fillStyle = '#2f7fd0'; g.fillRect(x - r, y - r, r * 2, r * 2); const land = (a, b, w, q, t) => oval(g, x + a * r, y + b * r, w * r, q * r, '#63b75c', t); land(-.4, -.35, .42, .3, .4); land(-.2, .1, .22, .42, -.3); land(.45, -.1, .3, .4, .2); land(.35, .55, .3, .18, 0); g.fillStyle = 'rgba(255,255,255,.85)'; for (const [a, b, w] of [[-.1, -.72, .6], [.3, -.3, .4], [-.55, .4, .42], [.2, .25, .5], [0, .86, .5]]) { g.beginPath(); g.ellipse(x + a * r, y + b * r, w * r, r * .07, -.15, 0, TAU); g.fill(); } g.fillStyle = 'rgba(5,8,40,.5)'; g.beginPath(); g.arc(x, y, r * 1.02, 0, TAU); g.arc(x + r * .34, y - r * .26, r * 1.06, 0, TAU, true); g.fill(); g.restore();
  }
  const pocks = (g, f, n, seed, dark, light, s) => { for (let i = 0; i < n; i++) { const x = hash(i, seed) * TW, r = (1 + 3.4 * hash(i, seed + 1) ** 2) * s, y = f(x) + r * .4 + 2 + hash(i, seed + 2) * 17; tiled(g, x, r, () => { oval(g, 0, y, r, r * .34, light); oval(g, r * .06, y + r * .07, r * .86, r * .25, dark); }); } };
  function farRim(g) { const f = (x) => 57 + wave(x, TW, 81, [[3, 4], [7, 2.4], [17, 1]]) - 5 * abs(sin(x / TW * PI * 5)); ridge(g, f, '#3d4268'); g.save(); g.clip(); for (let x = -8; x < TW; x += 10) poly(g, [[x, f(max(0, x)) - 2], [x + 12, f(min(TW, x + 5)) + 22], [x + 3, f(max(0, x)) + 24]], 'rgba(130,140,200,.13)'); g.restore(); haze(g, 60, 92, .75); }
  function midRim(g) {
    for (let k = 0; k < 2; k++) { const f = (x) => 69 + k * 7 + wave(x, TW, 85 + k, [[2, 3.2], [5, 2.2], [11, .8]]) - 2.4 * abs(sin(x / TW * PI * (7 + k * 2) + 1)); ridge(g, f, ['#5b6189', '#71779e'][k]); g.save(); g.clip(); pocks(g, f, 34, 90 + k * 4, ['#4a5078', '#5c628a'][k], ['#7a81a8', '#959bbd'][k], 1.1); g.restore(); }
    // the base
    for (const x of [84, 232]) { const y = 77 + wave(x, TW, 86, [[2, 3.2], [5, 2.2], [11, .8]]) - 2.4 * abs(sin(x / TW * PI * 9 + 1)); for (const [o, r] of [[-5, 4.2], [4, 5.6]]) { g.fillStyle = '#c9cfe6'; g.beginPath(); g.arc(x + o, y + 1, r, PI, TAU); g.fill(); g.fillStyle = '#8c93b6'; g.beginPath(); g.arc(x + o, y + 1, r, PI, PI * 1.45); g.lineTo(x + o - r * .2, y + 1); g.fill(); g.fillStyle = '#ffd86b'; for (const q of [-.3, .1, .5]) g.fillRect(x + o + q * r, y - r * .35, r * .18, r * .22); } stroke(g, '#c9cfe6', .5, [x + 11, y + 1], [x + 11, y - 9]); dot(g, x + 11, y - 9.3, .8, '#ff6a52'); }
    haze(g, 78, 106, .4);
  }
  function nearRim(g) { const f = (x) => 83 + wave(x, TW, 95, [[2, 3], [4, 2], [9, .8]]), q = g.createLinearGradient(0, 76, 0, 100); q.addColorStop(0, '#a3a8c4'); q.addColorStop(1, '#6d7298'); ridge(g, f, q); g.save(); g.clip(); pocks(g, f, 44, 110, '#777da2', '#c3c8de', 1.5); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = .7; g.beginPath(); for (let x = 0; x <= TW; x += 2) g[x ? 'lineTo' : 'moveTo'](x, f(x) + .4); g.stroke(); g.restore(); }
  function moonProps() {
    const p = {}; p.rock = boulders(['#6a6f90', '#979cba', '#c7cbe0']);
    p.boulder = [sprite(2.6, 2, (g) => { const q = [[-1.1, 0], [-1, .8], [-.45, 1.5], [.4, 1.6], [1, .9], [1.15, 0]]; [['#5d6284', 1], ['#8a8fae', .86], ['#b5b9d2', .6]].forEach(([c, k]) => poly(g, q.map(([x, y]) => [x * k + (1 - k) * .3, y * k + (1 - k) * .5]), c)); for (const [x, y, r] of [[-.3, .7, .22], [.35, .45, .15], [.2, 1.15, .13]]) { oval(g, x, y, r, r * .8, '#7a7f9f'); oval(g, x - .02, y + .03, r * .75, r * .55, '#5d6284'); } })];
    p.crystal = [['#7b4be0', '#a884ff', '#d9c9ff'], ['#1f9ea8', '#4fd6d6', '#c2fff5']].map((c) => sprite(1.8, 1.9, (g) => { const h0 = g.createRadialGradient(0, .5, 0, 0, .5, .9); h0.addColorStop(0, c[1] + '88'); h0.addColorStop(1, c[1] + '00'); g.fillStyle = h0; g.fillRect(-.9, -.1, 1.8, 1.9); for (const [x, h, a, w] of [[-.28, .9, .42, .15], [.3, .8, -.48, .14], [.1, 1.1, -.14, .15], [-.04, 1.5, .08, .2]]) { g.save(); g.translate(x * .5, 0); g.rotate(a); poly(g, [[-w, 0], [-w, h * .78], [0, h], [w, h * .78], [w, 0]], c[1]); poly(g, [[-w, 0], [-w, h * .78], [0, h], [-w * .2, h * .74], [-w * .2, 0]], c[0]); poly(g, [[w * .45, 0], [w * .45, h * .85], [w, h * .78], [w, 0]], c[2]); g.restore(); } }));
    p.dish = [sprite(2.4, 2.9, (g) => { stroke(g, '#7e84a6', .1, [-.5, 0], [0, 1.2], [.5, 0]); stroke(g, '#7e84a6', .08, [-.26, .55], [.26, .55]); g.save(); g.translate(0, 1.5); g.rotate(.55); g.fillStyle = '#e9ecf7'; g.beginPath(); g.ellipse(0, 0, .95, .5, 0, PI, TAU); g.fill(); oval(g, 0, 0, .95, .17, '#a7adc9'); stroke(g, '#7e84a6', .05, [0, 0], [0, .8]); dot(g, 0, .85, .08, '#ff6a52'); g.restore(); })];
    p.flag = [sprite(1.7, 2.6, (g) => { stroke(g, '#d9ddec', .07, [-.6, 0], [-.6, 2.4], [.7, 2.4]); poly(g, [[-.58, 2.36], [.66, 2.36], [.66, 1.55], [-.58, 1.55]], '#f4632f'); dot(g, .04, 1.9, .16, '#fff3d6'); for (const [x, y] of [[-.14, 2.06], [-.05, 2.15], [.12, 2.15], [.21, 2.06]]) dot(g, x, y, .06, '#fff3d6'); })];
    p.crater = [sprite(3, .8, (g) => { oval(g, 0, .08, 1.35, .3, '#c7cbe0'); oval(g, 0, .07, 1.12, .2, '#6a6f90'); })];
    p.beacon = [sprite(.9, 1.7, (g) => { stroke(g, '#7e84a6', .09, [0, 0], [0, 1.2]); const q = g.createRadialGradient(0, 1.3, 0, 0, 1.3, .45); q.addColorStop(0, 'rgba(120,255,230,.9)'); q.addColorStop(1, 'rgba(120,255,230,0)'); g.fillStyle = q; g.fillRect(-.45, .85, .9, .9); dot(g, 0, 1.3, .13, '#c2fff5'); })];
    p.hangar = [sprite(7.4, 5, (g) => {
      const q = g.createLinearGradient(-3.3, 0, 3.3, 0); q.addColorStop(0, '#7a80a3'); q.addColorStop(.6, '#c9cfe6'); q.addColorStop(1, '#f2f4fc'); g.fillStyle = q; g.beginPath(); g.moveTo(-3.3, 0); g.lineTo(-3.3, .5); g.arc(0, .5, 3.3, PI, 0, true); g.lineTo(3.3, 0); g.fill();
      g.strokeStyle = 'rgba(70,76,115,.5)'; g.lineWidth = .05; for (const k of [.38, .75]) { g.beginPath(); g.ellipse(0, .5, 3.3 * k, 3.3, 0, 0, PI); g.stroke(); } g.beginPath(); g.moveTo(-2.75, 2.3); g.lineTo(2.75, 2.3); g.stroke();
      g.fillStyle = '#f4632f'; g.beginPath(); g.roundRect(-1.75, 0, 3.5, 2.35, [0, 0, .5, .5]); g.fill(); g.fillStyle = '#1b1d38'; g.beginPath(); g.roundRect(-1.5, 0, 3, 2.1, [0, 0, .4, .4]); g.fill(); for (const x of [-1.1, 0, 1.1]) dot(g, x, 2.23, .06, '#fff0b0'); dot(g, 0, 3.05, .36, '#4a5078'); dot(g, 0, 3.05, .27, '#8fe3f5'); stroke(g, '#d9ddec', .07, [1.5, 3.4], [1.5, 4.6]); dot(g, 1.5, 4.65, .11, '#ff6a52');
    }, .3)];
    return p;
  }
  function moonPlants(i, big, small, T) {
    const x = i * 2.2 + hash(i, 1) * 1.6, r = hash(i, 2), p = hash(i, 5), k = hash(i, 6), flat = abs(T.slope(x)) < .28; if (x < 7) { if (x < -12) big.push(['boulder', x, 0, .9 + .5 * k]); return; }
    if (r < .08) big.push(['boulder', x, 0, .6 + .7 * k]); else if (r < .22) big.push(['crystal', x, p, .6 + .7 * k]); else if (r < .25 && flat) big.push(['dish', x, 0, 1]); else if (r < .275 && flat) big.push(['flag', x, 0, 1]); else if (r < .33) big.push(['beacon', x, 0, 1]); else if (r > .9) small.push(['rock', x, p, .6 + .6 * k]); else if (r > .8) small.push(['crater', x, 0, .6 + .6 * k]);
    if (hash(i, 20) < .35) small.push(['rock', i * 2.2 + hash(i, 21), hash(i, 22), .25 + .3 * hash(i, 23)]);
  }
  LOOKS.moon = {
    layers: () => [[.03, farRim], [.085, midRim], [.18, nearRim]], props: moonProps, plants: moonPlants, start: ['hangar', -7.4], still: true, heavens: stars,
    sky: ['#070818', '#10132f', '#23264f', '#3d3f74'], sun: [.2, .1], glow: '150,150,230', halo: [[0, .16], [.5, .06], [1, 0]], haze: '86,90,140', under: ['rgb(80,84,132)', '#71779e', '#6d7298'], near: ['#a3a8c4', '#6d7298'],
    grass: ['#f1f3fb', '#c9cde0', '#a6abc6', '#7d82a3'], turf: [.85, .45], blades: 0, deep: '18,16,50',
    soil: ['#7d82a3', '#6f7496', '#565a7d', '#3f4264'], stones: ['#a0a5c2', '#878cac', '#b7bbd3'], blots: ['150,155,185', '50,52,90'], dust: '205,208,226', clods: ['#c9cde0', '#7d82a3'],
  };
})();
