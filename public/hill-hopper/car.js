/* Hill Hopper: the jeep and Biscuit, who drives it. The other vehicles are in rides.js. Drawn in the chassis' own frame (metres, y up, origin at its centre of mass),
   so every part follows the physics: wheels on their springs, tyres that flatten, and a head, ears and scarf that lag behind. */
(function () {
  'use strict';
  const { sin, cos, PI, min, abs, hypot } = Math, TAU = PI * 2, INK = '#2b1b1e';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const { dot, put } = Scene;
  let tyre, blur;

  // A wheel style: lugs around the tread, how far they stick out, where the rubber ends, rim colours and spokes.
  const WHEELS = {
    road: { lugs: 22, lug: .155, rim: .6, cols: ['#8f5f1c', '#f6d089', '#6d4a2a', '#f9dfa6', '#fff0c8'], spokes: 5, fat: .06 },
    dirt: { lugs: 26, lug: .16, rim: .74, cols: ['#4b555c', '#dfe6ea', '', '#b9c4ca', '#f4f7f8'], spokes: 18, fat: .009 },
    giant: { lugs: 14, lug: .2, rim: .47, cols: ['#4a1f6b', '#e9ecf2', '#6b6f80', '#ffffff', '#ffd24a'], spokes: 8, fat: .05 },
    slick: { lugs: 0, lug: 0, rim: .64, cols: ['#3a4046', '#d7dde2', '#59626a', '#f2f5f7', '#e8452e'], spokes: 10, fat: .035 },
  };
  let size = 1;
  /** Paint the wheels of a vehicle at the current scale. */
  function setup(V) {
    const r = .46, z = WHEELS[ART[V.id].wheel]; size = V.wheel.r / r;
    tyre = Scene.sprite(size, size, (g) => {
      g.scale(size, size); g.translate(0, .5); dot(g, 0, 0, r * (z.lug ? .95 : .995), '#231f26');
      for (let i = 0; i < z.lugs; i++) { g.save(); g.rotate(i / z.lugs * TAU); g.beginPath(); g.roundRect(r * (1.015 - z.lug), -.92 / z.lugs, r * z.lug, 1.84 / z.lugs, .015); g.fill(); g.restore(); }
      const ring = (k, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r * k, 0, TAU); g.stroke(); }, m = (z.rim + .97) / 2; ring(m, '#3d3843', r * (.97 - z.rim) * .28); ring(m - .08, '#57515f', .012);
      const [edge, face, deep, spoke, hub] = z.cols, k = z.rim;
      if (deep) { dot(g, 0, 0, r * k, edge); dot(g, 0, 0, r * (k - .03), face); dot(g, 0, 0, r * (k - .11), deep); }
      else { g.globalCompositeOperation = 'destination-out'; dot(g, 0, 0, r * k, '#000'); g.globalCompositeOperation = 'source-over'; ring(k, edge, .05); ring(k, face, .026); }
      g.fillStyle = spoke; for (let i = 0; i < z.spokes; i++) { g.save(); g.rotate(i / z.spokes * TAU); g.beginPath(); g.moveTo(0, -z.fat); g.lineTo(r * (k - .08), -z.fat * .62); g.lineTo(r * (k - .08), z.fat * .62); g.lineTo(0, z.fat); g.fill(); g.restore(); }
      dot(g, 0, 0, r * k * .33, edge); dot(g, 0, 0, r * k * .26, hub); if (deep) for (let i = 0; i < 5; i++) { const a = (i + .5) / 5 * TAU; dot(g, cos(a) * r * (k - .07), sin(a) * r * (k - .07), .012, edge); }
      // one mark, so you can see slow wheels turn
      dot(g, r * m, 0, .016, '#a7a0ad');
    }, .06);
    // the same wheel turned through many angles, for high revs
    blur = { c: Scene.canvas(tyre.c.width, tyre.c.height), w: tyre.w, h: tyre.h, pad: tyre.pad };
    const g = blur.c.getContext('2d'), m = blur.c.width / 2, n = 26;
    for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); g.setTransform(1, 0, 0, 1, m, m); g.rotate(i / n * TAU / z.spokes + (i % 5) * TAU / 5); g.drawImage(tyre.c, -m, -m); }
  }

  // Points are [x, y], or [cx, cy, x, y] for a curve.
  const path = (g, p) => { g.beginPath(); p.forEach((q, i) => q.length === 2 ? g[i ? 'lineTo' : 'moveTo'](q[0], q[1]) : g.quadraticCurveTo(...q)); g.closePath(); };
  const skin = (g, fill, w = .045) => { g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  const line = (g, col, w, ...p) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => q.length === 2 ? g[i ? 'lineTo' : 'moveTo'](q[0], q[1]) : g.quadraticCurveTo(...q)); g.stroke(); };
  const box = (g, x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };

  function wheel(g, w) {
    // the tyre flattens where it presses on the ground
    const sq = clamp(w.squash - .02, 0, .12), a = Math.atan2(w.ny, w.nx), f = clamp((abs(w.w) * size - 13) / 14, 0, 1);
    g.save(); g.translate(w.dx, w.dy); g.rotate(a); g.translate(-sq * .3, 0); g.scale(1 - sq * .9, 1 + sq * .45); g.rotate(-a);
    g.save(); g.rotate(w.da); if (f < 1) put(g, tyre, 0, -.5 * size); if (f > 0) put(g, blur, 0, -.5 * size, { alpha: f }); g.restore(); g.scale(size, size);
    g.strokeStyle = 'rgba(255,255,255,.17)'; g.lineWidth = .05; g.beginPath(); g.arc(0, 0, .385, .35, 1.75); g.stroke(); g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = .1; g.beginPath(); g.arc(0, 0, .37, 3.5, 5.9); g.stroke(); g.restore();
  }
  function coil(g, x0, y0, x1, y1) {
    const n = 12, dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy), nx = -dy / l, ny = dx / l;
    line(g, '#3b3640', .075, [x0, y0], [x1, y1]); line(g, '#9aa3ab', .04, [x0 + dx * .4, y0 + dy * .4], [x1, y1]);
    const z = Array.from({ length: n + 1 }, (_, i) => { const t = .04 + .86 * i / n, s = (i % 2 ? 1 : -1) * .13; return [x0 + dx * t + nx * s, y0 + dy * t + ny * s]; });
    line(g, INK, .08, ...z); line(g, '#ffcf45', .042, ...z);
  }

  /** p: where to draw the chassis; d: the driver's loose parts, moved by `sway`; paint: [light, main, dark, stripe]. */
  function draw(g, w, p, d, t, paint) {
    const V = w.veh, A = ART[V.id], C = cos(p.a), Sn = sin(p.a), dead = w.over === 'crash';
    const hubs = w.wheels.map((q) => { const x = q.dx - p.x, y = q.dy - p.y; return [x * C + y * Sn, y * C - x * Sn]; }), o = { V, hubs, t, dead, over: w.over, stop: w.brake && !w.over, gas: w.gas && !w.over && w.fuel > 0, paint: paint || A.paints[0] };
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.lineJoin = g.lineCap = 'round'; A.links(g, o);
    // an idling engine shakes the body
    if (w.fuel > 0 && !dead) g.translate(0, sin(t * 57) * .006 * (1.3 - w.rpm));
    A.back(g, o); g.save(); g.translate(V.head.x + .28, V.head.y - 1.02); driver(g, d, t, dead, A); g.restore(); A.front(g, o);
    g.restore(); w.wheels.forEach((q) => wheel(g, q)); if (A.over) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.lineJoin = g.lineCap = 'round'; A.over(g, o); g.restore(); }
  }
  /** Coats of paint: [light, main, dark, stripe]. The first one is free. */
  const paints = (...own) => [own, ['#6fd0e8', '#2a9cc7', '#17668f', '#fff3d6'], ['#b8e35f', '#6db33a', '#3d7d29', '#fff3d6'], ['#c79bff', '#8b55e0', '#5a2fa8', '#ffe08a'], ['#5d5a68', '#3b3844', '#211f28', '#ff6a3d'], ['#ffe58a', '#ffc22e', '#c98612', '#5a2f18']];
  const body = (g, [a, b, c], y0, y1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(.3, b); q.addColorStop(1, c); return q; };

  function jeepLinks(g, { V, hubs }) { for (const [c, k] of [[INK, .13], ['#77808a', .06]]) hubs.forEach((h, i) => line(g, c, k, [V.mounts[i].x + (i ? -.68 : .68), -.24], h)); }
  function jeepBack(g, { V }) {
    g.fillStyle = '#3a2b30'; for (const m of V.mounts) { g.beginPath(); g.arc(m.x, -.26, .62, .1, PI - .1); g.fill(); } box(g, -1.5, -.34, 3.05, .24, .05, '#3a2b30');
    line(g, INK, .15, [-.6, -.36], [-1.72, -.27]); line(g, '#a9b1b8', .08, [-.6, -.36], [-1.72, -.27]);
    path(g, [[-1.99, .02], [-1.99, .52, -1.93, .52], [-1.8, .52], [-1.74, .52, -1.74, .45], [-1.74, -.02], [-1.8, -.1, -1.87, -.1], [-1.99, -.1, -1.99, .02]]); skin(g, '#2d2931');
    path(g, [[-.78, .2], [-.84, .86], [-.82, .97, -.7, .95], [-.58, .93, -.58, .84], [-.5, .25]]); skin(g, '#7a4a33');
  }
  function jeepFront(g, { V, hubs, over, stop, paint }) {
    // windscreen
    path(g, [[.52, .42], [.36, .93], [.42, .95], [.6, .44]]); g.fillStyle = 'rgba(205,240,250,.5)'; g.fill(); line(g, INK, .1, [.55, .42], [.385, .95]); line(g, '#ffe9bf', .045, [.55, .42], [.385, .95]);
    // body
    path(g, [[-1.76, -.08], [-1.78, .34], [-1.78, .41, -1.7, .41], [-.95, .41], [-.84, .41, -.78, .3], [-.68, .12, -.5, .12], [.1, .12], [.27, .12, .32, .28], [.38, .46, .52, .46], [1.1, .44], [1.66, .4, 1.76, .31], [1.83, .2, 1.8, -.02], [1.78, -.1], [1.8, .33, 1.3, .33], [.76, .33, .7, -.3], [.7, -.38, .62, -.38], [-.52, -.38], [-.6, -.38, -.62, -.3], [-.66, .33, -1.2, .33], [-1.7, .33, -1.76, -.08]]); skin(g, body(g, paint, .46, -.36), .055);
    g.save(); g.clip();
    path(g, [[-1.9, .24], [-.9, .24], [-.72, .02, -.5, .02], [.1, .02], [.34, .02, .42, .26], [1.9, .19], [1.9, .27], [.4, .34], [.3, .1, .1, .09], [-.5, .09], [-.68, .09, -.86, .31], [-1.9, .31]]); g.fillStyle = paint[3]; g.fill();
    line(g, 'rgba(255,235,200,.75)', .035, [.52, .415], [1.1, .395], [1.6, .36, 1.72, .28]); line(g, 'rgba(255,235,200,.75)', .035, [-1.7, .37], [-.96, .37]); g.restore();
    const seam = 'rgba(90,25,15,.65)'; line(g, seam, .022, [.6, .42], [.64, 0]); line(g, seam, .022, [-.55, 0], [-.55, -.34]); line(g, seam, .022, [.36, .02], [.36, -.34]); for (const x of [1, 1.09, 1.18]) line(g, seam, .022, [x, .38], [x + .03, .33]); line(g, INK, .04, [.2, -.06], [.29, -.06]);
    // paw badge on the door
    dot(g, -.14, -.16, .165, INK); dot(g, -.14, -.16, .138, '#fff3d6'); g.fillStyle = '#2f8f8b'; g.beginPath(); g.ellipse(-.14, -.2, .06, .046, 0, 0, TAU); g.fill(); for (const [x, y] of [[-.075, -.02], [-.028, .025], [.028, .025], [.075, -.02]]) dot(g, -.14 + x, -.125 + y, .025);
    // lamps and bumpers
    dot(g, 1.745, .13, .105, INK); dot(g, 1.75, .13, .075, over ? '#d8cfae' : '#fff4b5'); if (!over) { g.globalAlpha = .5; g.drawImage(Scene.puffs.glow, 1.45, -.17, .6, .6); g.globalAlpha = 1; }
    box(g, 1.72, -.24, .2, .17, .05, INK); box(g, -1.84, -.2, .16, .14, .05, INK); box(g, 1.75, -.205, .14, .07, .03, '#b9c2c8'); box(g, -1.79, .14, .07, .16, .03, stop ? '#ff3b2f' : '#a3221c');
    if (stop) { g.globalAlpha = .45; dot(g, -1.77, .22, .18, '#ff3b2f'); g.globalAlpha = 1; }
    // jerry can
    path(g, [[-1.5, .42], [-1.5, .74], [-1.2, .74], [-1.2, .42]]); skin(g, '#3f9c8f', .04); line(g, '#2a6f66', .03, [-1.45, .47], [-1.25, .69]); line(g, '#2a6f66', .03, [-1.25, .47], [-1.45, .69]); line(g, INK, .035, [-1.43, .75], [-1.4, .81], [-1.3, .81], [-1.27, .75]);
    // springs show in the wheel arches as the axle moves
    V.mounts.forEach((m, i) => coil(g, m.x + (i ? -.06 : .06), .33, hubs[i][0], hubs[i][1]));
    for (const m of V.mounts) {
      const f = [[m.x - .6, -.1], [m.x - .56, .33, m.x - .24, .37], [m.x + .2, .37], [m.x + .46, .35, m.x + .54, .14]];
      line(g, INK, .16, ...f); line(g, '#4a4250', .08, ...f); line(g, 'rgba(255,255,255,.25)', .025, [m.x - .28, .39], [m.x + .22, .395]);
    }
  }
  const ART = { jeep: { wheel: 'road', links: jeepLinks, back: jeepBack, front: jeepFront, paints: paints('#ff8a4c', '#f4632f', '#c23c20', '#ffe9bf') } };

  /** Drawn as if sitting in the jeep; `draw` moves the whole figure to the seat. On a bike he stands on the pegs and holds the bars. */
  function driver(g, d, t, dead, A) {
    const hx = -.28 + d.x, hy = 1.02 + d.y, hand = A.hand || [.17, .56], nx = -.3 + d.x * .35, ny = .72 + d.y * .4;
    // scarf
    for (const [c, k] of [[INK, .15], ['#25a79c', .1]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(nx - .05, ny + .02); for (let i = 1; i < d.scarf.length; i++) { const q = d.scarf[i - 1], s = d.scarf[i]; g.quadraticCurveTo(q[0], q[1], (q[0] + s[0]) / 2, (q[1] + s[1]) / 2); } g.stroke(); }
    // coat, steering wheel, then the arm
    path(g, [[-.58, .2], [-.62, .55, -.46, .72], [-.3, .8, -.16, .7], [-.04, .5, -.06, .2]]); skin(g, '#3c5aa6'); line(g, 'rgba(255,255,255,.2)', .04, [-.12, .62], [-.06, .45, -.08, .28]);
    if (A.foot) { const [fx, fy] = A.foot, kx = fx + .24, ky = .06; for (const [c, k] of [[INK, .27], ['#31498a', .185]]) line(g, c, k, [-.36, .26], [kx - .06, ky + .16, kx, ky], [fx, fy + .1]); for (const [c, k] of [[INK, .24], ['#8a5233', .16]]) line(g, c, k, [fx - .01, fy + .08], [fx + .14, fy + .03]); }
    else { line(g, INK, .07, [.36, .3], [.2, .5]); g.save(); g.translate(.2, .52); g.rotate(-.5); g.lineWidth = .075; g.beginPath(); g.ellipse(0, 0, .05, .2, 0, 0, TAU); g.stroke(); g.restore(); }
    const ax = dead ? -.02 + d.x * .5 : hand[0], ay = dead ? .95 + d.y : hand[1]; for (const [c, k] of [[INK, .2], ['#4a6cc0', .125]]) line(g, c, k, [-.32, .6], [-.16, dead ? .8 : .36, ax, ay]); dot(g, ax, ay, .095, INK); dot(g, ax, ay, .062, '#f2c27d');
    // neck and collar
    line(g, INK, .25, [nx, ny - .04], [hx, hy - .1]); line(g, '#dd9c52', .17, [nx, ny - .04], [hx, hy - .1]);
    g.save(); g.translate(nx, ny + .03); g.rotate(-d.x * .5); g.beginPath(); g.roundRect(-.17, -.07, .34, .14, .06); skin(g, '#2fbcae', .04); g.restore();
    // head
    g.save(); g.translate(hx, hy); g.rotate(d.a);
    const fur = g.createRadialGradient(.08, .12, .03, 0, 0, .34); fur.addColorStop(0, '#f8c983'); fur.addColorStop(.6, '#e6a557'); fur.addColorStop(1, '#cc8238');
    const ear = (ox, oy, a, c) => { g.save(); g.translate(ox, oy); g.rotate(a); path(g, [[-.05, .05], [-.36, .1, -.44, -.04], [-.48, -.17, -.34, -.18], [-.16, -.17, .03, -.07]]); skin(g, c, .04); g.restore(); };
    ear(.03, .19, d.ear * .8 + .25, '#8f5526');
    path(g, [[-.25, -.06], [-.28, .2, -.06, .25], [.12, .28, .19, .11], [.36, .1, .41, .01], [.44, -.1, .3, -.14], [.1, -.22, -.04, -.22], [-.22, -.22, -.25, -.06]]); skin(g, fur);
    g.save(); g.clip(); g.fillStyle = '#fff0d3'; g.beginPath(); g.ellipse(.28, -.1, .24, .13, -.1, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,80,30,.35)'; g.beginPath(); g.ellipse(-.16, -.12, .16, .14, 0, 0, TAU); g.fill(); g.restore();
    const open = dead ? .05 : d.mouth; if (open > .02) { path(g, [[.12, -.11], [.22, -.13 - open * 2.2, .34, -.1]]); skin(g, '#7a2430', .028); g.fillStyle = '#ff8f94'; g.beginPath(); g.ellipse(.23 - d.wind * .03, -.12 - open * .9, .05, open * .75 + .012, -.2, 0, TAU); g.fill(); }
    line(g, INK, .03, [.08, -.08], [.22, -.14, .37, -.07]); path(g, [[.35, .085], [.46, .08, .45, 0], [.4, -.055, .34, 0], [.31, .05, .35, .085]]); g.fillStyle = INK; g.fill(); dot(g, .395, .045, .015, '#9c8a8a');
    // goggles and the eye behind them
    line(g, INK, .1, [-.25, .07], [.06, .11]); line(g, '#7a4a33', .05, [-.25, .07], [.06, .11]); dot(g, .1, .1, .118, INK); dot(g, .1, .1, .092, '#ffc94d'); dot(g, .1, .1, .07, '#eefcff');
    if (dead) { line(g, INK, .025, [.065, .065], [.135, .135]); line(g, INK, .025, [.135, .065], [.065, .135]); }
    else if (t % 3.7 < .12) line(g, INK, .018, [.05, .1], [.15, .1]);
    else { dot(g, .115 + d.look * .012, .1 + d.lookY * .02, .034, INK); dot(g, .128 + d.look * .012, .115 + d.lookY * .02, .011, '#fff'); }
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = .018; g.beginPath(); g.arc(.1, .1, .062, 1.9, 2.9); g.stroke();
    ear(-.1, .17, d.ear, '#a8662f'); g.restore();
    if (dead) for (let i = 0; i < 3; i++) { const a = t * 4 + i * TAU / 3; star(g, hx + cos(a) * .36, hy + .36 + sin(a) * .09, .085, '#ffd84a'); }
  }
  function star(g, x, y, r, c) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .45 : r, a = i / 10 * TAU + PI / 2; g[i ? 'lineTo' : 'moveTo'](x + cos(a) * q, y + sin(a) * q); } g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = r * .25; g.stroke(); }

  const ROPE = .13, newDriver = () => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, ear: .95, ev: 0, mouth: 0, look: 0, lookY: 0, wind: 0, pvx: 0, pvy: 0, pw: 0, scarf: Array.from({ length: 7 }, (_, i) => [-.36 - i * .05, .73 - i * .11, -.36 - i * .05, .73 - i * .11]) });
  /** Move the loose parts by what the chassis just did. */
  function sway(w, d, dt) {
    const c = w.car, C = cos(c.a), Sn = sin(c.a), dead = w.over === 'crash', v = w.speed, air = !w.wheels[0].ground && !w.wheels[1].ground;
    const axw = (c.vx - d.pvx) / dt, ayw = (c.vy - d.pvy) / dt, turn = (c.w - d.pw) / dt; d.pvx = c.vx; d.pvy = c.vy; d.pw = c.w;
    // the head is a weight on a spring
    const fx = clamp(axw * C + ayw * Sn - turn, -70, 70), fy = clamp(ayw * C - axw * Sn, -80, 80), k = dead ? 60 : 190, z = dead ? 4 : 13, h = dt / 3;
    for (let i = 0; i < 3; i++) { d.vx += (-k * d.x - z * d.vx - fx * .75) * h; d.vy += (-k * 1.5 * (d.y + (dead ? .06 : 0)) - z * 1.1 * d.vy - fy * .6) * h; d.x = clamp(d.x + d.vx * h, -.22, .26); d.y = clamp(d.y + d.vy * h, -.15, .13); }
    const ease = (from, to, rate) => from + (to - from) * min(1, dt * rate);
    d.a = ease(d.a, clamp(-d.x * 1.5 - (dead ? .5 : sin(c.a) * .3), -.8, .8), dead ? 5 : 11); d.wind = clamp(v / 15, -.6, 1);
    // ears: down at rest, streaming back at speed, up when falling
    const want = .95 - clamp(v / 13, -.3, 1) * 1.05 - clamp(c.vy, -8, 8) * -.05 + sin(w.time * 17) * .13 * clamp(abs(v) / 12, 0, 1); d.ev += ((want - d.ear) * 130 - d.ev * 9) * dt; d.ear = clamp(d.ear + d.ev * dt, -.7, 1.5);
    d.mouth = ease(d.mouth, air && w.air > .25 ? .09 : clamp((v - 7) / 60, 0, .07), 9); d.look = ease(d.look, w.brake ? -.5 : 1, 8); d.lookY = ease(d.lookY, air ? -1 : 0, 8);
    // the scarf is a short rope blown back by the wind
    const s = d.scarf, x0 = -.36 + d.x * .35, y0 = .73 + d.y * .4; s[0][0] = x0; s[0][1] = y0;
    for (let i = 1; i < s.length; i++) { const p = s[i], vx = p[0] - p[2], vy = p[1] - p[3], gust = sin(w.time * 13 - i * 1.2) * clamp(abs(v) / 8, .12, 1.2); p[2] = p[0]; p[3] = p[1]; p[0] += vx * .9 + (-v * 2.6 - fx * .1 - 9.8 * Sn) * dt * dt; p[1] += vy * .9 + (-9.8 * C + gust * 26) * dt * dt; }
    for (let n = 0; n < 4; n++) for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1e-6, e = (l - ROPE) / l, m = i > 1 ? .4 : 0;
      a[0] += dx * e * m; a[1] += dy * e * m; b[0] -= dx * e * (1 - m); b[1] -= dy * e * (1 - m); if (b[0] > x0 - .05 && b[1] < .5) b[0] -= .02;
    }
  }

  window.Car = { setup, draw, sway, newDriver, star, ART, paints, kit: { path, skin, line, box, coil, body, INK } };
})();
