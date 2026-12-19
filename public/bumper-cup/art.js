/* Bumper Cup: everything that is drawn. Paints, the six cars and their drivers, the star ball, and the four arenas with their skies,
   stands and grounds. Cars are drawn facing right around their middle, 27 units above the road. window.Art */
(() => {
  'use strict';
  const { PI, sin, cos, min, max, abs, hypot, floor } = Math, TAU = PI * 2;
  const INK = '#1d0f2e', CREAM = '#fff2d4';
  const P = (d) => new Path2D(d);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const alpha = (h, a) => { const [r, g, b] = rgb(h); return `rgba(${r},${g},${b},${a})`; };
  const seeded = (s) => () => { s = (s * 16807 + 11) % 2147483647; return (s & 0xffffff) / 0x1000000; };

  // ---------- paints ----------
  const PAINTS = {
    tomato: { name: 'Tomato', c: '#ff4a36' }, sky: { name: 'Sky', c: '#2f9bff' }, mustard: { name: 'Mustard', c: '#ffbe1a' }, teal: { name: 'Teal', c: '#10c4a8' },
    grape: { name: 'Grape', c: '#9152ff' }, gum: { name: 'Bubblegum', c: '#ff6cb4' }, lime: { name: 'Lime', c: '#8bdc28' }, ice: { name: 'Vanilla', c: '#f6ecd9', tint: '#ffd9a0' },
    gold: { name: 'Trophy gold', c: '#ffb300', metal: true, tint: '#ffc533' }, night: { name: 'Night sky', c: '#3b2a86', stars: true, tint: '#7d6bff' },
  };
  for (const p of Object.values(PAINTS)) { p.hi = mix(p.c, '#ffffff', .38); p.lo = mix(p.c, INK, .42); p.tint ||= p.c; }

  // ---------- cars ----------
  const wheel = (g, x, r, turn, style = 0) => {
    g.save(); g.translate(x, 27 - r); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, r + 1.5, 0, TAU); g.fill();
    g.fillStyle = '#3a2d4e'; g.beginPath(); g.arc(0, 0, r - 2, 0, TAU); g.fill(); g.rotate(turn);
    g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, r * .6, 0, TAU); g.fill(); g.fillStyle = '#b9a7c9';
    const n = style ? 5 : 4; for (let i = 0; i < n; i++) { g.rotate(TAU / n); g.beginPath(); g.moveTo(0, -r * .1); g.lineTo(r * .55, -r * .2); g.lineTo(r * .55, r * .2); g.closePath(); g.fill(); }
    if (r > 16) { g.strokeStyle = INK; g.lineWidth = 3; for (let i = 0; i < 10; i++) { g.rotate(TAU / 10); g.beginPath(); g.moveTo(r - 4, 0); g.lineTo(r + 1, 0); g.stroke(); } }
    g.fillStyle = INK; g.beginPath(); g.arc(0, 0, r * .18, 0, TAU); g.fill(); g.restore();
  };
  /** The driver: a helmet with a visor, leaning into the speed. */
  const driver = (g, x, y, r, p, o) => {
    g.save(); g.translate(x, y); g.rotate((o.lean || 0) * .25);
    g.lineWidth = 3; g.strokeStyle = INK; g.fillStyle = o.helmet || CREAM; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.stroke();
    g.save(); g.clip(); g.fillStyle = p.c; g.fillRect(-r, -r * .24 - r * .8, r * 2, r * .42); g.restore();
    g.fillStyle = INK; g.beginPath(); g.roundRect(-r * .05, -r * .42, r * 1.08, r * .82, r * .34); g.fill();
    const blink = o.out ? 0 : 1; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(r * .34, -r * .02, r * .15, r * .24 * blink, 0, 0, TAU); g.ellipse(r * .72, -r * .02, r * .13, r * .22 * blink, 0, 0, TAU); g.fill();
    g.restore();
  };
  const fillBody = (g, path, p, y0 = -38, y1 = 14) => {
    const gr = g.createLinearGradient(0, y0, 0, y1);
    if (p.metal) { gr.addColorStop(0, '#fff3b8'); gr.addColorStop(.35, '#ffc21f'); gr.addColorStop(.52, '#b86d00'); gr.addColorStop(.6, '#ffd34d'); gr.addColorStop(1, '#a85e00'); }
    else { gr.addColorStop(0, p.hi); gr.addColorStop(.34, p.c); gr.addColorStop(.72, p.c); gr.addColorStop(1, p.lo); }
    g.fillStyle = gr; g.fill(path);
    if (p.stars) { g.save(); g.clip(path); g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) { const x = (i * 37 % 112) - 56, y = (i * 23 % 48) - 34; g.globalAlpha = .5 + (i % 3) * .25; g.fillRect(x, y, i % 4 ? 2 : 3.4, i % 4 ? 2 : 3.4); } g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 4; g.lineJoin = 'round'; g.stroke(path);
  };
  const glass = (g, path) => { const gr = g.createLinearGradient(0, -36, 0, -10); gr.addColorStop(0, '#e6fbff'); gr.addColorStop(1, '#7cc7e8'); g.fillStyle = gr; g.fill(path); };
  const shine = (g, path) => { g.save(); g.clip(path); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(2, -60); g.lineTo(12, -60); g.lineTo(-6, 0); g.lineTo(-16, 0); g.fill(); g.fillRect(14, -60, 3, 60); g.restore(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(path); };
  const lamp = (g, x, y, r = 5) => { g.fillStyle = '#fffbe0'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, r * .8, r, 0, 0, TAU); g.fill(); g.stroke(); };
  const tail = (g, x, y) => { g.fillStyle = '#ff2f4e'; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.roundRect(x - 3, y - 5, 6, 10, 2); g.fill(); g.stroke(); };
  let flip = false;       // the car being drawn faces left, so its number is turned back round
  const badge = (g, x, y, n, r = 9) => { g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.font = `${r * 1.25}px Bungee, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.fillText(n, 0, y + 1); g.restore(); } else g.fillText(n, x, y + 1); };
  const pipe = (g, x, y, h = 10) => { g.fillStyle = '#8b7a9c'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(x - 9, y - h / 2, 14, h, 3); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(x - 9, y, 2.5, h * .32, 0, 0, TAU); g.fill(); };

  const B = {
    tub: P('M-52 6Q-56-16-42-25L-24-25Q-15-9 2-7L30-9Q53-5 53 6Z'), skirt: P('M-50 2H50Q60 2 60 11T50 20H-50Q-60 20-60 11T-50 2Z'), seat: P('M-44-22Q-48-44-34-45-26-44-27-22Z'),
    wedge: P('M-59 13L-58-7Q-50-14-36-16L-10-31Q10-33 22-20L52-5Q61-1 59 13Z'), wedgeW: P('M-26-16L-9-26Q8-28 17-17L19-14Z'), wing: P('M-66-31H-38L-42-24H-64Z'),
    truck: P('M-57 2L-57-18H-16L-9-39H17L29-20 53-16Q59-13 59 2Z'), truckW: P('M-7-20L-3-33H14L22-20Z'), bean: P('M-46 15Q-56-14-33-34-8-48 20-36 47-19 49 15Z'), beanW: P('M-28-12Q-24-31-2-34 22-32 32-10Z'),
    rod: P('M-52 10L-55-10Q-54-32-40-35H-14L-5-15 50-9Q59-5 57 10Z'), rodW: P('M-40-17L-37-29H-19L-12-17Z'), flames: P('M50-5Q30-8 18-2 30-1 34 2 18 1 4 6 20 6 28 8H54Z'),
    rocket: P('M-52 12Q-58-12-32-19 18-30 61-1 40 15-52 12Z'), fin: P('M-34-18L-58-42-46-12ZM-40 8L-62 22-30 12Z'), dome: P('M-20-20Q-16-41 4-40 22-37 24-18Z'),
  };
  const BODIES = {
    dodgem: { name: 'Dodgem', note: 'The one that started it all.', top: 70, wheels: [[-34, 11], [34, 11]], sil: [B.skirt, B.tub, B.seat], tailAt: [-58, 8],
      draw(g, p, o) {
        const sway = sin((o.t || 0) * 9) * 1.6 + (o.lean || 0) * -6; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-42, -20); g.quadraticCurveTo(-46, -50, -48 + sway, -72); g.stroke(); g.strokeStyle = '#c9b8da'; g.lineWidth = 2.5; g.stroke();
        star(g, -48 + sway, -74, 10, '#ffd23e', (o.t || 0) * 2);
        fillBody(g, B.seat, { ...p, stars: false, c: p.lo, hi: p.c }, -46, -18); driver(g, -15, -27, 14, p, o); fillBody(g, B.tub, p);
        g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(22, -8); g.lineTo(9, -20); g.stroke(); g.lineWidth = 5; g.beginPath(); g.moveTo(4, -24); g.lineTo(13, -16); g.stroke();
        g.fillStyle = '#40314f'; g.fill(B.skirt); g.stroke(B.skirt); g.fillStyle = CREAM; g.beginPath(); g.roundRect(-52, 7, 104, 5, 2.5); g.fill(); lamp(g, 49, -2, 5); badge(g, 20, -1, o.num || '1', 8); pipe(g, -56, 9, 9);
      } },
    wedge: { name: 'Doorstop', note: 'Low, flat and very pleased with itself.', top: 36, wheels: [[-35, 14], [36, 14]], sil: [B.wedge, B.wing], tailAt: [-60, 4],
      draw(g, p, o) { g.fillStyle = INK; g.fillRect(-55, -26, 5, 14); fillBody(g, B.wing, p, -32, -22); fillBody(g, B.wedge, p); glass(g, B.wedgeW); g.save(); g.clip(B.wedgeW); driver(g, 0, -15, 11, p, o); g.restore(); shine(g, B.wedgeW); g.fillStyle = CREAM; g.fillRect(-28, -2, 62, 5); lamp(g, 52, 2, 4.5); tail(g, -56, 0); pipe(g, -56, 9); badge(g, -10, 1, o.num || '1', 8); } },
    bean: { name: 'Jellybean', note: 'Wind it up and let it go.', top: 50, wheels: [[-28, 13], [30, 13]], sil: [B.bean], tailAt: [-50, 4],
      draw(g, p, o) {
        g.save(); g.translate(-56, -12); g.scale(1, cos((o.t || 0) * 5)); g.strokeStyle = INK; g.lineWidth = 10; const k = P('M0 0m-4-9a8 8 0 1 1 8 0a8 8 0 1 1-8 0M-4 9a8 8 0 1 0 8 0a8 8 0 1 0-8 0'); g.stroke(k); g.strokeStyle = '#ffd23e'; g.lineWidth = 4.5; g.stroke(k); g.restore(); g.fillStyle = INK; g.fillRect(-56, -15, 12, 6);
        fillBody(g, B.bean, p, -44, 16); glass(g, B.beanW); g.save(); g.clip(B.beanW); driver(g, 3, -14, 14, p, o); g.restore(); shine(g, B.beanW); g.strokeStyle = p.lo; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-12, -8); g.lineTo(-12, 10); g.stroke(); lamp(g, 43, -1, 6); tail(g, -47, 2); badge(g, 12, 2, o.num || '1', 8); pipe(g, -46, 11, 8);
      } },
    truck: { name: 'Big Marge', note: 'Parks wherever it likes.', top: 44, wheels: [[-34, 20], [35, 20]], sil: [B.truck], tailAt: [-60, -6],
      draw(g, p, o) { g.fillStyle = INK; g.fillRect(-50, -2, 100, 8); g.fillStyle = '#c9b8da'; g.beginPath(); g.roundRect(-16, -54, 4, 30, 2); g.roundRect(-23, -50, 4, 26, 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); fillBody(g, B.truck, p, -40, 4); glass(g, B.truckW); g.save(); g.clip(B.truckW); driver(g, 8, -23, 10, p, o); g.restore(); shine(g, B.truckW); for (const x of [-4, 5, 14]) lamp(g, x, -43, 3.6); lamp(g, 54, -9, 5); tail(g, -55, -10); g.strokeStyle = p.lo; g.lineWidth = 3; g.beginPath(); g.moveTo(-52, -9); g.lineTo(-18, -9); g.stroke(); badge(g, -34, -8, o.num || '1', 8); } },
    rod: { name: 'Hot Plate', note: 'Mostly engine. Some car.', top: 46, wheels: [[-34, 18], [42, 12]], sil: [B.rod], tailAt: [-58, 2],
      draw(g, p, o) {
        const j = sin((o.t || 0) * 60) * .8; g.save(); g.translate(0, j); g.fillStyle = '#c9b8da'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(4, -28, 30, 18, 3); g.fill(); g.stroke(); g.fillStyle = '#ffd23e'; g.beginPath(); g.roundRect(9, -38, 20, 10, 4); g.fill(); g.stroke();
        for (let i = 0; i < 4; i++) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(8 + i * 7, -14); g.quadraticCurveTo(6 + i * 7, -2, -2 + i * 7, 4); g.stroke(); g.strokeStyle = '#efe6f5'; g.lineWidth = 3; g.stroke(); } g.restore();
        fillBody(g, B.rod, p, -36, 10); g.fillStyle = '#ffd23e'; g.fill(B.flames); glass(g, B.rodW); g.save(); g.clip(B.rodW); driver(g, -26, -17, 10, p, o); g.restore(); shine(g, B.rodW); lamp(g, 54, -3, 5); tail(g, -54, -6); pipe(g, -54, 5, 9);
      } },
    rocket: { name: 'Firework', note: 'Light the back. Stand well away.', top: 46, wheels: [[-28, 12], [30, 12]], sil: [B.rocket, B.fin, B.dome], tailAt: [-62, -2],
      draw(g, p, o) { fillBody(g, B.fin, { ...p, c: CREAM, hi: '#fff', metal: false, stars: false }, -44, 20); g.fillStyle = 'rgba(190,240,255,.45)'; g.fill(B.dome); driver(g, 3, -24, 12, p, o); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-8, -31, 3, 8, .5, 0, TAU); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke(B.dome); fillBody(g, B.rocket, p, -26, 14); g.save(); g.clip(B.rocket); g.fillStyle = CREAM; g.fillRect(34, -30, 8, 50); g.fillRect(-34, -30, 6, 50); g.restore(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(B.rocket); badge(g, -4, -3, o.num || '1', 9); pipe(g, -54, 0, 16); } },
  };
  function star(g, x, y, r, c, rot = 0, line = 3) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * .46 : r; g.lineTo(cos(a) * q, sin(a) * q); } g.closePath(); if (line) { g.strokeStyle = INK; g.lineWidth = line * 2; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = c; g.fill(); g.restore(); }

  /** A car around (0, 0). o: { body, paint, turn (wheels), t, lean, squash, face (-1..1), num, off: [dx, dy] the far side's shift } */
  function car(g, o) {
    const b = BODIES[o.body] || BODIES.dodgem, p = PAINTS[o.paint] || PAINTS.tomato, f = o.face ?? 1, sx = (f < 0 ? -1 : 1) * max(.2, abs(f)); flip = sx < 0;
    g.save(); g.scale(sx, 1);
    const [ox, oy] = o.off || [0, 0], dx = ox / (sx || 1), dy = oy;
    if (dx || dy) { g.save(); g.translate(dx, dy); for (const [x, r] of b.wheels) wheel(g, x, r, o.turn || 0); g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 4; g.restore(); for (const k of [1, .66, .33]) { g.save(); g.translate(dx * k, dy * k); g.fillStyle = k === 1 ? INK : mix(p.lo, INK, .45); for (const s of b.sil) { g.fill(s); if (k === 1) g.stroke(s); } g.restore(); } }
    const q = o.squash || 0; g.save(); g.translate(0, 27); g.scale(1 + q * .5, 1 - q); g.translate(0, -27 + (o.bob || 0)); b.draw(g, p, o); g.restore();
    for (const [x, r] of b.wheels) wheel(g, x, r, o.turn || 0, 1);
    g.restore();
  }
  /** A car on its own, for buttons and posters. */
  function portrait(cv, o, fit = 150) { const w = cv.width, h = cv.height, g = cv.getContext('2d'); g.clearRect(0, 0, w, h); const up = max(fit * .46, (BODIES[o.body] || BODIES.dodgem).top + 20), tall = up + fit * .26, k = min(w / fit, h / tall); g.save(); g.translate(w / 2, h * up / tall); g.scale(k, k); g.fillStyle = 'rgba(29,15,46,.28)'; g.beginPath(); g.ellipse(0, 29, 56, 7, 0, 0, TAU); g.fill(); car(g, { off: [6, -6], ...o }); g.restore(); }

  // ---------- the ball: a real sphere with twelve stars ----------
  const PHI = (1 + Math.sqrt(5)) / 2, VERT = []; for (const a of [-1, 1]) for (const b of [-PHI, PHI]) VERT.push([0, a, b], [a, b, 0], [b, 0, a]);
  const unit = (v) => { const l = hypot(...v); return v.map((c) => c / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const STARS = VERT.map(unit).map((n, i, all) => { const near = all.filter((m) => m !== n).sort((a, b) => dot(b, n) - dot(a, n))[0], u = unit(cross(n, near)), w = cross(n, u); const pts = []; for (let k = 0; k < 10; k++) { const a = k * PI / 5, r = k % 2 ? .19 : .42; pts.push(unit([0, 1, 2].map((j) => n[j] + (u[j] * cos(a) + w[j] * sin(a)) * r))); } return { n, pts }; });
  const SEAMS = []; { const V = VERT.map(unit); for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (dot(V[i], V[j]) > .4) SEAMS.push([.3, .4, .5, .6, .7].map((t) => unit([0, 1, 2].map((k) => V[i][k] * (1 - t) + V[j][k] * t)))); }
  const ballM = () => [1, 0, 0, 0, 1, 0, 0, 0, 1];
  /** Turns the ball: az about the line of sight, ax and ay about the others. */
  function spin(m, az, ax, ay) {
    const R = (a, i, j) => { const c = cos(a), s = sin(a); for (let k = 0; k < 3; k++) { const p = m[i * 3 + k], q = m[j * 3 + k]; m[i * 3 + k] = p * c - q * s; m[j * 3 + k] = p * s + q * c; } };
    if (az) R(az, 0, 1); if (ax) R(ax, 1, 2); if (ay) R(ay, 0, 2);
  }
  let shade = null;
  function ball(g, x, y, r, m, tint, glow = 0) {
    if (!shade) {
      shade = mk(256, 256); const s = shade.getContext('2d'); let gr = s.createRadialGradient(100, 84, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,.0)'); gr.addColorStop(.55, 'rgba(70,30,90,.05)'); gr.addColorStop(.85, 'rgba(50,16,80,.42)'); gr.addColorStop(1, 'rgba(29,15,46,.75)'); s.fillStyle = gr; s.beginPath(); s.arc(128, 128, 127, 0, TAU); s.fill();
      gr = s.createRadialGradient(84, 70, 2, 88, 74, 46); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.4, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); s.fillStyle = gr; s.fillRect(30, 20, 120, 120);
    }
    const tr = (v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
    g.save(); g.translate(x, y); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, r + 2, 0, TAU); g.fill(); g.beginPath(); g.arc(0, 0, r - 2, 0, TAU); g.clip();
    g.fillStyle = '#fff6e2'; g.fillRect(-r, -r, r * 2, r * 2);
    g.strokeStyle = '#d8c3b4'; g.lineWidth = r * .05; g.beginPath(); for (const s of SEAMS) { let on = false; for (const v of s) { const q = tr(v); if (q[2] > .02) { if (on) g.lineTo(q[0] * r, q[1] * r); else g.moveTo(q[0] * r, q[1] * r); on = true; } else on = false; } } g.stroke();
    for (const s of STARS) { const n = tr(s.n); if (n[2] < -.28) continue; g.beginPath(); for (const v of s.pts) { const q = tr(v), z = q[2]; let k = 1; if (z < 0) k = 1 / (hypot(q[0], q[1]) || 1) * 1.02; g.lineTo(q[0] * r * k, q[1] * r * k); } g.closePath(); g.fillStyle = tint; g.fill(); g.strokeStyle = INK; g.lineWidth = r * .055; g.lineJoin = 'round'; g.stroke(); }
    if (glow > 0) { g.globalAlpha = glow; g.fillStyle = '#ffdf6b'; g.globalCompositeOperation = 'soft-light'; g.fillRect(-r, -r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    g.drawImage(shade, -r, -r, r * 2, r * 2); g.restore();
  }

  // ---------- arenas ----------
  const BW = 2200, BH = 1240, HZ = 840;       // a sky picture and its horizon
  const grad = (g, y0, y1, ...st) => { const gr = g.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  const ridge = (g, rnd, y, amp, step, c, base = BH) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, base); let h = y; for (let x = 0; x <= BW + step; x += step) { h = y + (rnd() - .5) * amp; g.lineTo(x, h); } g.lineTo(BW, base); g.fill(); };
  const bulbs = (g, pts, c, r = 3) => { g.fillStyle = c; for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } };
  const LOOK = {
    pier: {
      floor: ['#c4713f', '#b4632f'], line: '#ffe6b8', apron: '#6b2440', glass: '#ffb27a', stand: ['#5b1f4e', '#7c2a56'], awning: ['#ff5a45', CREAM], dust: '#ffd9a8', chunk: ['#8c4a26', '#d98a52'], haze: '#ff8a5c', front: '#2a1238', air: 'mote',
      paint(g) {
        g.fillStyle = grad(g, 0, HZ, [0, '#2a1259'], [.35, '#7d2170'], [.62, '#e8475c'], [.84, '#ff8f4f'], [1, '#ffd27a']); g.fillRect(0, 0, BW, HZ);
        const r = seeded(5); g.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { g.globalAlpha = r() * .7; g.fillRect(r() * BW, r() * 280, 2, 2); } g.globalAlpha = 1;
        const sx = 1240; g.fillStyle = '#ffe9a6'; g.beginPath(); g.arc(sx, HZ - 70, 190, 0, TAU); g.fill(); g.fillStyle = '#ffb765'; for (let i = 0; i < 6; i++) g.fillRect(sx - 200, HZ - 20 - i * 34, 400, 12 - i * 1.7);
        for (const [x, y, w, c] of [[200, 300, 520, '#a92f74'], [620, 420, 640, '#f0606a'], [1500, 260, 560, '#93276f'], [1660, 470, 480, '#ff7e62'], [40, 560, 420, '#ff8d63']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 7; i++) { const cx = x + i * w / 7, cy = y + sin(i * 2.1) * 9; g.moveTo(cx + w / 8, cy); g.ellipse(cx, cy, w / 8, 16 + (i % 3) * 8, 0, 0, TAU); } g.fill(); }
        g.fillStyle = grad(g, HZ, BH, [0, '#ff9c5c'], [.2, '#c23a66'], [1, '#3a1557']); g.fillRect(0, HZ, BW, BH - HZ); g.fillStyle = '#ffe9a6'; for (let i = 0; i < 26; i++) { const y = HZ + 4 + i * i * .5, w = 200 - i * 4 + r() * 70; g.globalAlpha = .75 - i * .025; g.fillRect(sx - w / 2 + (r() - .5) * 50, y, w, 3 + i * .28); } g.globalAlpha = 1;
        // the coaster
        g.strokeStyle = '#4a1650'; g.lineWidth = 5; const track = (x) => HZ - 40 - 150 * abs(sin(x / 150)) * (.5 + .5 * sin(x / 420 + 1)) - 30; for (let x = 60; x < 900; x += 22) { g.beginPath(); g.moveTo(x, track(x)); g.lineTo(x, HZ + 6); g.stroke(); } g.lineWidth = 10; g.beginPath(); for (let x = 50; x < 905; x += 6) g.lineTo(x, track(x)); g.stroke();
        bulbs(g, Array.from({ length: 34 }, (_, i) => [60 + i * 25, track(60 + i * 25) - 8]), '#ffe08a', 3);
      },
      live(g, t) {
        const x = 1740, y = HZ - 240, R = 235; g.strokeStyle = '#3c1149'; g.lineWidth = 14; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 120, HZ + 20); g.moveTo(x, y); g.lineTo(x + 120, HZ + 20); g.stroke(); g.lineWidth = 7; g.beginPath(); g.arc(x, y, R, 0, TAU); g.moveTo(x + R - 26, y); g.arc(x, y, R - 26, 0, TAU); g.stroke(); g.lineWidth = 3; g.beginPath();
        for (let i = 0; i < 14; i++) { const a = t * .12 + i * TAU / 14; g.moveTo(x, y); g.lineTo(x + cos(a) * R, y + sin(a) * R); } g.stroke();
        for (let i = 0; i < 14; i++) { const a = t * .12 + i * TAU / 14, px = x + cos(a) * R, py = y + sin(a) * R; g.fillStyle = ['#ff5a45', '#ffc93c', '#19c8ae', '#ff7fc0'][i % 4]; g.strokeStyle = '#3c1149'; g.lineWidth = 4; g.beginPath(); g.roundRect(px - 18, py + 4, 36, 28, 8); g.fill(); g.stroke(); }
        for (let i = 0; i < 42; i++) { const a = i * TAU / 42, on = (i + floor(t * 6)) % 3 === 0; g.fillStyle = on ? '#fff6c9' : '#ffb04a'; g.beginPath(); g.arc(x + cos(a) * (R - 13), y + sin(a) * (R - 13), on ? 6 : 4, 0, TAU); g.fill(); }
      },
    },
    canyon: {
      floor: ['#e39450', '#d98643'], line: '#fff0cf', apron: '#a34a2c', glass: '#ffe0a3', stand: ['#7a2f2a', '#964035'], awning: ['#13a89b', CREAM], dust: '#ffe1b0', chunk: ['#b5602c', '#f2b070'], haze: '#ffd08a', front: '#3a1a2e', air: 'mote',
      paint(g) {
        g.fillStyle = grad(g, 0, HZ, [0, '#0f7f9b'], [.45, '#3fb8b4'], [.8, '#ffe2a0'], [1, '#ffc46e']); g.fillRect(0, 0, BW, HZ); const r = seeded(9);
        g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s] of [[300, 190, 1.2], [900, 110, .9], [1480, 240, 1.4], [1960, 130, 1]]) { g.beginPath(); for (let i = 0; i < 5; i++) { const cx = x + (i - 2) * 52 * s, cy = y - (2 - abs(i - 2)) * 17 * s; g.moveTo(cx + 46 * s, cy); g.ellipse(cx, cy, 46 * s, 26 * s, 0, 0, TAU); } g.fill(); }
        const mesa = (x, w, h, c, d) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * .62, HZ + 60); g.lineTo(x - w * .46, HZ - h * .45); g.lineTo(x - w * .4, HZ - h * .5); g.lineTo(x - w * .36, HZ - h); g.lineTo(x + w * .34, HZ - h * 1.02); g.lineTo(x + w * .4, HZ - h * .46); g.lineTo(x + w * .64, HZ + 60); g.fill(); g.fillStyle = d; for (let i = 0; i < 5; i++) g.fillRect(x - w * .35, HZ - h * (.92 - i * .13), w * .68, h * .035); };
        mesa(260, 330, 300, '#e7935f', '#d67c4d'); mesa(1950, 420, 340, '#e7935f', '#d67c4d'); mesa(880, 260, 240, '#eda26a', '#df8d57'); mesa(620, 420, 410, '#cf5f3b', '#b94d30'); mesa(1500, 520, 460, '#c9563a', '#b0432d');
        ridge(g, r, HZ + 10, 30, 60, '#b5502f'); g.fillStyle = grad(g, HZ + 20, BH, [0, '#c9683a'], [1, '#8a3a26']); g.fillRect(0, HZ + 30, BW, BH);
        g.fillStyle = '#1f7a58'; g.strokeStyle = '#155a44'; g.lineWidth = 5; for (const [x, s] of [[150, 1], [1130, 1.3], [1290, .8], [2080, 1.1]]) { g.save(); g.translate(x, HZ + 60); g.scale(s, s); const c = P('M-13 0V-130Q-13-146 0-146T13-130V-84H30V-104Q30-114 39-114T48-104V-66H13V0ZM-13-50H-46V-92Q-46-100-38-100T-30-92V-68H-13Z'); g.fill(c); g.stroke(c); g.restore(); }
      },
      live(g, t) { for (const [x, y, s, a, b, k] of [[420, 330, 1.1, '#ff5a45', '#fff2d4', 0], [1130, 250, .8, '#9152ff', '#ffc93c', 2], [1800, 300, 1.25, '#19c8ae', '#fff2d4', 4]]) { g.save(); g.translate(x + sin(t * .13 + k) * 46, y + sin(t * .5 + k) * 14); g.scale(s, s); g.fillStyle = b; g.beginPath(); g.arc(0, 0, 70, PI * .92, TAU + PI * .08); g.quadraticCurveTo(50, 60, 16, 92); g.lineTo(-16, 92); g.quadraticCurveTo(-50, 60, -67, 18); g.fill(); g.save(); g.clip(); g.fillStyle = a; for (const q of [-1, 0, 1]) { g.beginPath(); g.ellipse(q * 46, 20, 14, 100, 0, 0, TAU); g.fill(); } g.restore(); g.strokeStyle = '#5a2336'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-14, 92); g.lineTo(-11, 112); g.moveTo(14, 92); g.lineTo(11, 112); g.stroke(); g.fillStyle = '#7a3b25'; g.beginPath(); g.roundRect(-14, 110, 28, 20, 5); g.fill(); g.restore(); } },
    },
    frost: {
      floor: ['#c3ecf7', '#aadff0'], line: '#ffffff', apron: '#2b5d8f', glass: '#a5f0ff', stand: ['#1b3c70', '#27508a'], awning: ['#3d7dff', '#ffffff'], dust: '#ffffff', chunk: ['#ffffff', '#c9efff'], haze: '#7fd8f0', front: '#0d1c40', air: 'snow',
      paint(g) {
        g.fillStyle = grad(g, 0, HZ, [0, '#060c2a'], [.5, '#0e2c5c'], [1, '#2d7396']); g.fillRect(0, 0, BW, HZ); const r = seeded(21); g.fillStyle = '#fff'; for (let i = 0; i < 260; i++) { g.globalAlpha = .3 + r() * .7; const s = 1 + r() * 2.4; g.fillRect(r() * BW, r() * HZ * .8, s, s); } g.globalAlpha = 1;
        g.fillStyle = '#eefaff'; g.beginPath(); g.arc(380, 200, 74, 0, TAU); g.fill(); g.fillStyle = '#cfe6f2'; for (const [x, y, q] of [[360, 180, 15], [402, 222, 11], [412, 172, 8]]) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
        const peak = (x, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, HZ + 30); g.lineTo(x, HZ - h); g.lineTo(x + w, HZ + 30); g.fill(); g.fillStyle = '#e8f8ff'; g.beginPath(); g.moveTo(x, HZ - h); g.lineTo(x + w * .3, HZ - h * .7); g.lineTo(x + w * .12, HZ - h * .75); g.lineTo(x, HZ - h * .62); g.lineTo(x - w * .14, HZ - h * .76); g.lineTo(x - w * .3, HZ - h * .7); g.fill(); };
        peak(250, 380, 330, '#0f2c58'); peak(1980, 420, 390, '#0f2c58'); peak(760, 330, 270, '#163a6b'); peak(1450, 400, 300, '#163a6b');
        // the ice palace
        g.save(); g.translate(1110, HZ + 10); g.fillStyle = '#7fd3ee'; g.strokeStyle = '#2f78a8'; g.lineWidth = 4; for (const [x, w, h] of [[-190, 56, 170], [190, 56, 170], [-100, 70, 240], [100, 70, 240], [0, 96, 340]]) { g.beginPath(); g.moveTo(x - w / 2, 20); g.lineTo(x - w / 2, -h); g.lineTo(x, -h - w * 1.1); g.lineTo(x + w / 2, -h); g.lineTo(x + w / 2, 20); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffdf8a'; for (let y = -h + 24; y < -30; y += 46) { g.beginPath(); g.roundRect(x - 8, y, 16, 24, 8); g.fill(); } g.fillStyle = '#7fd3ee'; } g.restore();
        ridge(g, r, HZ + 20, 24, 90, '#dff4fb'); g.fillStyle = grad(g, HZ, BH, [0, '#d9f2fb'], [1, '#6fa9cc']); g.fillRect(0, HZ + 34, BW, BH);
        for (let i = 0; i < 44; i++) { const x = r() * BW, s = .6 + r() * .9, y = HZ + 30 + r() * 40; g.fillStyle = r() < .5 ? '#14406a' : '#1b5079'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - 34 * s + k * 6 * s, y - k * 30 * s); g.lineTo(x, y - (64 + k * 30) * s); g.lineTo(x + 34 * s - k * 6 * s, y - k * 30 * s); g.fill(); } }
      },
      live(g, t) { g.save(); g.globalCompositeOperation = 'lighter'; for (const [y, c, k, sp] of [[250, '#19e08c', 0, .25], [330, '#37b6ff', 2, .2], [200, '#9a5cff', 4, .16]]) { const gr = g.createLinearGradient(0, y - 130, 0, y + 190); gr.addColorStop(0, alpha(c, 0)); gr.addColorStop(.62, alpha(c, .42)); gr.addColorStop(1, alpha(c, 0)); g.fillStyle = gr; g.beginPath(); const w = (x, o) => y + sin(x / 260 + t * sp + k) * 70 + sin(x / 97 + t * sp * 2 + k) * 18 + o; for (let x = 0; x <= BW; x += 50) g.lineTo(x, w(x, -130 - 40 * sin(x / 60 + t))); for (let x = BW; x >= 0; x -= 50) g.lineTo(x, w(x, 150)); g.fill(); } g.restore(); },
    },
    moon: {
      floor: ['#a49bd6', '#958bca'], line: '#ffffff', apron: '#3b3170', glass: '#b9a6ff', stand: ['#2e2560', '#41357f'], awning: ['#ff6cb4', '#fff2d4'], dust: '#d9d0ff', chunk: ['#7a70b3', '#d0c8f5'], haze: '#8f7cf0', front: '#150d33', air: 'mote',
      paint(g) {
        g.fillStyle = grad(g, 0, HZ, [0, '#07041c'], [.6, '#1a0f4a'], [1, '#4b2584']); g.fillRect(0, 0, BW, HZ); const r = seeded(33);
        for (const [x, y, R, c] of [[500, 300, 420, '#7a2fb5'], [1500, 220, 520, '#1f5fc0'], [1000, 600, 420, '#c02f86']]) { const gr = g.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, alpha(c, .42)); gr.addColorStop(1, alpha(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, BW, HZ); }
        g.fillStyle = '#fff'; for (let i = 0; i < 420; i++) { g.globalAlpha = .25 + r() * .75; const s = 1 + r() * r() * 4; g.fillRect(r() * BW, r() * HZ, s, s); } g.globalAlpha = 1;
        ridge(g, r, HZ - 30, 90, 70, '#5a4c9e'); ridge(g, r, HZ + 10, 50, 90, '#7566bd'); g.fillStyle = grad(g, HZ, BH, [0, '#8577cc'], [1, '#40347f']); g.fillRect(0, HZ + 36, BW, BH);
        for (let i = 0; i < 22; i++) { const x = r() * BW, y = HZ + 60 + r() * 240, w = 20 + r() * 80; g.fillStyle = '#5f529f'; g.beginPath(); g.ellipse(x, y, w, w * .26, 0, 0, TAU); g.fill(); g.fillStyle = '#a99fe0'; g.beginPath(); g.ellipse(x, y + w * .06, w * .94, w * .2, 0, 0, PI); g.fill(); }
      },
      live(g, t) {
        const x = 1560, y = 330, R = 190; g.save(); g.translate(x, y); g.rotate(-.35); const ring = (a0, a1) => { for (const [q, c, w] of [[1.75, '#ffd9a0', 16], [1.55, '#ff9f7a', 20], [1.95, '#c98bff', 8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, R * q, R * q * .24, 0, a0, a1); g.stroke(); } }; ring(PI, TAU);
        g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.fillStyle = '#ff7d5c'; g.fillRect(-R, -R, R * 2, R * 2); for (const [o, h, c] of [[-.8, .22, '#ffb27a'], [-.4, .14, '#e85c5f'], [-.1, .26, '#ffc98f'], [.32, .16, '#e0526b'], [.6, .2, '#ff9b6b']]) { g.fillStyle = c; g.fillRect(-R, R * o, R * 2, R * h); } g.fillStyle = '#d63f5e'; g.beginPath(); g.ellipse(((t * 14) % (R * 3)) - R * 1.5, R * .12, 44, 18, 0, 0, TAU); g.fill();
        const gr = g.createRadialGradient(-70, -80, 30, 0, 0, R); gr.addColorStop(0, 'rgba(255,255,255,.25)'); gr.addColorStop(.6, 'rgba(20,5,50,.1)'); gr.addColorStop(1, 'rgba(10,2,40,.75)'); g.fillStyle = gr; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); ring(0, PI); g.restore();
        const s = (t * .06) % 1; if (s < .16) { const q = s / .16; g.strokeStyle = `rgba(255,255,255,${1 - q})`; g.lineWidth = 4; g.beginPath(); g.moveTo(300 + q * 500, 100 + q * 200); g.lineTo(220 + q * 500, 68 + q * 200); g.stroke(); }
      },
    },
  };
  const skies = {};
  const sky = (id) => skies[id] ||= (() => { const c = mk(BW, BH); LOOK[id].paint(c.getContext('2d')); return c; })();

  /** The stands: a strip of seats drawn once for each side's colour, quiet and cheering, then the striped roof over it. */
  function stands(id, tint) {
    const L = LOOK[id], W = 1200, H = 620, out = [];
    for (const up of [0, 1]) {
      const c = mk(W, H), g = c.getContext('2d'), r = seeded(77);
      for (let row = 0; row < 5; row++) {
        const y = 240 + row * 66; g.fillStyle = row % 2 ? L.stand[0] : L.stand[1]; g.fillRect(0, y + 16, W, 60);
        for (let x = (row % 2) * 17; x < W; x += 34) {
          const k = r(), wild = r() < .75, dy = up && wild ? -14 - r() * 10 : -r() * 4, col = k < .5 ? tint : k < .72 ? CREAM : ['#ffbe1a', '#10c4a8', '#ff6cb4', '#2f9bff'][floor(r() * 4)], skin = ['#f3c7a0', '#c98e62', '#8a5a3c', '#f0b68c'][floor(r() * 4)], px = x + 17 + (r() - .5) * 6;
          g.fillStyle = mix(col, L.stand[0], .25); g.beginPath(); g.roundRect(px - 13, y + dy + 4, 26, 30, 9); g.fill(); if (up && wild) { g.strokeStyle = skin; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 11, y + dy + 10); g.lineTo(px - 17, y + dy - 14); g.moveTo(px + 11, y + dy + 10); g.lineTo(px + 17, y + dy - 14); g.stroke(); if (r() < .3) { g.fillStyle = tint; g.fillRect(px + 14, y + dy - 34, 26, 16); } }
          g.fillStyle = mix(skin, L.stand[0], .18); g.beginPath(); g.arc(px, y + dy - 4, 10.5, 0, TAU); g.fill(); g.fillStyle = r() < .5 ? mix(col, INK, .3) : '#3a2436'; g.beginPath(); g.arc(px, y + dy - 7, 10.5, PI, TAU); g.fill();
        }
      }
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = alpha(L.haze, .2); g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(29,15,46,.16)'; g.fillRect(0, 0, W, H); out.push(c);
    }
    { // the posts and the awning, which stay put while the crowd jumps
      const c = mk(W, H), g = c.getContext('2d'); g.fillStyle = INK; for (const x of [100, 500, 900]) g.fillRect(x, 70, 14, 500);
      const n = 20, sw = W / n; for (let i = 0; i < n; i++) { g.fillStyle = L.awning[i % 2]; g.beginPath(); g.moveTo(i * sw, 24); g.lineTo((i + 1) * sw, 24); g.lineTo((i + 1) * sw, 96); g.arc((i + .5) * sw, 96, sw / 2, 0, PI); g.closePath(); g.fill(); } const sh = g.createLinearGradient(0, 24, 0, 128); sh.addColorStop(0, 'rgba(29,15,46,.0)'); sh.addColorStop(1, 'rgba(29,15,46,.38)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = sh; g.fillRect(0, 0, W, 130); g.globalCompositeOperation = 'source-over'; g.fillStyle = INK; g.fillRect(0, 14, W, 12);
      out.push(c);
    }
    return out;
  }

  // ---------- soft light, one picture per colour ----------
  const glows = {};
  const glow = (c) => glows[c] ||= (() => { const s = mk(64, 64), g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, alpha(c, 1)); gr.addColorStop(.25, alpha(c, .55)); gr.addColorStop(.6, alpha(c, .14)); gr.addColorStop(1, alpha(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return s; })();

  window.Art = { INK, CREAM, PAINTS, BODIES, LOOK, BW, BH, HZ, mk, mix, alpha, rgb, car, portrait, star, ball, ballM, spin, sky, stands, glow };
})();
