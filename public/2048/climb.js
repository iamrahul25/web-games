/*
 * The default look of 2048: a climb. 2 is the sea floor and 2048 is the sun, and each new highest tile lifts the whole
 * scene one stop higher. This file paints that scene and lays out the page (climb.css); the game itself is game.js.
 */
(function () {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  /** The stop each tile stands for, by power of two. */
  const PLACES = ['', 'Sea floor', 'Jellyfish', 'Coral reef', 'Open water', 'The surface', 'The island', 'Mountain tops', 'The clouds', 'Sunset', 'The moon', 'The sun'];

  /* Heights are in screens: 0 is the sea floor, SEA the waterline, 6 the top. cam is the height of the screen's lower edge. */
  const SEA = 2.72, STEP = 0.5;
  const cv = document.getElementById('scene'), g = cv.getContext('2d'), page = document.getElementById('climb');
  let W = 0, H = 0, cam = 0, camFrom = 0, camTo = 0, camT = 1;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const ramp = (keys) => {
    const k = keys.map(([a, c]) => [a, rgb(c)]);
    return (a) => {
      let i = 1;
      while (i < k.length - 1 && k[i][0] < a) i++;
      const [a0, c0] = k[i - 1], [a1, c1] = k[i], t = Math.min(1, Math.max(0, (a - a0) / (a1 - a0)));
      return `rgb(${c0.map((v, j) => Math.round(v + (c1[j] - v) * t))})`;
    };
  };
  const water = ramp([[0, '#063352'], [0.8, '#0a5c80'], [1.6, '#118fa8'], [SEA, '#55d2ca']]);
  const sky = ramp([[SEA, '#fff0c2'], [3.0, '#c9eeea'], [3.45, '#74cdf0'], [3.95, '#6fa9ea'], [4.2, '#ffc2a3'], [4.45, '#f5838c'], [4.8, '#a44a96'], [5.2, '#492c85'], [5.6, '#261a60'], [6, '#1a1147']]);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const STARS = Array.from({ length: 130 }, () => [rand(), 4.5 + rand() * 1.6, 0.7 + rand() * 1.8, rand() * 6]);
  const BUBBLES = Array.from({ length: 34 }, () => [rand(), rand(), 2 + rand() * 7, 0.03 + rand() * 0.05]);

  /** Screen height of a world height; far things (p < 1) pass more slowly, and sit exactly right when the camera is at `home`. */
  const Y = (alt, p = 1, home = cam) => H * (1 - (alt - home) + (cam - home) * p);
  const path = (fill, draw) => { g.beginPath(); draw(); g.fillStyle = fill; g.fill(); };
  const disc = (x, y, r, c) => path(c, () => g.arc(x, y, r, 0, 7));
  const seen = (y, r) => y > -r && y < H + r;

  function cloud(x, y, s, c, shade) {
    if (!seen(y, s * 2)) return;
    const puff = (dx, dy, col) => path(col, () => {
      for (const [a, b, r] of [[-0.85, 0, 0.36], [-0.4, -0.3, 0.5], [0.22, -0.42, 0.58], [0.8, -0.08, 0.42]]) { g.moveTo(x + dx + (a + r) * s, y + dy + b * s); g.arc(x + dx + a * s, y + dy + b * s, r * s, 0, 7); }
      g.roundRect(x + dx - 1.2 * s, y + dy - 0.16 * s, 2.4 * s, 0.52 * s, 0.26 * s);
    });
    puff(0, 0, shade);
    g.save(); g.beginPath(); g.rect(x - s * 1.3, y - s * 1.1, s * 2.6, s * 1.22); g.clip(); puff(-s * 0.04, -s * 0.08, c); g.restore();
  }
  function peak(x, top, half, p, body, dark, snow) {
    const y = Y(top, p, 3), b = Y(SEA - 0.2, p, 3), h = b - y, w = half * H;
    if (y > H) return;
    path(body, () => { g.moveTo(x - w, b); g.quadraticCurveTo(x - w * 0.36, y + h * 0.45, x, y); g.quadraticCurveTo(x + w * 0.36, y + h * 0.45, x + w, b); });
    path(dark, () => { g.moveTo(x, y); g.quadraticCurveTo(x + w * 0.36, y + h * 0.45, x + w, b); g.lineTo(x + w * 0.1, b); g.lineTo(x + w * 0.2, y + h * 0.62); g.lineTo(x - w * 0.04, y + h * 0.4); g.lineTo(x + w * 0.07, y + h * 0.22); });
    if (snow) {
      const at = (k) => w * k * 0.62;
      path('#ffffff', () => { g.moveTo(x, y); g.lineTo(x + at(0.28), y + h * 0.2); g.lineTo(x + at(0.15), y + h * 0.17); g.lineTo(x + at(0.05), y + h * 0.25); g.lineTo(x - at(0.07), y + h * 0.18); g.lineTo(x - at(0.2), y + h * 0.24); g.lineTo(x - at(0.28), y + h * 0.2); });
      path('#cfdcf4', () => { g.moveTo(x, y); g.lineTo(x + at(0.28), y + h * 0.2); g.lineTo(x + at(0.15), y + h * 0.17); g.lineTo(x + at(0.05), y + h * 0.25); });
    }
  }
  function palm(x, y, s, lean, t) {
    const tx = x + lean * s, ty = y - s;
    g.strokeStyle = '#8a5a2e'; g.lineWidth = s * 0.07; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * s * 0.15, y - s * 0.6, tx, ty); g.stroke();
    for (const [a, c] of [[-2.9, '#2d7f3a'], [-0.25, '#2d7f3a'], [-2.3, '#3f9e45'], [-0.85, '#3f9e45'], [-1.6, '#62bd52'], [2.75, '#62bd52'], [0.4, '#4cab49']]) {
      const k = a + Math.sin(t * 0.9 + a) * 0.04, ex = tx + Math.cos(k) * s * 0.58, ey = ty + Math.sin(k) * s * 0.34 + s * 0.2;
      path(c, () => { g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(k) * s * 0.36, ty + Math.sin(k) * s * 0.5 - s * 0.14, ex, ey); g.quadraticCurveTo(tx + Math.cos(k) * s * 0.26, ty + Math.sin(k) * s * 0.3 + s * 0.02, tx, ty); });
    }
    disc(tx - s * 0.03, ty + s * 0.05, s * 0.045, '#6b3f1c'); disc(tx + s * 0.05, ty + s * 0.06, s * 0.045, '#7d4c24');
  }
  function balloon(x, y, r, a, b) {
    if (!seen(y, r * 3)) return;
    const shape = (w, c) => path(c, () => { g.moveTo(x, y + r * 1.35); g.bezierCurveTo(x - w * 1.5, y + r * 0.4, x - w * 1.25, y - r, x, y - r); g.bezierCurveTo(x + w * 1.25, y - r, x + w * 1.5, y + r * 0.4, x, y + r * 1.35); });
    shape(r, a); shape(r * 0.68, b); shape(r * 0.32, a);
    g.save(); g.beginPath(); g.rect(x + r * 0.3, y - r, r, r * 2.4); g.clip(); g.globalAlpha = 0.14; shape(r, '#3a0a2a'); g.restore();
    g.strokeStyle = '#7b4a22'; g.lineWidth = Math.max(1, r * 0.03);
    g.beginPath(); g.moveTo(x - r * 0.16, y + r * 1.2); g.lineTo(x - r * 0.14, y + r * 1.6); g.moveTo(x + r * 0.16, y + r * 1.2); g.lineTo(x + r * 0.14, y + r * 1.6); g.stroke();
    path('#9b5e2c', () => g.roundRect(x - r * 0.18, y + r * 1.55, r * 0.36, r * 0.28, r * 0.06));
  }
  function fish(x, y, s, c, fin, dir) {
    if (!seen(y, s * 2)) return;
    g.save(); g.translate(x, y); g.scale(dir, 1);
    path(fin, () => { g.moveTo(-s * 0.7, 0); g.lineTo(-s * 1.35, -s * 0.5); g.quadraticCurveTo(-s * 1.1, 0, -s * 1.35, s * 0.5); g.moveTo(-s * 0.2, -s * 0.4); g.quadraticCurveTo(0, -s * 0.85, s * 0.35, -s * 0.35); });
    path(c, () => g.ellipse(0, 0, s, s * 0.52, 0, 0, 7));
    path('rgba(255,255,255,.35)', () => g.ellipse(s * 0.05, -s * 0.2, s * 0.7, s * 0.2, 0, 0, 7));
    disc(s * 0.6, -s * 0.08, s * 0.12, '#fff'); disc(s * 0.63, -s * 0.08, s * 0.06, '#12304f');
    g.restore();
  }
  function jelly(x, y, s, c, d, t) {
    if (!seen(y, s * 4)) return;
    const b = Math.sin(t * 1.6 + x) * 0.07;
    g.strokeStyle = d; g.lineWidth = s * 0.09; g.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * s * 0.32, y); g.bezierCurveTo(x + i * s * 0.5, y + s * 0.8, x + i * s * 0.2 + Math.sin(t + i) * s * 0.3, y + s * 1.4, x + i * s * 0.34, y + s * (2.2 - Math.abs(i) * 0.3)); g.stroke(); }
    path(c, () => { g.moveTo(x - s * (1 + b), y); g.bezierCurveTo(x - s, y - s * (1.35 - b), x + s, y - s * (1.35 - b), x + s * (1 + b), y); for (let i = 3; i >= 0; i--) g.quadraticCurveTo(x + (i - 1.5) * s * 0.5, y + s * 0.22, x + (i - 2) * s * 0.5 * (1 + b), y); });
    path('rgba(255,255,255,.3)', () => g.ellipse(x - s * 0.3, y - s * 0.6, s * 0.34, s * 0.16, -0.5, 0, 7));
  }
  function kelp(x, base, h, c, t) {
    const n = 9; let px = x, py = base;
    for (let i = 1; i <= n; i++) {
      const nx = x + Math.sin(t * 0.8 + i * 0.6 + x) * i * h * 0.008, ny = base - (h * i) / n;
      g.strokeStyle = c; g.lineWidth = h * 0.018; g.lineCap = 'round';
      g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke();
      const d = i % 2 ? 1 : -1, l = h * 0.11 * (1.25 - i / n / 1.6);
      path(c, () => { g.moveTo(nx, ny); g.quadraticCurveTo(nx + d * l * 0.5, ny - l * 0.9, nx + d * l, ny - l * 0.5); g.quadraticCurveTo(nx + d * l * 0.6, ny + l * 0.1, nx, ny); });
      px = nx; py = ny;
    }
  }
  function coral(x, y, s, c) {
    g.strokeStyle = c; g.lineWidth = s * 0.17; g.lineCap = 'round'; g.lineJoin = 'round';
    const arm = (ax, ay, a, l, d) => {
      const bx = ax + Math.cos(a) * l, by = ay + Math.sin(a) * l;
      g.moveTo(ax, ay); g.lineTo(bx, by);
      if (d) { arm(bx, by, a - 0.5, l * 0.72, d - 1); arm(bx, by, a + 0.45, l * 0.72, d - 1); }
    };
    g.beginPath(); arm(x, y, -1.57, s * 0.6, 3); g.stroke();
  }
  function ledge(side, alt, t) {
    const y = Y(alt), w = Math.min(W * 0.3, H * 0.5), x = side < 0 ? 0 : W, d = -side;
    if (!seen(y, H * 0.6)) return;
    coral(x + d * w * 0.2, y - H * 0.02, H * 0.085, '#ff7f6b'); coral(x + d * w * 0.5, y + H * 0.02, H * 0.06, '#ffb05a');
    kelp(x + d * w * 0.36, y + H * 0.02, H * 0.2, '#1fa582', t);
    path('#0e5f7c', () => { g.moveTo(x, y - H * 0.04); g.bezierCurveTo(x + d * w * 0.5, y - H * 0.07, x + d * w * 0.95, y + H * 0.02, x + d * w * 0.8, y + H * 0.1); g.bezierCurveTo(x + d * w * 0.6, y + H * 0.2, x + d * w * 0.3, y + H * 0.18, x, y + H * 0.4); });
    path('#1b86a0', () => { g.moveTo(x, y - H * 0.04); g.bezierCurveTo(x + d * w * 0.5, y - H * 0.07, x + d * w * 0.95, y + H * 0.02, x + d * w * 0.8, y + H * 0.06); g.bezierCurveTo(x + d * w * 0.6, y + H * 0.035, x + d * w * 0.3, y + H * 0.05, x, y + H * 0.04); });
    for (const [a, r, c] of [[0.1, 0.03, '#d65fa5'], [0.64, 0.024, '#ff7f6b'], [0.3, 0.02, '#ffd45e']]) path(c, () => g.arc(x + d * w * a, y + H * 0.005, H * r, Math.PI, 0));
  }

  function scene(t) {
    g.clearRect(0, 0, W, H);
    // sky and sea as one gradient, cut at the waterline
    const bg = g.createLinearGradient(0, H, 0, 0);
    for (let i = 0; i <= 12; i++) { const a = cam + i / 12; bg.addColorStop(i / 12, a < SEA ? water(a) : sky(a)); }
    const cut = SEA - cam;
    if (cut > 0 && cut < 1) { bg.addColorStop(cut, water(SEA)); bg.addColorStop(Math.min(1, cut + 0.001), sky(SEA)); }
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    if (cam > 3.7) {
      for (const [x, a, r, p] of STARS) {
        const y = Y(a, 0.9, 5);
        if (y < -4 || y > H) continue;
        g.globalAlpha = Math.min(1, Math.max(0, (a - 4.5) * 1.6)) * (0.65 + 0.35 * Math.sin(t * 1.5 + p));
        disc(x * W, y, r, '#fff6d8');
      }
      g.globalAlpha = 1;
      // the sun, at the very top
      const sx = W * 0.86, sy = Y(5.82, 1), sr = H * 0.36;
      if (sy > -sr * 3) {
        const glow = g.createRadialGradient(sx, sy, sr * 0.8, sx, sy, sr * 3.4);
        glow.addColorStop(0, 'rgba(255,170,60,.95)'); glow.addColorStop(0.35, 'rgba(240,90,90,.5)'); glow.addColorStop(1, 'rgba(160,50,140,0)');
        g.fillStyle = glow; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * Math.PI * 2 + t * 0.03, l = sr * (i % 2 ? 1.5 : 1.8);
          path('rgba(255,205,80,.55)', () => { g.moveTo(sx + Math.cos(a - 0.13) * sr, sy + Math.sin(a - 0.13) * sr); g.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); g.lineTo(sx + Math.cos(a + 0.13) * sr, sy + Math.sin(a + 0.13) * sr); });
        }
        disc(sx, sy, sr * 1.08, '#ffae2e'); disc(sx, sy, sr, '#ffc93e'); disc(sx - sr * 0.08, sy - sr * 0.08, sr * 0.82, '#ffdc63');
      }
      // the moon
      const mx = W * 0.1, my = Y(5.17), mr = H * 0.13;
      if (seen(my, mr * 3)) {
        disc(mx, my, mr * 1.5, 'rgba(255,240,190,.08)'); disc(mx, my, mr * 1.22, 'rgba(255,240,190,.12)');
        disc(mx, my, mr, '#e0c98b');
        g.save(); g.beginPath(); g.arc(mx, my, mr, 0, 7); g.clip(); disc(mx - mr * 0.2, my - mr * 0.16, mr, '#fff3c9');
        for (const [a, b, r] of [[-0.35, -0.3, 0.2], [0.2, 0.15, 0.26], [-0.3, 0.45, 0.13], [0.35, -0.45, 0.12]]) { disc(mx + a * mr, my + b * mr, r * mr, '#e8d193'); disc(mx + (a + 0.03) * mr, my + (b + 0.04) * mr, r * mr * 0.8, '#f2dfa8'); }
        g.restore();
      }
    }

    if (cam > 1.6 && cam < 4.3) {
      const far = 0.75;
      for (const [x, a, w] of [[0.02, 3.42, 0.5], [0.34, 3.3, 0.5], [0.66, 3.36, 0.52], [1.0, 3.46, 0.5]]) peak(x * W, a, w, far, '#a9cfe6', '#8fbbdc', false);
      for (const [x, a, w] of [[0.1, 3.5, 0.5], [0.5, 3.18, 0.4], [0.93, 3.6, 0.56]]) peak(x * W, a, w, 0.9, '#7b8fd6', '#5d6cbd', true);
    }
    const drift = (x, v) => (((x * W + t * v) % (W * 1.3)) + W * 1.3) % (W * 1.3) - W * 0.15;
    if (cam > 1.9 && cam < 5) {
      for (const [x, a, s, v] of [[0.05, 3.32, 0.07, 5], [1.1, 3.22, 0.055, 4], [0.35, 3.82, 0.09, 6], [1.02, 3.74, 0.1, 5], [0.16, 3.66, 0.08, 4], [0.75, 4.0, 0.08, 7]]) cloud(drift(x, v), Y(a), s * H, '#ffffff', '#cfe5f5');
      const bob = (k) => Math.sin(t * 0.7 + k) * H * 0.008;
      balloon(W * 0.08, Y(4.06) + bob(0), H * 0.085, '#e5413a', '#ffd45e');
      balloon(W * 0.92, Y(3.96) + bob(2), H * 0.11, '#7a5be0', '#ffffff');
      balloon(W * 0.8, Y(4.28) + bob(4), H * 0.04, '#0f9d98', '#ffe9b8');
    }
    // a floor of clouds at sunset
    if (cam > 3.1 && cam < 5) {
      for (const [a, c, r, v, o] of [[4.26, [255, 184, 168], 0.1, 3, 0.1], [4.17, [255, 211, 190], 0.11, 5, 0.6], [4.07, [255, 240, 226], 0.12, 8, 0.3]]) {
        const y = Y(a, 1), R = r * H;
        if (!seen(y, R * 3)) continue;
        const fade = g.createLinearGradient(0, y, 0, y + R * 2.6);
        fade.addColorStop(0, `rgb(${c})`); fade.addColorStop(1, `rgba(${c},0)`);
        path(fade, () => { const gap = R * 1.15, off = ((t * v + o * R) % gap) - gap; for (let x = off, i = 0; x < W + gap * 2; x += gap, i++) { const k = R * (0.8 + 0.3 * Math.sin(Math.round((x - off) / gap) * 2.4 + o * 9)); g.moveTo(x + k, y); g.arc(x, y, k, Math.PI, 0); } g.rect(0, y - 1, W, R * 2.6); });
      }
    }
    if (cam > 2 && cam < 3.9) {
      g.strokeStyle = '#33507a'; g.lineWidth = Math.max(2, H * 0.004); g.lineCap = 'round'; g.lineJoin = 'round';
      for (const [x, a, s] of [[0.2, 3.36, 1], [0.25, 3.41, 0.7], [0.9, 3.3, 0.9], [0.16, 3.58, 0.8], [0.86, 3.88, 0.8]]) {
        const bx = drift(x, 14), by = Y(a), k = H * 0.02 * s, f = Math.sin(t * 5 + x * 20) * 0.4;
        g.beginPath(); g.moveTo(bx - k, by - k * (0.5 + f)); g.quadraticCurveTo(bx - k * 0.4, by - k * 0.5, bx, by); g.quadraticCurveTo(bx + k * 0.4, by - k * 0.5, bx + k, by - k * (0.5 + f)); g.stroke();
      }
    }

    const wl = Y(SEA);
    if (wl > -H * 0.1 && wl < H * 1.7) {
      // islands, with their feet under water
      const isle = (x, w, h, c, d) => { path(c, () => { g.moveTo(x - w, wl); g.bezierCurveTo(x - w * 0.6, wl - h * 1.2, x + w * 0.5, wl - h * 1.3, x + w, wl); }); path(d, () => { g.moveTo(x + w * 0.1, wl - h * 0.93); g.quadraticCurveTo(x + w * 0.62, wl - h * 0.85, x + w, wl); g.lineTo(x + w * 0.3, wl); g.quadraticCurveTo(x + w * 0.45, wl - h * 0.5, x + w * 0.1, wl - h * 0.93); }); };
      isle(W * 0.02, H * 0.42, H * 0.17, '#4caf50', '#2f8a42'); isle(W * 1.0, H * 0.36, H * 0.12, '#4caf50', '#2f8a42');
      isle(W * 0.06, H * 0.4, H * 0.06, '#ffe2a0', '#eec67a'); isle(W * 0.97, H * 0.36, H * 0.05, '#ffe2a0', '#eec67a');
      palm(W * 0.09, wl - H * 0.035, H * 0.21, 0.18, t); palm(W * 0.055, wl - H * 0.04, H * 0.15, -0.2, t + 2); palm(W * 0.94, wl - H * 0.03, H * 0.18, -0.2, t + 4);
      // the boat
      const bx = W * 0.84 + Math.sin(t * 0.25) * H * 0.03, by = wl + Math.sin(t * 1.1) * H * 0.005, s = H * 0.1;
      g.save(); g.translate(bx, by); g.rotate(Math.sin(t * 1.1 + 1) * 0.03);
      path('#ffffff', () => { g.moveTo(-s * 0.05, -s * 1.5); g.quadraticCurveTo(-s * 0.2, -s * 0.6, -s * 0.8, -s * 0.28); g.lineTo(-s * 0.05, -s * 0.28); });
      path('#ffd45e', () => { g.moveTo(s * 0.04, -s * 1.25); g.quadraticCurveTo(s * 0.55, -s * 0.8, s * 0.62, -s * 0.28); g.lineTo(s * 0.04, -s * 0.28); });
      path('#e5413a', () => { g.moveTo(-s * 0.95, -s * 0.2); g.lineTo(s * 0.95, -s * 0.2); g.quadraticCurveTo(s * 0.7, s * 0.2, s * 0.5, s * 0.2); g.lineTo(-s * 0.6, s * 0.2); g.quadraticCurveTo(-s * 0.85, s * 0.1, -s * 0.95, -s * 0.2); });
      g.restore();
      // the sea in front
      const wave = (dy, amp, v, l) => { g.moveTo(0, H * 2); g.lineTo(0, wl + dy); for (let x = 0; x <= W + 16; x += 16) g.lineTo(x, wl + dy + Math.sin(x / (H * l) + t * v) * H * amp); g.lineTo(W, H * 2); };
      const deep = g.createLinearGradient(0, wl, 0, Math.max(wl + 1, H));
      for (let i = 0; i <= 6; i++) deep.addColorStop(i / 6, water(SEA - ((i / 6) * (Math.max(wl + 1, H) - wl)) / H));
      path('#d6fbf2', () => wave(-H * 0.006, 0.006, 0.8, 0.05)); path(deep, () => wave(H * 0.004, 0.006, 0.8, 0.05));
      path('rgba(4,60,96,.28)', () => { for (const [x, w] of [[0.02, 0.5], [1, 0.42]]) { g.moveTo(x * W - w * H, wl + H * 0.02); g.quadraticCurveTo(x * W - w * H * 0.3, wl + H * 0.3, x * W, wl + H * 0.42); g.quadraticCurveTo(x * W + w * H * 0.3, wl + H * 0.3, x * W + w * H, wl + H * 0.02); } });
    }

    if (cam < SEA) {
      const top = Math.max(0, wl);
      // sunlight falling through the water
      for (let i = 0; i < 6; i++) {
        const x = W * (0.04 + i * 0.19) + Math.sin(t * 0.2 + i * 2) * W * 0.02, w = H * (0.05 + (i % 3) * 0.035), y1 = wl + H * (1.5 + (i % 2) * 0.35);
        if (y1 < 0) continue;
        const ray = g.createLinearGradient(0, wl, 0, y1);
        ray.addColorStop(0, 'rgba(240,255,235,.26)'); ray.addColorStop(1, 'rgba(240,255,235,0)');
        path(ray, () => { g.moveTo(x, top); g.lineTo(x + w, top); const k = (y1 - top) * 0.32; g.lineTo(x + w * 2.2 - k, y1); g.lineTo(x - w * 0.8 - k, y1); });
      }
      // a whale far off, then fish
      const hx = W * 0.9 + Math.sin(t * 0.08) * W * 0.04, hy = Y(1.98, 0.9, 1.5), hs = H * 0.15;
      if (seen(hy, hs * 2)) {
        path('#1b7f9c', () => { g.moveTo(hx - hs * 1.5, hy); g.bezierCurveTo(hx - hs * 1.4, hy - hs * 0.9, hx + hs * 0.3, hy - hs * 0.75, hx + hs * 1.3, hy - hs * 0.1); g.lineTo(hx + hs * 1.9, hy - hs * 0.55); g.quadraticCurveTo(hx + hs * 1.7, hy - hs * 0.05, hx + hs * 1.85, hy + hs * 0.3); g.lineTo(hx + hs * 1.3, hy + hs * 0.06); g.bezierCurveTo(hx + hs * 0.3, hy + hs * 0.6, hx - hs * 1.3, hy + hs * 0.65, hx - hs * 1.5, hy); });
        path('#7cc7d3', () => { g.moveTo(hx - hs * 1.49, hy + hs * 0.05); g.quadraticCurveTo(hx - hs * 0.6, hy + hs * 0.3, hx + hs * 0.2, hy + hs * 0.28); g.bezierCurveTo(hx - hs * 0.4, hy + hs * 0.55, hx - hs * 1.3, hy + hs * 0.5, hx - hs * 1.49, hy + hs * 0.05); });
        disc(hx - hs * 1.1, hy - hs * 0.06, hs * 0.05, '#06304f');
      }
      const swim = (x, v) => { const n = W * 1.3; return (((x * W + t * v) % n) + n) % n - W * 0.15; };
      for (let i = 0; i < 9; i++) { const k = i * 1.7; fish(swim(0.1 + (i % 3) * 0.035 + Math.floor(i / 3) * 0.025, 16), Y(1.86 + Math.sin(k) * 0.07) + Math.sin(t + k) * 3, H * 0.014, '#ffd45e', '#f2a52c', 1); }
      fish(swim(0.95, -13), Y(1.62), H * 0.034, '#ff8d4d', '#e5413a', -1); fish(swim(0.12, 11), Y(2.3), H * 0.03, '#ffb13d', '#e5413a', 1);
      fish(swim(0.8, -18), Y(2.42), H * 0.02, '#e88bd0', '#b54fa0', -1); fish(swim(0.2, 15), Y(1.5), H * 0.022, '#e88bd0', '#b54fa0', 1);
      fish(swim(0.1, 9), Y(0.42), H * 0.026, '#ff8d4d', '#e5413a', 1);
      ledge(-1, 1.2, t); ledge(1, 1.36, t + 3);
      const up = (k) => Math.sin(t * 0.5 + k) * H * 0.02;
      jelly(W * 0.07, Y(0.98) + up(0), H * 0.055, '#f79fb4', '#e07a98', t); jelly(W * 0.94, Y(1.0) + up(2), H * 0.04, '#c7a5f5', '#9d78dd', t + 2); jelly(W * 0.965, Y(0.66) + up(4), H * 0.06, '#f79fb4', '#e07a98', t + 4);
      // the floor
      if (cam < 1) {
        const f = Y(0);
        const dune = (a, b, c) => path(c, () => { g.moveTo(0, f + 2); g.lineTo(0, f - a * H); g.bezierCurveTo(W * 0.25, f - b * H, W * 0.4, f - a * 0.5 * H, W * 0.62, f - a * H); g.bezierCurveTo(W * 0.8, f - b * 1.2 * H, W * 0.92, f - b * H, W, f - b * H); g.lineTo(W, f + 2); });
        for (const [x, h, c] of [[0.015, 0.62, '#0f7c74'], [0.05, 0.46, '#16957e'], [0.985, 0.58, '#0f7c74'], [0.95, 0.4, '#16957e'], [0.13, 0.28, '#0f7c74']]) kelp(x * W, f - H * 0.08, h * H, c, t);
        dune(0.1, 0.17, '#b79d70');
        for (const [x, y, r] of [[0.9, 0.14, 0.07], [0.86, 0.12, 0.045]]) { path('#2c6580', () => g.arc(x * W, f - y * H, r * H, Math.PI, 0)); path('#3f829b', () => g.ellipse(x * W - r * H * 0.25, f - y * H - r * H * 0.5, r * H * 0.5, r * H * 0.28, -0.5, 0, 7)); }
        coral(W * 0.1, f - H * 0.09, H * 0.085, '#ff7f6b'); coral(W * 0.93, f - H * 0.12, H * 0.07, '#ffb05a');
        dune(0.05, 0.1, '#e3c88f');
        const cx = W * 0.17, cy = f - H * 0.045, k = H * 0.022;
        path('#e5413a', () => { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - 1.2, r = i % 2 ? k * 0.5 : k * 1.2; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.75); } });
      }
      for (const [x, o, r, v] of BUBBLES) {
        const y = H * 1.05 - ((o + t * v) % 1) * H * 1.1;
        if (y < wl + 8) continue;
        g.strokeStyle = 'rgba(225,255,250,.55)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x * W + Math.sin(t + o * 9) * 6, y, r, 0, 7); g.stroke();
        disc(x * W + Math.sin(t + o * 9) * 6 - r * 0.35, y - r * 0.35, r * 0.22, 'rgba(255,255,255,.8)');
      }
    }
  }

  // ---------- running ----------
  let on = false, raf = 0, lastT = 0;
  const paint = () => on && W && scene(performance.now() / 1000);
  /** A climb runs at full speed, the idle scene at 30 frames a second. Nothing runs in the other look or for players who ask for less motion. */
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const moving = camT < 1;
    if (now - lastT < (moving ? 12 : 31)) return;
    if (moving) {
      camT = Math.min(1, camT + Math.min(50, now - lastT) / 1700);
      cam = camFrom + (camTo - camFrom) * ease(camT);
    }
    lastT = now;
    scene(now / 1000);
  }
  function start() {
    cancelAnimationFrame(raf);
    raf = 0;
    if (!on) return;
    if (calm.matches) { cam = camTo; camT = 1; paint(); } else raf = requestAnimationFrame(loop);
  }
  calm.addEventListener('change', start);

  window.Climb2048 = {
    PLACES,
    /** Switches the scene on or off with the look. */
    show(yes) { on = yes; start(); },

    /** Moves the view to the stop of tile 2^e; jump skips the ride. */
    to(e, jump) {
      const next = (Math.min(11, Math.max(1, e)) - 1) * STEP;
      if (next === camTo && !jump) return;
      camFrom = cam;
      camTo = next;
      camT = 0;
      if (jump || calm.matches) { cam = next; camT = 1; paint(); }
    },

    /** True while the middle of the screen is under water. */
    wet: () => cam + 0.5 < SEA,

    /** Chooses the layout for this window and returns the board's side. */
    fit() {
      W = innerWidth;
      H = innerHeight;
      const wide = W >= 640 && W > H * 1.05, low = wide && H < 620, short = !wide && H < 700;
      const panel = low ? 220 : Math.min(330, Math.max(260, W * 0.24));
      const side = wide ? Math.min(H - (low ? 34 : 76), (W - panel - (low ? 50 : 72) - 48) / 1.14, 680) : Math.min(W - 40, H - (short ? 270 : 300), 600);
      const s = Math.max(200, Math.floor(side));
      page.classList.toggle('wide', wide);
      page.classList.toggle('low', low);
      page.classList.toggle('short', short);
      page.classList.toggle('tall', !wide && H - s > 372);
      page.style.setProperty('--panel', panel + 'px');
      const r = Math.min(1.5, devicePixelRatio || 1);
      cv.width = Math.round(W * r);
      cv.height = Math.round(H * r);
      g.setTransform(r, 0, 0, r, 0, 0);
      paint();
      return s;
    },
  };
})();
