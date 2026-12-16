/*
 * The pictures of Carrom, drawn in code: the board with its wood grain, lines and nets, the coins and strikers, and the
 * players' faces.
 */
(function () {
  const E = window.CarromEngine, { SIZE, COIN, POCKET } = E, TAU = Math.PI * 2;
  /** The width of the wooden frame, and of the whole board with it, in centimetres. */
  const FRAME = 5.4, TOTAL = SIZE + 2 * FRAME;
  const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  // ---------- wood ----------
  const perm = new Uint8Array(512);
  for (let i = 0, a = 7; i < 512; i++) { a = (a * 16807) % 2147483647; perm[i] = a & 255; }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const h = (i, j) => perm[perm[i & 255] + j] / 255;
    const a = h(xi, yi & 255), b = h(xi + 1, yi & 255), c = h(xi, (yi + 1) & 255), d = h(xi + 1, (yi + 1) & 255);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  /** A plank with its grain running across, w by h pixels and `cm` centimetres wide, in colours from dark to light. */
  function wood(w, h, cm, dark, light, seed, rings = 1) {
    const c = canvas(w, h), g = c.getContext('2d'), img = g.createImageData(c.width, c.height), px = img.data, k = cm / c.width, a = rgb(dark), b = rgb(light);
    for (let j = 0, p = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, p += 4) {
      const x = i * k, y = j * k, bend = noise(x * 0.045 + seed, y * 0.1) * 7 + noise(x * 0.016, y * 0.035 + seed) * 12;
      const ring = 0.5 + 0.5 * Math.sin((y * 0.55 + bend) * 1.9 * rings), fibre = noise(x * 0.35 + seed, y * 7), pore = noise(x * 0.9, y * 16 + seed);
      const t = 0.3 + ring * 0.36 + fibre * 0.26 + noise(x * 0.05, y * 0.05 + seed) * 0.16 - (pore > 0.84 ? 0.16 : 0);
      for (let q = 0; q < 3; q++) px[p + q] = a[q] + (b[q] - a[q]) * t;
      px[p + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  const BOARDS = [
    { id: 'birch', name: 'Birch', dark: '#cf9f5e', light: '#f3d7a4', line: '#2a1810', red: '#b5242e', frame: ['#3b170c', '#7c3d22'], edge: '#d99b4c' },
    { id: 'walnut', name: 'Walnut', dark: '#7d4a26', light: '#b57d4b', line: '#fbe6c0', red: '#f0b03c', frame: ['#1c0f0a', '#43271a'], edge: '#c28a4d' },
    { id: 'lagoon', name: 'Lagoon', dark: '#2c6377', light: '#4c8fa3', line: '#fff0cf', red: '#ffb84a', frame: ['#0f1d27', '#2b4556'], edge: '#8fc0c9' },
  ];

  /** The whole board from above, seat 0 at the bottom, `px` pixels wide. */
  function board(px, B) {
    const c = canvas(px), g = c.getContext('2d'), u = px / TOTAL, F = FRAME * 1.1;
    const quarter = (s) => { g.translate(TOTAL / 2, TOTAL / 2); g.rotate(s * Math.PI / 2); g.translate(-TOTAL / 2, -TOTAL / 2); };
    const circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); };
    g.scale(u, u);
    // the frame: four planks, mitred at the corners
    const plank = wood(Math.min(px, 1000), Math.min(px, 1000) * F / TOTAL, TOTAL, B.frame[0], B.frame[1], 31, 1.6);
    g.save();
    g.beginPath();
    g.roundRect(0, 0, TOTAL, TOTAL, 3.4);
    g.clip();
    for (let s = 0; s < 4; s++) {
      g.save();
      quarter(s);
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(TOTAL, 0); g.lineTo(TOTAL - F, F); g.lineTo(F, F); g.closePath();
      g.clip();
      g.drawImage(plank, 0, 0, TOTAL, F);
      const shade = g.createLinearGradient(0, 0, 0, FRAME);
      for (const [at, col] of [[0, 'rgba(0,0,0,.42)'], [0.14, 'rgba(255,235,210,.2)'], [0.5, 'rgba(255,235,210,.07)'], [0.86, 'rgba(0,0,0,.08)'], [1, 'rgba(0,0,0,.5)']]) shade.addColorStop(at, col);
      g.fillStyle = shade;
      g.fillRect(0, 0, TOTAL, F);
      g.strokeStyle = 'rgba(0,0,0,.35)';
      g.lineWidth = 0.14;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(FRAME, FRAME); g.stroke();
      g.restore();
    }
    g.restore();
    // a thin inlay runs round the frame
    g.strokeStyle = B.edge;
    g.globalAlpha = 0.75;
    g.lineWidth = 0.22;
    g.beginPath(); g.roundRect(FRAME * 0.5, FRAME * 0.5, TOTAL - FRAME, TOTAL - FRAME, 1.6); g.stroke();
    g.globalAlpha = 1;

    g.translate(FRAME, FRAME);
    const side = Math.min(1100, SIZE * u);
    g.drawImage(wood(side, side, SIZE, B.dark, B.light, 3), 0, 0, SIZE, SIZE);
    const glow = g.createRadialGradient(SIZE / 2, SIZE / 2, 6, SIZE / 2, SIZE / 2, SIZE * 0.72);
    glow.addColorStop(0, 'rgba(255,250,235,.2)'); glow.addColorStop(0.55, 'rgba(255,250,235,0)'); glow.addColorStop(1, 'rgba(30,10,0,.22)');
    g.fillStyle = glow;
    g.fillRect(0, 0, SIZE, SIZE);

    g.strokeStyle = g.fillStyle = B.line;
    g.lineCap = 'round';
    for (let s = 0; s < 4; s++) {
      g.save();
      g.translate(SIZE / 2, SIZE / 2); g.rotate(s * Math.PI / 2); g.translate(-SIZE / 2, -SIZE / 2);
      const y = SIZE - E.BASE;
      g.lineWidth = 0.42; g.beginPath(); g.moveTo(E.X0, y + COIN); g.lineTo(E.X1, y + COIN); g.stroke();
      g.lineWidth = 0.16; g.beginPath(); g.moveTo(E.X0, y - COIN); g.lineTo(E.X1, y - COIN); g.stroke();
      for (const x of [E.X0, E.X1]) { g.fillStyle = B.red; circle(x, y, COIN * 0.78); g.fill(); g.lineWidth = 0.16; circle(x, y, COIN); g.stroke(); }
      g.fillStyle = B.line;
      // the arrow towards the corner, with a curl at its tail
      g.translate(6.6, 6.6);
      g.rotate(Math.PI / 4);
      g.lineWidth = 0.15; g.beginPath(); g.moveTo(0.4, 0); g.lineTo(25, 0); g.stroke();
      g.beginPath(); g.moveTo(-0.5, 0); g.lineTo(1.7, -0.62); g.lineTo(1.1, 0); g.lineTo(1.7, 0.62); g.closePath(); g.fill();
      const curl = Math.PI * 0.78;
      g.beginPath(); g.arc(21.9, 0, 3.1, -curl, curl); g.stroke();
      for (const k of [1, -1]) {
        g.save();
        g.translate(21.9 + Math.cos(curl) * 3.1, Math.sin(curl) * 3.1 * k);
        g.rotate((curl + Math.PI / 2) * k);
        g.beginPath(); g.moveTo(1.1, 0); g.lineTo(-0.3, 0.5); g.lineTo(-0.3, -0.5); g.closePath(); g.fill();
        g.restore();
      }
      g.restore();
    }
    // the flower in the middle
    g.save();
    g.translate(SIZE / 2, SIZE / 2);
    g.lineWidth = 0.3; circle(0, 0, 8.6); g.stroke();
    g.lineWidth = 0.13; circle(0, 0, 7.9); g.stroke();
    for (let i = 0; i < 8; i++) {
      g.save();
      g.rotate(i * Math.PI / 4);
      g.beginPath(); g.moveTo(1.9, 0); g.quadraticCurveTo(4.6, -2.1, 7.6, 0); g.quadraticCurveTo(4.6, 2.1, 1.9, 0); g.closePath();
      g.fillStyle = i % 2 ? B.line : B.red;
      g.fill();
      g.rotate(Math.PI / 8);
      g.fillStyle = B.line;
      circle(6.2, 0, 0.32); g.fill();
      g.restore();
    }
    g.fillStyle = B.red; circle(0, 0, COIN); g.fill(); g.lineWidth = 0.18; g.stroke();
    g.restore();

    // the pockets: a brass lip, the dark below and the net in it
    for (const [x, y] of E.POCKETS) {
      g.fillStyle = 'rgba(0,0,0,.34)'; circle(x, y, POCKET + 0.42); g.fill();
      g.save();
      g.translate(x, y);
      circle(0, 0, POCKET); g.clip();
      g.fillStyle = '#0b0605'; g.fillRect(-3, -3, 6, 6);
      g.strokeStyle = 'rgba(240,215,170,.34)';
      g.lineWidth = 0.13;
      for (let i = -6; i <= 6; i++) for (const k of [1, -1]) { g.beginPath(); g.moveTo(i * 0.95 - 3 * k, -3); g.quadraticCurveTo(i * 0.5, 0, i * 0.95 + 3 * k, 3); g.stroke(); }
      const deep = g.createRadialGradient(0, 0, 0.2, 0, 0, POCKET);
      deep.addColorStop(0, 'rgba(0,0,0,.2)'); deep.addColorStop(0.65, 'rgba(0,0,0,.55)'); deep.addColorStop(1, 'rgba(0,0,0,.95)');
      g.fillStyle = deep; g.fillRect(-3, -3, 6, 6);
      g.restore();
      g.lineWidth = 0.26; g.strokeStyle = B.edge; circle(x, y, POCKET + 0.12); g.stroke();
    }
    return c;
  }
  /** The shadow the frame throws on the board, with the light from the top left. It belongs to the room, not to the board. */
  function shade(px) {
    const c = canvas(px), g = c.getContext('2d'), u = px / TOTAL;
    g.scale(u, u);
    g.translate(FRAME, FRAME);
    for (const [x0, y0, x1, y1, a] of [[0, 0, 0, 3, 0.42], [0, 0, 2.4, 0, 0.34], [0, SIZE, 0, SIZE - 0.9, 0.2], [SIZE, 0, SIZE - 0.9, 0, 0.2]]) {
      const l = g.createLinearGradient(x0, y0, x1, y1);
      l.addColorStop(0, `rgba(25,8,0,${a})`); l.addColorStop(0.4, `rgba(25,8,0,${a * 0.35})`); l.addColorStop(1, 'rgba(25,8,0,0)');
      g.fillStyle = l;
      g.fillRect(0, 0, SIZE, SIZE);
    }
    return c;
  }

  // ---------- coins and strikers ----------
  // Everything here is painted on a disc with radius 1.
  const star = (g, n, r0, r1) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, r = i % 2 ? r1 : r0; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); };
  const round = (g, n, fn) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * TAU); fn(i); g.restore(); } };
  const petals = (g, n, r, w) => round(g, n, () => { g.beginPath(); g.moveTo(0.1, 0); g.quadraticCurveTo(r * 0.55, -w, r, 0); g.quadraticCurveTo(r * 0.55, w, 0.1, 0); g.fill(); });
  const dots = (g, n, r, s) => round(g, n, () => { g.beginPath(); g.arc(r, 0, s, 0, TAU); g.fill(); });
  const hoop = (g, r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
  const turned = (ink, fill) => (g) => { g.strokeStyle = ink; hoop(g, 0.8, 0.06); hoop(g, 0.56, 0.05); hoop(g, 0.3, 0.05); g.fillStyle = fill; dots(g, 8, 0.43, 0.045); dots(g, 1, 0, 0.1); };

  /** The queen, white and black. face: light, middle, dark; edge; art: what is painted on top. */
  const COIN_LOOKS = [
    { face: ['#ff7d84', '#dc2f45', '#a3142c'], edge: '#6d0a1c', art(g) { g.strokeStyle = 'rgba(90,0,18,.55)'; hoop(g, 0.8, 0.06); hoop(g, 0.58, 0.05); g.fillStyle = '#ffd9a0'; star(g, 5, 0.42, 0.19); g.fill(); dots(g, 10, 0.69, 0.035); } },
    { face: ['#fffdf3', '#fbeccb', '#e2c592'], edge: '#9c7a49', art: turned('rgba(126,86,38,.6)', 'rgba(126,86,38,.55)') },
    { face: ['#6a5a56', '#3a2e2c', '#211816'], edge: '#0f0908', art: turned('rgba(255,226,190,.34)', 'rgba(255,226,190,.32)') },
  ];
  /** The strikers to collect. need: [which count in the saved game, how much of it, in words]. */
  const STRIKERS = [
    { id: 'ivory', name: 'Ivory', face: ['#ffffff', '#eef1f4', '#bcc7d1'], edge: '#7d8b97', art(g) { g.strokeStyle = g.fillStyle = '#2f7fd0'; hoop(g, 0.84, 0.07); star(g, 8, 0.62, 0.3); g.fill(); g.fillStyle = '#fff'; dots(g, 1, 0, 0.17); } },
    { id: 'marigold', name: 'Marigold', face: ['#fff0b8', '#ffc233', '#d98710'], edge: '#8d4f06', art(g) { g.fillStyle = '#d4430f'; petals(g, 10, 0.78, 0.2); g.fillStyle = '#ffe27a'; dots(g, 1, 0, 0.22); g.strokeStyle = '#a34a08'; hoop(g, 0.87, 0.05); } },
    { id: 'lagoon', name: 'Lagoon', need: ['coins', 25, 'Pocket 25 coins'], face: ['#b9fbf0', '#22c3b5', '#0b7f82'], edge: '#064b50', art(g) { g.strokeStyle = '#f3fffb'; round(g, 6, () => { g.lineWidth = 0.08; g.beginPath(); g.arc(0.42, 0, 0.36, Math.PI * 0.75, Math.PI * 1.9); g.stroke(); }); hoop(g, 0.87, 0.05); } },
    { id: 'ruby', name: 'Ruby', need: ['queens', 3, 'Cover 3 queens'], face: ['#ffb3c7', '#e8316b', '#96103f'], edge: '#5a0524', art(g) { g.fillStyle = 'rgba(255,255,255,.9)'; star(g, 6, 0.74, 0.38); g.fill(); g.fillStyle = '#e8316b'; star(g, 6, 0.46, 0.24); g.fill(); g.strokeStyle = '#ffd5e1'; hoop(g, 0.87, 0.05); } },
    { id: 'comet', name: 'Comet', need: ['run', 4, 'Pocket 4 coins in one turn'], face: ['#ffd9a8', '#ff7a2f', '#b53408'], edge: '#6f1c03', art(g) { g.fillStyle = '#fff4d6'; round(g, 5, () => { g.beginPath(); g.moveTo(0.16, 0); g.quadraticCurveTo(0.5, -0.36, 0.82, -0.12); g.quadraticCurveTo(0.5, -0.08, 0.3, 0.16); g.closePath(); g.fill(); }); dots(g, 1, 0, 0.15); } },
    { id: 'jade', name: 'Jade', need: ['wins', 5, 'Win 5 boards'], face: ['#d5ffc9', '#49b85c', '#1c6e39'], edge: '#0c3f1f', art(g) { g.strokeStyle = g.fillStyle = '#f1ffe9'; petals(g, 4, 0.74, 0.34); hoop(g, 0.87, 0.05); g.fillStyle = '#1c6e39'; petals(g, 4, 0.5, 0.18); } },
    { id: 'orbit', name: 'Orbit', need: ['hard', 1, 'Beat a Hard or Elite bot'], face: ['#8c8cff', '#3a2fa8', '#170f52'], edge: '#0a0630', art(g) { g.strokeStyle = '#ffd45e'; round(g, 3, () => { g.lineWidth = 0.055; g.beginPath(); g.ellipse(0, 0, 0.78, 0.27, 0, 0, TAU); g.stroke(); }); g.fillStyle = '#ffd45e'; dots(g, 1, 0, 0.16); g.fillStyle = '#fff'; dots(g, 3, 0.78, 0.07); } },
    { id: 'crown', name: 'Crown', need: ['elite', 1, 'Beat an Elite bot'], face: ['#fff8d2', '#f4c430', '#a8700a'], edge: '#5e3b02', art(g) { g.fillStyle = '#7a1020'; dots(g, 1, 0, 0.8); g.fillStyle = '#ffdf6b'; star(g, 12, 0.76, 0.5); g.fill(); g.fillStyle = '#7a1020'; g.beginPath(); [[-0.4, 0.27], [-0.46, -0.2], [-0.2, 0.02], [0, -0.34], [0.2, 0.02], [0.46, -0.2], [0.4, 0.27]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); } },
  ];

  /** The parts of a disc as pictures: the edge and the gloss stay put while the face turns. `r` is the radius in pixels. */
  function disc(look, r) {
    const half = Math.ceil(r * 1.12) + 1, part = (fn) => { const c = canvas(half * 2), g = c.getContext('2d'); g.translate(half, half); g.scale(r, r); fn(g); return c; };
    const face = part((g) => {
      const f = g.createRadialGradient(0, 0, 0.1, 0, 0, 1);
      f.addColorStop(0, look.face[1]); f.addColorStop(0.72, look.face[1]); f.addColorStop(1, look.face[2]);
      g.fillStyle = f;
      g.beginPath(); g.arc(0, 0, 0.985, 0, TAU); g.fill();
      look.art(g);
    });
    const gloss = part((g) => {
      const l = g.createLinearGradient(-0.7, -0.75, 0.6, 0.8);
      l.addColorStop(0, 'rgba(255,255,255,.62)'); l.addColorStop(0.36, 'rgba(255,255,255,.08)'); l.addColorStop(0.62, 'rgba(0,0,0,0)'); l.addColorStop(1, 'rgba(0,0,0,.3)');
      g.fillStyle = l;
      g.globalAlpha = 0.62;
      g.beginPath(); g.arc(0, 0, 0.985, 0, TAU); g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = 'rgba(255,255,255,.65)';
      g.lineWidth = 0.06;
      g.beginPath(); g.arc(0, 0, 0.94, Math.PI * 1.02, Math.PI * 1.62); g.stroke();
    });
    const edge = part((g) => { g.fillStyle = look.edge; g.beginPath(); g.arc(0, 0, 1.02, 0, TAU); g.fill(); });
    return { half, face, gloss, edge, r };
  }
  function shadow(r) {
    const half = Math.ceil(r * 1.7), c = canvas(half * 2), g = c.getContext('2d'), f = g.createRadialGradient(half, half, r * 0.55, half, half, half);
    f.addColorStop(0, 'rgba(30,10,0,.5)'); f.addColorStop(0.4, 'rgba(30,10,0,.28)'); f.addColorStop(1, 'rgba(30,10,0,0)');
    g.fillStyle = f;
    g.fillRect(0, 0, half * 2, half * 2);
    return { half, img: c };
  }
  /** Draws a disc at a point. lift 0 to 1 raises it off the board; without a shadow it has none. */
  function drawDisc(g, d, sh, x, y, angle, lift = 0, size = 1) {
    const h = d.half * size, thick = d.r * 0.17 * size, top = y - lift * d.r * 1.2, full = g.globalAlpha;
    if (sh) {
      const s = sh.half * size * (1 + lift * 0.5);
      g.globalAlpha = full * (1 - lift * 0.45);
      g.drawImage(sh.img, x - s + d.r * (0.16 + lift * 0.9), y - s + d.r * (0.3 + lift * 1.3), s * 2, s * 2);
      g.globalAlpha = full;
    }
    g.drawImage(d.edge, x - h, top - h + thick, h * 2, h * 2);
    g.save();
    g.translate(x, top);
    g.rotate(angle);
    g.drawImage(d.face, -h, -h, h * 2, h * 2);
    g.restore();
    g.drawImage(d.gloss, x - h, top - h, h * 2, h * 2);
  }
  /** A disc as a little picture for the page around the board. */
  function picture(look, px = 64) {
    const c = canvas(px);
    drawDisc(c.getContext('2d'), disc(look, px * 0.42), null, px / 2, px * 0.46, -0.3);
    return c;
  }

  // ---------- the players ----------
  const NAMES = ['Orange', 'Teal', 'Violet', 'Lime'], BOTS = ['Tangy', 'Bluebell', 'Plum', 'Sprout'];
  /** The colour each seat plays with: two players are orange and teal. */
  const COLOURS = [0, 2, 1, 3];
  const INK = '#2a1d1a';
  const defs = NAMES.map((_, c) => `<radialGradient id="ball${c}" cx=".36" cy=".28" r=".8"><stop offset="0" style="stop-color:var(--l${c})"/><stop offset=".5" style="stop-color:var(--c${c})"/><stop offset="1" style="stop-color:var(--d${c})"/></radialGradient>`).join('');
  const EYES = `<g class="eyes" fill="${INK}"><ellipse cx="24" cy="33" rx="3.4" ry="4.4"/><ellipse cx="40" cy="33" rx="3.4" ry="4.4"/><circle cx="25.2" cy="31.4" r="1.2" fill="#fff"/><circle cx="41.2" cy="31.4" r="1.2" fill="#fff"/></g>`;
  const MOODS = `<g class="m calm"><path d="M26 42Q32 47 38 42" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/></g>
    <g class="m glad"><path d="M23.5 40.5H40.5Q40 51 32 51T23.5 40.5Z" fill="${INK}"/><path d="M27 47.5Q32 44.5 37 47.5Q35 51 32 51T27 47.5Z" fill="#ff7d8a"/></g>
    <g class="m hurt"><ellipse cx="32" cy="45" rx="4" ry="4.6" fill="${INK}"/><path d="M18.5 28.5L26 25M45.5 28.5L38 25" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g>`;
  /** What tells the bots apart: a leaf, a cap, a pair of round glasses and a bobble hat. */
  const EXTRAS = [
    '<g stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M33 13Q34 2 48 3Q48 14 33 13Z" fill="#57b95b"/><path d="M33 14V8" stroke="#6b3d1c" stroke-width="3" stroke-linecap="round"/></g>',
    '<g><path d="M11 26Q13 8 32 8T53 26Z" fill="#ffd257" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><path d="M32 22H58Q59 28 52 28H32Z" fill="#f0a21c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="32" cy="9" r="3" fill="#f0a21c"/></g>',
    '<g fill="rgba(255,255,255,.35)" stroke="#fff" stroke-width="2.6"><circle cx="23.5" cy="33" r="8.5"/><circle cx="40.5" cy="33" r="8.5"/></g><path d="M22 12Q26 4 32 11Q38 4 42 12" fill="none" stroke="#ffd257" stroke-width="3.4" stroke-linecap="round"/>',
    '<g stroke="#fff" stroke-width="2"><path d="M13 25Q14 6 32 6T51 25Z" fill="#e4473f"/><rect x="10" y="21" width="44" height="7.5" rx="3.75" fill="#fff3dd"/><circle cx="32" cy="6" r="5" fill="#fff3dd"/></g>',
  ];
  const face = (c, bot) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="36" r="24" fill="url(#ball${c})"/><ellipse cx="23" cy="19" rx="7" ry="3.6" transform="rotate(-28 23 19)" fill="#fff" opacity=".5"/>${bot ? EXTRAS[c] : ''}<g fill="#fff" opacity=".28"><ellipse cx="17.5" cy="42" rx="4" ry="2.6"/><ellipse cx="46.5" cy="42" rx="4" ry="2.6"/></g>${EYES}${MOODS}</svg>`;
  const STAR = Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 4.6 : 10; return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`; }).join('') + 'Z';

  document.getElementById('defs').innerHTML = defs;
  window.CarromArt = { FRAME, TOTAL, BOARDS, STRIKERS, COIN_LOOKS, NAMES, BOTS, COLOURS, STAR, board, shade, disc, shadow, drawDisc, picture, face };
})();
