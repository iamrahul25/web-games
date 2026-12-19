/* Bumper Cup: particles, boost trails, goal explosions, and the WebGL pass that puts light, shockwaves, lens shifts and comic-book
   impact frames over the finished picture. Without WebGL (or on Low graphics) the picture is shown as drawn, with simple light. window.FX */
(() => {
  'use strict';
  const { PI, sin, cos, min, max, hypot, random, floor, atan2 } = Math, TAU = PI * 2;
  const { INK, CREAM, alpha, mix, star } = Art;
  const R = (a, b) => a + random() * (b - a), pick = (a) => a[floor(random() * a.length)];
  let parts = [], later = [], cap = 900, ground = () => 1e9, grav = 1;

  const add = (k, x, y, vx, vy, life, size, c, o) => { if (parts.length >= cap) { if (k !== 'text' && k !== 'ring') return null; parts.shift(); } const p = { k, x, y, vx, vy, t: 0, life, size, c, rot: R(0, TAU), vr: R(-8, 8), ...o }; parts.push(p); return p; };
  const n = (v) => Math.ceil(v * (cap / 900));

  const FX = {
    reset() { parts = []; later = []; },
    quality(q) { cap = [260, 560, 900][q]; },
    room(fn, g) { ground = fn; grav = g; },
    after(t, fn) { later.push({ t, fn }); },
    step(dt) {
      for (const l of later) l.t -= dt; const due = later.filter((l) => l.t <= 0); if (due.length) { later = later.filter((l) => l.t > 0); for (const l of due) l.fn(); }
      for (const p of parts) {
        p.t += dt; const g = p.g || 0; if (g) p.vy += g * grav * dt; if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.k === 'conf') p.x += sin(p.t * 7 + p.rot) * 40 * dt;
        if (p.bounce) { const fy = ground(p.x) - (p.r || p.size); if (p.y > fy) { p.y = fy; if (p.vy > 60) p.say?.(p.vy); p.vy *= -p.bounce; p.vx *= .7; p.vr *= .5; } }
      }
      let j = 0; for (const p of parts) if (p.t < p.life) parts[j++] = p; parts.length = j;
    },
    /** Draws everything in room units. `light(x, y, r, colour, strength)` adds soft light. */
    draw(g, light, layer) {
      let hot = 0; for (const p of parts) if (p.k === 'flame') hot++; const dim = .2 * min(1, 26 / (hot || 1));     // many flames share their light, or it all goes white
      for (const p of parts) {
        if ((p.back ? 0 : 1) !== layer) continue; const u = p.t / p.life, e = 1 - u;
        switch (p.k) {
          case 'flame': { const r = p.size * (p.grow ? .5 + u * p.grow : 1) * Math.sqrt(e); const c = u < .16 ? '#ffffff' : u < .38 ? p.c[0] : u < .68 ? p.c[1] : p.c[2]; g.fillStyle = c; g.beginPath(); g.arc(p.x, p.y, max(.5, r), 0, TAU); g.fill(); if (u < .7) light(p.x, p.y, r * 4.2, u < .3 ? p.c[1] : p.c[2], dim * e); break; }
          case 'puff': g.globalAlpha = (p.a ?? .5) * e; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.size * (.5 + u * 1.3), 0, TAU); g.fill(); g.globalAlpha = 1; break;
          case 'spark': { const l = hypot(p.vx, p.vy) || 1, q = min(p.size * 9, l * .035) * e; g.strokeStyle = u < .3 ? '#ffffff' : p.c; g.lineWidth = p.size * e; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx / l * q, p.y - p.vy / l * q); g.stroke(); light(p.x, p.y, p.size * 7, p.c, .5 * e); break; }
          case 'ring': { const q = 1 - (1 - u) ** 3; g.globalAlpha = e; g.strokeStyle = p.c; g.lineWidth = max(1, p.w * e); g.beginPath(); g.ellipse(p.x, p.y, p.size * q, p.size * q * (p.flat || 1), p.tilt || 0, 0, TAU); g.stroke(); g.globalAlpha = 1; break; }
          case 'flash': g.globalAlpha = e * e; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.size * (.35 + .65 * Math.sqrt(u)), 0, TAU); g.fill(); g.globalAlpha = 1; light(p.x, p.y, p.size * 1.8, p.c, .6 * e); break;
          case 'conf': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, cos(p.t * 9 + p.rot)); g.globalAlpha = min(1, e * 3); g.fillStyle = p.c; g.fillRect(-p.size / 2, -p.size * .32, p.size, p.size * .64); g.restore(); break;
          case 'chunk': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = min(1, e * 2.5); g.fillStyle = p.c; if (p.line) { g.strokeStyle = INK; g.lineWidth = 3; } g.beginPath(); g.moveTo(-p.size * .6, -p.size * .3); g.lineTo(p.size * .3, -p.size * .5); g.lineTo(p.size * .6, p.size * .3); g.lineTo(-p.size * .3, p.size * .5); g.closePath(); g.fill(); if (p.line) g.stroke(); g.restore(); break;
          case 'tyre': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = min(1, e * 2.5); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, p.size, 0, TAU); g.fill(); g.fillStyle = CREAM; g.beginPath(); g.arc(0, 0, p.size * .5, 0, TAU); g.fill(); g.fillStyle = INK; g.fillRect(-p.size * .5, -1.5, p.size, 3); g.restore(); break;
          case 'star': g.globalAlpha = min(1, e * 2); star(g, p.x, p.y, p.size * (u < .15 ? u / .15 : 1 - u * .4), p.c, p.rot, p.line ?? 2.5); g.globalAlpha = 1; light(p.x, p.y, p.size * 2.6, p.c, .35 * e); break;
          case 'bubble': g.globalAlpha = min(1, e * 2) * .9; g.strokeStyle = '#ffffff'; g.lineWidth = 2.4; g.fillStyle = alpha(p.c, .28); g.beginPath(); g.arc(p.x, p.y, p.size * (1 + u * .6), 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(p.x - p.size * .35, p.y - p.size * .4, p.size * .18, 0, TAU); g.fill(); g.globalAlpha = 1; break;
          case 'shard': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = min(1, e * 2); g.fillStyle = u < .4 ? '#ffffff' : p.c; g.beginPath(); g.moveTo(0, -p.size); g.lineTo(p.size * .38, 0); g.lineTo(0, p.size); g.lineTo(-p.size * .38, 0); g.fill(); g.restore(); light(p.x, p.y, p.size * 3, p.c, .3 * e); break;
          case 'corn': g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = min(1, e * 4); g.fillStyle = INK; for (const [a, b, r] of [[-.5, -.1, .62], [.45, -.2, .58], [0, .45, .6], [0, -.5, .5]]) { g.beginPath(); g.arc(a * p.size, b * p.size, r * p.size + 2, 0, TAU); g.fill(); } g.fillStyle = '#fff8e2'; for (const [a, b, r] of [[-.5, -.1, .62], [.45, -.2, .58], [0, .45, .6], [0, -.5, .5]]) { g.beginPath(); g.arc(a * p.size, b * p.size, r * p.size, 0, TAU); g.fill(); } g.fillStyle = '#ffc93c'; g.beginPath(); g.arc(0, 0, p.size * .3, 0, TAU); g.fill(); g.restore(); break;
          case 'duck': g.save(); g.translate(p.x, p.y); g.rotate(sin(p.rot) * .9); if (p.vx < 0) g.scale(-1, 1); g.scale(p.size / 20, p.size / 20); g.globalAlpha = min(1, e * 4); g.fillStyle = '#ffd21f'; g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, 6, 20, 13, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.arc(11, -11, 11, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.ellipse(24, -9, 6.500, 3.500, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(14, -14, 2.4, 0, TAU); g.fill(); g.strokeStyle = '#e0a400'; g.beginPath(); g.arc(-4, 4, 8, .2, 2.4); g.stroke(); g.restore(); break;
          case 'bolt': { g.strokeStyle = u < .5 ? '#ffffff' : p.c; g.lineWidth = p.size * e; g.lineJoin = 'round'; g.beginPath(); for (const [a, b] of p.pts) g.lineTo(a, b); g.stroke(); for (let i = 0; i < p.pts.length; i += 2) light(p.pts[i][0], p.pts[i][1], p.size * 9, p.c, .5 * e); break; }
          case 'hole': { const q = u < .8 ? Math.sqrt(u / .8) : 1 - (u - .8) / .2, r = p.size * q; light(p.x, p.y, r * 3.2, p.c, .9); g.fillStyle = INK; g.beginPath(); g.arc(p.x, p.y, max(0, r), 0, TAU); g.fill(); for (let i = 0; i < 4; i++) { g.strokeStyle = i % 2 ? p.c : '#ffffff'; g.lineWidth = 6 - i; g.globalAlpha = .9; g.beginPath(); g.ellipse(p.x, p.y, r * (1.25 + i * .22), r * (.4 + i * .05), p.t * 3 + i * .5, p.t * 14 + i, p.t * 14 + i + 4); g.stroke(); } g.globalAlpha = 1; break; }
          case 'text': { const s = u < .12 ? u / .12 * 1.25 : u < .2 ? 1.25 - (u - .12) / .08 * .25 : 1; g.save(); g.translate(p.x, p.y - u * 40); g.rotate(p.tilt || 0); g.scale(s, s); g.globalAlpha = min(1, e * 4); g.font = `${p.size}px Bungee, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = p.size * .3; g.strokeStyle = INK; g.strokeText(p.s, 0, p.size * .07); g.fillStyle = p.c; g.fillText(p.s, 0, 0); g.restore(); break; }
        }
      }
    },
    count: () => parts.length,

    // ---------- things that happen ----------
    sparks(x, y, nx, ny, c, k = 10, v = 600, size = 5) { for (let i = 0; i < n(k); i++) { const a = atan2(ny, nx) + R(-1.1, 1.1), q = v * R(.3, 1.1); add('spark', x, y, cos(a) * q, sin(a) * q, R(.2, .55), R(.6, 1.2) * size, c, { g: 900, drag: 1.5 }); } },
    ring(x, y, size, c, w = 14, life = .45, o) { add('ring', x, y, 0, 0, life, size, c, { w, ...o }); },
    flash(x, y, size, c = '#ffffff', life = .18) { add('flash', x, y, 0, 0, life, size, c); },
    dust(x, y, nx, ny, c, k = 6, v = 160) { for (let i = 0; i < n(k); i++) { const s = i % 2 ? 1 : -1; add('puff', x, y, -ny * s * R(.3, 1) * v + nx * R(0, 60), nx * s * R(.3, 1) * v + ny * R(0, 60), R(.35, .75), R(10, 20), c, { drag: 2.5, a: .55, back: i % 3 === 0 }); } },
    chunks(x, y, c, k = 8, v = 420) { for (let i = 0; i < n(k); i++) add('chunk', x, y - 4, R(-1, 1) * v, -R(.3, 1.1) * v, R(.5, 1), R(5, 12), pick(c), { g: 1500, bounce: .3 }); },
    text(x, y, s, c, size = 44) { add('text', x, y, 0, 0, 1.15, size, c, { s, tilt: R(-.1, .1), vr: 0 }); },
    stars(x, y, k, c, v = 420) { for (let i = 0; i < n(k); i++) { const a = R(0, TAU); add('star', x, y, cos(a) * v * R(.3, 1), sin(a) * v * R(.3, 1), R(.5, 1), R(9, 20), pick(c), { drag: 2, g: 300 }); } },

    /** One puff of a boost trail, behind a car at (x, y) pointing (dx, dy). */
    boost(id, x, y, dx, dy, vx, vy, tint, hot) {
      const a = R(-.28, .28), bx = -dx * cos(a) + dy * sin(a), by = -dy * cos(a) - dx * sin(a), v = R(260, 480), px = vx * .35 + bx * v, py = vy * .35 + by * v, s = hot ? 1.35 : 1;
      switch (id) {
        case 'bubbles': if (random() < .6) add('bubble', x, y, px * .7, py * .7, R(.5, 1), R(5, 13) * s, pick(['#8fe9ff', '#ffc2ea', '#d8ffb0']), { drag: 2.5, g: -260 }); break;
        case 'floss': add('puff', x, y, px * .6, py * .6, R(.4, .75), R(11, 20) * s, pick(['#ff9fd2', '#ffc9e6', '#a9e6ff']), { drag: 3, a: .85 }); break;
        case 'frost': add('shard', x, y, px, py, R(.3, .6), R(7, 15) * s, pick(['#8fe9ff', '#d6f7ff', '#5cb8ff']), { drag: 2 }); break;
        case 'stars': if (random() < .6) add('star', x, y, px * .8, py * .8, R(.4, .8), R(7, 13) * s, pick(['#ffd23e', '#ff7fc0', '#7fe3ff', '#ffffff']), { drag: 2, line: 2 }); break;
        case 'volt': add('spark', x, y, px * 1.4, py * 1.4, R(.15, .35), R(3, 6) * s, '#7fe3ff', { drag: 1 }); if (random() < .35) { const pts = [[x, y]]; let q = 0; for (let i = 1; i < 6; i++) { q += R(10, 24); pts.push([x + bx * q + R(-13, 13), y + by * q + R(-13, 13)]); } add('bolt', 0, 0, 0, 0, .12, 6, '#59c8ff', { pts }); } break;
        case 'rainbow': { const h = ['#ff4a36', '#ff9a1f', '#ffe03e', '#4fd65a', '#2f9bff', '#9152ff']; for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 4.500; add('flame', x - dy * o, y + dx * o, vx * .2 + -dx * 200, vy * .2 - dy * 200, .34, 6 * s, [h[i], h[i], h[i]], { drag: 1 }); } break; }
        default: add('flame', x + R(-3, 3), y + R(-3, 3), px, py, R(.2, .42), R(11, 18) * s, hot ? ['#fff3a8', '#ff9a1f', tint] : ['#fff3a8', '#ffb11f', '#ff5a1f'], { drag: 2 }); if (random() < .3) add('puff', x, y, px * .5, py * .5, R(.4, .8), R(8, 14), '#5b4a6e', { drag: 2, a: .3, back: true });
      }
    },
    /** A car blown to bits. */
    wreck(x, y, paint, vx, vy) {
      const p = Art.PAINTS[paint]; FX.flash(x, y, 190, '#fff3c0', .22); FX.ring(x, y, 330, CREAM, 26, .5); FX.ring(x, y, 220, '#ff9a1f', 30, .4);
      for (let i = 0; i < n(26); i++) { const a = R(0, TAU), v = R(80, 560); add('flame', x, y, cos(a) * v, sin(a) * v, R(.35, .8), R(18, 42), ['#fff3a8', '#ff9a1f', '#ff4a1f'], { drag: 3.2 }); }
      for (let i = 0; i < n(12); i++) add('puff', x, y, R(-200, 200), R(-320, 40), R(.8, 1.6), R(24, 46), '#4a3a5c', { drag: 2, a: .6, back: true });
      for (let i = 0; i < n(14); i++) add('chunk', x, y, R(-600, 600) + vx * .5, R(-800, -80) + vy * .3, R(1, 1.8), R(9, 20), pick([p.c, p.hi, p.lo, '#c9b8da']), { g: 1500, bounce: .4, line: 1 });
      for (let i = 0; i < 3; i++) add('tyre', x, y, R(-500, 500) + vx * .4, R(-900, -300), 2, 13, INK, { g: 1500, bounce: .6, vr: R(-14, 14) }); FX.sparks(x, y, 0, -1, '#ffd23e', 22, 900, 6);
    },
    /** Goal explosions. `dir` points out of the goal. */
    boom(id, x, y, tint, dir, sound) {
      const hi = mix(tint, '#ffffff', .5), conf = [tint, hi, CREAM, '#ffd23e', '#19c8ae', '#ff7fc0'];
      const burst = (bx, by, c, k, v) => { for (let i = 0; i < n(k); i++) { const a = i / k * TAU + R(-.05, .05), q = v * R(.82, 1); add('spark', bx, by, cos(a) * q, sin(a) * q, R(.6, 1.1), R(4, 7), c, { drag: 2.3, g: 500 }); } FX.flash(bx, by, 80, c, .2); FX.ring(bx, by, v * .34, c, 8, .5); };
      FX.flash(x, y, 300, hi, .26); for (const [s, c, w, l] of [[420, CREAM, 40, .55], [640, tint, 50, .75], [900, hi, 26, 1]]) FX.ring(x, y, s, c, w, l);
      for (let i = 0; i < n(34); i++) { const a = R(-1.35, 1.35), v = R(200, 1500); add('flame', x, y, dir * cos(a) * v, sin(a) * v - 120, R(.4, 1), R(20, 50), ['#ffffff', hi, tint], { drag: 3 }); }
      const spray = (k, v, f) => { for (let i = 0; i < n(k); i++) { const a = R(-1.2, .5); f(dir * cos(a) * v * R(.25, 1), sin(a) * v * R(.4, 1) - 260); } };
      spray(70, 1700, (vx, vy) => add('conf', x, y, vx, vy, R(1.6, 3), R(12, 22), pick(conf), { g: 620, drag: 1.5 }));
      if (id === 'fireworks') for (let i = 0; i < 9; i++) FX.after(.12 + i * .16, () => { burst(x + dir * R(100, 1100), y - R(100, 620), pick(conf), 34, R(380, 720)); sound?.('pop'); });
      else if (id === 'popcorn') for (let w = 0; w < 4; w++) FX.after(w * .16, () => { spray(22, 1500, (vx, vy) => add('corn', x, y, vx, vy, R(2, 3.200), R(9, 17), '#fff', { g: 1300, bounce: .45 })); sound?.('pop'); });
      else if (id === 'ducks') for (let w = 0; w < 3; w++) FX.after(w * .18, () => { spray(11, 1400, (vx, vy) => add('duck', x, y, vx, vy, R(2.4, 3.6), R(16, 30), '#fff', { g: 1300, bounce: .62, vr: R(-5, 5) })); sound?.('squeak'); });
      else if (id === 'volt') for (let w = 0; w < 7; w++) FX.after(w * .12, () => { for (let k = 0; k < 2; k++) { const a = R(-1.2, .4), pts = [[x, y]]; let px = x, py = y, d = a; for (let i = 0; i < 12; i++) { d += R(-.8, .8) + (a - d) * .5; px += dir * cos(d) * 84; py += sin(d) * 84; pts.push([px, py]); } add('bolt', 0, 0, 0, 0, .26, 17, hi, { pts }); FX.sparks(px, py, 0, -1, '#ffffff', 8, 500, 5); } sound?.('zap'); });
      else if (id === 'hole') { add('hole', x + dir * 160, y, 0, 0, 1.1, 130, tint, {}); for (let i = 0; i < n(60); i++) { const a = R(0, TAU), d = R(300, 900); add('spark', x + dir * 160 + cos(a) * d, y + sin(a) * d, -cos(a) * d * 1.3 - sin(a) * 260, -sin(a) * d * 1.3 + cos(a) * 260, R(.6, .85), R(4, 8), pick([tint, hi, '#ffffff'])); } FX.after(1, () => { burst(x + dir * 160, y, tint, 60, 1300); burst(x + dir * 160, y, '#ffffff', 40, 900); FX.onshock?.(x + dir * 160, y, 1.2); sound?.('pop'); }); }
      else for (let w = 0; w < 3; w++) FX.after(.15 + w * .22, () => { spray(46, 1900, (vx, vy) => add('conf', x, y, vx, vy, R(2, 3.4), R(12, 26), pick(conf), { g: 560, drag: 1.2 })); sound?.('pop'); });
    },
    /** Snow or drifting motes, kept around the camera. */
    weather(kind, x, y, w, h, c, dt) { const k = kind === 'snow' ? 34 : 7; if (random() < k * dt * (cap / 900)) kind === 'snow' ? add('puff', x + R(-.6, .6) * w, y - h * .55, R(-60, 20), R(120, 240), 4, R(3, 7), '#ffffff', { a: 1 }) : add('puff', x + R(-.6, .6) * w, y + R(-.5, .4) * h, R(-20, 30), R(-30, 10), 4, R(2, 5), c, { a: .7 }); },
  };

  /** A tapering ribbon behind something fast. */
  class Ribbon {
    constructor(len = 22) { this.p = []; this.len = len; }
    push(x, y, on) { this.p.push(on ? [x, y] : null); if (this.p.length > this.len) this.p.shift(); }
    clear() { this.p.length = 0; }
    draw(g, w, colours, a = 1) {
      const p = this.p; for (let c = 0; c < colours.length; c++) { const k = 1 - c / colours.length; g.fillStyle = colours[c]; g.globalAlpha = a; let run = []; const flush = () => { if (run.length > 2) { g.beginPath(); for (const q of run) g.lineTo(q[0] + q[2], q[1] + q[3]); for (let i = run.length - 1; i >= 0; i--) { const q = run[i]; g.lineTo(q[0] - q[2], q[1] - q[3]); } g.fill(); } run = []; };
        for (let i = 1; i < p.length; i++) { const u = p[i - 1], v = p[i]; if (!u || !v) { flush(); continue; } const dx = v[0] - u[0], dy = v[1] - u[1], l = hypot(dx, dy); if (l < .01) continue; const q = w * k * (i / p.length) / l; run.push([v[0], v[1], -dy * q, dx * q]); } flush(); }
      g.globalAlpha = 1;
    }
  }
  FX.Ribbon = Ribbon;

  // ---------- the lens ----------
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const BLUR = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.38).rgb+texture2D(t,v-d*1.38).rgb)*.316;c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703;gl_FragColor=vec4(c,1.);}`;
  const MAIN = `precision highp float;varying vec2 v;uniform sampler2D t,e,b;uniform float asp,time,ca,blur,impact,flash,sat,vig,tape,bloom;uniform vec2 focus;uniform vec4 s[5];uniform vec3 ink,hot;
  vec3 pic(vec2 u){vec3 a=texture2D(t,u).rgb,g=texture2D(e,u).rgb*.62+texture2D(b,u).rgb*bloom;return a+g*(1.-.55*a)/(1.+.35*dot(g,vec3(.33)));}
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}
  void main(){vec2 u=v,A=vec2(asp,1.);float shift=ca;
    if(tape>0.){float l=floor(v.y*90.);u.x+=(hash(vec2(l,floor(time*18.)))-.5)*.006*tape*step(.82,hash(vec2(floor(time*9.),l)));}
    for(int i=0;i<5;i++){if(s[i].w==0.)continue;vec2 q=(v-s[i].xy)*A;float d=length(q),k=(d-s[i].z)/(.05+s[i].z*.16);if(abs(k)<1.){float m=(1.-k*k);m*=m;u-=q/max(d,.001)/A*m*s[i].w*(1.+k*.4);shift+=m*abs(s[i].w)*.12;}}
    vec2 o=(v-.5)*shift;vec3 c;
    if(blur>.001){c=vec3(0.);vec2 d=(focus-u)*blur;for(int i=0;i<8;i++){vec2 w=u+d*(float(i)/8.);c+=vec3(pic(w+o).r,pic(w).g,pic(w-o).b);}c/=8.;}
    else if(shift>.0004)c=vec3(pic(u+o).r,pic(u).g,pic(u-o).b);else c=pic(u);
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);
    if(impact>0.){float h=l+(hash(floor(gl_FragCoord.xy/3.))-.5)*.08;vec3 m=h>.62?vec3(1.,.97,.88):h>.34?hot:ink;c=mix(c,impact>1.5?1.-m:m,min(1.,impact));}
    c+=flash;vec2 w=(v-.5)*vec2(1.,.9);c*=1.-vig*smoothstep(.18,.62,dot(w,w)*1.9);
    if(tape>0.){c*=1.-.1*tape*step(.5,fract(gl_FragCoord.y*.25));c+=(hash(v*700.+time)-.5)*.05*tape;}
    gl_FragColor=vec4(c,1.);}`;
  class Lens {
    /** Throws when WebGL is missing. */
    constructor(cv) {
      const gl = this.gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl'); this.cv = cv; this.lost = false;
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.lost = true; }); cv.addEventListener('webglcontextrestored', () => { this.build(); this.lost = false; this.w = 0; }); this.build();
    }
    build() {
      const gl = this.gl, sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      const prog = (fs) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = gl.getUniformLocation(p, a); } return { p, u }; };
      this.blur = prog(BLUR); this.main = prog(MAIN);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
      this.scene = tex(); this.emit = tex(); this.fb = [0, 1].map(() => ({ t: tex(), f: gl.createFramebuffer() })); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    }
    size(w, h) { const gl = this.gl; this.cv.width = w; this.cv.height = h; this.w = w; this.h = h; this.bw = max(8, w >> 3); this.bh = max(8, h >> 3); for (const b of this.fb) { gl.bindTexture(gl.TEXTURE_2D, b.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, this.bw, this.bh, 0, gl.RGB, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.t, 0); } }
    draw(scene, emit, o) {
      const gl = this.gl; if (this.lost) return; if (scene.width !== this.w || scene.height !== this.h) this.size(scene.width, scene.height);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.emit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, emit);
      gl.useProgram(this.blur.p); gl.viewport(0, 0, this.bw, this.bh); let src = this.emit;
      for (let i = 0; i < 4; i++) { const k = i < 2 ? 1 : 2.4, d = this.fb[i % 2]; gl.bindFramebuffer(gl.FRAMEBUFFER, d.f); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(this.blur.u.t, 0); gl.uniform2f(this.blur.u.d, i % 2 ? 0 : k / this.bw, i % 2 ? k / this.bh : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); src = d.t; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h); const { p, u } = this.main; gl.useProgram(p);
      gl.bindTexture(gl.TEXTURE_2D, this.scene); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, scene); gl.uniform1i(u.t, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.emit); gl.uniform1i(u.e, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, src); gl.uniform1i(u.b, 2);
      const s = new Float32Array(20); o.shocks.slice(0, 5).forEach((q, i) => s.set([q.x, q.y, q.r, q.k], i * 4)); gl.uniform4fv(u.s, s); gl.uniform2f(u.focus, o.fx, o.fy);
      for (const k of ['asp', 'time', 'ca', 'blur', 'impact', 'flash', 'sat', 'vig', 'tape', 'bloom']) gl.uniform1f(u[k], o[k]); gl.uniform3fv(u.ink, o.ink); gl.uniform3fv(u.hot, o.hot);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  FX.Lens = Lens; window.FX = FX;
})();
