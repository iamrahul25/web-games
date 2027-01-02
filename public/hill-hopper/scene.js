/* Hill Hopper: sky, hills, ground, scenery and pickups, all painted here in code. World units are metres with y up; the canvas is
   flipped to match. The look of a scene is one row in LOOKS, under the same name as its row in SCENES (engine.js). Clover Valley is
   here, the other scenes are in worlds.js. */
(function () {
  'use strict';
  const { sin, cos, PI, min, max, abs, floor, hypot, sqrt } = Math, TAU = PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
  const hash = (n, k = 0) => { let t = Math.imul(n | 0, 374761393) + Math.imul(k + 11, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); return ((t ^ t >>> 16) >>> 0) / 4294967296; };
  // Pictures painted once are painted on the CPU. On a phone's GPU the thousands of small shapes under clip paths in the hills
  // took seconds to rasterise, and the page froze while it waited. Drawing the finished bitmaps each frame stays on the GPU.
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, Math.ceil(w)); c.height = max(1, Math.ceil(h)); c.getContext('2d', { willReadFrequently: true }); return c; };
  const { DS, X0 } = Hill;

  // layers: [how fast it passes, painter] from far to near. start: the building at the start. turf: how deep and ragged the top coat hangs.
  const LOOKS = {
    meadow: {
      layers: () => [[.035, mountains], [.1, farmland], [.2, nearHills]], props: meadowProps, plants: meadowPlants, start: ['barn', -6.6],
      clouds: ['#d3e8f0', '#eef8f8', '#ffffff'], birds: true, turf: [1, 1], blades: 1, deep: '45,20,20', shade: '25,45,20', stones: ['#a98b6d', '#8f7a68', '#bb9871'], blots: ['165,107,61', '76,42,29'], dust: '214,176,128', clods: ['#4a9734', '#6f4027'],
      sky: ['#3d9fdc', '#7cc9ec', '#c9ecec', '#fff0cd'], sun: [.74, .2], glow: '255,244,200',
      far: ['#a9cfe0', '#8dbdd3'], haze: '226,243,228',
      fields: ['#a8d06a', '#93c45e', '#c5d86e', '#e6d676', '#7fb657', '#b7cf62', '#d9c468'], hedge: '#4f8a47',
      near: ['#74b54f', '#4f9547'], trees: ['#2f7440', '#469249', '#79bb52', '#a7d765'],
      grass: ['#b9e25a', '#74bd3d', '#4a9734', '#2f6f2e'], soil: ['#a56b3d', '#8d5732', '#6f4027', '#4c2a1d'],
    },
  };

  let L, S = 60, D = 1, W = 0, HH = 0, sky, layers = [], clouds = [], props = {}, soil, mills = [], dust = {}, coins = {}, flakes = [];
  // How much is drawn, from the graphics setting (game.js). layer: the most pixels per point for the far hills; blades: how much grass;
  // small: flowers and pebbles; bands: the darker earth below the turf; clouds, birds, weather: how many; glint: the shine on coins.
  const FULL = { layer: 1.5, blades: 1, small: true, bands: true, clouds: 4, birds: true, weather: 1, glint: true };
  let Q = FULL;

  // ------------------------------------------------------------------ brushes
  /** A picture w x h metres, kept as a bitmap. Its origin is the middle of the bottom edge, y up. */
  function sprite(w, h, draw, pad = .1) {
    const q = S * D, c = canvas((w + pad * 2) * q, (h + pad * 2) * q), g = c.getContext('2d');
    g.setTransform(q, 0, 0, -q, (w / 2 + pad) * q, (h + pad) * q); g.lineJoin = g.lineCap = 'round'; draw(g);
    return { c, w: w + pad * 2, h: h + pad * 2, pad };
  }
  function put(g, s, x, y, o = {}) {
    g.save(); g.translate(x, y); if (o.a) g.rotate(o.a);
    g.scale((o.flip ? -1 : 1) * (o.k || 1), -(o.k || 1));
    if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
    g.drawImage(s.c, -s.w / 2, -s.h + s.pad, s.w, s.h); g.restore();
  }
  const dot = (g, x, y, r, f) => { if (f) g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const poly = (g, pts, f) => { g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } };

  /** A leafy mass: the same cluster of circles painted once per colour, each smaller and shifted towards the sun. */
  function leaves(g, blobs, cols, seed, n = 13) {
    cols.forEach((c, k) => {
      g.fillStyle = c;
      blobs.forEach(([x, y, r], b) => {
        const shrink = 1 - k * .19, ox = k * r * .13, oy = k * r * .17;
        dot(g, x + ox, y + oy, r * shrink * .9);
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + hash(seed + b, i) * .5; if (k && sin(a + .5) < -.25) continue;
          dot(g, x + ox + cos(a) * r * shrink * .82, y + oy + sin(a) * r * shrink * .82, r * (.2 + .13 * hash(seed + i, b + k * 7)) * (1 - k * .12));
        }
      });
    });
    // a few loose leaves catch the light
    blobs.forEach(([x, y, r], b) => {
      for (let i = 0; i < 9; i++) { const a = hash(seed + b, i + 40) * 2.4 - .4, d = r * (.35 + .6 * hash(seed + b, i + 60)); g.beginPath(); g.ellipse(x + cos(a) * d, y + sin(a) * d, r * .07, r * .045, a, 0, TAU); g.fill(); }
    });
  }
  function trunk(g, w, h, branches = []) {
    const gr = g.createLinearGradient(-w / 2, 0, w / 2, 0); gr.addColorStop(0, '#553424'); gr.addColorStop(.55, '#7d5136'); gr.addColorStop(1, '#a8754c'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-w * .95, 0); g.quadraticCurveTo(-w * .45, h * .12, -w * .42, h); g.lineTo(w * .42, h); g.quadraticCurveTo(w * .45, h * .12, w * .95, 0); g.fill();
    g.strokeStyle = '#6b432e'; g.lineWidth = w * .42;
    for (const [y, x2, y2] of branches) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(x2 * .4, y2 * .8 + y * .2, x2, y2); g.stroke(); }
  }

  // ------------------------------------------------------------------ things that stand on the hills
  function meadowProps() {
    const T = L.trees, props = {};
    props.oak = [0, 1].map((s) => sprite(4.6, 5.6, (g) => {
      trunk(g, .42, 2.6, [[1.4, -.9, 2.4], [1.6, .9, 2.6]]);
      leaves(g, [[-1.15, 2.9, .95], [1.2, 3, .9], [-.5, 3.9, 1.1], [.65, 4.1, 1.05], [0, 2.9, 1]].map(([x, y, r]) => [s ? -x : x, y + (s ? .1 : 0), r]), T, 5 + s * 9);
    }));
    props.poplar = [sprite(1.8, 6, (g) => { trunk(g, .22, 1.4); leaves(g, [[0, 1.7, .62], [0, 2.7, .74], [.03, 3.7, .68], [0, 4.6, .52], [0, 5.3, .32]], T, 31, 11); })];
    props.birch = [sprite(2.9, 5.2, (g) => {
      poly(g, [[-.14, 0], [-.07, 3.6], [.07, 3.6], [.14, 0]], '#ece7da');
      g.fillStyle = '#4a4440'; for (let i = 0; i < 9; i++) g.fillRect(hash(i, 3) * .16 - .1, .25 + i * .34, .09, .035);
      leaves(g, [[-.55, 3, .6], [.6, 3.2, .62], [0, 3.9, .78], [.1, 4.5, .5]], ['#5d9a3c', '#86bb48', '#b5d95a', '#dbee82'], 47, 12);
    })];
    props.bush = [0, 1].map((s) => sprite(2, 1.2, (g) => {
      leaves(g, [[-.5, .34, .42], [.5, .36, .42], [0, .55, .52]], T, 60 + s, 9);
      if (s) for (let i = 0; i < 8; i++) dot(g, hash(i, 5) * 1.4 - .7, .25 + hash(i, 6) * .65, .055, i % 2 ? '#ff7d8d' : '#ffd9dd');
    }));
    props.hay = [sprite(1.6, 1.4, (g) => {
      const r = .66; dot(g, 0, r, r, '#b98732'); dot(g, .03, r + .03, r * .93, '#e9bd54');
      g.strokeStyle = '#c4923a'; g.lineWidth = .035; for (let k = 1; k < 5; k++) { g.beginPath(); g.arc(.02, r + .02, r * .19 * k, k, k + 5.1); g.stroke(); }
      g.strokeStyle = '#f7dc8a'; g.lineWidth = .02; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(cos(a) * r * .93, r + sin(a) * r * .93); g.lineTo(cos(a + .07) * r * 1.07, r + sin(a + .07) * r * 1.07); g.stroke(); }
    })];
    props.rock = [[[-.6, 0], [-.5, .42], [-.1, .62], [.36, .5], [.6, 0]], [[-.45, 0], [-.4, .3], [-.02, .48], [.4, .26], [.48, 0]]].map((p) => sprite(1.4, .9, (g) => {
      for (const [c, k] of [['#6d7a80', 1], ['#93a2a5', .84], ['#b9c5c3', .55]]) poly(g, p.map(([x, y]) => [x * k + (1 - k) * .12, y * k + (1 - k) * .2]), c);
    }));
    props.fence = [sprite(2.2, 1.2, (g) => {
      const plank = (x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, .03); g.fill(); };
      for (const y of [.36, .7]) { plank(-1.1, y - .04, 2.2, .15, '#a88a63'); plank(-1.1, y, 2.2, .11, '#e9d8b4'); }
      for (const x of [-.95, .05]) { plank(x - .02, -.2, .17, 1.28, '#a88a63'); plank(x, -.2, .12, 1.28, '#f7ebcd'); }
    }, .3)];
    props.flower = [['#fff', '#ffc933'], ['#ff8a7a', '#ffe39a'], ['#ffd23e', '#e58a1c'], ['#b594f2', '#fff0b8']].map(([c, m]) => sprite(.5, .7, (g) => {
      g.strokeStyle = L.grass[2]; g.lineWidth = .03; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.06, .25, 0, .5); g.moveTo(.01, .1); g.quadraticCurveTo(.14, .14, .16, .26); g.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; dot(g, cos(a) * .085, .52 + sin(a) * .085, .055, c); } dot(g, 0, .52, .05, m);
    }));
    props.sunflower = [sprite(1.1, 2.1, (g) => {
      g.strokeStyle = '#4c8f35'; g.lineWidth = .07; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-.08, .8, .04, 1.5); g.stroke();
      const petal = (x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
      g.fillStyle = '#5ba53f'; petal(.2, .7, .25, .11, .5); petal(-.22, .95, .25, .11, 2.6);
      for (let k = 0; k < 2; k++) { g.fillStyle = k ? '#ffcf33' : '#f0a01e'; for (let i = 0; i < 13; i++) { const a = (i + k * .5) / 13 * TAU; petal(.05 + cos(a) * .27, 1.58 + sin(a) * .27, .15, .065, a); } }
      dot(g, .05, 1.58, .2, '#6b3d1c'); dot(g, .08, 1.61, .13, '#8c5526');
    })];
    props.barn = [sprite(6.4, 5, (g) => {
      // the barn the run starts from
      poly(g, [[-2.7, 0], [-2.7, 2.5], [-1.8, 3.8], [0, 4.6], [1.8, 3.8], [2.7, 2.5], [2.7, 0]], '#a63a2c'); g.save(); g.clip();
      for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#c24a36' : '#b64232'; g.fillRect(-2.7 + i * .4, 0, .37, 5); }
      const sh = g.createLinearGradient(-2.7, 0, 2.7, 0); sh.addColorStop(0, 'rgba(60,10,20,.4)'); sh.addColorStop(.7, 'rgba(60,10,20,0)'); g.fillStyle = sh; g.fillRect(-3, 0, 6, 5); g.restore();
      g.fillStyle = '#3a1d1c'; g.fillRect(-1.35, 0, 2.7, 2.35); g.strokeStyle = '#fbeed0'; g.lineWidth = .14; g.strokeRect(-1.4, 0, 2.8, 2.4);
      dot(g, 0, 3.35, .36, '#3a1d1c'); g.lineWidth = .1; g.stroke(); g.beginPath(); g.moveTo(-.36, 3.35); g.lineTo(.36, 3.35); g.moveTo(0, 2.99); g.lineTo(0, 3.71); g.stroke();
      for (const [o, c, w] of [[0, '#4d4a57', .3], [.05, '#767583', .17], [.1, '#a3a5ad', .05]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-3, 2.3 + o); g.lineTo(-1.95, 3.9 + o); g.lineTo(0, 4.75 + o); g.lineTo(1.95, 3.9 + o); g.lineTo(3, 2.3 + o); g.stroke(); }
    }, .3)];
    return props;
  }

  // ------------------------------------------------------------------ the background, in layers that repeat sideways
  const wave = (x, TW, seed, list) => list.reduce((s, [n, a], i) => s + a * sin(x / TW * TAU * n + hash(seed, i) * TAU), 0);
  /** Layers are drawn in units of 1% of the screen height, 340 wide and 100 tall. */
  const TW = 340;
  function layer(u, par, draw) { const q = min(D, Q.layer), c = canvas(TW * u * q, 100 * u * q), g = c.getContext('2d'); g.scale(q * u, q * u); g.lineCap = g.lineJoin = 'round'; draw(g); return { c, w: TW * u, h: 100 * u, par }; }
  const ridge = (g, f, fill) => { g.beginPath(); g.moveTo(0, 101); for (let x = 0; x <= TW + 1; x++) g.lineTo(x, f(x)); g.lineTo(TW + 1, 101); g.closePath(); g.fillStyle = fill; g.fill(); };
  function haze(g, y0, y1, a) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, `rgba(${L.haze},0)`); q.addColorStop(1, `rgba(${L.haze},${a})`); g.fillStyle = q; g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 0, TW, 101); g.globalCompositeOperation = 'source-over'; }

  function mountains(g) {
    for (let k = 0; k < 2; k++) {
      const f = (x) => 47 + k * 8 + wave(x, TW, 3 + k, [[3, 5], [7, 3.4], [13, 1.8], [29, .8]]) - 4 * abs(sin(x / TW * PI * (5 + k * 2) + k));
      ridge(g, f, L.far[k]); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.17)';
      for (let x = -10; x < TW; x += 9) { const y = f(x); poly(g, [[x, y - 2], [x + 11 + hash(x, 1) * 6, y + 26], [x + 3, y + 22]], g.fillStyle); }
      g.restore();
    }
    haze(g, 46, 84, .95);
  }
  function farmland(g) {
    const line = (k) => (x) => 59 + k * 8.5 + wave(x, TW, 20 + k, [[2, 3.6], [5, 2.6], [9, .9]]);
    for (let k = 0; k < 3; k++) {
      const f = line(k); ridge(g, f, L.fields[k]); g.save(); g.clip();
      // a patchwork of fields that share their corners, with hedges between them
      const n = 16 - k * 2, cw = TW / n, at = (i) => ((i % n) + n) % n;
      const P = (i, j) => { const x = (i + (hash(at(i), j + k * 9) - .5) * .5 + j * .45) * cw; return [x, f(x) - 3 + j * (5 + k * 1.6) + (hash(at(i), j + 77) - .5) * 2]; };
      for (let i = -3; i <= n; i++) for (let j = 0; j < 5; j++) {
        const m = at(i), q = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
        poly(g, q, L.fields[floor(hash(m, j + k * 31) * L.fields.length)]);
        if (hash(m, j + 200 + k) < .5) {
          g.save(); g.clip(); g.strokeStyle = 'rgba(70,110,40,.22)'; g.lineWidth = .45;
          for (let a = 0; a <= 12; a++) { const t = a / 12; g.beginPath(); g.moveTo(lerp(q[0][0], q[1][0], t), lerp(q[0][1], q[1][1], t)); g.lineTo(lerp(q[3][0], q[2][0], t), lerp(q[3][1], q[2][1], t)); g.stroke(); }
          g.restore();
        }
        for (const [a, b] of [[q[0], q[1]], [q[0], q[3]]]) { const len = hypot(b[0] - a[0], b[1] - a[1]); for (let t = 0; t < len; t += .9) dot(g, lerp(a[0], b[0], t / len), lerp(a[1], b[1], t / len), (.32 + .4 * hash(floor(t * 10) + m, j)) * (.8 + k * .2), L.hedge); }
      }
      g.restore(); haze(g, 66 + k * 8, 100, .55 - k * .12);
    }
    for (const [x, k] of [[70, 1], [214, 1.25], [300, .9]]) {
      g.save(); g.translate(x, line(1)(x) + 2.5); g.scale(k, k); g.fillStyle = '#fbf1da'; g.fillRect(-3, -3.2, 6, 3.4); g.fillStyle = '#d9c9a8'; g.fillRect(-3, -3.2, 2, 3.4);
      poly(g, [[-3.8, -3], [-1.6, -5.6], [2.4, -5.6], [3.8, -3]], '#c9553f'); g.fillStyle = '#6b4a42'; g.fillRect(.6, -2, 1.1, 2.2); g.fillRect(-.8, -2.3, .9, .9); g.restore();
    }
  }
  function nearHills(g) {
    const f = (x) => 81 + wave(x, TW, 41, [[2, 3.4], [3, 2.4], [7, 1.1]]);
    for (let i = 0; i < 64; i++) {
      const cl = hash(floor(i / 5), 9); if (cl < .3) continue;
      const x = 5 + i * 330 / 64 + hash(i, 2) * 4, y = f(x), r = 2.5 + 2 * hash(i, 3) * cl; g.fillStyle = '#4c3a30'; g.fillRect(x - .2, y - r * 1.1, .4, r * 1.4);
      for (const [c, k] of [['#3f8045', 0], ['#5a9c4a', .16], ['#86bd56', .34]]) for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + i; dot(g, x + cos(a) * r * .5 * (1 - k) + k * r * .4, y - r * 1.55 + sin(a) * r * .5 * (1 - k) - k * r * .4, r * .58 * (1 - k), c); }
    }
    const q = g.createLinearGradient(0, 74, 0, 100); q.addColorStop(0, L.near[0]); q.addColorStop(1, L.near[1]); ridge(g, f, q); g.save(); g.clip();
    g.strokeStyle = 'rgba(255,255,200,.2)'; g.lineWidth = .8; g.beginPath(); for (let x = 0; x <= TW; x += 2) g[x ? 'lineTo' : 'moveTo'](x, f(x) + .5); g.stroke();
    g.fillStyle = 'rgba(40,100,50,.2)'; for (let i = 0; i < 150; i++) { const x = hash(i, 14) * TW; g.beginPath(); g.ellipse(x, f(x) + 2 + hash(i, 15) * 16, 1.5 + hash(i, 16) * 4, .35, 0, 0, TAU); g.fill(); }
    g.restore();
    // windmills; their sails turn, so those are drawn live
    for (const x of [42, 188, 268]) {
      const y = f(x); poly(g, [[x - 1.5, y + 1], [x - .95, y - 10], [x + .95, y - 10], [x + 1.5, y + 1]], '#efe4c9'); poly(g, [[x - 1.5, y + 1], [x - .95, y - 10], [x - .2, y - 10], [x - .3, y + 1]], 'rgba(120,100,80,.25)');
      poly(g, [[x - 1.3, y - 9.9], [x, y - 12.2], [x + 1.3, y - 9.9]], '#b9503c'); mills.push([x, y - 10.3]);
    }
  }
  function makeSky() {
    const u = HH / 100, c0 = canvas(W * D, HH * D), g = c0.getContext('2d'); sky = c0; g.scale(D, D);
    const s = g.createLinearGradient(0, 0, 0, HH * .8); L.sky.forEach((c, i) => s.addColorStop([0, .38, .72, 1][i], c)); g.fillStyle = s; g.fillRect(0, 0, W, HH);
    if (L.heavens) L.heavens(g, W, HH, u);
    const x = W * L.sun[0], y = HH * L.sun[1], r = HH * .75, q = g.createRadialGradient(x, y, 0, x, y, r);
    for (const [at, a] of L.halo || [[0, 1], [.065, .98], [.08, .55], [.3, .2], [1, 0]]) q.addColorStop(at, `rgba(${L.glow},${a})`); g.fillStyle = q; g.fillRect(0, 0, W, HH);
    clouds = !L.clouds ? [] : [0, 1, 2, 3].slice(0, Q.clouds).map((k) => {
      const w = (34 + k * 8) * min(u, W / 85), h = w * .42, c = canvas(w * D, h * D), b = c.getContext('2d'), n = 6 + k; b.scale(D * w / 100, D * w / 100); b.beginPath(); b.rect(0, 0, 100, 35); b.clip();
      const blobs = Array.from({ length: n }, (_, i) => { const t = i / (n - 1), r2 = 6 + 11 * sin(PI * (.12 + t * .76)) * (.65 + .5 * hash(k, i)); return [14 + t * 72, 34 - r2 * .55, r2]; });
      for (const [dx, dy, m, f] of [[0, 0, 1, L.clouds[0]], [1.2, -1.6, .93, L.clouds[1]], [2.6, -3.4, .78, L.clouds[2]]]) for (const [bx, by, br] of blobs) dot(b, bx + dx, by + dy, br * m, f);
      return { c, w, h, x: (k + .5 * hash(k, 50)) / 4, y: .04 + .17 * hash(k, 51), v: 2 + 3 * hash(k, 52) };
    });
  }

  /** One tile of earth covers 8 x 8 metres. */
  function makeSoil() {
    const n = 512; soil = canvas(n, n); soil.addEventListener('contextrestored', () => { pat = null; }); const g = soil.getContext('2d'); g.fillStyle = L.soil[1]; g.fillRect(0, 0, n, n);
    const wrap = (x, y, r, f) => { for (const dx of [-n, 0, n]) for (const dy of [-n, 0, n]) if (x + dx > -r && x + dx < n + r && y + dy > -r && y + dy < n + r) { g.save(); g.translate(x + dx, y + dy); f(); g.restore(); } };
    const oval = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); };
    for (let i = 0; i < 70; i++) { const r = 14 + 36 * hash(i, 1); wrap(hash(i, 2) * n, hash(i, 3) * n, r * 2, () => { g.rotate(hash(i, 4) * .5 - .25); oval(0, 0, r * 1.7, r * .5, `rgba(${L.blots[i % 2 ? 0 : 1]},.15)`); }); }
    for (let i = 0; i < 46; i++) { const r = 3 + 9 * hash(i, 5) ** 2; wrap(hash(i, 6) * n, hash(i, 7) * n, 20, () => { g.rotate(hash(i, 8) * 1.2 - .6); oval(0, 1.5, r * 1.25, r * .9, 'rgba(50,25,18,.5)'); oval(0, 0, r * 1.2, r * .82, L.stones[i % 3]); oval(r * .25, -r * .28, r * .6, r * .3, 'rgba(255,240,210,.35)'); }); }
    for (let i = 0; i < 240; i++) dot(g, hash(i, 9) * n, hash(i, 10) * n, .8 + 1.6 * hash(i, 11), i % 3 ? 'rgba(60,32,22,.35)' : 'rgba(220,170,115,.35)');
  }

  // ------------------------------------------------------------------ coins, gems and fuel
  const COIN = { 5: ['#8c4a22', '#d98a4e', '#f6bd88', '#6d3516'], 25: ['#5d6b79', '#b9c6cf', '#eef5f7', '#4b5864'], 100: ['#9a5a0c', '#ffc22e', '#ffe98c', '#8a4c06'], 500: ['#0d6355', '#22c19c', '#a8f5dc', '#07473d'] };
  function paintCoin(g, v, r) {
    const [e, f, h, t] = COIN[v]; dot(g, 0, -r * .07, r, e); dot(g, 0, 0, r, e); dot(g, 0, 0, r * .9, f);
    g.strokeStyle = h; g.lineWidth = r * .1; g.beginPath(); g.arc(0, 0, r * .74, .3, 2.6); g.stroke(); g.strokeStyle = e; g.globalAlpha = .55; g.beginPath(); g.arc(0, 0, r * .74, 3.1, 5.9); g.stroke(); g.globalAlpha = 1;
    // small type is drawn large and scaled down, as browsers won't set text under a pixel
    g.save(); g.scale(r / 50, -r / 50); g.font = `${v > 99 ? 37 : 50}px "Lilita One", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = h; g.fillText(v, 0, 6); g.fillStyle = t; g.fillText(v, 0, 2.5); g.restore();
  }
  function paintGem(g) {
    const p = [[-.34, .1], [-.18, .3], [.18, .3], [.34, .1], [0, -.34]]; g.strokeStyle = '#4b1166'; g.lineWidth = .07; poly(g, p); g.stroke();
    poly(g, p, '#c74ff0'); poly(g, [[-.34, .1], [-.18, .3], [-.1, .1]], '#e79bff'); poly(g, [[-.18, .3], [.18, .3], [.1, .1], [-.1, .1]], '#f9d9ff'); poly(g, [[.1, .1], [.34, .1], [0, -.34]], '#a32dd0'); poly(g, [[.18, .3], [.34, .1], [.1, .1]], '#8d1fb8');
  }
  function paintCan(g) {
    const box = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
    g.save(); g.translate(0, -.42); box(-.37, -.02, .74, .82, .1, '#6d1410'); g.lineWidth = .1; g.strokeStyle = '#6d1410'; g.beginPath(); g.moveTo(-.2, .8); g.lineTo(-.14, .95); g.lineTo(.12, .95); g.lineTo(.16, .8); g.stroke();
    const b = g.createLinearGradient(-.3, 0, .35, 0); b.addColorStop(0, '#c9271c'); b.addColorStop(.6, '#ef4a34'); b.addColorStop(1, '#ff8465'); box(-.32, .03, .64, .72, .07, b); box(.2, .78, .17, .13, .03, '#ffe2a8');
    g.strokeStyle = '#a81a12'; g.lineWidth = .045; g.beginPath(); g.moveTo(-.2, .15); g.lineTo(.2, .63); g.moveTo(.2, .15); g.lineTo(-.2, .63); g.stroke();
    g.fillStyle = '#fff2d0'; g.beginPath(); g.moveTo(0, .6); g.quadraticCurveTo(.13, .42, .13, .3); g.arc(0, .3, .13, 0, PI, true); g.quadraticCurveTo(-.13, .42, 0, .6); g.fill(); g.restore();
  }
  function makePickups() {
    coins = {}; for (const v of [5, 25, 100, 500]) coins[v] = sprite(.92, .92, (g) => { g.translate(0, .46); paintCoin(g, v, v > 99 ? .42 : .36); });
    coins.gem = sprite(.9, .9, (g) => { g.translate(0, .45); paintGem(g); }); coins.fuel = sprite(1, 1.1, (g) => { g.translate(0, .5); paintCan(g); });
    const puff = (c) => { const s = canvas(64, 64), g = s.getContext('2d'), q = g.createRadialGradient(32, 32, 4, 32, 32, 32); q.addColorStop(0, `rgba(${c},.85)`); q.addColorStop(.55, `rgba(${c},.5)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return s; };
    dust = { dust: puff(L.dust), smoke: puff('235,235,238'), soot: puff('80,76,84'), glow: puff('255,240,170') };
  }

  /** Paint every picture for this screen size, one piece at a time: it yields how far along it is. `scale` is pixels per metre. */
  function* build(look, w, h, scale, dpr) {
    L = LOOKS[look]; W = w; HH = h; S = scale; D = dpr; props = L.props(); yield .3;
    makeSky(); yield .4;
    mills = []; layers = []; const u = HH / 100, list = L.layers();
    for (const [par, f] of list) { layers.push(layer(u, par, f)); yield .4 + .45 * layers.length / list.length; }
    makeSoil(); makePickups(); flakes = L.weather ? Array.from({ length: Math.round((L.weather === 'snow' ? 90 : 16) * Q.weather) }, (_, i) => [hash(i, 70), hash(i, 71), hash(i, 72)]) : []; yield 1;
  }
  function setup(...a) { for (const _ of build(...a)); }
  /** The same, giving the page a frame between pieces so a loading bar can move. Nothing may draw the scene meanwhile. */
  async function prepare(look, w, h, scale, dpr, step) { for (const p of build(look, w, h, scale, dpr)) { step?.(p); await breathe(); } }
  // after the next paint, or soon anyway in a tab that is not painting
  const breathe = () => new Promise((r) => { const late = setTimeout(r, 120); requestAnimationFrame(() => setTimeout(() => { clearTimeout(late); r(); }, 0)); });
  /** Set how much is drawn: see FULL. */
  function quality(q) { Q = Object.assign({}, FULL, q); }
  /** A small picture of a scene, for the scene picker, kept once painted. The pictures of the running scene are put aside meanwhile. */
  const cards = new Map();
  function postcard(c, name, at = 150) {
    const w = c.width, h = c.height, key = [name, w, h, at].join(), g = c.getContext('2d'); let pic = cards.get(key);
    if (!pic) {
      const kept = [L, S, D, W, HH, sky, layers, clouds, props, soil, mills, dust, coins, flakes, Q]; pic = canvas(w, h); const q = pic.getContext('2d'); Q = FULL; setup(name, w, h, h / 8.6, 1);
      const track = new Hill.Track(Hill.SCENES[name]); track.ensure(at + 60); const cam = { x: at, y: track.h(at) + .8, z: 1, sx: w * .5, sy: h * .68 };
      backdrop(q, cam, 2); world(q, cam); view(track, cam); scenery(q, 2); ground(q); blades(q, 2, { x: -99, vx: 0 }); weather(q, cam, 2);
      [L, S, D, W, HH, sky, layers, clouds, props, soil, mills, dust, coins, flakes, Q] = kept; cards.set(key, pic);
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(pic, 0, 0);
  }

  // ------------------------------------------------------------------ one frame
  function backdrop(g, cam, t) {
    g.setTransform(D, 0, 0, D, 0, 0); g.drawImage(sky, 0, 0, W, HH);
    const u = HH / 100, up = clamp(cam.y, -14, 30), wrap = (v, n) => ((v % n) + n) % n;
    for (const c of clouds) { const span = W + c.w * 1.4; g.drawImage(c.c, wrap(c.x * span + t * c.v - cam.x * S * .018, span) - c.w * 1.2, c.y * HH + up * u * .12, c.w, c.h); }
    layers.forEach((l, i) => {
      const off = wrap(cam.x * S * l.par, l.w), y = up * u * (.18 + i * .2) - i * 6 * u;
      for (let x = -off; x < W; x += l.w) g.drawImage(l.c, x, y, l.w + .6, l.h);
      if (y < 0) { g.fillStyle = L.under?.[i] || (i > 1 ? L.near[1] : `rgb(${L.haze})`); g.fillRect(0, y + l.h - 1, W, -y + 2); }
      if (i === 2 && mills.length) for (const [mx, my] of mills) for (let x = -off; x < W; x += l.w) {
        const px = x + mx * u; if (px < -60 || px > W + 60) continue;
        g.save(); g.translate(px, y + my * u); g.scale(u, u); g.rotate(t * .8 + mx);
        for (let k = 0; k < 4; k++) { g.rotate(PI / 2); g.fillStyle = '#8a6b53'; g.fillRect(-.12, 0, .24, 7); g.fillStyle = 'rgba(255,250,235,.95)'; g.fillRect(.1, 1.2, 1.25, 5.6); }
        dot(g, 0, 0, .5, '#8a6b53'); g.restore();
      }
    });
    if (L.birds && Q.birds) { g.strokeStyle = 'rgba(60,80,100,.55)'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = wrap(t * 16 + i * 26 + (i % 2) * 12 - cam.x * S * .03, W + 300) - 150, y = HH * .2 + i * 9 + sin(t + i) * 5 + up * u * .15, f = sin(t * 7 + i * 1.3) * 3.4;
      g.beginPath(); g.moveTo(x - 7, y - f); g.quadraticCurveTo(x - 3, y - 2 - f * .3, x, y); g.quadraticCurveTo(x + 3, y - 2 - f * .3, x + 7, y - f); g.stroke();
    } }
    L.sky2?.(g, W, HH, u, t, cam, up);
  }
  /** Falling snow or blowing sand, in front of everything. */
  function weather(g, cam, t) {
    if (!flakes.length) return; g.setTransform(D, 0, 0, D, 0, 0); const wrap = (v, n) => ((v % n) + n) % n;
    if (L.weather === 'snow') { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); for (const [a, b, c] of flakes) { const near = .35 + c * .9, r = .8 + c * 2.1, x = wrap(a * W - cam.x * S * near * .8 + t * (14 + 22 * b) + sin(t * 1.4 + a * 30) * 12, W + 20) - 10, y = wrap(b * HH + t * (34 + 62 * c) + cam.y * S * near * .6, HH + 20) - 10; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
    else { g.strokeStyle = 'rgba(255,232,190,.38)'; g.lineCap = 'round'; for (const [a, b, c] of flakes) { const len = 30 + 90 * c, x = wrap(a * W + t * (260 + 300 * c) - cam.x * S * .9, W + 260) - 130, y = HH * (.3 + .45 * b) + sin(t * 2 + a * 20) * 8; g.lineWidth = 1 + c * 1.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len / 2, y - 5, x + len, y); g.stroke(); } }
  }

  /** Switch to world metres, y up, with the camera's point at (cam.sx, cam.sy) on screen. */
  function world(g, cam) { const q = S * cam.z * D; g.setTransform(q, 0, 0, -q, cam.sx * D - cam.x * q, cam.sy * D + cam.y * q); }
  let i0 = 0, i1 = 0, bottom = 0, T;
  function view(track, cam) { const z = S * cam.z; T = track; i0 = max(1, floor((cam.x - cam.sx / z - X0) / DS) - 3); i1 = min(track.ys.length - 3, floor((cam.x + (W - cam.sx) / z - X0) / DS) + 4); bottom = cam.y - (HH - cam.sy) / z - 2; }
  const left = () => X0 + i0 * DS, right = () => X0 + i1 * DS;
  function surface(g, off) { const ys = T.ys; g.beginPath(); g.moveTo(left(), ys[i0] - off); for (let i = i0; i < i1; i++) { const x = X0 + i * DS; g.quadraticCurveTo(x, ys[i] - off, x + DS / 2, (ys[i] + ys[i + 1]) / 2 - off); } }
  function below(g, off) { surface(g, off); g.lineTo(right(), min(bottom, T.ys[i1] - off - 1)); g.lineTo(left(), min(bottom, T.ys[i0] - off - 1)); g.closePath(); }

  /** Trees, fences and flowers are picked by a hash of their place, so they are always the same. Each is [name, x, which one, size]. */
  function meadowPlants(i, big, small) {
    const x = i * 2.2 + hash(i, 1) * 1.6, r = hash(i, 2), pick = hash(i, 5), k = hash(i, 6), zone = hash(floor(i / 9), 3), sl = abs(T.slope(x, 1)), kind = hash(i, 4);
      if (x < 7) { if (x < -12) big.push([kind < .6 ? 'oak' : 'birch', x, pick, .9 + .4 * k]); return; }
      const tree = zone < .4 ? .42 : zone < .7 ? .16 : .06;
      if (r < tree) big.push([kind < .45 ? 'oak' : kind < .72 ? 'birch' : 'poplar', x, pick, .8 + .4 * k]);
      else if (r < tree + .16) big.push(['bush', x, pick, .75 + .5 * k]);
      else if (zone > .72 && zone < .86 && r > .45) big.push(['sunflower', x, 0, .8 + .35 * k]);
      else if (r > .955 && sl < .25) big.push(['hay', x, 0, 1]);
      else if (r > .9) small.push(['rock', x, pick, .7 + .5 * k]);
      if (zone > .8 && sl < .45) big.push(['fence', i * 2.2, 0, 1]);
      for (let q = 0; q < 3; q++) if (hash(i, 20 + q) < .34) small.push(['flower', i * 2.2 + hash(i, 30 + q) * 2.2, hash(i, 40 + q), .7 + .5 * hash(i, 50 + q)]);
  }
  const LEAN = new Set(['fence', 'rock', 'hay', 'crystal', 'skull', 'crater', 'drift', 'logs']), SWAY = { flower: .06, sunflower: .06, grass: .05, tumble: .03 };
  function scenery(g, t) {
    const a = floor(left() / 2.2) - 2, b = floor(right() / 2.2) + 2, big = [], small = [];
    for (let i = a; i <= b; i++) L.plants(i, big, small, T);
    if (left() < 4) put(g, props[L.start[0]][0], L.start[1], -.1);
    for (const [n, x, r, k] of Q.small ? [...big, ...small] : big) {
      const p = props[n], lean = LEAN.has(n);
      put(g, p[floor(r * p.length)], x, T.h(x) - (n === 'flower' ? .02 : .12), { k, flip: n !== 'fence' && r * 7 % 1 < .5, a: lean ? T.slope(x, n === 'fence' ? 1 : .5) : L.still ? 0 : sin(t * 1.3 + x) * (SWAY[n] || .008) });
    }
  }

  function sign(g, x, text, o = {}) {
    const w = .34 + text.length * .2, post = (c, lw, dx) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx, 1.72); g.stroke(); };
    g.save(); g.translate(x, T.h(x) - .2); g.lineCap = 'round'; post('#5c3b28', .13, 0); post('#9a6c46', .05, .02);
    g.translate(0, 1.7); g.rotate(o.tilt || 0); g.fillStyle = '#5c3b28'; g.beginPath(); g.roundRect(-w / 2 - .05, -.36, w + .1, .68, .1); g.fill(); g.fillStyle = o.bg || '#fbeccb'; g.beginPath(); g.roundRect(-w / 2, -.31, w, .58, .07); g.fill();
    label(g, text, 0, -.03, .38, '#4c2f22', 'center'); g.restore();
  }
  function label(g, text, x, y, size, col, align) { g.save(); g.translate(x, y); g.scale(size / 40, -size / 40); g.font = '40px "Lilita One", sans-serif'; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(text, 0, 0); g.restore(); }
  /** Distance boards every 50 m, a chequered flag every 250 m and a pennant at the best distance so far. */
  function signs(g, best, t) {
    const a = left() - 4, b = right() + 4;
    for (let m = max(50, Math.ceil(a / 50) * 50); m <= b; m += 50) {
      if (m % 250) { sign(g, m, m + 'm', { tilt: (hash(m, 1) - .5) * .12 }); continue; }
      sign(g, m - 2.2, m + 'm', { bg: '#ffd24a' });
      g.save(); g.translate(m, T.h(m) - .3); g.fillStyle = '#fff6df'; g.fillRect(-.09, 0, .18, 4.3); g.fillStyle = '#b9402f'; for (let k = 0; k < 7; k++) g.fillRect(-.09, k * .62, .18, .31);
      const f = (q) => sin(t * 5 - q * .7) * .05 * q / 3;
      for (let j = 0; j < 3; j++) for (let k = 0; k < 8; k++) { const x = .09 + k * .3, y = 3 + j * .4; poly(g, [[x, y + f(k)], [x + .31, y + f(k + 1)], [x + .31, y + .41 + f(k + 1)], [x, y + .41 + f(k)]], (j + k) % 2 ? '#2b2530' : '#fffaf0'); }
      g.restore();
    }
    if (best > 20 && best > a && best < b) {
      const f = sin(t * 6) * .1; g.save(); g.translate(best, T.h(best) - .2); g.strokeStyle = '#fff6df'; g.lineWidth = .09; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 3.1); g.stroke();
      g.fillStyle = '#e8452e'; g.beginPath(); g.moveTo(.04, 3.1); g.quadraticCurveTo(.8, 3 + f, 1.75, 2.68 + f); g.quadraticCurveTo(.8, 2.5 + f, .04, 2.3); g.fill(); label(g, 'BEST', .13, 2.7, .34, '#fff6df', 'left'); g.restore();
    }
  }

  let pat;
  function ground(g) {
    if (!pat || pat.of !== soil) { pat = { of: soil, p: g.createPattern(soil, 'repeat') }; pat.p.setTransform(new DOMMatrix([8 / 512, 0, 0, -8 / 512, 0, 0])); }
    below(g, 0); g.fillStyle = pat.p; g.fill();
    // darker bands follow the hills down
    if (Q.bands) for (const [d, a] of [[1.5, .15], [2.9, .17], [4.7, .2], [7, .22]]) { below(g, d); g.fillStyle = `rgba(${L.deep},${a})`; g.fill(); }
    surface(g, .42); g.strokeStyle = `rgba(${L.deep},.42)`; g.lineWidth = .3; g.stroke();
    // the turf hangs over the soil in uneven tongues
    const G = L.grass, [td, tv] = L.turf;
    for (const [d, v, c] of [[.42, .22, G[3]], [.34, .2, G[2]], [.17, .12, G[1]]]) {
      const deep = d * td, vary = v * tv;
      surface(g, 0);
      for (let i = i1 * 2; i > i0 * 2; i--) { const x = X0 + i * DS / 2; g.quadraticCurveTo(x, T.h(x) - deep - vary * hash(i, 4) - .13, x - DS / 4, T.h(x - DS / 4) - deep * .72); }
      g.closePath(); g.fillStyle = c; g.fill();
    }
    surface(g, .035); g.strokeStyle = G[0]; g.lineWidth = .075; g.stroke();
  }
  /** Blades in front of the wheels, so the car sits in the grass and not on a line. They bend as it drives through. */
  function blades(g, t, car) {
    if (!L.blades || !Q.blades) return; const n = 5, keep = .75 * L.blades * Q.blades;
    for (const pass of [0, 1]) {
      g.fillStyle = L.grass[pass ? 0 : 1]; g.beginPath();
      for (let i = i0 * n; i < i1 * n; i++) {
        if ((i & 1) !== pass || hash(i, 8) > keep) continue;
        const x = X0 + i * DS / n + hash(i, 5) * .08, y = T.h(x) - .05, push = clamp(1 - abs(x - car.x) / 2.4, 0, 1) * clamp(abs(car.vx) / 10, 0, 1), h = (.1 + .15 * hash(i, 6)) * (1 - push * .3), b = (hash(i, 7) - .5) * .16 + sin(t * 2 + x * .9) * .025 - push * .12 * Math.sign(car.vx);
        g.moveTo(x - .028, y); g.quadraticCurveTo(x, y + h * .6, x + b, y + h); g.quadraticCurveTo(x + .03, y + h * .5, x + .032, y);
      }
      g.fill();
    }
  }

  function pickups(g, w, t) {
    const a = left(), b = right();
    for (const o of w.track.items) {
      if (o.x < a || o.got) continue; if (o.x > b) break;
      const y = o.y + sin(t * 3 + o.x * .8) * .05;
      if (o.k === 'fuel') { g.globalAlpha = .55 + .25 * sin(t * 4); g.drawImage(dust.glow, o.x - 1.1, y - 1.1, 2.2, 2.2); g.globalAlpha = 1; put(g, coins.fuel, o.x, y - .5, { a: sin(t * 2.4) * .07, k: 1.05 }); continue; }
      g.save(); g.translate(o.x, y); g.scale(.86 + .14 * abs(cos(t * 2.1 - o.x * .55)), 1); put(g, o.k === 'gem' ? coins.gem : coins[o.v], 0, -.46); g.restore();
      // a glint runs along the row
      const q = (t * .9 - o.x * .12) % 3; if (Q.glint && q > 0 && q < .28) { const z = sin(q / .28 * PI) * .2; g.save(); g.translate(o.x + .14, y + .18); g.rotate(q * 3); poly(g, Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? z * .22 : z; return [cos(i / 8 * TAU) * r, sin(i / 8 * TAU) * r]; }), '#fff'); g.restore(); }
    }
  }

  function shadow(g, { car: c, wheels: [a, b], veh: V }) {
    const gap = max(0, (a.y - T.h(a.x) + b.y - T.h(b.x)) / 2 - V.wheel.r), r = (V.mounts[1].x - V.mounts[0].x) / 2 + V.wheel.r + .18 + gap * .12, n = 14, at = (i) => c.x - r + 2 * r * i / n; g.fillStyle = `rgba(${L.shade || L.deep},${.34 * clamp(1 - gap / 5, .15, 1)})`; g.beginPath();
    for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](at(i), T.h(at(i)) + .015);
    for (let i = n; i >= 0; i--) g.lineTo(at(i), T.h(at(i)) - .24 * sqrt(max(0, 1 - (i / n * 2 - 1) ** 2))); g.fill();
  }

  window.Scene = { setup, prepare, quality, postcard, backdrop, world, view, scenery, signs, ground, blades, weather, pickups, shadow, paintCoin, paintGem, paintCan, sprite, put, dot, poly, hash, canvas, wave, ridge, haze, TW, LOOKS, get look() { return L; }, get puffs() { return dust; } };
})();
