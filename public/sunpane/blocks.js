/*
 * The art of Sunpane's default look, all painted by code: glossy blocks, the little suns some of them hold, the skies with
 * their stepped hills, and the logo. The skies come in the same order as in art.js.
 */
(function () {
  /** Each colour: [face top, face bottom, bevel top, bevel left, bevel right, bevel bottom]. */
  const BLOCKS = [
    null,
    ['#ff5561', '#e8283b', '#ffa3a3', '#ff7276', '#bd1a35', '#8a0f2c'], // red
    ['#ff9f3a', '#f97d12', '#ffd09a', '#ffb25e', '#d25a06', '#9c3d00'], // orange
    ['#ffd93f', '#fdbd12', '#fff3b4', '#ffe474', '#dc9400', '#a66500'], // yellow
    ['#62d653', '#36b336', '#bff5a6', '#84e570', '#1d9028', '#0f661d'], // green
    ['#36dcdb', '#13b9c4', '#b0faf3', '#6aebe6', '#0b8e9d', '#066676'], // aqua
    ['#5591ff', '#2c69ea', '#b3d2ff', '#7daaff', '#1b4ac4', '#102f8e'], // blue
    ['#b66bf6', '#9143e0', '#e4c1ff', '#c78cfb', '#6a28b6', '#481789'], // violet
  ];
  const SKIES = [
    { name: 'First light', sky: ['#2b35b8', '#4f45d2', '#a358d2', '#ff9a8b'], glow: '#ffd9a0', hills: ['#7d50c6', '#5439ab', '#342780'], well: '#14123f', rim: '#a9a4ff', stars: 24 },
    { name: 'Morning', sky: ['#1a5ac8', '#2b82e0', '#62b8f0', '#c4ecf7'], glow: '#fff3c0', hills: ['#3f93d6', '#2670b8', '#17508f'], well: '#0c1b45', rim: '#9fd0ff', clouds: 5 },
    { name: 'High noon', sky: ['#0a49ba', '#1270d8', '#1f9fe2', '#86e4e6'], glow: '#ffffff', hills: ['#1fa59b', '#127f80', '#0b5a63'], well: '#08193f', rim: '#8fdcff', clouds: 4 },
    { name: 'Golden hour', sky: ['#9c2c4e', '#d64f3d', '#ff9636', '#ffdc7a'], glow: '#fff0b0', hills: ['#cf5a35', '#9c3a38', '#66263a'], well: '#2c0f24', rim: '#ffd09a', clouds: 3 },
    { name: 'Dusk', sky: ['#2a1c78', '#6a2c9c', '#c23f93', '#ff7d78'], glow: '#ffc58a', hills: ['#7b2d8c', '#501f70', '#2f1450'], well: '#1a0f3d', rim: '#e6a4f0', stars: 40 },
    { name: 'Moonrise', sky: ['#0b1450', '#182a80', '#2d49ad', '#5f7fd6'], glow: '#c9d8ff', hills: ['#2a409a', '#1b2c74', '#101c50'], well: '#080d2e', rim: '#9db4ff', stars: 110 },
    { name: 'Northern lights', sky: ['#061538', '#0b3158', '#0f5a68', '#2a9c86'], glow: '#8affd2', hills: ['#10566a', '#0a3b50', '#062637'], well: '#04162a', rim: '#8ff0d4', stars: 130, aurora: true },
  ];
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function seeded(a) {
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const line = (g, a, b, ...stops) => { const l = g.createLinearGradient(...a, ...b); stops.forEach(([at, c]) => l.addColorStop(at, c)); return l; };
  const quad = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };

  /** A small embossed sign for each colour, so colour need not be the only clue. Unit square, centred on 0, 0. */
  const MARKS = [
    null,
    (g) => { g.moveTo(0, -1); g.lineTo(1, 0); g.lineTo(0, 1); g.lineTo(-1, 0); g.closePath(); },
    (g) => g.arc(0, 0, 0.85, 0, 7),
    (g) => g.rect(-0.78, -0.78, 1.56, 1.56),
    (g) => { g.moveTo(-0.9, 0.9); g.quadraticCurveTo(-0.9, -0.9, 0.9, -0.9); g.quadraticCurveTo(0.9, 0.9, -0.9, 0.9); g.closePath(); },
    (g) => { g.moveTo(0, -1); g.bezierCurveTo(1.3, 0.4, 0.7, 1, 0, 1); g.bezierCurveTo(-0.7, 1, -1.3, 0.4, 0, -1); g.closePath(); },
    (g) => { g.rect(-0.32, -0.95, 0.64, 1.9); g.rect(-0.95, -0.32, 1.9, 0.64); },
    (g) => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.45 : 1.05; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); },
  ];

  /** One block, s device pixels wide: four mitred bevels around a raised face. `open` leaves a window in the face for a sunlet. */
  function block(c, s, { marks = false, open = false } = {}) {
    const cv = canvas(s), g = cv.getContext('2d'), [faceA, faceB, top, left, right, bottom] = BLOCKS[c];
    s = cv.width;
    const m = Math.max(0.5, s * 0.012), w = s - m * 2, b = w * 0.155, q = w - b;
    g.translate(m, m);
    g.save();
    g.beginPath();
    g.roundRect(0, 0, w, w, w * 0.075);
    g.clip();
    g.fillStyle = bottom;
    g.fillRect(0, 0, w, w);
    quad(g, [0, 0], [b, b], [b, q], [0, w]);
    g.fillStyle = line(g, [0, 0], [b, 0], [0, left], [1, faceA]);
    g.fill();
    quad(g, [w, 0], [w, w], [q, q], [q, b]);
    g.fillStyle = line(g, [q, 0], [w, 0], [0, faceB], [0.15, right], [1, right]);
    g.fill();
    quad(g, [0, w], [w, w], [q, q], [b, q]);
    g.fillStyle = line(g, [0, q], [0, w], [0, right], [0.25, bottom], [1, bottom]);
    g.fill();
    quad(g, [0, 0], [w, 0], [q, b], [b, b]);
    g.fillStyle = line(g, [0, 0], [0, b], [0, '#ffffff'], [0.22, top], [1, left]);
    g.fill();

    // the raised face
    g.beginPath();
    g.roundRect(b, b, q - b, q - b, w * 0.035);
    g.fillStyle = line(g, [0, b], [0, q], [0, faceA], [1, faceB]);
    g.fill();
    if (open) {
      const o = b * 1.02, e = w - o;
      g.beginPath();
      g.roundRect(o, o, e - o, e - o, w * 0.07);
      g.fillStyle = line(g, [0, o], [0, e], [0, bottom], [1, right]);
      g.fill();
      g.save();
      g.clip();
      g.fillStyle = 'rgba(8,4,40,.42)';
      g.fillRect(0, 0, w, w);
      g.strokeStyle = 'rgba(0,0,20,.45)';
      g.lineWidth = w * 0.07;
      g.strokeRect(o - w * 0.02, o - w * 0.01, e - o + w * 0.04, w);
      g.restore();
    } else {
      // a soft sheen across the upper left half, as from a window
      g.save();
      g.clip();
      quad(g, [b, b], [q, b], [b + (q - b) * 0.2, q], [b, q]);
      g.fillStyle = line(g, [b, b], [q, q], [0, 'rgba(255,255,255,.3)'], [0.6, 'rgba(255,255,255,.05)'], [1, 'rgba(255,255,255,0)']);
      g.fill();
      g.restore();
      if (marks) {
        for (const [dy, col] of [[0.022, 'rgba(255,255,255,.45)'], [0, bottom]]) {
          g.save();
          g.translate(w / 2, w * (0.5 + dy));
          g.scale(w * 0.17, w * 0.17);
          g.beginPath();
          MARKS[c](g);
          g.globalAlpha = 0.62;
          g.fillStyle = col;
          g.fill();
          g.restore();
        }
      }
    }
    // hairlines where the face meets the bevels
    g.lineWidth = Math.max(1, w * 0.016);
    g.strokeStyle = 'rgba(255,255,255,.42)';
    g.beginPath();
    g.moveTo(b, q);
    g.lineTo(b, b);
    g.lineTo(q, b);
    g.stroke();
    g.strokeStyle = 'rgba(0,0,20,.16)';
    g.beginPath();
    g.moveTo(q, b);
    g.lineTo(q, q);
    g.lineTo(b, q);
    g.stroke();
    // a glint on the upper left corner
    g.fillStyle = 'rgba(255,255,255,.85)';
    g.beginPath();
    g.roundRect(w * 0.06, w * 0.045, w * 0.2, w * 0.042, w * 0.02);
    g.fill();
    g.beginPath();
    g.arc(w * 0.315, w * 0.066, w * 0.021, 0, 7);
    g.fill();
    g.restore();
    g.beginPath();
    g.roundRect(0, 0, w, w, w * 0.075);
    g.strokeStyle = 'rgba(8,4,36,.55)';
    g.lineWidth = Math.max(1, w * 0.018);
    g.stroke();
    return cv;
  }

  function blank(s) {
    const cv = canvas(s), g = cv.getContext('2d');
    g.beginPath();
    g.roundRect(cv.width * 0.012, cv.width * 0.012, cv.width * 0.976, cv.width * 0.976, cv.width * 0.075);
    g.fillStyle = '#fffdf0';
    g.fill();
    return cv;
  }

  /** The sunlet: r is the radius of its face, look the way its eyes point, shut 0 to 1. */
  function sunlet(g, x, y, r, { look = [0, 0], shut = 0, turn = 0, joy = 0 } = {}) {
    g.save();
    g.translate(x, y);
    g.save();
    g.rotate(turn);
    g.fillStyle = '#ffa51f';
    for (let i = 0; i < 10; i++) {
      g.rotate(Math.PI / 5);
      g.beginPath();
      g.roundRect(-r * 0.17, -r * (1.36 + joy * 0.14), r * 0.34, r * 0.6, r * 0.15);
      g.fill();
    }
    g.restore();
    const body = g.createRadialGradient(-r * 0.3, -r * 0.4, 0, 0, 0, r * 1.05);
    body.addColorStop(0, '#fffbd0');
    body.addColorStop(0.45, '#ffdf4d');
    body.addColorStop(1, '#ffb01c');
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fillStyle = body;
    g.fill();
    g.strokeStyle = '#e8850c';
    g.lineWidth = r * 0.08;
    g.stroke();
    g.fillStyle = 'rgba(255,104,84,.55)';
    for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * r * 0.62, r * 0.24, r * 0.19, r * 0.13, 0, 0, 7); g.fill(); }
    const ex = look[0] * r * 0.12, ey = look[1] * r * 0.1;
    for (const k of [-1, 1]) {
      g.fillStyle = '#42200a';
      g.beginPath();
      g.ellipse(k * r * 0.34 + ex, -r * 0.06 + ey, r * 0.135, r * 0.19 * Math.max(0.1, 1 - shut), 0, 0, 7);
      g.fill();
      if (shut < 0.5) { g.fillStyle = '#fff'; g.beginPath(); g.arc(k * r * 0.34 + ex - r * 0.04, -r * 0.13 + ey, r * 0.055, 0, 7); g.fill(); }
    }
    g.strokeStyle = '#42200a';
    g.fillStyle = '#b8321e';
    g.lineWidth = r * 0.09;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(ex, r * 0.2 + ey, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI);
    if (joy > 0.3) { g.closePath(); g.fill(); }
    g.stroke();
    g.restore();
  }

  /** A sky over stepped hills, w by h pixels; u is the size of one step. */
  function sky(k, w, h, u) {
    const d = SKIES[k], cv = canvas(w, h), g = cv.getContext('2d'), rnd = seeded(k * 31 + 7), sx = w / 2, sy = h * 0.82, far = Math.hypot(w, h);
    g.fillStyle = line(g, [0, 0], [0, h * 0.95], [0, d.sky[0]], [0.38, d.sky[1]], [0.72, d.sky[2]], [1, d.sky[3]]);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < (d.stars || 0); i++) {
      const y = Math.pow(rnd(), 1.4) * 0.7, z = u * (0.03 + rnd() * 0.05);
      g.globalAlpha = (0.3 + rnd() * 0.6) * (1 - y);
      g.fillStyle = '#fff';
      g.fillRect(rnd() * w, y * h, z, z);
    }
    g.globalAlpha = 1;
    if (d.aurora) {
      g.save();
      g.globalCompositeOperation = 'screen';
      for (const [col, y0, off] of [['#35f0a6', 0.5, 0.4], ['#2fc6e8', 0.38, 2.2], ['#a56cf5', 0.3, 4]])
        for (let i = 0; i < 160; i++) {
          const x = i / 160, y = y0 + Math.sin(x * 7 + off) * 0.06, tall = 0.24 + 0.12 * Math.sin(x * 9 + off * 2) + rnd() * 0.04;
          g.fillStyle = line(g, [0, (y - tall) * h], [0, (y + 0.04) * h], [0, col + '00'], [0.8, col + '42'], [1, col + '00']);
          const from = Math.floor(x * w); // whole pixels, so the strips neither overlap nor leave gaps
          g.fillRect(from, (y - tall) * h, Math.floor(((i + 1) / 160) * w) - from, (tall + 0.04) * h);
        }
      g.restore();
    }
    // rays from the sun below the board
    const ray = g.createRadialGradient(sx, sy, 0, sx, sy, far * 0.75);
    ray.addColorStop(0, d.glow + '50');
    ray.addColorStop(1, d.glow + '00');
    g.fillStyle = ray;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.1;
      quad(g, [sx, sy], [sx + Math.cos(a) * far, sy + Math.sin(a) * far], [sx + Math.cos(a + 0.17) * far, sy + Math.sin(a + 0.17) * far]);
      g.fill();
    }
    const glow = g.createRadialGradient(sx, sy, 0, sx, sy, Math.max(w, h) * 0.55);
    glow.addColorStop(0, d.glow + 'd0');
    glow.addColorStop(0.4, d.glow + '4a');
    glow.addColorStop(1, d.glow + '00');
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    // clouds and hills are stacked from the same square as the blocks
    const c = u * 0.5;
    for (let i = 0; i < (d.clouds || 0); i++) {
      const x = Math.round((((i + rnd() * 0.8) / d.clouds) * w) / c) * c, y = Math.round(((0.12 + rnd() * 0.45) * h) / c) * c, n = 4 + Math.floor(rnd() * 4);
      g.fillStyle = 'rgba(255,255,255,.3)';
      g.beginPath();
      g.rect(x, y, n * c, c);
      g.rect(x + c, y - c, (n - 2) * c, c);
      if (n > 5) g.rect(x + 2 * c, y - 2 * c, (n - 4) * c, c);
      g.fill();
    }
    d.hills.forEach((col, i) => {
      const a = rnd() * 6, b = rnd() * 6, from = h - u * (3.6 - i * 1.15);
      for (let x = -1; x * u < w + u; x++) {
        const y = from - Math.round(Math.sin(x * 0.5 + a) * 1.2 + Math.sin(x * 1.13 + b) * 0.8) * u * 0.5;
        g.fillStyle = col;
        g.fillRect(Math.floor(x * u), y, Math.ceil(u) + 1, h - y + 1);
        g.fillStyle = 'rgba(255,255,255,.16)';
        g.fillRect(Math.floor(x * u), y, Math.ceil(u), Math.max(1, u * 0.07));
      }
    });
    return cv;
  }

  /** Seven letters, seven block colours, and a sunlet coming up behind them. */
  function logo(cv, h, dpr) {
    const g = cv.getContext('2d'), f = h * 0.66, text = 'Sunpane', font = `700 ${f}px Fredoka, "Segoe UI", sans-serif`;
    g.font = font;
    const gap = f * 0.035, widths = [...text].map((c) => g.measureText(c).width + gap), total = widths.reduce((a, b) => a + b, 0), w = Math.ceil(total + f * 0.5);
    cv.width = w * dpr;
    cv.height = h * dpr;
    cv.style.width = w + 'px';
    cv.style.height = h + 'px';
    g.scale(dpr, dpr);
    g.font = font;
    g.lineJoin = 'round';
    const base = h * 0.74;
    sunlet(g, w / 2, h * 0.3, h * 0.2, { look: [0, 0.8], turn: 0.3 });
    const each = (draw) => {
      let x = (w - total) / 2 + gap / 2;
      [...text].forEach((c, i) => {
        g.save();
        g.translate(x + (widths[i] - gap) / 2, base + Math.sin(i * 1.9) * h * 0.012);
        g.rotate([-0.07, 0.03, -0.03, 0.03, -0.03, 0.03, 0.07][i]);
        g.textAlign = 'center';
        draw(c, i);
        g.restore();
        x += widths[i];
      });
    };
    each((c) => { g.strokeStyle = '#150d48'; g.lineWidth = f * 0.25; g.strokeText(c, 0, 0); g.strokeText(c, 0, f * 0.07); });
    each((c, i) => { g.strokeStyle = g.fillStyle = BLOCKS[i + 1][5]; g.lineWidth = f * 0.05; for (let k = 4; k > 0; k--) { g.strokeText(c, 0, f * 0.016 * k); g.fillText(c, 0, f * 0.016 * k); } });
    each((c, i) => {
      const [a, b, top] = BLOCKS[i + 1];
      g.strokeStyle = top;
      g.lineWidth = f * 0.05;
      g.strokeText(c, 0, 0);
      g.fillStyle = line(g, [0, -f * 0.7], [0, f * 0.1], [0, top], [0.3, a], [1, b]);
      g.fillText(c, 0, 0);
    });
  }

  window.SunpaneBlocks = { BLOCKS, SKIES, canvas, block, blank, sunlet, sky, logo };
})();
